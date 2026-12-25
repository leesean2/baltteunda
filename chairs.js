// 좌판 높이 cm. 2026-12-25에 각 주소의 본문에서 확인
const ikea = (name, min, max, shape, path) => ({
  name: `이케아 ${name}`, min, max, shape, by: '이케아 표기', url: `https://www.ikea.com/kr/ko/p/${path}/`,
});
const aeron = 'https://www.hermanmiller.com/en_gb/products/seating/office-chairs/aeron-chairs/specs/';

export const chairs = [
  // 앞의 셋은 GenRank.com "허리에 좋은 사무용 의자 추천해 줘" 2026-12-20 주 상위에 나온 제품
  { name: '시디즈 T50', min: 46, max: 54.6, shape: 'mesh', by: 'ChairsFX 리뷰, 제조사 확인 전', url: 'https://chairsfx.com/office-chair-reviews/sidiz-t50-ergonomic/' },
  { name: '허먼밀러 에어론 A', min: 36.6, max: 49, shape: 'aeron', by: '허먼밀러 표기', url: aeron },
  { name: '허먼밀러 에어론 B', min: 37.6, max: 57.9, shape: 'aeron', by: '허먼밀러 표기', url: aeron },
  ikea('FLINTAN', 45, 58, 'low', 'flintan-office-chair-black-30489032'),
  ikea('HUVUDSPELARE', 43, 53, 'gaming', 'huvudspelare-gaming-chair-black-50522667'),
  ikea('ALEFJÄLL', 45, 56, 'leather', 'alefjaell-office-chair-glose-black-50367459'),
  ikea('JÄRVFJÄLLET', 45, 56, 'tall', 'jaervfjaellet-office-chair-with-armrests-glose-black-80494540'),
  ikea('HATTEFJÄLL', 46, 56, 'shell', 'hattefjaell-office-chair-with-armrests-gunnared-dark-grey-black-90538973'),
];
