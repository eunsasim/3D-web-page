import * as THREE from 'three';
import { GyubangMaterials } from './materials';
import { ACTIVITIES, GyubangActivity } from './types';

export interface ZoneStationPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  seated: boolean;
}

export const ZONE_STATION_POSES: Record<GyubangActivity, ZoneStationPose> = (() => {
  const computeWorld = (
    cx: number,
    y: number,
    cz: number,
    rotY: number,
    lx: number,
    lz: number,
    seated: boolean,
  ): ZoneStationPose => ({
    x: cx + lx * Math.cos(rotY) + lz * Math.sin(rotY),
    y,
    z: cz - lx * Math.sin(rotY) + lz * Math.cos(rotY),
    yaw: rotY,
    seated,
  });

  return {
    embroidery: computeWorld(ACTIVITIES.embroidery.craftSpot[0], 0.22, ACTIVITIES.embroidery.craftSpot[1], 0.65, 0, -0.44, true),
    dyeing: computeWorld(ACTIVITIES.dyeing.craftSpot[0], 0.06, ACTIVITIES.dyeing.craftSpot[1], 0.78, -0.05, -0.46, false),
    minhwa: computeWorld(ACTIVITIES.minhwa.craftSpot[0], 0.22, ACTIVITIES.minhwa.craftSpot[1], -0.68, 0, -0.44, true),
    hangul: computeWorld(ACTIVITIES.hangul.craftSpot[0], 0.22, ACTIVITIES.hangul.craftSpot[1], -0.75, 0, -0.42, true),
    jogakbo: computeWorld(ACTIVITIES.jogakbo.craftSpot[0], 0.22, ACTIVITIES.jogakbo.craftSpot[1], 0.55, 0, -0.44, true),
  };
})();

export interface GyubangPropsRig {
  group: THREE.Group;
  lanternLight: THREE.PointLight;
  update: (
    time: number,
    activity: GyubangActivity,
    isCraftZoneActive: boolean,
    lanternBaseIntensity: number,
    windFactor?: number,
  ) => void;
  dispose: () => void;
}

