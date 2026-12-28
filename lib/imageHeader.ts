export interface ImageBox {
  width: number;
  height: number;
}

const START_OF_FRAME = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function readPng(view: DataView): ImageBox | null {
  return view.byteLength >= 24 ? { width: view.getUint32(16), height: view.getUint32(20) } : null;
}

function readWebp(view: DataView): ImageBox | null {
  if (view.byteLength < 30) return null;
  const chunk = view.getUint32(12);
  if (chunk === 0x56503820) return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
  if (chunk === 0x5650384c) {
    const bits = view.getUint32(21, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 0x56503858) {
    const at = (offset: number) => view.getUint16(offset, true) + (view.getUint8(offset + 2) << 16) + 1;
    return { width: at(24), height: at(27) };
  }
  return null;
}

function readJpeg(view: DataView): ImageBox | null {
  let offset = 2;
  while (offset + 9 < view.byteLength) {
    if (view.getUint8(offset) !== 0xff) return null;
    const marker = view.getUint8(offset + 1);
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (START_OF_FRAME.has(marker)) return { width: view.getUint16(offset + 7), height: view.getUint16(offset + 5) };
    offset += 2 + view.getUint16(offset + 2);
  }
  return null;
}

export function readImageBox(bytes: Uint8Array): ImageBox | null {
  if (bytes.byteLength < 16) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0) === 0x89504e47) return readPng(view);
  if (view.getUint32(0) === 0x52494646 && view.getUint32(8) === 0x57454250) return readWebp(view);
  if (view.getUint16(0) === 0xffd8) return readJpeg(view);
  return null;
}

const MAX_HEADER_BYTES = 96 * 1024;

export async function probeImage(url: string, timeoutMs = 3000): Promise<ImageBox | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal, headers: { Accept: 'image/*' } });
    if (!response.ok || !response.body) return null;
    const reader = response.body.getReader();
    let bytes = new Uint8Array(0);
    while (bytes.byteLength < MAX_HEADER_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      const joined = new Uint8Array(bytes.byteLength + value.byteLength);
      joined.set(bytes);
      joined.set(value, bytes.byteLength);
      bytes = joined;
      const box = readImageBox(bytes);
      if (box) return box;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}
