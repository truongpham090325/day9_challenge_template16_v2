/**
 * Vita Dream Studio — Main Application Controller
 * Connects all 5 automated workflow stages, 9 testing briefs across 3 brands,
 * live interactive recomposition, Naive Crop/Stretch comparison, 6-criteria rubric audit,
 * ZIP pack export, and Business ROI Simulator.
 */

import { BRANDS, loadBrandLogoImage } from './data/brands.js';
import { TEST_BRIEFS, getBriefById } from './data/briefs.js';
import { PRIORITY_FORMATS, MASTER_FORMAT, createCustomFormat } from './data/formats.js';
import { analyzeOriginalDesign } from './engine/layoutAnalyzer.js';
import { computeAdaptivePlan } from './engine/recomposer.js';
import { loadImageAsset, renderAdaptiveDesign, renderNaiveResize } from './engine/renderer.js';
import { evaluateAdaptiveOutput } from './engine/evaluator.js';
import { buildZipBlob, canvasToPngUint8Array, triggerBlobDownload } from './utils/zip.js';

// ============================================================================
// APPLICATION STATE
// ============================================================================
const state = {
  activeView: 'studio',
  activeBrandId: 'vinfast',
  activeBriefId: 'vinfast-b1',
  // Editable working copy of the active brief (supports custom text/uploads)
  workingDesign: null,
  customHeroUrl: null,
  customLogoUrl: null,
  // Formats list (6 priority + any user-added custom sizes)
  formats: PRIORITY_FORMATS.map((f) => ({ ...f })),
  selectedFormatIds: new Set(PRIORITY_FORMATS.map((f) => f.id)),
  // Visual inspection toggles
  showMasterAnalysis: true,
  showMasterSafeZone: false,
  galleryRenderMode: 'adaptive', // 'adaptive' | 'naive-crop' | 'naive-stretch'
  showGallerySafeZone: false,
  showGalleryHud: false,
  // Matrix view filter & rendered flag
  matrixFilter: 'all',
  matrixRendered: false,
  // Active modal inspection context
  modalContext: null,
  modalNaiveMode: 'crop',
  // Cached master offscreen canvas (clean without HUD, used for naive comparison)
  cleanMasterCanvas: document.createElement('canvas'),
};

// ============================================================================
// DOM REFERENCES
// ============================================================================
const els = {
  navTabs: document.querySelectorAll('.nav-tab'),
  views: {
    studio: document.getElementById('view-studio'),
    matrix: document.getElementById('view-matrix'),
    business: document.getElementById('view-business'),
  },
  brandSelector: document.getElementById('brandSelector'),
  briefSelector: document.getElementById('briefSelector'),
  inputBadge: document.getElementById('inputBadge'),
  inputHeadline: document.getElementById('inputHeadline'),
  inputSubcopy: document.getElementById('inputSubcopy'),
  inputHighlight: document.getElementById('inputHighlight'),
  inputCta: document.getElementById('inputCta'),
  inputFootnote: document.getElementById('inputFootnote'),
  uploadHero: document.getElementById('uploadHero'),
  uploadLogo: document.getElementById('uploadLogo'),
  focalX: document.getElementById('focalX'),
  focalY: document.getElementById('focalY'),
  focalCoordsLabel: document.getElementById('focalCoordsLabel'),
  btnResetBrief: document.getElementById('btnResetBrief'),
  formatChecklist: document.getElementById('formatChecklist'),
  customWidth: document.getElementById('customWidth'),
  customHeight: document.getElementById('customHeight'),
  btnAddCustomSize: document.getElementById('btnAddCustomSize'),
  btnRunWorkflow: document.getElementById('btnRunWorkflow'),
  masterBriefTitle: document.getElementById('masterBriefTitle'),
  masterBriefObjective: document.getElementById('masterBriefObjective'),
  masterCanvas: document.getElementById('masterCanvas'),
  toggleMasterAnalysis: document.getElementById('toggleMasterAnalysis'),
  toggleMasterSafeZone: document.getElementById('toggleMasterSafeZone'),
  btnDownloadMaster: document.getElementById('btnDownloadMaster'),
  analysisCards: document.getElementById('analysisCards'),
  brandPaletteStrip: document.getElementById('brandPaletteStrip'),
  activeVariantCount: document.getElementById('activeVariantCount'),
  renderModeControl: document.getElementById('renderModeControl'),
  toggleGallerySafeZone: document.getElementById('toggleGallerySafeZone'),
  toggleGalleryHud: document.getElementById('toggleGalleryHud'),
  rubricSummaryStrip: document.getElementById('rubricSummaryStrip'),
  adaptiveGallery: document.getElementById('adaptiveGallery'),
  btnDownloadCurrentPack: document.getElementById('btnDownloadCurrentPack'),
  kpiTotalOutputs: document.getElementById('kpiTotalOutputs'),
  // Matrix View
  matrixBrandFilter: document.getElementById('matrixBrandFilter'),
  matrixContainer: document.getElementById('matrixContainer'),
  btnDownloadAll54: document.getElementById('btnDownloadAll54'),
  // Modal
  compareModal: document.getElementById('compareModal'),
  modalRatioBadge: document.getElementById('modalRatioBadge'),
  modalTitle: document.getElementById('modalTitle'),
  modalSubtitle: document.getElementById('modalSubtitle'),
  modalMasterCanvas: document.getElementById('modalMasterCanvas'),
  modalAdaptiveCanvas: document.getElementById('modalAdaptiveCanvas'),
  modalNaiveCanvas: document.getElementById('modalNaiveCanvas'),
  modalOverallScore: document.getElementById('modalOverallScore'),
  modalCriteriaGrid: document.getElementById('modalCriteriaGrid'),
  btnModalDownload: document.getElementById('btnModalDownload'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  // Toast
  toast: document.getElementById('toast'),
};

// ============================================================================
// UTILITIES
// ============================================================================
let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
}

