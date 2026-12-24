import './style.css';
import { initCatchGame } from './catch-game.js';
import { initDrinkShowcase } from './drink-showcase.js';

const drinks = [
  {
    name: '拾光金萱',
    category: 'tea',
    desc: '南投杉林溪金萱原葉，淡雅奶香與清甜回甘，推薦無糖品飲。',
    priceM: 40,
    priceL: 45,
    tags: ['招牌'],
  },
  {
    name: '紅玉十八號',
    category: 'tea',
    desc: '魚池鄉台茶十八號，散發自然肉桂與薄荷清香，茶韻圓潤。',
    priceM: 45,
    priceL: 55,
    tags: ['招牌'],
  },
  {
    name: '文山青茶',
    category: 'tea',
    desc: '輕發酵原茶，前段花香明顯，入口清爽解膩。',
    priceM: 35,
    priceL: 40,
    tags: ['經典'],
  },
  {
    name: '柚香四季春',
    category: 'fruit',
    desc: '新鮮紅柚果粒搭配現萃四季春，酸甜平衡、果香明亮。',
    priceM: 55,
    priceL: 65,
    tags: ['人氣'],
  },
  {
    name: '青檸桂花烏龍',
    category: 'fruit',
    desc: '手榨屏東檸檬汁揉合桂花烏龍，尾韻帶出細緻花香。',
    priceM: 55,
    priceL: 65,
    tags: ['清爽'],
  },
  {
    name: '洛神桑椹露',
    category: 'fruit',
    desc: '慢火熬煮洛神花與桑椹果醬，酸香柔和、色澤紅潤。',
    priceM: 55,
    priceL: 65,
    tags: ['無咖啡因'],
  },
  {
    name: '紅玉歐蕾',
    category: 'milk',
    desc: '厚實紅玉茶湯融合台灣小農鮮乳，溫潤不膩口。',
    priceM: 60,
    priceL: 70,
    tags: ['招牌'],
  },
  {
    name: '焙茶鮮奶',
    category: 'milk',
    desc: '低溫慢焙烏龍茶葉搭配鮮乳，散發迷人堅果焙火香。',
    priceM: 60,
    priceL: 70,
    tags: ['人氣'],
  },
];

const menuGrid = document.getElementById('menu-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.getElementById('primary-nav');

function renderMenu(category = 'all') {
  const filtered =
    category === 'all' ? drinks : drinks.filter((item) => item.category === category);

  menuGrid.innerHTML = filtered
    .map(
      (item) => `
        <article class="drink-card">
          <div>
            <div class="drink-top">
              <h3 class="drink-name">${item.name}</h3>
              <div class="drink-tags">
                ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
              </div>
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

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderMenu(filter);
  });
});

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

renderMenu('all');
initDrinkShowcase(document.getElementById('drink-showcase'), drinks);
initCatchGame(document.getElementById('catch-game'));
