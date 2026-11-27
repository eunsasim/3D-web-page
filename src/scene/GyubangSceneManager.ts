import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ToolId } from '../game/gameData';
import { GardenPlotState } from '../game/gardenData';
import { getKoreaClockInfo } from '../game/koreaEnvironment';
import { createCourtyardEnvironment } from './environment';
import { createGyubangProps, ZONE_STATION_POSES } from './gyubangProps';
import { createGyubangMaterials } from './materials';
import { createPedalingWheel } from './pedalingWheel';
import { createPrincessTiger, PrincessActionAnim } from './princessTiger';
import { createRoyalParents } from './royalParents';
import { createWorldEntities } from './worldEntities';
import {
  ACTIVITIES,
  CAMERA_VIEWS,
  CameraViewId,
  CraftFocus,
  DyeColorId,
  GyubangActivity,
  HanbokPaletteId,
  InteractTargetId,
  PrincessMode,
  SCENE_COORDS,
  TIME_PRESETS,
  TimeOfDayId,
  WEATHER_META,
  WeatherKind,
} from './types';

export type DialogueTopic =
  | 'sejong'
  | 'soheon'
  | 'jangyeongsil'
  | 'tea'
  | 'flower_lotus'
  | 'flower_peony';

export type NpcTargetId = 'sejong' | 'soheon' | 'jangyeongsil';

export interface SceneCallbacks {
  onSelectActivity: (activity: GyubangActivity) => void;
  onSelectFocus: (focus: 'princess' | 'wheel') => void;
  onModeChange: (mode: PrincessMode) => void;
  onCraftFocusChange?: (focus: CraftFocus) => void;
  onProximityChange: (target: InteractTargetId | null, detail?: string) => void;
  onOpenDialogue: (topic: DialogueTopic) => void;
  onOpenBackyardGarden?: () => void;
  onAutoStrollChange?: (active: boolean) => void;
  onContextLostChange?: (lost: boolean) => void;
  onCollectItem?: (itemId: string, source: 'bug' | 'fish' | 'pickup' | 'tree' | 'water') => void;
  onFishingStateChange?: (phase: 'idle' | 'waiting' | 'biting') => void;
  onActionFeedback?: (message: string) => void;
  onEquippedToolChange?: (tool: ToolId) => void;
  onWateredGarden?: () => void;
  onSoundEffect?: (
    sfx: 'net' | 'splash' | 'bite' | 'catch' | 'water',
  ) => void;
  onSitStateChange?: (sitting: boolean) => void;
  onRunStateChange?: (running: boolean) => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _pointerNdc = new THREE.Vector2();
const _resolvedWalk = new THREE.Vector2();
const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _targetSkyColor = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _weatherTint = new THREE.Color();
const _targetCamPos = new THREE.Vector3(0.0, 9.2, 14.8);
const _targetLookAt = new THREE.Vector3(0, 0.9, 0.8);
const _sejongPos = new THREE.Vector3();
const _soheonPos = new THREE.Vector3();
const _jangPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export class GyubangSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;

  private materials: ReturnType<typeof createGyubangMaterials>;
  private envRig: ReturnType<typeof createCourtyardEnvironment>;
  private wheelRig: ReturnType<typeof createPedalingWheel>;
  private princessRig: ReturnType<typeof createPrincessTiger>;
  private parentsRig: ReturnType<typeof createRoyalParents>;
  private propsRig: ReturnType<typeof createGyubangProps>;
  private worldEntities: ReturnType<typeof createWorldEntities>;

  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private envTexture: THREE.Texture;

  private moveMarkerGeo: THREE.RingGeometry;
  private moveMarkerMat: THREE.MeshBasicMaterial;
  private moveMarker: THREE.Mesh;

  private raycaster = new THREE.Raycaster();
  private groundRaycaster = new THREE.Raycaster();
  private interactables: THREE.Object3D[] = [];
  private callbacks: SceneCallbacks;

  private mode: PrincessMode = 'walk';
  private craftFocus: CraftFocus = 'wheel';
  private activity: GyubangActivity = 'embroidery';
  private timeOfDay: TimeOfDayId = getKoreaClockInfo().timeOfDay;
  private weather: WeatherKind = 'clear';
  private windFactor = 1.0;
  private pedalSpeed = 1.0;
  private isPedaling = true;
  private crankAngle = 0;

  // Animal Crossing Tool & Action Runtime
  private equippedTool: ToolId = 'net';
  private hasGoldNet = false;
  private hasGoldRod = false;
  private actionAnim: PrincessActionAnim = 'none';
  private actionTimer = 0;
  private actionDuration = 0.4;
  private lastFishingPhase: 'idle' | 'waiting' | 'biting' = 'idle';

  // Walking & Animal Crossing roaming state
  private keysDown = new Set<string>();
  private dpadInput = { x: 0, z: 0 };
  private clickMoveTarget: THREE.Vector2 | null = null;
  private visitingParent: NpcTargetId | null = null;
  private activeTalkTarget: NpcTargetId | null = null;
  private pendingArrivalAction: (() => void) | null = null;
  private walkDistance = 0;
  private walkSpeedNorm = 0;
  private isSitting = false;
  private isRunning = false;
  private shiftHeld = false;
  private jumpHeight = 0;
  private jumpVel = 0;
  private currentProximity: InteractTargetId | null = null;
  private currentProximityUid: string | null = null;
  private dialogueOpen = false;
  private autoStrollActive = false;
  private autoStrollIndex = 0;
  private autoStrollPauseTimer = 0;
  private readonly strollWaypoints: Array<[number, number]> = [
    [-1.4, 4.2],
    [-3.6, 1.0],
    [-4.8, -1.6],
    [-7.8, 1.4],
    [-4.6, 5.2],
    [-4.5, 4.5],
    [1.4, 3.45],
    [4.6, 5.4],
    [5.0, 4.8],
    [7.2, 0.4],
    [4.4, -3.2],
    [0.0, -9.0],
    [0.0, 2.8],
  ];

  private cameraTransitionActive = false;
  private lastHoverCheck = 0;
  private pointerDownPos = { x: 0, y: 0 };

  private clock = new THREE.Clock();
  private elapsed = 0;
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private embeddedWebsiteMode = true;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Scene & horizon-matched fog
    const initTime = TIME_PRESETS[this.timeOfDay];
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(initTime.skyHex);
    this.scene.fog = new THREE.FogExp2(initTime.fogHex, initTime.fogDensity);

    // Mandatory Studio IBL Environment Map via RoomEnvironment on all devices
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmremGenerator.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    this.camera.position.set(...CAMERA_VIEWS.overview.position);

