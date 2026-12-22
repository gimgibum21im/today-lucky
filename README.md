# today-lucky

GitHub Actions를 수동 실행(`workflow_dispatch`)하면 Gemini API로 **오늘의 운세**를 생성하고, Node.js로 **로또 번호 6개와 보너스 번호 1개**를 추첨한 뒤 결과를 GitHub Issue로 등록합니다.

## 1. GitHub 저장소 설정

저장소의 **Settings → Secrets and variables → Actions**에서 다음 항목을 직접 등록하세요.

### Repository secrets

| 이름 | 값 |
| --- | --- |
| `GEMINI_API_KEY` | Google AI Studio에서 발급한 Gemini API 키 |

### Repository variables

| 이름 | 값 | 예시 |
| --- | --- | --- |
| `GEMINI_MODEL` | 사용할 Gemini 모델 ID | `gemini-2.5-flash` |
| `GEMINI_PROMPT` | 오늘의 운세 생성 요청 프롬프트 | `오늘의 종합 운세와 금전운, 애정운, 건강운 및 조언을 작성해 줘.` |

모델 ID와 프롬프트는 저장소 변수에 입력하며, API 키는 반드시 Secret에 입력하세요. 값에 따옴표를 추가할 필요는 없습니다.

## 2. 실행 방법

1. GitHub 저장소의 **Actions** 탭으로 이동합니다.
2. **오늘의 운세와 로또 번호** workflow를 선택합니다.
3. **Run workflow**를 누릅니다.
4. 실행이 완료되면 저장소의 **Issues** 탭에서 결과를 확인합니다.

## 3. 동작 순서

1. `workflow_dispatch` 이벤트로 workflow를 수동 실행합니다.
2. `scripts/lotto.js`가 1~45 중 중복되지 않는 번호 6개를 Fisher-Yates 셔플 방식으로 추첨하고, 별도의 보너스 번호를 뽑습니다.
3. `scripts/generate-fortune.js`가 `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_PROMPT`를 사용해 Gemini API를 호출합니다.
4. Gemini가 반환한 JSON의 제목과 본문, 로또 추첨 결과를 하나의 GitHub Issue로 등록합니다.

## 4. 권한 및 보안

- Workflow에는 이슈 생성에 필요한 `issues: write` 권한만 부여합니다.
- Gemini API 키는 로그에 출력하지 않으며 GitHub Actions Secret으로만 전달합니다.
- 운세는 재미와 참고를 위한 콘텐츠이며, 로또 추첨 결과는 당첨을 보장하지 않습니다.