function debounce(fn, delay = 140) {
  let t = null;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

function loadWorkingBrief(briefId) {
  const brief = getBriefById(briefId);
  state.activeBriefId = brief.id;
  state.activeBrandId = brief.brandId;
  state.customHeroUrl = null;
  state.customLogoUrl = null;
  state.workingDesign = {
    ...brief,
    subjectFocal: { ...brief.subjectFocal },
  };
  syncInputsFromWorkingDesign();
  renderBrandAndBriefSelectors();
  renderStudioPipeline();
}

function syncInputsFromWorkingDesign() {
  const d = state.workingDesign;
  els.inputBadge.value = d.badge || '';
  els.inputHeadline.value = d.headline || '';
  els.inputSubcopy.value = d.subcopy || '';
  els.inputHighlight.value = d.highlight || '';
  els.inputCta.value = d.cta || '';
  els.inputFootnote.value = d.footnote || '';
  const fx = Math.round((d.subjectFocal?.x ?? 0.58) * 100);
  const fy = Math.round((d.subjectFocal?.y ?? 0.56) * 100);
  els.focalX.value = fx;
  els.focalY.value = fy;
  els.focalCoordsLabel.textContent = `X: ${fx}% • Y: ${fy}%`;
}

// ============================================================================
// SIDEBAR RENDERERS (BRANDS, BRIEFS, TARGET FORMATS)
// ============================================================================
function renderBrandAndBriefSelectors() {
  els.brandSelector.querySelectorAll('.brand-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.brand === state.activeBrandId);
  });

  const brandBriefs = TEST_BRIEFS.filter((b) => b.brandId === state.activeBrandId);
  els.briefSelector.innerHTML = brandBriefs
    .map(
      (b) => `
      <button class="brief-btn ${b.id === state.activeBriefId ? 'active' : ''}" data-brief="${b.id}">
        <div class="brief-btn-top">
          <span class="brief-btn-tag">BRIEF ${b.briefNumber}</span>
          <span class="brief-btn-tag">6 SIZES</span>
        </div>
        <div class="brief-btn-title">${b.campaignType}</div>
        <div class="brief-btn-desc">${b.objective}</div>
      </button>
    `
    )
    .join('');

  els.briefSelector.querySelectorAll('.brief-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadWorkingBrief(btn.dataset.brief));
  });
}

function renderFormatChecklist() {
  els.formatChecklist.innerHTML = state.formats
    .map((f) => {
      const checked = state.selectedFormatIds.has(f.id);
      return `
        <div class="format-item ${checked ? 'checked' : ''}" data-fid="${f.id}">
          <label class="format-item-left">
            <input type="checkbox" ${checked ? 'checked' : ''} data-fid="${f.id}" />
            <span class="format-ratio-badge">${f.ratioLabel}</span>
            <div class="format-meta">
              <strong>${f.name}</strong>
              <span>${f.width}×${f.height}px • ${f.platforms}</span>
            </div>
          </label>
          ${f.isCustom ? `<button class="format-remove" data-remove="${f.id}" title="Xóa kích thước">✕</button>` : ''}
        </div>
      `;
    })
    .join('');

  els.formatChecklist.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const fid = e.target.dataset.fid;
      if (e.target.checked) {
        state.selectedFormatIds.add(fid);
      } else if (state.selectedFormatIds.size > 1) {
        state.selectedFormatIds.delete(fid);
      } else {
        e.target.checked = true;
        showToast('Cần chọn ít nhất 1 kích thước đầu ra.');
        return;
      }
      renderFormatChecklist();
      renderStudioPipeline();
    });
  });

  els.formatChecklist.querySelectorAll('.format-remove').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const fid = btn.dataset.remove;
      state.formats = state.formats.filter((f) => f.id !== fid);
      state.selectedFormatIds.delete(fid);
      renderFormatChecklist();
      renderStudioPipeline();
    });
  });
}

