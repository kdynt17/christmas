import { start, sendLetter, drawLetter, MAX_LETTERS, MAX_LENGTH } from './store.js';
import { hasBadWord } from './badwords.js';
import { startScene, pickUp, deliver, burst } from './scene.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const text = $('text');
const stage = $('stage');
const parcel = $('parcel');
const envelope = parcel.querySelector('.envelope');
const chute = parcel.querySelector('.chute');

let me = null; // { sent, got, sentLetters, gotLetters }
let working = false; // 편지를 보내거나 꺼내는 중
let tab = 'got';

startScene();

/* ---------- 첫 화면 ---------- */

const creditLeft = () => Math.max(0, Math.min(me.sent, MAX_LETTERS) - me.got);

// 잠긴 버튼도 누르면 이유를 알려 줘야 해서 disabled 대신 모양만 잠근다
function lock(btn, on) {
  btn.classList.toggle('empty', on);
  btn.setAttribute('aria-disabled', on);
}

// 버튼 바로 위 안내
function guide(credit, left) {
  if (credit > 0) {
    return `편지를 보냈으니 ${credit}통 꺼낼 수 있어요.\n${left > 0 ? `앞으로 ${left}번 더 보낼 수 있어요.` : `편지 ${MAX_LETTERS}통을 모두 보냈어요.`}`;
  }
  if (!me.sent) return `편지는 ${MAX_LETTERS}번까지 보낼 수 있어요.\n편지를 보내야 친구 편지를 꺼낼 수 있어요.`;
  if (left > 0) return `앞으로 ${left}번 더 보낼 수 있어요.\n편지를 보내야 친구 편지를 꺼낼 수 있어요.`;
  return `편지 ${MAX_LETTERS}통을 모두 주고받았어요.\n내 편지함에서 다시 읽어 보세요.`;
}

function render() {
  if (!me) return;
  const credit = creditLeft();
  const left = Math.max(0, MAX_LETTERS - me.sent);
  $('btnWrite').disabled = working;
  $('btnDraw').disabled = working;
  $('btnBox').disabled = working;
  lock($('btnWrite'), left < 1);
  lock($('btnDraw'), credit < 1);
  $('btnDraw').classList.toggle('ready', credit > 0 && !working);
  $('credit').hidden = credit < 1;
  $('credit').textContent = credit;
  if (!working) $('hint').textContent = guide(credit, left);
  if ($('dlgBox').open) renderBox();
}

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 4200);
}

function setWorking(on, hint) {
  working = on;
  if (hint) $('hint').textContent = hint;
  render();
}

for (const btn of document.querySelectorAll('[data-close]')) {
  btn.addEventListener('click', () => btn.closest('dialog').close());
}

/* ---------- 편지 쓰기 ---------- */

$('btnWrite').addEventListener('click', () => {
  if (me.sent >= MAX_LETTERS) {
    toast(`편지는 ${MAX_LETTERS}번까지만 보낼 수 있어요.`);
    return;
  }
  $('dlgWrite').showModal();
  text.focus();
});

const letterLength = () => text.value.trim().length;

text.addEventListener('input', () => {
  $('count').textContent = `${letterLength()}/${MAX_LENGTH}`;
  $('warn').textContent = '';
});

function warn(message) {
  $('warn').textContent = message;
  const form = $('formWrite');
  form.classList.remove('shake');
  void form.offsetWidth;
  form.classList.add('shake');
  text.focus();
}

$('formWrite').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (working) return;
  const body = text.value.trim();
  if (!body) { warn('편지지가 비어 있어요. 한 줄이라도 적어 주세요.'); return; }
  if (body.length > MAX_LENGTH) { warn(`${MAX_LENGTH}자까지 쓸 수 있어요. 조금만 줄여 주세요.`); return; }
  if (hasBadWord(body)) { warn('욕설이 들어가 있는 것 같아요. 예쁘게 써주세요.'); return; }

  setWorking(true, '산타를 부르는 중이에요');
  $('btnSend').disabled = true;
  $('btnSend').textContent = '맡기는 중';
  try {
    await sendLetter(body);
  } catch (err) {
    console.error(err);
    warn('편지를 보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
    setWorking(false);
    return;
  } finally {
    $('btnSend').disabled = false;
    $('btnSend').textContent = '산타에게 맡기기';
  }
  text.value = '';
  $('count').textContent = `0/${MAX_LENGTH}`;
  await playSend();
  setWorking(false);
  toast('산타가 편지를 실어 갔어요. 이제 친구 편지를 꺼낼 수 있어요.');
});

