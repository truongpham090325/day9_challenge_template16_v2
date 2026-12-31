/**
 * Brand Identity Tokens & Authentic Vector SVG Logos
 * Principle: Original brand logos are preserved verbatim with locked aspect ratio — never distorted or AI-regenerated.
 */

export const BRANDS = {
  vinfast: {
    id: 'vinfast',
    name: 'VinFast',
    sector: 'Quảng cáo Ô tô điện',
    tagline: 'Cùng bạn bứt phá mọi giới hạn',
    palette: {
      bgPrimary: '#050F20',
      bgSecondary: '#0C2142',
      surface: '#112A52',
      accent: '#1B75FF',
      accentBright: '#38BDF8',
      accentText: '#FFFFFF',
      textPrimary: '#F8FAFC',
      textSecondary: '#C7D9F2',
      badgeBg: 'rgba(27, 117, 255, 0.24)',
      badgeBorder: 'rgba(56, 189, 248, 0.55)',
      badgeText: '#E0F2FE',
      highlightBg: 'rgba(11, 31, 66, 0.88)',
      highlightBorder: '#38BDF8',
      highlightText: '#7DD3FC',
      ctaBg: '#1B75FF',
      ctaBgEnd: '#0EA5E9',
      ctaText: '#FFFFFF',
      divider: 'rgba(125, 211, 252, 0.25)',
      glow: 'rgba(27, 117, 255, 0.35)',
    },
    fontFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif',
    logoRatio: 4.1, // width / height locked
    logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 100" fill="none">
      <defs>
        <linearGradient id="vfChrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="55%" stop-color="#D7E6FF"/>
          <stop offset="100%" stop-color="#7EB3FF"/>
        </linearGradient>
      </defs>
      <g transform="translate(8, 12)">
        <path d="M4 6 L24 6 L42 54 L60 6 L80 6 L48 76 L36 76 Z" fill="url(#vfChrome)"/>
        <path d="M18 6 L30 6 L42 38 L54 6 L66 6 L46 58 L38 58 Z" fill="#1B75FF" opacity="0.85"/>
        <path d="M36 76 L42 62 L48 76 Z" fill="#38BDF8"/>
      </g>
      <text x="106" y="65" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="800" letter-spacing="7">VINFAST</text>
    </svg>`,
  },

  vinhomes: {
    id: 'vinhomes',
    name: 'Vinhomes',
    sector: 'Bất động sản cao cấp',
    tagline: 'Nơi hạnh phúc ngập tràn',
    palette: {
      bgPrimary: '#0A1626',
      bgSecondary: '#152942',
      surface: '#1B3352',
      accent: '#D4AF37',
      accentBright: '#F3D778',
      accentText: '#0A1626',
      textPrimary: '#FCF9F2',
      textSecondary: '#E6DEC8',
      badgeBg: 'rgba(212, 175, 55, 0.20)',
      badgeBorder: 'rgba(243, 215, 120, 0.62)',
      badgeText: '#F8E39A',
      highlightBg: 'rgba(10, 22, 38, 0.88)',
      highlightBorder: '#D4AF37',
      highlightText: '#F3D778',
      ctaBg: '#D4AF37',
      ctaBgEnd: '#E7C862',
      ctaText: '#0A1626',
      divider: 'rgba(212, 175, 55, 0.32)',
      glow: 'rgba(212, 175, 55, 0.28)',
    },
    fontFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif',
    logoRatio: 4.3,
    logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 100" fill="none">
      <defs>
        <linearGradient id="vhGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FCE7A2"/>
          <stop offset="50%" stop-color="#D4AF37"/>
          <stop offset="100%" stop-color="#A67C1E"/>
        </linearGradient>
      </defs>
      <g transform="translate(8, 10)">
        <rect x="4" y="4" width="72" height="72" rx="14" stroke="url(#vhGold)" stroke-width="4" fill="rgba(212,175,55,0.1)"/>
        <path d="M18 56 L40 20 L62 56" stroke="url(#vhGold)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M27 56 L40 35 L53 56" stroke="#FCE7A2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="20" y1="63" x2="60" y2="63" stroke="url(#vhGold)" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <text x="100" y="62" fill="#FCF9F2" font-family="Georgia, Segoe UI, serif" font-size="40" font-weight="700" letter-spacing="6">VINHOMES</text>
    </svg>`,
  },

  gsm: {
    id: 'gsm',
    name: 'GSM • Xanh SM',
    sector: 'Gọi xe công nghệ điện',
    tagline: 'Vì tương lai xanh',
    palette: {
      bgPrimary: '#032225',
      bgSecondary: '#073B40',
      surface: '#0A4E54',
      accent: '#00D2C6',
      accentBright: '#5DF2E8',
      accentText: '#022224',
      textPrimary: '#FFFFFF',
      textSecondary: '#C8F7F4',
      badgeBg: 'rgba(0, 210, 198, 0.22)',
      badgeBorder: 'rgba(93, 242, 232, 0.6)',
      badgeText: '#A7F9F2',
      highlightBg: 'rgba(3, 34, 37, 0.9)',
      highlightBorder: '#00D2C6',
      highlightText: '#5DF2E8',
      ctaBg: '#00D2C6',
      ctaBgEnd: '#2CE8D5',
      ctaText: '#032225',
      divider: 'rgba(0, 210, 198, 0.30)',
      glow: 'rgba(0, 210, 198, 0.34)',
    },
    fontFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif',
    logoRatio: 4.2,
    logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" fill="none">
      <defs>
        <linearGradient id="gsmCyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#70FFF3"/>
          <stop offset="100%" stop-color="#00C4B8"/>
        </linearGradient>
      </defs>
      <g transform="translate(8, 12)">
        <circle cx="38" cy="38" r="34" fill="url(#gsmCyan)"/>
        <path d="M24 27 C24 20, 52 19, 52 28 C52 36, 25 36, 25 46 C25 56, 53 56, 53 47" stroke="#032225" stroke-width="7.5" stroke-linecap="round" fill="none"/>
        <circle cx="57" cy="20" r="5" fill="#FFFFFF"/>
      </g>
      <text x="98" y="54" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="37" font-weight="800" letter-spacing="2.5">XANH SM</text>
      <text x="100" y="77" fill="#5DF2E8" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="4">BY GSM • ELECTRIC</text>
    </svg>`,
  },
};

export const BRAND_LIST = Object.values(BRANDS);

const logoImageCache = new Map();

export function loadBrandLogoImage(brandId, customLogoDataUrl = null) {
  const cacheKey = customLogoDataUrl || brandId;
  if (logoImageCache.has(cacheKey)) {
    return logoImageCache.get(cacheKey);
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    if (customLogoDataUrl) {
      img.src = customLogoDataUrl;
    } else {
      const brand = BRANDS[brandId] || BRANDS.vinfast;
      const encoded = encodeURIComponent(brand.logoSvg);
      img.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
    }
  });

  logoImageCache.set(cacheKey, promise);
  return promise;
}
