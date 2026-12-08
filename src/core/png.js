// PNG pHYs stores pixels per metre. Replace a browser's default 96-DPI
// metadata so layout applications can recover the intended print width.
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let b = 0; b < 8; b++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function withDensity(bytes, dpi) {
  const chunk = new Uint8Array(21),
    view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([112, 72, 89, 115], 4);
  const ppm = Math.round(dpi / 0.0254);
  view.setUint32(8, ppm);
  view.setUint32(12, ppm);
  chunk[16] = 1;
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const parts = [bytes.subarray(0, 8)];
  const image = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let p = 8; p < bytes.length;) {
    const len = image.getUint32(p) + 12;
    const type = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    if (type !== 'pHYs') parts.push(bytes.subarray(p, p + len));
    if (type === 'IHDR') parts.push(chunk);
    p += len;
  }
  return new Blob(parts, { type: 'image/png' });
}
