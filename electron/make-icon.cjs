const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Re-render the DeepSeek whale mark in the 墨底+朱砂 style used by the skin.
const dir = __dirname;
const svg = fs.readFileSync(path.join(dir, 'build', 'favicon.svg'), 'utf8');
const m = svg.match(/<path[^>]*\sd="([^"]+)"[^>]*>/);
const d = m ? m[1] : null;
if (!d) { console.error('no whale path found'); process.exit(1); }

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 50 50">
  <defs>
    <radialGradient id="bg" cx="0.38" cy="0.26" r="1.3">
      <stop offset="0" stop-color="#26190f"/>
      <stop offset="0.55" stop-color="#120d09"/>
      <stop offset="1" stop-color="#0c0a08"/>
    </radialGradient>
    <linearGradient id="ink" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d3704c"/>
      <stop offset="0.5" stop-color="#b3442c"/>
      <stop offset="1" stop-color="#7e2818"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d9a866"/>
      <stop offset="1" stop-color="#9c6b2f"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="50" height="50" rx="10.5" fill="url(#bg)"/>
  <rect x="1.5" y="1.5" width="47" height="47" rx="9.4" fill="none" stroke="rgba(201,138,80,0.45)" stroke-width="0.5"/>
  <path d="${d}" fill="url(#ink)" transform="translate(1.5 1.5) scale(0.94)"/>
</svg>`;

(async () => {
  const outApp = path.join(dir, '..', 'assets', 'icon.png');
  const outBuild = path.join(dir, 'build', 'icon.png');
  await sharp(Buffer.from(iconSvg)).png().toFile(outApp);
  await sharp(Buffer.from(iconSvg)).png().toFile(outBuild);
  console.log('icon rendered:', fs.statSync(outApp).size, 'bytes');
})().catch(e => { console.error(e); process.exit(1); });
