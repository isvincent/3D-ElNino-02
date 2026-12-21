import { ocean } from "./ocean.js";
import * as T from "./assets/three.js";
const root = document.querySelector("#world"),
  pins = document.querySelector("#pins");
const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(11, 1, 0.05, 150);
root.append(r.domElement);
const globe = new T.Group(),
  port = new T.Group(),
  V = T.Vector3,
  rad = Math.PI / 180;
scene.add(globe, port, new T.HemisphereLight(0xd9faff, 0x6688ae, 1.8));
const sun = new T.DirectionalLight(0xffefd7, 2.6);
sun.position.set(-4, 8, 5);
scene.add(sun);
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(
    geo,
    mat.isMaterial ? mat : new T.MeshStandardMaterial({ color: mat }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
let stars = [];
for (let j = 0; j < 4200; j++)
  stars.push(Math.random() * 100 - 50, Math.random() * 55 - 27, -40);
scene.add(
  new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(stars, 3),
    ),
    new T.PointsMaterial({
      color: 0xbbeaff,
      size: 0.065,
      opacity: 0.56,
      transparent: true,
    }),
  ),
);
const tex = (file) => {
  let t = new T.TextureLoader().load(
    window.embedded?.[file] || "./assets/" + file,
  );
  t.wrapS = T.RepeatWrapping;
  return { value: t };
};
const u = {
  earth: tex("earth.jpg"),
  cloud: tex("cloud.png"),
  mask: tex("mask.jpg"),
  impact: { value: 0 },
  heat: { value: 1 },
  time: { value: 0 },
  layer: { value: 1 },
};
const vertexShader = `varying vec2 v; varying float facing;
void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);facing=dot(normalMatrix*normal,normalize(-p.xyz));gl_Position=projectionMatrix*p;}`;
const ball = new T.SphereGeometry(1, 144, 90);
mesh(
  globe,
  ball,
  new T.ShaderMaterial({
    uniforms: u,
    vertexShader,
    fragmentShader: `
varying vec2 v; varying float facing;
uniform sampler2D earth,cloud,mask;
uniform float heat,time,layer,impact;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return noise(p)*.5+noise(p*2.1)*.26+noise(p*4.)*.15+noise(p*9.)*.09;}
void main(){
vec3 land=texture2D(earth,v).rgb;
float sea=smoothstep(.1,.9,texture2D(mask,v).r);
vec2 p=vec2(mod(v.x*360.+120.,360.)-150.,(v.y-.5)*180.);
float n=fb(p*.11);
vec3 ocean=vec3(.008,.11,.27)+vec3(.02,.28,.45)*(n*.75+land.b*.6);
vec3 c=mix(land*vec3(1.15,1.26,1.15),ocean,sea);
float x=p.x,y=p.y;
float a=fb(vec2(x*.15-time*.04,y*.42)+n*3.);
float dy=y+2.+sin(x*.15)*1.3+(n-.5)*10.;
float band=exp(-abs(dy)*.122)*smoothstep(-38.,24.,x+heat*38.)*(1.-smoothstep(61.,76.,x));
float hot=band*(.49+a*1.08)*heat;
float cold=exp(-abs(dy)*.065)*(1.-smoothstep(-25.,7.,x)) * smoothstep(-82.,-45.,x)*heat;
vec3 warm=mix(vec3(1.,.78,.19),vec3(1.,.14,.075),smoothstep(.23,.98,hot));
c=mix(c,vec3(.02,.78,1.),sea*layer*smoothstep(.08,.72,cold)*a);
c=mix(c,warm,sea*layer*smoothstep(.095,.44,hot+(a-.5)*.29));
float clouds=texture2D(cloud,v+vec2(time*.00025,0)).a;
c=mix(c,vec3(.95,.98,1.),clouds*(.88-.55*hot*layer));
c=mix(c,vec3(.92,.98,1.),impact*sea*smoothstep(.22,.65,band)*smoothstep(.28,.65,a));vec2 g=abs(fract(v*vec2(24.,12.)+.5)-.5)/fwidth(v*vec2(24.,12.));
c+=.09*(1.-smoothstep(0.,1.,min(g.x,g.y)));
float f=clamp(facing,0.,1.);
c*=.56+.52*f;
c+=vec3(.11,.47,.97)*pow(1.-f,3.)+vec3(.51,.75,1.)*pow(1.-f,15.);
gl_FragColor=vec4(c,1.);}`,
  }),
);
const halo = mesh(
  globe,
  ball,
  new T.ShaderMaterial({
    vertexShader,
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fragmentShader: `varying float facing;void main(){gl_FragColor=vec4(.08,.48,1.,.8*exp(-18.*max(0.,.294-facing*facing)));}`,
  }),
);
halo.scale.setScalar(1.19);
function ll(lon, lat, d = 1.01) {
  let a = lon * rad,
    b = lat * rad;
  return new V(
    Math.cos(a) * Math.cos(b),
    Math.sin(b),
    -Math.sin(a) * Math.cos(b),
  ).multiplyScalar(d);
}
let chapter = 0;
const tracers = [];
const wind = new T.Group();
globe.add(wind);
for (let j = 0; j < 14; j++) {
  const lat = (j % 2 ? 1 : -1) * (8 + ((j * 13) % 17)),
    lon = 160 + ((j * 37) % 114);
  const pts = Array.from({ length: 31 }, (_, k) =>
    ll(lon - k * 0.85, lat + Math.sin(k * 0.1) * 3, 1.012),
  );
  const curve = new T.CatmullRomCurve3(pts);
  const mat = new T.MeshBasicMaterial({
    color: 0xe0fcff,
    transparent: true,
    opacity: j < 6 ? 0.88 : 0.43,
  });
  mesh(
    wind,
    new T.TubeGeometry(curve, 32, j < 6 ? 0.0028 : 0.0013, 5, false),
    mat,
  );
  const tip = mesh(wind, new T.ConeGeometry(0.012, 0.04, 8), mat);
  const tracer = mesh(wind, new T.SphereGeometry(0.005, 7, 5), mat);
  tracers.push({ tracer, curve });
  tip.position.copy(pts[30]);
  tip.quaternion.setFromUnitVectors(new V(0, 1, 0), curve.getTangent(1));
}
const box = (p, c, x, y, z, w, h, d) =>
  mesh(p, new T.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (p, c, x, y, z, w, h) =>
  mesh(p, new T.CylinderGeometry(w, w, h, 20), c, x, y, z);
const white = 0xf4ede0,
  red = 0xf64a22,
  ink = 0x14324b,
  yellow = 0xffbc25;
const group = (p, x, y, z) => {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
};
function grain(wood) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = wood ? "#b88c61" : "#adaba0";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 17500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#ffffff20" : "#00000020";
    ctx.fillRect(
      Math.random() * 256,
      Math.random() * 256,
      1,
      wood ? Math.random() * 25 : 1.6,
    );
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.012 });
}
const planks = grain(true),
  concrete = grain(false);
