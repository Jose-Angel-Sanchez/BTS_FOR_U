import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanTitle, detectMembers, isLikelyBts, isNoise, titleFromUrl } from '@/lib/btsFilter';
import { readImages } from '@/lib/btsScraper';
import { readImageBox } from '@/lib/imageHeader';
import { imageKey, imageSizes, isImageHost, pickSize, srcSet } from '@/lib/imageVariants';
import { columnsFor, columnWidth, layoutBoard, slotTop, visibleRange } from '@/lib/masonry';
import { seeded } from '@/lib/random';

const PIN = 'https://i.pinimg.com/originals/aa/bb/cc/aabbcc0011.png';
const GETTY = 'https://media.gettyimages.com/id/123/es/foto/jimin-of-bts.jpg?s=612x612&w=0&k=20&c=x=';

test('every size of a photo shares one key', () => {
  assert.equal(imageKey(PIN), imageKey('https://i.pinimg.com/236x/aa/bb/cc/aabbcc0011.jpg'));
  assert.equal(imageKey('https://images.squarespace-cdn.com/content/v1/a/b.jpg?format=300w'), imageKey('https://images.squarespace-cdn.com/content/v1/a/b.jpg'));
  assert.equal(
    imageKey('https://upload.wikimedia.org/wikipedia/commons/a/ab/BTS.jpg'),
    imageKey('https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/BTS.jpg/500px-BTS.jpg'),
  );
});

test('the smallest sufficient size is served', () => {
  assert.match(pickSize({ url: PIN }, 200), /\/236x\//);
  assert.match(pickSize({ url: PIN }, 420), /\/474x\//);
  assert.match(pickSize({ url: PIN }, 4000), /\/736x\//);
  assert.equal(pickSize({ url: GETTY }, 200), GETTY);
  assert.equal(srcSet({ url: PIN }).split(', ').length, 3);
});

test('a photo is never upscaled past its original width', () => {
  const url = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/BTS.jpg';
  assert.deepEqual(imageSizes({ url, width: 700 }).map(({ width }) => width), [330, 500]);
  assert.deepEqual(imageSizes({ url, width: 200 }), [{ url, width: 200 }]);
});

test('only exact image hosts are allowed', () => {
  assert.ok(isImageHost('i.pinimg.com'));
  assert.ok(!isImageHost('evil-i.pinimg.com'));
  assert.ok(!isImageHost('i.pinimg.com.evil.test'));
});

test('image headers give the real size', () => {
  const png = new Uint8Array(24);
  const view = new DataView(png.buffer);
  view.setUint32(0, 0x89504e47);
  view.setUint32(16, 640);
  view.setUint32(20, 960);
  assert.deepEqual(readImageBox(png), { width: 640, height: 960 });

  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc2, 0, 17, 8, 1, 0x2c, 0, 0xc8, 3, 0, 0, 0]);
  assert.deepEqual(readImageBox(jpeg), { width: 200, height: 300 });
  assert.equal(readImageBox(new TextEncoder().encode('<!doctype html><html></html>')), null);
});

test('photos are read from a page without avatars, data urls or repeats', () => {
  const html = `
    <img alt="Jimin of BTS &amp; friends" src="${GETTY.replaceAll('&', '&amp;')}">
    <img src="https://i.pinimg.com/75x75_RS/aa/bb/cc/aabbcc.jpg">
    <img src="data:image/png;base64,AAAA" data-src="/images/thumbnail/bts-concert.jpg">
    <script>{"url":"https:\\/\\/i.pinimg.com\\/originals\\/aa\\/bb\\/cc\\/aabbcc0011.png"}</script>
    <img src="https://example.com/ad.jpg"><img alt="again" src="${GETTY.replaceAll('&', '&amp;')}">`;
  const images = readImages(html, 'https://wallpapers.com/bts-pictures');
  assert.deepEqual(images.map(({ url }) => url), [GETTY, 'https://wallpapers.com/images/thumbnail/bts-concert.jpg', PIN]);
  assert.equal(images[0].alt, 'Jimin of BTS & friends');
});

test('words that merely contain another group are kept', () => {
  assert.ok(isLikelyBts('BTS live performance on stage'));
  assert.ok(!isLikelyBts('EXO at the BTS booth'));
  assert.ok(!isLikelyBts('Skyline at night'));
});

test('members are detected by whole name', () => {
  assert.deepEqual(detectMembers('Jin and Jimin of BTS'), ['jin', 'jimin']);
  assert.deepEqual(detectMembers('Taehyung of BTS'), ['v']);
  assert.deepEqual(detectMembers('SUGA, V, and RM of BTS'), ['rm', 'suga', 'v']);
  assert.deepEqual(detectMembers('BTS live vs the world'), []);
  assert.deepEqual(detectMembers('Perform at the gym'), []);
});

test('titles are readable', () => {
  assert.equal(titleFromUrl('https://wallpapers.com/images/high/bts-jungkook-concert-a1b2c3d4e5f6.jpg'), 'BTS Jung Kook concert');
  assert.equal(titleFromUrl('https://i.pinimg.com/736x/aa/bb/cc/aabbccddeeff00112233.jpg'), '');
  assert.equal(cleanTitle('j hope of bts <b>'), 'j-hope of BTS b'.replace(/^j/, 'J'));
  assert.equal(cleanTitle('Seven idols in suits. — BTS Picture'), 'Seven idols in suits.');
  assert.equal(cleanTitle('Pin'), '');
  assert.ok(isNoise('BTS Skytrain station') && isNoise('Fans of BTS wait') && !isNoise('BTS on stage'));
  assert.ok(isNoise('ilustraciones, imágenes clip art de versus - v bts') && isNoise('rooftop painter - v bts fotografías e imágenes de stock'));
  assert.equal(cleanTitle('Man in blue jacket — BTS V Wallpaper'), 'Man in blue jacket');
});

test('columns grow with the available width', () => {
  assert.deepEqual([320, 599, 600, 900, 1200, 2000].map(columnsFor), [2, 2, 3, 4, 5, 6]);
});

test('photos never overlap and columns stay even', () => {
  const random = seeded(3);
  const ratios = Array.from({ length: 400 }, () => 0.6 + random() * 1.6);
  for (const columns of [2, 3, 4, 5, 6]) {
    const { slots } = layoutBoard(ratios, columns);
    const bottoms = Array<number>(columns).fill(0);
    for (const slot of slots) {
      const top = slotTop(slot, 200, 10);
      assert.ok(top >= bottoms[slot.column] - 0.001);
      bottoms[slot.column] = top + slot.ratio * 200;
    }
    assert.ok(Math.max(...bottoms) - Math.min(...bottoms) < 200 * 2.4);
  }
});

test('adding photos leaves the previous ones in place', () => {
  const random = seeded(9);
  const ratios = Array.from({ length: 80 }, () => 0.6 + random());
  assert.deepEqual(layoutBoard(ratios, 3).slots.slice(0, 40), layoutBoard(ratios.slice(0, 40), 3).slots);
});

test('only the photos near the screen are kept', () => {
  const board = layoutBoard(Array<number>(1000).fill(1.4), 2);
  const column = columnWidth(396, 2, 8);
  const { first, last } = visibleRange(board, column, 8, 20000, 22500);
  assert.ok(first > 100 && last - first < 24);
  assert.deepEqual(visibleRange(layoutBoard([], 2), column, 8, 0, 900), { first: 0, last: -1 });
});