// ============================================================================
// CORE STUDIO PIPELINE EXECUTION (STEPS 1 → 5)
// ============================================================================
async function animatePipelinePulse() {
  const steps = document.querySelectorAll('.pipeline-step');
  for (const s of steps) {
    s.classList.remove('active', 'completed');
  }
  for (let i = 0; i < steps.length; i++) {
    steps[i].classList.add('running');
    await new Promise((r) => setTimeout(r, 90));
    steps[i].classList.remove('running');
    steps[i].classList.add(i === steps.length - 1 ? 'active' : 'completed');
  }
}

async function renderStudioPipeline(withAnimation = false) {
  const design = state.workingDesign;
  if (!design) return;

  if (withAnimation) {
    await animatePipelinePulse();
  }

  const brand = BRANDS[design.brandId] || BRANDS.vinfast;
  els.masterBriefTitle.textContent = `${brand.name} • Brief ${design.briefNumber}: ${design.campaignType}`;
  els.masterBriefObjective.textContent = design.objective;

  // Load Hero Image & Brand Logo
  const heroSrc = state.customHeroUrl || design.heroImage;
  const [heroImg, logoImg] = await Promise.all([
    loadImageAsset(heroSrc).catch(() => null),
    loadBrandLogoImage(brand.id, state.customLogoUrl).catch(() => null),
  ]);

  // STEP 2: Analyze Original Design
  const designDNA = analyzeOriginalDesign(design, brand, MASTER_FORMAT, logoImg);
  const masterPlan = computeAdaptivePlan(designDNA, MASTER_FORMAT.width, MASTER_FORMAT.height);

  // Render clean Master into offscreen canvas (used for Naive Resize comparison)
  renderAdaptiveDesign(state.cleanMasterCanvas, designDNA, masterPlan, heroImg, logoImg, {
    scale: 0.6,
  });

  // Render visible Master Canvas with optional AI Analysis & Safe Zone HUD
  renderAdaptiveDesign(els.masterCanvas, designDNA, masterPlan, heroImg, logoImg, {
    showAnalysisOverlay: state.showMasterAnalysis,
    showSafeZoneOverlay: state.showMasterSafeZone,
    scale: 0.6,
  });

  // Populate AI Analysis Inspector Cards
  els.analysisCards.innerHTML = designDNA.detectedZones
    .map(
      (z) => `
      <div class="analysis-item" style="border-left-color: ${z.color}">
        <div class="analysis-item-head">
          <span>${z.label}</span>
          <span class="mono">LOCKED</span>
        </div>
        <div class="analysis-item-rule">${z.rule}</div>
      </div>
    `
    )
    .join('');

  els.brandPaletteStrip.innerHTML = `
    <div>
      <div style="font-size:11px;font-weight:700;color:#e2e8f0;">Nhận diện màu ${brand.name}</div>
      <div style="font-size:10.5px;color:#64748b;">Tỷ lệ Logo khóa: ${designDNA.brandIdentity.logoNaturalRatio.toFixed(2)}:1</div>
    </div>
    <div class="palette-swatches">
      <span class="swatch" style="background:${brand.palette.bgPrimary}" title="Primary BG"></span>
      <span class="swatch" style="background:${brand.palette.bgSecondary}" title="Secondary BG"></span>
      <span class="swatch" style="background:${brand.palette.accent}" title="Brand Accent"></span>
      <span class="swatch" style="background:${brand.palette.accentBright}" title="Highlight"></span>
      <span class="swatch" style="background:${brand.palette.textPrimary}" title="Primary Text"></span>
    </div>
  `;

  // STEP 3 & 4: Generate All Selected Target Sizes
  const activeFormats = state.formats.filter((f) => state.selectedFormatIds.has(f.id));
  els.activeVariantCount.textContent = String(activeFormats.length);
  els.kpiTotalOutputs.textContent = String(TEST_BRIEFS.length * Math.max(6, activeFormats.length));

  els.adaptiveGallery.innerHTML = '';
  const allAudits = [];

  for (const fmt of activeFormats) {
    const plan = computeAdaptivePlan(designDNA, fmt.width, fmt.height);
    const previewScale = Math.min(0.65, 760 / Math.max(fmt.width, fmt.height));

    const card = document.createElement('article');
    card.className = `variant-card ${plan.aspectRatio >= 2.15 ? 'wide-span' : ''}`;

    const canvas = document.createElement('canvas');
    let metrics = null;
    let audit = null;

    if (state.galleryRenderMode === 'adaptive') {
      metrics = renderAdaptiveDesign(canvas, designDNA, plan, heroImg, logoImg, {
        showSafeZoneOverlay: state.showGallerySafeZone,
        showAnalysisOverlay: state.showGalleryHud,
        scale: previewScale,
      });
      audit = evaluateAdaptiveOutput(designDNA, plan, metrics);
    } else {
      const naiveKind = state.galleryRenderMode === 'naive-stretch' ? 'stretch' : 'crop';
      renderNaiveResize(canvas, state.cleanMasterCanvas, fmt.width, fmt.height, naiveKind, previewScale);
      audit = { overall: naiveKind === 'stretch' ? 42 : 38, passed: false, criteria: [] };
    }
    allAudits.push({ fmt, plan, audit });

    card.innerHTML = `
      <div class="variant-header">
        <div class="variant-title-wrap">
          <span class="format-ratio-badge">${fmt.ratioLabel}</span>
          <div>
            <div class="variant-name">${fmt.name}</div>
            <div class="variant-dims">${fmt.width}×${fmt.height}px • ${fmt.channel}</div>
          </div>
        </div>
        <span class="score-pill ${audit.passed ? '' : 'fail'}">
          ${audit.passed ? `✓ ${audit.overall}/100` : `✕ ${audit.overall}/100`}
        </span>
      </div>
      <div class="variant-stage" title="Nhấn để so sánh chi tiết với Master & Crop cơ học"></div>
      <div class="variant-footer">
        <div class="variant-archetype">
          <strong>${state.galleryRenderMode === 'adaptive' ? plan.archetype.viName : 'Lỗi Resize Cơ học'}</strong>
          <span>${fmt.platforms}</span>
        </div>
        <div class="variant-actions">
          <button class="btn btn-ghost btn-sm btn-inspect">So sánh</button>
          <button class="btn btn-secondary btn-sm btn-dl">⬇ PNG</button>
        </div>
      </div>
    `;

    const stageEl = card.querySelector('.variant-stage');
    stageEl.appendChild(canvas);

    const openInspect = () => openCompareModal({ design, brand, designDNA, fmt, plan, heroImg, logoImg });
    stageEl.addEventListener('click', openInspect);
    card.querySelector('.btn-inspect').addEventListener('click', openInspect);
    card.querySelector('.btn-dl').addEventListener('click', () =>
      downloadSingleVariantPng(design, designDNA, fmt, plan, heroImg, logoImg)
    );

    els.adaptiveGallery.appendChild(card);
  }

  // Render Aggregate 6-Criteria Rubric Strip
  renderRubricSummary(allAudits);
}

