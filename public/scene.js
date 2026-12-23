// 배경 그림과 산타 움직임. 그림은 전부 여기서 SVG 로 그린다.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel) => document.querySelector(sel);
const rand = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

/* ---------- 그림 조각 ---------- */

const santaHead = `
  <ellipse rx="17" ry="15" fill="#ffd8bf"/>
  <circle cx="-10" cy="4" r="3.6" fill="#ff9484" opacity=".65"/><circle cx="10" cy="4" r="3.6" fill="#ff9484" opacity=".65"/>
  <circle cx="-6" cy="-1" r="2" fill="#2a2348"/><circle cx="6" cy="-1" r="2" fill="#2a2348"/>
  <path d="M-18 2Q-10 9 0 8Q10 9 18 2Q25 22 11 28Q0 37-11 28Q-25 22-18 2Z" fill="#fff"/>
  <path d="M0 8Q-7 3-14 10Q-7 16 0 11Q7 16 14 10Q7 3 0 8Z" fill="#e6edff"/>
  <ellipse cy="4.5" rx="3.8" ry="3.2" fill="#f58d78"/>
  <path d="M-18-9Q-17-34 4-37Q23-38 28-19Q19-25 15-20Q18-14 18-9Z" fill="#d6303c"/>
  <path d="M15-20Q18-14 18-9H8Q12-18 15-20Z" fill="#b02432"/>
  <circle cx="28" cy="-16" r="6.2" fill="#fff"/>
  <rect x="-21" y="-15" width="42" height="11" rx="5.5" fill="#fff"/>`;

const miniEnvelope = (x, y, r) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    <rect width="22" height="15" rx="2" fill="#fff"/><path d="M0 1L11 9L22 1" fill="none" stroke="#c3cdec" stroke-width="1.6"/>
    <circle cx="11" cy="8.5" r="2.6" fill="#d6303c"/>
  </g>`;

const reindeer = (x, y, nose, phase) => `
  <g transform="translate(${x} ${y})"><g class="deer" style="animation-delay:${phase}s">
    <g fill="none" stroke="#7d4a2b" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
      <path class="leg back far" d="M26 60L18 76L24 90"/><path class="leg front far" d="M62 60L74 72L68 88"/>
    </g>
    <ellipse cx="17" cy="47" rx="6" ry="4" fill="#f2dcc4" transform="rotate(-30 17 47)"/>
    <path d="M18 54Q18 40 40 41Q56 42 62 32L70 18L84 26L76 52Q70 70 46 69Q18 69 18 54Z" fill="#a9683d"/>
    <path d="M30 66Q46 72 62 64Q50 60 30 66Z" fill="#d9a77c"/>
    <g fill="none" stroke="#a9683d" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
      <path class="leg back" d="M28 60L16 74L20 90"/><path class="leg front" d="M66 58L82 66L82 82"/>
    </g>
    <g fill="none" stroke="#6b4226" stroke-width="3.2" stroke-linecap="round">
      <path d="M74 14Q70 0 60-6M71 5Q63 5 60 9M80 13Q82-1 92-7M82 3Q90 4 94 0"/>
    </g>
    <ellipse cx="68" cy="16" rx="7" ry="3.6" fill="#8d5531" transform="rotate(20 68 16)"/>
    <ellipse cx="84" cy="22" rx="14" ry="9.5" fill="#b87647" transform="rotate(14 84 22)"/>
    <circle cx="84" cy="18" r="2" fill="#2a2348"/>
    ${nose ? '<circle cx="98" cy="25" r="9" fill="#ff5a4d" opacity=".35"/>' : ''}
    <circle cx="97" cy="25" r="${nose ? 5 : 3.4}" fill="${nose ? '#ff4438' : '#3a2540'}"/>
    <path d="M66 28L80 38" stroke="#d6303c" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="42" r="3.6" fill="#ffce6b"/>
  </g></g>`;

const sleighSvg = `
<svg viewBox="0 0 400 150" aria-hidden="true">
  <path d="M128 78Q190 96 214 72M128 78Q250 112 306 70" fill="none" stroke="#ffce6b" stroke-width="2.4"/>
  ${reindeer(188, 34, false, 0)}${reindeer(286, 30, true, -0.22)}
  <path d="M16 74Q4 42 30 32Q56 26 62 56L64 86H22Z" fill="#8c5b3e"/><path d="M22 40Q36 30 52 38" stroke="#6d432b" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${miniEnvelope(20, 24, -18)}${miniEnvelope(36, 18, 12)}
  <path d="M66 92Q58 54 84 52Q112 52 108 92Z" fill="#d6303c"/>
  <rect x="82" y="54" width="8" height="38" fill="#fff"/>
  <g transform="translate(88 40) scale(.92)">${santaHead}</g>
  <g class="wave"><path d="M104 64Q120 60 126 46" fill="none" stroke="#c22a37" stroke-width="12" stroke-linecap="round"/><circle cx="127" cy="42" r="7" fill="#fff"/><circle cx="128" cy="35" r="6.6" fill="#1d5148"/></g>
  <path d="M6 78Q2 56 14 54Q18 78 44 80H112Q128 80 128 58Q144 62 138 88Q132 112 104 112H40Q10 112 6 78Z" fill="#c22a37"/>
  <path d="M6 78Q2 56 14 54Q18 78 44 80H112Q128 80 128 58" fill="none" stroke="#ffce6b" stroke-width="5" stroke-linecap="round"/>
  <path d="M34 96Q46 86 58 96T82 96T106 96" fill="none" stroke="#ffce6b" stroke-width="3" stroke-linecap="round"/>
  <path d="M40 112V126M104 112V126M14 127H122Q144 127 144 108" fill="none" stroke="#ffce6b" stroke-width="5" stroke-linecap="round"/>
