/* Jonah's generated sheet is stored intact. The browser reads its four cells
   once, aligns paws/head for the game, and keeps small decoded display frames. */
(() => {
  'use strict';
  const transparent = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const frames = new Map(), urls = new Map();
  let loading = null;
  const handles = path => /^dogs\/jonah\/(approach|half|sit|kiss)$/.test(path);
  function imageFrom(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Jonah’s picture could not load.'));
      image.src = url;
    });
  }
  function canvas(width = 512, height = width) {
    const result = document.createElement('canvas');
    result.width = width; result.height = height;
    return result;
  }
  function measureCell(sheet, index) {
    const left = Math.round((index % 2) * sheet.width / 2);
    const top = Math.round(Math.floor(index / 2) * sheet.height / 2);
    const right = Math.round((index % 2 + 1) * sheet.width / 2);
    const bottom = Math.round((Math.floor(index / 2) + 1) * sheet.height / 2);
    const crop = canvas(right - left, bottom - top), ctx = crop.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(sheet, left, top, crop.width, crop.height, 0, 0, crop.width, crop.height);
    const pixels = ctx.getImageData(0, 0, crop.width, crop.height).data;
    let x0 = crop.width, y0 = crop.height, x1 = -1, y1 = -1;
    for (let y = 0; y < crop.height; y++) for (let x = 0; x < crop.width; x++) {
      if (pixels[(y * crop.width + x) * 4 + 3] <= 32) continue;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    if (x1 < 0) throw new Error('Missing Jonah pose.');
    const bounds = { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
    const centers = [];
    for (let y = Math.ceil(y0 + bounds.height * .12); y < y0 + bounds.height * .32; y++) {
      let a = crop.width, b = -1;
      for (let x = x0; x <= x1; x++) if (pixels[(y * crop.width + x) * 4 + 3] > 128) { a = Math.min(a, x); b = Math.max(b, x); }
      if (b >= 0) centers.push((a + b) / 2);
    }
    centers.sort((a, b) => a - b);
    return { crop, bounds, headX: centers[Math.floor(centers.length / 2)] ?? (x0 + x1) / 2 };
  }
  async function remember(path, display) {
    const blob = await new Promise(resolve => display.toBlob(resolve, 'image/png'));
    const url = blob ? URL.createObjectURL(blob) : display.toDataURL('image/png');
    const image = await imageFrom(url);
    frames.set(path, image); urls.set(path, url);
  }
  async function load() {
    const sheet = await imageFrom(window.DOG_ASSETS?.['dogs/jonah/atlas'] || 'assets/dogs/jonah/atlas.webp');
    const poses = { approach: measureCell(sheet, 0), sit: measureCell(sheet, 1), half: measureCell(sheet, 2) };
    const kiss = measureCell(sheet, 3);
    const anchor = 245.76, feet = 490;
    let scale = 466 / Math.max(...Object.values(poses).map(pose => pose.bounds.height));
    for (const pose of Object.values(poses)) {
      scale = Math.min(scale, (anchor - 16) / Math.max(1, pose.headX - pose.bounds.x), (496 - anchor) / Math.max(1, pose.bounds.x + pose.bounds.width - pose.headX));
    }
    const layout = { heightCorrection: Math.min(1.8, 466 / (poses.approach.bounds.height * scale)) };
    const tasks = [];
    for (const [name, pose] of Object.entries(poses)) {
      const display = canvas(), b = pose.bounds;
      const x = anchor + (b.x - pose.headX) * scale, y = feet - b.height * scale;
      display.getContext('2d').drawImage(pose.crop, b.x, b.y, b.width, b.height, x, y, b.width * scale, b.height * scale);
      layout[name] = { draw: { x: 0, y: 0, width: 512, height: 512 }, normalizedHeadBand: [y + b.height * scale * .14, y + b.height * scale * .39] };
      tasks.push(remember('dogs/jonah/' + name, display));
    }
    const closeup = canvas(), b = kiss.bounds, closeScale = Math.min(496 / b.width, 496 / b.height);
    closeup.getContext('2d').drawImage(kiss.crop, b.x, b.y, b.width, b.height, (512 - b.width * closeScale) / 2, 504 - b.height * closeScale, b.width * closeScale, b.height * closeScale);
    tasks.push(remember('dogs/jonah/kiss', closeup));
    window.DOG_LAYOUTS.jonah = layout;
    await Promise.all(tasks);
  }
  function get(path) {
    if (!handles(path)) return Promise.reject(new Error('Unknown photo frame.'));
    if (!loading) loading = load().catch(error => { loading = null; throw error; });
    return loading.then(() => frames.get(path));
  }
  async function set(element, path) {
    if (!element || element.dataset.asset === path) return;
    element.dataset.asset = path;
    try {
      await get(path);
      if (element.dataset.asset === path) { element.src = urls.get(path); element.dataset.loaded = 'true'; }
    } catch {
      if (element.dataset.asset === path) { delete element.dataset.asset; element.dataset.loaded = 'false'; }
    }
  }
  function hydrate(root = document) { root.querySelectorAll('img[data-photo]').forEach(element => set(element, element.dataset.photo)); }
  window.PhotoArt = { handles, get, set, hydrate, url: path => urls.get(path) || transparent };
})();
