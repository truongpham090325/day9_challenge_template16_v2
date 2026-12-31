/**
 * STEP 3: Adaptive Recomposition Engine
 * Core principle: "Resize is NOT stretch or blind crop — Resize is intelligent recomposition."
 *
 * Pure deterministic layout solver driven exclusively by target aspect ratio (W / H) and DesignDNA.
 * Uses 6 distinct editorial archetypes so EVERY ratio receives bespoke hierarchy, safe margins,
 * non-overlapping text/product zones, and locked logo aspect ratios — with ZERO per-brief overrides.
 */

export const ARCHETYPES = {
  PANORAMA_BANNER: {
    id: 'panorama-banner',
    name: 'Panorama Split Banner',
    viName: 'Bố cục Banner Ngang 3 Cột',
    description: 'Logo + Tiêu đề & CTA gọn bên trái/giữa, chủ thể mở rộng sắc nét bên phải với chuyển sắc mượt.',
  },
  WIDESCREEN_EDITORIAL: {
    id: 'widescreen-editorial',
    name: 'Widescreen Editorial Split',
    viName: 'Bố cục Màn Hình Ngang Bất Đối Xứng',
    description: 'Cột nội dung thương hiệu 46% bên trái trên nền scrim tối ưu tương phản, chủ thể nổi bật bên phải.',
  },
  SQUARE_GRID: {
    id: 'square-grid',
    name: 'Square Editorial Showcase',
    viName: 'Bố cục Lưới Vuông Cân Đối',
    description: 'Header thương hiệu + khối tiêu đề phía trên, khung trưng bày chủ thể tách biệt bên dưới & thanh CTA.',
  },
  PORTRAIT_SOCIAL: {
    id: 'portrait-social',
    name: 'Portrait Social Feed',
    viName: 'Bố cục Quảng Cáo Dọc Social',
    description: 'Định vị thương hiệu & tiêu đề nổi bật 1/3 trên, sân khấu chủ thể ở trung tâm và CTA chuyển đổi dưới đáy.',
  },
  TALL_POSTER: {
    id: 'tall-poster',
    name: 'Architectural Tall Poster',
    viName: 'Bố cục Poster Kiến Trúc Dọc',
    description: 'Phân cấp thị giác chuẩn ấn phẩm DOOH/Poster: đầu trang trang trọng, sân khấu sản phẩm lớn & chân trang CTA.',
  },
  VERTICAL_STORY: {
    id: 'vertical-story',
    name: 'Safe-Zone Vertical Story',
    viName: 'Bố cục Story/Reels Vùng An Toàn',
    description: 'Chừa vùng an toàn 10.5% đỉnh & 11% đáy cho UI di động, tiêu đề trung tâm, chủ thể toàn vẹn & CTA vùng ngón cái.',
  },
};

export function selectArchetype(width, height) {
  const ar = width / height;
  if (ar >= 2.15) return ARCHETYPES.PANORAMA_BANNER;
  if (ar >= 1.38) return ARCHETYPES.WIDESCREEN_EDITORIAL;
  if (ar >= 0.92) return ARCHETYPES.SQUARE_GRID;
  if (ar >= 0.72) return ARCHETYPES.PORTRAIT_SOCIAL;
  if (ar >= 0.60) return ARCHETYPES.TALL_POSTER;
  return ARCHETYPES.VERTICAL_STORY;
}

/**
 * Computes exact pixel geometry for every component in the target canvas.
 */
