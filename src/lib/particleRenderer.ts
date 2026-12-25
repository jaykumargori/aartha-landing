import { buildClouds, SHAPES, SIZES } from './shapes';

/* One cube, copied thousands of times by the graphics card (GPU instancing):
   the page sends the shapes once, then only a few numbers per frame. */
const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 fromAt;
layout(location=3) in vec3 toAt;
layout(location=4) in vec3 fromColor;
layout(location=5) in vec3 toColor;
layout(location=6) in vec2 seed;
uniform float uMorph, uTime, uAspect, uSize, uCalm;
uniform vec2 uTurn, uOffset;
uniform float uZoom;
out vec3 vColor;
mat3 turnY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 turnX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){
  float t=clamp(uMorph*1.45-seed.x*.45,0.,1.);
  t=t*t*(3.-2.*t);
  float air=sin(t*3.14159265);
  vec3 at=mix(fromAt,toAt,t);
  float a=seed.y*6.2831853+uTime*.6;
  at+=air*vec3(sin(a+at.y*2.),cos(a*1.3+at.x*2.),sin(a*.7)*1.4)*(.12+.3*seed.x);
  at+=uCalm*.012*vec3(sin(uTime*.9+seed.y*40.),cos(uTime*.8+seed.x*40.),0.);
  mat3 spin=turnY(air*seed.y*7.)*turnX(air*seed.x*6.);
  mat3 view=turnX(uTurn.y)*turnY(uTurn.x);
  float size=uSize*(.72+seed.y*.6)*(1.-.3*air);
  vec3 p=view*(at+spin*corner*size);
  vec3 n=view*spin*normal;
  float light=.42+.5*max(dot(n,normalize(vec3(.35,.75,.6))),0.)+.22*max(n.z,0.);
  float depth=4.6-p.z;
  vec3 color=mix(fromColor,toColor,t)*light*(1.+air*.35);
  vColor=mix(color,vec3(.031,.059,.11),clamp((depth-4.4)*.3,0.,.75));
  float f=2.35*uZoom;
  gl_Position=vec4(p.x*f/uAspect+uOffset.x*depth,p.y*f+uOffset.y*depth,(depth-3.)*.6-1.,depth);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;
void main(){color=vec4(vColor,1.);}`;

const cube = (): Float32Array => {
  const out: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const u = (axis + 1) % 3,
        v = (axis + 2) % 3;
      const order = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      if (sign < 0) order.reverse();
      for (const [a, b] of order) {
        const corner = [0, 0, 0],
          normal = [0, 0, 0];
        corner[axis] = sign * 0.5;
        corner[u] = a * 0.5;
        corner[v] = b * 0.5;
        normal[axis] = sign;
        out.push(...corner, ...normal);
      }
    }
  return new Float32Array(out);
};

export interface Frame {
  /** 0 is the first shape, 1 the second; fractions are between two shapes. */
  position: number;
  time: number;
  turnX: number;
  turnY: number;
  offsetX: number;
  offsetY: number;
  zoom: number;
  calm: boolean;
}

export interface ParticleRenderer {
  draw(frame: Frame): void;
  resize(width: number, height: number, ratio: number): void;
  setShare(share: number): void;
  dispose(): void;
}

export function createParticleRenderer(canvas: HTMLCanvasElement, count: number): ParticleRenderer | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn(gl.getShaderInfoLog(shader));
    return null;
  };
  const vertex = compile(gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  upload(cube());
  for (const [location, offset] of [[0, 0], [1, 12]]) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset);
  }
  const clouds = buildClouds(count).map((cloud) => ({ at: upload(cloud.positions), color: upload(cloud.colors) }));
  const seeds = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    seeds[i * 2] = (i * 0.61803398875) % 1;
    seeds[i * 2 + 1] = (i * 0.75487766625) % 1;
  }
  upload(seeds);
  gl.enableVertexAttribArray(6);
  gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(6, 1);
  for (const location of [2, 3, 4, 5]) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribDivisor(location, 1);
  }
  let bound = -1;
  const bind = (segment: number) => {
    if (segment === bound) return;
    bound = segment;
    const from = clouds[segment],
      to = clouds[segment + 1];
    for (const [location, buffer] of [[2, from.at], [3, to.at], [4, from.color], [5, to.color]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
    }
  };
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = { morph: uniform('uMorph'), time: uniform('uTime'), aspect: uniform('uAspect'), size: uniform('uSize'), calm: uniform('uCalm'), turn: uniform('uTurn'), offset: uniform('uOffset'), zoom: uniform('uZoom') };
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
  let aspect = 1;
  let shown = count;
  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      aspect = width / Math.max(1, height);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    setShare(share) {
      shown = Math.round(count * share);
    },
    draw(frame) {
      if (gl.isContextLost()) return;
      const last = SHAPES.length - 1;
      const position = Math.max(0, Math.min(last, frame.position));
      const segment = Math.min(last - 1, Math.floor(position));
      bind(segment);
      gl.uniform1f(u.morph, position - segment);
      gl.uniform1f(u.time, frame.time);
      gl.uniform1f(u.aspect, aspect);
      const between = position - segment;
      const size = SIZES[segment] + (SIZES[segment + 1] - SIZES[segment]) * between;
      gl.uniform1f(u.size, 0.034 * Math.cbrt(7000 / count) * size);
      gl.uniform1f(u.calm, frame.calm ? 0 : 1);
      gl.uniform2f(u.turn, frame.turnX, frame.turnY);
      gl.uniform2f(u.offset, frame.offsetX, frame.offsetY);
      gl.uniform1f(u.zoom, frame.zoom);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, shown);
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
