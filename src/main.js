import {
  BUILTIN_MODELS,
  expandModelSteps,
  getStepPartsSummary,
} from './models/index.js';
import { BRICK_COLORS, getPlusPlusSvg } from './three/PlusPlusBrick.js';
import { SceneViewer } from './three/SceneViewer.js';
import {
  generateSingleStepJpg,
  generateA4SheetPages,
  triggerDownload,
} from './export/PrintExporter.js';
import { BrickEditor } from './editor/BrickEditor.js';

const STORAGE_KEY = 'pp3d_custom_models_v1';

const GROUP_LABELS = {
  body: '身體部分',
  head: '頭部（分開拼裝）',
  all: '合體完成！',
  main: '主體結構',
};

class App {
  constructor() {
    this.customModels = this._loadCustomModels();
    this.models = [...BUILTIN_MODELS, ...this.customModels];
    this.slowMode = true;
    this.rawModel = this.models[0];
    this.currentModel = this.slowMode
      ? expandModelSteps(this.rawModel, 1)
      : this.rawModel;
    this.currentStepIndex = 0;
    this.soundEnabled = true;
    this.exportMode = 'single';
    this.cachedExportItems = [];

    this.viewer = new SceneViewer(document.getElementById('canvasContainer'));
    this.editor = new BrickEditor({
      onSaveModel: (newModel) => this._saveCustomModel(newModel),
    });

    this._bindElements();
    this._bindEvents();
    this._populateModelSelect();
    this._loadModel(this.currentModel.id);
  }

  _bindElements() {
    this.elModelSelect = document.getElementById('modelSelect');
    this.elStepBadge = document.getElementById('stepBadge');
    this.elGroupBadge = document.getElementById('groupBadge');
    this.elTipBubble = document.getElementById('tipBubble');
    this.elPartsList = document.getElementById('partsList');
    this.elTotalPiecesTag = document.getElementById('totalPiecesTag');
    this.elStepDots = document.getElementById('stepDots');
    this.elProgressPercent = document.getElementById('progressPercent');
    this.elBtnPrev = document.getElementById('btnPrev');
    this.elBtnNext = document.getElementById('btnNext');
    this.elBtnReplay = document.getElementById('btnReplay');
    this.elBtnSlowMode = document.getElementById('btnSlowMode');
    this.elBtnAutoRotate = document.getElementById('btnAutoRotate');
    this.elBtnSoundToggle = document.getElementById('btnSoundToggle');

    // Export modal
    this.elExportModal = document.getElementById('exportModal');
    this.elExportPreviewArea = document.getElementById('exportPreviewArea');
    this.elBtnDownloadExport = document.getElementById('btnDownloadExport');

    // Import modal
    this.elImportModal = document.getElementById('importModal');
    this.elImportStatus = document.getElementById('importStatus');
  }