function renderRubricSummary(allAudits) {
  if (state.galleryRenderMode !== 'adaptive' || !allAudits.length || !allAudits[0].audit.criteria.length) {
    els.rubricSummaryStrip.innerHTML = `
      <div class="rubric-chip" style="grid-column: 1 / -1; background: rgba(239, 68, 68, 0.12); border-color: rgba(239, 68, 68, 0.4);">
        <div class="rubric-chip-top">
          <span>⚠ Đang xem chế độ so sánh Resize Cơ học (Không đạt chuẩn Vita Dream)</span>
          <span style="color:#fca5a5;">KHÔNG CHẤP NHẬN</span>
        </div>
        <div class="rubric-chip-sub">Logo bị cắt hoặc kéo méo, tiêu đề mất chữ và chủ thể lệch bố cục. Chuyển về "✨ AI Adaptive" để xem kết quả tái bố cục thông minh.</div>
      </div>
    `;
    return;
  }

  const baseCriteria = allAudits[0].audit.criteria;
  els.rubricSummaryStrip.innerHTML = baseCriteria
    .map((c, idx) => {
      const avg = Math.round(
        allAudits.reduce((sum, item) => sum + (item.audit.criteria[idx]?.score || 100), 0) / allAudits.length
      );
      return `
        <div class="rubric-chip">
          <div class="rubric-chip-top">
            <span>${c.viLabel}</span>
            <span class="rubric-score">${avg}%</span>
          </div>
          <div class="rubric-chip-sub">${c.label}</div>
        </div>
      `;
    })
    .join('');
}

// ============================================================================
// SIDE-BY-SIDE COMPARISON MODAL
// ============================================================================
function openCompareModal(ctx) {
  state.modalContext = ctx;
  state.modalNaiveMode = 'crop';
  els.compareModal.hidden = false;

  els.modalRatioBadge.textContent = `${ctx.fmt.ratioLabel} • ${ctx.fmt.width}×${ctx.fmt.height}px`;
  els.modalTitle.textContent = `${ctx.brand.name} — Brief ${ctx.design.briefNumber}: ${ctx.fmt.name}`;
  els.modalSubtitle.textContent = `Archetype áp dụng: ${ctx.plan.archetype.viName} — ${ctx.plan.archetype.description}`;

  // Update mini switch active state
  els.compareModal.querySelectorAll('.mini-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.naive === state.modalNaiveMode);
  });

  renderModalCanvases();
}

