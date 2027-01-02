# OntaLab 프랑스어 스터디 / French Study

온타리오 Core French 과정으로 공부하는 7~12학년용 웹 앱입니다. 화면은 한국어와 영어를 지원합니다.

**열기: https://eggdadgwun.github.io/french-study/**

## 과정

| 학년 | 과목 | 문화 주제 |
| --- | --- | --- |
| 7 | Grade 7 Core French | 캐나다 밖 아메리카의 프랑스어권 |
| 8 | Grade 8 Core French | 유럽의 프랑스어권 |
| 9 | FSF1D | 아프리카와 아시아의 프랑스어권 |
| 10 | FSF2D | 전 세계 프랑스어권 |
| 11 | FSF3U | 전 세계 프랑스어권 |
| 12 | FSF4U | 전 세계 프랑스어권 |

OCDSB 학교는 온타리오주 교육과정을 따릅니다. 이 앱은 아래 문서의 듣기, 말하기, 읽기, 쓰기 영역과 문법 항목을 바탕으로 만들었습니다.

- [French as a Second Language, Grades 4-8 (2013)](https://www.edu.gov.on.ca/eng/curriculum/elementary/fsl18-2013curr.pdf)
- [French as a Second Language, Grades 9-12 (2014)](https://www.edu.gov.on.ca/eng/curriculum/secondary/fsl912curr2014.pdf)

French Immersion(FIF), Extended French(FEF), Open 과목(FSF1O 등)은 들어 있지 않습니다.

## 알아 둘 점

- 지문, 문제, 모범 글은 모두 이 앱을 위해 새로 쓴 것입니다. 교육청이나 교육부의 공식 자료가 아닙니다.
- 시험 형식은 이 앱이 정한 연습 형식입니다. 언어 문제는 회차마다 다르고, 듣기와 읽기 지문은 단원 지문을 돌아가며 씁니다.
- 듣기는 브라우저의 프랑스어 음성을 씁니다. Microsoft Edge의 음성이 가장 자연스럽습니다.
- ‘AI에게 채점 받기’는 채점할 글을 복사하고 Gemini를 열기만 합니다. 앱이 글을 어디로 보내지 않으며, 붙여넣기는 학생이 직접 합니다. AI 점수는 틀릴 수 있어 참고용입니다.
- 쓰기·말하기 채점 기준은 [OCDSB 평가 절차 PR.584.CUR](https://southcarletonhs.ocdsb.ca/download/461988)의 수준·퍼센트 표와 위 교육과정 문서의 성취 기준표를 따릅니다. 세부 기준의 말은 학생용으로 쉽게 줄였고, R을 40%로 계산하는 것은 이 앱이 정했습니다.
- 쓰기를 제출하면 앱이 `js/grade.js`의 규칙으로 1차 채점을 합니다. 낱말과 문장 꼴을 세는 방식이라 틀릴 수 있고, 글의 뜻, 사실, 생각의 깊이는 판단하지 못합니다. 말하기는 채점하지 못합니다.
- 기록은 지금 쓰는 브라우저에만 저장됩니다.

## 앱처럼 설치하기

- **Android, 컴퓨터(Chrome, Edge)**: 홈 화면 맨 아래의 ‘앱으로 설치하기’를 누르세요. 버튼이 없으면 브라우저 메뉴에서 설치하세요.
- **iPhone, iPad**: Safari에서 공유 → ‘홈 화면에 추가’를 누르세요. 설치한 앱의 기록은 Safari와 따로 저장됩니다.

한 번 연 뒤에는 인터넷 없이도 열립니다. 프랑스어 소리는 기기에 프랑스어 음성이 있어야 오프라인에서 나옵니다.

## 개발

빌드 과정이 없는 정적 웹 앱입니다. 콘텐츠 형식은 `js/core.js` 맨 위에 적혀 있습니다.

    node tests/test.mjs

GitHub에 올릴 때마다 Actions가 같은 검사를 합니다. 새 버전을 낼 때는 `js/version.js`, `index.html`의 `?v=`, `CHANGELOG.md`를 함께 올리세요.

## 배우는 순서

1. **왕초보 첫걸음** (18개): 프랑스어를 처음 만나는 아이용. 한글 발음 표기, 그림, 소리로 배웁니다.
2. **학년별 단원**: ‘배우기’의 그림 레슨 3개와 단어 놀이 2개를 먼저 하고, 읽기·듣기·문제로 넘어갑니다.
3. **마인드맵 요약**: 단원의 개념과 예문을 한 장으로 복습합니다. 핵심 줄은 `js/content/map.js`에 있습니다.

한글 발음은 비슷한 소리를 적은 힌트입니다. 꼭 소리를 함께 들으세요.
