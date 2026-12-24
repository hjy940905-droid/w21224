import * as THREE from 'three';

export function initDrinkShowcase(containerEl, drinks) {
  if (!containerEl || !Array.isArray(drinks) || drinks.length === 0) return;

  const canvasHost = containerEl.querySelector('#showcase-canvas');
  const prevBtn = containerEl.querySelector('#showcase-prev');
  const nextBtn = containerEl.querySelector('#showcase-next');
  const nameEl = containerEl.querySelector('#showcase-name');
  const tagsEl = containerEl.querySelector('#showcase-tags');
  const descEl = containerEl.querySelector('#showcase-desc');
  const priceEl = containerEl.querySelector('#showcase-price');
  const indexEl = containerEl.querySelector('#showcase-index');

  const DRINK_COLORS = {
    拾光金萱: { liquid: 0xd9b86c, topping: 'ice' },
    紅玉十八號: { liquid: 0x9b3e24, topping: 'ice' },
    文山青茶: { liquid: 0xc2cf7a, topping: 'ice' },
    柚香四季春: { liquid: 0xd9735b, topping: 'ice' },
    青檸桂花烏龍: { liquid: 0xc9b44a, topping: 'ice' },
    洛神桑椹露: { liquid: 0x87283c, topping: 'ice' },
    紅玉歐蕾: { liquid: 0xc89f78, topping: 'pearl' },
    焙茶鮮奶: { liquid: 0xa68966, topping: 'pearl' },
  };

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4efe7);

  const width = canvasHost.clientWidth || 360;
  const height = canvasHost.clientHeight || 360;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
  camera.position.set(0, 1.85, 5.8);
  camera.lookAt(0, 0.85, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  canvasHost.appendChild(renderer.domElement);

  // Lights
  const hemi = new THREE.HemisphereLight(0xfffcf5, 0xd8cfc2, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf7e6cf, 0.6);
  rimLight.position.set(-4, 3, -4);
  scene.add(rimLight);

  // Minimalist studio pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.65, 0.24, 48),
    new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.55, metalness: 0.04 })
  );
  pedestal.position.y = -0.12;
  scene.add(pedestal);

  const pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.02, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0xd8c9b8, roughness: 0.5 })
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = 0;
  scene.add(pedestalRing);

  // Cup pivot group for rotation
  const cupGroup = new THREE.Group();
  cupGroup.position.y = 0.02;
  scene.add(cupGroup);

  // Outer clear cup
  const cupGeo = new THREE.CylinderGeometry(0.84, 0.62, 2.2, 40, 1, false);
  const cupMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.0,
    transparent: true,
    opacity: 0.28,
    transmission: 0.5,
  });
  const cupOuter = new THREE.Mesh(cupGeo, cupMat);
  cupOuter.position.y = 1.1;
  cupGroup.add(cupOuter);

  // Liquid inside
  const liquidGeo = new THREE.CylinderGeometry(0.76, 0.56, 1.72, 40);
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xd9b86c,
    roughness: 0.28,
    metalness: 0.04,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.89;
  cupGroup.add(liquidMesh);

  // Wood lid
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.88, 0.18, 40),
    new THREE.MeshStandardMaterial({ color: 0x8c6a4a, roughness: 0.6, metalness: 0.05 })
  );
  lid.position.y = 2.26;
  cupGroup.add(lid);

  const lidRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 0.08, 40),
    new THREE.MeshStandardMaterial({ color: 0x6f5136, roughness: 0.65 })
  );
  lidRim.position.y = 2.38;
  cupGroup.add(lidRim);

  // Straw
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1.3, 16),
    new THREE.MeshStandardMaterial({ color: 0x2f4838, roughness: 0.4 })
  );
  straw.position.set(0.18, 2.55, 0);
  straw.rotation.z = -0.12;
  cupGroup.add(straw);

  // Ice cubes
  const iceGroup = new THREE.Group();
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.68,
    roughness: 0.15,
  });
  for (let i = 0; i < 6; i += 1) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), iceMat);
    const angle = (i / 6) * Math.PI * 2;
    cube.position.set(Math.cos(angle) * 0.34, 1.68 + (i % 2) * 0.08, Math.sin(angle) * 0.34);
    cube.rotation.set(i * 0.4, i * 0.7, i * 0.3);
    iceGroup.add(cube);
  }
  cupGroup.add(iceGroup);

  // Pearls (shown for milk teas)
  const pearlGroup = new THREE.Group();
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0x2b1a12, roughness: 0.25 });
  for (let i = 0; i < 10; i += 1) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), pearlMat);
    const angle = (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.38 : 0.2;
    p.position.set(Math.cos(angle) * rad, 0.18 + (i % 3) * 0.08, Math.sin(angle) * rad);
    pearlGroup.add(p);
  }
  pearlGroup.visible = false;
  cupGroup.add(pearlGroup);

  // Dynamic label texture wrapped around cup
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 192;
  const labelCtx = labelCanvas.getContext('2d');
  const labelTexture = new THREE.CanvasTexture(labelCanvas);

  const labelGeo = new THREE.CylinderGeometry(0.815, 0.745, 0.74, 48, 1, true, -Math.PI * 0.36, Math.PI * 0.72);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTexture,
    roughness: 0.6,
    transparent: true,
    side: THREE.DoubleSide,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 1.18;
  cupGroup.add(labelMesh);

  function updateLabel(drinkName) {
    labelCtx.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
    labelCtx.fillStyle = '#f7f4ef';
    labelCtx.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
    labelCtx.strokeStyle = '#8c6a4a';
    labelCtx.lineWidth = 6;
    labelCtx.strokeRect(10, 10, labelCanvas.width - 20, labelCanvas.height - 20);

    labelCtx.fillStyle = '#2f4838';
    labelCtx.font = 'bold 54px "Noto Serif TC", Georgia, serif';
    labelCtx.textAlign = 'center';
    labelCtx.textBaseline = 'middle';
    labelCtx.fillText(drinkName, labelCanvas.width / 2, 82);

    labelCtx.fillStyle = '#8c6a4a';
    labelCtx.font = '500 24px "Noto Sans TC", sans-serif';
    labelCtx.fillText('拾茶所 SHIH TEA', labelCanvas.width / 2, 138);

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
    const style = DRINK_COLORS[drink.name] || { liquid: 0xd9b86c, topping: 'ice' };

    liquidMat.color.setHex(style.liquid);
    pearlGroup.visible = style.topping === 'pearl';
    updateLabel(drink.name);

    nameEl.textContent = drink.name;
    descEl.textContent = drink.desc;
    priceEl.innerHTML = `<span>M</span>$${drink.priceM} &nbsp;&nbsp; <span>L</span>$${drink.priceL}`;
    tagsEl.innerHTML = drink.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    indexEl.textContent = `${currentIndex + 1} / ${drinks.length}`;

    // Gentle spin cue when switching
    targetRotY += Math.PI * 2;
  }

  prevBtn.addEventListener('click', () => showDrink(currentIndex - 1));
  nextBtn.addEventListener('click', () => showDrink(currentIndex + 1));

  // Free 360° drag rotation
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

  function stopDrag() {
    isDragging = false;
  }
  canvasHost.addEventListener('pointerup', stopDrag);
  canvasHost.addEventListener('pointercancel', stopDrag);
  canvasHost.addEventListener('pointerleave', stopDrag);

  function handleResize() {
    const w = canvasHost.clientWidth || 360;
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
