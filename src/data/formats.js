/**
 * Target Output Sizes & Aspect Ratio Definitions
 * Includes the 6 required priority sizes plus dynamic custom pixel sizing.
 */

export const PRIORITY_FORMATS = [
  {
    id: '1x1',
    ratioLabel: '1:1',
    name: 'Bài đăng Mạng xã hội',
    platforms: 'Facebook, Instagram Feed, LinkedIn',
    channel: 'Social Media',
    width: 1080,
    height: 1080,
    priority: true,
    defaultSelected: true,
  },
  {
    id: '4x5',
    ratioLabel: '4:5',
    name: 'Quảng cáo Social Dọc',
    platforms: 'Facebook Ads, Instagram Portrait',
    channel: 'Paid Social',
    width: 1080,
    height: 1350,
    priority: true,
    defaultSelected: true,
  },
  {
    id: '9x16',
    ratioLabel: '9:16',
    name: 'Story, Reels & Màn hình dọc',
    platforms: 'IG/FB Story, TikTok, Standee LCD',
    channel: 'Mobile / Vertical DOOH',
    width: 1080,
    height: 1920,
    priority: true,
    defaultSelected: true,
  },
  {
    id: '16x9',
    ratioLabel: '16:9',
    name: 'Video Thumbnail & Màn hình ngang',
    platforms: 'YouTube, Showroom TV, Website Hero',
    channel: 'Digital Screen',
    width: 1920,
    height: 1080,
    priority: true,
    defaultSelected: true,
  },
  {
    id: '3x1',
    ratioLabel: '3:1',
    name: 'Banner Quảng cáo ngang',
    platforms: 'Web Leaderboard, Billboard OOH',
    channel: 'Web / OOH Billboard',
    width: 1800,
    height: 600,
    priority: true,
    defaultSelected: true,
  },
  {
    id: '2x3',
    ratioLabel: '2:3',
    name: 'Poster Quảng cáo dọc',
    platforms: 'Poster thang máy, Standee, Print',
    channel: 'DOOH / Print',
    width: 1200,
    height: 1800,
    priority: true,
    defaultSelected: true,
  },
];

export const MASTER_FORMAT = {
  id: 'master',
  ratioLabel: '16:9 Master',
  name: 'Thiết kế gốc (Master Key Visual)',
  platforms: 'Original Master Artwork',
  channel: 'Source',
  width: 1920,
  height: 1080,
};

export function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatRatioLabel(width, height) {
  const divisor = gcd(width, height);
  const rw = Math.round(width / divisor);
  const rh = Math.round(height / divisor);
  if (rw <= 21 && rh <= 21) {
    return `${rw}:${rh}`;
  }
  const ar = width / height;
  if (ar >= 1) {
    return `${ar.toFixed(2).replace(/\.00$/, '')}:1`;
  }
  return `1:${(1 / ar).toFixed(2).replace(/\.00$/, '')}`;
}

export function createCustomFormat(width, height, customName = '') {
  const safeW = Math.max(300, Math.min(4096, Math.round(Number(width) || 1200)));
  const safeH = Math.max(150, Math.min(4096, Math.round(Number(height) || 628)));
  const ratioLabel = formatRatioLabel(safeW, safeH);
  return {
    id: `custom-${safeW}x${safeH}-${Date.now().toString(36)}`,
    ratioLabel,
    name: customName.trim() || `Kích thước tùy chỉnh (${safeW}×${safeH})`,
    platforms: 'Custom Pixel Output',
    channel: 'Custom',
    width: safeW,
    height: safeH,
    priority: false,
    isCustom: true,
    defaultSelected: true,
  };
}
