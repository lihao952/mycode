const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const electronDir = __dirname;
const fav = path.join(electronDir, 'build', 'favicon.svg');
const svg = fs.readFileSync(fav, 'utf8');

// Extract the logo path so we can color it (the source ships fill=none + a
// dark-only white style, which would render invisible in light mode).
const m = svg.match(/<path[^>]*\sd="([^"]+)"[^>]*>/);
const d = m ? m[1] : null;
if (!d) { console.error('no path found in favicon.svg'); process.exit(1); }

const colored = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 50 50"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4d6bfe"/><stop offset="1" stop-color="#7a5bff"/></linearGradient></defs><path d="${d}" fill="url(#g)"/></svg>`;

const workingSvg = path.join(electronDir, 'build', 'favicon-icon.svg');
fs.writeFileSync(workingSvg, colored);

const outPng = path.join(electronDir, '..', 'assets', 'icon.png'); // dsh-desktop/assets/icon.png
const outBuildPng = path.join(electronDir, 'build', 'icon.png');

(async () => {
  await sharp(workingSvg).resize(512, 512).png().toFile(outPng);
  await sharp(workingSvg).resize(512, 512).png().toFile(outBuildPng);
  console.log('PNG written:', fs.statSync(outPng).size, '&', fs.statSync(outBuildPng).size);
})().catch(e => { console.error(e); process.exit(1); });
