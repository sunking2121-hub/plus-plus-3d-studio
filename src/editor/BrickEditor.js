import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  BRICK_COLORS,
  createPlusPlusMesh,
  getPlusPlusGeometry,
  getPlusPlusSvg,
} from '../three/PlusPlusBrick.js';

const ORIENTATIONS = [
  { id: 'front-h', label: '正面橫', rot: [0, 0, 0], defaultY: 1.5 },
  { id: 'front-v', label: '正面直', rot: [0, 0, 90], defaultY: 2.5 },
  { id: 'side-h', label: '側面橫', rot: [0, 90, 0], defaultY: 1.5 },
  { id: 'side-v', label: '側面直', rot: [0, 90, 90], defaultY: 2.5 },
  { id: 'flat-h', label: '平放橫', rot: [90, 0, 0], defaultY: 0.5 },
  { id: 'flat-v', label: '平放直', rot: [90, 0, 90], defaultY: 0.5 },
];

export class BrickEditor {
  constructor({ onSaveModel, onClose }) {
    this.onSaveModel = onSaveModel;
    this.onClose = onClose;

    this.isOpen = false;
    this.selectedColor = 'red';
    this.orientationIdx = 0;
    this.layerY = 1.5;
    this.eraseMode = false;
    this.currentStepIdx = 0;

    this.modelDraft = this._createEmptyDraft();

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.placedGroup = null;
    this.ghostMesh = null;
    this.planeMesh = null;
    this.gridHelper = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = null;

    this.refZoom = 1;

    this._bindDOM();
  }

  _createEmptyDraft() {
    return {
      id: `custom-${Date.now()}`,
      title: '我的新作品',
      emoji: '🧩',
      difficulty: '自訂作品',
      description: '使用 3D 積木編輯器建立的作品。',
      steps: [
        {
          step: 1,
          group: 'main',
          tip: '跟著 3D 圖示拼出第 1 步！',
          pieces: [],
        },
      ],
    };
  }