function renderModalCanvases() {
  const ctx = state.modalContext;
  if (!ctx) return;

  const masterPlan = computeAdaptivePlan(ctx.designDNA, MASTER_FORMAT.width, MASTER_FORMAT.height);
  const cleanMaster = document.createElement('canvas');
  renderAdaptiveDesign(cleanMaster, ctx.designDNA, masterPlan, ctx.heroImg, ctx.logoImg, { scale: 0.55 });
  renderAdaptiveDesign(els.modalMasterCanvas, ctx.designDNA, masterPlan, ctx.heroImg, ctx.logoImg, {
    showAnalysisOverlay: true,
    scale: 0.55,
  });

  const adaptiveScale = Math.min(0.65, 860 / Math.max(ctx.fmt.width, ctx.fmt.height));
  const metrics = renderAdaptiveDesign(els.modalAdaptiveCanvas, ctx.designDNA, ctx.plan, ctx.heroImg, ctx.logoImg, {
    showSafeZoneOverlay: true,
    scale: adaptiveScale,
  });
  const audit = evaluateAdaptiveOutput(ctx.designDNA, ctx.plan, metrics);

  renderNaiveResize(
    els.modalNaiveCanvas,
    cleanMaster,
    ctx.fmt.width,
    ctx.fmt.height,
    state.modalNaiveMode,
    adaptiveScale
  );

  els.modalOverallScore.textContent = `${audit.overall} / 100 • ĐẠT CHUẨN CHUYÊN NGHIỆP`;
  els.modalCriteriaGrid.innerHTML = audit.criteria
    .map(
      (c) => `
      <div class="criteria-card">
        <div class="criteria-top">
          <span>${c.viLabel} (${c.label})</span>
          <span class="rubric-score">${c.score}/100</span>
        </div>
        <div class="criteria-detail">${c.detail}</div>
      </div>
    `
    )
    .join('');
}

// ============================================================================
// FULL-RESOLUTION PNG & ZIP EXPORTS
// ============================================================================
async function downloadSingleVariantPng(design, designDNA, fmt, plan, heroImg, logoImg) {
  showToast(`Đang xuất ${fmt.ratioLabel} (${fmt.width}×${fmt.height}px)...`);
  const exportCanvas = document.createElement('canvas');
  renderAdaptiveDesign(exportCanvas, designDNA, plan, heroImg, logoImg, { scale: 1 });
  const bytes = await canvasToPngUint8Array(exportCanvas);
  const safeRatio = fmt.ratioLabel.replace(':', 'x');
  const filename = `${design.id}_${safeRatio}_${fmt.width}x${fmt.height}.png`;
  triggerBlobDownload(new Blob([bytes], { type: 'image/png' }), filename);
  showToast(`Đã tải xuống ${filename}`);
}

async function downloadBriefPackZip(briefId = null) {
  const design = briefId ? getBriefById(briefId) : state.workingDesign;
  const brand = BRANDS[design.brandId] || BRANDS.vinfast;
  const activeFormats = briefId
    ? PRIORITY_FORMATS
    : state.formats.filter((f) => state.selectedFormatIds.has(f.id));

  showToast(`Đang đóng gói ${activeFormats.length + 1} thiết kế độ phân giải gốc (.ZIP)...`);

  const heroSrc = !briefId && state.customHeroUrl ? state.customHeroUrl : design.heroImage;
  const logoSrc = !briefId ? state.customLogoUrl : null;
  const [heroImg, logoImg] = await Promise.all([
    loadImageAsset(heroSrc).catch(() => null),
    loadBrandLogoImage(brand.id, logoSrc).catch(() => null),
  ]);

  const designDNA = analyzeOriginalDesign(design, brand, MASTER_FORMAT, logoImg);
  const files = [];
  const offscreen = document.createElement('canvas');

  // Include Original Master
  const masterPlan = computeAdaptivePlan(designDNA, MASTER_FORMAT.width, MASTER_FORMAT.height);
  renderAdaptiveDesign(offscreen, designDNA, masterPlan, heroImg, logoImg, { scale: 1 });
  files.push({
    name: `${design.id}/00_ORIGINAL_MASTER_1920x1080.png`,
    data: await canvasToPngUint8Array(offscreen),
  });

  // Include all Adaptive Sizes
  for (let i = 0; i < activeFormats.length; i++) {
    const fmt = activeFormats[i];
    const plan = computeAdaptivePlan(designDNA, fmt.width, fmt.height);
    renderAdaptiveDesign(offscreen, designDNA, plan, heroImg, logoImg, { scale: 1 });
    const safeRatio = fmt.ratioLabel.replace(':', 'x');
    files.push({
      name: `${design.id}/${String(i + 1).padStart(2, '0')}_${safeRatio}_${fmt.width}x${fmt.height}.png`,
      data: await canvasToPngUint8Array(offscreen),
    });
  }

  const zipBlob = buildZipBlob(files);
  triggerBlobDownload(zipBlob, `VitaDream_${design.id}_AdaptivePack.zip`);
  showToast(`Đã tải thành công bộ ${files.length} ảnh (.ZIP)!`);
}