    // OrbitControls (wheel zoom disabled in embedded website mode so page scrolls freely)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_VIEWS.overview.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enableZoom = !this.embeddedWebsiteMode;
    this.controls.minDistance = 1.85;
    this.controls.maxDistance = 26.0;
    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    // 3-Point Warm/Cool Studio + Natural Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(
      initTime.hemiSky,
      initTime.hemiGround,
      initTime.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(initTime.sunColor, initTime.sunIntensity);
    this.sunLight.position.set(...initTime.sunPosition);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 48;
    const d = 15.5;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight('#a6c5eb', 0.65);
    this.rimLight.position.set(-8, 6, -8);
    this.scene.add(this.rimLight);

    // Materials & Procedural 3D Scene Modules
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.materials = createGyubangMaterials(maxAnisotropy, 'royal_sunflower', 'jjok');

    this.envRig = createCourtyardEnvironment(this.materials);
    this.scene.add(this.envRig.group);

    this.wheelRig = createPedalingWheel(this.materials, this.envRig.deckY);
    this.scene.add(this.wheelRig.group);

    this.princessRig = createPrincessTiger(this.materials, this.envRig.deckY);
    this.princessRig.group.position.set(0, this.envRig.groundY, 2.35);
    this.princessRig.group.rotation.y = 0;
    this.scene.add(this.princessRig.seatGroup);
    this.scene.add(this.princessRig.group);

    this.parentsRig = createRoyalParents(this.materials, this.envRig.groundY);
    this.scene.add(this.parentsRig.group);

    this.propsRig = createGyubangProps(
      this.materials,
      this.envRig.deckY,
      this.envRig.groundY,
    );
    this.scene.add(this.propsRig.group);

    this.worldEntities = createWorldEntities(this.materials, this.envRig.groundY);
    this.scene.add(this.worldEntities.group);

