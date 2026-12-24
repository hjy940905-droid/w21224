import * as THREE from 'three';

export function initDrinkShowcase(drinks) {
  const canvasHost = document.getElementById('showcase-canvas');
  const prevBtn = document.getElementById('showcase-prev');
  const nextBtn = document.getElementById('showcase-next');
  const nameEl = document.getElementById('showcase-name');
  const tagsEl = document.getElementById('showcase-tags');
  const descEl = document.getElementById('showcase-desc');
  const priceEl = document.getElementById('showcase-price');
  const indexEl = document.getElementById('showcase-index');

  if (!canvasHost || !Array.isArray(drinks) || drinks.length === 0) return;

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x131c31);

  const width = canvasHost.clientWidth || 340;
  const height = canvasHost.clientHeight || 360;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
  camera.position.set(0, 1.9, 5.9);
  camera.lookAt(0, 0.95, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  canvasHost.appendChild(renderer.domElement);

  // Midnight studio lighting
  const hemi = new THREE.HemisphereLight(0xf6efe6, 0x1e293b, 0.78);
  scene.add(hemi);

  const keyLight = new THREE.SpotLight(0xffd7b0, 1.9);
  keyLight.position.set(3.5, 6.5, 4.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.7);
  rimLight.position.set(-4, 3, -3.5);
  scene.add(rimLight);

  // Dark pedestal with caramel ring
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.7, 0.24, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.25 })
  );
  pedestal.position.y = -0.12;
  scene.add(pedestal);

  const pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.025, 14, 64),
    new THREE.MeshStandardMaterial({
      color: 0xc68b59,
      emissive: 0xc68b59,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = 0.01;
  scene.add(pedestalRing);

  // Cup pivot group
  const cupGroup = new THREE.Group();
  cupGroup.position.y = 0.03;
  scene.add(cupGroup);

  // Outer clear cup
  const cupOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.62, 2.25, 40),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      transparent: true,
      opacity: 0.24,
      transmission: 0.45,
    })
  );
  cupOuter.position.y = 1.12;
  cupGroup.add(cupOuter);

  // Main tea liquid
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xc68b59,
    roughness: 0.25,
    metalness: 0.05,
  });
  const liquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.56, 1.48, 40), liquidMat);
  liquidMesh.position.y = 0.78;
  cupGroup.add(liquidMesh);

  // Layered thick cream foam (top)
  const foamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.81, 0.76, 0.42, 40),
    new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.55 })
  );
  foamMesh.position.y = 1.72;
  cupGroup.add(foamMesh);

  // Pearls
  const pearlGroup = new THREE.Group();
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0x26140c, roughness: 0.2 });
  for (let i = 0; i < 12; i += 1) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), pearlMat);
    const angle = (i / 12) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.37 : 0.2;
    p.position.set(Math.cos(angle) * rad, 0.18 + (i % 3) * 0.08, Math.sin(angle) * rad);
    pearlGroup.add(p);
  }
  cupGroup.add(pearlGroup);

  // Lid & straw
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.89, 0.16, 40),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.35 })
  );
  lid.position.y = 2.3;
  cupGroup.add(lid);

  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1.3, 16),
    new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.35 })
  );
  straw.position.set(0.18, 2.55, 0);
  straw.rotation.z = -0.12;
  cupGroup.add(straw);

  // Dynamic label
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 192;
  const labelCtx = labelCanvas.getContext('2d');
  const labelTexture = new THREE.CanvasTexture(labelCanvas);

  const labelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.835, 0.76, 0.74, 48, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    new THREE.MeshStandardMaterial({
      map: labelTexture,
      roughness: 0.55,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  labelMesh.position.y = 1.15;
  cupGroup.add(labelMesh);

  function updateLabel(drinkName) {
    labelCtx.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
    labelCtx.fillStyle = '#0f172a';
    labelCtx.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
    labelCtx.strokeStyle = '#c68b59';
    labelCtx.lineWidth = 6;
    labelCtx.strokeRect(10, 10, labelCanvas.width - 20, labelCanvas.height - 20);

    labelCtx.fillStyle = '#f6efe6';
    labelCtx.font = 'bold 50px "Noto Serif TC", Georgia, serif';
    labelCtx.textAlign = 'center';
    labelCtx.textBaseline = 'middle';
    labelCtx.fillText(drinkName, labelCanvas.width / 2, 82);

    labelCtx.fillStyle = '#c68b59';
    labelCtx.font = '500 22px "Noto Sans TC", sans-serif';
    labelCtx.fillText('夜飲社 NOCTEA', labelCanvas.width / 2, 138);

    labelTexture.needsUpdate = true;
  }

  let currentIndex = 0;
  let targetRotY = 0;
  let currentRotY = 0;
  let isDragging = false;
  let lastPointerX = 0;

  function showDrink(idx) {
    currentIndex = (idx + drinks.length) % drinks.length;
    const drink = drinks[currentIndex];

    liquidMat.color.set(drink.color);
    foamMesh.visible = drink.foam;
    pearlGroup.visible = drink.pearls;
    updateLabel(drink.name);

    nameEl.textContent = drink.name;
    descEl.textContent = drink.desc;
    priceEl.innerHTML = `<span>M</span>$${drink.priceM} &nbsp;&nbsp; <span>L</span>$${drink.priceL}`;
    tagsEl.innerHTML = drink.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    indexEl.textContent = `${currentIndex + 1} / ${drinks.length}`;

    targetRotY += Math.PI * 2;
  }

  prevBtn.addEventListener('click', () => showDrink(currentIndex - 1));
  nextBtn.addEventListener('click', () => showDrink(currentIndex + 1));

  canvasHost.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointerX = e.clientX;
    canvasHost.setPointerCapture?.(e.pointerId);
  });

  canvasHost.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    targetRotY += dx * 0.012;
  });

  const stopDrag = () => {
    isDragging = false;
  };
  canvasHost.addEventListener('pointerup', stopDrag);
  canvasHost.addEventListener('pointercancel', stopDrag);
  canvasHost.addEventListener('pointerleave', stopDrag);

  function handleResize() {
    const w = canvasHost.clientWidth || 340;
    const h = canvasHost.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  showDrink(0);

  function animate() {
    requestAnimationFrame(animate);
    currentRotY += (targetRotY - currentRotY) * 0.1;
    cupGroup.rotation.y = currentRotY;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}