</svg>`;

const walkerSvg = `
<svg viewBox="-62 -22 124 150" aria-hidden="true">
  <g class="step far"><rect x="4" y="88" width="15" height="24" rx="5" fill="#a11f2d"/><path d="M3 108H18Q28 109 28 119H3Z" fill="#241d40"/></g>
  <g class="step near"><rect x="-18" y="88" width="15" height="24" rx="5" fill="#b02432"/><path d="M-19 108H-4Q6 109 6 119H-19Z" fill="#2f2752"/></g>
  <g class="bob">
    <path d="M-46 42Q-64 10-38 0Q-18-6-14 18L-8 60Q-28 82-48 70Q-60 58-46 42Z" fill="#8c5b3e"/>
    ${miniEnvelope(-52, -8, -20)}${miniEnvelope(-36, -14, 10)}
    <path d="M-27 96Q-36 50-16 36H16Q36 50 27 96Z" fill="#d6303c"/>
    <rect x="-4" y="38" width="9" height="52" fill="#fff"/>
    <rect x="-30" y="66" width="60" height="9" fill="#2f2752"/><rect x="-7" y="64" width="15" height="13" rx="2" fill="none" stroke="#ffce6b" stroke-width="3"/>
    <rect x="-32" y="87" width="64" height="12" rx="6" fill="#fff"/>
    <path d="M-18 46Q-32 42-34 26" fill="none" stroke="#b02432" stroke-width="12" stroke-linecap="round"/><circle cx="-34" cy="20" r="7" fill="#1d5148"/>
    <g class="swing"><path d="M20 48Q34 56 34 68" fill="none" stroke="#c22a37" stroke-width="12" stroke-linecap="round"/><circle cx="34" cy="74" r="7" fill="#1d5148"/></g>
    <g transform="translate(1 20)">${santaHead}</g>
  </g>
</svg>`;

const fir = (x, y, s, c = '#1f5a53', c2 = '#17463f') => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-5" y="-14" width="10" height="16" fill="#5b3b33"/>
    <path d="M0-62L36-10Q18-4 0-9Q-18-4-36-10Z" fill="${c2}"/>
    <path d="M0-88L30-38Q14-32 0-37Q-14-32-30-38Z" fill="${c}"/>
    <path d="M0-112L22-66Q10-61 0-65Q-10-61-22-66Z" fill="${c}"/>
    <path d="M0-114L12-88Q5-92 0-86Q-6-92-12-88ZM-29-39L-17-60Q-13-52-6-58Q-10-42-29-39ZM35-11L21-32Q15-24 8-30Q14-12 35-11Z" fill="#f4f8ff"/>
  </g>`;

const win = (x, y, w, h) => `
  <rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="3" fill="#4d2f3f"/>
  <rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffd677"/>
  <path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="#4d2f3f" stroke-width="2.6"/>
  <path d="M${x - 6} ${y + h + 4}Q${x + w / 2} ${y + h - 3} ${x + w + 6} ${y + h + 4}Z" fill="#f4f8ff"/>`;