async function playSend() {
  const paper = $('formWrite');
  const box = paper.getBoundingClientRect();
  const cx = innerWidth / 2;
  const cy = innerHeight / 2;

  // 편지지가 봉투 크기로 접힌다
  await paper.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translateY(${cy - (box.top + box.height / 2)}px) scale(${200 / box.width}, ${130 / box.height})`, opacity: 1, offset: 0.9 },
    { transform: `translateY(${cy - (box.top + box.height / 2)}px) scale(${200 / box.width}, ${130 / box.height})`, opacity: 0 },
  ], { duration: reduced ? 1 : 520, easing: 'cubic-bezier(.5, 0, .3, 1)' }).finished;
  $('dlgWrite').close();

  chute.hidden = true;
  parcel.style.transform = '';
  parcel.disabled = true;
  stage.hidden = false;
  envelope.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(.94)' }, { transform: 'none' }], { duration: 380 });
  await wait(reduced ? 600 : 260);

  // 썰매가 편지를 낚아채서 달까지 날아간다
  let following = false;
  await pickUp(cx, cy, (where) => {
    following = true;
    const from = performance.now();
    const step = (now) => {
      if (!following) return;
      const p = Math.min(1, (now - from) / 420);
      const to = where();
      parcel.style.transform = `translate(${(to.x - cx) * p}px, ${(to.y - cy) * p}px) rotate(${-20 * p}deg) scale(${1 - 0.86 * p})`;
      if (p < 1) requestAnimationFrame(step);
      else stage.hidden = true;
    };
    requestAnimationFrame(step);
    burst(cx, cy);
  });
  following = false;
  stage.hidden = true;
  parcel.style.transform = '';
  parcel.disabled = false;
  chute.hidden = false;
}

/* ---------- 편지 꺼내기 ---------- */

$('btnDraw').addEventListener('click', async () => {
  if (creditLeft() < 1) {
    toast(me.got >= MAX_LETTERS ? `편지는 ${MAX_LETTERS}통까지만 꺼낼 수 있어요.` : '편지를 먼저 보내야 꺼낼 수 있어요.');
    return;
  }
  $('toast').classList.remove('show');
  setWorking(true, '산타가 편지를 고르는 중이에요');
  let letter;
  try {
    letter = await drawLetter();
  } catch (err) {
    console.error(err);
    setWorking(false);
    toast('편지를 꺼내지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
    return;
  }
  if (!letter) {
    setWorking(false);
    toast('아직 다른 친구가 쓴 편지가 없어요. 조금 뒤에 다시 꺼내 보세요.');
    return;
  }
  await playDeliver();
  await opened();
  stage.hidden = true;
  stage.classList.remove('dim');
  envelope.classList.remove('open');
  setWorking(false);
  readLetter(letter, true);
});

function playDeliver() {
  return new Promise((resolve) => {
    deliver(async (x, y) => {
      chute.hidden = false;
      envelope.classList.remove('open');
      stage.hidden = false;
      const dx = x - innerWidth / 2;
      const dy = y - innerHeight / 2;
      parcel.classList.add('falling');
      await stageDrop(dx, dy);
      parcel.classList.remove('falling');
      stage.classList.add('dim');
      chute.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(60px, 40px) rotate(70deg) scale(.7)', opacity: 0 }], { duration: reduced ? 1 : 500 })
        .finished.then(() => { chute.hidden = true; });
      burst(innerWidth / 2, innerHeight / 2);
      parcel.focus({ preventScroll: true });
      resolve();
    });
  });
}

function stageDrop(dx, dy) {
  // translate 속성은 falling 의 흔들림(transform)과 따로 움직인다
  return parcel.animate([
    { translate: `${dx}px ${dy}px`, scale: 0.12 },
    { translate: `${dx * 0.7 + 34}px ${dy * 0.62}px`, scale: 0.7, offset: 0.4 },
    { translate: '-22px -60px', scale: 0.95, offset: 0.8 },
    { translate: '0 0', scale: 1 },
  ], { duration: reduced ? 1 : 2500, easing: 'ease-out' }).finished;
}

function opened() {
  return new Promise((resolve) => {
    parcel.addEventListener('click', async () => {
      envelope.classList.add('open');
      await wait(reduced ? 50 : 780);
      resolve();
    }, { once: true });
  });
}

/* ---------- 읽기와 편지함 ---------- */

function readLetter(letter, fresh) {
  const mine = tab === 'sent' && !fresh;
  $('readTitle').textContent = mine ? '내가 보낸 편지' : '이름 모를 친구에게';
  $('readText').textContent = letter.text;
  $('readFrom').textContent = mine ? '' : '몰래 보내는 친구가';
  $('dlgRead').querySelector('[data-close]').textContent = fresh ? '편지함에 넣기' : '닫기';
  $('dlgRead').showModal();
  $('readText').scrollTop = 0;
}

function renderBox() {
  const list = $('list');
  const rows = tab === 'got' ? me.gotLetters : me.sentLetters;
  $('tabGot').setAttribute('aria-selected', tab === 'got');
  $('tabSent').setAttribute('aria-selected', tab === 'sent');
  list.setAttribute('aria-labelledby', tab === 'got' ? 'tabGot' : 'tabSent');
  list.replaceChildren();
  if (!rows.length) {
    const p = document.createElement('p');
    p.textContent = tab === 'got' ? '아직 받은 편지가 없어요. 한 통 쓰고 꺼내 보세요.' : '아직 보낸 편지가 없어요. 첫 편지를 써 보세요.';
    list.append(p);
    return;
  }
  for (const letter of rows) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'item';
    const icon = document.createElement('span');
    icon.className = 'mini';
    const first = document.createElement('b');
    first.textContent = letter.text;
    const status = document.createElement('small');
    if (tab === 'sent') status.textContent = letter.to ? '친구가 꺼내 갔어요' : '산타가 배달하는 중이에요';
    else status.textContent = '몰래 보내는 친구가';
    item.append(icon, first, status);
    item.addEventListener('click', () => readLetter(letter, false));
    list.append(item);
  }
}

$('btnBox').addEventListener('click', () => { renderBox(); $('dlgBox').showModal(); });
$('tabGot').addEventListener('click', () => { tab = 'got'; renderBox(); });
$('tabSent').addEventListener('click', () => { tab = 'sent'; renderBox(); });

/* ---------- 연결 ---------- */

function connectFailed(err) {
  console.error(err);
  me = null;
  for (const id of ['btnWrite', 'btnDraw', 'btnBox']) $(id).disabled = true;
  $('hint').textContent = '연결이 안 돼요. 인터넷을 확인하고 새로고침해 주세요.';
}

let ready = false;
start((state) => { me = state; if (ready) render(); }, connectFailed)
  .then(() => { ready = true; render(); })
  .catch(connectFailed);
