import test from 'node:test';
import assert from 'node:assert/strict';
import { fitHeight, judge, readTilt, reminderIcs } from './fit.js';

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
