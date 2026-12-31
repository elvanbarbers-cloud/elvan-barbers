(function () {
  const mount = document.getElementById("machineStage");
  if (!mount || typeof THREE === "undefined") return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const titleEl = document.getElementById("machine3dTitle");
  const picks = document.getElementById("machinePicks");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  camera.position.set(0, 0.18, 4.7);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xd7e4ff, 0x080604, 0.28));
  scene.add(new THREE.AmbientLight(0xffe8c4, 0.12));
  const key = new THREE.DirectionalLight(0xfff1d0, 1.7);
  key.position.set(2.4, 3.2, 3.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd7e6ff, 1.55);
  rim.position.set(-3.1, 1.6, -2.2);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffc44a, 0.55, 10);
  fill.position.set(0.2, -0.2, 2.8);
  scene.add(fill);
  const top = new THREE.SpotLight(0xffffff, 0.62, 12, 0.48, 0.4, 1);
  top.position.set(0.1, 4.2, 1.8);
  top.target.position.set(0, 0.2, 0);
  scene.add(top);
  scene.add(top.target);

  function canvasTexture(draw, size) {
    const canvas = document.createElement("canvas");
    canvas.width = size || 512;
    canvas.height = size || 512;
    draw(canvas.getContext("2d"), canvas.width, canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
  }

  const glossMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#0b0b0d";
    ctx.fillRect(0, 0, w, h);
    const bands = [
      [0.16, 0.07, "rgba(255,255,255,0.07)"],
      [0.34, 0.045, "rgba(214,222,230,0.28)"],
      [0.5, 0.03, "rgba(255,255,255,0.16)"],
      [0.66, 0.05, "rgba(170,182,196,0.2)"],
      [0.82, 0.04, "rgba(255,255,255,0.08)"],
    ];
    bands.forEach((band) => {
      const x = w * band[0];
      const width = w * band[1];
      const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.5, band[2]);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(x, 0, width, h);
    });
  });

  const goldMap = canvasTexture((ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, "#8a5a12");
    gradient.addColorStop(0.22, "#f0c45a");
    gradient.addColorStop(0.48, "#ffe7a0");
    gradient.addColorStop(0.7, "#d4a03a");
    gradient.addColorStop(1, "#9a6818");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });

  const logoMap = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f4d27a";
    ctx.textAlign = "center";
    ctx.font = "700 92px Arial, sans-serif";
    ctx.fillText("ELVAN", w / 2, h * 0.46);
    ctx.font = "600 36px Arial, sans-serif";
    ctx.fillStyle = "#ffe7a8";
    ctx.fillText("BARBER'S", w / 2, h * 0.64);
  }, 512);
  logoMap.wrapS = THREE.ClampToEdgeWrapping;
  logoMap.wrapT = THREE.ClampToEdgeWrapping;

  const foilMap = canvasTexture((ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, "#eef2f5");
    gradient.addColorStop(0.5, "#b7c0c8");
    gradient.addColorStop(1, "#7f8890");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(16,20,24,.78)";
    for (let y = 3; y < h; y += 4) {
      for (let x = 3; x < w; x += 4) {
        ctx.beginPath();
        ctx.arc(x + ((y / 4) % 2) * 2, y, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 256);

  const chromeMap = canvasTexture((ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.35, "#cfd6dc");
    gradient.addColorStop(0.7, "#f4f7f9");
    gradient.addColorStop(1, "#8e979f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }, 256);

  const gloss = new THREE.MeshStandardMaterial({
    map: glossMap,
    color: 0x45454c,
    metalness: 0.5,
    roughness: 0.13,
  });
  const glossHead = new THREE.MeshStandardMaterial({
    map: glossMap,
    color: 0x8a8a94,
    metalness: 0.34,
    roughness: 0.22,
  });
  const gold = new THREE.MeshStandardMaterial({
    map: goldMap,
    color: 0xfff1c4,
    metalness: 0.92,
    roughness: 0.2,
  });
  const goldDeep = new THREE.MeshStandardMaterial({
    map: goldMap,
    color: 0xe0b04a,
    metalness: 0.9,
    roughness: 0.26,
  });
  const chrome = new THREE.MeshStandardMaterial({
    map: chromeMap,
    color: 0xffffff,
    metalness: 0.78,
    roughness: 0.16,
  });
  const steel = new THREE.MeshStandardMaterial({
    map: chromeMap,
    color: 0xdde3e8,
    metalness: 0.74,
    roughness: 0.22,
  });
  const foil = new THREE.MeshStandardMaterial({
    map: foilMap,
    metalness: 0.88,
    roughness: 0.26,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x141416,
    metalness: 0.28,
    roughness: 0.32,
  });
  const logoMat = new THREE.MeshStandardMaterial({
    map: logoMap,
    transparent: true,
    metalness: 0.22,
    roughness: 0.38,
  });

  function roundedRect(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    shape.moveTo(x + r, y);
    shape.lineTo(x + width - r, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + r);
    shape.lineTo(x + width, y + height - r);
    shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    shape.lineTo(x + r, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  }

  function extruded(width, height, depth, radius, material) {
    const geometry = new THREE.ExtrudeGeometry(roundedRect(width, depth, radius), {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.center();
    return new THREE.Mesh(geometry, material);
  }

  function add(group, mesh, position, rotation) {
    if (position) mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    group.add(mesh);
    return mesh;
  }

  function lathe(profile, material, flatten) {
    const points = profile.map((pair) => new THREE.Vector2(pair[0], pair[1]));
    const geometry = new THREE.LatheGeometry(points, 64);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.z = flatten;
    return mesh;
  }

  function curvedBladePlate(width, height, depth, material) {
    const shape = new THREE.Shape();
    const hw = width / 2;
    const hh = height / 2;
    const arc = 0.028;
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh * 0.15);
    shape.quadraticCurveTo(0, hh + arc, -hw, hh * 0.15);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 18,
    });
    geometry.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geometry, material);
  }

  function blade(group, width, y, z, teeth) {
    add(group, curvedBladePlate(width, 0.026, 0.15, steel), [0, y, z]);
    add(group, curvedBladePlate(width - 0.018, 0.016, 0.132, chrome), [0, y + 0.024, z + 0.018]);
    const gap = width / teeth;
    const start = -((teeth - 1) * gap) / 2;
    for (let i = 0; i < teeth; i += 1) {
      const x = start + i * gap;
      const t = x / Math.max(width / 2, 0.001);
      const curve = (1 - t * t) * 0.03;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(Math.max(gap * 0.26, 0.006), 0.092, 0.022), chrome);
      add(group, tooth, [x, y + 0.078 + curve, z + 0.072]);
    }
  }

  function brandPlate(group, width, height, y, z) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(width, height), logoMat);
    add(group, plate, [0, y, z]);
  }

  function makeClipper() {
    const group = new THREE.Group();
    const flatten = 0.72;
    add(group, lathe([
      [0.001, -1.0],
      [0.086, -1.0],
      [0.108, -0.92],
      [0.128, -0.58],
      [0.142, -0.22],
      [0.148, 0.06],
      [0.142, 0.18],
      [0.128, 0.26],
      [0.001, 0.26],
    ], gloss, flatten));
    add(group, extruded(0.34, 0.3, 0.2, 0.05, glossHead), [0, 0.43, 0.016]);
    add(group, extruded(0.3, 0.012, 0.18, 0.03, chrome), [0, 0.28, 0.01]);
    brandPlate(group, 0.24, 0.15, 0.08, 0.108);
    blade(group, 0.44, 0.58, 0.034, 34);
    const lever = extruded(0.032, 0.3, 0.04, 0.012, dark);
    add(group, lever, [-0.168, 0.28, 0.012], [0.1, 0, 0.38]);
    const leverTip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), dark);
    add(group, leverTip, [-0.2, 0.14, 0.012]);
    const switchBody = extruded(0.03, 0.11, 0.026, 0.01, dark);
    add(group, switchBody, [0.132, -0.06, 0.012]);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), goldDeep);
    add(group, led, [0, -0.7, 0.1]);
    group.userData.label = "Máquina de corte";
    return group;
  }

  function makeTrimmer() {
    const group = new THREE.Group();
    const flatten = 0.72;
    add(group, lathe([
      [0.001, -0.94],
      [0.07, -0.94],
      [0.086, -0.86],
      [0.102, -0.52],
      [0.112, -0.18],
      [0.118, 0.06],
      [0.112, 0.16],
      [0.1, 0.24],
      [0.001, 0.24],
    ], gloss, flatten));
    add(group, extruded(0.27, 0.26, 0.16, 0.042, glossHead), [0, 0.41, 0.014]);
    add(group, extruded(0.22, 0.01, 0.13, 0.022, chrome), [0, 0.26, 0.008]);
    brandPlate(group, 0.18, 0.12, 0.08, 0.086);
    blade(group, 0.34, 0.54, 0.03, 28);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), goldDeep);
    add(group, led, [0, -0.66, 0.078]);
    group.userData.label = "Trimmer de detalle";
    return group;
  }

  function makeShaver() {
    const group = new THREE.Group();
    add(group, extruded(0.3, 1.14, 0.2, 0.12, gold), [0, -0.3, 0]);
    add(group, extruded(0.3, 0.16, 0.2, 0.09, glossHead), [0, 0.32, 0]);
    add(group, extruded(0.31, 0.028, 0.2, 0.06, goldDeep), [0, 0.22, 0]);
    add(group, extruded(0.5, 0.1, 0.16, 0.045, chrome), [0, 0.48, 0.008]);
    add(group, extruded(0.44, 0.07, 0.05, 0.024, foil), [0, 0.5, 0.1]);
    add(group, extruded(0.48, 0.016, 0.14, 0.016, steel), [0, 0.54, 0.008]);
    add(group, extruded(0.48, 0.016, 0.14, 0.016, steel), [0, 0.43, 0.008]);
    brandPlate(group, 0.18, 0.12, -0.38, 0.108);
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 14), dark);
    button.scale.set(1.15, 0.7, 0.4);
    add(group, button, [0, -0.1, 0.108]);
    add(group, extruded(0.22, 0.036, 0.14, 0.028, dark), [0, -0.9, 0]);
    group.userData.label = "Shaver de lámina";
    return group;
  }

  const pivot = new THREE.Group();
  scene.add(pivot);

  const machines = {
    shaver: makeShaver(),
    clipper: makeClipper(),
    trimmer: makeTrimmer(),
  };
  Object.values(machines).forEach((machine) => pivot.add(machine));

  const layouts = {
    all: {
      title: "Kit de máquinas",
      shaver: { pos: [0, 0.14, 0.16], scale: 1.12, rot: 0 },
      clipper: { pos: [-1.12, 0.06, -0.08], scale: 1.08, rot: 0.16 },
      trimmer: { pos: [1.12, 0.04, -0.08], scale: 1.06, rot: -0.16 },
    },
    shaver: {
      title: "Shaver de lámina",
      shaver: { pos: [0, 0.04, 0], scale: 1.38, rot: 0 },
      clipper: { pos: [-2.5, 0, 0], scale: 0.01, rot: 0 },
      trimmer: { pos: [2.5, 0, 0], scale: 0.01, rot: 0 },
    },
    clipper: {
      title: "Máquina de corte",
      shaver: { pos: [0, 0, -2.3], scale: 0.01, rot: 0 },
      clipper: { pos: [0, 0.06, 0], scale: 1.42, rot: 0 },
      trimmer: { pos: [2.5, 0, 0], scale: 0.01, rot: 0 },
    },
    trimmer: {
      title: "Trimmer de detalle",
      shaver: { pos: [0, 0, -2.3], scale: 0.01, rot: 0 },
      clipper: { pos: [-2.5, 0, 0], scale: 0.01, rot: 0 },
      trimmer: { pos: [0, 0.06, 0], scale: 1.46, rot: 0 },
    },
  };

  let view = "all";
  const pointer = { x: 0, y: 0 };
  const current = { x: 0.04, y: 0 };
  let idle = 0;
  let visible = true;
  let dragging = false;
  let lastX = 0;
  let dragYaw = 0;

  function applyLayout(name, instant) {
    const layout = layouts[name] || layouts.all;
    view = layouts[name] ? name : "all";
    if (titleEl) titleEl.textContent = layout.title;
    Object.keys(machines).forEach((keyName) => {
      const machine = machines[keyName];
      const target = layout[keyName];
      machine.userData.target = target;
      if (instant) {
        machine.position.set(target.pos[0], target.pos[1], target.pos[2]);
        machine.scale.setScalar(target.scale);
        machine.rotation.y = target.rot;
        machine.visible = target.scale > 0.05;
      }
    });
    if (picks) {
      [...picks.querySelectorAll("button")].forEach((button) => {
        button.classList.toggle("on", button.dataset.machine === view);
      });
    }
  }

  function resize() {
    const width = Math.max(mount.clientWidth, 1);
    const height = Math.max(mount.clientHeight, 1);
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 1 ? 7.4 : 4.7;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function setPointer(clientX, clientY) {
    const rect = mount.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointer.y = ((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
  }

  window.addEventListener("pointermove", (event) => {
    if (dragging) {
      dragYaw += (event.clientX - lastX) * 0.008;
      lastX = event.clientX;
      return;
    }
    setPointer(event.clientX, event.clientY);
  });

  mount.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    mount.setPointerCapture(event.pointerId);
  });
  mount.addEventListener("pointerup", () => {
    dragging = false;
  });
  mount.addEventListener("pointercancel", () => {
    dragging = false;
  });

  if (picks) {
    picks.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-machine]");
      if (button) applyLayout(button.dataset.machine, false);
    });
  }

  const section = document.getElementById("orbit3d");
  if (section && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(section);
  }

  window.addEventListener("resize", resize);
  applyLayout("all", true);
  resize();
  mount.classList.add("ready");

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    if (!reduceMotion) idle += 0.0068;
    const targetY = pointer.x * 0.9 + dragYaw + idle;
    const targetX = 0.05 + pointer.y * 0.12;
    current.y += (targetY - current.y) * 0.06;
    current.x += (targetX - current.x) * 0.06;
    pivot.rotation.y = current.y;
    pivot.rotation.x = current.x;

    Object.values(machines).forEach((machine) => {
      const target = machine.userData.target;
      if (!target) return;
      machine.position.x += (target.pos[0] - machine.position.x) * 0.12;
      machine.position.y += (target.pos[1] - machine.position.y) * 0.12;
      machine.position.z += (target.pos[2] - machine.position.z) * 0.12;
      const nextScale = machine.scale.x + (target.scale - machine.scale.x) * 0.12;
      machine.scale.setScalar(nextScale);
      machine.rotation.y += (target.rot - machine.rotation.y) * 0.12;
      machine.visible = nextScale > 0.04;
    });

    renderer.render(scene, camera);
  }

  tick();
})();