  _bindEvents() {
    this.elModelSelect.addEventListener('change', (e) => {
      this._loadModel(e.target.value);
    });

    this.elBtnPrev.addEventListener('click', () => this.prevStep());
    this.elBtnNext.addEventListener('click', () => this.nextStep());
    this.elBtnReplay.addEventListener('click', () => {
      this._playTone(520, 0.08);
      this.viewer.replayStepAnimation();
    });

    this.elBtnSlowMode.addEventListener('click', () => {
      this.slowMode = !this.slowMode;
      this.elBtnSlowMode.textContent = this.slowMode
        ? '🐢 每次 1 片：開'
        : '📋 標準步驟';
      this.elBtnSlowMode.classList.toggle('active', this.slowMode);
      this._loadModel(this.rawModel.id);
    });

    this.elBtnAutoRotate.addEventListener('click', () => {
      const next = !this.viewer.autoRotate;
      this.viewer.setAutoRotate(next);
      this.elBtnAutoRotate.classList.toggle('active', next);
    });

    this.elBtnSoundToggle.addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      this.elBtnSoundToggle.textContent = this.soundEnabled ? '🔊' : '🔇';
    });

    document.querySelectorAll('.cam-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.viewer.frameModel(btn.dataset.preset);
      });
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (!this.elExportModal.classList.contains('hidden')) return;
      if (e.key === 'ArrowRight') this.nextStep();
      if (e.key === 'ArrowLeft') this.prevStep();
    });

    // Export modal events
    document.getElementById('btnExportModal').addEventListener('click', () => {
      this._openExportModal();
    });
    document.getElementById('btnCloseExport').addEventListener('click', () => {
      this.elExportModal.classList.add('hidden');
    });
    document.getElementById('exportBackdrop').addEventListener('click', () => {
      this.elExportModal.classList.add('hidden');
    });

    document.querySelectorAll('.export-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document
          .querySelectorAll('.export-mode-btn')
          .forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.exportMode = btn.dataset.mode;
        this._renderExportPreview();
      });
    });

    this.elBtnDownloadExport.addEventListener('click', () => {
      this._downloadCurrentExport();
    });

    // Editor modal
    document.getElementById('btnOpenEditor').addEventListener('click', () => {
      this.editor.open();
    });

    // Import modal events
    document.getElementById('btnImportModel').addEventListener('click', () => {
      this.elImportStatus.textContent = '';
      this.elImportModal.classList.remove('hidden');
    });
    document.getElementById('btnCloseImport').addEventListener('click', () => {
      this.elImportModal.classList.add('hidden');
    });
    document.getElementById('importBackdrop').addEventListener('click', () => {
      this.elImportModal.classList.add('hidden');
    });

    document
      .getElementById('btnDownloadTemplate')
      .addEventListener('click', () => {
        const json = JSON.stringify(this.models[0], null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `${this.models[0].id}-template.json`);
        URL.revokeObjectURL(url);
      });

    document
      .getElementById('fileImportJson')
      .addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          if (!parsed.id || !parsed.title || !Array.isArray(parsed.steps)) {
            throw new Error('JSON 缺少 id、title 或 steps 欄位');
          }
          const existingIdx = this.models.findIndex((m) => m.id === parsed.id);
          if (existingIdx >= 0) {
            this.models[existingIdx] = parsed;
          } else {
            this.models.push(parsed);
          }
          this._populateModelSelect();
          this._loadModel(parsed.id);
          this.elImportStatus.textContent = `✅ 已成功載入「${parsed.title}」！`;
          setTimeout(() => this.elImportModal.classList.add('hidden'), 900);
        } catch (err) {
          this.elImportStatus.textContent = `❌ 匯入失敗：${err.message}`;
        }
        e.target.value = '';
      });
  }

  _loadCustomModels() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _saveCustomModel(newModel) {
    this.customModels.push(newModel);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.customModels));
    } catch {
      // Ignore storage quota errors
    }
    this.models = [...BUILTIN_MODELS, ...this.customModels];
    this._populateModelSelect();
    this._loadModel(newModel.id);
  }

  _populateModelSelect() {
    this.elModelSelect.innerHTML = '';
    for (const m of this.models) {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.emoji || '🧱'} ${m.title} (${m.steps.length} 步)`;
      this.elModelSelect.appendChild(opt);
    }
    this.elModelSelect.value = this.currentModel.id;
  }

  _loadModel(modelId) {
    const found = this.models.find((m) => m.id === modelId) || this.models[0];
    this.rawModel = found;
    this.currentModel = this.slowMode ? expandModelSteps(found, 1) : found;
    this.elModelSelect.value = found.id;
    this.currentStepIndex = 0;
    this.viewer.setModel(this.currentModel, 0);
    this._updateUI();
  }

  prevStep() {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      this.viewer.showStep(this.currentStepIndex);
      this._playTone(440, 0.08);
      this._updateUI();
    }
  }

  nextStep() {
    const lastIdx = this.currentModel.steps.length - 1;
    if (this.currentStepIndex < lastIdx) {
      this.currentStepIndex++;
      this.viewer.showStep(this.currentStepIndex);
      if (this.currentStepIndex === lastIdx) {
        this._playCelebration();
        this._launchConfetti();
      } else {
        this._playTone(620, 0.09);
      }
      this._updateUI();
    } else {
      this._playCelebration();
      this._launchConfetti();
    }
  }

  _updateUI() {
    const steps = this.currentModel.steps;
    const stepData = steps[this.currentStepIndex];
    const totalSteps = steps.length;
    const isLast = this.currentStepIndex === totalSteps - 1;

    this.elStepBadge.textContent = `第 ${stepData.step} / ${totalSteps} 步`;
    this.elGroupBadge.textContent =
      GROUP_LABELS[stepData.group] || stepData.group || '拼裝中';
    this.elTipBubble.textContent = `💡 ${stepData.tip}`;

    // Parts list
    const parts = getStepPartsSummary(stepData);
    const totalCount = (stepData.pieces || []).length;
    this.elTotalPiecesTag.textContent =
      totalCount > 0 ? `共 ${totalCount} 片` : '合體步驟';

    this.elPartsList.innerHTML = '';
    if (parts.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'parts-empty';
      empty.textContent = '🎉 把做好的頭和身體合體在一起就完成啦！';
      this.elPartsList.appendChild(empty);
    } else {
      for (const part of parts) {
        const palette = BRICK_COLORS[part.color] || BRICK_COLORS.red;
        const item = document.createElement('div');
        item.className = 'part-item';
        item.innerHTML = `
          <div class="part-left">
            ${getPlusPlusSvg(part.color, 44)}
            <span class="part-label">${palette.label}</span>
          </div>
          <span class="part-count">× ${part.count}</span>
        `;
        this.elPartsList.appendChild(item);
      }
    }

    // Step dots
    this.elStepDots.innerHTML = '';
    steps.forEach((s, idx) => {
      const dot = document.createElement('button');
      dot.className = 'step-dot';
      if (idx < this.currentStepIndex) dot.classList.add('done');
      if (idx === this.currentStepIndex) dot.classList.add('active');
      dot.textContent = s.step;
      dot.addEventListener('click', () => {
        this.currentStepIndex = idx;
        this.viewer.showStep(idx);
        this._playTone(540, 0.07);
        this._updateUI();
      });
      this.elStepDots.appendChild(dot);
    });

    const pct = Math.round(((this.currentStepIndex + 1) / totalSteps) * 100);
    this.elProgressPercent.textContent = `${pct}%`;

    this.elBtnPrev.disabled = this.currentStepIndex === 0;
    this.elBtnNext.textContent = isLast ? '🎉 完成作品！' : '下一步 ➡️';
    this.elBtnNext.classList.toggle('finish', isLast);
  }

  async _openExportModal() {
    this.elExportModal.classList.remove('hidden');
    await this._renderExportPreview();
  }

  async _renderExportPreview() {
    this.cachedExportItems = [];
    this.elExportPreviewArea.innerHTML =
      '<div class="preview-placeholder">⏳ 正在為您渲染 300 DPI 高解析度列印圖檔...</div>';
    this.elBtnDownloadExport.disabled = true;

    await new Promise((r) => setTimeout(r, 40));

    if (this.exportMode === 'single') {
      const item = await generateSingleStepJpg(
        this.currentModel,
        this.currentStepIndex
      );
      this.cachedExportItems = [item];
      this.elExportPreviewArea.innerHTML = `
        <div class="preview-page-label">預覽：${item.filename}（3508 × 2480 px 高解析 JPG）</div>
        <img src="${item.dataUrl}" alt="單步圖卡預覽" />
      `;
      this.elBtnDownloadExport.textContent = '⬇️ 下載這一步的高解析 JPG';
    } else if (this.exportMode === 'a4') {
      const pages = await generateA4SheetPages(this.currentModel, 8);
      this.cachedExportItems = pages;
      this.elExportPreviewArea.innerHTML = '';
      for (const page of pages) {
        const label = document.createElement('div');
        label.className = 'preview-page-label';
        label.textContent = `第 ${page.pageNumber} / ${page.totalPages} 頁（${page.filename} · 3508 × 2480 px）`;
        const img = document.createElement('img');
        img.src = page.dataUrl;
        img.alt = `A4 總覽第 ${page.pageNumber} 頁`;
        this.elExportPreviewArea.appendChild(label);
        this.elExportPreviewArea.appendChild(img);
      }
      this.elBtnDownloadExport.textContent = `⬇️ 下載全部 ${pages.length} 頁 A4 高解析 JPG`;
    } else if (this.exportMode === 'all-single') {
      const previewItem = await generateSingleStepJpg(this.currentModel, 0);
      this.elExportPreviewArea.innerHTML = `
        <div class="preview-page-label">點擊下方按鈕將依序產生並下載全部 ${this.currentModel.steps.length} 個步驟的單張大圖卡 (3508 × 2480 px JPG)</div>
        <img src="${previewItem.dataUrl}" alt="第 1 步範例預覽" />
      `;
      this.elBtnDownloadExport.textContent = `⬇️ 一次下載全部 ${this.currentModel.steps.length} 張單步 JPG`;
    }

    this.elBtnDownloadExport.disabled = false;
  }

  async _downloadCurrentExport() {
    if (this.exportMode === 'all-single') {
      this.elBtnDownloadExport.disabled = true;
      for (let i = 0; i < this.currentModel.steps.length; i++) {
        this.elBtnDownloadExport.textContent = `⏳ 正在匯出第 ${i + 1} / ${this.currentModel.steps.length} 張...`;
        const item = await generateSingleStepJpg(this.currentModel, i);
        triggerDownload(item.dataUrl, item.filename);
        await new Promise((r) => setTimeout(r, 180));
      }
      this.elBtnDownloadExport.disabled = false;
      this.elBtnDownloadExport.textContent = `✅ 已下載全部 ${this.currentModel.steps.length} 張！`;
      return;
    }

    for (const item of this.cachedExportItems) {
      triggerDownload(item.dataUrl, item.filename);
      await new Promise((r) => setTimeout(r, 160));
    }
  }

  _playTone(freq, duration = 0.08) {
    if (!this.soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio errors when autoplay is restricted
    }
  }

  _playCelebration() {
    if (!this.soundEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this._playTone(f, 0.18), idx * 90);
    });
  }

  _launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#e63946', '#ffb703', '#2ec4b6', '#2574d8', '#eb6b9e'];
    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
    }));

    let frames = 0;
    const tick = () => {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (frames < 110) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    tick();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new App();
});
