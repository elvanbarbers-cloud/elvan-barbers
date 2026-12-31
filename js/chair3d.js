(function () {
  const mount = document.getElementById("chairStage");
  if (!mount || typeof THREE === "undefined" || typeof THREE.GLTFLoader === "undefined") return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  camera.position.set(0, 0.72, 3.55);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffe7b8, 0.62));
  const key = new THREE.DirectionalLight(0xffd27a, 1.85);
  key.position.set(2.6, 3.4, 2.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff4d0, 0.85);
  rim.position.set(-2.8, 1.6, -2.2);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffc44a, 1.05, 10);
  fill.position.set(0.2, 0.35, 2.4);
  scene.add(fill);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const pointer = { x: 0, y: 0 };
  const current = { x: 0.08, y: 0.42 };
  let idle = 0;
  let visible = true;
  let dragging = false;
  let lastX = 0;
  let dragYaw = 0;

  function resize() {
    const width = Math.max(mount.clientWidth, 1);
    const height = Math.max(mount.clientHeight, 1);
    camera.aspect = width / height;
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

  const loader = new THREE.GLTFLoader();
  loader.load(
    (typeof elvanAsset === "function" ? elvanAsset("/models/barber-chair.glb") : "/models/barber-chair.glb"),
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      const scale = 2.18 / Math.max(size.y, 0.001);
      model.scale.setScalar(scale);
      model.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => {
          material.side = THREE.FrontSide;
          if (material.map) material.map.encoding = THREE.sRGBEncoding;
          material.needsUpdate = true;
        });
      });
      pivot.add(model);
      mount.classList.add("ready");
    },
    undefined,
    () => {
      mount.classList.add("failed");
    }
  );

  const hero = document.getElementById("inicio");
  if (hero && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(hero);
  }

  window.addEventListener("resize", resize);
  resize();

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    if (!reduceMotion) idle += 0.0075;
    const targetY = pointer.x * 0.95 + dragYaw + idle;
    const targetX = 0.08 + pointer.y * 0.16;
    current.y += (targetY - current.y) * 0.065;
    current.x += (targetX - current.x) * 0.065;
    pivot.rotation.y = current.y;
    pivot.rotation.x = current.x;
    renderer.render(scene, camera);
  }

  tick();
})();
