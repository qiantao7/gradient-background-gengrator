import { wcagContrast } from 'culori';
import { normalizeHexColor, recommendGradientPair, recommendSecondColor } from '../src/lib/colorRecommendation';

function expect(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function run() {
  const samples = ['#FF0000', '#00FF00', '#0000FF', '#7A4CFF', '#FDBA2D'];

  for (const base of samples) {
    const [primary, secondary] = recommendGradientPair(base);
    expect(/^#[0-9A-F]{6}$/.test(primary), `primary 不是合法 hex: ${primary}`);
    expect(/^#[0-9A-F]{6}$/.test(secondary), `secondary 不是合法 hex: ${secondary}`);
    expect(primary === normalizeHexColor(base), `primary 未正确归一化: ${primary}`);
    expect(primary !== secondary, `推荐色不应与主色相同: ${primary}`);
    expect(wcagContrast(primary, secondary) > 1.1, `对比度过低: ${primary} ${secondary}`);
    expect(recommendSecondColor(base) === secondary, `推荐函数不一致: ${base}`);
  }

  const normalized = normalizeHexColor('ff00aa');
  expect(normalized === '#FF00AA', `归一化失败: ${normalized}`);

  console.log('color recommendation tests passed');
}

run();
