import * as T from "./assets/three.js";
export function ocean(scene) {
  const root = new T.Group();
  scene.add(root);
  const uniforms = { phase: { value: 0 }, time: { value: 0 } };
  const water = new T.Mesh(
    new T.BoxGeometry(2, 0.78, 0.68, 112, 28, 22),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 p;uniform float time,phase;
 void main(){p=position;float u=p.x*.5+.5;
 p.y+=smoothstep(.32,.39,p.y)*((.5-u)*.055*(1.-phase)+.005*sin(58.*p.x+time*3.)+.004*sin(87.*p.z+time*2.+p.x*24.));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 p;uniform float time,phase;
 void main(){
 float u=p.x*.5+.5;
 float therm=mix(mix(-.22,.22,u),mix(-.08,-.01,u),phase)+.007*sin(12.*u+time);
 float d=p.y-therm;
 float heat=smoothstep(.5,.94,u)*(1.-phase);
 vec3 warm=mix(vec3(1.,.29,.08),vec3(1.,.73,.15),smoothstep(.25,.6,d));
 warm=mix(warm,vec3(.11,.75,.86),heat);
 vec3 cold=mix(vec3(.012,.11,.32),vec3(.02,.63,.84),smoothstep(-.49,.0,d));
 vec3 c=mix(cold,warm,smoothstep(-.035,.085,d));
 c+=.04*sin(150.*d+sin(14.*u+time))*exp(-abs(d)*6.);
 c+=.05*sin(18.*p.x+time)*sin(56.*p.z+time);
 c=mix(c,vec3(.98,1.,.86),1.-smoothstep(.003,.009,abs(d)));
 if(p.y>.35)c+=.15*pow(abs(sin(35.*p.x+sin(p.z*30.+time*2.))),8.);
 if(abs(p.x)>.999)c*=.78;
 gl_FragColor=vec4(c,1.);}`,
    }),
  );
  water.position.y = -0.18;
  root.add(water);
  function text(str, x, y, z, color = "#ffffff", width = 0.44) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 126;
    const c = canvas.getContext("2d");
    c.fillStyle = "#05182de0";
    c.beginPath();
    c.roundRect(2, 2, 508, 122, 28);
    c.fill();
    c.fillStyle = color;
    c.font = "bold 72px Microsoft JhengHei, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(str, 256, 65, 478);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(
      new T.SpriteMaterial({ map, depthTest: false, depthWrite: false }),
    );
    s.renderOrder = 8;
    s.scale.set(width, width * 0.29, 1);
    s.position.set(x, y, z);
    root.add(s);
    return s;
  }
  text("西 · 印尼", -0.76, 0.78, 0);
  text("東 · 秘魯", 0.76, 0.78, 0);
  text("信風", 0.03, 0.74, 0, "#e3faff", 0.35);
  text("暖水", -0.74, 0.066, 0.37, "#ffdb85", 0.34);
  const boundary = text("溫躍層", -0.32, -0.18, 0.38);
  text("湧升流", 0.64, -0.426, 0.39, "#80faff");
  const flows = [];
  function stream(start, end, color, kind) {
    const curve = new T.CatmullRomCurve3(start.map((a) => new T.Vector3(...a)));
    const line = new T.Group();
    root.add(line);
    const mat = new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
    });
    line.add(new T.Mesh(new T.TubeGeometry(curve, 40, 0.005, 6), mat));
    const tip = new T.Mesh(new T.ConeGeometry(0.026, 0.065, 10), mat);
    line.add(tip);
    tip.position.copy(curve.getPoint(1));
    tip.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      curve.getTangent(1),
    );
    const dots = Array.from({ length: 4 }, () => {
      let d = new T.Mesh(new T.SphereGeometry(0.011, 9, 7), mat);
      line.add(d);
      return d;
    });
    flows.push({ line, curve, dots, kind, mat });
  }
  for (let z of [-0.22, 0.02, 0.26]) {
    stream(
      [
        [0.82, 0.465, z],
        [0.22, 0.52, z],
        [-0.32, 0.5, z],
        [-0.83, 0.44, z],
      ],
      0,
      0xffffff,
      "wind",
    );
    stream(
      [
        [0.7, 0.25, z],
        [0, 0.28, z],
        [-0.85, 0.29, z],
      ],
      0,
      0xffecd1,
      "west",
    );
    stream(
      [
        [-0.85, 0.29, z],
        [0, 0.28, z],
        [0.78, 0.25, z],
      ],
      0,
      0xffe4a3,
      "east",
    );
  }
  for (let x of [0.5, 0.72, 0.92])
    stream(
      [
        [x, -0.32, 0.366],
        [x, -0.07, 0.368],
        [x - 0.04, 0.1, 0.37],
        [x - 0.14, 0.18, 0.372],
      ],
      0,
      0x8affff,
      "up",
    );
  // Warm-water path across the visible face.
  stream(
    [
      [-0.5, 0.09, 0.37],
      [0, 0.105, 0.37],
      [0.52, 0.1, 0.37],
    ],
    0,
    0xfff5ca,
    "east",
  );
  stream(
    [
      [0.41, 0.105, 0.37],
      [0, 0.09, 0.37],
      [-0.51, 0.08, 0.37],
    ],
    0,
    0xfff5ca,
    "west",
  );
  let target = 0,
    clock = 0;
  return {
    root,
    set(v, instant) {
      target = v;
      if (instant) uniforms.phase.value = v;
    },
    tick(dt) {
      let s = (uniforms.phase.value +=
        (target - uniforms.phase.value) * (1 - Math.exp(-dt * 1.65)));
      uniforms.time.value += dt;
      clock += dt * (0.4 - 0.23 * s);
      boundary.position.y = -0.25 + 0.035 * s;
      for (let { kind, line, dots, curve, mat } of flows) {
        if (kind === "wind") {
          line.scale.x = 1 - 0.49 * s;
          mat.opacity = 0.98 - 0.32 * s;
        }
        if (kind === "up") {
          line.scale.y = 1 - 0.48 * s;
          line.position.y = -0.154 * s;
          mat.opacity = 1 - 0.58 * s;
        }
        if (kind === "east" || kind === "west") {
          mat.opacity =
            kind === "east"
              ? Math.min(1, Math.max(0, 4 * s - 0.8))
              : Math.max(0, 1 - 5 * s);
          line.visible = mat.opacity > 0.04;
        }
        dots.forEach((d, i) =>
          d.position.copy(curve.getPoint((clock + i / 4) % 1)),
        );
      }
    },
  };
}
