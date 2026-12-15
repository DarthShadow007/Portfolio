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
  scene.fog = new THREE.Fog(0x101a3a, 40, 110);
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

  const info = {
    home: ["Home", "Who I am, my résumé and links."],
    workshop: ["Workshop", "The projects I have built."],
    office: ["Office", "My internship and volunteering."],
    archive: ["Archive", "Certificates and skills."],
    arcade: ["Arcade", "Mini games. Take a break."],
    tower: ["Signal tower", "Send me a message."]
  };
  document.body.classList.add("has-island");
  const map = document.getElementById("map");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const labels = ids.map(id => {
    const a = document.createElement("a");
    a.className = "spot";
    a.href = "#" + id;
    a.innerHTML = `<b>${info[id][0]}</b><span>${info[id][1]}<br><em>Enter</em></span>`;
    // On touch, the first tap shows the description and the second one enters.
    let touch = false;
    a.addEventListener("pointerdown", e => touch = e.pointerType === "touch");
    a.addEventListener("click", e => {
      if (touch && !a.classList.contains("on")) { e.preventDefault(); select(id); }
    });
    a.addEventListener("pointerenter", e => e.pointerType !== "touch" && select(id));
    a.addEventListener("pointerleave", e => e.pointerType !== "touch" && select(null));
    document.body.append(a);
    return a;
  });
  let active = null;
  const select = id => {
    active = id;
    labels.forEach((a, i) => a.classList.toggle("on", ids[i] === id));
  };

  const ray = new THREE.Raycaster();
  const pick = e => {
    if (document.body.classList.contains("in-page") || e.target !== map) return null;
    ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camera);
    const hit = ray.intersectObjects(spots, true)[0];
    return hit ? hit.object.parent.userData.id : null;
  };
  addEventListener("pointermove", e => {
    if (e.pointerType === "touch" || e.target.closest(".spot")) return;
    select(pick(e));
    document.body.style.cursor = active ? "pointer" : "";
  });
  addEventListener("click", e => {
    if (e.target.closest(".spot")) return;
    const id = pick(e);
    if (e.pointerType === "touch" && id !== active) return select(id);
    if (id) location.hash = id; else select(null);
  });

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
  };
  addEventListener("resize", resize);
  resize();

  const extras = window.buildExtras?.({ THREE, scene, renderer, camera, spots, ids, map, add, box, cone, cyl, select, pick });
  let t = 0, angle = 0, dist = 27;
  const v = new THREE.Vector3();
  const draw = time => {
    const page = ids.indexOf(location.hash.slice(1));
    const inPage = page > 0;
    const wide = innerWidth > 900;
    const goalT = inPage ? 1 : Math.min(1, scrollY / (map.offsetTop - 80));
    const ease = still ? 1 : 0.07;
    t += (goalT - t) * ease;
    const goalA = inPage ? page * Math.PI / 3 : 0;
    angle += Math.atan2(Math.sin(goalA - angle), Math.cos(goalA - angle)) * ease;
    const fit = Math.max(1, 1.25 / camera.aspect);
    dist += ((inPage ? 20 : 27 + t * 3) * fit - dist) * ease;
    camera.position.set(Math.sin(angle) * dist, dist * (0.37 + 0.18 * t), Math.cos(angle) * dist);
    camera.lookAt(0, 0.5, 0);
    // Phones: move in close and follow the explorer.
    const phone = innerWidth <= 720;
    if (phone && !inPage && extras) {
      const look = new THREE.Vector3(0, 0.5, 0).lerp(extras.hero.position, t);
      camera.position.lerp(look.clone().add(new THREE.Vector3(0, 16, 23)), t);
      camera.lookAt(look);
    }
    if (wide && t < 0.99) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.26 * (1 - t), 0, innerWidth, innerHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    canvas.style.opacity = inPage ? 0.3 : wide ? 1 : 0.45 + t * 0.55;
    if (!still) {
      gear.rotation.z = time / 900;
      beacon.scale.setScalar(1 + Math.sin(time / 400) * 0.2);
    }
    const show = !inPage && goalT > 0.85 && t > 0.85;
    spots.forEach((s, i) => {
      s.scale.setScalar(s.scale.x + ((ids[i] === active ? 1.2 : 1) - s.scale.x) * 0.15);
      v.set(s.position.x, i === 5 ? 6 : 4.2, s.position.z).project(camera);
      const a = labels[i];
      a.style.display = show && (!phone || ids[i] === active || Math.abs(v.x) < 0.75) ? "" : "none";
      a.style.left = Math.min(innerWidth - 80, Math.max(80, (v.x + 1) / 2 * innerWidth)) + "px";
      a.style.top = (1 - v.y) / 2 * innerHeight + "px";
    });
    extras?.(time, show);
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
})();
