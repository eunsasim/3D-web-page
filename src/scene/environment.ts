import * as THREE from 'three';
import { GyubangMaterials } from './materials';
import {
  createContactShadowTexture,
  createPalaceFlagstoneTexture,
  createPalacePlaqueTexture,
  createPetalTexture,
} from './textures';
import { SCENE_COORDS, TimeOfDayId, WeatherKind } from './types';

export interface EnvironmentRig {
  group: THREE.Group;
  deckY: number;
  groundY: number;
  walkableMeshes: THREE.Object3D[];
  getGroundHeightAt: (x: number, z: number) => number;
  resolveWalkPosition: (x: number, z: number, out: THREE.Vector2) => void;
  update: (
    time: number,
    dt: number,
    timeOfDay: TimeOfDayId,
    weather: WeatherKind,
    windFactor: number,
  ) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function createCourtyardEnvironment(materials: GyubangMaterials): EnvironmentRig {
  const geometries: THREE.BufferGeometry[] = [];
  const extraMaterials: THREE.Material[] = [];
  const extraTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    extraMaterials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    extraTextures.push(t);
    return t;
  };

  const group = new THREE.Group();
  group.name = 'courtyardEnvironment';

  const groundY = 0;
  const deckY = 0.42;

  // =========================================================================
  // 1. SEAMLESS EXTENDED COURTYARD TERRAIN & DISTANT SANSUHWA MOUNTAINS
  // =========================================================================
  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#6f7758',
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const groundMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(72, 64)), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = groundY;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Inner Palace Bakseok Flagstone Courtyard (박석 마당)
  const flagstoneTex = trackTex(createPalaceFlagstoneTexture(4));
  const madangMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: flagstoneTex,
      color: '#d8cbb8',
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  const madangDisc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(23.5, 0.03, 18.2)), madangMat);
  madangDisc.position.set(0, groundY + 0.015, 0.8);
  madangDisc.receiveShadow = true;
  group.add(madangDisc);

  // Central Royal Processional Stone Walkway (어도 · 삼도) leading up to Palace Hall
  const eodoBorderMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#cfc4b2', roughness: 0.72, metalness: 0.04 }),
  );
  const eodoPath = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.9, 0.04, 8.6)),
    eodoBorderMat,
  );
  eodoPath.position.set(0, groundY + 0.02, 5.95);
  eodoPath.receiveShadow = true;
  group.add(eodoPath);

  // Joseon Court Rank Stones (품계석) & Bronze Palace Cauldrons (드므) along Royal Walkway
  const rankStoneGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.42, 0.14));
  const rankBaseGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.1, 0.24));
  [4.1, 6.2, 8.3].forEach((rz) => {
    [-1.45, 1.45].forEach((rx) => {
      const rBase = new THREE.Mesh(rankBaseGeo, materials.graniteStone);
      rBase.position.set(rx, groundY + 0.05, rz);
      rBase.receiveShadow = true;
      group.add(rBase);

      const rStone = new THREE.Mesh(rankStoneGeo, materials.graniteStone);
      rStone.position.set(rx, groundY + 0.31, rz);
      rStone.castShadow = true;
      group.add(rStone);
    });
  });

  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#463b2d', roughness: 0.38, metalness: 0.72 }),
  );
  [-3.05, 3.05].forEach((dx) => {
    const cauldronBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 0.16, 16)),
      materials.graniteStone,
    );
    cauldronBase.position.set(dx, groundY + 0.08, 2.05);
    group.add(cauldronBase);

    const cauldron = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.34, 18, 12, 0, Math.PI * 2, 0.35, Math.PI * 0.65)),
      bronzeMat,
    );
    cauldron.position.set(dx, groundY + 0.36, 2.05);
    cauldron.castShadow = true;
    group.add(cauldron);
  });

  // Distant layered misty Sansuhwa mountain silhouettes around perimeter
  const mountainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#5c6b73',
      roughness: 0.95,
      metalness: 0.0,
    }),
  );
  const peakGeo = trackGeo(new THREE.ConeGeometry(10, 14, 7));
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2;
    const dist = 36 + (i % 3) * 6;
    const peak = new THREE.Mesh(peakGeo, mountainMat);
    peak.position.set(Math.cos(ang) * dist, 4.2 + (i % 2) * 2.2, Math.sin(ang) * dist);
    peak.scale.set(1.25 + (i % 3) * 0.4, 0.75 + (i % 4) * 0.25, 1.15);
    peak.rotation.y = ang;
    group.add(peak);
  }

  // =========================================================================
  // 2. ROYAL GYUBANG PAVILION (기단, 대청마루, 단청 기둥, 창호지 문, 기와 처마)
  // =========================================================================
  const pavilion = new THREE.Group();
  group.add(pavilion);

  // Double-Tiered Granite Royal Palace Foundation (월대 · 기단)
  const woldaeLower = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.3, 0.18, 4.4)),
    materials.graniteStone,
  );
  woldaeLower.position.set(0, 0.09, -0.35);
  woldaeLower.castShadow = true;
  woldaeLower.receiveShadow = true;
  pavilion.add(woldaeLower);

  const gidan = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.35, 0.24, 3.75)),
    materials.graniteStone,
  );
  gidan.position.set(0, 0.28, -0.35);
  gidan.castShadow = true;
  gidan.receiveShadow = true;
  pavilion.add(gidan);

  // Front granite palace stairs + Royal carved Dapdo ramp
  const stepGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.14, 0.44));
  const step1 = new THREE.Mesh(stepGeo, materials.graniteStone);
  step1.position.set(0, 0.07, 1.72);
  step1.receiveShadow = true;
  pavilion.add(step1);

  const step2 = new THREE.Mesh(stepGeo, materials.graniteStone);
  step2.position.set(0, 0.21, 1.5);
  step2.receiveShadow = true;
  pavilion.add(step2);

  // Carved stone balustrades (궁궐 돌난간) flanking front Woldae terrace
  const stonePostGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.44, 0.11));
  const stoneCapGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 10));
  const stoneBarGeo = trackGeo(new THREE.BoxGeometry(1.75, 0.07, 0.08));
  [-1.92, 1.92].forEach((bx) => {
    const bar = new THREE.Mesh(stoneBarGeo, materials.graniteStone);
    bar.position.set(bx, 0.5, 1.62);
    pavilion.add(bar);
    [-0.8, 0, 0.8].forEach((ox) => {
      const post = new THREE.Mesh(stonePostGeo, materials.graniteStone);
      post.position.set(bx + ox, 0.38, 1.62);
      pavilion.add(post);
      const cap = new THREE.Mesh(stoneCapGeo, materials.graniteStone);
      cap.position.set(bx + ox, 0.63, 1.62);
      pavilion.add(cap);
    });
  });

  // Warm timber Daecheong-maru deck
  const deckMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.1, 0.08, 3.55)),
    materials.deckWood,
  );
  deckMesh.position.set(0, deckY - 0.04, -0.35);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  pavilion.add(deckMesh);

  // Soft Radial Contact Shadow Plane directly beneath Princess & Pedaling Wheel
  const shadowTex = trackTex(createContactShadowTexture());
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    }),
  );
  const contactShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.1, 2.2)),
    contactShadowMat,
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0.1, deckY + 0.015, 0.15);
  pavilion.add(contactShadow);

  // Crimson Royal Palace Pillars + Granite Juchutdol Plinths + Dancheong Capitals (공포)
  const redPillarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#8f2d28',
      roughness: 0.46,
      metalness: 0.04,
    }),
  );
  const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.21, 0.12, 16));
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.125, 2.75, 18));
  const capitalGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.18, 0.32));

  const pillarCoords: [number, number][] = [
    [-2.25, -1.9],
    [-0.95, -1.9],
    [0.95, -1.9],
    [2.25, -1.9],
    [-2.25, 1.15],
    [2.25, 1.15],
  ];
  pillarCoords.forEach(([px, pz]) => {
    const plinth = new THREE.Mesh(plinthGeo, materials.graniteStone);
    plinth.position.set(px, deckY + 0.06, pz);
    plinth.receiveShadow = true;
    pavilion.add(plinth);

    const pillar = new THREE.Mesh(pillarGeo, redPillarMat);
    pillar.position.set(px, deckY + 1.43, pz);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    pavilion.add(pillar);

    const capital = new THREE.Mesh(capitalGeo, materials.dancheong);
    capital.position.set(px, deckY + 2.72, pz);
    pavilion.add(capital);
  });

  // Back wall translucent Hanji lattice sliding doors (Changhoji)
  const doorFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.35, 2.35, 0.08)),
    materials.darkLacquer,
  );
  doorFrame.position.set(0, deckY + 1.19, -1.94);
  doorFrame.castShadow = true;
  doorFrame.receiveShadow = true;
  pavilion.add(doorFrame);

  const doorPanelGeo = trackGeo(new THREE.PlaneGeometry(0.92, 2.08));
  [-1.56, -0.52, 0.52, 1.56].forEach((dx) => {
    const panel = new THREE.Mesh(doorPanelGeo, materials.hanjiDoor);
    panel.position.set(dx, deckY + 1.19, -1.895);
    panel.receiveShadow = true;
    pavilion.add(panel);
  });

  // Dancheong painted eaves beams & Royal Palace Signboard (규방전 閨房殿 현판)
  const beamFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.95, 0.3, 0.26)),
    materials.dancheong,
  );
  beamFront.position.set(0, deckY + 2.72, 1.15);
  beamFront.castShadow = true;
  pavilion.add(beamFront);

  const plaqueTex = trackTex(createPalacePlaqueTexture(4));
  const plaqueMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.38,
      metalness: 0.22,
    }),
  );
  const plaqueMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.52, 0.56, 0.08)),
    plaqueMat,
  );
  plaqueMesh.position.set(0, deckY + 2.76, 1.32);
  plaqueMesh.castShadow = true;
  pavilion.add(plaqueMesh);

  const beamBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.95, 0.3, 0.26)),
    materials.dancheong,
  );
  beamBack.position.set(0, deckY + 2.72, -1.9);
  pavilion.add(beamBack);

  [-2.25, 2.25].forEach((bx) => {
    const sideBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.26, 0.3, 3.3)),
      materials.dancheong,
    );
    sideBeam.position.set(bx, deckY + 2.72, -0.35);
    sideBeam.castShadow = true;
    pavilion.add(sideBeam);
  });

  // Grand Double-Tiered Joseon Palace Roof (2층 중층 팔작지붕 + 치미)
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, deckY + 2.9, -0.35);
  pavilion.add(roofGroup);

  const lowerRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(4.55, 0.95, 4)),
    materials.giwaTile,
  );
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.22, 1.0, 0.96);
  lowerRoof.position.set(0, 0.42, 0);
  lowerRoof.castShadow = true;
  roofGroup.add(lowerRoof);

  // Upper palace clerestory story (2층 중층부)
  const upperStory = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.45, 0.65, 2.25)),
    materials.dancheong,
  );
  upperStory.position.set(0, 0.92, 0);
  upperStory.castShadow = true;
  roofGroup.add(upperStory);

  const upperRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(3.55, 1.15, 4)),
    materials.giwaTile,
  );
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.scale.set(1.22, 1.0, 0.94);
  upperRoof.position.set(0, 1.62, 0);
  upperRoof.castShadow = true;
  roofGroup.add(upperRoof);

  const roofRidge = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 3.15, 12)),
    materials.giwaTile,
  );
  roofRidge.rotation.z = Math.PI / 2;
  roofRidge.position.set(0, 2.2, 0);
  roofGroup.add(roofRidge);

  // Gold-tipped Chimi (치미) ridge finials at both ends of palace roof
  [-1.62, 1.62].forEach((cx) => {
    const chimi = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.11, 0.34, 8)),
      materials.royalGold,
    );
    chimi.position.set(cx, 2.34, 0);
    chimi.rotation.z = cx < 0 ? 0.25 : -0.25;
    roofGroup.add(chimi);
  });

  // Wooden carved veranda railing on left & right sides
  const railPostGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.42, 0.06));
  const railBarGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.05, 2.9));
  [-2.42, 2.42].forEach((rx) => {
    const topBar = new THREE.Mesh(railBarGeo, materials.wheelWood);
    topBar.position.set(rx, deckY + 0.4, -0.35);
    topBar.castShadow = true;
    pavilion.add(topBar);
    for (let z = -1.55; z <= 0.9; z += 0.6) {
      const rp = new THREE.Mesh(railPostGeo, materials.wheelWood);
      rp.position.set(rx, deckY + 0.21, z);
      pavilion.add(rp);
    }
  });

  // Flanking Palace Corridor Galleries (좌우 궁궐 행각 · 익랑) enclosing the royal court
  const buildPalaceWing = (centerX: number, centerZ: number, lengthX: number, rotY = 0) => {
    const wing = new THREE.Group();
    wing.position.set(centerX, groundY, centerZ);
    wing.rotation.y = rotY;

    const wBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lengthX, 0.26, 2.1)),
      materials.graniteStone,
    );
    wBase.position.y = 0.13;
    wBase.receiveShadow = true;
    wing.add(wBase);

    const wWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lengthX - 0.3, 2.05, 0.18)),
      materials.hanjiDoor,
    );
    wWall.position.set(0, 1.28, -0.65);
    wWall.receiveShadow = true;
    wing.add(wWall);

    const bayCount = Math.max(2, Math.round(lengthX / 2.2));
    for (let b = 0; b <= bayCount; b++) {
      const px = -lengthX * 0.46 + (b / bayCount) * (lengthX * 0.92);
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 2.15, 12)),
        redPillarMat,
      );
      col.position.set(px, 1.32, 0.72);
      col.castShadow = true;
      wing.add(col);
    }

    const wBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lengthX - 0.1, 0.22, 1.7)),
      materials.dancheong,
    );
    wBeam.position.set(0, 2.42, 0.02);
    wing.add(wBeam);

    const wRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(lengthX * 0.76, 0.95, 4)),
      materials.giwaTile,
    );
    wRoof.rotation.y = Math.PI / 4;
    wRoof.scale.set(1.05, 1.0, 0.42);
    wRoof.position.set(0, 2.95, 0.02);
    wRoof.castShadow = true;
    wing.add(wRoof);

    group.add(wing);
  };

  // Back-left & back-right royal palace corridor wings + side palace wings
  buildPalaceWing(-8.6, -7.2, 8.8, 0);
  buildPalaceWing(8.6, -7.2, 8.8, 0);
  buildPalaceWing(-14.6, 1.2, 11.4, Math.PI / 2);
  buildPalaceWing(14.6, 1.2, 11.4, -Math.PI / 2);

  // =========================================================================
  // 3. LOTUS POND (연못과 연꽃) AT (+2.6, groundY, +2.6)
  // =========================================================================
  const pondGroup = new THREE.Group();
  pondGroup.position.set(2.6, groundY, 2.6);
  group.add(pondGroup);

  const pondStoneRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.38, 0.14, 10, 32)),
    materials.graniteStone,
  );
  pondStoneRim.rotation.x = Math.PI / 2;
  pondStoneRim.position.y = 0.05;
  pondStoneRim.receiveShadow = true;
  pondGroup.add(pondStoneRim);

  const pondWaterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#2e5d66',
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );
  const pondWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.34, 32)),
    pondWaterMat,
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.04;
  pondWater.receiveShadow = true;
  pondGroup.add(pondWater);

  // Lily pads & Lotus blossoms
  const padMat = trackMat(new THREE.MeshStandardMaterial({ color: '#42784d', roughness: 0.65 }));
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.015, 16, 1, false, 0, Math.PI * 1.82));
  const lotusPetalMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f29eb0', roughness: 0.45 }));
  const lotusPetalGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.14, 6));

  [
    [-0.45, -0.25],
    [0.38, 0.35],
    [-0.1, 0.55],
    [0.52, -0.4],
  ].forEach(([lx, lz], idx) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(lx, 0.052, lz);
    pad.rotation.y = idx * 1.3;
    pad.scale.setScalar(0.85 + (idx % 2) * 0.3);
    pondGroup.add(pad);

    if (idx < 3) {
      const lotus = new THREE.Group();
      lotus.position.set(lx, 0.06, lz);
      for (let p = 0; p < 6; p++) {
        const ang = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(lotusPetalGeo, lotusPetalMat);
        petal.position.set(Math.cos(ang) * 0.04, 0.05, Math.sin(ang) * 0.04);
        petal.rotation.z = -Math.cos(ang) * 0.45;
        petal.rotation.x = Math.sin(ang) * 0.45;
        lotus.add(petal);
      }
      pondGroup.add(lotus);
    }
  });

  // =========================================================================
  // 4. KOREAN PLUM BLOSSOM TREE (매화나무), PINE (소나무) & BAMBOO GROVE (대나무)
  // =========================================================================
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#4d372b', roughness: 0.88 }));
  const pineNeedleMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b5438', roughness: 0.78 }));
  const plumBlossomMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f5b3c4', roughness: 0.55 }));
  const bambooStalkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6b8744', roughness: 0.52 }));

  // Gnarled Korean Plum Blossom Tree on right-back (+3.3, 0, -1.6)
  const plumTree = new THREE.Group();
  plumTree.position.set(3.35, groundY, -1.65);
  group.add(plumTree);

  const plumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.25, 1.1, 0.15),
    new THREE.Vector3(-0.65, 2.25, 0.35),
    new THREE.Vector3(-1.1, 2.95, 0.4),
  ]);
  const plumTrunk = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(plumCurve, 20, 0.16, 10, false)), barkMat);
  plumTrunk.castShadow = true;
  plumTree.add(plumTrunk);

  const plumBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.4, 1.6, 0.2),
    new THREE.Vector3(0.35, 2.4, -0.2),
    new THREE.Vector3(0.85, 2.9, -0.1),
  ]);
  const plumBranch = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(plumBranchCurve, 14, 0.08, 8, false)), barkMat);
  plumBranch.castShadow = true;
  plumTree.add(plumBranch);

  // Instanced Plum Blossoms on tree canopy
  const blossomGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
  const blossomCount = 48;
  const blossomInst = new THREE.InstancedMesh(blossomGeo, plumBlossomMat, blossomCount);
  blossomInst.castShadow = true;
  const blossomCenters = [
    new THREE.Vector3(-1.05, 2.95, 0.42),
    new THREE.Vector3(-0.55, 2.55, 0.25),
    new THREE.Vector3(0.75, 2.85, -0.1),
    new THREE.Vector3(0.2, 2.65, -0.15),
  ];
  for (let i = 0; i < blossomCount; i++) {
    const c = blossomCenters[i % blossomCenters.length];
    _dummy.position.set(
      c.x + (Math.random() - 0.5) * 0.95,
      c.y + (Math.random() - 0.5) * 0.65,
      c.z + (Math.random() - 0.5) * 0.95,
    );
    _dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    _dummy.scale.setScalar(0.85 + Math.random() * 0.35);
    _dummy.updateMatrix();
    blossomInst.setMatrixAt(i, _dummy.matrix);
    _color.setHex(i % 3 === 0 ? 0xfad2dd : i % 3 === 1 ? 0xf29fb5 : 0xffeef3);
    blossomInst.setColorAt(i, _color);
  }
  blossomInst.instanceMatrix.needsUpdate = true;
  if (blossomInst.instanceColor) blossomInst.instanceColor.needsUpdate = true;
  blossomInst.computeBoundingSphere();
  plumTree.add(blossomInst);

  // Gnarled Korean Pine (Sonamu) on left-back (-3.65, 0, -2.1)
  const pineTree = new THREE.Group();
  pineTree.position.set(-3.65, groundY, -2.1);
  group.add(pineTree);

  const pineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.3, 1.3, 0.1),
    new THREE.Vector3(0.1, 2.6, 0.25),
    new THREE.Vector3(0.55, 3.6, 0.35),
  ]);
  const pineTrunk = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(pineCurve, 20, 0.18, 10, false)), barkMat);
  pineTrunk.castShadow = true;
  pineTree.add(pineTrunk);

  const pinePadGeo = trackGeo(new THREE.SphereGeometry(0.75, 16, 12));
  [
    [0.55, 3.65, 0.35, 1.25],
    [-0.1, 2.95, 0.25, 0.95],
    [0.85, 3.1, 0.05, 0.85],
  ].forEach(([px, py, pz, s]) => {
    const pad = new THREE.Mesh(pinePadGeo, pineNeedleMat);
    pad.position.set(px, py, pz);
    pad.scale.set(s * 1.2, s * 0.45, s);
    pad.castShadow = true;
    pineTree.add(pad);
  });

  // Swaying Bamboo Grove (Daenamu) on left edge (-3.6, 0, 0.5)
  const bambooGrove = new THREE.Group();
  bambooGrove.position.set(-3.65, groundY, 0.6);
  group.add(bambooGrove);

  const bambooStalks: THREE.Mesh[] = [];
  const stalkGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.054, 3.4, 10));
  stalkGeo.translate(0, 1.7, 0);
  const bambooCoords: [number, number, number][] = [
    [0, 0, 1.0],
    [-0.45, 0.35, 0.88],
    [0.32, -0.45, 1.12],
    [-0.28, -0.55, 0.94],
    [0.45, 0.42, 0.82],
    [-0.65, -0.1, 1.05],
  ];
  bambooCoords.forEach(([bx, bz, bh]) => {
    const stalk = new THREE.Mesh(stalkGeo, bambooStalkMat);
    stalk.position.set(bx, 0, bz);
    stalk.scale.set(1, bh, 1);
    stalk.castShadow = true;
    bambooGrove.add(stalk);
    bambooStalks.push(stalk);
  });

  // Carved Granite Korean Stone Lantern (Seokdeung) beside stairs (-1.45, groundY, 2.55)
  const seokdeung = new THREE.Group();
  seokdeung.position.set(-1.35, groundY, 2.6);
  group.add(seokdeung);

  const sdBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 6)), materials.graniteStone);
  sdBase.position.y = 0.08;
  sdBase.castShadow = true;
  seokdeung.add(sdBase);

  const sdPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 0.56, 6)), materials.graniteStone);
  sdPost.position.y = 0.44;
  sdPost.castShadow = true;
  seokdeung.add(sdPost);

  const sdChamber = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 6)), materials.hanjiDoor);
  sdChamber.position.y = 0.84;
  seokdeung.add(sdChamber);

  const sdRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.22, 6)), materials.graniteStone);
  sdRoof.position.y = 1.07;
  sdRoof.castShadow = true;
  seokdeung.add(sdRoof);

  // =========================================================================
  // 5. INSTANCED COURTYARD GRASS TUFTS (Zero-GC Instancing)
  // =========================================================================
  const tuftGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.26, 5));
  tuftGeo.translate(0, 0.13, 0);
  const tuftMat = trackMat(new THREE.MeshStandardMaterial({ color: '#5f7b45', roughness: 0.88 }));
  const tuftCount = 130;
  const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  for (let i = 0; i < tuftCount; i++) {
    const ang = (i / tuftCount) * Math.PI * 2 + (i % 5) * 0.2;
    const rad = 10.6 + (i % 8) * 1.1;
    _dummy.position.set(Math.cos(ang) * rad, groundY, Math.sin(ang) * rad);
    _dummy.rotation.set((Math.random() - 0.5) * 0.2, Math.random() * Math.PI, (Math.random() - 0.5) * 0.2);
    _dummy.scale.setScalar(0.85 + Math.random() * 0.35);
    _dummy.updateMatrix();
    tuftInst.setMatrixAt(i, _dummy.matrix);
    _color.setHSL(0.24 + (Math.random() - 0.5) * 0.04, 0.32, 0.36 + (Math.random() - 0.5) * 0.08);
    tuftInst.setColorAt(i, _color);
  }
  tuftInst.instanceMatrix.needsUpdate = true;
  if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
  tuftInst.computeBoundingSphere();
  group.add(tuftInst);

  // =========================================================================
  // 6. DYNAMIC FLOATING PLUM BLOSSOM PETALS & FIREFLIES (Points)
  // =========================================================================
  const petalCount = 95;
  const petalPositions = new Float32Array(petalCount * 3);
  const petalSeeds = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 20.0;
    petalPositions[i * 3 + 1] = 0.4 + Math.random() * 4.5;
    petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 16.0;
    petalSeeds[i * 3] = Math.random() * Math.PI * 2;
    petalSeeds[i * 3 + 1] = 0.28 + Math.random() * 0.32;
    petalSeeds[i * 3 + 2] = 0.4 + Math.random() * 0.6;
  }
  const petalGeo = trackGeo(new THREE.BufferGeometry());
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));

  const petalTex = trackTex(createPetalTexture());
  const petalMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.14,
      map: petalTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
    }),
  );
  const petalsPoints = new THREE.Points(petalGeo, petalMat);
  petalsPoints.frustumCulled = false;
  group.add(petalsPoints);

  const fireflyCount = 48;
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffSeeds = new Float32Array(fireflyCount * 2);
  for (let i = 0; i < fireflyCount; i++) {
    ffPositions[i * 3] = (Math.random() - 0.5) * 18.0;
    ffPositions[i * 3 + 1] = 0.5 + Math.random() * 2.6;
    ffPositions[i * 3 + 2] = (Math.random() - 0.5) * 14.0;
    ffSeeds[i * 2] = Math.random() * Math.PI * 2;
    ffSeeds[i * 2 + 1] = 0.6 + Math.random() * 0.9;
  }
  const ffGeo = trackGeo(new THREE.BufferGeometry());
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.085,
      color: '#ffe07a',
      transparent: true,
      depthWrite: false,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    }),
  );
  const fireflyPoints = new THREE.Points(ffGeo, ffMat);
  fireflyPoints.frustumCulled = false;
  group.add(fireflyPoints);

  // =========================================================================
  // 6B. WEATHER SYSTEMS: RAIN STREAKS, POND RIPPLES, SNOWFALL & WIND RIBBONS
  // =========================================================================
  // 1) Rain streaks (LineSegments)
  const rainCount = 340;
  const rainSeeds = new Float32Array(rainCount * 4); // x, y, z, speed
  const rainVerts = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 26.0;
    const ry = 0.2 + Math.random() * 11.0;
    const rz = (Math.random() - 0.5) * 24.0;
    rainSeeds[i * 4] = rx;
    rainSeeds[i * 4 + 1] = ry;
    rainSeeds[i * 4 + 2] = rz;
    rainSeeds[i * 4 + 3] = 9.5 + Math.random() * 4.5;
    rainVerts[i * 6] = rx;
    rainVerts[i * 6 + 1] = ry;
    rainVerts[i * 6 + 2] = rz;
    rainVerts[i * 6 + 3] = rx - 0.08;
    rainVerts[i * 6 + 4] = ry + 0.52;
    rainVerts[i * 6 + 5] = rz - 0.03;
  }
  const rainGeo = trackGeo(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainVerts, 3));
  const rainMat = trackMat(
    new THREE.LineBasicMaterial({
      color: '#cfe4f7',
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    }),
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  group.add(rainLines);

  // Pond Rain Ripples
  const rippleGeo = trackGeo(new THREE.RingGeometry(0.06, 0.095, 24));
  rippleGeo.rotateX(-Math.PI / 2);
  const pondRipples: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  const rippleCoords: Array<[number, number]> = [
    [2.15, 2.25],
    [2.95, 2.9],
    [2.45, 3.1],
    [3.1, 2.15],
    [2.6, 2.55],
  ];
  rippleCoords.forEach(([rx, rz], idx) => {
    const rMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#dff2ff',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const rMesh = new THREE.Mesh(rippleGeo, rMat);
    rMesh.position.set(rx, groundY + 0.056, rz);
    rMesh.visible = false;
    group.add(rMesh);
    pondRipples.push({ mesh: rMesh, mat: rMat, phase: idx * 0.2 });
  });

  // 2) Snowflakes (Points)
  const snowCount = 360;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSeeds = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 26.0;
    snowPositions[i * 3 + 1] = 0.2 + Math.random() * 10.5;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 24.0;
    snowSeeds[i * 3] = Math.random() * Math.PI * 2;
    snowSeeds[i * 3 + 1] = 1.15 + Math.random() * 0.75;
    snowSeeds[i * 3 + 2] = 0.6 + Math.random() * 0.7;
  }
  const snowGeo = trackGeo(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.16,
      map: petalTex,
      color: '#f5faff',
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    }),
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  snowPoints.visible = false;
  group.add(snowPoints);

  // 3) Sweeping Wind Streaks (LineSegments)
  const windCount = 52;
  const windSeeds = new Float32Array(windCount * 4); // x, y, z, speed
  const windVerts = new Float32Array(windCount * 6);
  for (let i = 0; i < windCount; i++) {
    const wx = (Math.random() - 0.5) * 26.0;
    const wy = 0.45 + Math.random() * 4.5;
    const wz = (Math.random() - 0.5) * 22.0;
    windSeeds[i * 4] = wx;
    windSeeds[i * 4 + 1] = wy;
    windSeeds[i * 4 + 2] = wz;
    windSeeds[i * 4 + 3] = 5.5 + Math.random() * 4.0;
    windVerts[i * 6] = wx;
    windVerts[i * 6 + 1] = wy;
    windVerts[i * 6 + 2] = wz;
    windVerts[i * 6 + 3] = wx - 1.35;
    windVerts[i * 6 + 4] = wy + 0.04;
    windVerts[i * 6 + 5] = wz - 0.18;
  }
  const windGeo = trackGeo(new THREE.BufferGeometry());
  windGeo.setAttribute('position', new THREE.BufferAttribute(windVerts, 3));
  const windMat = trackMat(
    new THREE.LineBasicMaterial({
      color: '#eef6fc',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  const windLines = new THREE.LineSegments(windGeo, windMat);
  windLines.frustumCulled = false;
  windLines.visible = false;
  group.add(windLines);

  const _grassDryColor = new THREE.Color('#6f7758');
  const _grassSnowColor = new THREE.Color('#9ea9a1');
  const _madangDryColor = new THREE.Color('#d8cbb8');
  const _madangSnowColor = new THREE.Color('#dde4eb');

  // =========================================================================
  // 7. WIDE STEPPING-STONE PATHS CONNECTING ALL ZONES, PARENTS & PEONIES
  // =========================================================================
  const stonePathGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.46, 0.04, 14));
  const pathPoints: [number, number][] = [
    // Front stair landing
    [0, 2.25],
    [0, 3.2],
    // Path to Embroidery Zone (-5.4, -2.6) & Dyeing Zone (-6.8, 2.8)
    [-1.4, 2.75],
    [-2.8, 2.05],
    [-4.3, 2.3],
    [-3.1, -0.9],
    [-4.1, -1.7],
    // Path to West Queen Soheon Terrace (-9.2, -0.4)
    [-5.6, 0.3],
    [-7.1, -0.1],
    // Path to Minhwa Zone (5.5, -2.4) & Hangul Study Zone (6.2, 3.8)
    [1.6, 1.5],
    [3.2, -0.6],
    [4.2, -1.5],
    [4.3, 3.3],
    [5.2, 3.6],
    // Path to East King Sejong Terrace (9.2, -1.0)
    [6.6, -1.6],
    [7.8, -1.25],
    // Path to South Tea Pavilion (-2.2, 6.2) & Jogakbo Gyubang Zone (-5.6, 6.4)
    [-0.6, 4.2],
    [-1.2, 5.0],
    [-4.1, 4.9],
    [-4.8, 5.6],
    // Path to Jang Yeong-sil Science Terrace (4.8, 6.8)
    [2.0, 6.3],
    [3.1, 6.55],
    // Paths around Gyubangjeon leading to Backyard Flower Garden (0, -10.8)
    [-3.15, -3.5],
    [-2.4, -5.2],
    [-1.4, -6.9],
    [-0.6, -8.4],
    [3.15, -3.5],
    [2.4, -5.2],
    [1.4, -6.9],
    [0.6, -8.4],
  ];
  pathPoints.forEach(([sx, sz], idx) => {
    const stone = new THREE.Mesh(stonePathGeo, materials.graniteStone);
    stone.position.set(sx, groundY + 0.025, sz);
    stone.rotation.y = idx * 0.7;
    stone.scale.set(1.0 + (idx % 2) * 0.12, 1, 0.85);
    stone.receiveShadow = true;
    group.add(stone);
  });

  // Backyard Flower Garden Timber & Granite Frame (뒷마당 꽃밭 화단 틀) at (0, groundY, -10.8)
  const backyardFrameGroup = new THREE.Group();
  backyardFrameGroup.position.set(0, groundY, -10.8);
  group.add(backyardFrameGroup);

  const bedFloorMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#4c3624', roughness: 0.96 }),
  );
  const bedFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.1, 0.08, 2.3)),
    bedFloorMat,
  );
  bedFloor.position.y = 0.04;
  bedFloor.receiveShadow = true;
  backyardFrameGroup.add(bedFloor);

  // Granite + Wood garden bed edging beams
  const edgeFrontBackGeo = trackGeo(new THREE.BoxGeometry(5.36, 0.18, 0.16));
  const edgeSideGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.18, 2.52));
  [-1.22, 1.22].forEach((ez) => {
    const beam = new THREE.Mesh(edgeFrontBackGeo, materials.wheelWood);
    beam.position.set(0, 0.09, ez);
    beam.castShadow = true;
    beam.receiveShadow = true;
    backyardFrameGroup.add(beam);
  });
  [-2.6, 2.6].forEach((ex) => {
    const beam = new THREE.Mesh(edgeSideGeo, materials.wheelWood);
    beam.position.set(ex, 0.09, 0);
    beam.castShadow = true;
    beam.receiveShadow = true;
    backyardFrameGroup.add(beam);
  });

  // Little Wooden Signpost beside Backyard Garden
  const signPost = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.68, 8)),
    materials.wheelWood,
  );
  signPost.position.set(-2.95, 0.34, 1.25);
  signPost.castShadow = true;
  backyardFrameGroup.add(signPost);

  const signBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.06)),
    materials.dancheong,
  );
  signBoard.position.set(-2.95, 0.66, 1.25);
  signBoard.rotation.y = 0.28;
  signBoard.castShadow = true;
  backyardFrameGroup.add(signBoard);

  // Blooming Peony Flower Beds (모란 화단) in West & South Courtyard
  const peonyBushMat = trackMat(new THREE.MeshStandardMaterial({ color: '#3b6b42', roughness: 0.8 }));
  const peonyBloomMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e66378', roughness: 0.48 }));
  const bushGeo = trackGeo(new THREE.SphereGeometry(0.32, 12, 10));
  const bloomGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
  [
    [-4.35, 0.45],
    [-3.85, -0.25],
    [-10.4, -1.6],
    [-10.2, 1.2],
    [0.5, 6.4],
  ].forEach(([bx, bz]) => {
    const bush = new THREE.Mesh(bushGeo, peonyBushMat);
    bush.position.set(bx, groundY + 0.22, bz);
    bush.scale.set(1.2, 0.85, 1.1);
    bush.castShadow = true;
    group.add(bush);
    for (let f = 0; f < 4; f++) {
      const fl = new THREE.Mesh(bloomGeo, peonyBloomMat);
      fl.position.set(
        bx + Math.cos(f * 1.6) * 0.2,
        groundY + 0.36 + (f % 2) * 0.08,
        bz + Math.sin(f * 1.6) * 0.2,
      );
      group.add(fl);
    }
  });

  // Extra scenic outer pines framing the spacious palace grounds
  [
    [-11.8, -5.8],
    [11.6, -5.6],
    [11.8, 6.2],
  ].forEach(([tx, tz]) => {
    const extraPine = new THREE.Group();
    extraPine.position.set(tx, groundY, tz);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 3.2, 10)), barkMat);
    trunk.position.y = 1.6;
    trunk.castShadow = true;
    extraPine.add(trunk);
    const canopy = new THREE.Mesh(pinePadGeo, pineNeedleMat);
    canopy.position.set(0, 3.35, 0);
    canopy.scale.set(1.5, 0.6, 1.4);
    canopy.castShadow = true;
    extraPine.add(canopy);
    group.add(extraPine);
  });

  // Wide Palace Courtyard Garden Wall (Kkot-dam) far along outer horizon (radius = 16.5)
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c4b8a6', roughness: 0.88 }));
  for (let i = -5; i <= 5; i++) {
    const ang = -Math.PI * 0.5 + i * 0.2;
    const rad = 16.5;
    const seg = new THREE.Group();
    seg.position.set(Math.cos(ang) * rad, groundY, Math.sin(ang) * rad);
    seg.rotation.y = -ang + Math.PI / 2;

    const wallBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 1.1, 0.3)), wallMat);
    wallBody.position.y = 0.55;
    wallBody.castShadow = true;
    wallBody.receiveShadow = true;
    seg.add(wallBody);

    const wallRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.22, 0.16, 0.46)), materials.giwaTile);
    wallRoof.position.y = 1.15;
    wallRoof.castShadow = true;
    seg.add(wallRoof);

    group.add(seg);
  }

  // =========================================================================
  // 8. LOTUS-VIEW TEA PAVILION (연꽃 다정 정자) AT SCENE_COORDS.teaPavilion
  // =========================================================================
  const teaPavGroup = new THREE.Group();
  const tpX = SCENE_COORDS.teaPavilion.x;
  const tpZ = SCENE_COORDS.teaPavilion.z;
  const tpDeckY = SCENE_COORDS.teaPavilion.deckY;
  const tpYaw = Math.atan2(2.6 - tpX, 2.6 - tpZ); // Face northeast toward the lotus pond
  teaPavGroup.position.set(tpX, groundY, tpZ);
  teaPavGroup.rotation.y = tpYaw;
  group.add(teaPavGroup);

  const tpBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.38, 1.48, 0.2, 8)),
    materials.graniteStone,
  );
  tpBase.position.y = 0.1;
  tpBase.receiveShadow = true;
  tpBase.castShadow = true;
  teaPavGroup.add(tpBase);

  const tpDeck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.3, 1.34, 0.06, 8)),
    materials.deckWood,
  );
  tpDeck.position.y = tpDeckY - 0.02;
  tpDeck.receiveShadow = true;
  teaPavGroup.add(tpDeck);

  // Corner crimson pillars & curved octagonal Giwa roof
  const tpPostGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.078, 2.05, 14));
  const tpCornerCoords: [number, number][] = [
    [-0.92, -0.92],
    [0.92, -0.92],
    [-0.92, 0.92],
    [0.92, 0.92],
  ];
  tpCornerCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(tpPostGeo, redPillarMat);
    post.position.set(px, tpDeckY + 1.02, pz);
    post.castShadow = true;
    teaPavGroup.add(post);
  });

  // Low decorative railing along the back/sides so front pond view stays open
  const tpRailGeo = trackGeo(new THREE.BoxGeometry(1.84, 0.05, 0.06));
  const tpBackRail = new THREE.Mesh(tpRailGeo, materials.wheelWood);
  tpBackRail.position.set(0, tpDeckY + 0.34, -0.92);
  teaPavGroup.add(tpBackRail);

  const tpEave = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.1, 0.16, 2.1)),
    materials.dancheong,
  );
  tpEave.position.y = tpDeckY + 2.06;
  tpEave.castShadow = true;
  teaPavGroup.add(tpEave);

  const tpRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(1.95, 0.85, 8)),
    materials.giwaTile,
  );
  tpRoof.position.y = tpDeckY + 2.52;
  tpRoof.castShadow = true;
  teaPavGroup.add(tpRoof);

  // Royal Silk Tea Cushion (Bangseok) centered on the Pavilion deck
  const teaCushion = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.4, 0.075, 24)),
    materials.ribbonSilk,
  );
  teaCushion.position.set(0, tpDeckY + 0.038, -0.05);
  teaCushion.castShadow = true;
  teaCushion.receiveShadow = true;
  teaPavGroup.add(teaCushion);

  // Low Korean Soban Tea Table + Celadon Teapot + Teacups + Dasik Sweets
  const tpTable = new THREE.Group();
  tpTable.position.set(0.14, tpDeckY, 0.56);
  teaPavGroup.add(tpTable);

  const tpSoban = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.22, 12)),
    materials.darkLacquer,
  );
  tpSoban.position.y = 0.11;
  tpSoban.castShadow = true;
  tpTable.add(tpSoban);

  const tpTeapot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.072, 16, 14)),
    materials.celadonCeramic,
  );
  tpTeapot.position.set(-0.07, 0.28, -0.02);
  tpTeapot.castShadow = true;
  tpTable.add(tpTeapot);

  const tpSpout = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.018, 0.07, 8)),
    materials.celadonCeramic,
  );
  tpSpout.rotation.z = -0.7;
  tpSpout.position.set(-0.01, 0.29, -0.02);
  tpTable.add(tpSpout);

  const tpCup = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.02, 0.042, 14)),
    materials.celadonCeramic,
  );
  tpCup.position.set(0.09, 0.242, -0.08);
  tpTable.add(tpCup);

  const sweetsPlate = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.07, 0.018, 16)),
    materials.trimSilk,
  );
  sweetsPlate.position.set(0.06, 0.23, 0.09);
  tpTable.add(sweetsPlate);

  [
    [-0.025, 0],
    [0.025, 0.02],
    [0, -0.03],
  ].forEach(([dx, dz], idx) => {
    const dasik = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 10)),
      idx === 0 ? materials.royalGold : idx === 1 ? materials.chimaSilk : materials.jadeOrnament,
    );
    dasik.position.set(0.06 + dx, 0.246, 0.09 + dz);
    tpTable.add(dasik);
  });

  // Gentle Warm Tea Steam Particles rising above the Soban tea table
  const steamCount = 18;
  const steamPositions = new Float32Array(steamCount * 3);
  const steamSeeds = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamPositions[i * 3] = (Math.random() - 0.5) * 0.14;
    steamPositions[i * 3 + 1] = 0.34 + (i / steamCount) * 0.45;
    steamPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.14;
    steamSeeds[i] = Math.random() * Math.PI * 2;
  }
  const steamGeo = trackGeo(new THREE.BufferGeometry());
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  const steamMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.09,
      map: petalTex,
      color: '#fffaf0',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  steamPoints.frustumCulled = false;
  tpTable.add(steamPoints);

  // Stepping stones leading from front courtyard to Tea Pavilion
  [
    [-1.1, 3.35],
    [-1.68, 3.72],
  ].forEach(([sx, sz], idx) => {
    const stone = new THREE.Mesh(stonePathGeo, materials.graniteStone);
    stone.position.set(sx, groundY + 0.025, sz);
    stone.rotation.y = idx * 0.5 + 0.4;
    stone.receiveShadow = true;
    group.add(stone);
  });

  // Layer 1 Hit Proxies for Tea Pavilion + Flower Viewing Spots
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const teaHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 1.8, 2.3)), hitMat);
  teaHit.position.set(0, 0.95, 0);
  teaHit.layers.set(1);
  teaHit.userData = { interactId: 'tea_pavilion' };
  teaPavGroup.add(teaHit);

  const lotusViewHit = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.1, 1.0, 12)), hitMat);
  lotusViewHit.position.set(SCENE_COORDS.flowerLotus.x, groundY + 0.5, SCENE_COORDS.flowerLotus.z);
  lotusViewHit.layers.set(1);
  lotusViewHit.userData = { interactId: 'flower_lotus' };
  group.add(lotusViewHit);

  const peonyViewHit = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.0, 1.0, 1.0, 12)), hitMat);
  peonyViewHit.position.set(SCENE_COORDS.flowerPeony.x, groundY + 0.5, SCENE_COORDS.flowerPeony.z);
  peonyViewHit.layers.set(1);
  peonyViewHit.userData = { interactId: 'flower_peony' };
  group.add(peonyViewHit);

  const backyardGardenHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.1, 2.8)), hitMat);
  backyardGardenHit.position.set(0, groundY + 0.5, -10.8);
  backyardGardenHit.layers.set(1);
  backyardGardenHit.userData = { interactId: 'backyard_garden' };
  group.add(backyardGardenHit);

  const walkableMeshes: THREE.Object3D[] = [groundMesh, madangDisc, eodoPath, deckMesh, step1, step2, tpDeck];

  const getGroundHeightAt = (x: number, z: number): number => {
    // On Daecheong-maru central pavilion deck
    if (Math.abs(x) <= 2.4 && z >= -1.95 && z <= 1.28) {
      return deckY;
    }
    // Front granite staircase ramp
    if (Math.abs(x) <= 0.85 && z > 1.28 && z <= 1.92) {
      const t = 1 - (z - 1.28) / (1.92 - 1.28);
      return THREE.MathUtils.lerp(groundY, deckY, THREE.MathUtils.clamp(t, 0, 1));
    }
    // Raised Lotus-View Tea Pavilion deck
    const dTea = Math.hypot(x - SCENE_COORDS.teaPavilion.x, z - SCENE_COORDS.teaPavilion.z);
    if (dTea < 1.32) return SCENE_COORDS.teaPavilion.deckY;

    // Separated Gyubang Experience Zone Terraces
    if (Math.hypot(x - -5.4, z - -2.6) < 1.35) return groundY + 0.22;
    if (Math.hypot(x - -6.8, z - 2.8) < 1.68) return groundY + 0.06;
    if (Math.hypot(x - 5.5, z - -2.4) < 1.35) return groundY + 0.22;
    if (Math.hypot(x - 6.2, z - 3.8) < 1.35) return groundY + 0.22;
    if (Math.hypot(x - -5.6, z - 6.4) < 1.38) return groundY + 0.22;

    // Raised royal terraces for King Sejong, Queen Soheon & Jang Yeong-sil
    const dSejong = Math.hypot(x - SCENE_COORDS.sejong.x, z - SCENE_COORDS.sejong.z);
    if (dSejong < 1.38) return groundY + 0.06;
    const dSoheon = Math.hypot(x - SCENE_COORDS.soheon.x, z - SCENE_COORDS.soheon.z);
    if (dSoheon < 1.42) return groundY + 0.06;
    const dJang = Math.hypot(x - SCENE_COORDS.jangyeongsil.x, z - SCENE_COORDS.jangyeongsil.z);
    if (dJang < 1.46) return groundY + 0.06;

    return groundY;
  };

  const obstacles: Array<{ x: number; z: number; r: number }> = [
    { x: 2.6, z: 2.6, r: 1.55 }, // Lotus pond
    { x: -1.35, z: 2.6, r: 0.42 }, // Stone lantern
    { x: 3.35, z: -1.65, r: 0.5 }, // Plum tree trunk
    { x: -3.65, z: -2.1, r: 0.5 }, // Pine trunk
    { x: 0.0, z: 0.1, r: 0.56 }, // Central pedaling wheel
    { x: -5.4, z: -2.6, r: 0.45 }, // Embroidery stand center
    { x: -6.8, z: 2.8, r: 0.55 }, // Natural dye vat center
    { x: 5.5, z: -2.4, r: 0.45 }, // Minhwa easel center
    { x: 6.2, z: 3.8, r: 0.45 }, // Hangul desk center
    { x: -5.6, z: 6.4, r: 0.48 }, // Jogakbo sewing table center
    { x: 9.2, z: -1.0, r: 0.45 }, // Sundial/board pad center
    { x: -9.2, z: -0.4, r: 0.45 }, // Queen tea table pad center
    { x: 3.9, z: 7.4, r: 0.46 }, // Jang Yeong-sil Chukwugi pedestal
    { x: 5.8, z: 6.9, r: 0.46 }, // Jang Yeong-sil Honcheonui armillary pedestal
    { x: -3.05, z: 2.05, r: 0.52 }, // Left bronze palace cauldron
    { x: 3.05, z: 2.05, r: 0.52 }, // Right bronze palace cauldron
    { x: -1.45, z: 4.1, r: 0.34 },
    { x: 1.45, z: 4.1, r: 0.34 },
    { x: -1.45, z: 6.2, r: 0.34 },
    { x: 1.45, z: 6.2, r: 0.34 },
    { x: -1.45, z: 8.3, r: 0.34 },
    { x: 1.45, z: 8.3, r: 0.34 },
  ];

  const resolveWalkPosition = (x: number, z: number, out: THREE.Vector2) => {
    // Wide spacious roaming palace courtyard + Backyard Flower Garden lawn!
    let nx = THREE.MathUtils.clamp(x, -12.9, 12.9);
    let nz = THREE.MathUtils.clamp(z, -13.5, 10.8);

    // Keep Princess from clipping straight through pavilion side/back walls when outside
    const insideDeckBounds = Math.abs(nx) < 2.4 && nz > -1.95 && nz < 1.35;
    if (insideDeckBounds) {
      nx = THREE.MathUtils.clamp(nx, -2.1, 2.1);
      nz = THREE.MathUtils.clamp(nz, -1.5, 1.35);
    } else if (Math.abs(nx) < 2.68 && nz > -2.1 && nz < 1.38) {
      if (Math.abs(nx) > 0.78 || nz < 1.2) {
        const dxLeft = Math.abs(nx - -2.7);
        const dxRight = Math.abs(nx - 2.7);
        const dzFront = Math.abs(nz - 1.42);
        const dzBack = Math.abs(nz - -2.18);
        const minD = Math.min(dxLeft, dxRight, dzFront, dzBack);
        if (minD === dxLeft) nx = -2.7;
        else if (minD === dxRight) nx = 2.7;
        else if (minD === dzBack) nz = -2.18;
        else nz = 1.42;
      }
    }

    // Keep Princess from walking straight through the two flanking back palace wings
    // (leaves center archway x in [-4.05, +4.05] wide open!)
    if (nz > -8.35 && nz < -6.05) {
      if (nx < -4.05) {
        const dFront = Math.abs(nz - -6.05);
        const dBack = Math.abs(nz - -8.35);
        const dGate = Math.abs(nx - -4.05);
        const minD = Math.min(dFront, dBack, dGate);
        if (minD === dGate) nx = -4.05;
        else if (minD === dFront) nz = -6.05;
        else nz = -8.35;
      } else if (nx > 4.05) {
        const dFront = Math.abs(nz - -6.05);
        const dBack = Math.abs(nz - -8.35);
        const dGate = Math.abs(nx - 4.05);
        const minD = Math.min(dFront, dBack, dGate);
        if (minD === dGate) nx = 4.05;
        else if (minD === dFront) nz = -6.05;
        else nz = -8.35;
      }
    }

    // Keep Princess outside the raised soil bed of the Backyard Flower Garden
    if (Math.abs(nx) < 2.85 && nz > -12.25 && nz < -9.35) {
      const dFront = Math.abs(nz - -9.35);
      const dBack = Math.abs(nz - -12.25);
      const dLeft = Math.abs(nx - -2.85);
      const dRight = Math.abs(nx - 2.85);
      const minD = Math.min(dFront, dBack, dLeft, dRight);
      if (minD === dFront) nz = -9.35;
      else if (minD === dBack) nz = -12.25;
      else if (minD === dLeft) nx = -2.85;
      else nx = 2.85;
    }

    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      const dx = nx - ob.x;
      const dz = nz - ob.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < ob.r * ob.r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        nx = ob.x + (dx / d) * ob.r;
        nz = ob.z + (dz / d) * ob.r;
      }
    }

    out.set(nx, nz);
  };

  const update = (
    time: number,
    dt: number,
    timeOfDay: TimeOfDayId,
    weather: WeatherKind,
    windFactor: number,
  ) => {
    const isNight = timeOfDay === 'night';
    const isEvening = timeOfDay === 'evening';
    const isRain = weather === 'rain';
    const isSnow = weather === 'snow';
    const isWindy = weather === 'wind' || windFactor >= 1.85;

    // 1. Bamboo grove wind sway & directional gust lean
    const windLean = Math.max(0, windFactor - 1.0) * 0.055;
    for (let i = 0; i < bambooStalks.length; i++) {
      bambooStalks[i].rotation.z =
        Math.sin(time * (1.4 + windFactor * 0.65) + i * 0.7) * (0.04 * windFactor) - windLean;
      bambooStalks[i].rotation.x =
        Math.cos(time * (1.1 + windFactor * 0.5) + i * 0.5) * (0.025 * windFactor);
    }

    // 2. Drifting plum blossom petals (accelerated during breeze/wind, toned down in heavy rain)
    const pAttr = petalGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < petalCount; i++) {
      let x = pAttr.getX(i);
      let y = pAttr.getY(i);
      let z = pAttr.getZ(i);
      const phase = petalSeeds[i * 3];
      const fallSpeed = petalSeeds[i * 3 + 1];
      const freq = petalSeeds[i * 3 + 2];

      y -= fallSpeed * (isRain ? 1.5 : 1.0) * dt;
      x += (Math.sin(time * freq + phase) * 0.25 + 0.16 * windFactor) * dt;
      z += Math.cos(time * freq * 0.8 + phase) * 0.2 * windFactor * dt;

      if (y < 0.1 || x > 12.5) {
        y = 4.2 + Math.random() * 0.8;
        x = (Math.random() - 0.5) * 14.0 - (windFactor > 1.5 ? 4.0 : 0);
        z = (Math.random() - 0.5) * 11.0;
      }
      pAttr.setXYZ(i, x, y, z);
    }
    pAttr.needsUpdate = true;

    // 3. Fireflies drift & glow brighter in night/evening (dimmed when raining)
    const fAttr = ffGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fireflyCount; i++) {
      const ph = ffSeeds[i * 2];
      const sp = ffSeeds[i * 2 + 1];
      const fx = fAttr.getX(i) + Math.sin(time * sp + ph) * 0.14 * dt;
      const fy = fAttr.getY(i) + Math.cos(time * sp * 1.3 + ph) * 0.1 * dt;
      const fz = fAttr.getZ(i) + Math.sin(time * sp * 0.7 + ph * 2) * 0.14 * dt;
      fAttr.setXYZ(i, fx, THREE.MathUtils.clamp(fy, 0.35, 3.2), fz);
    }
    fAttr.needsUpdate = true;
    const targetFfOpacity = isRain ? 0.04 : isNight ? 0.92 : isEvening ? 0.58 : 0.2;
    ffMat.opacity = THREE.MathUtils.lerp(ffMat.opacity, targetFfOpacity, 0.05);
    materials.hanjiDoor.emissiveIntensity = THREE.MathUtils.lerp(
      materials.hanjiDoor.emissiveIntensity,
      isNight ? 0.45 : isEvening ? 0.28 : 0.08,
      0.06,
    );

    // 4. Gentle rising tea steam in Lotus-View Tea Pavilion
    const sAttr = steamGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < steamCount; i++) {
      let sy = sAttr.getY(i) + 0.22 * dt;
      let sx = sAttr.getX(i) + (Math.sin(time * 1.8 + steamSeeds[i]) * 0.06 + 0.03 * (windFactor - 1)) * dt;
      if (sy > 0.85) {
        sy = 0.32;
        sx = (Math.random() - 0.5) * 0.1;
      }
      sAttr.setXYZ(i, sx, sy, sAttr.getZ(i));
    }
    sAttr.needsUpdate = true;

    // 5. Weather: Rain Streaks + Pond Ripples + Wet Courtyard Stone Sheen
    rainLines.visible = isRain;
    if (isRain) {
      const rAttr = rainGeo.attributes.position as THREE.BufferAttribute;
      const slantX = 0.09 * windFactor;
      for (let i = 0; i < rainCount; i++) {
        let rx = rainSeeds[i * 4];
        let ry = rainSeeds[i * 4 + 1];
        let rz = rainSeeds[i * 4 + 2];
        const spd = rainSeeds[i * 4 + 3];

        ry -= spd * dt;
        rx += windFactor * 1.1 * dt;
        if (ry < 0.05) {
          ry = 10.2 + Math.random() * 1.8;
          rx = (Math.random() - 0.5) * 26.0;
          rz = (Math.random() - 0.5) * 24.0;
        }
        rainSeeds[i * 4] = rx;
        rainSeeds[i * 4 + 1] = ry;
        rainSeeds[i * 4 + 2] = rz;

        rAttr.setXYZ(i * 2, rx, ry, rz);
        rAttr.setXYZ(i * 2 + 1, rx - slantX, ry + 0.54, rz - 0.03);
      }
      rAttr.needsUpdate = true;

      for (let i = 0; i < pondRipples.length; i++) {
        const rp = pondRipples[i];
        rp.phase = (rp.phase + dt * 0.85) % 1;
        rp.mesh.visible = true;
        rp.mesh.scale.setScalar(0.6 + rp.phase * 2.4);
        rp.mat.opacity = (1 - rp.phase) * 0.55;
      }
    } else {
      for (let i = 0; i < pondRipples.length; i++) {
        pondRipples[i].mesh.visible = false;
      }
    }

    // Wet stone flagstone sheen when raining vs dry
    madangMat.roughness = THREE.MathUtils.lerp(madangMat.roughness, isRain ? 0.24 : 0.86, 0.06);
    groundMat.color.lerp(isSnow ? _grassSnowColor : _grassDryColor, 0.04);
    madangMat.color.lerp(isSnow ? _madangSnowColor : _madangDryColor, 0.04);

    // 6. Weather: Snowflakes
    snowPoints.visible = isSnow;
    if (isSnow) {
      const snAttr = snowGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let sx = snAttr.getX(i);
        let sy = snAttr.getY(i);
        let sz = snAttr.getZ(i);
        const phase = snowSeeds[i * 3];
        const fall = snowSeeds[i * 3 + 1];
        const freq = snowSeeds[i * 3 + 2];

        sy -= fall * dt;
        sx += (Math.sin(time * freq + phase) * 0.35 + 0.28 * windFactor) * dt;
        sz += Math.cos(time * freq * 0.7 + phase) * 0.25 * dt;

        if (sy < 0.08) {
          sy = 10.2 + Math.random() * 1.5;
          sx = (Math.random() - 0.5) * 26.0;
          sz = (Math.random() - 0.5) * 24.0;
        }
        snAttr.setXYZ(i, sx, sy, sz);
      }
      snAttr.needsUpdate = true;
    }

    // 7. Weather: Wind Gust Streaks
    windLines.visible = isWindy;
    if (isWindy) {
      const wAttr = windGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < windCount; i++) {
        let wx = windSeeds[i * 4];
        const wy = windSeeds[i * 4 + 1];
        let wz = windSeeds[i * 4 + 2];
        const wsp = windSeeds[i * 4 + 3] * (0.7 + windFactor * 0.35);

        wx += wsp * dt;
        wz += wsp * 0.12 * dt;
        if (wx > 14.0) {
          wx = -14.0 - Math.random() * 4.0;
          wz = (Math.random() - 0.5) * 22.0;
        }
        windSeeds[i * 4] = wx;
        windSeeds[i * 4 + 2] = wz;

        wAttr.setXYZ(i * 2, wx, wy, wz);
        wAttr.setXYZ(i * 2 + 1, wx - 1.55, wy + Math.sin(time * 3 + i) * 0.06, wz - 0.18);
      }
      wAttr.needsUpdate = true;
    }
  };

  return {
    group,
    deckY,
    groundY,
    walkableMeshes,
    getGroundHeightAt,
    resolveWalkPosition,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      extraMaterials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}
