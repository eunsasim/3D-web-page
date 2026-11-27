import * as THREE from 'three';
import { FLOWER_CATALOG, GARDEN_PLOT_COUNT, GardenPlotState } from '../game/gardenData';
import { GyubangMaterials } from './materials';

export interface BugEntity {
  uid: string;
  itemId: 'swallowtail' | 'emerald_butterfly' | 'gold_dragonfly';
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  homeX: number;
  homeZ: number;
  orbitR: number;
  speed: number;
  phase: number;
  active: boolean;
  respawnTimer: number;
}

export interface FishEntity {
  uid: string;
  baseItemId: 'pond_crucian' | 'sweetfish' | 'royal_koi';
  group: THREE.Group;
  tailMesh: THREE.Mesh;
  angle: number;
  radius: number;
  speed: number;
  bobOffset: number;
  active: boolean;
  respawnTimer: number;
}

export interface PickupEntity {
  uid: string;
  itemId: string;
  group: THREE.Group;
  glowRing: THREE.Mesh;
  hitMesh: THREE.Mesh;
  x: number;
  z: number;
  baseY: number;
  active: boolean;
  respawnTimer: number;
  hopTimer: number;
}

export interface FishingRuntimeState {
  phase: 'idle' | 'waiting' | 'biting';
  bobberPos: THREE.Vector3;
  targetFish: FishEntity | null;
  waitTimer: number;
  biteTimer: number;
  nibbleCount: number;
  nextNibbleAt: number;
  hasGoldRod: boolean;
}

export interface WorldEntitiesRig {
  group: THREE.Group;
  bugs: BugEntity[];
  pickups: PickupEntity[];
  fishingState: FishingRuntimeState;
  getNearestActiveBug: (px: number, pz: number, maxDist: number) => BugEntity | null;
  catchBug: (bug: BugEntity) => string;
  getNearestActivePickup: (px: number, pz: number, maxDist: number) => PickupEntity | null;
  collectPickup: (uid: string) => string | null;
  shakeNearestTree: (px: number, pz: number) => { shaken: boolean; spawnedItemId?: string };
  waterGardenSpot: (px: number, pz: number) => { watered: boolean; spawnedItemId?: string };
  startFishingCast: (px: number, pz: number, hasGoldRod: boolean) => boolean;
  cancelFishing: () => void;
  pullFishingLine: () => { hit: boolean; itemId?: string; missedReason?: 'early' | 'late' };
  isNearPond: (px: number, pz: number) => boolean;
  isNearGardenSpot: (px: number, pz: number) => boolean;
  syncGardenPlots: (plots: GardenPlotState[]) => void;
  update: (time: number, dt: number, onBiteAlert: () => void, onBiteExpired: () => void) => void;
  dispose: () => void;
}

const POND_CENTER_X = 2.6;
const POND_CENTER_Z = 2.6;
const POND_WATER_Y = 0.055;

