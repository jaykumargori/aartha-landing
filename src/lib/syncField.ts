import { bindCube, buildProgram, type Scene } from './gl';

/* The hero: a wide field of bars. They open out of step, then fall into one
   shared wave. Payments run along the rows and hop between bars. Every bar and
   payment is the same cube, placed by the graphics card from its number alone. */
const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner;
layout(location=1) in vec3 normal;
uniform float uTime, uSync, uScroll, uAspect, uPart, uBump, uWalls, uHorizon;
uniform vec2 uGrid, uPointer;
out vec3 vColor;
out float vFade;
const float GAP=.225;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 BLUE=vec3(.157,.455,.784),SKY=vec3(.267,.608,1.),ICE=vec3(.725,.855,1.),TEAL=vec3(.208,.831,.706),GOLD=vec3(.953,.769,.42),DEEP=vec3(.055,.118,.212);
vec2 place(float c,float r){return vec2((c-(uGrid.x-1.)*.5)*GAP,-r*GAP);}
// The shared wave, 0 to 1: rings spreading out from behind the dashboard.
float crest(vec2 at){return pow(.5+.5*sin(distance(at,vec2(0.,-3.))*1.45-uTime*1.2),3.);}
float tall(vec2 at,float id){
  float drift=.5+.5*sin(at.x*.7+uTime*.4+sin(at.y*.8));
  float calm=.34+crest(at)*.5+drift*.22;
  float rough=.12+hash(id)*(.7+.5*sin(uTime*(2.+hash(id+7.)*3.)+hash(id+3.)*6.28));
  // A valley: low in the middle for the headline and dashboard, high at the
  // sides and along the back, and a little higher to the right, like growth.
  float walls=3.7*smoothstep(1.5,7.2,abs(at.x))*uWalls;
  float ridge=mix(2.1,1.25,uWalls)*smoothstep(3.5,8.5,-at.y);
  float room=.3+walls+ridge*(1.+at.x*.06);
  float touch=uBump*.95*exp(-dot(at-uPointer,at-uPointer)*1.3);
  return (mix(rough,calm,uSync)*room+touch)*(1.-uScroll*.6);
}
void main(){
  float id=float(gl_InstanceID);
  vec3 at,size,color;
  float glow=0.;
  if(uPart<.5){
    float c=mod(id,uGrid.x),r=floor(id/uGrid.x);
    vec2 p=place(c,r);
    // Bars beside the picture are skipped before any other work.
    if(abs(p.x)*1.5/uAspect>(2.9-p.y)*1.12+.4){gl_Position=vec4(2.,2.,2.,1.);return;}
    float h=max(.03,tall(p,id));
    size=vec3(GAP*.62,h,GAP*.62);
    at=vec3(p.x,h*.5,p.y);
    float level=corner.y>0.?1.:.16;
    float ring=crest(p)*uSync;
    color=mix(DEEP,mix(BLUE,SKY,ring),level*(.5+.3*clamp(h*.6,0.,1.)+.4*ring));
    color=mix(color,ICE,level*pow(ring,2.)*.6);
    // A payment passing along this row.
    float lane=hash(r*3.7+1.);
    float head=(fract(uTime*(.035+.05*lane)+lane)*1.3-.15)*uGrid.x*GAP-uGrid.x*GAP*.5;
    float behind=(head-p.x);
    float trail=lane>.42?smoothstep(1.5,0.,behind)*step(0.,behind):0.;
    glow=trail*uSync;
    vec3 tint=hash(r+9.)>.72?GOLD:TEAL;
    color=mix(color,tint*(.35+.85*level),glow*.85);
    color=mix(color,ICE,level*uBump*.55*exp(-dot(p-uPointer,p-uPointer)*2.2));
  }else{
    // Payments that hop from bar to bar.
    float beat=uTime*(.16+.14*hash(id+2.))+hash(id)*9.;
    float trip=floor(beat),t=fract(beat);
    float seed=id*17.+trip*3.1;
    vec2 a=place(floor(hash(seed)*uGrid.x),floor(pow(hash(seed+1.),1.3)*uGrid.y*.8));
    vec2 b=a+vec2((hash(seed+2.)-.5)*5.,(hash(seed+3.)-.5)*3.);
    float ease=t*t*(3.-2.*t);
    vec2 p=mix(a,b,ease);
    float edge=smoothstep(0.,.12,t)*smoothstep(1.,.88,t)*uSync*(1.-uScroll);
    size=vec3(.045+.03*hash(id+4.))*edge;
    at=vec3(p.x,mix(tall(a,seed),tall(b,seed),ease)+sin(t*3.14159)*(.5+hash(seed+5.)*.8),p.y);
    float pick=hash(id+6.);
    // Those close to the camera stay small.
    size*=clamp((2.5-p.y)/6.,.45,1.);
    color=(pick>.75?GOLD:pick>.4?TEAL:ICE)*1.1;
    glow=1.;
  }
  vec3 world=at+corner*size;
  // Camera: just above the field, looking slightly down. It rises on scroll.
  float lean=.16+uScroll*.3;
  vec3 v=world-vec3(sin(uTime*.12)*.2*uSync,1.25+uScroll*1.5,2.5);
  v=vec3(v.x,v.y*cos(lean)-v.z*sin(lean),v.y*sin(lean)+v.z*cos(lean));
  float depth=-v.z;
  float light=glow>.99?1.:(normal.y>.5?1.15:normal.z>.5?.8:.5);
  float mist=smoothstep(4.5,uGrid.y*GAP*.98,depth);
  vColor=mix(color*light,vec3(.031,.059,.11),mist);
  vFade=1.-smoothstep(.82,1.,mist);
  float f=1.5;
  gl_Position=vec4(v.x*f/uAspect,v.y*f+(uHorizon-tan(.16)*f)*depth,(depth-.4)*1.05-.4,depth);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vFade;
out vec4 color;
void main(){color=vec4(vColor*vFade,vFade);}`;

export interface FieldInput {
  /** 0 at the top of the page, 1 once the hero has scrolled away. */
  scroll: () => number;
  still: boolean;
}

export function createSyncField(gl: WebGL2RenderingContext, small: boolean, input: FieldInput): Scene | null {
  const program = buildProgram(gl, VERTEX, FRAGMENT);
  if (!program) return null;
  gl.useProgram(program);
  // Bars are only ever seen from the front and above.
  const indices = bindCube(gl, ['+y', '+z', '+x', '-x']);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const columns = small ? 38 : 92;
  const rows = small ? 44 : 52;
  const payments = small ? 45 : 130;
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { time: at('uTime'), sync: at('uSync'), scroll: at('uScroll'), aspect: at('uAspect'), part: at('uPart'), bump: at('uBump'), walls: at('uWalls'), horizon: at('uHorizon'), grid: at('uGrid'), pointer: at('uPointer') };
  let aspect = 1;
  let share = 1;
  let bump = 0;
  let px = 0;
  let pz = -3;
  return {
    resize(width, height) {
      aspect = width / Math.max(1, height);
    },
    setShare(value) {
      share = value;
    },
    draw(time, _gap, pointer) {
      const t = Math.min(1, Math.max(0, (time - 0.5) / 2.6));
      const sync = input.still ? 1 : t * t * (3 - 2 * t);
      // Bars rise under the mouse while it is over the field.
      const over = pointer.active && pointer.y > -0.1 && pointer.y < 1;
      bump += ((over ? 1 : 0) - bump) * 0.06;
      const reach = 1.4 + (1 - Math.max(0, pointer.y)) * 6.5;
      px += (pointer.x * reach * 0.62 * aspect - px) * 0.09;
      pz += (2.2 - reach - pz) * 0.09;
      gl.uniform1f(u.time, input.still ? 6 : time);
      gl.uniform1f(u.sync, sync);
      gl.uniform1f(u.scroll, input.scroll());
      gl.uniform1f(u.aspect, aspect);
      gl.uniform1f(u.bump, input.still ? 0 : bump);
      gl.uniform2f(u.grid, columns, rows);
      gl.uniform2f(u.pointer, px, pz);
      gl.uniform1f(u.walls, small ? 0.35 : 1);
      gl.uniform1f(u.horizon, small ? 0.02 : -0.2);
      gl.uniform1f(u.part, 0);
      gl.drawElementsInstanced(gl.TRIANGLES, indices, gl.UNSIGNED_BYTE, 0, columns * Math.round(rows * share));
      gl.uniform1f(u.part, 1);
      gl.drawElementsInstanced(gl.TRIANGLES, indices, gl.UNSIGNED_BYTE, 0, Math.round(payments * share));
    },
  };
}
