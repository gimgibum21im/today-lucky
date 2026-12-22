const fs = require('node:fs');

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;
const userPrompt = process.env.GEMINI_PROMPT;

if (!apiKey) throw new Error('GEMINI_API_KEY secret이 설정되지 않았습니다.');
if (!model) throw new Error('GEMINI_MODEL variable이 설정되지 않았습니다.');
if (!userPrompt) throw new Error('GEMINI_PROMPT variable이 설정되지 않았습니다.');

async function main() {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text: [
            '당신은 한국어로 오늘의 운세를 작성하는 콘텐츠 작가입니다.',
            '사용자의 프롬프트를 바탕으로 읽기 좋은 운세를 작성하세요.',
            '반드시 JSON 객체만 반환하세요. 마크다운 코드 펜스는 쓰지 마세요.',
            'JSON 형식: {"title":"짧은 제목","body":"마크다운을 포함할 수 있는 운세 본문"}',
            'title은 40자 이내, body는 적절한 소제목과 조언을 포함하세요.',
            '운세는 재미와 참고를 위한 콘텐츠이며 확정적인 예언처럼 표현하지 마세요.',
          ].join(' '),
        }],
      },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            body: { type: 'STRING' },
          },
          required: ['title', 'body'],
        },
        temperature: 0.9,
      },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || response.statusText;
    throw new Error(`Gemini API 오류 (${response.status}): ${message}`);
  }

  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!text) throw new Error('Gemini 응답에 운세 텍스트가 없습니다.');

  const parsed = JSON.parse(text);
  if (typeof parsed.title !== 'string' || !parsed.title.trim()
      || typeof parsed.body !== 'string' || !parsed.body.trim()) {
    throw new Error('Gemini 응답에 title 또는 body가 올바르게 포함되지 않았습니다.');
  }

  const fortune = {
    title: parsed.title.trim(),
    body: parsed.body.trim(),
  };

  // GITHUB_OUTPUT은 멀티라인 JSON을 안전하게 전달하기 위해 delimiter 형식을 사용합니다.
  const delimiter = `fortune_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `fortune_json<<${delimiter}\n${JSON.stringify(fortune)}\n${delimiter}\n`,
  );
  console.log('Gemini 오늘의 운세 생성 완료');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