export function createGyubangProps(
  materials: GyubangMaterials,
  deckY: number,
  groundY: number,
): GyubangPropsRig {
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
  group.name = 'gyubangProps';
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  // Helper: Carved wooden Korean Zone Signboard (구역 표지판)
  const buildZoneSign = (titleKo: string, subKo: string, accentHex: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f6eddb';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 16;
    ctx.strokeRect(14, 14, 484, 228);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 62px serif';
    ctx.textAlign = 'center';
    ctx.fillText(titleKo, 256, 118);
    ctx.fillStyle = '#4c3828';
    ctx.font = '34px serif';
    ctx.fillText(subKo, 256, 185);

    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 }));

    const signGroup = new THREE.Group();
    const post = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.88, 10)),
      materials.wheelWood,
    );
    post.position.y = 0.44;
    post.castShadow = true;
    signGroup.add(post);

    const plaqueBack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.4, 0.04)),
      materials.darkLacquer,
    );
    plaqueBack.position.set(0, 0.88, 0);
    plaqueBack.castShadow = true;
    signGroup.add(plaqueBack);

    const plaqueFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.7, 0.34)), signMat);
    plaqueFace.position.set(0, 0.88, 0.022);
    signGroup.add(plaqueFace);

    return signGroup;
  };

  // Helper: Raised Wooden Maru Deck Terrace for seated craft zones
  const buildZoneDeck = (baseY: number, w: number, d: number, cushionColorMat: THREE.Material) => {
    const deckGroup = new THREE.Group();

    const stoneBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.22, baseY, d + 0.22)),
      materials.graniteStone,
    );
    stoneBase.position.y = baseY * 0.5 - 0.02;
    stoneBase.receiveShadow = true;
    stoneBase.castShadow = true;
    deckGroup.add(stoneBase);

    const woodTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.05, d)),
      materials.deckWood,
    );
    woodTop.position.y = baseY - 0.025;
    woodTop.receiveShadow = true;
    woodTop.castShadow = true;
    deckGroup.add(woodTop);

    const cushion = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.4, 0.072, 24)),
      cushionColorMat,
    );
    cushion.position.set(0, baseY + 0.036, -0.44);
    cushion.scale.setScalar(0.84);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    deckGroup.add(cushion);

    return deckGroup;
  };

  // =========================================================================
  // 1. TRADITIONAL EMBROIDERY ZONE (전통자수 존) at (-5.4, groundY, -2.6)
  // =========================================================================
  const embZoneY = 0.22;
  const embroideryGroup = new THREE.Group();
  embroideryGroup.position.set(ACTIVITIES.embroidery.craftSpot[0], groundY, ACTIVITIES.embroidery.craftSpot[1]);
  embroideryGroup.rotation.y = 0.65;
  group.add(embroideryGroup);

  embroideryGroup.add(buildZoneDeck(embZoneY, 2.35, 2.15, materials.ribbonSilk));

  const embSign = buildZoneSign('전통자수 존', '오색 실 연꽃 수놓기', '#b83732');
  embSign.position.set(-0.88, embZoneY, 0.72);
  embSign.rotation.y = 0.2;
  embroideryGroup.add(embSign);

  // Rosewood Sutul Embroidery Stand positioned in front of the princess cushion
  const sutul = new THREE.Group();
  sutul.position.set(0, embZoneY, 0.08);
  sutul.rotation.y = Math.PI; // Face toward princess at -0.44
  embroideryGroup.add(sutul);

  const sutFeetGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.04, 0.42));
  [-0.24, 0.24].forEach((sx) => {
    const foot = new THREE.Mesh(sutFeetGeo, materials.darkLacquer);
    foot.position.set(sx, 0.02, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    sutul.add(foot);
  });

  const sutPostGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 12));
  [-0.24, 0.24].forEach((sx) => {
    const post = new THREE.Mesh(sutPostGeo, materials.darkLacquer);
    post.position.set(sx, 0.33, 0);
    post.castShadow = true;
    sutul.add(post);
  });

  const hoopFrameGroup = new THREE.Group();
  hoopFrameGroup.position.set(0, 0.56, 0);
  hoopFrameGroup.rotation.x = -0.52;
  sutul.add(hoopFrameGroup);

  const hoopRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.24, 0.016, 12, 36)),
    materials.wheelWood,
  );
  hoopRing.castShadow = true;
  hoopFrameGroup.add(hoopRing);

  const silkDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.232, 36)),
    materials.embroiderySilk,
  );
  silkDisc.receiveShadow = true;
  hoopFrameGroup.add(silkDisc);

  // Banjeot-gori (Sewing basket) with colorful silk thread spools
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0.55, embZoneY, -0.15);
  embroideryGroup.add(basketGroup);

  const basketBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.16, 0.13, 0.09, 8)),
    materials.darkLacquer,
  );
  basketBody.position.set(0, 0.045, 0);
  basketBody.castShadow = true;
  basketGroup.add(basketBody);

  const spoolColors = ['#d95367', '#35669c', '#e6b84c', '#579678', '#985c94'];
  const spoolGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 12));
  spoolColors.forEach((hex, idx) => {
    const ang = (idx / spoolColors.length) * Math.PI * 2;
    const mat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.42,
        sheen: 0.8,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    );
    const spool = new THREE.Mesh(spoolGeo, mat);
    spool.position.set(Math.cos(ang) * 0.065, 0.085, Math.sin(ang) * 0.065);
    spool.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.15;
    basketGroup.add(spool);
  });

  const embHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.35, 2.0)), hitMat);
  embHit.position.set(0, embZoneY + 0.55, 0);
  embHit.layers.set(1);
  embHit.userData = { interactId: 'embroidery' };
  embroideryGroup.add(embHit);

  // =========================================================================
  // 2. NATURAL DYEING ZONE (천연염색 존) at (-6.8, groundY, 2.8)
  // =========================================================================
  const dyeZoneY = 0.06;
  const dyeingGroup = new THREE.Group();
  dyeingGroup.position.set(ACTIVITIES.dyeing.craftSpot[0], groundY, ACTIVITIES.dyeing.craftSpot[1]);
  dyeingGroup.rotation.y = 0.78;
  group.add(dyeingGroup);

  const dyePad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.65, 1.75, dyeZoneY, 24)),
    materials.graniteStone,
  );
  dyePad.position.y = dyeZoneY * 0.5;
  dyePad.receiveShadow = true;
  dyeingGroup.add(dyePad);

  const dyeSign = buildZoneSign('천연염색 존', '쪽·홍화·치자 물들이기', '#285284');
  dyeSign.position.set(1.05, dyeZoneY, 0.55);
  dyeSign.rotation.y = -0.3;
  dyeingGroup.add(dyeSign);

  const vatPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.32, 0.25),
    new THREE.Vector2(0.3, 0.48),
    new THREE.Vector2(0.26, 0.56),
    new THREE.Vector2(0.29, 0.59),
    new THREE.Vector2(0.24, 0.59),
    new THREE.Vector2(0.23, 0.46),
  ];
  const vatGeo = trackGeo(new THREE.LatheGeometry(vatPts, 28));
  const vatLiquidGeo = trackGeo(new THREE.CircleGeometry(0.23, 28));
  vatLiquidGeo.rotateX(-Math.PI / 2);

  // Primary active dye vat directly in front of princess standing spot (-0.05, -0.46)
  const vat1 = new THREE.Mesh(vatGeo, materials.onggiClay);
  vat1.position.set(-0.02, dyeZoneY, 0.08);
  vat1.castShadow = true;
  vat1.receiveShadow = true;
  dyeingGroup.add(vat1);

  const liquid1 = new THREE.Mesh(vatLiquidGeo, materials.dyeLiquid);
  liquid1.position.set(-0.02, dyeZoneY + 0.49, 0.08);
  dyeingGroup.add(liquid1);

  // Secondary honghwa vat beside it
  const vat2 = new THREE.Mesh(vatGeo, materials.onggiClay);
  vat2.position.set(0.62, dyeZoneY, -0.18);
  vat2.scale.set(0.84, 0.85, 0.84);
  vat2.castShadow = true;
  vat2.receiveShadow = true;
  dyeingGroup.add(vat2);

  const secLiquidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#a84255',
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  const liquid2 = new THREE.Mesh(vatLiquidGeo, secLiquidMat);
  liquid2.position.set(0.62, dyeZoneY + 0.42, -0.18);
  liquid2.scale.setScalar(0.84);
  dyeingGroup.add(liquid2);

  // Silk dipping ribbon suspended over the active vat when dyeing
  const dipSilkGeo = trackGeo(new THREE.PlaneGeometry(0.16, 0.42, 4, 8));
  const dipSilkMesh = new THREE.Mesh(dipSilkGeo, materials.dyedBannerSilk);
  dipSilkMesh.position.set(-0.02, dyeZoneY + 0.62, 0.08);
  dyeingGroup.add(dipSilkMesh);

  // Bamboo Silk Drying Rack (Geonjodae) behind vats with 3 wind-animated silk banners
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-0.45, dyeZoneY, 0.72);
  rackGroup.rotation.y = 0.25;
  dyeingGroup.add(rackGroup);

  const bambooMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#7c8f52',
      roughness: 0.52,
      metalness: 0.02,
    }),
  );
  const rackPostGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.032, 1.85, 12));
  [-0.7, 0.7].forEach((rx) => {
    const p = new THREE.Mesh(rackPostGeo, bambooMat);
    p.position.set(rx, 0.925, 0);
    p.castShadow = true;
    rackGroup.add(p);
  });
  const rackBarGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 1.65, 12));
  rackBarGeo.rotateZ(Math.PI / 2);
  const rackBar = new THREE.Mesh(rackBarGeo, bambooMat);
  rackBar.position.set(0, 1.78, 0);
  rackBar.castShadow = true;
  rackGroup.add(rackBar);

  const bannerGeo = trackGeo(new THREE.PlaneGeometry(0.36, 1.25, 8, 20));
  [-0.44, 0, 0.44].forEach((bx, idx) => {
    const banner = new THREE.Mesh(
      bannerGeo,
      idx === 1 ? materials.dyedBannerSilk : idx === 0 ? materials.chimaSilk : materials.danguiSilk,
    );
    banner.position.set(bx, 1.15, 0);
    banner.castShadow = true;
    rackGroup.add(banner);
  });

  const dyeHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 2.0, 2.5)), hitMat);
  dyeHit.position.set(0, 1.0, 0.1);
  dyeHit.layers.set(1);
  dyeHit.userData = { interactId: 'dyeing' };
  dyeingGroup.add(dyeHit);

  // =========================================================================
  // 3. MINHWA FOLK PAINTING ZONE (민화그리기 존) at (+5.5, groundY, -2.4)
  // =========================================================================
  const minhwaZoneY = 0.22;
  const minhwaGroup = new THREE.Group();
  minhwaGroup.position.set(ACTIVITIES.minhwa.craftSpot[0], groundY, ACTIVITIES.minhwa.craftSpot[1]);
  minhwaGroup.rotation.y = -0.68;
  group.add(minhwaGroup);

  minhwaGroup.add(buildZoneDeck(minhwaZoneY, 2.35, 2.15, materials.chimaSilk));

  const minhwaSign = buildZoneSign('민화그리기 존', '까치와 모란도 화폭', '#6b2747');
  minhwaSign.position.set(0.88, minhwaZoneY, 0.72);
  minhwaSign.rotation.y = -0.2;
  minhwaGroup.add(minhwaSign);

  // A-frame Easel in front of princess cushion
  const easelGroup = new THREE.Group();
  easelGroup.position.set(0, minhwaZoneY, 0.14);
  easelGroup.rotation.y = Math.PI; // Face princess at -0.44
  minhwaGroup.add(easelGroup);

  const easelLegGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.92, 0.04));
  [-0.24, 0.24].forEach((ex) => {
    const leg = new THREE.Mesh(easelLegGeo, materials.wheelWood);
    leg.position.set(ex, 0.44, 0.05);
    leg.rotation.x = -0.18;
    leg.castShadow = true;
    easelGroup.add(leg);
  });
  const backLeg = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.88, 0.04)),
    materials.wheelWood,
  );
  backLeg.position.set(0, 0.42, -0.22);
  backLeg.rotation.x = 0.28;
  backLeg.castShadow = true;
  easelGroup.add(backLeg);

  const boardMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.62, 0.74, 0.025)),
    materials.darkLacquer,
  );
  boardMesh.position.set(0, 0.56, 0.04);
  boardMesh.rotation.x = -0.18;
  boardMesh.castShadow = true;
  easelGroup.add(boardMesh);

  const minhwaPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.54, 0.66)),
    materials.minhwaPaper,
  );
  minhwaPlane.position.set(0, 0.56, 0.056);
  minhwaPlane.rotation.x = -0.18;
  easelGroup.add(minhwaPlane);

  // Small Soban tray beside princess holding celadon Pilton brush jar & pigment bowls
  const trayMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.2, 0.14, 12)),
    materials.darkLacquer,
  );
  trayMesh.position.set(-0.56, minhwaZoneY + 0.07, -0.1);
  trayMesh.castShadow = true;
  trayMesh.receiveShadow = true;
  minhwaGroup.add(trayMesh);

  const pilton = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 16)),
    materials.celadonCeramic,
  );
  pilton.position.set(-0.62, minhwaZoneY + 0.2, -0.14);
  pilton.castShadow = true;
  minhwaGroup.add(pilton);

  const pigmentColors = ['#d44256', '#32689c', '#e6b83e'];
  const bowlGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.022, 0.025, 14));
  pigmentColors.forEach((pHex, idx) => {
    const bowl = new THREE.Mesh(bowlGeo, materials.celadonCeramic);
    bowl.position.set(-0.5 + idx * 0.055, minhwaZoneY + 0.152, -0.05 - idx * 0.04);
    minhwaGroup.add(bowl);

    const paint = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.028, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: pHex, roughness: 0.35 })),
    );
    paint.rotation.x = -Math.PI / 2;
    paint.position.set(-0.5 + idx * 0.055, minhwaZoneY + 0.166, -0.05 - idx * 0.04);
    minhwaGroup.add(paint);
  });

  const minhwaHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.35, 2.0)), hitMat);
  minhwaHit.position.set(0, minhwaZoneY + 0.55, 0);
  minhwaHit.layers.set(1);
  minhwaHit.userData = { interactId: 'minhwa' };
  minhwaGroup.add(minhwaHit);

  // =========================================================================
  // 4. HANGUL STUDY ZONE (한글공부 존) at (+6.2, groundY, +3.8)
  // =========================================================================
  const hangulZoneY = 0.22;
  const hangulGroup = new THREE.Group();
  hangulGroup.position.set(ACTIVITIES.hangul.craftSpot[0], groundY, ACTIVITIES.hangul.craftSpot[1]);
  hangulGroup.rotation.y = -0.75;
  group.add(hangulGroup);

  hangulGroup.add(buildZoneDeck(hangulZoneY, 2.45, 2.15, materials.danguiSilk));

  const hangulSign = buildZoneSign('한글공부 존', '훈민정음 붓글씨 익히기', '#1b4770');
  hangulSign.position.set(0.9, hangulZoneY, 0.7);
  hangulSign.rotation.y = -0.2;
  hangulGroup.add(hangulSign);

  // Joseon Seoan Desk directly in front of princess cushion
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, hangulZoneY, 0.08);
  deskGroup.rotation.y = Math.PI; // Face princess at -0.42
  hangulGroup.add(deskGroup);

  const deskTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.86, 0.036, 0.5)),
    materials.darkLacquer,
  );
  deskTop.position.set(0, 0.28, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  const deskLegGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.27, 0.44));
  [-0.36, 0.36].forEach((dx) => {
    const leg = new THREE.Mesh(deskLegGeo, materials.darkLacquer);
    leg.position.set(dx, 0.135, 0);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  const scrollPaper = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.46, 0.4)),
    materials.hangulPaper,
  );
  scrollPaper.rotation.x = -Math.PI / 2;
  scrollPaper.position.set(0.04, 0.3, 0.02);
  scrollPaper.receiveShadow = true;
  deskGroup.add(scrollPaper);

  const seojin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.018, 0.025)),
    materials.royalGold,
  );
  seojin.position.set(0.04, 0.309, -0.14);
  deskGroup.add(seojin);

  const byeoru = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.022, 0.15)),
    materials.hairDark,
  );
  byeoru.position.set(0.32, 0.31, -0.04);
  deskGroup.add(byeoru);

  const bookColors = ['#355880', '#943c38', '#4e7556'];
  const bookGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.032, 0.26));
  bookColors.forEach((bHex, idx) => {
    const book = new THREE.Mesh(
      bookGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: bHex, roughness: 0.72 })),
    );
    book.position.set(-0.28, 0.315 + idx * 0.033, -0.04);
    book.rotation.y = (idx - 1) * 0.08;
    book.castShadow = true;
    deskGroup.add(book);
  });

  // Glowing Royal Cheongsachorong Lantern beside Hangul desk
  const lanternStand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.024, 0.92, 12)),
    materials.darkLacquer,
  );
  lanternStand.position.set(-0.62, hangulZoneY + 0.46, 0.42);
  lanternStand.castShadow = true;
  hangulGroup.add(lanternStand);

  const lanternArm = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.024, 0.024)),
    materials.darkLacquer,
  );
  lanternArm.position.set(-0.52, hangulZoneY + 0.91, 0.42);
  hangulGroup.add(lanternArm);

  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-0.42, hangulZoneY + 0.72, 0.42);
  hangulGroup.add(lanternGroup);

  const redSilkEmissive = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#d64545',
      emissive: new THREE.Color('#ff6b4a'),
      emissiveIntensity: 0.75,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  const blueSilkEmissive = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2c5ba8',
      emissive: new THREE.Color('#4d88ff'),
      emissiveIntensity: 0.55,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
  );

  const lanternUpper = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.14, 16, 1, true)),
    redSilkEmissive,
  );
  lanternUpper.position.set(0, 0.07, 0);
  lanternGroup.add(lanternUpper);

  const lanternLower = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.095, 0.08, 0.14, 16, 1, true)),
    blueSilkEmissive,
  );
  lanternLower.position.set(0, -0.07, 0);
  lanternGroup.add(lanternLower);

  const lanternCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16)),
    materials.royalGold,
  );
  lanternCap.position.set(0, 0.145, 0);
  lanternGroup.add(lanternCap);

  const lanternLight = new THREE.PointLight('#ffaa55', 0.8, 9.0, 1.5);
  lanternLight.position.set(0, 0, 0);
  lanternGroup.add(lanternLight);

  const hangulHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 1.35, 2.0)), hitMat);
  hangulHit.position.set(0, hangulZoneY + 0.55, 0);
  hangulHit.layers.set(1);
  hangulHit.userData = { interactId: 'hangul' };
  hangulGroup.add(hangulHit);

  // =========================================================================
  // 5. JOGAKBO GYUBANG ZONE (조각보 규방 존) at (-5.6, groundY, +6.4)
  // =========================================================================
  const jogakboZoneY = 0.22;
  const jogakboGroup = new THREE.Group();
  jogakboGroup.position.set(
    ACTIVITIES.jogakbo.craftSpot[0],
    groundY,
    ACTIVITIES.jogakbo.craftSpot[1],
  );
  jogakboGroup.rotation.y = 0.55;
  group.add(jogakboGroup);

  jogakboGroup.add(buildZoneDeck(jogakboZoneY, 2.45, 2.15, materials.chimaSilk));

  const jogakboSign = buildZoneSign('조각보 규방 존', '천연염색 비단 잇기', '#9c4a38');
  jogakboSign.position.set(-0.92, jogakboZoneY, 0.72);
  jogakboSign.rotation.y = 0.2;
  jogakboGroup.add(jogakboSign);

  // Low Korean Gyubang Sewing Table (바느질 소반) directly in front of princess cushion
  const jogakboTableGroup = new THREE.Group();
  jogakboTableGroup.position.set(0, jogakboZoneY, 0.14);
  jogakboTableGroup.rotation.y = Math.PI;
  jogakboGroup.add(jogakboTableGroup);

  const jogakboTableTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.032, 0.52)),
    materials.darkLacquer,
  );
  jogakboTableTop.position.set(0, 0.24, 0);
  jogakboTableTop.castShadow = true;
  jogakboTableTop.receiveShadow = true;
  jogakboTableGroup.add(jogakboTableTop);

  const jogakboLegGeo = trackGeo(new THREE.BoxGeometry(0.042, 0.23, 0.042));
  [
    [-0.36, -0.2],
    [0.36, -0.2],
    [-0.36, 0.2],
    [0.36, 0.2],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(jogakboLegGeo, materials.darkLacquer);
    leg.position.set(lx, 0.115, lz);
    leg.castShadow = true;
    jogakboTableGroup.add(leg);
  });

  // Spread Natural-Dyed Jogakbo Patchwork Cloth (offset cleanly on Y to avoid Z-fighting)
  const tableCloth = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.56, 0.42)),
    materials.jogakboSilk,
  );
  tableCloth.rotation.x = -Math.PI / 2;
  tableCloth.position.set(-0.04, 0.276, 0.01);
  tableCloth.receiveShadow = true;
  jogakboTableGroup.add(tableCloth);

  // Wooden Traditional Ruler (잣대) & Silk Pincushion (바늘방석) on table
  const rulerMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.012, 0.32)),
    materials.wheelWood,
  );
  rulerMesh.position.set(0.3, 0.264, 0.02);
  rulerMesh.rotation.y = 0.14;
  rulerMesh.castShadow = true;
  jogakboTableGroup.add(rulerMesh);

  const pincushionMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.042, 16, 12)),
    materials.ribbonSilk,
  );
  pincushionMesh.scale.set(1, 0.65, 1);
  pincushionMesh.position.set(-0.33, 0.278, -0.11);
  pincushionMesh.castShadow = true;
  jogakboTableGroup.add(pincushionMesh);

  const pinHeadGeo = trackGeo(new THREE.SphereGeometry(0.009, 8, 8));
  [-0.014, 0.014].forEach((px, idx) => {
    const pin = new THREE.Mesh(pinHeadGeo, materials.royalGold);
    pin.position.set(-0.33 + px, 0.308, -0.11 + (idx === 0 ? 0.01 : -0.012));
    jogakboTableGroup.add(pin);
  });

  // Rolled Natural-Dyed Silk Bolts (쪽·홍화·치자·쑥 비단 필) stacked on side tray
  const boltTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.03, 0.32)),
    materials.darkLacquer,
  );
  boltTray.position.set(0.64, jogakboZoneY + 0.015, -0.08);
  boltTray.castShadow = true;
  boltTray.receiveShadow = true;
  jogakboGroup.add(boltTray);

  const boltColors = ['#285284', '#cf5367', '#e2a93b', '#678c62'];
  const boltGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.26, 14));
  boltGeo.rotateZ(Math.PI / 2);
  boltColors.forEach((bHex, idx) => {
    const boltMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: bHex,
        roughness: 0.44,
        sheen: 0.8,
        sheenColor: new THREE.Color('#fff7e0'),
      }),
    );
    const bolt = new THREE.Mesh(boltGeo, boltMat);
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    bolt.position.set(0.64, jogakboZoneY + 0.064 + row * 0.068, -0.13 + col * 0.085);
    bolt.castShadow = true;
    jogakboGroup.add(bolt);
  });

  // Hanging Jogakbo Bojagi Wooden Display Frame behind sewing table
  const jogakboFrameGroup = new THREE.Group();
  jogakboFrameGroup.position.set(0.18, jogakboZoneY, 0.74);
  jogakboFrameGroup.rotation.y = -0.22;
  jogakboGroup.add(jogakboFrameGroup);

  const framePostGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.024, 1.38, 10));
  [-0.38, 0.38].forEach((fx) => {
    const fPost = new THREE.Mesh(framePostGeo, materials.wheelWood);
    fPost.position.set(fx, 0.69, 0);
    fPost.castShadow = true;
    jogakboFrameGroup.add(fPost);
  });
  const frameBarGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 10));
  frameBarGeo.rotateZ(Math.PI / 2);
  const frameTopBar = new THREE.Mesh(frameBarGeo, materials.wheelWood);
  frameTopBar.position.set(0, 1.34, 0);
  frameTopBar.castShadow = true;
  jogakboFrameGroup.add(frameTopBar);

  const hangingBojagiPivot = new THREE.Group();
  hangingBojagiPivot.position.set(0, 1.32, 0);
  jogakboFrameGroup.add(hangingBojagiPivot);

  const hangingBojagi = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.66, 0.78)),
    materials.jogakboSilk,
  );
  hangingBojagi.position.set(0, -0.42, 0);
  hangingBojagi.castShadow = true;
  hangingBojagiPivot.add(hangingBojagi);

  const jogakboHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 1.5, 2.05)), hitMat);
  jogakboHit.position.set(0, jogakboZoneY + 0.65, 0.08);
  jogakboHit.layers.set(1);
  jogakboHit.userData = { interactId: 'jogakbo' };
  jogakboGroup.add(jogakboHit);

  // Subtle floating golden highlight ring showing active Gyubang experience zone
  const indicatorGeo = trackGeo(new THREE.RingGeometry(0.85, 0.92, 48));
  indicatorGeo.rotateX(-Math.PI / 2);
  const indicatorMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#f2c86b',
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  const activeRing = new THREE.Mesh(indicatorGeo, indicatorMat);
  activeRing.position.set(ACTIVITIES.embroidery.craftSpot[0], embZoneY + 0.02, ACTIVITIES.embroidery.craftSpot[1]);
  group.add(activeRing);

  const stationPositions: Record<GyubangActivity, [number, number, number]> = {
    embroidery: [ACTIVITIES.embroidery.craftSpot[0], embZoneY + 0.02, ACTIVITIES.embroidery.craftSpot[1]],
    dyeing: [ACTIVITIES.dyeing.craftSpot[0], dyeZoneY + 0.025, ACTIVITIES.dyeing.craftSpot[1]],
    minhwa: [ACTIVITIES.minhwa.craftSpot[0], minhwaZoneY + 0.02, ACTIVITIES.minhwa.craftSpot[1]],
    hangul: [ACTIVITIES.hangul.craftSpot[0], hangulZoneY + 0.02, ACTIVITIES.hangul.craftSpot[1]],
    jogakbo: [ACTIVITIES.jogakbo.craftSpot[0], jogakboZoneY + 0.02, ACTIVITIES.jogakbo.craftSpot[1]],
  };

  const update = (
    time: number,
    activity: GyubangActivity,
    isCraftZoneActive: boolean,
    lanternBaseIntensity: number,
    windFactor = 1.0,
  ) => {
    lanternGroup.rotation.z = Math.sin(time * 1.6) * 0.045 * Math.min(2.2, windFactor);
    lanternLight.intensity = lanternBaseIntensity * (0.94 + Math.sin(time * 5.2) * 0.06);
    redSilkEmissive.emissiveIntensity = 0.45 + lanternBaseIntensity * 0.32;
    blueSilkEmissive.emissiveIntensity = 0.35 + lanternBaseIntensity * 0.24;

    liquid1.position.y = dyeZoneY + 0.49 + Math.sin(time * 2.2) * 0.005;
    // Animate silk dipping subtly when actively experiencing dyeing
    dipSilkMesh.position.y =
      isCraftZoneActive && activity === 'dyeing'
        ? dyeZoneY + 0.54 + Math.sin(time * 2.6) * 0.08
        : dyeZoneY + 0.64;
    dipSilkMesh.rotation.z = Math.sin(time * 1.8) * 0.08 * Math.min(2.2, windFactor);
    hangingBojagiPivot.rotation.x = Math.sin(time * 1.35) * 0.045 * windFactor;

    const [tx, ty, tz] = stationPositions[activity];
    activeRing.visible = isCraftZoneActive;
    activeRing.position.x = THREE.MathUtils.lerp(activeRing.position.x, tx, 0.14);
    activeRing.position.y = THREE.MathUtils.lerp(activeRing.position.y, ty, 0.14);
    activeRing.position.z = THREE.MathUtils.lerp(activeRing.position.z, tz, 0.14);
    activeRing.rotation.z = time * 0.35;
  };

  return {
    group,
    lanternLight,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      extraMaterials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}
