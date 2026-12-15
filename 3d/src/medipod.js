// The Medi-Pod in 3D, made with Three.js.
// Every size is in millimeters and comes from my drawing MP-ASM-001.
// x goes along the tray, y goes up, and z comes out toward you.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const BAYS = [-97.5, -32.5, 32.5, 97.5]; // the 4 spots on the tray, 65 mm apart
const BAY_Z = -3.5;
const FLOOR = 5; // how high the pods sit inside the tray

// A rectangle with round corners
function roundRect(w, h, r, path = new THREE.Shape()) {
  const x = w / 2, y = h / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y); path.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x, y - r); path.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  path.lineTo(-x + r, y); path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(-x, -y + r); path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

// Give a flat shape some thickness. "up" means it stands on the floor, otherwise it faces front.
function thick(shape, depth, { up = false, bevel = 0, curve = 8 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, curveSegments: curve, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3,
  });
  g.translate(0, 0, bevel);
  if (up) g.rotateX(-Math.PI / 2);
  return g;
}

// The clear lid: stack rounded rectangles that get smaller near the top
function lidShape(w, d, h, r, round) {
  const rings = [], N = 6;
  const ring = (y, inset) => {
    const a = w / 2 - inset, b = d / 2 - inset, c = Math.max(1.5, r - inset * .35), pts = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, q]) => {
      for (let i = 0; i <= N; i++) {
        const t = (q + i / N) * Math.PI / 2;
        pts.push([sx * (a - c) + Math.cos(t) * c, y, sz * (b - c) + Math.sin(t) * c]);
      }
    });
    rings.push(pts);
  };
  ring(0, 0);
  for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; ring(h - round + Math.sin(t) * round, (1 - Math.cos(t)) * round); }
  const pos = rings.flat(2), n = rings[0].length, idx = [];
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + (i + 1) % n;
    idx.push(a, a + n, b, b, a + n, b + n);
  }
  const top = pos.length / 3, last = (rings.length - 1) * n;
  pos.push(0, h, 0);
  for (let i = 0; i < n; i++) idx.push(last + i, top, last + (i + 1) % n);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Words are drawn on a small canvas and used as a picture on a flat piece
function words(lines, w, h, color) {
  const k = 10, c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = w * k; c.height = h * k;
  x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle";
  lines.forEach(([text, size, y, weight]) => { x.font = `${weight} ${size * k}px Archivo, Arial, sans-serif`; x.fillText(text, c.width / 2, y * k); });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
}