export function createWorldEntities(
  materials: GyubangMaterials,
  groundY: number,
): WorldEntitiesRig {
  const geometries: THREE.BufferGeometry[] = [];
  const extraMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    extraMaterials.push(m);
    return m;
  };

  const group = new THREE.Group();
  group.name = 'animalCrossingWorldEntities';

  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  // =========================================================================
  // 1. FLYING 3D BUTTERFLIES & GOLDEN DRAGONFLY
  // =========================================================================
  const bugBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1d1612', roughness: 0.6 }));
  const swallowWingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f2b841',
      roughness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  const emeraldWingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#46c2b0',
      roughness: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  const dragonflyWingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffe885',
      roughness: 0.25,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    }),
  );

  const bugBodyGeo = trackGeo(new THREE.CapsuleGeometry(0.014, 0.06, 4, 8));
  bugBodyGeo.rotateX(Math.PI / 2);
  const butterflyWingGeo = trackGeo(new THREE.CircleGeometry(0.065, 8));
  butterflyWingGeo.scale(0.85, 1.35, 1);
  butterflyWingGeo.translate(0.045, 0, 0);

  const dragonflyWingGeo = trackGeo(new THREE.PlaneGeometry(0.11, 0.028));
  dragonflyWingGeo.translate(0.055, 0, 0);

  const bugSpawns: Array<{
    uid: string;
    itemId: BugEntity['itemId'];
    x: number;
    z: number;
    r: number;
    speed: number;
  }> = [
    { uid: 'bug_1', itemId: 'swallowtail', x: -4.1, z: 0.4, r: 0.9, speed: 1.15 },
    { uid: 'bug_2', itemId: 'swallowtail', x: 0.4, z: 6.1, r: 1.0, speed: 1.05 },
    { uid: 'bug_3', itemId: 'emerald_butterfly', x: 3.1, z: -1.1, r: 0.95, speed: 1.3 },
    { uid: 'bug_4', itemId: 'emerald_butterfly', x: -10.1, z: 0.9, r: 0.9, speed: 1.2 },
    { uid: 'bug_5', itemId: 'gold_dragonfly', x: 2.3, z: 1.5, r: 1.15, speed: 1.65 },
    { uid: 'bug_6', itemId: 'swallowtail', x: -2.4, z: 3.4, r: 0.85, speed: 1.1 },
  ];

  const bugs: BugEntity[] = bugSpawns.map((sp, idx) => {
    const bGroup = new THREE.Group();
    const isDragonfly = sp.itemId === 'gold_dragonfly';
    const wingMat =
      sp.itemId === 'swallowtail'
        ? swallowWingMat
        : sp.itemId === 'emerald_butterfly'
          ? emeraldWingMat
          : dragonflyWingMat;
    const wGeo = isDragonfly ? dragonflyWingGeo : butterflyWingGeo;

    const body = new THREE.Mesh(bugBodyGeo, isDragonfly ? materials.royalGold : bugBodyMat);
    if (isDragonfly) body.scale.set(0.85, 0.85, 1.5);
    bGroup.add(body);

    const leftWing = new THREE.Mesh(wGeo, wingMat);
    leftWing.rotation.x = -Math.PI / 2;
    leftWing.scale.x = -1;
    bGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wGeo, wingMat);
    rightWing.rotation.x = -Math.PI / 2;
    bGroup.add(rightWing);

    const bugHit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 8, 8)), hitMat);
    bugHit.layers.set(1);
    bugHit.userData = { interactId: 'world_bug', entityUid: sp.uid };
    bGroup.add(bugHit);

    bGroup.position.set(sp.x, groundY + 0.75, sp.z);
    group.add(bGroup);

    return {
      uid: sp.uid,
      itemId: sp.itemId,
      group: bGroup,
      leftWing,
      rightWing,
      homeX: sp.x,
      homeZ: sp.z,
      orbitR: sp.r,
      speed: sp.speed,
      phase: idx * 1.4,
      active: true,
      respawnTimer: 0,
    };
  });

  // =========================================================================
  // 2. SWIMMING POND FISH SHADOWS + 3D BOBBER & BITE EXCLAMATION "!"
  // =========================================================================
  const fishBodyGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 8));
  fishBodyGeo.scale(0.62, 0.42, 1.55);
  const fishTailGeo = trackGeo(new THREE.ConeGeometry(0.048, 0.09, 4));
  fishTailGeo.rotateX(Math.PI / 2);

  const crucianMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b2b2e', roughness: 0.5, transparent: true, opacity: 0.78 }),
  );
  const sweetfishMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#2b474d', roughness: 0.4, transparent: true, opacity: 0.82 }),
  );
  const koiMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#cf5338', roughness: 0.4, transparent: true, opacity: 0.86 }),
  );

  const fishes: FishEntity[] = (
    [
      { uid: 'fish_1', baseItemId: 'pond_crucian', r: 0.58, speed: 0.48, angle: 0.3, mat: crucianMat },
      { uid: 'fish_2', baseItemId: 'sweetfish', r: 0.82, speed: -0.38, angle: 2.5, mat: sweetfishMat },
      { uid: 'fish_3', baseItemId: 'royal_koi', r: 0.72, speed: 0.32, angle: 4.4, mat: koiMat },
    ] as const
  ).map((f) => {
    const fg = new THREE.Group();
    const body = new THREE.Mesh(fishBodyGeo, f.mat);
    fg.add(body);
    const tail = new THREE.Mesh(fishTailGeo, f.mat);
    tail.position.z = -0.11;
    fg.add(tail);
    fg.position.set(
      POND_CENTER_X + Math.cos(f.angle) * f.r,
      POND_WATER_Y - 0.02,
      POND_CENTER_Z + Math.sin(f.angle) * f.r,
    );
    group.add(fg);
    return {
      uid: f.uid,
      baseItemId: f.baseItemId,
      group: fg,
      tailMesh: tail,
      angle: f.angle,
      radius: f.r,
      speed: f.speed,
      bobOffset: 0,
      active: true,
      respawnTimer: 0,
    };
  });

  // Pond Layer 1 click target for one-click casting
  const pondHit = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.36, 1.36, 0.35, 16)), hitMat);
  pondHit.position.set(POND_CENTER_X, groundY + 0.18, POND_CENTER_Z);
  pondHit.layers.set(1);
  pondHit.userData = { interactId: 'pond_fish' };
  group.add(pondHit);

  // 3D Fishing Bobber, Water Ripple Ring, and Animal Crossing "!" Bite Marker
  const bobberGroup = new THREE.Group();
  bobberGroup.visible = false;
  group.add(bobberGroup);

  const bobberTop = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.042, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    materials.coralBead,
  );
  bobberGroup.add(bobberTop);

  const bobberBot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.042, 12, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)),
    materials.trimSilk,
  );
  bobberGroup.add(bobberBot);

  const rippleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#e6f8ff',
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  const rippleRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.08, 0.12, 24)), rippleMat);
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.y = 0.015;
  bobberGroup.add(rippleRing);

  const alertGroup = new THREE.Group();
  alertGroup.position.set(0, 0.28, 0);
  alertGroup.visible = false;
  bobberGroup.add(alertGroup);

  const alertBar = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.022, 0.1, 6, 8)),
    materials.royalGold,
  );
  alertBar.position.y = 0.07;
  alertGroup.add(alertBar);
  const alertDot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.024, 10, 10)),
    materials.coralBead,
  );
  alertGroup.add(alertDot);

  // =========================================================================
  // 3. HARVESTABLE 3D GROUND COLLECTIBLES (Spools, Dye Herbs, Scrolls, Fruits)
  // =========================================================================
  const glowRingGeo = trackGeo(new THREE.RingGeometry(0.16, 0.21, 20));
  glowRingGeo.rotateX(-Math.PI / 2);
  const glowRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#ffe07d',
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    }),
  );

  const buildPickupMesh = (itemId: string): THREE.Group => {
    const mGroup = new THREE.Group();
    if (itemId === 'silk_spool') {
      const spool = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12)),
        materials.trimSilk,
      );
      spool.position.y = 0.1;
      spool.rotation.z = 0.3;
      spool.castShadow = true;
      mGroup.add(spool);
      const core = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 12)),
        materials.wheelWood,
      );
      core.position.y = 0.04;
      mGroup.add(core);
    } else if (itemId === 'indigo_leaf' || itemId === 'safflower' || itemId === 'gardenia') {
      const leafMat =
        itemId === 'indigo_leaf'
          ? materials.jadeOrnament
          : itemId === 'safflower'
            ? materials.coralBead
            : materials.royalGold;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.058, 10, 8)), leafMat);
        petal.position.set(Math.cos(a) * 0.055, 0.09, Math.sin(a) * 0.055);
        petal.scale.set(1.1, 0.65, 0.9);
        petal.castShadow = true;
        mGroup.add(petal);
      }
    } else if (itemId === 'hanji_scroll') {
      const scroll = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 12)),
        materials.trimSilk,
      );
      scroll.rotation.z = Math.PI / 2;
      scroll.rotation.y = 0.4;
      scroll.position.y = 0.06;
      scroll.castShadow = true;
      mGroup.add(scroll);
      const tie = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12)),
        materials.ribbonSilk,
      );
      tie.rotation.z = Math.PI / 2;
      tie.rotation.y = 0.4;
      tie.position.y = 0.06;
      mGroup.add(tie);
    } else {
      // Palace pear or sweet persimmon
      const fruitMat = itemId === 'palace_pear' ? materials.royalGold : materials.coralBead;
      const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), fruitMat);
      fruit.position.y = 0.095;
      fruit.scale.set(1, itemId === 'palace_pear' ? 1.18 : 0.86, 1);
      fruit.castShadow = true;
      mGroup.add(fruit);
      const stem = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.04, 6)),
        materials.wheelWood,
      );
      stem.position.y = 0.19;
      mGroup.add(stem);
    }
    return mGroup;
  };

  const pickupSpawns: Array<{ uid: string; itemId: string; x: number; z: number }> = [
    { uid: 'pk_1', itemId: 'silk_spool', x: -1.65, z: 1.95 },
    { uid: 'pk_2', itemId: 'silk_spool', x: -3.7, z: -2.4 },
    { uid: 'pk_3', itemId: 'indigo_leaf', x: -5.2, z: 3.7 },
    { uid: 'pk_4', itemId: 'safflower', x: -3.2, z: 1.5 },
    { uid: 'pk_5', itemId: 'gardenia', x: 1.1, z: 5.7 },
    { uid: 'pk_6', itemId: 'hanji_scroll', x: 4.1, z: -1.4 },
    { uid: 'pk_7', itemId: 'hanji_scroll', x: 4.8, z: 3.4 },
    { uid: 'pk_8', itemId: 'palace_pear', x: 3.75, z: -0.45 },
    { uid: 'pk_9', itemId: 'sweet_persimmon', x: -4.75, z: -1.6 },
  ];

  const pickups: PickupEntity[] = [];

  const createPickupEntry = (
    uid: string,
    itemId: string,
    x: number,
    z: number,
    withHop = false,
  ): PickupEntity => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, groundY, z);

    const mesh = buildPickupMesh(itemId);
    pGroup.add(mesh);

    const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    glowRing.position.y = 0.03;
    pGroup.add(glowRing);

    const hitMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.45, 8)), hitMat);
    hitMesh.position.y = 0.22;
    hitMesh.layers.set(1);
    hitMesh.userData = { interactId: 'world_pickup', entityUid: uid };
    pGroup.add(hitMesh);

    group.add(pGroup);
    return {
      uid,
      itemId,
      group: pGroup,
      glowRing,
      hitMesh,
      x,
      z,
      baseY: groundY,
      active: true,
      respawnTimer: 0,
      hopTimer: withHop ? 0.55 : 0,
    };
  };

  pickupSpawns.forEach((sp) => {
    pickups.push(createPickupEntry(sp.uid, sp.itemId, sp.x, sp.z));
  });

  // Layer 1 Hitboxes on the Plum Tree (3.35, -1.65) and Pine Tree (-3.65, -2.1) for tree shaking
  const treeSpots = [
    { id: 'plum_tree', x: 3.35, z: -1.65, dropItem: 'palace_pear' },
    { id: 'pine_tree', x: -3.65, z: -2.1, dropItem: 'sweet_persimmon' },
  ];
  const treeCooldowns: Record<string, number> = { plum_tree: 0, pine_tree: 0 };

  treeSpots.forEach((ts) => {
    const tHit = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 0.65, 2.4, 10)), hitMat);
    tHit.position.set(ts.x, groundY + 1.2, ts.z);
    tHit.layers.set(1);
    tHit.userData = { interactId: 'garden_tree', treeId: ts.id };
    group.add(tHit);
  });

  const gardenSpots = [
    { x: -4.1, z: 0.45, rewardItem: 'safflower' },
    { x: 0.5, z: 6.4, rewardItem: 'gardenia' },
    { x: -10.2, z: 0.0, rewardItem: 'indigo_leaf' },
    { x: 3.35, z: -1.65, rewardItem: 'silk_spool' },
    { x: 0.0, z: -9.3, rewardItem: 'safflower' },
  ];

  // =========================================================================
  // 4. BACKYARD FLOWER GARDEN PLOTS (뒷마당 6칸 꽃밭 + 만개 시 3D 꿀벌·나비)
  // =========================================================================
  const backyardGardenGroup = new THREE.Group();
  backyardGardenGroup.position.set(0, groundY + 0.08, -10.8);
  group.add(backyardGardenGroup);

  const soilDryMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6b4d32', roughness: 0.95 }));
  const soilMoistMat = trackMat(new THREE.MeshStandardMaterial({ color: '#422c19', roughness: 0.85 }));
  const seedDotMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e9cc84', roughness: 0.6 }));
  const stemGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: '#458b4e', roughness: 0.65 }));

  const moundGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.54, 0.07, 14));
  const seedDotGeo = trackGeo(new THREE.SphereGeometry(0.025, 6, 6));
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.032, 0.34, 8));
  stemGeo.translate(0, 0.17, 0);
  const leafGeo = trackGeo(new THREE.SphereGeometry(0.08, 8, 6));
  leafGeo.scale(1.4, 0.32, 0.72);
  const budGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 8));
  const petalGeo3d = trackGeo(new THREE.SphereGeometry(0.078, 10, 8));
  petalGeo3d.scale(1.15, 0.52, 0.95);
  const centerGeo3d = trackGeo(new THREE.SphereGeometry(0.068, 10, 8));

  interface BackyardPlotRig {
    plotGroup: THREE.Group;
    moundMesh: THREE.Mesh;
    seedsGroup: THREE.Group;
    sproutGroup: THREE.Group;
    budGroup: THREE.Group;
    bloomGroup: THREE.Group;
    petalMat: THREE.MeshStandardMaterial;
    centerMat: THREE.MeshStandardMaterial;
  }

  const backyardPlotRigs: BackyardPlotRig[] = [];
  const plotCoords: Array<[number, number]> = [
    [-1.55, -0.52],
    [0.0, -0.52],
    [1.55, -0.52],
    [-1.55, 0.52],
    [0.0, 0.52],
    [1.55, 0.52],
  ];

  for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
    const [px, pz] = plotCoords[i];
    const plotGroup = new THREE.Group();
    plotGroup.position.set(px, 0, pz);
    backyardGardenGroup.add(plotGroup);

    const moundMesh = new THREE.Mesh(moundGeo, soilDryMat);
    moundMesh.position.y = 0.03;
    moundMesh.receiveShadow = true;
    plotGroup.add(moundMesh);

    const seedsGroup = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const dot = new THREE.Mesh(seedDotGeo, seedDotMat);
      dot.position.set(Math.cos(ang) * 0.14, 0.075, Math.sin(ang) * 0.14);
      seedsGroup.add(dot);
    }
    seedsGroup.visible = false;
    plotGroup.add(seedsGroup);

    const sproutGroup = new THREE.Group();
    const sStem = new THREE.Mesh(stemGeo, stemGreenMat);
    sStem.scale.set(0.8, 0.45, 0.8);
    sproutGroup.add(sStem);
    const sLeafL = new THREE.Mesh(leafGeo, stemGreenMat);
    sLeafL.position.set(-0.07, 0.16, 0);
    sLeafL.rotation.z = 0.35;
    sproutGroup.add(sLeafL);
    const sLeafR = new THREE.Mesh(leafGeo, stemGreenMat);
    sLeafR.position.set(0.07, 0.16, 0);
    sLeafR.rotation.z = -0.35;
    sproutGroup.add(sLeafR);
    sproutGroup.visible = false;
    plotGroup.add(sproutGroup);

    const petalMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e4527a', roughness: 0.45 }));
    const centerMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ffd452', roughness: 0.45 }));

    const budGroup = new THREE.Group();
    const bStem = new THREE.Mesh(stemGeo, stemGreenMat);
    bStem.scale.set(1.0, 0.88, 1.0);
    budGroup.add(bStem);
    const bLeaf1 = new THREE.Mesh(leafGeo, stemGreenMat);
    bLeaf1.position.set(-0.1, 0.18, 0.04);
    bLeaf1.rotation.z = 0.3;
    budGroup.add(bLeaf1);
    const bLeaf2 = new THREE.Mesh(leafGeo, stemGreenMat);
    bLeaf2.position.set(0.1, 0.22, -0.04);
    bLeaf2.rotation.z = -0.3;
    budGroup.add(bLeaf2);
    const budSphere = new THREE.Mesh(budGeo, petalMat);
    budSphere.position.y = 0.33;
    budSphere.castShadow = true;
    budGroup.add(budSphere);
    budGroup.visible = false;
    plotGroup.add(budGroup);

    const bloomGroup = new THREE.Group();
    // Cluster of 3 lush flowers per plot so it feels richly filled!
    const flowerOffsets: Array<[number, number, number]> = [
      [0, 0, 1.15],
      [-0.22, 0.14, 0.88],
      [0.21, -0.12, 0.92],
    ];
    flowerOffsets.forEach(([fx, fz, fScale]) => {
      const fSub = new THREE.Group();
      fSub.position.set(fx, 0, fz);
      fSub.scale.setScalar(fScale);
      const fStem = new THREE.Mesh(stemGeo, stemGreenMat);
      fStem.scale.set(1.1, 1.15, 1.1);
      fSub.add(fStem);
      const fLeafL = new THREE.Mesh(leafGeo, stemGreenMat);
      fLeafL.position.set(-0.11, 0.2, 0.03);
      fLeafL.rotation.z = 0.28;
      fSub.add(fLeafL);
      const fLeafR = new THREE.Mesh(leafGeo, stemGreenMat);
      fLeafR.position.set(0.11, 0.24, -0.03);
      fLeafR.rotation.z = -0.28;
      fSub.add(fLeafR);

      const head = new THREE.Group();
      head.position.y = 0.41;
      for (let p = 0; p < 6; p++) {
        const pang = (p / 6) * Math.PI * 2;
        const pet = new THREE.Mesh(petalGeo3d, petalMat);
        pet.position.set(Math.cos(pang) * 0.095, 0, Math.sin(pang) * 0.095);
        pet.rotation.y = -pang;
        pet.castShadow = true;
        head.add(pet);
      }
      const center = new THREE.Mesh(centerGeo3d, centerMat);
      center.position.y = 0.025;
      head.add(center);
      fSub.add(head);
      bloomGroup.add(fSub);
    });
    bloomGroup.visible = false;
    plotGroup.add(bloomGroup);

    backyardPlotRigs.push({
      plotGroup,
      moundMesh,
      seedsGroup,
      sproutGroup,
      budGroup,
      bloomGroup,
      petalMat,
      centerMat,
    });
  }

  // 3D Honeybees (꿀벌) & Extra Backyard Butterflies (나비) that appear as flowers bloom!
  const beeYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f6c932', roughness: 0.38 }));
  const beeStripeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#241a10', roughness: 0.55 }));
  const beeWingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.2,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    }),
  );
  const beeBodyGeo = trackGeo(new THREE.SphereGeometry(0.038, 10, 8));
  beeBodyGeo.scale(0.85, 0.85, 1.35);
  const beeBandGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.022, 10));
  beeBandGeo.rotateX(Math.PI / 2);
  const beeWingGeo = trackGeo(new THREE.CircleGeometry(0.036, 8));
  beeWingGeo.scale(0.75, 1.4, 1);

  interface BackyardVisitor {
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    isBee: boolean;
    phase: number;
    radiusX: number;
    radiusZ: number;
    speed: number;
    baseY: number;
  }

  const backyardVisitors: BackyardVisitor[] = [];
  const pinkWingMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f588ab', roughness: 0.4, side: THREE.DoubleSide }),
  );
  const visitorWingMats = [swallowWingMat, emeraldWingMat, pinkWingMat];

  for (let i = 0; i < 6; i++) {
    // 6 Honeybees
    const bg = new THREE.Group();
    const bBody = new THREE.Mesh(beeBodyGeo, beeYellowMat);
    bg.add(bBody);
    const band = new THREE.Mesh(beeBandGeo, beeStripeMat);
    bg.add(band);
    const lw = new THREE.Mesh(beeWingGeo, beeWingMat);
    lw.rotation.x = -Math.PI / 2;
    lw.position.set(-0.028, 0.026, 0);
    bg.add(lw);
    const rw = new THREE.Mesh(beeWingGeo, beeWingMat);
    rw.rotation.x = -Math.PI / 2;
    rw.position.set(0.028, 0.026, 0);
    bg.add(rw);
    bg.visible = false;
    backyardGardenGroup.add(bg);
    backyardVisitors.push({
      group: bg,
      leftWing: lw,
      rightWing: rw,
      isBee: true,
      phase: i * 1.15,
      radiusX: 1.4 + (i % 3) * 0.45,
      radiusZ: 0.65 + (i % 2) * 0.35,
      speed: 1.55 + (i % 3) * 0.28,
      baseY: 0.62 + (i % 3) * 0.14,
    });
  }

  for (let i = 0; i < 6; i++) {
    // 6 Backyard Butterflies
    const bfg = new THREE.Group();
    const body = new THREE.Mesh(bugBodyGeo, bugBodyMat);
    bfg.add(body);
    const wMat = visitorWingMats[i % visitorWingMats.length];
    const lw = new THREE.Mesh(butterflyWingGeo, wMat);
    lw.rotation.x = -Math.PI / 2;
    lw.scale.x = -1;
    bfg.add(lw);
    const rw = new THREE.Mesh(butterflyWingGeo, wMat);
    rw.rotation.x = -Math.PI / 2;
    bfg.add(rw);
    bfg.visible = false;
    backyardGardenGroup.add(bfg);
    backyardVisitors.push({
      group: bfg,
      leftWing: lw,
      rightWing: rw,
      isBee: false,
      phase: i * 1.45 + 0.5,
      radiusX: 1.7 + (i % 2) * 0.55,
      radiusZ: 0.8 + (i % 3) * 0.25,
      speed: 0.95 + (i % 3) * 0.2,
      baseY: 0.78 + (i % 2) * 0.18,
    });
  }

  let backyardBloomedCount = 0;
  let backyardAllBloomed = false;

  const syncGardenPlots = (plots: GardenPlotState[]) => {
    let bloomed = 0;
    for (let i = 0; i < backyardPlotRigs.length; i++) {
      const rig = backyardPlotRigs[i];
      const st = plots[i];
      if (!st) continue;
      const meta = FLOWER_CATALOG[st.flowerKind];
      rig.petalMat.color.set(meta.petalHex);
      rig.centerMat.color.set(meta.centerHex);
      rig.moundMesh.material = st.stage >= 1 ? soilMoistMat : soilDryMat;
      rig.seedsGroup.visible = st.stage === 1;
      rig.sproutGroup.visible = st.stage === 2;
      rig.budGroup.visible = st.stage === 3;
      rig.bloomGroup.visible = st.stage === 4;
      if (st.stage === 4) bloomed++;
    }
    backyardBloomedCount = bloomed;
    backyardAllBloomed = bloomed >= GARDEN_PLOT_COUNT;
  };
  let waterSpotCooldown = 0;
  let dynamicDropIdx = 0;

  const fishingState: FishingRuntimeState = {
    phase: 'idle',
    bobberPos: new THREE.Vector3(),
    targetFish: null,
    waitTimer: 0,
    biteTimer: 0,
    nibbleCount: 0,
    nextNibbleAt: 0,
    hasGoldRod: false,
  };

  let ripplePulse = 0;

  const spawnTransientDrop = (itemId: string, x: number, z: number) => {
    const uid = `drop_${dynamicDropIdx++}`;
    const entry = createPickupEntry(uid, itemId, x, z, true);
    pickups.push(entry);
  };

  const getNearestActiveBug = (px: number, pz: number, maxDist: number): BugEntity | null => {
    let best: BugEntity | null = null;
    let bestD = maxDist;
    for (let i = 0; i < bugs.length; i++) {
      const b = bugs[i];
      if (!b.active) continue;
      const d = Math.hypot(b.group.position.x - px, b.group.position.z - pz);
      if (d <= bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  };

  const catchBug = (bug: BugEntity): string => {
    bug.active = false;
    bug.respawnTimer = 18;
    bug.group.visible = false;
    return bug.itemId;
  };

  const getNearestActivePickup = (px: number, pz: number, maxDist: number): PickupEntity | null => {
    let best: PickupEntity | null = null;
    let bestD = maxDist;
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (!p.active) continue;
      const d = Math.hypot(p.x - px, p.z - pz);
      if (d <= bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  };

  const collectPickup = (uid: string): string | null => {
    const p = pickups.find((item) => item.uid === uid && item.active);
    if (!p) return null;
    p.active = false;
    p.group.visible = false;
    p.respawnTimer = uid.startsWith('drop_') ? 99999 : 20;
    return p.itemId;
  };

  const shakeNearestTree = (px: number, pz: number) => {
    for (let i = 0; i < treeSpots.length; i++) {
      const ts = treeSpots[i];
      if (Math.hypot(px - ts.x, pz - ts.z) <= 1.95 && treeCooldowns[ts.id] <= 0) {
        treeCooldowns[ts.id] = 22;
        const dropAngle = Math.atan2(pz - ts.z, px - ts.x) + (Math.random() - 0.5) * 0.6;
        const dx = ts.x + Math.cos(dropAngle) * 1.05;
        const dz = ts.z + Math.sin(dropAngle) * 1.05;
        spawnTransientDrop(ts.dropItem, dx, dz);
        return { shaken: true, spawnedItemId: ts.dropItem };
      }
    }
    return { shaken: false };
  };

  const isNearGardenSpot = (px: number, pz: number) =>
    gardenSpots.some((g) => Math.hypot(px - g.x, pz - g.z) <= 2.1);

  const waterGardenSpot = (px: number, pz: number) => {
    if (waterSpotCooldown > 0) return { watered: true };
    for (let i = 0; i < gardenSpots.length; i++) {
      const g = gardenSpots[i];
      if (Math.hypot(px - g.x, pz - g.z) <= 2.1) {
        waterSpotCooldown = 4.0;
        const dx = g.x + (Math.random() - 0.5) * 0.9;
        const dz = g.z + 0.75;
        spawnTransientDrop(g.rewardItem, dx, dz);
        return { watered: true, spawnedItemId: g.rewardItem };
      }
    }
    return { watered: false };
  };

  const isNearPond = (px: number, pz: number) => {
    const d = Math.hypot(px - POND_CENTER_X, pz - POND_CENTER_Z);
    return d >= 1.25 && d <= 2.85;
  };

  const startFishingCast = (px: number, pz: number, hasGoldRod: boolean): boolean => {
    if (!isNearPond(px, pz)) return false;
    const dx = POND_CENTER_X - px;
    const dz = POND_CENTER_Z - pz;
    const len = Math.max(0.001, Math.hypot(dx, dz));
    const castX = POND_CENTER_X - (dx / len) * 0.45;
    const castZ = POND_CENTER_Z - (dz / len) * 0.45;

    fishingState.phase = 'waiting';
    fishingState.bobberPos.set(castX, POND_WATER_Y + 0.01, castZ);
    fishingState.hasGoldRod = hasGoldRod;
    fishingState.waitTimer = hasGoldRod ? 1.8 + Math.random() * 1.2 : 2.6 + Math.random() * 1.6;
    fishingState.biteTimer = 0;
    fishingState.nibbleCount = 0;
    fishingState.nextNibbleAt = fishingState.waitTimer * 0.55;

    const activeFishes = fishes.filter((f) => f.active);
    fishingState.targetFish =
      activeFishes.length > 0
        ? activeFishes[Math.floor(Math.random() * activeFishes.length)]
        : fishes[0];
    if (fishingState.targetFish) {
      fishingState.targetFish.active = true;
      fishingState.targetFish.group.visible = true;
    }

    bobberGroup.position.copy(fishingState.bobberPos);
    bobberGroup.visible = true;
    alertGroup.visible = false;
    ripplePulse = 1.0;
    return true;
  };

  const cancelFishing = () => {
    fishingState.phase = 'idle';
    fishingState.targetFish = null;
    bobberGroup.visible = false;
    alertGroup.visible = false;
  };

  const pullFishingLine = (): {
    hit: boolean;
    itemId?: string;
    missedReason?: 'early' | 'late';
  } => {
    if (fishingState.phase === 'biting') {
      const fish = fishingState.targetFish;
      if (fish) {
        fish.active = false;
        fish.respawnTimer = 14;
        fish.group.visible = false;
      }
      const roll = Math.random();
      let itemId: string = fish ? fish.baseItemId : 'pond_crucian';
      if (fishingState.hasGoldRod && roll > 0.72) {
        itemId = 'golden_carp';
      } else if (roll > 0.9) {
        itemId = 'golden_carp';
      } else if (roll > 0.62) {
        itemId = 'royal_koi';
      }
      cancelFishing();
      return { hit: true, itemId };
    }
    if (fishingState.phase === 'waiting') {
      cancelFishing();
      return { hit: false, missedReason: 'early' };
    }
    return { hit: false };
  };

  const update = (
    time: number,
    dt: number,
    onBiteAlert: () => void,
    onBiteExpired: () => void,
  ) => {
    if (waterSpotCooldown > 0) waterSpotCooldown = Math.max(0, waterSpotCooldown - dt);
    Object.keys(treeCooldowns).forEach((k) => {
      if (treeCooldowns[k] > 0) treeCooldowns[k] = Math.max(0, treeCooldowns[k] - dt);
    });

    // 1. Update flying butterflies & dragonfly
    for (let i = 0; i < bugs.length; i++) {
      const b = bugs[i];
      if (!b.active) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) {
          b.active = true;
          b.group.visible = true;
        }
        continue;
      }
      const t = time * b.speed + b.phase;
      const nx = b.homeX + Math.cos(t) * b.orbitR;
      const nz = b.homeZ + Math.sin(t * 1.3) * (b.orbitR * 0.75);
      const ny = groundY + 0.68 + Math.sin(time * 3.4 + b.phase) * 0.14;
      const vx = -Math.sin(t) * b.orbitR * b.speed;
      const vz = Math.cos(t * 1.3) * (b.orbitR * 0.75) * b.speed * 1.3;

      b.group.position.set(nx, ny, nz);
      b.group.rotation.y = Math.atan2(vx, vz);

      const flap = Math.sin(time * 16 + b.phase) * 0.85;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // 2. Update ground pickups & hop animation
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (!p.active) {
        if (p.respawnTimer < 9000) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.active = true;
            p.group.visible = true;
          }
        }
        continue;
      }
      if (p.hopTimer > 0) {
        p.hopTimer = Math.max(0, p.hopTimer - dt);
        const hopPhase = 1 - p.hopTimer / 0.55;
        p.group.position.y = p.baseY + Math.sin(hopPhase * Math.PI) * 0.45;
      } else {
        p.group.position.y = p.baseY + Math.sin(time * 2.5 + i) * 0.025;
      }
      p.glowRing.scale.setScalar(0.92 + Math.sin(time * 3.8 + i) * 0.1);
    }

    // 3. Update swimming pond fish & active fishing bobber
    for (let i = 0; i < fishes.length; i++) {
      const f = fishes[i];
      if (!f.active) {
        f.respawnTimer -= dt;
        if (f.respawnTimer <= 0) {
          f.active = true;
          f.group.visible = true;
        }
        continue;
      }

      if (fishingState.phase !== 'idle' && fishingState.targetFish === f) {
        // Swim directly toward bobber
        const bx = fishingState.bobberPos.x;
        const bz = fishingState.bobberPos.z;
        const dx = bx - f.group.position.x;
        const dz = bz - f.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.16) {
          const step = Math.min(dist - 0.15, dt * 0.85);
          f.group.position.x += (dx / dist) * step;
          f.group.position.z += (dz / dist) * step;
        }
        f.group.rotation.y = Math.atan2(dx, dz);
        f.tailMesh.rotation.y = Math.sin(time * 12) * 0.42;
      } else {
        f.angle += f.speed * dt;
        const nx = POND_CENTER_X + Math.cos(f.angle) * f.radius;
        const nz = POND_CENTER_Z + Math.sin(f.angle) * f.radius;
        f.group.position.set(nx, POND_WATER_Y - 0.02, nz);
        const dirSign = f.speed >= 0 ? 1 : -1;
        f.group.rotation.y = Math.atan2(-Math.sin(f.angle) * dirSign, Math.cos(f.angle) * dirSign);
        f.tailMesh.rotation.y = Math.sin(time * 7 + i) * 0.28;
      }
    }

    if (fishingState.phase === 'waiting') {
      fishingState.waitTimer -= dt;
      bobberGroup.position.y = POND_WATER_Y + Math.sin(time * 4.5) * 0.008;

      if (fishingState.waitTimer <= fishingState.nextNibbleAt && fishingState.nibbleCount < 1) {
        fishingState.nibbleCount++;
        bobberGroup.position.y = POND_WATER_Y - 0.022;
        ripplePulse = 1.0;
      }
      if (fishingState.waitTimer <= 0) {
        fishingState.phase = 'biting';
        fishingState.biteTimer = fishingState.hasGoldRod ? 1.85 : 1.45;
        alertGroup.visible = true;
        ripplePulse = 1.25;
        onBiteAlert();
      }
    } else if (fishingState.phase === 'biting') {
      fishingState.biteTimer -= dt;
      bobberGroup.position.y = POND_WATER_Y - 0.036 + Math.sin(time * 28) * 0.01;
      alertGroup.scale.setScalar(1.0 + Math.sin(time * 18) * 0.14);
      if (fishingState.biteTimer <= 0) {
        cancelFishing();
        onBiteExpired();
      }
    }

    if (bobberGroup.visible) {
      ripplePulse = Math.max(0, ripplePulse - dt * 0.85);
      const rScale = 1 + (1 - ripplePulse) * 2.2;
      rippleRing.scale.setScalar(rScale);
      rippleMat.opacity = ripplePulse * 0.72;
    }
    // 4. Animate Backyard Garden sprouts sway + blooming 3D Bees & Butterflies!
    for (let i = 0; i < backyardPlotRigs.length; i++) {
      const rig = backyardPlotRigs[i];
      const sway = Math.sin(time * 2.1 + i * 0.8) * 0.045;
      rig.sproutGroup.rotation.z = sway;
      rig.budGroup.rotation.z = sway * 0.85;
      rig.bloomGroup.rotation.z = sway * 0.7;
    }

    let visibleBees = backyardAllBloomed ? 6 : Math.min(2, Math.floor(backyardBloomedCount / 2));
    let visibleButterflies = backyardAllBloomed ? 6 : backyardBloomedCount;
    for (let i = 0; i < backyardVisitors.length; i++) {
      const v = backyardVisitors[i];
      const shouldShow = v.isBee ? visibleBees-- > 0 : visibleButterflies-- > 0;
      v.group.visible = shouldShow;
      if (!shouldShow) continue;

      const t = time * v.speed + v.phase;
      const nx = Math.cos(t) * v.radiusX + Math.sin(t * 2.1) * 0.35;
      const nz = Math.sin(t * 1.4) * v.radiusZ;
      const ny = v.baseY + Math.sin(time * (v.isBee ? 6.5 : 3.4) + v.phase) * 0.12;
      const vx = -Math.sin(t) * v.radiusX * v.speed;
      const vz = Math.cos(t * 1.4) * v.radiusZ * v.speed * 1.4;
      v.group.position.set(nx, ny, nz);
      v.group.rotation.y = Math.atan2(vx, vz);

      const flap = Math.sin(time * (v.isBee ? 38 : 16) + v.phase) * (v.isBee ? 0.6 : 0.88);
      v.leftWing.rotation.z = flap;
      v.rightWing.rotation.z = -flap;
    }
  };

  return {
    group,
    bugs,
    pickups,
    fishingState,
    getNearestActiveBug,
    catchBug,
    getNearestActivePickup,
    collectPickup,
    shakeNearestTree,
    waterGardenSpot,
    startFishingCast,
    cancelFishing,
    pullFishingLine,
    isNearPond,
    isNearGardenSpot,
    syncGardenPlots,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      extraMaterials.forEach((m) => m.dispose());
    },
  };
}