  _bindDOM() {
    this.elModal = document.getElementById('editorModal');
    this.elCanvasWrap = document.getElementById('editorCanvasWrap');
    this.elTitle = document.getElementById('edTitle');
    this.elEmoji = document.getElementById('edEmoji');
    this.elStepTip = document.getElementById('edStepTip');
    this.elStepList = document.getElementById('edStepList');
    this.elColorPalette = document.getElementById('edColorPalette');
    this.elOrientList = document.getElementById('edOrientList');
    this.elLayerYLabel = document.getElementById('edLayerYLabel');
    this.elBtnErase = document.getElementById('edBtnErase');
    this.elPieceCount = document.getElementById('edPieceCount');

    // Reference image controls
    this.elRefInput = document.getElementById('edRefImageInput');
    this.elRefImg = document.getElementById('edRefImage');
    this.elRefEmpty = document.getElementById('edRefEmpty');
    this.elRefZoomLabel = document.getElementById('edRefZoomLabel');

    document
      .getElementById('edBtnClose')
      .addEventListener('click', () => this.close());
    document
      .getElementById('edBtnNewBlank')
      .addEventListener('click', () => {
        this.modelDraft = this._createEmptyDraft();
        this.currentStepIdx = 0;
        this._syncFormFromDraft();
        this._rebuildSceneMeshes();
      });

    document
      .getElementById('edBtnAddStep')
      .addEventListener('click', () => this._addStep());
    document
      .getElementById('edBtnUndo')
      .addEventListener('click', () => this._undoLastPiece());
    document
      .getElementById('edBtnSave')
      .addEventListener('click', () => this._handleSave());

    document.getElementById('edBtnLayerDown').addEventListener('click', () => {
      this._setLayerY(Math.max(0.5, this.layerY - 1.0));
    });
    document.getElementById('edBtnLayerUp').addEventListener('click', () => {
      this._setLayerY(Math.min(30, this.layerY + 1.0));
    });

    this.elBtnErase.addEventListener('click', () => {
      this.eraseMode = !this.eraseMode;
      this.elBtnErase.classList.toggle('active', this.eraseMode);
      if (this.ghostMesh) this.ghostMesh.visible = !this.eraseMode;
    });

    this.elTitle.addEventListener('input', () => {
      this.modelDraft.title = this.elTitle.value.trim() || '我的新作品';
    });
    this.elEmoji.addEventListener('input', () => {
      this.modelDraft.emoji = this.elEmoji.value.trim() || '🧩';
    });
    this.elStepTip.addEventListener('input', () => {
      this.modelDraft.steps[this.currentStepIdx].tip = this.elStepTip.value;
    });

    // Reference image upload & zoom
    this.elRefInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      this.elRefImg.src = url;
      this.elRefImg.classList.remove('hidden');
      this.elRefEmpty.classList.add('hidden');
      this.refZoom = 1;
      this._applyRefZoom();
    });

    document.getElementById('edRefZoomIn').addEventListener('click', () => {
      this.refZoom = Math.min(2.6, +(this.refZoom + 0.25).toFixed(2));
      this._applyRefZoom();
    });
    document.getElementById('edRefZoomOut').addEventListener('click', () => {
      this.refZoom = Math.max(0.5, +(this.refZoom - 0.25).toFixed(2));
      this._applyRefZoom();
    });

    this._renderColorPalette();
    this._renderOrientations();
  }

  _applyRefZoom() {
    this.elRefImg.style.transform = `scale(${this.refZoom})`;
    this.elRefZoomLabel.textContent = `${Math.round(this.refZoom * 100)}%`;
  }

  _renderColorPalette() {
    this.elColorPalette.innerHTML = '';
    Object.entries(BRICK_COLORS).forEach(([key, info]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-color-btn';
      if (key === this.selectedColor) btn.classList.add('active');
      btn.title = info.label;
      btn.innerHTML = `${getPlusPlusSvg(key, 32)}<span>${info.label}</span>`;
      btn.addEventListener('click', () => {
        this.selectedColor = key;
        this.eraseMode = false;
        this.elBtnErase.classList.remove('active');
        this._renderColorPalette();
        this._updateGhostAppearance();
      });
      this.elColorPalette.appendChild(btn);
    });
  }

  _renderOrientations() {
    this.elOrientList.innerHTML = '';
    ORIENTATIONS.forEach((o, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-orient-btn';
      if (idx === this.orientationIdx) btn.classList.add('active');
      btn.textContent = o.label;
      btn.addEventListener('click', () => {
        this.orientationIdx = idx;
        this._renderOrientations();
        this._updateGhostAppearance();
      });
      this.elOrientList.appendChild(btn);
    });
  }

  _setLayerY(val) {
    this.layerY = val;
    this.elLayerYLabel.textContent = `高度 Y: ${this.layerY.toFixed(1)}`;
    if (this.planeMesh) this.planeMesh.position.y = this.layerY;
    if (this.gridHelper) this.gridHelper.position.y = this.layerY + 0.01;
  }

  open() {
    this.isOpen = true;
    this.elModal.classList.remove('hidden');
    if (!this.renderer) {
      this._initThree();
    }
    this._syncFormFromDraft();
    this._rebuildSceneMeshes();
    this._handleResize();
  }

  close() {
    this.isOpen = false;
    this.elModal.classList.add('hidden');
    if (this.onClose) this.onClose();
  }

  _initThree() {
    const w = this.elCanvasWrap.clientWidth || 520;
    const h = this.elCanvasWrap.clientHeight || 460;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#fffdf9');

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 200);
    this.camera.position.set(14, 15, 18);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.elCanvasWrap.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 3, 0);

    const hemi = new THREE.HemisphereLight('#ffffff', '#ffe7cc', 0.9);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight('#ffffff', 1.2);
    dir.position.set(12, 24, 16);
    this.scene.add(dir);

    this.placedGroup = new THREE.Group();
    this.scene.add(this.placedGroup);

    // Build plane for raycasting
    const planeGeom = new THREE.PlaneGeometry(32, 32);
    planeGeom.rotateX(-Math.PI / 2);
    const planeMat = new THREE.MeshBasicMaterial({
      color: '#ffecd1',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    this.planeMesh = new THREE.Mesh(planeGeom, planeMat);
    this.planeMesh.position.y = this.layerY;
    this.scene.add(this.planeMesh);

    this.gridHelper = new THREE.GridHelper(32, 32, '#d8b48a', '#f0dec6');
    this.gridHelper.position.y = this.layerY + 0.01;
    this.scene.add(this.gridHelper);

    // Ghost preview brick
    const ghostMat = new THREE.MeshStandardMaterial({
      color: BRICK_COLORS[this.selectedColor].hex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.ghostMesh = new THREE.Mesh(getPlusPlusGeometry(), ghostMat);
    this.ghostMesh.visible = false;
    this.scene.add(this.ghostMesh);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', (e) => this._onPointerMove(e));
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('pointerup', (e) => this._onPointerUp(e));

    window.addEventListener('resize', () => this._handleResize());
    this._animate();
  }

  _handleResize() {
    if (!this.renderer || !this.isOpen) return;
    const w = this.elCanvasWrap.clientWidth;
    const h = this.elCanvasWrap.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _updateGhostAppearance() {
    if (!this.ghostMesh) return;
    const palette = BRICK_COLORS[this.selectedColor] || BRICK_COLORS.red;
    this.ghostMesh.material.color.set(palette.hex);
    const rot = ORIENTATIONS[this.orientationIdx].rot;
    this.ghostMesh.rotation.set(
      THREE.MathUtils.degToRad(rot[0]),
      THREE.MathUtils.degToRad(rot[1]),
      THREE.MathUtils.degToRad(rot[2])
    );
  }

  _getRayHit(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.eraseMode) {
      const hits = this.raycaster.intersectObjects(this.placedGroup.children, false);
      return { type: 'erase', hit: hits[0] || null };
    }

    const planeHits = this.raycaster.intersectObject(this.planeMesh, false);
    if (planeHits.length > 0) {
      const pt = planeHits[0].point;
      const snapX = Math.round(pt.x * 2) / 2;
      const snapZ = Math.round(pt.z * 2) / 2;
      return { type: 'place', pos: [snapX, this.layerY, snapZ] };
    }
    return null;
  }

  _onPointerMove(e) {
    if (!this.ghostMesh || this.eraseMode) return;
    const res = this._getRayHit(e);
    if (res && res.type === 'place') {
      this._updateGhostAppearance();
      this.ghostMesh.position.set(res.pos[0], res.pos[1], res.pos[2]);
      this.ghostMesh.visible = true;
    } else {
      this.ghostMesh.visible = false;
    }
  }

  _onPointerUp(e) {
    if (!this.pointerDownPos) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    // Ignore drags (camera orbit)
    if (Math.hypot(dx, dy) > 6) return;

    const res = this._getRayHit(e);
    if (!res) return;

    const stepData = this.modelDraft.steps[this.currentStepIdx];
    if (res.type === 'erase' && res.hit) {
      const meta = res.hit.object.userData;
      if (meta && meta.stepIdx === this.currentStepIdx) {
        stepData.pieces.splice(meta.pieceIdx, 1);
        this._rebuildSceneMeshes();
        this._syncFormFromDraft();
      }
    } else if (res.type === 'place') {
      const rot = ORIENTATIONS[this.orientationIdx].rot;
      stepData.pieces.push({
        color: this.selectedColor,
        pos: res.pos,
        rot: [...rot],
        enterOffset: [0, 2.5, 0],
      });
      this._rebuildSceneMeshes();
      this._syncFormFromDraft();
    }
  }

  _undoLastPiece() {
    const stepData = this.modelDraft.steps[this.currentStepIdx];
    if (stepData.pieces.length > 0) {
      stepData.pieces.pop();
      this._rebuildSceneMeshes();
      this._syncFormFromDraft();
    }
  }

  _addStep() {
    const nextNum = this.modelDraft.steps.length + 1;
    this.modelDraft.steps.push({
      step: nextNum,
      group: 'main',
      tip: `繼續拼出第 ${nextNum} 步！`,
      pieces: [],
    });
    this.currentStepIdx = this.modelDraft.steps.length - 1;
    this._syncFormFromDraft();
    this._rebuildSceneMeshes();
  }

  _syncFormFromDraft() {
    this.elTitle.value = this.modelDraft.title;
    this.elEmoji.value = this.modelDraft.emoji;
    const stepData = this.modelDraft.steps[this.currentStepIdx];
    this.elStepTip.value = stepData.tip || '';
    this.elPieceCount.textContent = `本步已放 ${stepData.pieces.length} 片`;

    this.elStepList.innerHTML = '';
    this.modelDraft.steps.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-step-btn';
      if (idx === this.currentStepIdx) btn.classList.add('active');
      btn.textContent = `第 ${s.step} 步 (${s.pieces.length})`;
      btn.addEventListener('click', () => {
        this.currentStepIdx = idx;
        this._syncFormFromDraft();
        this._rebuildSceneMeshes();
      });
      this.elStepList.appendChild(btn);
    });
  }

  _rebuildSceneMeshes() {
    if (!this.placedGroup) return;
    while (this.placedGroup.children.length > 0) {
      this.placedGroup.remove(this.placedGroup.children[0]);
    }

    for (let sIdx = 0; sIdx <= this.currentStepIdx; sIdx++) {
      const s = this.modelDraft.steps[sIdx];
      const isCurrent = sIdx === this.currentStepIdx;
      s.pieces.forEach((p, pIdx) => {
        const mesh = createPlusPlusMesh(p);
        if (!isCurrent) {
          mesh.material.transparent = true;
          mesh.material.opacity = 0.72;
        }
        mesh.userData.stepIdx = sIdx;
        mesh.userData.pieceIdx = pIdx;
        this.placedGroup.add(mesh);
      });
    }
  }

  _handleSave() {
    // Filter out completely empty trailing steps unless only 1 step
    const nonEmpty = this.modelDraft.steps.filter((s) => s.pieces.length > 0);
    if (nonEmpty.length === 0) {
      alert('請先在 3D 畫面上放上至少 1 顆積木再存檔喔！');
      return;
    }
    const saved = {
      ...this.modelDraft,
      id: `custom-${Date.now()}`,
      subtitle: `${this.modelDraft.title} · ${nonEmpty.length} 步驟`,
      steps: nonEmpty.map((s, idx) => ({ ...s, step: idx + 1 })),
    };
    if (this.onSaveModel) {
      this.onSaveModel(saved);
    }
    this.close();
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (!this.isOpen || !this.renderer) return;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