export async function mount(canvas) {
  await document.fonts?.load("700 20px Archivo").catch(() => {});
  const phone = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = !phone; // phones skip the shadows so it stays fast
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  pm.dispose();
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(-190, 330, 260); sun.target.position.set(0, 50, 0);
  sun.castShadow = !phone; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .6;
  Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -190, near: 50, far: 900 });
  scene.add(sun, sun.target);

  const mat = (color, roughness = .55, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...more });
  const M = {
    white: mat(0xf3f4f6), tray: mat(0xb9c3d8), navy: mat(0x131c55, .45), grey: mat(0x858b99, .45), dark: mat(0x1b1d25, .4),
    divider: mat(0xc9cfe0, .5), grip: mat(0xc3c8d0, .7), inside: mat(0x97a1b6, .8), gold: mat(0xd79a2b, .3, { metalness: .7 }),
    red: mat(0xe8684a, .35), blue: mat(0x9ccdf0, .35), pill: mat(0xffffff, .4),
    lid: new THREE.MeshPhysicalMaterial({ color: 0x8fc8f2, roughness: .1, transparent: true, opacity: .36, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }),
  };
  const root = new THREE.Group(); scene.add(root);
  const put = (parent, geo, material, x = 0, y = 0, z = 0, shadow = true) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = shadow;
    parent.add(m); return m;
  };

  // Charging tray: a flat base with a frame on top that has 4 holes in it
  const tray = new THREE.Group(); root.add(tray);
  put(tray, thick(roundRect(275, 82, 12), FLOOR, { up: true, bevel: 1.2 }), M.tray);
  const frame = roundRect(275, 82, 12);
  BAYS.forEach(x => {
    const hole = new THREE.Path(), p = roundRect(61.5, 65.5, 11).getPoints(8).map(v => new THREE.Vector2(v.x + x, v.y - BAY_Z));
    frame.holes.push(hole.setFromPoints(p.reverse()));
  });
  put(tray, thick(frame, 3, { up: true }), M.tray, 0, FLOOR, 0);
  const pin = new THREE.CylinderGeometry(2.2, 2.2, .8, 16);
  BAYS.forEach(x => [-12, 0, 12].forEach(dx => put(tray, pin, M.gold, x + dx, FLOOR + .3, BAY_Z - 24, false)));

  // Date widget
  const widget = new THREE.Group(); widget.position.set(BAYS[0], FLOOR, BAY_Z); root.add(widget);
  const arch = new THREE.Shape();
  arch.moveTo(-29, 0); arch.lineTo(29, 0); arch.lineTo(29, 88); arch.absarc(0, 88, 29, 0, Math.PI, false); arch.lineTo(-29, 0);
  put(widget, thick(arch, 64, { bevel: 3, curve: 28 }), M.white, 0, 0, -32);
  const today = words([["TODAY IS", 7, 6, 600]], 46, 12, "#4a4d55"); today.position.set(0, 88, 32.2); widget.add(today);
  const screen = new THREE.Group(); screen.position.set(0, 47, 32); widget.add(screen);
  put(screen, thick(roundRect(46, 45, 9), 2.4, { bevel: .5 }), M.navy);
  const date = words([["MON", 12.5, 14.5, 700], ["22", 16, 30, 700]], 46, 45, "#ffffff"); date.position.z = 2.6; screen.add(date);

  // The 3 pods
  const full = roundRect(60, 64, 10);
  // The body is a hollow shell, 2 mm thick
  const shell = roundRect(60, 64, 10); shell.holes.push(roundRect(56, 60, 8, new THREE.Path()));
  // The bottom part of the shell has a gap in the front for the drawer. y = -32 is the front once it stands up.
  const notch = new THREE.Shape();
  notch.moveTo(23.4, -31.4);
  notch.absarc(20, -22, 10, -1.22, 0, false); notch.lineTo(30, 22); notch.absarc(20, 22, 10, 0, Math.PI / 2, false);
  notch.lineTo(-20, 32); notch.absarc(-20, 22, 10, Math.PI / 2, Math.PI, false); notch.lineTo(-30, -22);
  notch.absarc(-20, -22, 10, Math.PI, Math.PI + 1.22, false);
  notch.lineTo(-23.4, -29.3); notch.absarc(-20, -22, 8, Math.PI + 1.22, Math.PI, true); notch.lineTo(-28, 22);
  notch.absarc(-20, 22, 8, Math.PI, Math.PI / 2, true); notch.lineTo(20, 30); notch.absarc(20, 22, 8, Math.PI / 2, 0, true);
  notch.lineTo(28, -22); notch.absarc(20, -22, 8, 0, -1.22, true); notch.lineTo(23.4, -31.4);
  // The floor under the pills, with one opening for each of the 4 compartments
  const deck = roundRect(56, 60, 8), DOOR = 13, SPOTS = [[-13, -13], [13, -13], [-13, 13], [13, 13]];
  SPOTS.forEach(([x, z]) => deck.holes.push(new THREE.Path().setFromPoints([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => new THREE.Vector2(x + a * DOOR / 2, -z + b * DOOR / 2)))));
  const G = {
    low: thick(full, 5, { up: true }), mid: thick(notch, 16.5, { up: true }), high: thick(shell, 74.5, { up: true }), deck: thick(deck, 1.6, { up: true }),
    door: new THREE.BoxGeometry(DOOR - .5, 1.4, DOOR - .5).translate((DOOR - .5) / 2, 0, 0), ramp: new THREE.BoxGeometry(55.6, 1.4, 52),
    grip: thick(roundRect(22, 56, 11), .5), lid: lidShape(58, 62, 30, 10, 14),
    wallA: new THREE.BoxGeometry(52, 17, 1.4), wallB: new THREE.BoxGeometry(1.4, 17, 54),
    label: thick(roundRect(50, 14, 4), 1.8, { bevel: .4 }), button: thick(roundRect(44, 20, 8), 4.6, { bevel: 1 }),
    round: new THREE.SphereGeometry(4.6, 20, 14), capsule: new THREE.CapsuleGeometry(3.6, 7, 6, 14), tablet: new THREE.CylinderGeometry(5.2, 5.2, 2.6, 24),
  };
  const front = thick(roundRect(45.6, 15.4, 2.5), 2, { bevel: .4 });
  const pods = ["Morning", "Noon", "Night"].map((name, i) => {
    const pod = new THREE.Group(); pod.position.set(BAYS[i + 1], FLOOR, BAY_Z); root.add(pod);
    // Morning gets its own copies of the materials so it can turn see-through
    const see = i === 0 ? { white: M.white.clone(), grip: M.grip.clone(), dark: M.dark.clone(), grey: M.grey.clone() } : M;
    const body = [put(pod, G.low, M.white), put(pod, G.mid, see.white, 0, 5, 0), put(pod, G.high, see.white, 0, 21.5, 0)];
    [1, -1].forEach(s => { const g = put(pod, G.grip, see.grip, s * 29.7, 50, 0, false); g.rotation.y = s * Math.PI / 2; });
    put(pod, G.deck, M.white, 0, 94.2, 0);
    // Each door is hinged on the side near the outside wall and swings down
    const doors = SPOTS.map(([x, z]) => { const h = new THREE.Group(), o = Math.sign(x); h.position.set(x + o * (DOOR - .5) / 2, 95, z); h.scale.x = -o; pod.add(h); put(h, G.door, M.divider); return h; });
    const ramp = put(pod, G.ramp, M.inside, 0, 43.4, -14); ramp.rotation.x = Math.atan2(42, 30);
    const top = new THREE.Group(); top.position.y = 96; pod.add(top);
    put(top, G.wallA, M.divider, 0, 8.5, 0); put(top, G.wallB, M.divider, 0, 8.5, 0);
    const pills = [put(pod, G.round, M.red), put(pod, G.capsule, M.blue), put(pod, G.tablet, M.pill)];
    const lid = put(pod, G.lid, M.lid, 0, 96, 0, false); lid.renderOrder = 2;
    const label = new THREE.Group(); label.position.set(0, 76, 32); pod.add(label);
    put(label, G.label, see.dark); const t1 = words([[name, 8, 7.2, 600]], 50, 14, "#ffffff"); t1.position.z = 2; label.add(t1);
    const button = new THREE.Group(); button.position.set(0, 44, 32); pod.add(button);
    put(button, G.button, see.grey); const t2 = words([["PUSH", 9.5, 10.4, 700]], 44, 20, "#ffffff"); t2.position.z = 4.8; button.add(t2);
    const drawer = new THREE.Group(); drawer.position.set(0, 5.4, 32); pod.add(drawer);
    put(drawer, front, M.navy, 0, 7.8, -1.2);
    put(drawer, new THREE.BoxGeometry(44, 1.2, 33), M.navy, 0, .8, -17); put(drawer, new THREE.BoxGeometry(44, 13.6, 1.6), M.navy, 0, 7.4, -33);
    [1, -1].forEach(s => put(drawer, new THREE.BoxGeometry(1.6, 13.6, 33), M.navy, s * 21.4, 7.4, -17));
    return { pod, top, lid, label, button, drawer, doors, pills, body, see, print: [t1.material, t2.material] };
  });

  // A soft dark spot under the tray so it looks like it is sitting on something
  const sc = document.createElement("canvas"); sc.width = sc.height = 256;
  const sx = sc.getContext("2d"), sg = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  sg.addColorStop(0, "rgba(20,24,34,.5)"); sg.addColorStop(.55, "rgba(20,24,34,.26)"); sg.addColorStop(1, "rgba(20,24,34,0)");
  sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 170), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(6, -.5, 6); root.add(ground);

  // The path each pill takes from its compartment to the drawer: [time, x, y, z, turn x, turn z].
  // The two in back land on the ramp and slide forward. The blue one in front falls straight in.
  const H2 = Math.PI / 2;
  const PATHS = [
    [[0, -13, 100.6, -13, 0, 0], [.34, -13, 47.5, -13, 1, 0], [.62, -12.5, 28, .5, 3, 0], [.78, -12, 11.4, 9, 4, 0], [.86, -12, 13.2, 10.5, 4.4, 0], [.94, -12, 11.4, 11, 4.6, 0], [1, -12, 11.4, 11, 4.6, 0]],
    [[.04, 13, 99.6, 13, 0, H2], [.12, 13, 96, 13, 0, .25], [.44, 9, 12.5, 15, 0, .1], [.52, 5, 14.6, 17, 0, .9], [.6, 2, 10.4, 19, 0, H2], [1, 2, 10.4, 19, 0, H2]],
    [[.08, 13, 97.4, -13, 0, 0], [.16, 13, 94, -13, 0, 1.2], [.42, 13, 46, -13, .95, 0], [.7, 13, 27, 0, .95, 0], [.84, 12.5, 9.4, 8, .3, 0], [.91, 12.5, 10.4, 9, .1, 0], [.97, 12.5, 8.1, 9.5, 0, 0], [1, 12.5, 8.1, 9.5, 0, 0]],
  ];
  function along(path, t) {
    if (t <= path[0][0]) return path[0];
    for (let k = 1; k < path.length; k++) if (t <= path[k][0]) {
      const a = path[k - 1], b = path[k], u = (t - a[0]) / (b[0] - a[0]);
      const fall = b[2] < a[2] ? u * u : 1 - (1 - u) * (1 - u); // falling speeds up, bouncing slows down
      return a.map((v, n) => v + (b[n] - v) * (n === 2 ? fall : u));
    }
    return path[path.length - 1];
  }

  // Everything the scroll can change. GSAP moves these numbers and draw() uses them.
  const state = { az: -36, el: 20, x: 0, y: 58, z: 0, wide: 330, tall: 190, spin: 0, push: 0, see: 0, door: 0, fall: 0, drawer: 0, lift: 0, apart: 0 };
  const camera = new THREE.PerspectiveCamera(26, 1, 50, 6000), aim = new THREE.Vector3(), RAD = Math.PI / 180;
  let W = 1, H = 1, narrow = false, dpr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2);

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; narrow = W < 800;
    if (!W || !H) return;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H;
  }
  function draw() {
    if (!W || !H) return;
    const s = state, a = s.apart;
    root.rotation.y = s.spin * RAD;
    widget.position.y = FLOOR + a * 34; screen.position.z = 32 + a * 26;
    pods.forEach((p, i) => {
      const hero = i === 0 ? 1 : 0, lift = s.lift * hero;
      p.pod.position.set(BAYS[i + 1] + lift * 8, FLOOR + a * 34 + lift * 62, BAY_Z + lift * 58);
      p.pod.rotation.y = lift * -38 * RAD;
      p.top.position.y = 96 + a * 24; p.lid.position.y = 96 + a * 64;
      p.label.position.z = 32 + a * 34;
      p.button.position.z = 32 + a * 46 - s.push * 3 * hero;
      p.drawer.position.z = 32 + a * 62 + s.drawer * 29 * hero;
      p.doors.forEach(d => { d.rotation.z = -s.door * hero * 1.45 * Math.sign(d.scale.x); });
      // Pills start in the top and end in the drawer, and move along with whichever one they are in
      const fall = s.fall * hero, up = p.top.position.y - 96, out = p.drawer.position.z - 32;
      p.pills.forEach((m, k) => {
        const q = along(PATHS[k], fall);
        m.position.set(q[1], q[2] + (fall < .5 ? up : 0), q[3] + (fall < .5 ? 0 : out));
        m.rotation.set(q[4], 0, q[5]);
      });
      if (hero) {
        const fade = (m, to) => { const o = 1 + (to - 1) * s.see; m.opacity = o; const t = o < .99; if (m.transparent !== t) { m.transparent = t; m.depthWrite = !t; m.needsUpdate = true; } };
        fade(p.see.white, .13); fade(p.see.grip, .1); fade(p.see.dark, .2); fade(p.see.grey, .3);
        p.print.forEach(m => { m.opacity = 1 - s.see * .45; });
        p.body.forEach(m => { m.castShadow = !phone && s.see < .3; });
      }
    });
    // Put the camera on a circle around the point we look at, far enough back that it all fits
    const rw = narrow ? .94 : .6, rh = narrow ? .6 : .82, t = Math.tan(camera.fov / 2 * RAD);
    const dist = Math.max(s.wide / 2 / (t * camera.aspect * rw), s.tall / 2 / (t * rh));
    aim.set(s.x, s.y, s.z);
    camera.position.set(Math.sin(s.az * RAD) * Math.cos(s.el * RAD), Math.sin(s.el * RAD), Math.cos(s.az * RAD) * Math.cos(s.el * RAD)).multiplyScalar(dist).add(aim);
    camera.lookAt(aim);
    // Words go on the left on a computer and at the bottom on a phone, so slide the picture over
    camera.setViewOffset(W, H, narrow ? 0 : -W * .19, narrow ? H * .11 : -H * .05, W, H);
    renderer.render(scene, camera);
  }
  // If a device is slow, draw fewer pixels
  function easier() { if (dpr <= 1) return false; dpr = Math.max(1, dpr * .75); renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); resize(); return true; }
  resize();
  return { state, draw, resize, easier };
}
