// Low-poly dusk island. The camera travels to one landmark per page section.
(() => {
  const weak = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2;
  if (!window.THREE || weak) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
  const canvas = renderer.domElement;
  canvas.id = "island";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x101a3a, 25, 60);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0x8ea2ff, 0x1a1030, 0.9));
  const sun = new THREE.DirectionalLight(0xffc28a, 0.8);
  sun.position.set(10, 14, 6);
  scene.add(sun);

  const mat = (color, glow) => new THREE.MeshStandardMaterial({ color, flatShading: true, emissive: glow ? color : 0 });
  const add = (parent, geo, color, x, y, z, glow) => {
    const m = new THREE.Mesh(geo, mat(color, glow));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cone = (r, h, n) => new THREE.ConeGeometry(r, h, n);
  const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);

  add(scene, cyl(13, 11, 1.2, 11), 0x2f6f62, 0, -0.6, 0);
  add(scene, cone(11, 7, 11), 0x3b2f4f, 0, -4.7, 0).rotation.x = Math.PI;
  const sea = add(scene, new THREE.CircleGeometry(60, 40), 0x0f2350, 0, -6, 0);
  sea.rotation.x = -Math.PI / 2;

  const ids = ["home", "workshop", "office", "archive", "arcade", "tower"];
  const spots = ids.map((id, i) => {
    const g = new THREE.Group(), a = i * Math.PI / 3;
    g.position.set(Math.sin(a) * 8, 0, Math.cos(a) * 8);
    g.rotation.y = a;
    g.userData.id = id;
    scene.add(g);
    return g;
  });
  const [home, work, office, archive, arcade, tower] = spots;
  add(home, box(2.4, 1.6, 2), 0xd9c3a5, 0, 0.8, 0);
  add(home, cone(2, 1.3, 4), 0xc4574f, 0, 2.25, 0).rotation.y = Math.PI / 4;
  add(home, box(0.5, 0.6, 0.1), 0xffc857, 0, 0.8, 1.02, true);
  add(work, box(3, 1.4, 2), 0x6c7bb5, 0, 0.7, 0);
  add(work, cyl(0.3, 0.3, 1.8, 6), 0x3d466e, 1, 2, -0.4);
  const gear = add(work, new THREE.TorusGeometry(0.6, 0.2, 5, 8), 0xffc857, -0.6, 2.2, 0, true);
  add(office, box(1.8, 3.4, 1.8), 0x4a5a94, 0, 1.7, 0);
  [0.8, 1.8, 2.8].forEach(y => add(office, box(1.3, 0.35, 0.1), 0xffc857, 0, y, 0.92, true));
  add(archive, box(3.2, 0.3, 2.2), 0xcfd5ee, 0, 0.15, 0);
  [-1.2, -0.4, 0.4, 1.2].forEach(x => add(archive, cyl(0.18, 0.18, 1.8, 7), 0xcfd5ee, x, 1.2, 0.8));
  add(archive, cone(2.4, 1, 4), 0x5fd4c4, 0, 2.6, 0).rotation.y = Math.PI / 4;
  add(arcade, box(1.4, 2.6, 1.2), 0x8b4fc9, 0, 1.3, 0);
  add(arcade, box(1.1, 0.8, 0.1), 0x5fd4c4, 0, 1.8, 0.62, true);
  add(tower, cyl(0.2, 0.9, 4.4, 5), 0xcfd5ee, 0, 2.2, 0);
  const beacon = add(tower, new THREE.IcosahedronGeometry(0.45), 0xffc857, 0, 4.8, 0, true);

  for (let i = 0; i < 36; i++) {
    const a = i * 2.4, r = i % 2 ? 11.3 : 3 + (i % 5) * 0.6;
    add(scene, cone(0.45, 1.3 + (i % 3) * 0.4, 5), 0x3f9b7a, Math.sin(a) * r, 0.7, Math.cos(a) * r);
  }
  const stars = new THREE.BufferGeometry();
  stars.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) =>
    (Math.random() - 0.5) * 120 * (i % 3 === 1 ? 0.4 : 1) + (i % 3 === 1 ? 25 : 0)), 3));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 0.2, fog: false })));

  const sections = ids.map(id => document.getElementById(id));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = () => {
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) return sections.length - 1;
    const y = scrollY + innerHeight * 0.4;
    let i = sections.length - 1;
    while (i > 0 && sections[i].offsetTop > y) i--;
    if (i === sections.length - 1) return i;
    const t = (y - sections[i].offsetTop) / (sections[i + 1].offsetTop - sections[i].offsetTop);
    return i + Math.min(1, Math.max(0, (t - 0.6) / 0.4));
  };
  let f = progress();
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    if (innerWidth > 900) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.26, 0, innerWidth, innerHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();

  const draw = time => {
    const goal = progress();
    f = still ? Math.round(goal) : f + (goal - f) * 0.06;
    const a = f * Math.PI / 3, far = (innerWidth > 900 ? 27 : 32) + Math.max(0, 1 - f) * 5;
    camera.position.set(Math.sin(a) * far, 10, Math.cos(a) * far);
    camera.lookAt(Math.sin(a) * 4, 0.5, Math.cos(a) * 4);
    canvas.style.opacity = innerWidth > 900 ? [1, 0.4, 0.9, 0.4, 0.95, 0.95][Math.round(f)] : 0.45;
    if (!still) {
      gear.rotation.z = time / 900;
      beacon.scale.setScalar(1 + Math.sin(time / 400) * 0.2);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  // Click a building to travel to it.
  const ray = new THREE.Raycaster();
  addEventListener("click", e => {
    if (e.target.closest("a,button,input,textarea,.card,header,p,h1,h2,h3")) return;
    ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera);
    const hit = ray.intersectObjects(spots, true)[0];
    if (hit) document.getElementById(hit.object.parent.userData.id).scrollIntoView();
  });
})();
