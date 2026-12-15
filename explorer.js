// Extra scenery, soft shadows and the walkable explorer. Called by island.js.
window.buildExtras = ({ THREE, scene, renderer, camera, spots, ids, map, add, box, cone, cyl, select, pick }) => {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const sun = scene.children.find(o => o.isDirectionalLight);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 });
  sun.shadow.bias = -0.0005;
  sun.intensity = 0.95;
  const ball = r => new THREE.IcosahedronGeometry(r, 1);
  const [home, work, office, archive, arcade] = spots;

  // Trees get trunks and extra layers.
  scene.children.filter(o => o.geometry?.parameters?.radius === 0.45).forEach(t => {
    const { x, y, z } = t.position;
    add(scene, cyl(0.1, 0.14, 0.5, 8), 0x7a5138, x, 0.2, z);
    add(scene, cone(0.36, 0.9, 8), 0x55b58c, x, y + 0.55, z);
  });
  // Building details.
  add(home, box(0.45, 0.9, 0.1), 0x5b3a29, -0.65, 0.45, 1.03);
  add(home, box(0.35, 1, 0.35), 0x8d5a4a, 0.7, 2.4, -0.3);
  add(home, box(0.45, 0.45, 0.08), 0xffd98a, 0.65, 0.8, 1.02, true);
  [-0.9, 0, 0.9].forEach(x => add(work, box(0.55, 0.5, 0.08), 0x9fe8ff, x, 0.8, 1.02, true));
  add(work, box(3.2, 0.15, 2.2), 0x394374, 0, 1.45, 0);
  add(office, box(2, 0.2, 2), 0xaab4d8, 0, 3.5, 0);
  add(office, cyl(0.04, 0.04, 1, 6), 0xcfd5ee, 0.5, 4.1, 0);
  add(archive, box(3.6, 0.15, 2.6), 0xaab4d8, 0, 0.05, 0);
  add(arcade, box(1.6, 0.4, 1.4), 0xffc857, 0, 2.75, 0, true);
  add(arcade, box(1.3, 0.15, 0.5), 0x2b2150, 0, 1.15, 0.75);
  // Paths, lamps and rocks.
  spots.forEach((_, i) => {
    const a = i * Math.PI / 3;
    for (let r = 1.4; r < 6.4; r += 0.8)
      add(scene, cyl(0.42, 0.42, 0.06, 9), 0xc9b48f, Math.sin(a) * r, 0.02, Math.cos(a) * r);
    const b = a + 0.5, x = Math.sin(b) * 5, z = Math.cos(b) * 5;
    add(scene, cyl(0.05, 0.08, 1.4, 8), 0x2b3156, x, 0.7, z);
    add(scene, ball(0.17), 0xffd98a, x, 1.5, z, true);
    add(scene, ball(0.35), 0x8a90ad, Math.sin(b) * 10, 0.1, Math.cos(b) * 10);
  });
  const clouds = [0, 1, 2, 3].map(i => {
    const c = new THREE.Group();
    [[0, 0, 1.1], [1, -0.1, 0.8], [-1, -0.2, 0.7]].forEach(([x, y, r]) => add(c, ball(r), 0x7f8bc4, x, y, 0));
    c.position.set(-18 + i * 11, 8 + (i % 2) * 2, -12 - (i % 2) * 4);
    scene.add(c);
    return c;
  });
  scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  // Moving water.
  scene.children.find(o => o.geometry?.type === "CircleGeometry").visible = false;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(150, 150, 70, 70),
    new THREE.MeshStandardMaterial({ color: 0x17408a, roughness: 0.35, metalness: 0.3, flatShading: true }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -5;
  scene.add(water);

  // The explorer: an original little character.
  const hero = new THREE.Group();
  const part = (geo, color, x, y, z) => { const m = add(hero, geo, color, x, y, z); m.castShadow = true; return m; };
  const legs = [-0.18, 0.18].map(x => part(box(0.22, 0.45, 0.25), 0x2b3156, x, 0.25, 0));
  part(cyl(0.3, 0.42, 0.7, 12), 0xffc857, 0, 0.82, 0);
  part(box(0.45, 0.5, 0.22), 0x2aa89a, 0, 0.88, -0.38);
  part(ball(0.34), 0xe0ac86, 0, 1.45, 0);
  part(ball(0.35), 0x1d1a22, 0, 1.58, -0.06);
  [-0.12, 0.12].forEach(x => part(ball(0.045), 0x111111, x, 1.46, 0.31));
  hero.scale.setScalar(1.15);
  scene.add(hero);

  const keys = new Set();
  const KEY = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
  let active = false, near = null, goal = null, last = 0;
  addEventListener("keydown", e => {
    if (!active || e.target.closest("input,textarea")) return;
    if (KEY[e.code]) { e.preventDefault(); keys.add(KEY[e.code]); goal = null; }
    if (e.code === "Enter" && near && !e.target.closest("a,button")) location.hash = near;
  });
  addEventListener("keyup", e => keys.delete(KEY[e.code]));
  addEventListener("blur", () => keys.clear());
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  addEventListener("click", e => {
    if (!active || e.target !== map || pick(e)) return;
    ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera);
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(ground, p) && p.length() < 12) goal = p;
  });
  map.querySelector(".hint").innerHTML = matchMedia("(pointer: coarse)").matches
    ? "<strong>Explore the island</strong><span>Tap the ground to walk</span><span>Tap a building, then Enter</span>"
    : "<strong>Explore the island</strong><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows to walk</span><span>Click the ground to move</span><span><kbd>Enter</kbd> to go inside</span>";

  const update = (time, show) => {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    active = show;
    let x = keys.has("r") - keys.has("l"), z = keys.has("d") - keys.has("u");
    if (goal) {
      x = goal.x - hero.position.x; z = goal.z - hero.position.z;
      if (Math.hypot(x, z) < 0.2) { goal = null; x = z = 0; }
    }
    const len = Math.hypot(x, z), moving = show && len > 0;
    if (moving) {
      const p = hero.position;
      p.x += x / len * 6 * dt; p.z += z / len * 6 * dt;
      if (p.length() > 12) p.setLength(12);
      spots.forEach(s => {
        const dx = p.x - s.position.x, dz = p.z - s.position.z, d = Math.hypot(dx, dz);
        if (d < 2.2) { p.x = s.position.x + dx / d * 2.2; p.z = s.position.z + dz / d * 2.2; goal = null; }
      });
      hero.rotation.y = Math.atan2(x, z);
    }
    legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(time / 90 + i * Math.PI) * 0.7 : 0);
    const i = spots.findIndex(s => s.position.distanceTo(hero.position) < 3.8);
    const found = show && i >= 0 ? ids[i] : null;
    if (found) select(found); else if (near) select(null);
    near = found;
    const w = water.geometry.attributes.position;
    for (let k = 0; k < w.count; k++) w.setZ(k, Math.sin(w.getX(k) * 0.35 + time / 900) * 0.3 + Math.cos(w.getY(k) * 0.3 + time / 1100) * 0.3);
    w.needsUpdate = true;
    clouds.forEach(c => c.position.x = c.position.x > 25 ? -25 : c.position.x + dt * 0.4);
    hero.scale.setScalar(innerWidth <= 720 ? 1.7 : 1.15);
  };
  update.hero = hero;
  return update;
};
