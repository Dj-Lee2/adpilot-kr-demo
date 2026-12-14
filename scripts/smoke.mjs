import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const distIndex = join(root, 'dist', 'index.html');
if (!existsSync(distIndex)) {
  throw new Error('dist/index.html does not exist. Run npm run build first.');
}
const html = readFileSync(distIndex, 'utf8');
if (!html.includes('/assets/')) {
  throw new Error('built index does not reference Vite assets');
}
const source = readFileSync(join(root, 'src', 'main.tsx'), 'utf8');
for (const marker of [
  'AdPilot KR',
  '광고 의사결정 지원 시스템',
  'generateDecisions',
  'CSV 업로드',
  '예산 증액',
  '예산 감액',
  '승인 기록',
  '실제 API 연결 전까지는 예산·입찰을 자동 변경하지 않고',
]) {
  if (!source.includes(marker)) throw new Error(`missing source marker: ${marker}`);
}
if (source.includes('연동 예정 API') || source.includes('서비스 검증용 데모 데이터입니다')) {
  throw new Error('old static-demo connector copy is still present');
}
console.log('AdPilot KR decision-system smoke checks passed');