export function computeAdaptivePlan(designDNA, targetWidth, targetHeight) {
  const W = Math.round(targetWidth);
  const H = Math.round(targetHeight);
  const ar = W / H;
  const archetype = selectArchetype(W, H);
  const padX = Math.round(Math.max(24, Math.min(W, H) * 0.055));
  const padY = Math.round(Math.max(20, Math.min(W, H) * 0.052));
  const logoRatio = designDNA.brandIdentity.logoNaturalRatio || 4.1;

  // Helper to compute locked-ratio logo box inside maxW × maxH
  const fitLogo = (x, y, maxW, maxH, align = 'left') => {
    let lw = maxH * logoRatio;
    let lh = maxH;
    if (lw > maxW) {
      lw = maxW;
      lh = lw / logoRatio;
    }
    const lx = align === 'center' ? x + (maxW - lw) / 2 : align === 'right' ? x + (maxW - lw) : x;
    const ly = y + (maxH - lh) / 2;
    return { x: Math.round(lx), y: Math.round(ly), w: Math.round(lw), h: Math.round(lh), ratio: lw / lh };
  };

  let slots = {};
  let safeZone = { top: padY, bottom: H - padY, left: padX, right: W - padX };

  // =========================================================================
  // 1. PANORAMA BANNER (e.g. 3:1 — 1800×600, 728×90)
  // =========================================================================
  if (archetype.id === 'panorama-banner') {
    const isUltraSlim = H < 260;
    const leftW = Math.round(W * 0.50);
    const heroX = Math.round(W * 0.45);
    const heroW = W - heroX;
    const innerPadX = Math.round(Math.max(20, W * 0.032));
    const innerPadY = Math.round(Math.max(12, H * 0.085));
    safeZone = { top: innerPadY, bottom: H - innerPadY, left: innerPadX, right: W - innerPadX };

    const logoBox = fitLogo(innerPadX, innerPadY, leftW * 0.42, Math.max(24, H * 0.135), 'left');
    const badgeBox = {
      x: logoBox.x + logoBox.w + Math.round(W * 0.016),
      y: logoBox.y + Math.round(logoBox.h * 0.12),
      maxW: leftW - (logoBox.w + innerPadX + Math.round(W * 0.02)),
      h: Math.round(logoBox.h * 0.78),
    };

    const headlineTop = logoBox.y + logoBox.h + Math.round(H * 0.06);
    const headlineH = Math.round(H * (isUltraSlim ? 0.36 : 0.30));
    const subTop = headlineTop + headlineH + Math.round(H * 0.03);
    const subH = isUltraSlim ? 0 : Math.round(H * 0.16);
    const ctaTop = isUltraSlim ? headlineTop + headlineH + 8 : H - innerPadY - Math.round(H * 0.185);
    const ctaH = Math.round(Math.max(30, H * 0.16));

    slots = {
      mode: 'bleed-right',
      accentStripe: { x: 0, y: 0, w: Math.max(6, Math.round(W * 0.005)), h: H },
      heroStage: { x: heroX, y: 0, w: heroW, h: H, radius: 0, scrimDirection: 'left-to-right', scrimSpan: 0.42 },
      logo: logoBox,
      badge: badgeBox,
      headline: {
        x: innerPadX,
        y: headlineTop,
        w: leftW - innerPadX * 0.5,
        h: headlineH,
        align: 'left',
        maxFont: Math.round(H * 0.115),
        minFont: Math.round(Math.max(15, H * 0.062)),
        maxLines: 2,
      },
      subcopy: isUltraSlim
        ? null
        : {
            x: innerPadX,
            y: subTop,
            w: leftW - innerPadX * 0.7,
            h: subH,
            align: 'left',
            maxFont: Math.round(H * 0.046),
            minFont: Math.round(Math.max(12, H * 0.032)),
            maxLines: 2,
          },
      cta: {
        x: innerPadX,
        y: ctaTop,
        w: Math.round(Math.min(leftW * 0.48, W * 0.21)),
        h: ctaH,
        align: 'left',
      },
      highlight: {
        x: innerPadX + Math.round(Math.min(leftW * 0.48, W * 0.21)) + Math.round(W * 0.014),
        y: ctaTop + Math.round(ctaH * 0.08),
        maxW: leftW * 0.46,
        h: Math.round(ctaH * 0.84),
        align: 'left',
      },
      footnote: isUltraSlim
        ? null
        : {
            x: W - innerPadX,
            y: H - innerPadY * 0.7,
            w: heroW * 0.8,
            align: 'right',
            fontSize: Math.round(Math.max(11, H * 0.028)),
          },
    };
  }

  // =========================================================================
  // 2. WIDESCREEN EDITORIAL (e.g. 16:9 — 1920×1080, 1200×628)
  // =========================================================================
  else if (archetype.id === 'widescreen-editorial') {
    const colW = Math.round(W * 0.455);
    const leftX = Math.round(W * 0.048);
    const topY = Math.round(H * 0.072);
    safeZone = { top: topY, bottom: H - topY, left: leftX, right: W - leftX };

    const logoBox = fitLogo(leftX, topY, colW * 0.62, Math.round(H * 0.082), 'left');
    const badgeY = logoBox.y + logoBox.h + Math.round(H * 0.055);
    const badgeH = Math.round(H * 0.048);
    const headlineY = badgeY + badgeH + Math.round(H * 0.032);
    const headlineH = Math.round(H * 0.27);
    const subY = headlineY + headlineH + Math.round(H * 0.026);
    const subH = Math.round(H * 0.13);
    const highlightY = subY + subH + Math.round(H * 0.028);
    const highlightH = Math.round(H * 0.054);
    const ctaY = highlightY + highlightH + Math.round(H * 0.036);
    const ctaH = Math.round(H * 0.088);

    slots = {
      mode: 'bleed-full',
      accentStripe: { x: 0, y: 0, w: Math.max(8, Math.round(W * 0.0055)), h: H },
      heroStage: { x: 0, y: 0, w: W, h: H, radius: 0, focalBiasX: 0.72, scrimDirection: 'left-heavy', scrimSpan: 0.62 },
      logo: logoBox,
      badge: { x: leftX, y: badgeY, maxW: colW * 0.88, h: badgeH },
      headline: {
        x: leftX,
        y: headlineY,
        w: colW,
        h: headlineH,
        align: 'left',
        maxFont: Math.round(H * 0.072),
        minFont: Math.round(H * 0.044),
        maxLines: 3,
      },
      subcopy: {
        x: leftX,
        y: subY,
        w: colW * 0.96,
        h: subH,
        align: 'left',
        maxFont: Math.round(H * 0.028),
        minFont: Math.round(H * 0.021),
        maxLines: 3,
      },
      highlight: {
        x: leftX,
        y: highlightY,
        maxW: colW * 0.9,
        h: highlightH,
        align: 'left',
      },
      cta: {
        x: leftX,
        y: ctaY,
        w: Math.round(colW * 0.56),
        h: ctaH,
        align: 'left',
      },
      footnote: {
        x: leftX,
        y: H - Math.round(H * 0.046),
        w: colW * 1.15,
        align: 'left',
        fontSize: Math.round(Math.max(13, H * 0.0195)),
      },
    };
  }

  // =========================================================================
  // 3. SQUARE GRID SHOWCASE (e.g. 1:1 — 1080×1080)
  // =========================================================================
  else if (archetype.id === 'square-grid') {
    const contentW = W - padX * 2;
    const logoBox = fitLogo(padX, padY, contentW * 0.42, Math.round(H * 0.068), 'left');
    const badgeH = Math.round(H * 0.044);
    const headlineY = logoBox.y + logoBox.h + Math.round(H * 0.036);
    const headlineH = Math.round(H * 0.145);
    const subY = headlineY + headlineH + Math.round(H * 0.014);
    const subH = Math.round(H * 0.072);

    const stageY = subY + subH + Math.round(H * 0.028);
    const footerH = Math.round(H * 0.115);
    const stageH = H - stageY - footerH - padY;

    const ctaH = Math.round(H * 0.076);
    const ctaY = H - padY - ctaH;

    slots = {
      mode: 'framed-card',
      accentStripe: { x: 0, y: 0, w: W, h: Math.max(6, Math.round(H * 0.006)) },
      logo: logoBox,
      badge: {
        x: W - padX,
        y: logoBox.y + Math.round((logoBox.h - badgeH) / 2),
        maxW: contentW * 0.50,
        h: badgeH,
        align: 'right',
      },
      headline: {
        x: padX,
        y: headlineY,
        w: contentW,
        h: headlineH,
        align: 'left',
        maxFont: Math.round(H * 0.056),
        minFont: Math.round(H * 0.036),
        maxLines: 2,
      },
      subcopy: {
        x: padX,
        y: subY,
        w: contentW,
        h: subH,
        align: 'left',
        maxFont: Math.round(H * 0.0245),
        minFont: Math.round(H * 0.018),
        maxLines: 2,
      },
      heroStage: {
        x: padX,
        y: stageY,
        w: contentW,
        h: stageH,
        radius: Math.round(Math.min(W, H) * 0.024),
        scrimDirection: 'bottom-subtle',
      },
      highlight: {
        x: padX + Math.round(W * 0.024),
        y: stageY + stageH - Math.round(H * 0.068),
        maxW: contentW * 0.72,
        h: Math.round(H * 0.048),
        align: 'left',
        overlayOnStage: true,
      },
      cta: {
        x: padX,
        y: ctaY,
        w: Math.round(contentW * 0.44),
        h: ctaH,
        align: 'left',
      },
      footnote: {
        x: W - padX,
        y: ctaY + Math.round(ctaH * 0.58),
        w: contentW * 0.52,
        align: 'right',
        fontSize: Math.round(Math.max(12, H * 0.0185)),
      },
    };
  }

  // =========================================================================
  // 4. PORTRAIT SOCIAL FEED (e.g. 4:5 — 1080×1350)
  // =========================================================================
  else if (archetype.id === 'portrait-social') {
    const contentW = W - padX * 2;
    const logoBox = fitLogo(padX, padY, contentW * 0.44, Math.round(H * 0.056), 'left');
    const badgeH = Math.round(H * 0.038);
    const headlineY = logoBox.y + logoBox.h + Math.round(H * 0.036);
    const headlineH = Math.round(H * 0.142);
    const subY = headlineY + headlineH + Math.round(H * 0.014);
    const subH = Math.round(H * 0.068);

    const stageY = subY + subH + Math.round(H * 0.026);
    const footerBlockH = Math.round(H * 0.145);
    const stageH = H - stageY - footerBlockH - padY;

    const ctaH = Math.round(H * 0.068);
    const ctaY = stageY + stageH + Math.round(H * 0.032);

    slots = {
      mode: 'framed-card',
      accentStripe: { x: 0, y: 0, w: W, h: Math.max(6, Math.round(H * 0.0055)) },
      logo: logoBox,
      badge: {
        x: W - padX,
        y: logoBox.y + Math.round((logoBox.h - badgeH) / 2),
        maxW: contentW * 0.52,
        h: badgeH,
        align: 'right',
      },
      headline: {
        x: padX,
        y: headlineY,
        w: contentW,
        h: headlineH,
        align: 'left',
        maxFont: Math.round(W * 0.062),
        minFont: Math.round(W * 0.038),
        maxLines: 3,
      },
      subcopy: {
        x: padX,
        y: subY,
        w: contentW,
        h: subH,
        align: 'left',
        maxFont: Math.round(W * 0.0265),
        minFont: Math.round(W * 0.019),
        maxLines: 2,
      },
      heroStage: {
        x: padX,
        y: stageY,
        w: contentW,
        h: stageH,
        radius: Math.round(W * 0.028),
        scrimDirection: 'bottom-subtle',
      },
      highlight: {
        x: padX + Math.round(W * 0.028),
        y: stageY + stageH - Math.round(H * 0.058),
        maxW: contentW * 0.82,
        h: Math.round(H * 0.042),
        align: 'left',
        overlayOnStage: true,
      },
      cta: {
        x: padX,
        y: ctaY,
        w: contentW,
        h: ctaH,
        align: 'center',
      },
      footnote: {
        x: Math.round(W / 2),
        y: ctaY + ctaH + Math.round(H * 0.034),
        w: contentW,
        align: 'center',
        fontSize: Math.round(Math.max(13, W * 0.020)),
      },
    };
  }

  // =========================================================================
  // 5. ARCHITECTURAL TALL POSTER (e.g. 2:3 — 1200×1800)
  // =========================================================================
  else if (archetype.id === 'tall-poster') {
    const contentW = W - padX * 2;
    const logoBox = fitLogo(padX, padY, contentW * 0.56, Math.round(H * 0.052), 'center');
    const badgeH = Math.round(H * 0.034);
    const badgeY = logoBox.y + logoBox.h + Math.round(H * 0.028);
    const headlineY = badgeY + badgeH + Math.round(H * 0.026);
    const headlineH = Math.round(H * 0.145);
    const subY = headlineY + headlineH + Math.round(H * 0.015);
    const subH = Math.round(H * 0.068);

    const stageY = subY + subH + Math.round(H * 0.028);
    const footerH = Math.round(H * 0.165);
    const stageH = H - stageY - footerH - padY;

    const highlightH = Math.round(H * 0.038);
    const highlightY = stageY + stageH - Math.round(highlightH * 1.45);
    const ctaH = Math.round(H * 0.062);
    const ctaY = stageY + stageH + Math.round(H * 0.038);

    slots = {
      mode: 'framed-card',
      accentStripe: { x: 0, y: 0, w: W, h: Math.max(8, Math.round(H * 0.005)) },
      logo: logoBox,
      badge: {
        x: Math.round(W / 2),
        y: badgeY,
        maxW: contentW * 0.85,
        h: badgeH,
        align: 'center',
      },
      headline: {
        x: padX,
        y: headlineY,
        w: contentW,
        h: headlineH,
        align: 'center',
        maxFont: Math.round(W * 0.066),
        minFont: Math.round(W * 0.040),
        maxLines: 3,
      },
      subcopy: {
        x: padX + Math.round(contentW * 0.04),
        y: subY,
        w: Math.round(contentW * 0.92),
        h: subH,
        align: 'center',
        maxFont: Math.round(W * 0.026),
        minFont: Math.round(W * 0.019),
        maxLines: 3,
      },
      heroStage: {
        x: padX,
        y: stageY,
        w: contentW,
        h: stageH,
        radius: Math.round(W * 0.026),
        scrimDirection: 'bottom-subtle',
      },
      highlight: {
        x: Math.round(W / 2),
        y: highlightY,
        maxW: contentW * 0.82,
        h: highlightH,
        align: 'center',
        overlayOnStage: true,
      },
      cta: {
        x: padX + Math.round(contentW * 0.10),
        y: ctaY,
        w: Math.round(contentW * 0.80),
        h: ctaH,
        align: 'center',
      },
      footnote: {
        x: Math.round(W / 2),
        y: ctaY + ctaH + Math.round(H * 0.036),
        w: contentW,
        align: 'center',
        fontSize: Math.round(Math.max(14, W * 0.020)),
      },
    };
  }

  // =========================================================================
  // 6. SAFE-ZONE VERTICAL STORY / REELS / VERTICAL DOOH (e.g. 9:16 — 1080×1920)
  // =========================================================================
  else {
    const safeTop = Math.round(H * designDNA.safeMargins.storyTopPct);
    const safeBottom = Math.round(H * (1 - designDNA.safeMargins.storyBottomPct));
    const contentW = W - padX * 2;
    safeZone = { top: safeTop, bottom: safeBottom, left: padX, right: W - padX, isStorySafeZone: true };

    const logoBox = fitLogo(padX, safeTop, contentW * 0.58, Math.round(H * 0.048), 'center');
    const badgeH = Math.round(H * 0.031);
    const badgeY = logoBox.y + logoBox.h + Math.round(H * 0.024);
    const headlineY = badgeY + badgeH + Math.round(H * 0.024);
    const headlineH = Math.round(H * 0.145);
    const subY = headlineY + headlineH + Math.round(H * 0.012);
    const subH = Math.round(H * 0.072);

    const stageY = subY + subH + Math.round(H * 0.024);
    const ctaH = Math.round(H * 0.056);
    const footnoteH = Math.round(H * 0.036);
    const highlightH = Math.round(H * 0.035);
    const bottomControlsH = highlightH + ctaH + footnoteH + Math.round(H * 0.052);
    const stageH = Math.max(Math.round(H * 0.24), safeBottom - stageY - bottomControlsH);

    const highlightY = stageY + stageH + Math.round(H * 0.022);
    const ctaY = highlightY + highlightH + Math.round(H * 0.022);

    slots = {
      mode: 'framed-card',
      accentStripe: { x: 0, y: 0, w: W, h: Math.max(6, Math.round(H * 0.0045)) },
      logo: logoBox,
      badge: {
        x: Math.round(W / 2),
        y: badgeY,
        maxW: contentW * 0.9,
        h: badgeH,
        align: 'center',
      },
      headline: {
        x: padX,
        y: headlineY,
        w: contentW,
        h: headlineH,
        align: 'center',
        maxFont: Math.round(W * 0.068),
        minFont: Math.round(W * 0.042),
        maxLines: 3,
      },
      subcopy: {
        x: padX + Math.round(contentW * 0.03),
        y: subY,
        w: Math.round(contentW * 0.94),
        h: subH,
        align: 'center',
        maxFont: Math.round(W * 0.0285),
        minFont: Math.round(W * 0.021),
        maxLines: 3,
      },
      heroStage: {
        x: padX,
        y: stageY,
        w: contentW,
        h: stageH,
        radius: Math.round(W * 0.032),
        scrimDirection: 'bottom-subtle',
      },
      highlight: {
        x: Math.round(W / 2),
        y: highlightY,
        maxW: contentW * 0.92,
        h: highlightH,
        align: 'center',
      },
      cta: {
        x: padX + Math.round(contentW * 0.06),
        y: ctaY,
        w: Math.round(contentW * 0.88),
        h: ctaH,
        align: 'center',
      },
      footnote: {
        x: Math.round(W / 2),
        y: ctaY + ctaH + Math.round(H * 0.030),
        w: contentW,
        align: 'center',
        fontSize: Math.round(Math.max(14, W * 0.022)),
      },
    };
  }

  return {
    width: W,
    height: H,
    aspectRatio: ar,
    archetype,
    safeZone,
    slots,
  };
}
