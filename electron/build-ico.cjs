const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Build a proper multi-size, PNG-compressed .ico that preserves the brand
// gradient + alpha (System.Drawing's Icon.FromHandle saves a degraded version).
(async () => {
  const srcPng = path.join(__dirname, 'build', 'icon.png'); // 512x512 whale
  const sizes = [256, 128, 64, 48, 32, 16];
  const images = [];
  for (const s of sizes) {
    const data = await sharp(srcPng).resize(s, s).png().toBuffer();
    images.push({ size: s, data });
  }

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);      // reserved
  header.writeUInt16LE(1, 2);      // type: icon
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  const blobs = [];
  let offset = 6 + 16 * images.length;
  for (const img of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 0); // width (0 = 256)
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 1); // height
    e.writeUInt8(0, 2);             // color count
    e.writeUInt8(0, 3);             // reserved
    e.writeUInt16LE(1, 4);          // planes
    e.writeUInt16LE(32, 6);         // bit count
    e.writeUInt32LE(img.data.length, 8); // bytes in resource
    e.writeUInt32LE(offset, 12);    // image offset
    entries.push(e);
    blobs.push(img.data);
    offset += img.data.length;
  }

  const ico = Buffer.concat([header, ...entries, ...blobs]);
  fs.writeFileSync(path.join(__dirname, 'build', 'icon.ico'), ico);
  console.log('ico written:', ico.length, 'bytes,', images.length, 'sizes');
})().catch(e => { console.error(e); process.exit(1); });
