import { bindCube, buildProgram } from './gl';
import { SIZES, type Cloud } from './shapes';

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
uniform float uArrive, uMorph, uTime, uAspect, uSize, uCalm;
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
  // First view: the cubes fly in and build the logo.
  float land=clamp(uArrive*1.6-seed.y*.6,0.,1.);
  land=1.-pow(1.-land,3.);
  float around=seed.x*6.2831853+land*2.;
  vec3 away=vec3(cos(around)*(1.3+seed.y*1.2),(fract(seed.x*17.+seed.y*5.)-.5)*3.2,sin(around)*1.7);
  at=mix(away,at,land);
  air=max(air,1.-land);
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

export interface Frame {
  /** 0 is the first shape, 1 the second; fractions are between two shapes. */
  position: number;
  /** 0 while the cubes are far away, 1 once the first shape is built. */
  arrive: number;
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
  resize(width: number, height: number): void;
  setShare(share: number): void;
}

export async function createParticleRenderer(gl: WebGL2RenderingContext, clouds: Cloud[]): Promise<ParticleRenderer | null> {
  const program = await buildProgram(gl, VERTEX, FRAGMENT);
  if (!program) return null;
  const count = clouds[0].positions.length / 3;
  gl.useProgram(program);
  const indices = bindCube(gl);

  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const buffers = clouds.map((cloud) => ({ at: upload(cloud.positions), color: upload(cloud.colors) }));
  const seeds = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    seeds[i * 2] = Math.random();
    seeds[i * 2 + 1] = Math.random();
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
    const from = buffers[segment],
      to = buffers[segment + 1];
    for (const [location, buffer] of [[2, from.at], [3, to.at], [4, from.color], [5, to.color]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
    }
  };
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = { arrive: uniform('uArrive'), morph: uniform('uMorph'), time: uniform('uTime'), aspect: uniform('uAspect'), size: uniform('uSize'), calm: uniform('uCalm'), turn: uniform('uTurn'), offset: uniform('uOffset'), zoom: uniform('uZoom') };
  let aspect = 1;
  let shown = count;
  return {
    resize(width, height) {
      aspect = width / Math.max(1, height);
    },
    setShare(share) {
      shown = Math.round(count * share);
    },
    draw(frame) {
      const last = SIZES.length - 1;
      const position = Math.max(0, Math.min(last, frame.position));
      const segment = Math.min(last - 1, Math.floor(position));
      bind(segment);
      gl.uniform1f(u.morph, position - segment);
      gl.uniform1f(u.time, frame.time);
      gl.uniform1f(u.arrive, frame.arrive);
      gl.uniform1f(u.aspect, aspect);
      const between = position - segment;
      const size = SIZES[segment] + (SIZES[segment + 1] - SIZES[segment]) * between;
      gl.uniform1f(u.size, 0.034 * Math.cbrt(7000 / count) * size);
      gl.uniform1f(u.calm, frame.calm ? 0 : 1);
      gl.uniform2f(u.turn, frame.turnX, frame.turnY);
      gl.uniform2f(u.offset, frame.offsetX, frame.offsetY);
      gl.uniform1f(u.zoom, frame.zoom);
      gl.drawElementsInstanced(gl.TRIANGLES, indices, gl.UNSIGNED_BYTE, 0, shown);
    },
  };
}