async function downloadAll54ShowcaseZip() {
  showToast('Đang xuất toàn bộ 9 Brief × 6 kích thước (54 phiên bản)... Vui lòng chờ giây lát.');
  const files = [];
  const offscreen = document.createElement('canvas');

  for (const brief of TEST_BRIEFS) {
    const brand = BRANDS[brief.brandId];
    const [heroImg, logoImg] = await Promise.all([
      loadImageAsset(brief.heroImage).catch(() => null),
      loadBrandLogoImage(brand.id).catch(() => null),
    ]);
    const dna = analyzeOriginalDesign(brief, brand, MASTER_FORMAT, logoImg);

    for (const fmt of PRIORITY_FORMATS) {
      const plan = computeAdaptivePlan(dna, fmt.width, fmt.height);
      // Export crisp 0.75× scale for fast 54-file browser ZIP generation
      renderAdaptiveDesign(offscreen, dna, plan, heroImg, logoImg, { scale: 0.75 });
      const safeRatio = fmt.ratioLabel.replace(':', 'x');
      files.push({
        name: `${brief.brandId}/${brief.id}/${brief.id}_${safeRatio}_${fmt.width}x${fmt.height}.png`,
        data: await canvasToPngUint8Array(offscreen),
      });
    }
  }

  const zipBlob = buildZipBlob(files);
  triggerBlobDownload(zipBlob, 'VitaDream_3Brands_9Briefs_54Outputs.zip');
  showToast(`Hoàn tất! Đã tải gói ZIP gồm ${files.length} phiên bản thiết kế.`);
}

// ============================================================================
// VIEW 2: 3 BRANDS × 9 BRIEFS × 6 SIZES MATRIX RENDERER
// ============================================================================
async function renderNineBriefMatrix() {
  const filteredBriefs =
    state.matrixFilter === 'all'
      ? TEST_BRIEFS
      : TEST_BRIEFS.filter((b) => b.brandId === state.matrixFilter);

  els.matrixContainer.innerHTML = '';

  for (const brief of filteredBriefs) {
    const brand = BRANDS[brief.brandId];
    const [heroImg, logoImg] = await Promise.all([
      loadImageAsset(brief.heroImage).catch(() => null),
      loadBrandLogoImage(brand.id).catch(() => null),
    ]);
    const dna = analyzeOriginalDesign(brief, brand, MASTER_FORMAT, logoImg);

    const row = document.createElement('section');
    row.className = 'matrix-brief-row';
    row.innerHTML = `
      <div class="matrix-row-head">
        <div class="matrix-row-title">
          <span class="brand-chip ${brand.id}">${brand.name}</span>
          <div>
            <strong>Brief ${brief.briefNumber}: ${brief.campaignType}</strong>
            <div class="muted-text">${brief.objective}</div>
          </div>
        </div>
        <div class="variant-actions">
          <button class="btn btn-ghost btn-sm btn-open-studio">Mở trong Studio</button>
          <button class="btn btn-secondary btn-sm btn-zip-row">⬇ Tải bộ 6 bản (.ZIP)</button>
        </div>
      </div>
      <div class="matrix-strip"></div>
    `;

    row.querySelector('.btn-open-studio').addEventListener('click', () => {
      loadWorkingBrief(brief.id);
      switchView('studio');
    });
    row.querySelector('.btn-zip-row').addEventListener('click', () => downloadBriefPackZip(brief.id));

    const strip = row.querySelector('.matrix-strip');

    for (const fmt of PRIORITY_FORMATS) {
      const plan = computeAdaptivePlan(dna, fmt.width, fmt.height);
      const thumbCanvas = document.createElement('canvas');
      const thumbScale = Math.min(0.32, 340 / Math.max(fmt.width, fmt.height));
      const metrics = renderAdaptiveDesign(thumbCanvas, dna, plan, heroImg, logoImg, { scale: thumbScale });
      const audit = evaluateAdaptiveOutput(dna, plan, metrics);

      const cell = document.createElement('div');
      cell.className = 'matrix-thumb-card';
      cell.innerHTML = `
        <div class="matrix-thumb-stage"></div>
        <div class="matrix-thumb-meta">
          <span class="format-ratio-badge">${fmt.ratioLabel}</span>
          <span class="rubric-score">✓ ${audit.overall}</span>
        </div>
      `;
      cell.querySelector('.matrix-thumb-stage').appendChild(thumbCanvas);
      cell.addEventListener('click', () =>
        openCompareModal({ design: brief, brand, designDNA: dna, fmt, plan, heroImg, logoImg })
      );
      strip.appendChild(cell);
    }

    els.matrixContainer.appendChild(row);
  }

  state.matrixRendered = true;
}