const house = ({ x, y, w, h, roof, wall, tile, door, inner = '', chimney = '' }) => `
  <g transform="translate(${x} ${y})">
    ${chimney}
    <rect y="${-h}" width="${w}" height="${h + 6}" fill="${wall}"/>
    <path d="M0 ${-h}H${w}V${-h + 12}H0Z" fill="#241d40" opacity=".22"/>
    <path d="M-14 ${-h + 2}L${w / 2} ${-h - roof}L${w + 14} ${-h + 2}Z" fill="${tile}"/>
    <path d="M-18 ${-h + 5}Q-20 ${-h - 5}-9 ${-h - 10}L${w / 2 - 5} ${-h - roof - 9}Q${w / 2} ${-h - roof - 14} ${w / 2 + 5} ${-h - roof - 9}L${w + 9} ${-h - 10}Q${w + 20} ${-h - 5} ${w + 18} ${-h + 5}Q${w + 6} ${-h + 8} ${w - 3} ${-h - 7}Q${w * 0.86} ${-h + 4} ${w * 0.8} ${-h - roof * 0.26}Q${w * 0.68} ${-h - roof * 0.2} ${w * 0.64} ${-h - roof * 0.56}Q${w * 0.52} ${-h - roof * 0.4} ${w * 0.4} ${-h - roof * 0.6}Q${w * 0.32} ${-h - roof * 0.2} ${w * 0.22} ${-h - roof * 0.3}Q${w * 0.12} ${-h + 5} 3 ${-h - 7}Q-6 ${-h + 8}-18 ${-h + 5}Z" fill="#f4f8ff"/>
    ${door ? `<path d="M${door} 4V-36Q${door} -48 ${door + 13}-48Q${door + 26}-48 ${door + 26}-36V4Z" fill="#6f2c3b"/><circle cx="${door + 13}" cy="-30" r="7.5" fill="none" stroke="#2c7563" stroke-width="4.6"/><circle cx="${door + 13}" cy="-22.5" r="2.4" fill="#ff5a4d"/>` : ''}
    ${inner}
  </g>`;

const bulbs = [
  [0, -196, 0], [-16, -172, 1], [14, -164, 2], [-26, -140, 2], [2, -140, 0], [28, -132, 1],
  [-40, -106, 0], [-12, -108, 1], [18, -104, 2], [44, -98, 0], [-52, -70, 1], [-24, -72, 2], [6, -74, 0], [34, -68, 1], [58, -62, 2],
  [-62, -34, 2], [-34, -36, 0], [-4, -38, 1], [26, -34, 2], [52, -30, 0],
];
const bulbColor = ['#ffce6b', '#ff6257', '#8fd3ff'];
const bigTree = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-9" y="-20" width="18" height="26" fill="#5b3b33"/>
    <path d="M0-120L80-20Q56-8 40-18Q20-4 0-16Q-20-4-40-18Q-56-8-80-20Z" fill="#17463f"/>
    <path d="M0-160L64-58Q44-46 32-56Q16-44 0-55Q-16-44-32-56Q-44-46-64-58Z" fill="#1d5148"/>
    <path d="M0-194L48-94Q34-84 24-92Q12-82 0-91Q-12-82-24-92Q-34-84-48-94Z" fill="#23614f"/>
    <path d="M0-222L34-130Q22-122 16-128Q8-120 0-127Q-8-120-16-128Q-22-122-34-130Z" fill="#2b7058"/>
    <path d="M0-224L12-190Q5-196 0-186Q-6-196-12-190ZM-47-95L-32-126Q-26-112-16-120Q-24-96-47-95ZM63-59L46-87Q38-74 28-82Q36-60 63-59ZM-79-21L-58-46Q-52-32-40-40Q-50-18-79-21Z" fill="#f4f8ff"/>
    <path d="M-28-146Q2-128 26-152M-40-110Q4-86 40-116M-54-76Q4-48 56-80M-68-36Q0-10 70-40" fill="none" stroke="#ffe2a1" stroke-width="2" opacity=".55"/>
    ${bulbs.map(([bx, by, c]) => `<circle class="bulb b${c}" cx="${bx}" cy="${by}" r="4.6" fill="${bulbColor[c]}"/>`).join('')}
    <circle cy="-228" r="26" fill="#ffce6b" opacity=".22"/>
    <path d="M0-248L6-234L21-233L9.500-223L13-208L0-216L-13-208L-9.500-223L-21-233L-6-234Z" fill="#ffd677"/>
  </g>`;

const snowman = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <circle cy="-16" r="21" fill="#fff"/><circle cy="-48" r="15" fill="#fff"/><path d="M-20-10A21 21 0 0 0 20-10Q0 4-20-10Z" fill="#d5e0fa"/>
    <path d="M-14-37Q0-30 14-37" stroke="#d6303c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M9-35L13-20" stroke="#d6303c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-5" cy="-51" r="1.9" fill="#2a2348"/><circle cx="5" cy="-51" r="1.9" fill="#2a2348"/><path d="M0-47L13-44L0-43Z" fill="#ff9640"/>
    <path d="M-20-20L-36-32M20-20L36-34" stroke="#6b4226" stroke-width="3" stroke-linecap="round"/>
    <rect x="-13" y="-65" width="26" height="4" rx="2" fill="#2a2348"/><rect x="-9" y="-80" width="18" height="17" rx="2" fill="#2a2348"/><rect x="-9" y="-69" width="18" height="4" fill="#d6303c"/>
  </g>`;

