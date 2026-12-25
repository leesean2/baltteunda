import test from 'node:test';
import assert from 'node:assert/strict';
import { fitHeight, heightOnly, judge, liftHeight, plausible, readTilt, reminderIcs, upward } from './fit.js';

const hold = (beta, gamma = 0, n = 40) => Array.from({ length: n }, (_, i) => ({ beta: beta + (i % 2) * 0.4, gamma }));

test('수평이면 지금 높이가 맞는 높이', () => {
  assert.equal(fitHeight({ seat: 45, tilt: 0, stature: 160 }), 45);
});

test('무릎이 높으면 더 높은 의자, 낮으면 더 낮은 의자', () => {
  assert.ok(Math.abs(fitHeight({ seat: 45, tilt: 10, stature: 160 }) - 51.8) < 0.1);
  assert.ok(Math.abs(fitHeight({ seat: 45, tilt: -10, stature: 160 }) - 38.2) < 0.1);
});

test('판정: 뜬다, 아슬아슬, 닿는다, 솟는다', () => {
  const chair = { min: 45, max: 56 };
  assert.deepEqual(judge(39, chair), { seat: 45, gap: 6, state: 'float' });
  assert.equal(judge(43.5, chair).state, 'near');
  assert.deepEqual(judge(50, chair), { seat: 50, gap: 0, state: 'ok' });
  assert.equal(judge(60, chair).state, 'low');
});

test('키에 비해 터무니없는 높이는 걸러낸다', () => {
  assert.ok(Math.abs(heightOnly(170) - 41) < 0.1);
  const floor = fitHeight({ seat: 47, tilt: 4, stature: 170 }); // 바닥에 앉아 쟀을 때 실제로 나온 49.9cm
  assert.equal(plausible(floor, 170), false);
  assert.equal(plausible(43, 170), true);
  assert.equal(plausible(34, 170), false);
});

test('키로만 어림하면 3cm까지 단정하지 않는다', () => {
  assert.equal(judge(43.3, { min: 46, max: 55 }).state, 'float');
  assert.equal(judge(43.3, { min: 46, max: 55 }, 3).state, 'near');
});

test('흔들림, 잘못 놓음, 표본 부족은 값을 내지 않는다', () => {
  assert.ok(Math.abs(readTilt(hold(-8)).tilt + 8) < 0.5);
  assert.equal(readTilt(Array.from({ length: 40 }, (_, i) => ({ beta: i, gamma: 0 }))).error, 'shaky');
  assert.equal(readTilt(hold(0, 60)).error, 'pose');
  assert.equal(readTilt(hold(80)).error, 'pose');
  assert.equal(readTilt([]).error, 'few');
});

test('달력 알림은 받은 날 5일 뒤, 해를 넘겨도 맞다', () => {
  const ics = reminderIcs('2026-12-29', '의자');
  assert.match(ics, /DTSTART;VALUE=DATE:20270103/);
  assert.match(ics, /DTEND;VALUE=DATE:20270104/);
});

// 1.5초 멈춤, T초 동안 cm만큼 이동, 1.5초 멈춤. 센서 치우침과 떨림을 섞는다
const lift = (cm, T, { bias = 0.05, noise = 0.05, tail = 1.5 } = {}) => Array.from({ length: Math.round((1.5 + T + tail) * 60) }, (_, i) => {
  const t = i / 60, x = (t - 1.5) / T;
  const a = x > 0 && x < 1 ? ((cm / 100) * (60 * x - 180 * x ** 2 + 120 * x ** 3)) / T ** 2 : 0;
  return { t, up: a + bias + noise * Math.sin(i * 2.4) };
});

test('들어 올린 높이를 2cm 안쪽으로 구한다', () => {
  for (const cm of [38, 45, 55]) for (const T of [0.7, 1, 1.6]) {
    const { height } = liftHeight(lift(cm, T));
    assert.ok(Math.abs(height - cm) < 2, `${cm}cm ${T}초 → ${height}`);
  }
});

test('움직이지 않음, 아직 움직이는 중, 내림, 너무 높음은 높이를 내지 않는다', () => {
  assert.equal(liftHeight([]).error, 'wait');
  assert.equal(liftHeight(lift(0, 1)).error, 'wait');
  assert.equal(liftHeight(lift(45, 1, { tail: 0.3 })).error, 'wait');
  assert.equal(liftHeight(lift(-45, 1)).error, 'range');
  assert.equal(liftHeight(lift(110, 1.2)).error, 'range');
});

test('위쪽 가속도는 기울어져도, 부호가 반대인 iOS에서도 위가 +', () => {
  const s = Math.SQRT1_2, up = (k) => upward({ acceleration: { x: 0, y: k * s, z: k * s }, accelerationIncludingGravity: { x: 0, y: k * 10.8 * s, z: k * 10.8 * s } });
  assert.ok(Math.abs(up(1) - 1) < 1e-9);
  assert.ok(Math.abs(up(-1) - 1) < 1e-9);
  assert.equal(upward({ acceleration: null, accelerationIncludingGravity: null }), null);
});
