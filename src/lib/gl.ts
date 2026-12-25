/* Small pieces shared by the 3D scenes. */
export function openGraphics(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
  return canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
}

export function buildProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/* One unit cube: 36 corners, each with its position (location 0) and side (location 1). */
export function bindCube(gl: WebGL2RenderingContext) {
  const out: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const order = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      if (sign < 0) order.reverse();
      for (const [a, b] of order) {
        const corner = [0, 0, 0],
          normal = [0, 0, 0];
        corner[axis] = sign * 0.5;
        corner[(axis + 1) % 3] = a * 0.5;
        corner[(axis + 2) % 3] = b * 0.5;
        normal[axis] = sign;
        out.push(...corner, ...normal);
      }
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
  for (const [location, offset] of [[0, 0], [1, 12]]) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset);
  }
}

export interface Scene {
  /** time in seconds since the scene started; gap in milliseconds since the last frame. */
  draw(time: number, gap: number, pointer: { x: number; y: number; active: boolean }): void;
  resize(width: number, height: number): void;
  /** Share of the copies to draw, lowered on slow devices. */
  setShare(share: number): void;
}

/* Runs a scene inside an element: sizes it, stops it off screen, and draws
   fewer copies on slow devices. Returns a clean-up function. */
export function mountScene(host: HTMLElement, make: (gl: WebGL2RenderingContext, small: boolean) => Scene | null, still: boolean): () => void {
  // A new canvas every time, so an earlier one that was closed is never reused.
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const small = window.matchMedia('(max-width: 900px)').matches;
  const gl = openGraphics(canvas);
  const scene = gl && make(gl, small);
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
  let share = 1;
  let slow = 0;
  let last = 0;
  let clock = 0;

  const draw = (now: number) => {
    const gap = last ? Math.min(100, now - last) : 16;
    last = now;
    clock += gap / 1000;
    if (!gl.isContextLost()) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      scene.draw(clock, gap, pointer);
    }
    if (still) return;
    slow = gap > 34 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && share > 0.35) {
      share -= 0.2;
      slow = 0;
      scene.setShare(share);
    }
    frame = visible ? requestAnimationFrame(draw) : 0;
  };
  const sized = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    scene.resize(width, height);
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
    const box = host.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    pointer.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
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