    // Click-to-Move Ground Lotus Destination Marker
    this.moveMarkerGeo = new THREE.RingGeometry(0.18, 0.25, 24);
    this.moveMarkerGeo.rotateX(-Math.PI / 2);
    this.moveMarkerMat = new THREE.MeshBasicMaterial({
      color: '#f2c86b',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    this.moveMarker = new THREE.Mesh(this.moveMarkerGeo, this.moveMarkerMat);
    this.moveMarker.visible = false;
    this.scene.add(this.moveMarker);

    // Configure Layer 1 Raycasting Targets
    this.raycaster.layers.set(1);
    this.scene.traverse((obj) => {
      if (obj.userData && obj.userData.interactId) {
        this.interactables.push(obj);
      }
    });

    // Pre-warm shaders on GPU (skip on software WebGL)
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.tabIndex = 0;
    dom.style.outline = 'none';

    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.onResize();
      });
      this.resizeObserver.observe(this.container);
    }
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (this.dialogueOpen) return;
    if (
      this.embeddedWebsiteMode &&
      document.activeElement !== this.renderer.domElement &&
      !this.container.contains(document.activeElement)
    ) {
      return;
    }

    const code = e.code;
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      if (this.worldEntities.fishingState.phase !== 'idle') {
        this.worldEntities.cancelFishing();
        this.syncFishingPhase('idle');
        this.actionAnim = 'none';
      }
      this.keysDown.add(code);
      this.stopAutoStroll();
      this.visitingParent = null;
      this.clickMoveTarget = null;
      this.pendingArrivalAction = null;
      if (this.mode !== 'walk') {
        this.enterWalkMode(true);
      }
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      this.shiftHeld = true;
      this.callbacks.onRunStateChange?.(true);
    } else if (code === 'KeyC') {
      this.toggleSit();
    } else if (code === 'KeyJ') {
      this.triggerJump();
    } else if (code === 'KeyE' && this.currentProximity) {
      this.interactWithTarget(this.currentProximity, this.currentProximityUid ?? undefined);
    } else if (code === 'Space' && this.mode === 'walk') {
      e.preventDefault();
      this.performToolAction();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysDown.delete(e.code);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.shiftHeld = false;
      this.callbacks.onRunStateChange?.(this.isRunning);
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLostChange?.(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLostChange?.(false);
  };

  private updatePointerNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
    this.renderer.domElement.focus({ preventScroll: true });
  };

  private onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Ignore orbit drags
    if (this.dialogueOpen) return;

    this.updatePointerNdc(e);

    // 1. Check Layer 1 interactive props / NPCs / World Collectibles first
    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const id = hitObj.userData.interactId as InteractTargetId;
      const entityUid = hitObj.userData.entityUid as string | undefined;
      this.interactWithTarget(id, entityUid);
      return;
    }

    // If waiting to reel in a fish, clicking water/ground pulls the line!
    if (this.worldEntities.fishingState.phase !== 'idle') {
      this.performToolAction();
      return;
    }

    // 2. Otherwise raycast walkable courtyard ground for Animal Crossing click-to-walk!
    this.groundRaycaster.setFromCamera(_pointerNdc, this.camera);
    const groundHits = this.groundRaycaster.intersectObjects(
      this.envRig.walkableMeshes,
      false,
    );
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      this.stopAutoStroll();
      this.visitingParent = null;
      this.setSitting(false);
      this.envRig.resolveWalkPosition(pt.x, pt.z, _resolvedWalk);
      if (this.mode !== 'walk') {
        this.enterWalkMode(false);
      }
      this.clickMoveTarget = new THREE.Vector2(_resolvedWalk.x, _resolvedWalk.y);
      this.pendingArrivalAction = null;
      this.moveMarker.position.set(
        _resolvedWalk.x,
        this.envRig.getGroundHeightAt(_resolvedWalk.x, _resolvedWalk.y) + 0.03,
        _resolvedWalk.y,
      );
      this.moveMarker.visible = true;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 65) return;
    this.lastHoverCheck = now;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
  };

  public setWebsiteEmbeddedMode(embedded: boolean) {
    this.embeddedWebsiteMode = embedded;
    this.controls.enableZoom = !embedded;
    if (embedded) {
      this.keysDown.clear();
    }
    this.onResize();
  }

  public zoomBy(scaleFactor: number) {
    this.cameraTransitionActive = false;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist * scaleFactor,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    offset.setLength(nextDist);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  public enterWalkMode(stepToCourtyard = false) {
    if (this.mode === 'walk') return;
    const prevMode = this.mode;
    this.mode = 'walk';
    this.callbacks.onModeChange('walk');

    if (stepToCourtyard && prevMode === 'craft' && this.craftFocus === 'wheel') {
      this.princessRig.group.position.set(0, this.envRig.groundY, 2.05);
      this.princessRig.group.rotation.y = 0;
    } else if (prevMode === 'tea') {
      this.princessRig.group.position.set(-1.35, this.envRig.groundY, 5.15);
    }

    const p = this.princessRig.group.position;
    _targetLookAt.set(p.x, p.y + 0.85, p.z);
    _targetCamPos.set(p.x + 2.4, p.y + 3.4, p.z + 5.2);
    this.cameraTransitionActive = true;
  }

  public enterCraftMode(activity?: GyubangActivity) {
    this.stopAutoStroll();
    this.visitingParent = null;
    this.mode = 'craft';
    this.clickMoveTarget = null;
    this.pendingArrivalAction = null;
    this.moveMarker.visible = false;
    this.walkSpeedNorm = 0;
    this.callbacks.onModeChange('craft');

    if (activity) {
      this.craftFocus = activity;
      this.callbacks.onCraftFocusChange?.(activity);
      this.setActivity(activity, true);
    } else {
      this.craftFocus = 'wheel';
      this.callbacks.onCraftFocusChange?.('wheel');
      this.setCameraView('princess');
    }
  }

  public enterTeaMode(openTeaDialogue = true) {
    this.stopAutoStroll();
    this.visitingParent = null;
    this.mode = 'tea';
    this.clickMoveTarget = null;
    this.pendingArrivalAction = null;
    this.moveMarker.visible = false;
    this.walkSpeedNorm = 0;
    this.callbacks.onModeChange('tea');
    this.setCameraView('tea');
    if (openTeaDialogue) {
      this.callbacks.onOpenDialogue('tea');
    }
  }

  public toggleAutoStroll(): boolean {
    if (this.autoStrollActive) {
      this.stopAutoStroll();
      return false;
    }
    this.startAutoStroll();
    return true;
  }

  public startAutoStroll() {
    this.autoStrollActive = true;
    this.visitingParent = null;
    this.callbacks.onAutoStrollChange?.(true);
    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
    }
    const wp = this.strollWaypoints[this.autoStrollIndex % this.strollWaypoints.length];
    this.clickMoveTarget = new THREE.Vector2(wp[0], wp[1]);
    this.pendingArrivalAction = null;
    this.moveMarker.visible = false;
  }

  public stopAutoStroll() {
    if (!this.autoStrollActive) return;
    this.autoStrollActive = false;
    this.autoStrollPauseTimer = 0;
    this.callbacks.onAutoStrollChange?.(false);
  }

  private getNpcWorldPos(npc: NpcTargetId): THREE.Vector3 {
    if (npc === 'sejong') return this.parentsRig.getSejongWorldPos(_sejongPos);
    if (npc === 'soheon') return this.parentsRig.getSoheonWorldPos(_soheonPos);
    return this.parentsRig.getJangWorldPos(_jangPos);
  }

  public goVisitParent(parent: NpcTargetId) {
    this.stopAutoStroll();
    this.visitingParent = parent;
    const npcPos = this.getNpcWorldPos(parent);

    const stopX = parent === 'sejong' ? npcPos.x - 1.25 : parent === 'soheon' ? npcPos.x + 1.25 : npcPos.x - 1.1;
    const stopZ = parent === 'jangyeongsil' ? npcPos.z + 0.95 : npcPos.z + 0.65;

    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
    }

    this.clickMoveTarget = new THREE.Vector2(stopX, stopZ);
    this.moveMarker.position.set(
      stopX,
      this.envRig.getGroundHeightAt(stopX, stopZ) + 0.03,
      stopZ,
    );
    this.moveMarker.visible = true;

    this.pendingArrivalAction = () => {
      this.visitingParent = null;
      this.openParentDialogue(parent);
    };
  }

  private openParentDialogue(parent: NpcTargetId) {
    this.activeTalkTarget = parent;
    const npcPos = this.getNpcWorldPos(parent);

    const p = this.princessRig.group.position;
    this.princessRig.group.rotation.y = Math.atan2(npcPos.x - p.x, npcPos.z - p.z);

    const midX = (p.x + npcPos.x) * 0.5;
    const midZ = (p.z + npcPos.z) * 0.5;
    _targetLookAt.set(midX, 0.95, midZ);
    if (parent === 'sejong') {
      _targetCamPos.set(midX - 0.85, 2.05, midZ + 3.45);
    } else if (parent === 'soheon') {
      _targetCamPos.set(midX + 0.85, 2.05, midZ + 3.45);
    } else {
      _targetCamPos.set(midX - 0.75, 2.1, midZ + 3.55);
    }
    this.cameraTransitionActive = true;
    this.callbacks.onOpenDialogue(parent);
  }

  private syncFishingPhase(phase: 'idle' | 'waiting' | 'biting') {
    if (phase !== this.lastFishingPhase) {
      this.lastFishingPhase = phase;
      this.callbacks.onFishingStateChange?.(phase);
    }
  }

  public setEquippedTool(tool: ToolId) {
    this.equippedTool = tool;
    if (this.worldEntities.fishingState.phase !== 'idle' && tool !== 'rod') {
      this.worldEntities.cancelFishing();
      this.syncFishingPhase('idle');
      this.actionAnim = 'none';
    }
    this.callbacks.onEquippedToolChange?.(tool);
  }

  public setToolUpgrades(hasGoldNet: boolean, hasGoldRod: boolean) {
    this.hasGoldNet = hasGoldNet;
    this.hasGoldRod = hasGoldRod;
  }

  public syncGardenPlots(plots: GardenPlotState[]) {
    this.worldEntities.syncGardenPlots(plots);
  }

  public goVisitBackyardGarden(openExperience = false) {
    this.stopAutoStroll();
    this.visitingParent = null;
    this.setSitting(false);
    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
    }
    const bx = SCENE_COORDS.backyardGarden.x;
    const bz = SCENE_COORDS.backyardGarden.z;
    this.clickMoveTarget = new THREE.Vector2(bx, bz);
    this.moveMarker.position.set(bx, this.envRig.getGroundHeightAt(bx, bz) + 0.03, bz);
    this.moveMarker.visible = true;
    this.setCameraView('backyard');
    this.pendingArrivalAction = () => {
      const p = this.princessRig.group.position;
      this.princessRig.group.rotation.y = Math.atan2(0 - p.x, -10.8 - p.z);
      if (openExperience) {
        this.callbacks.onOpenBackyardGarden?.();
      }
    };
  }

  public triggerCelebration() {
    this.actionAnim = 'celebrate';
    this.actionDuration = 1.25;
    this.actionTimer = 1.25;
  }

  public setSitting(sitting: boolean) {
    if (this.isSitting === sitting) return;
    this.isSitting = sitting;
    this.callbacks.onSitStateChange?.(sitting);
  }

  public toggleSit() {
    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
      this.setSitting(true);
      this.callbacks.onActionFeedback?.('풀밭 위에 사뿐히 앉았어요! 다시 움직이거나 [C]를 누르면 일어섭니다.');
      return;
    }
    const next = !this.isSitting;
    if (next) {
      this.stopAutoStroll();
      this.visitingParent = null;
      this.clickMoveTarget = null;
      this.pendingArrivalAction = null;
      this.moveMarker.visible = false;
      if (this.worldEntities.fishingState.phase !== 'idle') {
        this.worldEntities.cancelFishing();
        this.syncFishingPhase('idle');
        this.actionAnim = 'none';
      }
      this.callbacks.onActionFeedback?.('자리에 사뿐히 앉아 쉬고 있어요! [C] 또는 이동하면 일어서요.');
    } else {
      this.callbacks.onActionFeedback?.('아기 호랑이가 가볍게 일어섰어요!');
    }
    this.setSitting(next);
  }

  public toggleRun() {
    this.isRunning = !this.isRunning;
    if (this.isRunning && this.isSitting) {
      this.setSitting(false);
    }
    if (this.isRunning && this.mode !== 'walk') {
      this.enterWalkMode(true);
    }
    this.callbacks.onRunStateChange?.(this.isRunning || this.shiftHeld);
    this.callbacks.onActionFeedback?.(
      this.isRunning
        ? '달리기 모드 켜짐! 정원을 신나게 뛰어다녀 보세요.'
        : '여유로운 산책 걸음으로 전환했어요.',
    );
  }

  public triggerJump() {
    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
    }
    if (this.isSitting) {
      this.setSitting(false);
    }
    if (this.jumpHeight <= 0.02) {
      this.jumpVel = 4.35;
      this.callbacks.onSoundEffect?.('net');
    }
  }

  public refreshInteractables() {
    this.interactables.length = 0;
    this.scene.traverse((obj) => {
      if (obj.userData && obj.userData.interactId) {
        this.interactables.push(obj);
      }
    });
  }

  public performToolAction() {
    if (this.mode !== 'walk') {
      this.enterWalkMode(true);
    }
    if (this.isSitting) {
      this.setSitting(false);
    }
    const p = this.princessRig.group.position;

    if (this.equippedTool === 'hand') {
      if (this.currentProximity) {
        this.interactWithTarget(this.currentProximity, this.currentProximityUid ?? undefined);
        return;
      }
      const treeRes = this.worldEntities.shakeNearestTree(p.x, p.z);
      if (treeRes.shaken) {
        this.refreshInteractables();
        this.callbacks.onSoundEffect?.('net');
        this.callbacks.onActionFeedback?.('나무를 흔들어 달콤한 과일이 톡 떨어졌어요! 가까이 가서 주워보세요.');
      } else {
        this.callbacks.onActionFeedback?.('줍거나 말을 걸 대상 가까이에서 [E] 또는 [Space]를 눌러보세요!');
      }
      return;
    }

    if (this.equippedTool === 'net') {
      this.actionAnim = 'swingNet';
      this.actionDuration = 0.42;
      this.actionTimer = 0.42;
      this.callbacks.onSoundEffect?.('net');

      const catchRadius = this.hasGoldNet ? 2.45 : 1.7;
      const bug = this.worldEntities.getNearestActiveBug(p.x, p.z, catchRadius);
      if (bug) {
        this.princessRig.group.rotation.y = Math.atan2(
          bug.group.position.x - p.x,
          bug.group.position.z - p.z,
        );
        const caughtId = this.worldEntities.catchBug(bug);
        this.triggerCelebration();
        this.callbacks.onSoundEffect?.('catch');
        this.callbacks.onCollectItem?.(caughtId, 'bug');
      } else {
        this.callbacks.onActionFeedback?.('허공을 휘둘렀어요! 꽃밭 주위 나비에게 더 가까이 다가가 보세요.');
      }
      return;
    }

    if (this.equippedTool === 'rod') {
      if (this.worldEntities.fishingState.phase !== 'idle') {
        const pull = this.worldEntities.pullFishingLine();
        this.syncFishingPhase('idle');
        if (pull.hit && pull.itemId) {
          this.actionAnim = 'reelRod';
          this.actionDuration = 0.35;
          this.actionTimer = 0.35;
          window.setTimeout(() => {
            if (!this.disposed) this.triggerCelebration();
          }, 180);
          this.callbacks.onSoundEffect?.('catch');
          this.callbacks.onCollectItem?.(pull.itemId, 'fish');
        } else {
          this.actionAnim = 'reelRod';
          this.actionDuration = 0.35;
          this.actionTimer = 0.35;
          this.callbacks.onSoundEffect?.('splash');
          this.callbacks.onActionFeedback?.('앗, 조금 빨랐어요! 물고기가 찌를 물고 "!"가 뜰 때 당겨보세요.');
        }
        return;
      }

      if (this.worldEntities.startFishingCast(p.x, p.z, this.hasGoldRod)) {
        this.princessRig.group.rotation.y = Math.atan2(2.6 - p.x, 2.6 - p.z);
        this.actionAnim = 'castRod';
        this.actionDuration = 99;
        this.actionTimer = 99;
        this.syncFishingPhase('waiting');
        this.callbacks.onSoundEffect?.('splash');
        this.callbacks.onActionFeedback?.('연못에 찌를 던졌어요! "!" 느낌이 뜨면 바로 [Space]나 물가를 누르세요.');
      } else {
        this.callbacks.onActionFeedback?.('연꽃 연못 물가로 다가가서 낚싯대를 던져보세요!');
      }
      return;
    }

    if (this.equippedTool === 'wateringCan') {
      this.actionAnim = 'water';
      this.actionDuration = 0.65;
      this.actionTimer = 0.65;
      this.callbacks.onSoundEffect?.('water');
      const res = this.worldEntities.waterGardenSpot(p.x, p.z);
      if (res.watered) {
        this.callbacks.onWateredGarden?.();
        if (res.spawnedItemId) {
          this.refreshInteractables();
          this.callbacks.onActionFeedback?.('촉촉히 물을 주었더니 싱그러운 천연 재료가 솟아났어요!');
        } else {
          this.callbacks.onActionFeedback?.('화단에 정성껏 물을 주었어요! 꽃들이 활짝 웃네요.');
        }
      } else {
        this.callbacks.onActionFeedback?.('모란 화단이나 나무 아래에 물을 주면 재료가 자라나요!');
      }
    }
  }

  public interactWithTarget(id: InteractTargetId, entityUid?: string) {
    if (this.worldEntities.fishingState.phase !== 'idle') {
      if (id === 'pond_fish') {
        this.performToolAction();
        return;
      }
      this.worldEntities.cancelFishing();
      this.syncFishingPhase('idle');
      this.actionAnim = 'none';
    }

    if (id === 'world_pickup') {
      const p = this.princessRig.group.position;
      const targetPickup =
        (entityUid ? this.worldEntities.pickups.find((it) => it.uid === entityUid && it.active) : null) ??
        this.worldEntities.getNearestActivePickup(p.x, p.z, 1.5);
      if (!targetPickup) return;
      const d = Math.hypot(p.x - targetPickup.x, p.z - targetPickup.z);
      const collectNow = () => {
        const collected = this.worldEntities.collectPickup(targetPickup.uid);
        if (collected) {
          this.triggerCelebration();
          this.callbacks.onSoundEffect?.('catch');
          this.callbacks.onCollectItem?.(collected, 'pickup');
        }
      };
      if (this.mode === 'walk' && d <= 1.25) {
        collectNow();
      } else {
        if (this.mode !== 'walk') this.enterWalkMode(true);
        this.stopAutoStroll();
        this.clickMoveTarget = new THREE.Vector2(targetPickup.x, targetPickup.z);
        this.moveMarker.position.set(targetPickup.x, this.envRig.groundY + 0.03, targetPickup.z);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = collectNow;
      }
      return;
    }

    if (id === 'world_bug') {
      const bug =
        (entityUid ? this.worldEntities.bugs.find((b) => b.uid === entityUid && b.active) : null) ??
        this.worldEntities.getNearestActiveBug(
          this.princessRig.group.position.x,
          this.princessRig.group.position.z,
          2.6,
        );
      if (!bug) return;
      this.setEquippedTool('net');
      if (this.mode !== 'walk') this.enterWalkMode(true);
      const p = this.princessRig.group.position;
      const d = Math.hypot(p.x - bug.group.position.x, p.z - bug.group.position.z);
      if (d <= (this.hasGoldNet ? 2.45 : 1.75)) {
        this.performToolAction();
      } else {
        this.stopAutoStroll();
        this.clickMoveTarget = new THREE.Vector2(bug.homeX, bug.homeZ);
        this.moveMarker.position.set(bug.homeX, this.envRig.groundY + 0.03, bug.homeZ);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = () => this.performToolAction();
      }
      return;
    }

    if (id === 'pond_fish') {
      this.setEquippedTool('rod');
      if (this.mode !== 'walk') this.enterWalkMode(true);
      const p = this.princessRig.group.position;
      if (this.worldEntities.isNearPond(p.x, p.z)) {
        this.performToolAction();
      } else {
        this.stopAutoStroll();
        this.clickMoveTarget = new THREE.Vector2(1.45, 3.35);
        this.moveMarker.position.set(1.45, this.envRig.groundY + 0.03, 3.35);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = () => this.performToolAction();
      }
      return;
    }

    if (id === 'garden_tree') {
      if (this.mode !== 'walk') this.enterWalkMode(true);
      const p = this.princessRig.group.position;
      const res = this.worldEntities.shakeNearestTree(p.x, p.z);
      if (res.shaken) {
        this.refreshInteractables();
        this.callbacks.onSoundEffect?.('net');
        this.callbacks.onActionFeedback?.('나무를 흔들어 싱싱한 과일이 떨어졌어요! 가까이 가서 주워보세요.');
      } else {
        this.stopAutoStroll();
        this.clickMoveTarget = new THREE.Vector2(2.65, -0.75);
        this.moveMarker.position.set(2.65, this.envRig.groundY + 0.03, -0.75);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = () => {
          const r2 = this.worldEntities.shakeNearestTree(
            this.princessRig.group.position.x,
            this.princessRig.group.position.z,
          );
          if (r2.shaken) {
            this.refreshInteractables();
            this.callbacks.onSoundEffect?.('net');
            this.callbacks.onActionFeedback?.('나무를 흔들어 싱싱한 과일이 떨어졌어요!');
          }
        };
      }
      return;
    }

    if (id === 'sejong' || id === 'soheon' || id === 'jangyeongsil') {
      const p = this.princessRig.group.position;
      const npcPos = this.getNpcWorldPos(id);
      const dist = Math.hypot(p.x - npcPos.x, p.z - npcPos.z);
      if (this.mode === 'walk' && dist <= SCENE_COORDS[id].interactRadius + 0.6) {
        this.openParentDialogue(id);
      } else {
        this.goVisitParent(id);
      }
      return;
    }

    if (id === 'tea_pavilion') {
      this.enterTeaMode(true);
      return;
    }

    if (id === 'flower_lotus' || id === 'flower_peony') {
      this.stopAutoStroll();
      this.visitingParent = null;
      const spot = id === 'flower_lotus' ? SCENE_COORDS.flowerLotus : SCENE_COORDS.flowerPeony;
      const p = this.princessRig.group.position;
      const dist = Math.hypot(p.x - spot.x, p.z - spot.z);
      const triggerFlower = () => {
        if (id === 'flower_lotus') {
          this.princessRig.group.rotation.y = Math.atan2(2.6 - p.x, 2.6 - p.z);
          _targetLookAt.set(2.2, 0.7, 2.8);
          _targetCamPos.set(0.6, 2.05, 4.95);
        } else {
          this.princessRig.group.rotation.y = Math.atan2(-4.2 - p.x, 0.3 - p.z);
          _targetLookAt.set(-4.0, 0.7, 0.4);
          _targetCamPos.set(-2.2, 2.05, 2.55);
        }
        this.cameraTransitionActive = true;
        this.callbacks.onOpenDialogue(id);
      };

      if (this.mode === 'walk' && dist <= spot.interactRadius + 0.4) {
        triggerFlower();
      } else {
        if (this.mode !== 'walk') this.enterWalkMode(true);
        this.clickMoveTarget = new THREE.Vector2(spot.x, spot.z);
        this.moveMarker.position.set(spot.x, this.envRig.groundY + 0.03, spot.z);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = triggerFlower;
      }
      return;
    }

    if (id === 'princess') {
      if (this.mode === 'walk') {
        const p = this.princessRig.group.position;
        _targetLookAt.set(p.x, p.y + 0.85, p.z);
        _targetCamPos.set(p.x + 1.3, p.y + 1.65, p.z + 2.35);
        this.cameraTransitionActive = true;
      } else if (this.mode === 'tea') {
        this.setCameraView('tea');
      } else {
        this.setCameraView('princess');
      }
      this.callbacks.onSelectFocus('princess');
      return;
    }

    if (id === 'wheel') {
      this.enterCraftMode();
      this.setCameraView('wheel');
      this.callbacks.onSelectFocus('wheel');
      return;
    }

    if (id === 'backyard_garden') {
      this.stopAutoStroll();
      this.visitingParent = null;
      const p = this.princessRig.group.position;
      const spot = SCENE_COORDS.backyardGarden;
      const dist = Math.hypot(p.x - spot.x, p.z - spot.z);
      const triggerGarden = () => {
        this.princessRig.group.rotation.y = Math.atan2(0 - p.x, -10.8 - p.z);
        this.setCameraView('backyard');
        this.callbacks.onOpenBackyardGarden?.();
      };
      if (this.mode === 'walk' && dist <= spot.interactRadius + 0.5) {
        triggerGarden();
      } else {
        if (this.mode !== 'walk') this.enterWalkMode(true);
        this.clickMoveTarget = new THREE.Vector2(spot.x, spot.z);
        this.moveMarker.position.set(spot.x, this.envRig.groundY + 0.03, spot.z);
        this.moveMarker.visible = true;
        this.pendingArrivalAction = triggerGarden;
      }
      return;
    }

    // Gyubang craft station clicked -> move Princess into that dedicated zone & animate experience!
    this.enterCraftMode(id);
    this.callbacks.onSelectActivity(id);
  }

  public setDialogueOpen(open: boolean) {
    this.dialogueOpen = open;
    if (open) {
      this.keysDown.clear();
      this.dpadInput.x = 0;
      this.dpadInput.z = 0;
    } else {
      this.activeTalkTarget = null;
    }
  }

  public setMoveInput(x: number, z: number) {
    this.dpadInput.x = x;
    this.dpadInput.z = z;
    if ((x !== 0 || z !== 0) && this.mode !== 'walk') {
      this.stopAutoStroll();
      this.visitingParent = null;
      this.clickMoveTarget = null;
      this.pendingArrivalAction = null;
      this.enterWalkMode(true);
    }
    if (x !== 0 || z !== 0) {
      this.setSitting(false);
      if (this.worldEntities.fishingState.phase !== 'idle') {
        this.worldEntities.cancelFishing();
        this.syncFishingPhase('idle');
        this.actionAnim = 'none';
      }
      this.stopAutoStroll();
      this.visitingParent = null;
      this.clickMoveTarget = null;
      this.pendingArrivalAction = null;
    }
  }

  public setActivity(activity: GyubangActivity, focusCamera = false) {
    this.activity = activity;
    if (focusCamera) {
      const meta = ACTIVITIES[activity];
      _targetCamPos.set(...meta.cameraPosition);
      _targetLookAt.set(...meta.cameraTarget);
      this.cameraTransitionActive = true;
    }
  }

  public setHanbokPalette(palette: HanbokPaletteId) {
    this.materials.setHanbokPalette(palette);
  }

  public setDyeColor(dye: DyeColorId) {
    this.materials.setDyeColor(dye);
  }

  public setTimeOfDay(timeId: TimeOfDayId) {
    this.timeOfDay = timeId;
  }

  public setWeather(weather: WeatherKind, customWindFactor?: number) {
    this.weather = weather;
    this.windFactor = customWindFactor ?? WEATHER_META[weather].windFactor;
  }

  public setPedalSpeed(speed: number) {
    this.pedalSpeed = speed;
  }

  public setIsPedaling(playing: boolean) {
    this.isPedaling = playing;
  }

  public setCameraView(viewId: CameraViewId) {
    const preset = CAMERA_VIEWS[viewId];
    _targetCamPos.set(...preset.position);
    _targetLookAt.set(...preset.target);
    this.cameraTransitionActive = true;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    this.clock.start();
    const tick = () => {
      if (this.disposed) return;
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.08);
      this.elapsed += dt;

      this.updateScene(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private updateWalkingMovement(dt: number) {
    const pGroup = this.princessRig.group;
    let inputX = this.dpadInput.x;
    let inputZ = this.dpadInput.z;

    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) inputX -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) inputX += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) inputZ -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) inputZ += 1;

    let moving = false;
    _moveDir.set(0, 0, 0);

    if (this.visitingParent) {
      const npcPos = this.getNpcWorldPos(this.visitingParent);
      const stopX =
        this.visitingParent === 'sejong'
          ? npcPos.x - 1.25
          : this.visitingParent === 'soheon'
            ? npcPos.x + 1.25
            : npcPos.x - 1.1;
      const stopZ = this.visitingParent === 'jangyeongsil' ? npcPos.z + 0.95 : npcPos.z + 0.65;
      if (!this.clickMoveTarget) {
        this.clickMoveTarget = new THREE.Vector2(stopX, stopZ);
      } else {
        this.clickMoveTarget.set(stopX, stopZ);
      }
      this.moveMarker.position.set(stopX, this.envRig.getGroundHeightAt(stopX, stopZ) + 0.03, stopZ);
    }

    if (Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05) {
      this.setSitting(false);
      // Camera-relative movement direction on X-Z plane
      this.camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      if (_camForward.lengthSq() < 0.001) _camForward.set(0, 0, -1);
      _camForward.normalize();
      _camRight.crossVectors(_camForward, this.camera.up).normalize();

      _moveDir
        .addScaledVector(_camRight, inputX)
        .addScaledVector(_camForward, -inputZ)
        .normalize();
      moving = true;
    } else if (this.clickMoveTarget && !this.isSitting) {
      const dx = this.clickMoveTarget.x - pGroup.position.x;
      const dz = this.clickMoveTarget.y - pGroup.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.16) {
        _moveDir.set(dx / dist, 0, dz / dist);
        moving = true;
      } else {
        this.clickMoveTarget = null;
        this.moveMarker.visible = false;
        if (this.pendingArrivalAction) {
          const act = this.pendingArrivalAction;
          this.pendingArrivalAction = null;
          act();
        } else if (this.autoStrollActive) {
          this.autoStrollPauseTimer = 2.0;
        }
      }
    } else if (this.autoStrollActive && !this.isSitting) {
      this.autoStrollPauseTimer -= dt;
      if (this.autoStrollPauseTimer <= 0) {
        this.autoStrollIndex = (this.autoStrollIndex + 1) % this.strollWaypoints.length;
        const nextWp = this.strollWaypoints[this.autoStrollIndex];
        this.clickMoveTarget = new THREE.Vector2(nextWp[0], nextWp[1]);
      }
    }

    if (moving) {
      const sprinting = !this.autoStrollActive && (this.isRunning || this.shiftHeld);
      const speed = this.autoStrollActive ? 2.1 : sprinting ? 5.75 : 3.2;
      const targetNorm = sprinting ? 1.85 : 1.0;
      const prevX = pGroup.position.x;
      const prevZ = pGroup.position.z;
      const rawX = prevX + _moveDir.x * speed * dt;
      const rawZ = prevZ + _moveDir.z * speed * dt;

      this.envRig.resolveWalkPosition(rawX, rawZ, _resolvedWalk);
      const nextY = this.envRig.getGroundHeightAt(_resolvedWalk.x, _resolvedWalk.y);

      const movedX = _resolvedWalk.x - prevX;
      const movedZ = _resolvedWalk.y - prevZ;
      const movedY = nextY - pGroup.position.y;
      const stepDist = Math.hypot(movedX, movedZ);

      pGroup.position.set(_resolvedWalk.x, nextY, _resolvedWalk.y);
      this.walkDistance += stepDist;
      this.walkSpeedNorm = THREE.MathUtils.damp(this.walkSpeedNorm, targetNorm, 10, dt);

      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      let diff = targetYaw - pGroup.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pGroup.rotation.y += diff * (1 - Math.exp(-10 * dt));

      if (!this.cameraTransitionActive) {
        this.camera.position.x += movedX;
        this.camera.position.z += movedZ;
        this.camera.position.y += movedY * 0.6;
        this.controls.target.x += movedX;
        this.controls.target.z += movedZ;
        this.controls.target.y += movedY * 0.6;
      }
    } else {
      this.walkSpeedNorm = THREE.MathUtils.damp(this.walkSpeedNorm, 0, 10, dt);
    }

    if (this.moveMarker.visible) {
      const pulse = 0.88 + Math.sin(this.elapsed * 5.0) * 0.14;
      this.moveMarker.scale.setScalar(pulse);
    }
  }

  private updateProximityPrompt() {
    if (this.mode !== 'walk') {
      if (this.currentProximity !== null) {
        this.currentProximity = null;
        this.currentProximityUid = null;
        this.callbacks.onProximityChange(null);
      }
      return;
    }

    const px = this.princessRig.group.position.x;
    const pz = this.princessRig.group.position.z;

    // Prioritize nearby world pickup or bug if directly within reach!
    const nearPickup = this.worldEntities.getNearestActivePickup(px, pz, 1.35);
    if (nearPickup) {
      if (this.currentProximity !== 'world_pickup' || this.currentProximityUid !== nearPickup.uid) {
        this.currentProximity = 'world_pickup';
        this.currentProximityUid = nearPickup.uid;
        this.callbacks.onProximityChange('world_pickup', nearPickup.itemId);
      }
      return;
    }

    const sejongPos = this.parentsRig.getSejongWorldPos(_sejongPos);
    const soheonPos = this.parentsRig.getSoheonWorldPos(_soheonPos);
    const jangPos = this.parentsRig.getJangWorldPos(_jangPos);

    const candidates: Array<{ id: InteractTargetId; x: number; z: number; r: number }> = [
      { id: 'sejong', x: sejongPos.x, z: sejongPos.z, r: SCENE_COORDS.sejong.interactRadius },
      { id: 'soheon', x: soheonPos.x, z: soheonPos.z, r: SCENE_COORDS.soheon.interactRadius },
      { id: 'jangyeongsil', x: jangPos.x, z: jangPos.z, r: SCENE_COORDS.jangyeongsil.interactRadius },
      { id: 'tea_pavilion', x: SCENE_COORDS.teaPavilion.x, z: SCENE_COORDS.teaPavilion.z, r: SCENE_COORDS.teaPavilion.interactRadius },
      { id: 'flower_lotus', x: SCENE_COORDS.flowerLotus.x, z: SCENE_COORDS.flowerLotus.z, r: SCENE_COORDS.flowerLotus.interactRadius },
      { id: 'flower_peony', x: SCENE_COORDS.flowerPeony.x, z: SCENE_COORDS.flowerPeony.z, r: SCENE_COORDS.flowerPeony.interactRadius },
      { id: 'backyard_garden', x: SCENE_COORDS.backyardGarden.x, z: SCENE_COORDS.backyardGarden.z, r: SCENE_COORDS.backyardGarden.interactRadius },
      { id: 'wheel', x: SCENE_COORDS.wheel.x, z: SCENE_COORDS.wheel.z, r: SCENE_COORDS.wheel.interactRadius },
      { id: 'embroidery', x: ACTIVITIES.embroidery.craftSpot[0], z: ACTIVITIES.embroidery.craftSpot[1], r: 1.7 },
      { id: 'dyeing', x: ACTIVITIES.dyeing.craftSpot[0], z: ACTIVITIES.dyeing.craftSpot[1], r: 1.9 },
      { id: 'minhwa', x: ACTIVITIES.minhwa.craftSpot[0], z: ACTIVITIES.minhwa.craftSpot[1], r: 1.7 },
      { id: 'hangul', x: ACTIVITIES.hangul.craftSpot[0], z: ACTIVITIES.hangul.craftSpot[1], r: 1.75 },
      { id: 'jogakbo', x: ACTIVITIES.jogakbo.craftSpot[0], z: ACTIVITIES.jogakbo.craftSpot[1], r: 1.75 },
    ];

    let nearest: InteractTargetId | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const d = Math.hypot(px - c.x, pz - c.z);
      if (d <= c.r && d < bestDist) {
        bestDist = d;
        nearest = c.id;
      }
    }

    if (nearest === null && this.worldEntities.isNearPond(px, pz)) {
      nearest = 'pond_fish';
    }

    if (nearest !== this.currentProximity || this.currentProximityUid !== null) {
      this.currentProximity = nearest;
      this.currentProximityUid = null;
      this.callbacks.onProximityChange(nearest);
    }
  }

  private updateScene(dt: number) {
    // 1. Advance pedaling crank angle & wheel sync
    if (this.isPedaling) {
      const wheelRate =
        this.mode === 'craft' && this.craftFocus === 'wheel' ? 3.1 * this.pedalSpeed : 0.7;
      this.crankAngle += dt * wheelRate;
    }
    this.wheelRig.update(this.crankAngle);

    // Advance one-shot tool / celebration animation timer
    if (this.actionAnim !== 'none' && this.actionAnim !== 'castRod') {
      this.actionTimer -= dt;
      if (this.actionTimer <= 0) {
        this.actionAnim = 'none';
        this.actionTimer = 0;
      }
    }
    const actionProgress =
      this.actionDuration > 0 && this.actionAnim !== 'none' && this.actionAnim !== 'castRod'
        ? THREE.MathUtils.clamp(1 - this.actionTimer / this.actionDuration, 0, 1)
        : 0;

    // 2. Update Princess position & orientation depending on walk vs tea vs wheel vs 4 craft zones
    if (this.mode === 'walk') {
      this.updateWalkingMovement(dt);
    } else if (this.mode === 'tea') {
      const pGroup = this.princessRig.group;
      const tpX = SCENE_COORDS.teaPavilion.x;
      const tpZ = SCENE_COORDS.teaPavilion.z;
      const tpYaw = Math.atan2(2.6 - tpX, 2.6 - tpZ);
      pGroup.position.x = THREE.MathUtils.damp(pGroup.position.x, tpX, 8, dt);
      pGroup.position.y = THREE.MathUtils.damp(pGroup.position.y, SCENE_COORDS.teaPavilion.deckY, 8, dt);
      pGroup.position.z = THREE.MathUtils.damp(pGroup.position.z, tpZ, 8, dt);
      let diff = tpYaw - pGroup.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pGroup.rotation.y += diff * (1 - Math.exp(-8 * dt));
      this.walkSpeedNorm = 0;
    } else if (this.craftFocus === 'wheel') {
      const pGroup = this.princessRig.group;
      pGroup.position.x = THREE.MathUtils.damp(pGroup.position.x, 0, 8, dt);
      pGroup.position.y = THREE.MathUtils.damp(pGroup.position.y, this.envRig.deckY, 8, dt);
      pGroup.position.z = THREE.MathUtils.damp(pGroup.position.z, -0.35, 8, dt);
      let diff = 0 - pGroup.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pGroup.rotation.y += diff * (1 - Math.exp(-8 * dt));
      this.walkSpeedNorm = 0;
    } else {
      const zonePose = ZONE_STATION_POSES[this.craftFocus];
      const pGroup = this.princessRig.group;
      pGroup.position.x = THREE.MathUtils.damp(pGroup.position.x, zonePose.x, 8, dt);
      pGroup.position.y = THREE.MathUtils.damp(pGroup.position.y, zonePose.y, 8, dt);
      pGroup.position.z = THREE.MathUtils.damp(pGroup.position.z, zonePose.z, 8, dt);
      let diff = zonePose.yaw - pGroup.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pGroup.rotation.y += diff * (1 - Math.exp(-8 * dt));
      this.walkSpeedNorm = 0;
    }

    // Advance jump arc physics
    if (this.jumpVel !== 0 || this.jumpHeight > 0) {
      this.jumpHeight += this.jumpVel * dt;
      this.jumpVel -= 14.5 * dt;
      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.jumpVel = 0;
      }
    }

    // 3. Update Princess Tiger rig, patrolling parents, and Animal Crossing World Entities
    this.princessRig.update(
      this.elapsed,
      dt,
      this.mode,
      this.craftFocus,
      this.wheelRig.leftPedalWorld,
      this.wheelRig.rightPedalWorld,
      this.isPedaling && this.pedalSpeed > 0.05,
      this.walkSpeedNorm,
      this.walkDistance,
      this.equippedTool,
      this.actionAnim,
      actionProgress,
      this.isSitting,
      this.jumpHeight,
    );
    this.parentsRig.update(
      this.elapsed,
      dt,
      this.princessRig.group.position,
      this.activeTalkTarget,
    );
    this.worldEntities.update(
      this.elapsed,
      dt,
      () => {
        this.syncFishingPhase('biting');
        this.callbacks.onSoundEffect?.('bite');
      },
      () => {
        this.syncFishingPhase('idle');
        this.actionAnim = 'none';
        this.callbacks.onActionFeedback?.('아쉬워요, 물고기가 도망갔어요! 다시 찌를 던져보세요.');
      },
    );
    this.updateProximityPrompt();

    // 4. Update wind-animated dye banners, Cheongsachorong lantern & weather particles
    this.materials.breezeUniforms.uTime.value = this.elapsed;
    this.materials.breezeUniforms.uWind.value = THREE.MathUtils.damp(
      this.materials.breezeUniforms.uWind.value,
      this.windFactor,
      2.5,
      dt,
    );
    const timeMeta = TIME_PRESETS[this.timeOfDay];
    const weatherLanternBoost =
      this.weather === 'rain' ? 0.55 : this.weather === 'cloudy' ? 0.2 : 0;
    this.propsRig.update(
      this.elapsed,
      this.activity,
      this.mode === 'craft' && this.craftFocus !== 'wheel',
      timeMeta.lanternIntensity + weatherLanternBoost,
      this.windFactor,
    );
    this.envRig.update(
      this.elapsed,
      dt,
      this.timeOfDay,
      this.weather,
      this.windFactor,
    );

    // 5. Smoothly interpolate atmosphere, Korea time-of-day & live weather lighting
    _targetSkyColor.set(timeMeta.skyHex);
    _targetSunColor.set(timeMeta.sunColor);
    _targetHemiSky.set(timeMeta.hemiSky);
    _targetHemiGround.set(timeMeta.hemiGround);

    let targetFogDensity = timeMeta.fogDensity;
    let targetSunIntensity = timeMeta.sunIntensity;
    let targetHemiIntensity = timeMeta.hemiIntensity;

    const isDarkHour = this.timeOfDay === 'night';
    if (this.weather === 'rain') {
      _weatherTint.set(isDarkHour ? '#121824' : '#647687');
      _targetSkyColor.lerp(_weatherTint, 0.58);
      _targetHemiSky.lerp(_weatherTint, 0.45);
      targetFogDensity += 0.011;
      targetSunIntensity *= 0.46;
      targetHemiIntensity *= 0.92;
    } else if (this.weather === 'snow') {
      _weatherTint.set(isDarkHour ? '#212b3f' : '#d2dce6');
      _targetSkyColor.lerp(_weatherTint, 0.55);
      _targetHemiSky.lerp(_weatherTint, 0.5);
      targetFogDensity += 0.012;
      targetSunIntensity *= 0.72;
      targetHemiIntensity *= 1.18;
    } else if (this.weather === 'cloudy') {
      _weatherTint.set(isDarkHour ? '#151a26' : '#9aa6b2');
      _targetSkyColor.lerp(_weatherTint, 0.42);
      targetFogDensity += 0.004;
      targetSunIntensity *= 0.68;
    }

    const lightDamp = 3.2;
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(_targetSkyColor, 1 - Math.exp(-lightDamp * dt));
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(_targetSkyColor, 1 - Math.exp(-lightDamp * dt));
      this.scene.fog.density = THREE.MathUtils.damp(
        this.scene.fog.density,
        targetFogDensity,
        lightDamp,
        dt,
      );
    }
    this.sunLight.color.lerp(_targetSunColor, 1 - Math.exp(-lightDamp * dt));
    this.sunLight.intensity = THREE.MathUtils.damp(
      this.sunLight.intensity,
      targetSunIntensity,
      lightDamp,
      dt,
    );
    this.sunLight.position.x = THREE.MathUtils.damp(
      this.sunLight.position.x,
      timeMeta.sunPosition[0],
      lightDamp,
      dt,
    );
    this.sunLight.position.y = THREE.MathUtils.damp(
      this.sunLight.position.y,
      timeMeta.sunPosition[1],
      lightDamp,
      dt,
    );
    this.sunLight.position.z = THREE.MathUtils.damp(
      this.sunLight.position.z,
      timeMeta.sunPosition[2],
      lightDamp,
      dt,
    );

    this.hemiLight.color.lerp(_targetHemiSky, 1 - Math.exp(-lightDamp * dt));
    this.hemiLight.groundColor.lerp(_targetHemiGround, 1 - Math.exp(-lightDamp * dt));
    this.hemiLight.intensity = THREE.MathUtils.damp(
      this.hemiLight.intensity,
      targetHemiIntensity,
      lightDamp,
      dt,
    );

    // 6. Smooth exponential damping for camera preset glides
    if (this.cameraTransitionActive) {
      const camLambda = 4.6;
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        _targetCamPos.x,
        camLambda,
        dt,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        _targetCamPos.y,
        camLambda,
        dt,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        _targetCamPos.z,
        camLambda,
        dt,
      );
      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        _targetLookAt.x,
        camLambda,
        dt,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        _targetLookAt.y,
        camLambda,
        dt,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        _targetLookAt.z,
        camLambda,
        dt,
      );

      if (
        this.camera.position.distanceToSquared(_targetCamPos) < 0.001 &&
        this.controls.target.distanceToSquared(_targetLookAt) < 0.001
      ) {
        this.cameraTransitionActive = false;
      }
    }

    this.controls.update();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.controls.dispose();
    this.envTexture.dispose();
    this.moveMarkerGeo.dispose();
    this.moveMarkerMat.dispose();
    this.princessRig.dispose();
    this.parentsRig.dispose();
    this.wheelRig.dispose();
    this.propsRig.dispose();
    this.worldEntities.dispose();
    this.envRig.dispose();
    this.materials.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
