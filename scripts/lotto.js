const fs = require('node:fs');

function drawNumbers() {
  const pool = Array.from({ length: 45 }, (_, index) => index + 1);

  // Fisher-Yates shuffle: 중복 없이 6개 번호 추첨
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, 6).sort((a, b) => a - b);
}

const numbers = drawNumbers();
const bonusPool = Array.from({ length: 45 }, (_, index) => index + 1)
  .filter((number) => !numbers.includes(number));
const bonus = bonusPool[Math.floor(Math.random() * bonusPool.length)];

const output = [
  `numbers=${numbers.map((number) => String(number).padStart(2, '0')).join(', ')}`,
  `bonus=${String(bonus).padStart(2, '0')}`,
].join('\n');

fs.appendFileSync(process.env.GITHUB_OUTPUT, `${output}\n`);
console.log(`추첨 결과: ${output.replaceAll('\n', ' / ')}`);
