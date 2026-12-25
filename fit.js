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