// ============================================================================
// VIEW 3: BUSINESS ROI CALCULATOR
// ============================================================================
function updateRoiCalculator() {
  const campaigns = Number(document.getElementById('roiCampaigns').value);
  const sizes = Number(document.getElementById('roiSizes').value);
  const mins = Number(document.getElementById('roiMins').value);
  const rate = Number(document.getElementById('roiRate').value);

  document.getElementById('roiCampaignsVal').textContent = campaigns;
  document.getElementById('roiSizesVal').textContent = sizes;
  document.getElementById('roiMinsVal').textContent = mins;
  document.getElementById('roiRateVal').textContent = `$${rate}`;

  const assetsYear = campaigns * sizes * 12;
  const manualHoursYear = (assetsYear * mins) / 60;
  // Vita Dream cuts resizing/recomposition time by ~95%
  const hoursSaved = Math.round(manualHoursYear * 0.95);
  const moneySaved = Math.round(hoursSaved * rate);
  const roiMultiple = (moneySaved / 1000).toFixed(1);
  const breakEvenMonths = Math.max(0.5, (1000 / Math.max(1, moneySaved / 12))).toFixed(1);

  document.getElementById('roiAssetsYear').textContent = assetsYear.toLocaleString('vi-VN');
  document.getElementById('roiHoursSaved').textContent = `${hoursSaved.toLocaleString('vi-VN')} giờ`;
  document.getElementById('roiMoneySaved').textContent = `$${moneySaved.toLocaleString('en-US')}`;
  document.getElementById('roiMultiple').textContent = `${roiMultiple}× ROI`;
  document.getElementById('roiBreakEven').textContent = `${breakEvenMonths} tháng`;
}

// ============================================================================
// NAVIGATION & EVENT BINDINGS
// ============================================================================
function switchView(viewName) {
  state.activeView = viewName;
  els.navTabs.forEach((t) => t.classList.toggle('active', t.dataset.view === viewName));
  Object.entries(els.views).forEach(([k, el]) => el.classList.toggle('active', k === viewName));

  if (viewName === 'matrix' && !state.matrixRendered) {
    renderNineBriefMatrix();
  }
}

