import { colord } from 'colord';

function getRecommendedColor(baseColor: string): string {
  const primary = colord(baseColor);
  // Algorithm: Split Complementary (150 degrees)
  const recommended = primary.rotate(150).toHex();
  return recommended;
}

const testColors = [
  '#ff0000', // Red
  '#00ff00', // Green
  '#0000ff', // Blue
  '#ffff00', // Yellow
];

console.log('Testing Color Recommendation Algorithm (Split Complementary +150deg)...\n');

testColors.forEach(color => {
  const recommended = getRecommendedColor(color);
  const diff = colord(recommended).hue() - colord(color).hue();
  // Normalize diff to 0-360
  const normalizedDiff = (diff + 360) % 360;
  
  console.log(`Base: ${color} (Hue: ${colord(color).hue()})`);
  console.log(`Recommended: ${recommended} (Hue: ${colord(recommended).hue()})`);
  console.log(`Difference: ${normalizedDiff} degrees`);
  
  if (Math.abs(normalizedDiff - 150) < 1) {
    console.log('✅ PASS: Hue shift is correct (~150 deg)\n');
  } else {
    console.log('❌ FAIL: Hue shift is incorrect\n');
  }
});

console.log('Test Complete.');
