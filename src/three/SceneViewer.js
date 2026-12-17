import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createPlusPlusMesh } from './PlusPlusBrick.js';

export class SceneViewer {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#fffaf2');

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 200);
    this.camera.position.set(16, 15, 22);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 60;
    this.controls.target.set(0, 8, 0);

    this._setupLights();
    this._setupGround();

    this.modelGroup = new THREE.Group();
    this.scene.add(this.modelGroup);

    this.currentModel = null;
    this.currentStepIndex = 0;
    this.activeAnimations = [];
    this.lastGroup = null;
    this.autoRotate = false;

    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);

    this._animate();
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight('#ffffff', '#ffe7cc', 0.85);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.25);
    dirLight.position.set(14, 28, 18);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 70;
    const d = 18;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#e6f2ff', 0.45);
    fillLight.position.set(-16, 10, -14);
    this.scene.add(fillLight);
  }

  _setupGround() {
    const floorGeom = new THREE.CircleGeometry(22, 48);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(32, 32, '#eadbc8', '#f3e8da');
    grid.position.y = -0.02;
    this.scene.add(grid);
  }

  _handleResize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  setAutoRotate(enabled) {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = 2.0;
  }

  setModel(model, stepIndex = 0) {
    this.currentModel = model;
    this.lastGroup = null;
    this.showStep(stepIndex, true);
  }

  showStep(stepIndex, forceReframe = false) {
    if (!this.currentModel) return;
    const prevStep = this.currentStepIndex;
    this.currentStepIndex = Math.max(
      0,
      Math.min(stepIndex, this.currentModel.steps.length - 1)
    );

    // Clear existing meshes
    while (this.modelGroup.children.length > 0) {
      const child = this.modelGroup.children[0];
      this.modelGroup.remove(child);
    }
    this.activeAnimations = [];

    const steps = this.currentModel.steps;
    const activeStepData = steps[this.currentStepIndex];
    const activeGroup = activeStepData.group || 'main';

    const newMeshes = [];
    const mergeMeshes = [];

    for (let i = 0; i <= this.currentStepIndex; i++) {
      const s = steps[i];
      const stepGroup = s.group || 'main';
      const isCurrentStep = i === this.currentStepIndex;

      // In sub-assembly mode (e.g. 'head'), hide 'body' until 'all'
      if (activeGroup !== 'all' && stepGroup !== activeGroup) {
        continue;
      }

      for (const piece of s.pieces || []) {
        const mesh = createPlusPlusMesh(piece);
        this.modelGroup.add(mesh);

        if (isCurrentStep) {
          newMeshes.push({ mesh, piece });
        } else if (
          activeStepData.mergeGroup &&
          stepGroup === activeStepData.mergeGroup
        ) {
          mergeMeshes.push(mesh);
        }
      }
    }

    // Animate newly added pieces
    const now = performance.now();
    for (const { mesh, piece } of newMeshes) {
      const offset = piece.enterOffset || [0, 2.2, 0];
      const startPos = mesh.userData.basePos
        .clone()
        .add(new THREE.Vector3(offset[0], offset[1], offset[2]));
      mesh.position.copy(startPos);
      this.activeAnimations.push({
        mesh,
        startPos,
        endPos: mesh.userData.basePos.clone(),
        startTime: now,
        duration: 620,
        highlight: true,
      });
    }

    // Animate mergeGroup (e.g. Step 16 Head sliding onto Body)
    if (activeStepData.mergeGroup && mergeMeshes.length > 0) {
      const offset = activeStepData.enterOffset || [0, 4, 0];
      const offsetVec = new THREE.Vector3(offset[0], offset[1], offset[2]);
      for (const mesh of mergeMeshes) {
        const startPos = mesh.userData.basePos.clone().add(offsetVec);
        mesh.position.copy(startPos);
        this.activeAnimations.push({
          mesh,
          startPos,
          endPos: mesh.userData.basePos.clone(),
          startTime: now,
          duration: 850,
          highlight: true,
        });
      }
    }

    const jumpedSteps = Math.abs(this.currentStepIndex - prevStep) > 1;
    if (forceReframe || this.lastGroup !== activeGroup || jumpedSteps) {
      this.frameModel();
      this.lastGroup = activeGroup;
    }
  }

  replayStepAnimation() {
    this.showStep(this.currentStepIndex, false);
  }

  frameModel(preset = 'iso') {
    if (this.modelGroup.children.length === 0) return;

    // Temporarily compute bounding box using basePos so animation offset doesn't skew center
    const box = new THREE.Box3();
    for (const child of this.modelGroup.children) {
      const p = child.userData.basePos || child.position;
      box.expandByPoint(
        new THREE.Vector3(p.x - 2.5, p.y - 2.5, p.z - 2.5)
      );
      box.expandByPoint(
        new THREE.Vector3(p.x + 2.5, p.y + 2.5, p.z + 2.5)
      );
    }

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z, 8);
    const dist = maxDim * 1.65;

    this.controls.target.copy(center);

    switch (preset) {
      case 'front':
        this.camera.position.set(center.x, center.y + maxDim * 0.1, center.z + dist);
        break;
      case 'back':
        this.camera.position.set(center.x, center.y + maxDim * 0.1, center.z - dist);
        break;
      case 'left':
        this.camera.position.set(center.x - dist, center.y + maxDim * 0.1, center.z);
        break;
      case 'right':
        this.camera.position.set(center.x + dist, center.y + maxDim * 0.1, center.z);
        break;
      case 'top':
        this.camera.position.set(center.x, center.y + dist, center.z + 0.01);
        break;
      case 'iso':
      default:
        this.camera.position.set(
          center.x + dist * 0.62,
          center.y + dist * 0.38,
          center.z + dist * 0.72
        );
        break;
    }

    this.controls.update();
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const now = performance.now();
    for (const anim of this.activeAnimations) {
      const elapsed = now - anim.startTime;
      const t = Math.min(1, elapsed / anim.duration);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - t, 3);
      anim.mesh.position.lerpVectors(anim.startPos, anim.endPos, ease);

      if (anim.highlight) {
        // Gentle golden pulse on newly placed pieces for 1.8s
        const pulseAge = elapsed / 1000;
        if (pulseAge < 1.8) {
          const glow = Math.sin(pulseAge * Math.PI * 2.2) * 0.5 + 0.5;
          anim.mesh.material.emissive.set('#ffb703');
          anim.mesh.material.emissiveIntensity = glow * 0.28 * (1 - pulseAge / 1.8);
        } else {
          anim.mesh.material.emissiveIntensity = 0;
        }
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}

