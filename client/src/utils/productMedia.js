const CATEGORY_IMAGE_MAP = {
  cpu: '/images/hardware/cpu.jpg',
  cpus: '/images/hardware/cpu.jpg',
  processor: '/images/hardware/cpu.jpg',
  processors: '/images/hardware/cpu.jpg',
  gpu: '/images/hardware/gpu.jpg',
  gpus: '/images/hardware/gpu.jpg',
  graphics: '/images/hardware/gpu.jpg',
  ram: '/images/hardware/ram.jpg',
  memory: '/images/hardware/ram.jpg',
  desktop: '/images/hardware/desktop.jpg',
  desktops: '/images/hardware/desktop.jpg',
  laptop: '/images/hardware/laptop.jpg',
  laptops: '/images/hardware/laptop.jpg',
  monitor: '/images/hardware/monitor.jpg',
  monitors: '/images/hardware/monitor.jpg',
  keyboard: '/images/hardware/keyboard.jpg',
  keyboards: '/images/hardware/keyboard.jpg',
  mouse: '/images/hardware/mouse.jpg',
  mice: '/images/hardware/mouse.jpg',
  headset: '/images/hardware/headset.jpg',
  headsets: '/images/hardware/headset.jpg',
  audio: '/images/hardware/headset.jpg',
};

const BROKEN_OR_MISMATCHED_PATTERNS = [
  'example.com',
  'via.placeholder.com',
  'placeholder',
  'imac',
  'apple',
  '1527443224154',
  'm.media-amazon',
  'rukminim',
  'ideapad',
  'flipkart',
];

export function getCategoryName(productOrCategory) {
  if (!productOrCategory) return 'Hardware';
  if (typeof productOrCategory === 'string') return productOrCategory;
  if (typeof productOrCategory.category === 'object' && productOrCategory.category !== null) {
    return productOrCategory.category.name || 'Hardware';
  }
  return productOrCategory.category || 'Hardware';
}

export function getCategoryStudioImage(categoryName) {
  const key = String(categoryName || '').trim().toLowerCase();
  if (CATEGORY_IMAGE_MAP[key]) return CATEGORY_IMAGE_MAP[key];
  for (const [k, img] of Object.entries(CATEGORY_IMAGE_MAP)) {
    if (key.includes(k)) return img;
  }
  return '/images/hardware/gpu.jpg';
}

export function isUsableHardwareUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/images/')) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  return !BROKEN_OR_MISMATCHED_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function resolveHardwareImage(product, { preferStudio = false } = {}) {
  const catName = getCategoryName(product);
  const studioFallback = getCategoryStudioImage(catName);
  if (preferStudio) return studioFallback;

  const rawUrl = product?.imageUrl;
  if (isUsableHardwareUrl(rawUrl)) {
    return rawUrl;
  }
  return studioFallback;
}
