/* Small pieces shared by the 3D scenes. */
export function openGraphics(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
  return canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
}

/* Prepares the drawing program without holding up the page: where the browser
   can do it in the background, this waits for it instead of blocking. */
export async function buildProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): Promise<WebGLProgram | null> {
  const background = gl.getExtension('KHR_parallel_shader_compile');
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (background)
    for (let i = 0; i < 300 && !gl.isContextLost() && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR); i++) await new Promise((resolve) => setTimeout(resolve, 16));
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.warn(gl.getProgramInfoLog(program));
  return null;
}

/* One unit cube with shared corners: position (location 0) and side (location 1).
   `sides` lists the faces to include, so faces nobody can see are never drawn.
   Returns how many indices to draw. */
export type Side = '+x' | '-x' | '+y' | '-y' | '+z' | '-z';
export function bindCube(gl: WebGL2RenderingContext, sides: Side[] = ['+x', '-x', '+y', '-y', '+z', '-z']): number {
  const corners: number[] = [];
  const order: number[] = [];
  for (const side of sides) {
    const axis = 'xyz'.indexOf(side[1]);
    const sign = side[0] === '+' ? 1 : -1;
    const first = corners.length / 6;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const corner = [0, 0, 0],
        normal = [0, 0, 0];
      corner[axis] = sign * 0.5;
      corner[(axis + 1) % 3] = a * 0.5;
      corner[(axis + 2) % 3] = b * 0.5;
      normal[axis] = sign;
      corners.push(...corner, ...normal);
    }
    order.push(...(sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((n) => first + n));
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  for (const [location, offset] of [[0, 0], [1, 12]]) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(order), gl.STATIC_DRAW);
  return order.length;
}

/* Most pixels a scene may fill. Large and sharp screens are scaled up from this,
   which looks the same on moving blocks and costs far less. */
const PIXELS = { small: 480_000, large: 1_500_000 };

export interface Scene {
  /** time in seconds since the scene started; gap in milliseconds since the last frame. */
  draw(time: number, gap: number, pointer: { x: number; y: number; active: boolean }): void;
  resize(width: number, height: number): void;
  /** Share of the copies to draw, lowered on slow devices. */
  setShare(share: number): void;
}

/* Runs a scene inside an element: sizes it, stops it off screen, and lowers
   sharpness, then the number of copies, on slow devices. Returns a clean-up function. */
export async function mountScene(host: HTMLElement, make: (gl: WebGL2RenderingContext) => Promise<Scene | null>, small: boolean, still: boolean): Promise<() => void> {
  // A new canvas every time, so an earlier one that was closed is never reused.
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const gl = openGraphics(canvas);
  const scene = gl && (await make(gl));
  if (!gl || !scene) {
    canvas.remove();
    host.classList.add('is-flat');
    return () => host.classList.remove('is-flat');
  }
  host.classList.add('is-live');
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  const pointer = { x: 0, y: 0, active: false };
  let frame = 0;
  let visible = false;
  let step = 0;
  let slow = 0;
  let width = 1;
  let height = 1;
  let last = 0;
  let clock = 0;

  // Each step is lighter than the one before: [sharpness, share of copies].
  const steps = [[1, 1], [0.8, 1], [0.64, 0.85], [0.52, 0.65], [0.45, 0.45]];
  const size = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(PIXELS[small ? 'small' : 'large'] / (width * height))) * steps[step][0];
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    scene.setShare(steps[step][1]);
    scene.resize(width, height);
  };

  const draw = (now: number) => {
    frame = visible && !still ? requestAnimationFrame(draw) : 0;
    // 60 pictures a second are plenty; faster screens skip the extra ones.
    if (!still && last && now - last < 12) return;
    const gap = last ? Math.min(100, now - last) : 16;
    last = now;
    clock += gap / 1000;
    if (!gl.isContextLost()) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      scene.draw(clock, gap, pointer);
    }
    // Missed frames add up; a steady run forgives them.
    slow = gap > 22 ? slow + 1 : Math.max(0, slow - 0.4);
    if (slow > 14 && step < steps.length - 1) {
      step++;
      slow = 0;
      size();
    }
  };
  const sized = new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    width = Math.max(1, width);
    height = Math.max(1, height);
    size();
    if (still) requestAnimationFrame(draw);
  });
  sized.observe(host);
  const watched = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame && !still) {
      last = 0;
      frame = requestAnimationFrame(draw);
    }
  });
  watched.observe(host);
  const point = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    // Both scenes fill the window while they are on screen, so no layout is read here.
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    pointer.active = true;
  };
  window.addEventListener('pointermove', point, { passive: true });

  return () => {
    visible = false;
    cancelAnimationFrame(frame);
    sized.disconnect();
    watched.disconnect();
    window.removeEventListener('pointermove', point);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
    host.classList.remove('is-live');
  };
}
