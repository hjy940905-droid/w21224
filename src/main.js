import './style.css';
import { initDrinkShowcase } from './drink-showcase.js';
import { initRunnerGame } from './runner-game.js';

const drinks = [
  {
    name: '琥珀海鹽奶蓋',
    desc: '深焙烏龍茶湯覆蓋厚實海鹽奶蓋，鹹甜交織、尾韻乾淨。',
    priceM: 65,
    priceL: 75,
    tags: ['厚奶蓋', '招牌'],
    color: '#b8743c',
    foam: true,
    pearls: false,
    quote: '今晚適合放慢節奏，讓溫柔的鹹甜陪你收尾。',
  },
  {
    name: '焦糖黑糖厚珠',
    desc: '手炒黑糖慢熬 Q 彈珍珠，搭配濃厚鮮乳，療癒感滿分。',
    priceM: 70,
    priceL: 80,
    tags: ['黑糖系', '人氣'],
    color: '#6b3e26',
    foam: false,
    pearls: true,
    quote: '忙碌了一整天，給自己一點扎實的甜。',
  },
  {
    name: '莓果玫瑰氣泡',
    desc: '無咖啡因洛神莓果與玫瑰花露，氣泡細緻、帶微醺夜色感。',
    priceM: 65,
    priceL: 75,
    tags: ['無咖啡因', '微醺感'],
    color: '#8f2948',
    foam: false,
    pearls: false,
    quote: '不喝酒的夜晚，也能擁有迷人的微醺氛圍。',
  },
  {
    name: '焙烤烏龍拿鐵',
    desc: '低溫慢焙烏龍茶底結合小農鮮乳，溫潤不苦澀、香氣沉穩。',
    priceM: 65,
    priceL: 75,
    tags: ['濃茶', '深夜推薦'],
    color: '#8a6240',
    foam: true,
    pearls: true,
    quote: '沉穩的焙火香，最適合深夜獨處或聊天。',
  },
  {
    name: '桂花蜂蜜柚茶',
    desc: '清香桂花蜜與紅柚果粒，清爽解膩且完全無咖啡因。',
    priceM: 60,
    priceL: 70,
    tags: ['無咖啡因', '清爽'],
    color: '#d4a348',
    foam: false,
    pearls: false,
    quote: '清爽沒有負擔，讓今晚的好心情延續到明天。',
  },
  {
    name: '可可布蕾奶霜',
    desc: '濃郁法式可可與炙燒布蕾奶霜，入口綿密滑順。',
    priceM: 75,
    priceL: 85,
    tags: ['厚奶蓋', '限量'],
    color: '#523225',
    foam: true,
    pearls: false,
    quote: '今晚就放縱一次，享受這杯深夜限定的濃醇。',
  },
];

// Render 6 featured drink cards (no filter)
const menuGrid = document.getElementById('menu-grid');
if (menuGrid) {
  menuGrid.innerHTML = drinks
    .map(
      (item) => `
        <article class="drink-card">
          <div>
            <div class="drink-top">
              <h3 class="drink-name">${item.name}</h3>
              <span class="drink-color-dot" style="background:${item.color}" aria-hidden="true"></span>
            </div>
            <div class="drink-tags">
              ${item.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
            </div>
            <p class="drink-desc">${item.desc}</p>
          </div>
          <div class="drink-prices">
            <div><span>M</span>$${item.priceM}</div>
            <div><span>L</span>$${item.priceL}</div>
          </div>
        </article>
      `
    )
    .join('');
}

// Mobile nav toggle
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.getElementById('primary-nav');
if (menuToggle && primaryNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? '關閉選單' : '開啟選單');
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', '開啟選單');
    });
  });
}

// Lucky draw interaction
const drawBtn = document.getElementById('draw-btn');
const drawResult = document.getElementById('draw-result');
const drawCopyBtn = document.getElementById('draw-copy-btn');
const DISCOUNT_CODE = 'NIGHT15';

if (drawBtn && drawResult && drawCopyBtn) {
  drawBtn.addEventListener('click', () => {
    const pick = drinks[Math.floor(Math.random() * drinks.length)];
    drawResult.innerHTML = `
      <span class="tag">今晚幸運特調</span>
      <h3 class="draw-drink-name">${pick.name}</h3>
      <p class="draw-quote">「${pick.quote}」</p>
      <code class="draw-code">${DISCOUNT_CODE}</code>
    `;
    drawCopyBtn.hidden = false;
    drawCopyBtn.textContent = `複製折扣碼 ${DISCOUNT_CODE}`;
    drawBtn.textContent = '再抽一次';
  });

  drawCopyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(DISCOUNT_CODE);
      drawCopyBtn.textContent = '已複製折扣碼！';
      setTimeout(() => {
        drawCopyBtn.textContent = `複製折扣碼 ${DISCOUNT_CODE}`;
      }, 1800);
    } catch {
      drawCopyBtn.textContent = DISCOUNT_CODE;
    }
  });
}

// 3D showcase & runner game
initDrinkShowcase(drinks);
initRunnerGame(document.getElementById('runner-game'));