cyl(port, 0x076789, 0, -0.52, 0, 4.85, 0.96);

box(port, concrete, -1.9, 0.05, -0.7, 3.6, 0.56, 4.3);
for (let i = 0; i < 24; i++)
  box(port, planks, -0.38 + i * 0.113, 0.31, 1.02, 0.107, 0.1, 1.2);
for (let x of [-0.3, 2.1])
  for (let z of [0.5, 1.54]) cyl(port, ink, x, 0, z, 0.08, 1.05);
box(port, white, -2, 1, -1, 2.2, 1.4, 2);
box(port, 0x146386, -2, 1.25, -1, 2.24, 0.54, 2.04);
for (let i = 0; i < 6; i++)
  box(port, ink, -3.1 + i * 0.44, 1.25, 0.03, 0.04, 0.58, 0.04);
box(port, ink, -2, 1.75, -1, 2.5, 0.17, 2.28);
box(port, red, -1.24, 0.76, 0.05, 0.45, 0.88, 0.08);
cyl(port, white, -2, 2.2, -1, 0.07, 0.9);
const radar = group(port, -2, 2.65, -1);
box(radar, white, 0, 0, 0, 1.45, 0.22, 0.13);
box(radar, red, 0.66, 0, 0, 0.12, 0.23, 0.14);
const buoy = group(port, 3, 0, -1.25);
cyl(buoy, yellow, 0, 0.08, 0, 0.48, 0.32);
cyl(buoy, ink, 0, 0.26, 0, 0.35, 0.07);
cyl(buoy, yellow, 0, 0.87, 0, 0.049, 1.24);
cyl(buoy, white, 0, 1.54, 0, 0.12, 0.18);
box(buoy, ink, 0, 0.76, 0, 0.64, 0.05, 0.44).rotation.x = 0.5;
// Tapered displacement hull, raised bow, foredeck and working deck
const boat = group(port, 0, 0, 3.06);
function hull(y0, y1, a, b, c) {
  const contour = [
    [-1, -0.33],
    [-0.4, -0.4],
    [0.44, -0.395],
    [0.87, -0.26],
    [1.19, 0],
    [0.87, 0.26],
    [0.44, 0.395],
    [-0.4, 0.4],
    [-1, 0.33],
  ];
  let p = [],
    idx = [];
  for (let [x, z] of contour) {
    let lift = Math.max(x, 0) ** 2 * 0.095;
    p.push(x * a, y0 + lift, z * a, x * b, y1 + lift, z * b);
  }
  for (let i = 0; i < 9; i++) {
    let j = i * 2,
      k = (j + 2) % 18;
    idx.push(j, k, j + 1, j + 1, k, k + 1);
    if (i > 0 && i < 8) idx.push(1, j + 1, k + 1);
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  mesh(
    boat,
    g,
    new T.MeshStandardMaterial({
      color: c,
      side: T.DoubleSide,
      flatShading: true,
    }),
  );
}
hull(-0.16, 0.07, 0.66, 0.91, red);
hull(0.07, 0.31, 0.91, 1, ink);
hull(0.31, 0.35, 1, 1.01, white);
hull(0.35, 0.363, 1.01, 0.98, 0xa99372);
const glass = new T.MeshStandardMaterial({
  color: 0x196688,
  metalness: 0.36,
  roughness: 0.13,
});
box(boat, white, 0.02, 0.51, 0, 1.05, 0.31, 0.62);
box(boat, glass, 0.13, 0.759, 0, 0.72, 0.21, 0.61);
for (let x of [-0.23, -0.05, 0.13, 0.31, 0.49])
  box(boat, white, x, 0.76, 0, 0.02, 0.215, 0.627);
box(boat, white, 0.13, 0.889, 0, 0.84, 0.067, 0.735);
box(boat, red, 0.13, 0.92, 0, 0.85, 0.024, 0.74);
for (let s of [-1, 1]) {
  for (let x of [-0.88, -0.64, -0.4, -0.16, 0.08, 0.32, 0.56]) {
    cyl(
      boat,
      white,
      x,
      0.462 + x * x * (x > 0 ? 0.09 : 0),
      0.35 * s,
      0.011,
      0.19,
    );
  }
  box(boat, white, -0.18, 0.559, 0.35 * s, 1.51, 0.019, 0.019);
  for (let x of [-0.36, -0.14, 0.08, 0.3])
    mesh(
      boat,
      new T.CircleGeometry(0.049, 18),
      ink,
      x,
      0.519,
      0.313 * s,
    ).rotation.y = s < 0 ? Math.PI : 0;
  cyl(boat, yellow, -0.87, 0.72, s * 0.277, 0.026, 0.7).rotation.z = 0.19;
}
box(boat, yellow, -0.94, 1.055, 0, 0.061, 0.061, 0.61);
cyl(boat, ink, 0.055, 1.204, 0, 0.023, 0.59);
box(boat, white, 0.055, 1.28, 0, 0.034, 0.038, 0.52);
cyl(boat, white, 0.055, 1.52, 0, 0.044, 0.09);
const winch = cyl(boat, red, -0.71, 0.48, 0, 0.1, 0.32);
winch.rotation.x = 1.57;
for (let z of [-0.17, 0.17])
  cyl(boat, ink, -0.71, 0.48, z, 0.135, 0.03).rotation.x = 1.57;
function oval(p, c, x, y, z, w, h, d) {
  const m = mesh(p, new T.SphereGeometry(1, 20, 14), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const human = group(port, 0.45, 0.36, 1.04),
  skin = 0xc88761,
  navy = 0x20364a;
const torso = group(human, 0, 0.52, 0),
  limbs = [];
oval(torso, navy, 0, 0.018, 0, 0.153, 0.123, 0.104);
oval(torso, 0xe9e9dc, 0, 0.25, 0, 0.19, 0.245, 0.113);
oval(torso, red, 0, 0.24, 0, 0.198, 0.211, 0.123);
box(torso, ink, 0, 0.24, 0.119, 0.022, 0.37, 0.014);
cyl(torso, ink, 0, 0.123, 0, 0.172, 0.046).scale.z = 0.69;
cyl(torso, skin, 0, 0.474, 0, 0.069, 0.118);
const head = group(torso, 0, 0.594, 0);
oval(head, skin, 0, 0, 0, 0.117, 0.146, 0.116);
oval(head, skin, 0, -0.014, 0.111, 0.023, 0.031, 0.028);
oval(head, 0x65362b, 0, -0.063, 0.103, 0.037, 0.006, 0.007);
oval(head, yellow, 0, 0.104, -0.008, 0.144, 0.099, 0.14);
oval(head, yellow, 0, 0.086, 0.036, 0.155, 0.016, 0.178);
box(head, ink, 0, 0.01, 0.117, 0.071, 0.013, 0.015);
for (let side of [-1, 1]) {
  oval(head, skin, side * 0.114, -0.006, 0, 0.019, 0.036, 0.021);
  oval(head, ink, side * 0.052, 0.011, 0.107, 0.054, 0.033, 0.017);
  box(torso, 0xffec81, side * 0.099, 0.255, 0.098, 0.035, 0.305, 0.024);
  const hip = group(torso, 0.084 * side, 0, 0),
    knee = group(hip, 0, -0.242, 0);
  oval(hip, navy, 0, -0.105, 0, 0.081, 0.165, 0.084);
  oval(knee, navy, 0, -0.1, 0, 0.071, 0.145, 0.073);
  oval(knee, 0x19202a, 0, -0.222, 0.031, 0.075, 0.062, 0.119);
  const shoulder = group(torso, side * 0.205, 0.391, 0),
    elbow = group(shoulder, 0, -0.205, 0);
  oval(shoulder, white, 0, -0.076, 0, 0.073, 0.151, 0.075);
  oval(elbow, skin, 0, -0.075, 0, 0.049, 0.125, 0.051);
  oval(elbow, skin, 0, -0.204, 0.009, 0.048, 0.066, 0.047);
  limbs.push({ side, hip, knee, shoulder, elbow });
}
human.scale.setScalar(0.83);
let rest=0, stride = 0,
  heading = 1,
  walking = true;
export function patrol() {
  walking = !walking;
  return walking;
}
function walk(ms, dt) {
  const greet = wave > ms,
    move = walking && !greet && ms>rest;
  if (move) {
    human.position.x += heading * dt * 0.43;
    stride += dt * 6.6;
    if (human.position.x > 1.85 || human.position.x < -0.12) {heading *= -1;rest=ms+1900;}
  }
  const turn = 1 - Math.exp(-dt * 7);
  human.rotation.y += ((move ? heading * 1.57 : 0.2) - human.rotation.y) * turn;
  torso.position.y = 0.52 + (move ? 0.024 * Math.abs(Math.cos(stride)) : 0);
  head.rotation.y = move ? -0.17 * heading : Math.sin(ms * 0.003) * 0.14;
  for (const { side, hip, knee, shoulder, elbow } of limbs) {
    let swing = move ? Math.sin(stride) * side : 0;
    hip.rotation.x = -swing * 0.44;
    knee.rotation.x =
      0.07 + (move ? 0.53 * Math.max(0, -Math.cos(stride) * side) : 0);
    shoulder.rotation.x = swing * 0.39;
    shoulder.rotation.z =
      greet && side === 1 ? 2.35 + 0.27 * Math.sin(ms * 0.009) : side * 0.11;
    elbow.rotation.x = -0.28 + (greet && side === 1 ? -0.41 : 0);
  }
}

// Railings, moorings, instrument deck and solar cells
for (let i = 0; i < 11; i++) {
  let x = -3.55 + i * 0.304;
  cyl(port, white, x, 0.58, -2.56, 0.024, 0.54);
  box(port, white, x, 0.84, -2.56, 0.32, 0.035, 0.035);
}
for (let x of [-3.42, -0.52]) {
  for (let z of [-2, -1, 0]) {
    cyl(port, white, x, 0.56, z, 0.026, 0.52);
    box(port, white, x, 0.81, z, 0.04, 0.04, 1.05);
  }
}
for (let i = 0; i < 4; i++) {
  box(
    port,
    0x324960,
    -2.43 + i * 0.29,
    1.91,
    -0.36,
    0.27,
    0.035,
    0.52,
  ).rotation.x = 0.38;
  box(port, 0xaabac2, -2.43 + i * 0.29, 1.86, -0.36, 0.022, 0.25, 0.03);
}
for (let i = 0; i < 3; i++) {
  mesh(
    boat,
    new T.TorusGeometry(0.081, 0.029, 9, 24),
    ink,
    -0.76 + i * 0.53,
    0.261,
    0.414,
  );
}
for (let i = 0; i < 5; i++)
  box(
    buoy,
    0x729acc,
    -0.28 + i * 0.14,
    0.782,
    0.012,
    0.012,
    0.02,
    0.44,
  ).rotation.x = 0.5;
cyl(port, white, -3, 1.59, 0.68, 0.034, 2.52);
const cups = group(port, -3, 2.86, 0.68);
for (let a = 0; a < 3; a++) {
  let branch = group(cups, 0, 0, 0);
  branch.rotation.y = a * 2.094;
  box(branch, ink, 0.15, 0, 0, 0.31, 0.023, 0.025);
  mesh(branch, new T.SphereGeometry(0.082), white, 0.31, 0, 0);
}
for (let j = 0; j < 2; j++) {
  box(port, 0x855336, -0.64, 0.54, 0.55 + j * 0.53, 0.43, 0.42, 0.44);
  for (let dx of [-0.13, 0.13])
    box(port, 0xe6b177, -0.64 + dx, 0.54, 0.55 + j * 0.53, 0.045, 0.43, 0.46);
}
const ring = mesh(
  port,
  new T.TorusGeometry(0.19, 0.05, 12, 30),
  red,
  -2.98,
  0.74,
  0.04,
);
// Ripples, roof equipment, facade, instrument mast and dock furniture
const surface = mesh(
  port,
  new T.CircleGeometry(4.85, 128),
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;uniform float t;void main(){
 float a=sin(p.y*49.+t*2.+sin(p.x*9.+t)+sin(p.y*12.));
 float b=sin(13.*p.y+sin(3.*p.x-t)+t+sin(p.x*17.+p.y*16.));
 float v=a*.34+b*.36+.29*sin(p.x*21.+p.y*74.-t*3.);
 vec3 c=mix(vec3(.015,.22,.35),vec3(.06,.64,.68),.6+.25*v+.18*cos(p.x+p.y));
 c+=smoothstep(.62,.99,v)*.48;
 gl_FragColor=vec4(c,1.);}`,
  }),
  0,
  -0.024,
  0,
);
surface.rotation.x = -Math.PI / 2;
const shade = mesh(
  port,
  new T.CircleGeometry(4.85, 96),
  new T.ShadowMaterial({ opacity: 0.38 }),
  0,
  -0.021,
  0,
);
shade.rotation.x = -Math.PI / 2;
shade.receiveShadow = true;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -1.45,
  right: 1.45,
  top: 1.45,
  bottom: -1.45,
  near: 0.1,
  far: 20,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.002;
for (let i = 0; i < 8; i++)
  box(port, 0xb4c4ca, -2, 0.39 + i * 0.073, 0.007, 2.21, 0.012, 0.012);
for (let i = 0; i < 5; i++) {
  box(port, glass, -2.88 + i * 0.44, 1.25, 0.027, 0.386, 0.51, 0.02);
  box(port, white, -2.88 + i * 0.44, 1.36, 0.049, 0.39, 0.017, 0.024);
}
for (let s of [-1, 1])
  for (let i = 0; i < 6; i++)
    box(port, white, -2 + s * 1.126, 1.23, -2 + i * 0.4, 0.02, 0.58, 0.025);
box(port, ink, -2, 1.58, 0.114, 2.38, 0.054, 0.35);
box(port, glass, -1.24, 0.927, 0.094, 0.324, 0.357, 0.022);
box(port, white, -1.09, 0.68, 0.107, 0.044, 0.03, 0.04);
for (let j = 0; j < 2; j++) {
  box(port, white, -2.53 + j * 0.58, 2, -1.75, 0.48, 0.36, 0.44);
  for (let i = 0; i < 5; i++)
    box(
      port,
      ink,
      -2.53 + j * 0.58,
      1.91 + i * 0.044,
      -1.525,
      0.37,
      0.019,
      0.016,
    );
}
for (let s of [-1, 1]) {
  cyl(port, ink, -2 + s * 0.18, 2.192, -1, 0.022, 0.87).rotation.z = s * 0.32;
  cyl(buoy, yellow, s * 0.191, 0.834, -0.075, 0.021, 1.1).rotation.z = s * 0.19;
}
for (let y of [0.36, 0.53, 1.1])
  mesh(
    buoy,
    new T.TorusGeometry(0.3 - 0.11 * y, 0.023, 8, 32),
    yellow,
    0,
    y,
    0,
  ).rotation.x = 1.57;
const beacon = cyl(
  buoy,
  new T.MeshBasicMaterial({ color: 0xff5011 }),
  0,
  1.678,
  0,
  0.064,
  0.1,
);
for (let x of [0.03, 0.65, 1.28, 1.92]) {
  cyl(port, white, x, 0.55, 0.46, 0.021, 0.48);
  box(port, white, x, 0.786, 0.46, 0.64, 0.022, 0.022);
}
for (let i = 0; i < 24; i++) {
  const stone = mesh(
    port,
    new T.DodecahedronGeometry(0.24 + Math.random() * 0.13),
    [0x8b8981, 0x736964, 0xb0a695][i % 3],
    -3.62 + i * 0.144,
    0.02,
    -2.87 + Math.random() * 0.25,
  );
  stone.rotation.set(i, i * 1.2, i * 0.38);
}
function sign(p, str, x, y, z, w, h) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#07304b";
  ctx.fillRect(0, 0, 768, 144);
  ctx.fillStyle = "white";
  ctx.font = "bold 88px Arial";
  ctx.textAlign = "center";
  ctx.fillText(str, 384, 103, 734);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  mesh(p, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z);
}
sign(port, "PACÍFICO  •  07", -2.213, 0.777, 0.046, 0.96, 0.213);
sign(boat, "MAR 07", 0.056, 0.197, 0.407, 0.54, 0.119);
port.traverse((m) => {
  if (m.isMesh && m !== surface && m !== shade) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
});

const wake = new T.MeshBasicMaterial({
  color: 0xbbedff,
  transparent: true,
  opacity: 0.68,
});
for (let i = 0; i < 12; i++)
  box(
    boat,
    wake,
    Math.random() * 0.38 - 1.14,
    0.007,
    (i % 2 ? 1 : -1) * (0.38 + Math.random() * 0.12),
    Math.random() * 0.41,
    0.012,
    0.02,
  );

port.scale.setScalar(0.21);
const cut = ocean(scene);
let section = false;
let station = false,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  goal = 1,
  hotspots = [],
  wave = 0,
  sailing = true;
export function interact(n) {
  if (n === 0) wave = performance.now() + 5000;
  if (n === 2) sailing = !sailing;
}
let following = false,
  press;
export function follow() {
  if (following) {
    reset();
    return;
  }
  following = true;
  goal = 4.45;
  pitch = 0.13;
  yaw = -0.46;
}
root.addEventListener("pointerup", (e) => {
  if (!station || !press || Math.hypot(press.x - e.x, press.y - e.y) > 6)
    return;
  const ray = new T.Raycaster();
  ray.setFromCamera({ x: (2 * e.x) / w - 1, y: 1 - (2 * e.y) / h }, cam);
  const hit = ray.intersectObjects([human, boat, buoy, radar], true)[0];
  if (!hit) return;
  let obj = hit.object;
  while (obj.parent !== port) obj = obj.parent;
  hotspots.find((h) => h.obj === obj)?.el.click();
});
export function reset() {
  following = false;
  cam.position.x = cam.position.y = 0;

  yaw = station ? -0.32 : section ? -0.14 : 0;
  pitch = station ? 0.42 : section ? 0.23 : 0.09;
  goal = 1;
}
export function change(n, cb, cross = true) {
  let was = section;
  section = cross && n >= 1 && n <= 3;
  cut.root.visible = section;
  cut.set((n - 1) * 0.5, !was);
  sun.castShadow = n === 5;
  chapter = n;
  station = n === 5;
  port.visible = station;
  globe.visible = !station && !section;
  reset();
  u.impact.value = +(n === 4);
  u.heat.value = [1, 0, 0.45, 1, 1, 1][n];
  wind.visible = n !== 4;
  pins.replaceChildren();
  hotspots = [];
  if (section) return;
  hotspots = (
    station
      ? [
          [human, "研究員", 1.2],
          [buoy, "氣象浮標", 1.7],
          [boat, "調查船", 0.47],
          [radar, "觀測站", 0.1],
        ]
      : [
          [ll(138, 1), "西太平洋"],
          [ll(213, -4), "暖水區"],
          [ll(278, -13), "秘魯沿岸"],
        ]
  ).map(([obj, label, h], j) => {
    const el = document.createElement("button");
    el.textContent =
      n === 4
        ? ["偏乾風險", "對流東移", "豪雨風險"][j]
        : n === 1 && j === 1
          ? "赤道太平洋"
          : label;
    if (j === 1 && n !== 1) el.className = "hot";
    el.onclick = () => cb(j, el.textContent);
    pins.append(el);
    return { obj, el, h };
  });
}
export function layer(k, b) {
  if (k === 0) u.layer.value = +b;
  else wind.visible = b;
}
function scale(d) {
  goal = Math.min(following ? 5 : 3.6, Math.max(0.6, goal * d));
}
document.querySelector("#plus").onclick = () => scale(1.22);
document.querySelector("#minus").onclick = () => scale(0.82);
document.querySelector("#reset").onclick = reset;
const touches = new Map(),
  dist = () => {
    let [a, b] = touches.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
root.onpointerdown = (e) => {
  press = touches.size ? null : e;
  root.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
};
root.onlostpointercapture = (e) => touches.delete(e.pointerId);
root.onpointermove = (e) => {
  let old = touches.get(e.pointerId);
  if (!old) return;
  if (touches.size === 2) {
    let d = dist();
    touches.set(e.pointerId, e);
    if (d) scale(dist() / d);
    return;
  }
  yaw += ((e.x - old.x) * 0.006) / zoom;
  pitch = Math.max(-1.4, Math.min(1.4, pitch + ((e.y - old.y) * 0.006) / zoom));
  touches.set(e.pointerId, e);
};
root.onwheel = (e) => {
  e.preventDefault();
  scale(Math.exp(-e.deltaY * 0.001));
};
let w,
  h,
  mobile,
  diam,
  boatTime = 0,
  last = 0;
function resize() {
  w = innerWidth;
  h = innerHeight;
  mobile = w <= 800 && h > w;
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.setSize(w, h);
  diam = mobile ? Math.min(0.87 * w, 0.415 * h) : Math.min(0.52 * w, 0.69 * h);
  cam.aspect = w / h;
  cam.setViewOffset(
    w,
    h,
    mobile ? 0 : -w * 0.16,
    h * (mobile ? 0.195 : 0.055),
    w,
    h,
  );
}
resize();
window.addEventListener("resize", resize);
r.setAnimationLoop((ms) => {
  let t = ms * 0.001,
    dt = Math.min(0.05, t - last);
  last = t;
  zoom += (goal - zoom) * 0.14;
  cam.position.z = Math.sqrt(1 + (h / Math.tan(5.5 * rad) / diam / zoom) ** 2);
  globe.rotation.set(pitch, yaw + 64 * rad, 0, "XYZ");
  port.rotation.set(pitch, yaw, 0, "XYZ");
  u.time.value = t;
  tracers.forEach(({ tracer, curve }, i) =>
    tracer.position.copy(
      curve.getPoint((t * (chapter === 1 ? 0.56 : 0.22) + i * 0.31) % 1),
    ),
  );
  cups.rotation.y = t * 4;
  radar.rotation.y = t * 1.8;
  buoy.position.y = 0.07 * Math.sin(t * 2);
  buoy.rotation.z = 0.08 * Math.cos(t * 2);
  if (sailing) boatTime += dt;
  boat.position.x = 1.63 * Math.sin(boatTime * 0.31);
  boat.rotation.y =
    (Math.PI * (1 - Math.tanh(7 * Math.cos(boatTime * 0.31)))) / 2;
  boat.rotation.z = 0.04 * Math.cos(t * 2);
  if (station) {
    walk(ms, dt);
    if (following) {
      const target = human.localToWorld(new V(0, 0.62, 0));
      cam.position.x = target.x;
      cam.position.y = target.y;
    }
    surface.material.uniforms.t.value = t;
    beacon.material.color.setHex(Math.sin(4 * t) > 0.46 ? 0xffff80 : 0xf6570e);
    wake.visible = sailing;
    winch.rotation.y = t;
  }
  if (section) {
    cut.root.rotation.set(pitch, yaw, 0);
    cut.tick(dt);
  }
  r.render(scene, cam);
  for (const { obj, el, h: height } of hotspots) {
    let v = station
      ? obj.localToWorld(new V(0, height, 0))
      : obj.clone().applyQuaternion(globe.quaternion);
    let hide = following || (!station && v.z < 1 / cam.position.z);
    v.project(cam);
    let x = ((v.x + 1) * w) / 2,
      y = ((1 - v.y) * h) / 2 - 34;
    if (obj === boat) {
      y += 68;
      el.classList.add("below");
    }
    if (obj === radar) y = Math.max(y, 0.1 * h + 28);
    el.style.display =
      hide ||
      y < 0.1 * h + 24 ||
      y > h * (mobile ? 0.5 : 0.8) ||
      x < 0 ||
      x > w ||
      (!mobile && x < w * 0.38)
        ? "none"
        : "";
    let left = mobile ? Math.max(44, Math.min(w - 80, x)) : x;
    el.style.setProperty("--shift", x - left + "px");
    el.style.left = left + "px";
    el.style.top = y + "px";
  }
});