const chimneySanta = `
  <g transform="translate(100 -172) scale(.86)">
    <clipPath id="flue"><rect x="-40" y="-90" width="90" height="90"/></clipPath>
    <g clip-path="url(#flue)"><g class="peek">
      <path d="M-20 30Q-22-4 4-6Q28-4 26 30Z" fill="#d6303c"/>
      <g class="hello"><path d="M22 6Q36 0 36-14" fill="none" stroke="#c22a37" stroke-width="10" stroke-linecap="round"/><circle cx="36" cy="-20" r="6.500" fill="#1d5148"/></g>
      <g transform="translate(3 -20) scale(.9)">${santaHead}</g>
    </g></g>
    <rect x="-22" width="50" height="62" fill="#8e4650"/><path d="M-22 16H28M-22 32H28M-6 0V16M12 16V32M-6 32V48" stroke="#6f2c3b" stroke-width="2.4"/>
    <rect x="-28" y="-6" width="62" height="11" rx="5" fill="#f4f8ff"/>
  </g>`;

const smoke = (x, y) => [0, 1, 2].map((i) => `<circle class="smoke" style="animation-delay:${-i * 2}s" cx="${x}" cy="${y}" r="9" fill="#e9eeff"/>`).join('');

const villageSvg = `
<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="hillA" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8f8fd0"/><stop offset="1" stop-color="#7f8bd0"/></linearGradient>
    <linearGradient id="hillB" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d3defa"/><stop offset="1" stop-color="#a9bbec"/></linearGradient>
    <radialGradient id="pool"><stop stop-color="#ffdc8f" stop-opacity=".75"/><stop offset="1" stop-color="#ffdc8f" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="M-200 300L-40 170L70 250L210 120L330 236L440 160L560 250L690 130L820 240L930 150L1060 244L1190 140L1400 300V420H-200Z" fill="#5c57a3"/>
  <path d="M210 120L176 152L196 148L212 166L230 146L250 158ZM690 130L656 162L680 156L694 176L710 156L734 168ZM1190 140L1160 166L1180 162L1194 178L1210 160L1226 168ZM440 160L414 180L432 178L444 192L458 174Z" fill="#c9cdf5"/>
  <path d="M-200 300Q60 210 300 268Q520 318 760 258Q1000 204 1400 296V420H-200Z" fill="url(#hillA)"/>
  ${fir(60, 262, 0.55, '#3d5f8c', '#345279')}${fir(110, 256, 0.7, '#3d5f8c', '#345279')}${fir(300, 274, 0.6, '#3d5f8c', '#345279')}${fir(392, 286, 0.62, '#3d5f8c', '#345279')}
  ${fir(545, 290, 0.55, '#3d5f8c', '#345279')}${fir(690, 280, 0.7, '#3d5f8c', '#345279')}${fir(846, 256, 0.66, '#3d5f8c', '#345279')}${fir(1000, 244, 0.6, '#3d5f8c', '#345279')}${fir(1110, 252, 0.74, '#3d5f8c', '#345279')}
  <path d="M-200 340Q100 270 380 322Q620 362 860 318Q1060 284 1400 340V460H-200Z" fill="url(#hillB)"/>

  ${fir(40, 330, 1)}${fir(330, 334, 0.95)}
  ${house({
    x: 130, y: 326, w: 120, h: 74, roof: 62, wall: '#5e6bb5', tile: '#39407f', door: 14, inner: win(62, -52, 34, 30),
  })}
  <ellipse cx="210" cy="338" rx="70" ry="12" fill="url(#pool)"/>

  ${smoke(476, 178)}
  ${house({
    x: 404, y: 344, w: 116, h: 78, roof: 66, wall: '#e09a5f', tile: '#8c3a49', door: 76,
    chimney: '<rect x="62" y="-150" width="22" height="50" fill="#8e4650"/><rect x="58" y="-156" width="30" height="9" rx="4.500" fill="#f4f8ff"/>',
    inner: win(18, -54, 38, 32),
  })}
  <ellipse cx="450" cy="358" rx="72" ry="13" fill="url(#pool)"/>

  ${bigTree(600, 366, 0.98)}
  <ellipse cx="600" cy="372" rx="110" ry="13" fill="url(#pool)"/>

  ${house({
    x: 684, y: 342, w: 128, h: 92, roof: 74, wall: '#b8505a', tile: '#5a2a55', door: 18, chimney: chimneySanta, inner: win(62, -66, 44, 38),
  })}
  <ellipse cx="766" cy="354" rx="78" ry="13" fill="url(#pool)"/>
  ${snowman(860, 346, 0.82)}

  ${house({
    x: 930, y: 322, w: 112, h: 70, roof: 60, wall: '#d9b25f', tile: '#4a5a34', door: 72, inner: win(18, -50, 36, 30),
  })}
  <ellipse cx="970" cy="334" rx="66" ry="11" fill="url(#pool)"/>
  ${fir(906, 330, 0.9)}${fir(1080, 326, 1.1)}${fir(1150, 330, 0.85)}
</svg>`;