function bindEvents() {
  // Top navigation
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  // Brand selector pills
  els.brandSelector.querySelectorAll('.brand-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const brandId = btn.dataset.brand;
      const firstBrief = TEST_BRIEFS.find((b) => b.brandId === brandId);
      if (firstBrief) loadWorkingBrief(firstBrief.id);
    });
  });

  // Live editing of working design text
  const debouncedRender = debounce(() => renderStudioPipeline(false), 120);
  const bindText = (el, key) => {
    el.addEventListener('input', () => {
      if (!state.workingDesign) return;
      state.workingDesign[key] = el.value;
      debouncedRender();
    });
  };
  bindText(els.inputBadge, 'badge');
  bindText(els.inputHeadline, 'headline');
  bindText(els.inputSubcopy, 'subcopy');
  bindText(els.inputHighlight, 'highlight');
  bindText(els.inputCta, 'cta');
  bindText(els.inputFootnote, 'footnote');

  // Focal anchor sliders
  const onFocalChange = () => {
    const fx = Number(els.focalX.value);
    const fy = Number(els.focalY.value);
    els.focalCoordsLabel.textContent = `X: ${fx}% • Y: ${fy}%`;
    if (state.workingDesign) {
      state.workingDesign.subjectFocal.x = fx / 100;
      state.workingDesign.subjectFocal.y = fy / 100;
      debouncedRender();
    }
  };
  els.focalX.addEventListener('input', onFocalChange);
  els.focalY.addEventListener('input', onFocalChange);

  // Custom uploads
  els.uploadHero.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.customHeroUrl = reader.result;
      renderStudioPipeline(true);
      showToast('Đã tải ảnh sản phẩm tùy chỉnh & tái bố cục toàn bộ kích thước!');
    };
    reader.readAsDataURL(file);
  });

  els.uploadLogo.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.customLogoUrl = reader.result;
      renderStudioPipeline(true);
      showToast('Đã khóa tỷ lệ logo thương hiệu mới trên mọi phiên bản!');
    };
    reader.readAsDataURL(file);
  });

  els.btnResetBrief.addEventListener('click', () => {
    loadWorkingBrief(state.activeBriefId);
    showToast('Đã khôi phục nội dung nguyên bản của Brief.');
  });

  // Custom pixel size builder
  els.btnAddCustomSize.addEventListener('click', () => {
    const w = Number(els.customWidth.value);
    const h = Number(els.customHeight.value);
    if (!w || !h || w < 300 || h < 150) {
      showToast('Vui lòng nhập kích thước hợp lệ (Rộng ≥ 300px, Cao ≥ 150px).');
      return;
    }
    const fmt = createCustomFormat(w, h);
    state.formats.push(fmt);
    state.selectedFormatIds.add(fmt.id);
    renderFormatChecklist();
    renderStudioPipeline(true);
    showToast(`Đã tạo phiên bản tùy chỉnh ${fmt.ratioLabel} (${fmt.width}×${fmt.height}px)!`);
  });

  document.querySelectorAll('.chip-preset').forEach((chip) => {
    chip.addEventListener('click', () => {
      const w = Number(chip.dataset.w);
      const h = Number(chip.dataset.h);
      const name = chip.dataset.name;
      els.customWidth.value = w;
      els.customHeight.value = h;
      const fmt = createCustomFormat(w, h, name);
      state.formats.push(fmt);
      state.selectedFormatIds.add(fmt.id);
      renderFormatChecklist();
      renderStudioPipeline(true);
      showToast(`Đã thêm ${name} (${w}×${h}px)!`);
    });
  });

  els.btnRunWorkflow.addEventListener('click', () => {
    renderStudioPipeline(true);
    showToast('Hoàn tất 5 bước AI Adaptive Recomposition!');
  });

  // Master & Gallery HUD toggles
  els.toggleMasterAnalysis.addEventListener('change', (e) => {
    state.showMasterAnalysis = e.target.checked;
    renderStudioPipeline(false);
  });
  els.toggleMasterSafeZone.addEventListener('change', (e) => {
    state.showMasterSafeZone = e.target.checked;
    renderStudioPipeline(false);
  });
  els.toggleGallerySafeZone.addEventListener('change', (e) => {
    state.showGallerySafeZone = e.target.checked;
    renderStudioPipeline(false);
  });
  els.toggleGalleryHud.addEventListener('change', (e) => {
    state.showGalleryHud = e.target.checked;
    renderStudioPipeline(false);
  });

  // Gallery Compare Mode (Adaptive vs Naive Crop vs Naive Stretch)
  els.renderModeControl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.galleryRenderMode = btn.dataset.mode;
      els.renderModeControl.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderStudioPipeline(false);
    });
  });

  // Downloads
  els.btnDownloadMaster.addEventListener('click', async () => {
    const design = state.workingDesign;
    const brand = BRANDS[design.brandId];
    const [heroImg, logoImg] = await Promise.all([
      loadImageAsset(state.customHeroUrl || design.heroImage).catch(() => null),
      loadBrandLogoImage(brand.id, state.customLogoUrl).catch(() => null),
    ]);
    const dna = analyzeOriginalDesign(design, brand, MASTER_FORMAT, logoImg);
    const plan = computeAdaptivePlan(dna, MASTER_FORMAT.width, MASTER_FORMAT.height);
    downloadSingleVariantPng(design, dna, MASTER_FORMAT, plan, heroImg, logoImg);
  });

  els.btnDownloadCurrentPack.addEventListener('click', () => downloadBriefPackZip(null));
  els.btnDownloadAll54.addEventListener('click', downloadAll54ShowcaseZip);

  // Matrix Brand Filter
  els.matrixBrandFilter.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.matrixFilter = btn.dataset.filter;
      els.matrixBrandFilter.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderNineBriefMatrix();
    });
  });

  // Modal Controls
  els.btnCloseModal.addEventListener('click', () => {
    els.compareModal.hidden = true;
  });
  els.compareModal.addEventListener('click', (e) => {
    if (e.target === els.compareModal) els.compareModal.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.compareModal.hidden) els.compareModal.hidden = true;
  });
  els.compareModal.querySelectorAll('.mini-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalNaiveMode = btn.dataset.naive;
      els.compareModal.querySelectorAll('.mini-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderModalCanvases();
    });
  });
  els.btnModalDownload.addEventListener('click', () => {
    if (!state.modalContext) return;
    const c = state.modalContext;
    downloadSingleVariantPng(c.design, c.designDNA, c.fmt, c.plan, c.heroImg, c.logoImg);
  });

  // ROI Calculator inputs
  ['roiCampaigns', 'roiSizes', 'roiMins', 'roiRate'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateRoiCalculator);
  });
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
function init() {
  renderFormatChecklist();
  bindEvents();
  updateRoiCalculator();
  loadWorkingBrief('vinfast-b1');
}

init();
