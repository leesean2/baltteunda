// 의자 옆모습. y=0이 좌판 윗면이고 위로 갈수록 음수. 제품 사진을 따라 그린 것이 아니라 특징만 줄인 그림이다
const line = (d, w, c = '#14241e') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const flat = '<rect x="80" y="0" width="140" height="13" rx="6" fill="#14241e"/>';
const thick = (c) => `<rect x="78" y="0" width="142" height="21" rx="10" fill="${c}"/>`;
const arms = line('M160 12V-54M134 -56H186', 8);

export const shapes = {
  mesh: flat + line('M128 16Q66 20 70 -44', 7) + line('M84 -14C64 -44 80 -76 82 -100C84 -130 76 -152 72 -170', 8) + arms,
  aeron: line('M84 5C120 14 170 -2 200 4Q216 8 218 18', 10, '#46534d') + line('M130 18C62 24 50 -40 76 -66', 7)
    + line('M88 -4C70 -36 94 -62 84 -104C78 -134 68 -150 60 -164', 10, '#46534d') + arms,
  low: flat + line('M128 16H86Q66 14 72 -56', 7) + line('M78 -52C72 -80 74 -104 80 -128', 15),
  gaming: thick('#14241e') + line('M80 2C68 -60 74 -140 66 -214', 19) + line('M84 -196V-218', 15, '#c9300c') + line('M88 -26V-52', 15, '#c9300c') + arms,
  leather: thick('#3a2b22') + line('M128 24H84Q64 20 72 -30', 7) + line('M78 -20C68 -56 72 -96 78 -126', 23, '#3a2b22'),
  tall: flat + line('M84 0C64 -50 82 -106 72 -164L76 -196', 8) + line('M80 -194V-222', 13) + arms,
  shell: thick('#5d6b64') + line('M82 2C58 -34 66 -82 80 -108', 27, '#5d6b64') + arms,
};
