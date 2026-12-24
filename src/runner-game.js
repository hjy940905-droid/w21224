import * as THREE from 'three';

const TARGET_SCORE = 100;
const DISCOUNT_CODE = 'RUN10';

export function initRunnerGame(containerEl) {
  if (!containerEl) return;

  const canvasHost = containerEl.querySelector('#runner-canvas');
  const scoreEl = containerEl.querySelector('#runner-score');
  const statusEl = containerEl.querySelector('#runner-status');
  const startBtn = containerEl.querySelector('#runner-start-btn');
  const rewardEl = containerEl.querySelector('#runner-reward');
  const copyBtn = containerEl.querySelector('#runner-copy-btn');

  // Web Audio sound effects
  let audioCtx = null;
  function playTone(freq, duration = 0.09, type = 'sine', volume = 0.1, endFreq = null) {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + duration);
      }
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors
    }
  }

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);
  scene.fog = new THREE.Fog(0x0f172a, 10, 26);

  const width = canvasHost.clientWidth || 320;
  const height = canvasHost.clientHeight || 300;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
  camera.position.set(-1.5, 3.2, 9.2);
  camera.lookAt(1.2, 1.0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  canvasHost.appendChild(renderer.domElement);

  // Lights
  const hemi = new THREE.HemisphereLight(0xf6efe6, 0x1e293b, 0.9);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight(0xffd7b0, 1.3);
  dir.position.set(5, 9, 6);
  scene.add(dir);

  // Ground runway
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.4, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
  );
  ground.position.set(6, -0.2, 0);
  scene.add(ground);

  const neonStrip = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.06, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xc68b59,
      emissive: 0xc68b59,
      emissiveIntensity: 0.8,
    })
  );
  neonStrip.position.set(6, 0.02, 1.55);
  scene.add(neonStrip);

  // 3D Editor character holding a NOCTEA cup
  const player = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.78, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.45 })
  );
  body.position.y = 0.62;
  player.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.5 })
  );
  head.position.y = 1.28;
  player.add(head);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: 0x182235, roughness: 0.4 })
  );
  cap.position.y = 1.5;
  player.add(cap);

  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.11, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.3 })
  );
  cup.position.set(0.45, 0.78, 0.15);
  player.add(cup);

  player.position.set(-2.6, 0, 0);
  scene.add(player);

  const obstacleGroup = new THREE.Group();
  scene.add(obstacleGroup);

  const coinGroup = new THREE.Group();
  scene.add(coinGroup);

  let running = false;
  let score = 0;
  let distanceScore = 0;
  let speed = 6.2;
  let vy = 0;
  const gravity = -24;
  let onGround = true;
  let obstacles = [];
  let coins = [];
  let obstacleTimer = 1.2;
  let coinTimer = 0.8;
  let lastTime = performance.now();

  function clearEntities() {
    while (obstacleGroup.children.length > 0) obstacleGroup.remove(obstacleGroup.children[0]);
    while (coinGroup.children.length > 0) coinGroup.remove(coinGroup.children[0]);
    obstacles = [];
    coins = [];
  }

  function startGame() {
    clearEntities();
    score = 0;
    distanceScore = 0;
    speed = 6.2;
    vy = 0;
    onGround = true;
    player.position.y = 0;
    obstacleTimer = 1.1;
    coinTimer = 0.6;
    running = true;
    scoreEl.textContent = '0';
    statusEl.textContent = '點擊畫面或按空白鍵跳躍，滿 100 分送折扣碼！';
    rewardEl.hidden = true;
    startBtn.textContent = '重新開始';
    playTone(440, 0.08, 'triangle', 0.1);
  }

  function jump() {
    if (!running || !onGround) return;
    vy = 10.6;
    onGround = false;
    playTone(340, 0.12, 'triangle', 0.12, 620);
  }

  function spawnObstacle() {
    const h = Math.random() > 0.45 ? 0.72 : 0.98;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, h, 0.8),
      new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0x881337,
        emissiveIntensity: 0.4,
        roughness: 0.35,
      })
    );
    mesh.position.set(11.5, h / 2, 0);
    obstacleGroup.add(mesh);
    obstacles.push({ mesh, h });
  }

  function spawnCoin() {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xb45309,
        emissiveIntensity: 0.55,
        metalness: 0.5,
        roughness: 0.2,
      })
    );
    const high = Math.random() > 0.45;
    mesh.position.set(11.5, high ? 1.85 : 0.95, 0);
    coinGroup.add(mesh);
    coins.push({ mesh });
  }

  function addScore(points) {
    score += points;
    scoreEl.textContent = String(Math.floor(score));
    if (score >= TARGET_SCORE && rewardEl.hidden) {
      rewardEl.hidden = false;
      statusEl.textContent = '恭喜達成 100 分！折扣碼 RUN10 已解鎖！';
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.16, 'triangle', 0.12), idx * 80)
      );
    }
  }

  function handleGameOver() {
    running = false;
    playTone(210, 0.24, 'sawtooth', 0.09, 90);
    const finalScore = Math.floor(score);
    const diff = Math.max(0, TARGET_SCORE - finalScore);
    statusEl.textContent =
      diff > 0
        ? `撞到路障！你的分數：${finalScore} 分（離達標還差 ${diff} 分）`
        : `遊戲結束！最終分數：${finalScore} 分，已解鎖折扣碼！`;
  }

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGame();
  });

  canvasHost.addEventListener('pointerdown', (e) => {
    if (!running) return;
    e.preventDefault();
    jump();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && running) {
      e.preventDefault();
      jump();
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(DISCOUNT_CODE);
        copyBtn.textContent = '已複製！';
        setTimeout(() => {
          copyBtn.textContent = `複製折扣碼 ${DISCOUNT_CODE}`;
        }, 1800);
      } catch {
        copyBtn.textContent = DISCOUNT_CODE;
      }
    });
  }

  function handleResize() {
    const w = canvasHost.clientWidth || 320;
    const h = canvasHost.clientHeight || 300;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (running) {
      // Score over time + gradual speed ramp
      distanceScore += dt * 7;
      if (distanceScore >= 1) {
        const pts = Math.floor(distanceScore);
        distanceScore -= pts;
        addScore(pts);
      }
      speed = Math.min(11.5, 6.2 + score * 0.025);

      // Jump physics
      if (!onGround) {
        vy += gravity * dt;
        player.position.y += vy * dt;
        if (player.position.y <= 0) {
          player.position.y = 0;
          vy = 0;
          onGround = true;
        }
      }

      // Slight running bob
      if (onGround) {
        player.rotation.z = Math.sin(now * 0.015) * 0.07;
      } else {
        player.rotation.z = -0.14;
      }

      // Spawns
      obstacleTimer -= dt;
      if (obstacleTimer <= 0) {
        spawnObstacle();
        obstacleTimer = Math.max(0.85, 1.55 - score * 0.004 + Math.random() * 0.35);
      }

      coinTimer -= dt;
      if (coinTimer <= 0) {
        spawnCoin();
        coinTimer = 0.75 + Math.random() * 0.55;
      }

      // Move & collide obstacles
      for (let i = obstacles.length - 1; i >= 0; i -= 1) {
        const obs = obstacles[i];
        obs.mesh.position.x -= speed * dt;
        const dx = Math.abs(obs.mesh.position.x - player.position.x);
        if (dx < 0.48 && player.position.y < obs.h - 0.12) {
          handleGameOver();
          break;
        }
        if (obs.mesh.position.x < -7) {
          obstacleGroup.remove(obs.mesh);
          obstacles.splice(i, 1);
        }
      }

      // Move & collect coins
      for (let i = coins.length - 1; i >= 0; i -= 1) {
        const c = coins[i];
        c.mesh.position.x -= speed * dt;
        c.mesh.rotation.y += dt * 3;
        const dx = Math.abs(c.mesh.position.x - player.position.x);
        const dy = Math.abs(c.mesh.position.y - (player.position.y + 0.85));
        if (dx < 0.6 && dy < 0.85) {
          coinGroup.remove(c.mesh);
          coins.splice(i, 1);
          addScore(10);
          playTone(720, 0.09, 'triangle', 0.11, 980);
          continue;
        }
        if (c.mesh.position.x < -7) {
          coinGroup.remove(c.mesh);
          coins.splice(i, 1);
        }
      }
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}
