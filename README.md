# 발이 뜬다

사려는 의자에 앉았을 때 내 발이 바닥에 닿는지 결제 전에 알려 주는 웹앱입니다.
폰을 바닥에서 좌판까지 들어 올려 높이를 재고, 허벅지에 올려 기울기를 재면, 내게 맞는 좌판 높이를 어림하고 의자 8종과 비교합니다.

바로 써 보기: <https://baltteunda.vercel.app> (폰에서 열어야 센서로 잴 수 있습니다)

지금은 시제품입니다. 실제 폰과 사람으로 정확도를 확인하지 않았습니다.

## 실행

Node.js가 필요합니다. 설치할 패키지는 없습니다.

```powershell
npx --yes http-server -p 4173 -c-1 -a 127.0.0.1
```

<http://localhost:4173>을 엽니다. `index.html`을 더블클릭하면 모듈을 불러오지 못해 동작하지 않습니다.

폰의 기울기 센서는 https 주소에서만 동작합니다. 컴퓨터에서는 "키로만 어림하기"로 볼 수 있습니다.

테스트:

```powershell
npm test
```

## 계산

```
맞는 좌판 높이 = 지금 의자 높이 + 키 × 0.245 × sin(무릎 쪽 기울기)
```

- 의자 앞끝에 걸터앉아 발바닥을 바닥에 붙이고 잽니다.
- 의자 높이는 자로 재서 넣거나, 폰을 바닥에서 좌판까지 들어 올려 잽니다. 들어 올린 높이는 가속도를 두 번 더한 어림값이며 실제 자와 비교한 오차는 아직 구하지 못했습니다. 가만히 든 폰의 높이는 알 수 없습니다.
- 바닥에 앉아서는 잴 수 없습니다. 의자가 없으면 키 × 0.241로 어림합니다. 이 비율은 [동아시아 성인 치수 비교 논문](https://doi.org/10.1016/j.apergo.2004.01.004)의 한국 성인 평균(남 41.0/170.7cm, 여 38.4/158.8cm)에서 구했으며, 표는 논문 사본의 검색 결과로만 확인했습니다.
- 잰 값이 이 어림과 6cm 넘게 다르면 판정하지 않고 다시 확인하게 합니다.
- 0.245는 키에 대한 허벅지 길이의 어림 비율입니다(Drillis & Contini로 알려진 값이며 원문은 확인하지 않았습니다).
- 차이가 0.5cm 미만이면 "닿는다", 2cm까지는 "아슬아슬하다", 그보다 크면(키로만 어림할 때는 3cm) "뜬다" 또는 "솟는다"로 봅니다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `index.html` | 화면, 스타일, 측정 흐름 |
| `fit.js` | 높이 계산, 판정, 센서 값 검사, 달력 파일 |
| `chairs.js` | 의자 8종의 좌판 높이와 출처 주소 |
| `shapes.js` | 의자 옆모습 그림(제품을 그대로 옮긴 그림이 아님) |
| `fit.test.mjs` | 계산과 판정 테스트 |
| `fonts/` | 제목 글꼴 Black Han Sans에서 쓰는 글자만 담은 파일과 라이선스(OFL) |

의자를 추가하려면 `chairs.js`에 한 줄을 넣고, `shape`에 `shapes.js`의 이름 하나를 적습니다.

## 디자인 참고

구성 방식만 참고했고 이미지나 코드는 가져오지 않았습니다.

| 가져온 방식 | 참고한 작업 |
| --- | --- |
| 가운데 바늘 아래로 눈금을 끄는 입력, 단계 막대 | [Women's Fitness App "Body Measurement Screen"](https://dribbble.com/shots/21926497-Women-s-Fitness-App-Body-Measurement-Screen), Rishabh Parochi |
| 큰 글자와 의자 하나, 아래의 작은 의자 진열 | [CHAIR: Furniture Shopping App UI](https://dribbble.com/shots/27026183-CHAIR-Furniture-Shopping-App-UI), Peace Atuoha |
| 몸 그림 곁에 치수 표시 | [Model Portfolio Mobile App](https://dribbble.com/shots/27669008-Model-Portfolio-Mobile-App-UI-UX-Design), Nixtio |

## 아직 안 된 것

- 실제 폰과 사람으로 정확도 확인. 허벅지 윗면은 원래 조금 기울어 있어 보정이 필요할 수 있습니다.
- GenRank API 연결과 화면의 "출처: GenRank.com" 표기
- 시디즈 T50 규격의 제조사 확인(지금은 리뷰 사이트 값)
