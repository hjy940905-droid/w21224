const TARGET_SCORE = 10;
const DISCOUNT_CODE = 'TEA20';

export function initCatchGame(containerEl) {
  if (!containerEl) return;

  const canvas = containerEl.querySelector('#catch-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = containerEl.querySelector('#catch-score');
  const livesEl = containerEl.querySelector('#catch-lives');
  const statusEl = containerEl.querySelector('#catch-status');
  const startBtn = containerEl.querySelector('#catch-start-btn');
  const rewardEl = containerEl.querySelector('#catch-reward');
  const copyBtn = containerEl.querySelector('#catch-copy-btn');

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

  let running = false;
  let score = 0;
  let lives = 3;
  let items = [];
  let spawnTimer = 0;
  let lastTime = performance.now();
  let width = 320;
  let height = 360;

  const cup = {
    x: 160,
    y: 310,
    w: 76,
    h: 54,
    speed: 360,
  };

  const keys = { left: false, right: false };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(260, rect.width || 320);
    height = 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cup.y = height - 48;
    cup.x = Math.min(width - cup.w / 2, Math.max(cup.w / 2, cup.x));
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    livesEl.textContent = '❤'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
  }

  function startGame() {
    score = 0;
    lives = 3;
    items = [];
    spawnTimer = 0.4;
    running = true;
    cup.x = width / 2;
    rewardEl.hidden = true;
    startBtn.textContent = '重新開始';
    statusEl.textContent = '拖曳或用方向鍵接住茶葉與珍珠，閃開冰塊炸彈！';
    updateHud();
    playTone(520, 0.08, 'triangle', 0.1);
  }

  function spawnItem() {
    const r = Math.random();
    let type = 'leaf';
    if (r < 0.28) type = 'bomb';
    else if (r < 0.56) type = 'pearl';

    const margin = 24;
    items.push({
      type,
      x: margin + Math.random() * (width - margin * 2),
      y: -24,
      r: type === 'bomb' ? 17 : 15,
      vy: 145 + Math.random() * 65 + Math.min(score * 9, 120),
    });
  }

  function drawCup() {
    const left = cup.x - cup.w / 2;
    const top = cup.y - cup.h / 2;

    // Cup body
    ctx.fillStyle = '#fffdf9';
    ctx.strokeStyle = '#2f4838';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(left + 4, top + 8);
    ctx.lineTo(left + cup.w - 4, top + 8);
    ctx.lineTo(left + cup.w - 13, top + cup.h);
    ctx.lineTo(left + 13, top + cup.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tea liquid inside
    ctx.fillStyle = '#8c6a4a';
    ctx.beginPath();
    ctx.moveTo(left + 8, top + 20);
    ctx.lineTo(left + cup.w - 8, top + 20);
    ctx.lineTo(left + cup.w - 14, top + cup.h - 2);
    ctx.lineTo(left + 14, top + cup.h - 2);
    ctx.closePath();
    ctx.fill();

    // Lid rim
    ctx.fillStyle = '#2f4838';
    ctx.beginPath();
    ctx.roundRect(left, top, cup.w, 10, 5);
    ctx.fill();

    // Brand label
    ctx.fillStyle = '#f7f4ef';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('拾茶', cup.x, top + 34);
  }

  function drawItem(item) {
    ctx.save();
    ctx.translate(item.x, item.y);

    if (item.type === 'leaf') {
      ctx.fillStyle = '#2f6a47';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dce8de';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, 5);
      ctx.lineTo(9, -5);
      ctx.stroke();
    } else if (item.type === 'pearl') {
      ctx.fillStyle = '#3b261a';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-4, -4, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ice bomb
      ctx.fillStyle = '#6ea8c8';
      ctx.strokeStyle = '#1d4f6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×', 0, 1);
    }

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Subtle background
    ctx.fillStyle = '#efe7dc';
    ctx.fillRect(0, 0, width, height);

    // Ground line
    ctx.fillStyle = '#d8c3a8';
    ctx.fillRect(0, height - 18, width, 18);

    items.forEach(drawItem);
    drawCup();

    if (!running) {
      ctx.fillStyle = 'rgba(47, 72, 56, 0.72)';
      ctx.font = '500 15px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('點擊「開始遊戲」開始接茶葉', width / 2, height / 2 - 12);
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (running) {
      if (keys.left) cup.x -= cup.speed * dt;
      if (keys.right) cup.x += cup.speed * dt;
      cup.x = Math.min(width - cup.w / 2, Math.max(cup.w / 2, cup.x));

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnItem();
        spawnTimer = Math.max(0.38, 0.78 - score * 0.025);
      }

      for (let i = items.length - 1; i >= 0; i -= 1) {
        const item = items[i];
        item.y += item.vy * dt;

        const caught =
          item.y + item.r >= cup.y - cup.h / 2 + 4 &&
          item.y - item.r <= cup.y + 10 &&
          Math.abs(item.x - cup.x) <= cup.w / 2 + 6;

        if (caught) {
          items.splice(i, 1);
          if (item.type === 'bomb') {
            lives -= 1;
            updateHud();
            playTone(180, 0.2, 'sawtooth', 0.09, 95);
            if (lives <= 0) {
              running = false;
              const diff = Math.max(0, TARGET_SCORE - score);
              statusEl.textContent =
                diff > 0
                  ? `遊戲結束！你的分數：${score} 分（離達標還差 ${diff} 分）`
                  : `遊戲結束！最終分數：${score} 分，已解鎖折扣碼！`;
            } else {
              statusEl.textContent = `接到冰塊炸彈！剩餘 ${lives} 次機會`;
            }
          } else {
            score += item.type === 'pearl' ? 2 : 1;
            updateHud();
            playTone(item.type === 'pearl' ? 660 : 520, 0.1, 'triangle', 0.12);
            if (score >= TARGET_SCORE && rewardEl.hidden) {
              rewardEl.hidden = false;
              statusEl.textContent = `達成 ${TARGET_SCORE} 分！折扣碼已解鎖，可繼續衝高分！`;
              [523, 659, 784].forEach((f, idx) =>
                setTimeout(() => playTone(f, 0.16, 'triangle', 0.12), idx * 80)
              );
            } else if (score < TARGET_SCORE) {
              statusEl.textContent = `接到了！還差 ${TARGET_SCORE - score} 分拿折扣碼！`;
            }
          }
          continue;
        }

        if (item.y > height + 30) {
          items.splice(i, 1);
        }
      }
    }

    draw();
  }

  // Controls
  function moveCupToPointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    cup.x = Math.min(width - cup.w / 2, Math.max(cup.w / 2, x));
  }

  canvas.addEventListener('pointermove', (e) => {
    if (!running) return;
    moveCupToPointer(e.clientX);
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!running) return;
    moveCupToPointer(e.clientX);
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
  });

  startBtn.addEventListener('click', startGame);

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(DISCOUNT_CODE);
        copyBtn.textContent = '已複製！';
        setTimeout(() => {
          copyBtn.textContent = '複製折扣碼';
        }, 1800);
      } catch {
        copyBtn.textContent = DISCOUNT_CODE;
      }
    });
  }

  window.addEventListener('resize', resize);
  resize();
  updateHud();
  requestAnimationFrame(loop);
}
