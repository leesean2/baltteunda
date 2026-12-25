// 엉덩이에서 무릎까지 길이는 키의 약 0.245배(Drillis & Contini 신체 분절 비율).
// shortcut: 허벅지 윗면은 원래 조금 기울어 있어 몇 도 치우칠 수 있음, 실제 사람을 재서 보정값을 구하면 교체
const THIGH_RATIO = 0.245;
export const MARGIN = 2; // cm, 이 안쪽 차이는 단정하지 않는다

// 앞끝에 걸터앉아 발을 바닥에 붙였을 때: tilt > 0 은 무릎이 엉덩이보다 높음 = 지금 의자가 낮음
export function fitHeight({ seat, tilt, stature }) {
  return seat + stature * THIGH_RATIO * Math.sin((tilt * Math.PI) / 180);
}

// 앉은 오금 높이 / 키. 한국 성인 평균 남 41.0/170.7, 여 38.4/158.8 (doi:10.1016/j.apergo.2004.01.004의 표, 맨발)
const POPLITEAL_RATIO = 0.241;
export const heightOnly = (stature) => stature * POPLITEAL_RATIO;

// 바닥에 앉아 쟀거나 의자 높이를 잘못 넣으면 키에 비해 터무니없는 값이 나온다
// shortcut: 6cm는 신발 굽과 체형 차이를 넉넉히 본 어림값, 실제 측정이 모이면 교체
export const plausible = (fit, stature) => Math.abs(fit - heightOnly(stature)) <= 6;

export function judge(fit, { min, max }, margin = MARGIN) {
  const seat = Math.min(Math.max(fit, min), max);
  const gap = seat - fit; // 양수면 발이 뜨고, 음수면 무릎이 솟는다
  const off = Math.abs(gap);
  const state = off < 0.5 ? 'ok' : off <= margin ? 'near' : gap > 0 ? 'float' : 'low';
  return { seat, gap, state };
}

// 폰 위쪽이 무릎을 향하게 놓았을 때의 기울기 표본을 판정한다
export function readTilt(samples) {
  if (samples.length < 10) return { error: 'few' };
  const mid = (key) => samples.map((s) => s[key]).sort((a, b) => a - b)[samples.length >> 1];
  const beta = samples.map((s) => s.beta).sort((a, b) => a - b);
  const spread = beta[Math.floor(beta.length * 0.9)] - beta[Math.floor(beta.length * 0.1)];
  if (spread > 3) return { error: 'shaky' };
  const tilt = mid('beta');
  if (Math.abs(mid('gamma')) > 25 || Math.abs(tilt) > 40) return { error: 'pose' };
  return { tilt };
}

// 중력 방향으로 잰 위쪽 가속도(m/s²). 중력과 가속도의 부호가 함께 뒤집히는 iOS에서도 위가 +다
export function upward({ acceleration: a, accelerationIncludingGravity: g }) {
  if (a?.x == null || g?.x == null) return null;
  const d = [g.x - a.x, g.y - a.y, g.z - a.z];
  return (a.x * d[0] + a.y * d[1] + a.z * d[2]) / Math.hypot(...d);
}

// 바닥에 멈춤 → 들어 올림 → 멈춤. 가속도를 두 번 더해 올라간 높이(cm)를 구한다. samples: [{ t: 초, up }]
// shortcut: 멈춘 두 순간의 속도를 0으로 맞춰 오차를 줄인 어림값, 실제 자와 비교해 오차를 구하면 문턱값 조정
export function liftHeight(samples) {
  const n = samples.length;
  if (n < 20) return { error: 'wait' };
  const mean = (list) => list.reduce((sum, s) => sum + s.up, 0) / list.length;
  const t0 = samples[0].t, end = samples[n - 1].t;
  const rest = mean(samples.filter((s) => s.t <= t0 + 0.5));
  const moving = samples.filter((s, i) => Math.abs(mean(samples.slice(Math.max(i - 2, 0), i + 3)) - rest) > 0.35);
  if (!moving.length || end - moving.at(-1).t < 0.8) return { error: 'wait' };
  const from = moving[0].t - 0.15, to = moving.at(-1).t + 0.15;
  const rest2 = mean(samples.filter((s) => s.t >= end - 0.5));
  const path = samples.filter((s) => s.t >= from && s.t <= to);
  let v = 0, h = 0;
  const speed = path.map((s, i) => {
    const up = (p) => p.up - rest - (rest2 - rest) * ((p.t - from) / (to - from));
    if (i) v += ((up(s) + up(path[i - 1])) / 2) * (s.t - path[i - 1].t);
    return v;
  });
  const T = path.at(-1).t - path[0].t;
  path.forEach((s, i) => {
    if (!i) return;
    const fixed = (j) => speed[j] - v * ((path[j].t - path[0].t) / T);
    h += ((fixed(i) + fixed(i - 1)) / 2) * (s.t - path[i - 1].t) * 100;
  });
  if (Math.abs(h) < 10 && Math.abs(v) < 0.2) return { error: 'wait' }; // 건드린 정도
  if (Math.abs(v) >= 0.2) return { error: 'rough' };
  if (h < 30 || h > 65) return { error: 'range', height: h };
  return { height: h };
}

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

// 받은 날부터 7일이 청약철회 기한이라, 5일째에 다시 재라고 알린다
export function reminderIcs(arrival, chairName, now = new Date()) {
  const [y, m, d] = arrival.split('-').map(Number);
  const day = new Date(y, m - 1, d + 5);
  const next = new Date(y, m - 1, d + 6);
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//baltteunda//KO', 'BEGIN:VEVENT',
    `UID:${ymd(day)}-${now.getTime()}@baltteunda`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(day)}`, `DTEND;VALUE=DATE:${ymd(next)}`,
    `SUMMARY:${chairName} 다시 재기`,
    'DESCRIPTION:새 의자에 앉아 허벅지에 폰을 올려 보세요. 반품할 거라면 기한이 이틀쯤 남았습니다.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:의자 다시 재기', 'TRIGGER:PT9H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