/* ---------- 화면에 배치 ---------- */

let W = 0; let H = 0; let groundH = 0;
const canvas = $('#snow');
const ctx = canvas.getContext('2d');
const sleigh = $('#sleigh');
const walker = $('#walker');
let flakes = [];
const sparks = [];

// 산타가 걸어가는 눈 언덕의 높낮이
const hill = (x) => groundH - 18 - Math.sin((x / W) * Math.PI * 1.7 + 0.5) * 12 - Math.sin((x / W) * Math.PI * 4) * 3;

function layout() {
  W = innerWidth; H = innerHeight;
  groundH = $('#ground').offsetHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let d = `M0 ${groundH - hill(0)}`;
  for (let x = 0; x <= W + 16; x += 16) d += `L${x} ${(groundH - hill(x)).toFixed(1)}`;
  $('#ground').innerHTML = `<svg width="${W}" height="${groundH}" aria-hidden="true">
    <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#eaf1ff"/><stop offset="1" stop-color="#c6d5f7"/></linearGradient></defs>
    <path d="${d}V${groundH}H0Z" fill="url(#gr)"/></svg>`;

  const count = Math.round(Math.min(170, 50 + (W * H) / 7000));
  flakes = Array.from({ length: count }, () => ({
    x: rand(0, W), y: rand(0, H), z: rand(0.35, 1), p: rand(0, 6.28),
  }));
}

