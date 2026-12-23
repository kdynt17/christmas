// 편지 저장과 랜덤 교환. 화면 코드는 app.js 에 있다.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js';
import {
  getAuth, signInAnonymously, connectAuthEmulator,
} from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, collection, doc, query, where, orderBy, limit,
  onSnapshot, getDoc, getDocsFromServer, runTransaction, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

export const MAX_LETTERS = 3; // 보내기와 꺼내기 모두 3통까지. firestore.rules 의 숫자와 같아야 한다.
export const MAX_LENGTH = 500;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 개발용: localhost 주소 뒤에 ?emu 를 붙이면 진짜 DB 대신 에뮬레이터를 쓴다.
if (location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu')) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8181);
}

const letters = collection(db, 'letters');
const slots = collection(db, 'slots');

let uid = null;
let state = { sent: 0, got: 0, sentLetters: [], gotLetters: [] };

const millis = (t) => (t ? t.toMillis() : Date.now());

export async function start(onChange, onError) {
  const cred = await signInAnonymously(auth);
  uid = cred.user.uid;

  const update = (patch) => {
    state = { ...state, ...patch };
    onChange(state);
  };
  const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }));

  // 처음 한 번씩 다 받아온 뒤에 화면을 연다.
  await Promise.all([
    listen(doc(db, 'users', uid), (snap) => {
      const u = snap.data() || { sent: 0, got: 0 };
      update({ sent: u.sent, got: u.got });
    }, onError),
    listen(query(letters, where('from', '==', uid)), (snap) => {
      update({ sentLetters: rows(snap).sort((a, b) => millis(b.createdAt) - millis(a.createdAt)) });
    }, onError),
    listen(query(letters, where('to', '==', uid)), (snap) => {
      update({ gotLetters: rows(snap).sort((a, b) => millis(b.openedAt) - millis(a.openedAt)) });
    }, onError),
  ]);
}

function listen(target, handle, onError) {
  return new Promise((resolve, reject) => {
    onSnapshot(target, (snap) => { handle(snap); resolve(); }, (err) => { reject(err); onError(err); });
  });
}

export async function sendLetter(text) {
  const letterRef = doc(letters);
  const userRef = doc(db, 'users', uid);
  await runTransaction(db, async (tx) => {
    const me = (await tx.get(userRef)).data();
    tx.set(letterRef, { text, from: uid, to: null, createdAt: serverTimestamp(), openedAt: null });
    tx.set(doc(slots, letterRef.id), { r: Math.random() });
    if (me) tx.update(userRef, { sent: me.sent + 1, lastSent: letterRef.id });
    else tx.set(userRef, { sent: 1, got: 0, lastSent: letterRef.id, lastGot: '' });
  });
}

// 주인 없는 편지 하나를 무작위로 꺼낸다. 남은 편지가 없으면 null.
export async function drawLetter() {
  for (let round = 0; round < 5; round += 1) {
    const ids = await candidates();
    if (!ids.length) return null;
    for (const id of ids.slice(0, 4)) {
      if (await claim(id)) {
        const snap = await getDoc(doc(letters, id));
        return { id, ...snap.data() };
      }
    }
  }
  throw new Error('busy');
}

async function candidates() {
  // 내가 쓴 편지는 최대 3통이라 12통을 보면 남의 편지가 반드시 섞여 있다.
  const mine = new Set(state.sentLetters.map((l) => l.id));
  const from = Math.random();
  const pick = async (...where_) => {
    const snap = await getDocsFromServer(query(slots, ...where_, orderBy('r'), limit(12)));
    return snap.docs.map((d) => d.id).filter((id) => !mine.has(id));
  };
  let ids = await pick(where('r', '>=', from));
  if (!ids.length) ids = await pick(where('r', '<', from));
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

async function claim(id) {
  const slotRef = doc(slots, id);
  const userRef = doc(db, 'users', uid);
  try {
    return await runTransaction(db, async (tx) => {
      const slot = await tx.get(slotRef);
      const me = (await tx.get(userRef)).data();
      if (!slot.exists()) return false; // 방금 다른 친구가 꺼내 갔다
      tx.update(doc(letters, id), { to: uid, openedAt: serverTimestamp() });
      tx.delete(slotRef);
      tx.update(userRef, { got: me.got + 1, lastGot: id });
      return true;
    });
  } catch (err) {
    // 동시에 꺼내려다 진 경우다. 다음 편지로 넘어간다.
    if (['permission-denied', 'aborted', 'failed-precondition', 'not-found'].includes(err.code)) return false;
    throw err;
  }
}