/**
 * Offscreen high-resolution snapshot renderer for printable JPG generation.
 * Renders a specific step from a clean isometric angle with white background.
 */
export function renderStepSnapshot(model, stepIndex, width = 1200, height = 960) {
  const offScene = new THREE.Scene();
  offScene.background = new THREE.Color('#ffffff');

  const offCamera = new THREE.PerspectiveCamera(36, width / height, 0.1, 200);
  const offRenderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  offRenderer.setSize(width, height);
  offRenderer.setPixelRatio(1);
  offRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  offRenderer.toneMappingExposure = 1.1;

  const hemi = new THREE.HemisphereLight('#ffffff', '#ffe7cc', 0.9);
  offScene.add(hemi);

  const dir = new THREE.DirectionalLight('#ffffff', 1.25);
  dir.position.set(14, 28, 18);
  offScene.add(dir);

  const fill = new THREE.DirectionalLight('#e6f2ff', 0.5);
  fill.position.set(-16, 10, -14);
  offScene.add(fill);

  const group = new THREE.Group();
  offScene.add(group);

  const steps = model.steps;
  const activeStepData = steps[stepIndex];
  const activeGroup = activeStepData.group || 'main';

  const box = new THREE.Box3();
  for (let i = 0; i <= stepIndex; i++) {
    const s = steps[i];
    const stepGroup = s.group || 'main';
    if (activeGroup !== 'all' && stepGroup !== activeGroup) continue;

    for (const piece of s.pieces || []) {
      const mesh = createPlusPlusMesh(piece);
      if (i === stepIndex) {
        mesh.material.emissive.set('#ffb703');
        mesh.material.emissiveIntensity = 0.12;
      }
      group.add(mesh);

      const p = mesh.userData.basePos;
      box.expandByPoint(new THREE.Vector3(p.x - 2.6, p.y - 2.6, p.z - 2.6));
      box.expandByPoint(new THREE.Vector3(p.x + 2.6, p.y + 2.6, p.z + 2.6));
    }
  }

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 7.5);
  const dist = maxDim * 1.55;

  offCamera.position.set(
    center.x + dist * 0.58,
    center.y + dist * 0.35,
    center.z + dist * 0.72
  );
  offCamera.lookAt(center);

  offRenderer.render(offScene, offCamera);
  const dataUrl = offRenderer.domElement.toDataURL('image/png');
  offRenderer.dispose();
  return dataUrl;
}