function drawSnow(t, dt) {
  ctx.clearRect(0, 0, W, H);
  const wind = Math.sin(t / 5200) * 16;
  ctx.fillStyle = '#fff';
  for (const f of flakes) {
    f.y += (18 + f.z * 46) * dt;
    f.x += (wind * f.z + Math.sin(t / 900 + f.p) * 12) * dt;
    if (f.y > H + 6) { f.y = -6; f.x = rand(0, W); }
    if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
    ctx.globalAlpha = 0.35 + f.z * 0.55;
    ctx.beginPath(); ctx.arc(f.x, f.y, 0.8 + f.z * 2.5, 0, 6.29); ctx.fill();
  }
  for (let i = sparks.length - 1; i >= 0; i -= 1) {
    const s = sparks[i];
    s.life -= dt / s.ttl;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += s.g * dt;
    const r = s.r * (0.4 + s.life * 0.6);
    ctx.globalAlpha = Math.min(1, s.life * 1.5);
    ctx.fillStyle = s.c;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - r); ctx.quadraticCurveTo(s.x, s.y, s.x + r, s.y); ctx.quadraticCurveTo(s.x, s.y, s.x, s.y + r);
    ctx.quadraticCurveTo(s.x, s.y, s.x - r, s.y); ctx.quadraticCurveTo(s.x, s.y, s.x, s.y - r); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const sparkColors = ['#ffe9b0', '#ffce6b', '#ffffff', '#ff9aa0'];
function spark(x, y, spread, speed, g = 30) {
  const a = rand(0, 6.28);
  sparks.push({
    x: x + rand(-spread, spread), y: y + rand(-spread, spread), vx: Math.cos(a) * speed * Math.random(), vy: Math.sin(a) * speed * Math.random(),
    g, r: rand(3, 8), life: 1, ttl: rand(0.7, 1.5), c: sparkColors[Math.floor(rand(0, 4))],
  });
}
export function burst(x, y) {
  if (reduced) return;
  for (let i = 0; i < 46; i += 1) spark(x, y, 14, 330, 160);
}

/* ---------- 썰매 ---------- */

const bez = (p, t) => {
  const u = 1 - t;
  return p[0] * u * u * u + 3 * p[1] * u * u * t + 3 * p[2] * u * t * t + p[3] * t * t * t;
};
const flight = { path: null };

function sleighSize() { return Math.min(300, Math.max(190, W * 0.44)); }

function placeSleigh(x, y, angle, scale, flip) {
  const w = sleighSize();
  sleigh.style.transform = `translate(${x - w / 2}px, ${y - w * 0.19}px) rotate(${angle}deg) scale(${flip ? -scale : scale}, ${scale})`;
}

// path: { xs, ys, s0, s1, ms }  네 점짜리 곡선을 따라 난다.
function fly(path) {
  flight.path?.done(false);
  return new Promise((resolve) => {
    flight.path = { ...path, start: performance.now(), done: (ok) => { flight.path = null; resolve(ok); } };
    sleigh.style.visibility = 'visible';
  });
}

function moveSleigh(now, dt) {
  const p = flight.path;
  if (!p) return;
  const raw = (now - p.start) / p.ms;
  if (raw >= 1) { sleigh.style.visibility = 'hidden'; p.done(true); return; }
  const t = p.ease ? p.ease(raw) : raw;
  const x = bez(p.xs, t); const y = bez(p.ys, t) + Math.sin(now / 260) * 4;
  const dx = bez(p.xs, t + 0.01) - bez(p.xs, t); const dy = bez(p.ys, t + 0.01) - bez(p.ys, t);
  const flip = p.xs[3] < p.xs[0];
  const angle = Math.max(-24, Math.min(24, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI)) * (flip ? -1 : 1);
  const scale = p.s0 + (p.s1 - p.s0) * (p.shrinkFrom ? Math.max(0, (t - p.shrinkFrom) / (1 - p.shrinkFrom)) : t);
  placeSleigh(x, y, angle, scale, flip);
  flight.x = x; flight.y = y;
  p.onMove?.(raw, x, y);
  if (Math.random() < dt * 42) {
    const tail = sleighSize() * 0.46 * scale * (flip ? 1 : -1);
    spark(x + tail, y + 14 * scale, 7, 26);
  }
}

let busy = false;
let turn = 0;
async function idleFlights() {
  if (reduced) { // 움직임을 줄인 기기에서는 하늘에 떠 있기만 한다
    sleigh.style.visibility = 'visible';
    placeSleigh(W * 0.5, H * 0.42, -6, 0.9, false);
    return;
  }
  await wait(500);
  for (;;) {
    if (!busy) {
      const out = sleighSize() * 0.6;
      const right = turn % 2 === 0;
      const xs = right ? [-out, W * 0.25, W * 0.7, W + out] : [W + out, W * 0.7, W * 0.25, -out];
      const top = rand(0.3, 0.36) * H;
      turn += 1;
      await fly({
        xs, ys: [top + H * 0.12, top - H * 0.05, top + H * 0.12, top - H * 0.12], s0: 1, s1: right ? 0.82 : 1, ms: 7600 + W * 1.5,
      });
    }
    await wait(rand(1500, 3200));
  }
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

// 편지를 실으러 내려왔다가 달 쪽으로 날아간다. 편지에 닿는 순간 onPick 을 부른다.
export async function pickUp(x, y, onPick) {
  if (reduced) { onPick(() => ({ x, y })); return; }
  busy = true;
  const out = sleighSize() * 0.6;
  const moon = document.querySelector('.moon').getBoundingClientRect();
  let picked = false;
  await fly({
    xs: [-out, x - W * 0.1, x + W * 0.05, moon.left + moon.width / 2], ys: [H * 0.2, y + H * 0.2, y + H * 0.1, moon.top + moon.height / 2],
    s0: 1.12, s1: 0.14, shrinkFrom: 0.5, ms: 3600,
    onMove(t, sx, sy) {
      if (!picked && sx >= x - 20) { picked = true; onPick(() => ({ x: flight.x - sleighSize() * 0.3, y: flight.y })); }
    },
  });
  busy = false;
}

// 하늘을 지나며 편지를 떨어뜨린다. 떨어뜨리는 순간 onDrop(x, y) 를 부른다.
export function deliver(onDrop) {
  if (reduced) { onDrop(W / 2, H * 0.2); return; }
  busy = true;
  const out = sleighSize() * 0.6;
  let dropped = false;
  fly({
    xs: [-out, W * 0.3, W * 0.6, W + out], ys: [H * 0.24, H * 0.1, H * 0.12, H * 0.2], s0: 1.1, s1: 1, ms: 3000, ease: easeInOut,
    onMove(t, sx, sy) {
      if (!dropped && sx >= W * 0.5) { dropped = true; onDrop(sx, sy); }
    },
  }).then(() => { busy = false; });
}

/* ---------- 걸어 다니는 산타 ---------- */

const walk = { x: 0, dir: 1, rest: 0 };
const lines = ['호호호!', '메리 크리스마스!', '편지 배달 가는 중!', '예쁜 말은 가벼워서 많이 실을 수 있지', '감기 조심하렴!'];
let lineNo = 0;

function moveWalker(now, dt) {
  const w = walker.offsetWidth;
  if (walk.rest > 0) {
    walk.rest -= dt;
    if (walk.rest <= 0) walker.classList.remove('resting');
  } else {
    walk.x += walk.dir * dt * (W < 600 ? 26 : 40);
    if (walk.x > W - w * 0.7) walk.dir = -1;
    if (walk.x < w * 0.7) walk.dir = 1;
  }
  placeWalker();
}
function placeWalker() {
  walker.style.transform = `translate(${walk.x - walker.offsetWidth / 2}px, ${-hill(walk.x) + 7}px)`;
  walker.querySelector('svg').style.transform = `scaleX(${walk.dir})`;
}

function say(el, text) {
  const b = el.querySelector('.bubble');
  b.textContent = text;
  b.classList.remove('show');
  void b.offsetWidth;
  b.classList.add('show');
}

/* ---------- 시작 ---------- */

export function startScene() {
  $('#village').innerHTML = villageSvg;
  sleigh.insertAdjacentHTML('afterbegin', sleighSvg);
  walker.insertAdjacentHTML('afterbegin', walkerSvg);
  $('#stars').innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${rand(1, 99)}%;top:${rand(1, 88)}%;--s:${rand(1.5, 3.6).toFixed(1)}px;animation-delay:${-rand(0, 5).toFixed(1)}s"${i % 3 ? '' : ' class="tw"'}></i>`).join('');
  for (const el of document.querySelectorAll('[data-santa-face]')) el.innerHTML = `<svg viewBox="-28 -44 66 80" aria-hidden="true">${santaHead}</svg>`;

  layout();
  walk.x = W * 0.24;
  addEventListener('resize', layout);

  walker.addEventListener('click', () => {
    walk.rest = 2.4;
    walker.classList.add('resting');
    say(walker, lines[lineNo % lines.length]);
    lineNo += 1;
  });
  sleigh.addEventListener('click', () => burst(flight.x || W / 2, flight.y || H * 0.4));

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    drawSnow(now, dt);
    moveSleigh(now, dt);
    moveWalker(now, dt);
    requestAnimationFrame(loop);
  };
  if (reduced) { drawSnow(0, 0); placeWalker(); walker.classList.add('resting'); } else requestAnimationFrame(loop);
  idleFlights();
}
