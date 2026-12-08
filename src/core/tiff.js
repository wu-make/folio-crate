import { zlibSync } from 'fflate';

// Classic little-endian TIFF, chunky 8-bit RGB. Each strip is an independent
// zlib stream (Adobe Deflate, tag value 8). Resolving all offsets before
// assembling the Blob avoids allocating a second full-size RGB image.
export function encodeRgbTiff(width, height, dpi, readRgba) {
  if (
    ![width, height, dpi].every((n) => Number.isSafeInteger(n) && n > 0) ||
    width * height > 24_000_000 ||
    dpi > 1200
  ) {
    throw Error('Invalid TIFF dimensions or print density');
  }
  const rowsPerStrip = Math.min(height, Math.max(1, Math.floor((256 * 1024) / (3 * width))));
  const strips = [];
  for (let y = 0; y < height; y += rowsPerStrip) {
    const rows = Math.min(rowsPerStrip, height - y);
    const pixels = readRgba(y, rows);
    if (pixels.length !== 4 * width * rows) throw Error('Incomplete image strip');
    const rgb = new Uint8Array(width * rows * 3);
    for (let a = 0, b = 0; b < rgb.length; a += 4, b += 3) {
      rgb[b] = pixels[a];
      rgb[b + 1] = pixels[a + 1];
      rgb[b + 2] = pixels[a + 2];
    }
    strips.push(zlibSync(rgb, { level: 6 }));
  }

  const SHORT = 3,
    LONG = 4,
    RATIONAL = 5;
  const stripOffsets = Array(strips.length).fill(0);
  const tags = [
    [256, LONG, [width]],
    [257, LONG, [height]],
    [258, SHORT, [8, 8, 8]],
    [259, SHORT, [8]],
    [262, SHORT, [2]],
    [273, LONG, stripOffsets],
    [277, SHORT, [3]],
    [278, LONG, [rowsPerStrip]],
    [279, LONG, strips.map((s) => s.length)],
    [282, RATIONAL, [dpi, 1]],
    [283, RATIONAL, [dpi, 1]],
    [284, SHORT, [1]],
    [296, SHORT, [2]],
  ];
  const byteSize = (type, values) => (type === SHORT ? 2 : 4) * values.length;
  const ifdEnd = 8 + 2 + tags.length * 12 + 4;
  const headerBytes =
    ifdEnd +
    tags.reduce((sum, [, type, values]) => {
      const length = byteSize(type, values);
      return sum + (length > 4 ? length : 0);
    }, 0);
  let position = headerBytes;
  for (let i = 0; i < strips.length; i++) {
    stripOffsets[i] = position;
    position += strips[i].length + (strips[i].length % 2);
  }

  const header = new Uint8Array(headerBytes);
  const view = new DataView(header.buffer);
  const u16 = (at, n) => view.setUint16(at, n, true);
  const u32 = (at, n) => view.setUint32(at, n, true);
  header.set([73, 73]);
  u16(2, 42);
  u32(4, 8);
  u16(8, tags.length);
  let extra = ifdEnd;
  tags.forEach(([id, type, values], index) => {
    const at = 10 + index * 12,
      length = byteSize(type, values);
    u16(at, id);
    u16(at + 2, type);
    u32(at + 4, type === RATIONAL ? values.length / 2 : values.length);
    let dest = at + 8;
    if (length > 4) {
      u32(dest, extra);
      dest = extra;
      extra += length;
    }
    for (const v of values) {
      if (type === SHORT) {
        u16(dest, v);
        dest += 2;
      } else {
        u32(dest, v);
        dest += 4;
      }
    }
  });
  const parts = [header];
  for (const strip of strips) {
    parts.push(strip);
    if (strip.length % 2) parts.push(new Uint8Array(1));
  }
  return new Blob(parts, { type: 'image/tiff' });
}
