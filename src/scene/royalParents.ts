import * as THREE from 'three';
import { GyubangMaterials } from './materials';
import { createContactShadowTexture } from './textures';
import { SCENE_COORDS } from './types';

export interface RoyalParentsRig {
  group: THREE.Group;
  getSejongWorldPos: (out: THREE.Vector3) => THREE.Vector3;
  getSoheonWorldPos: (out: THREE.Vector3) => THREE.Vector3;
  getJangWorldPos: (out: THREE.Vector3) => THREE.Vector3;
  update: (
    time: number,
    dt: number,
    princessPos: THREE.Vector3,
    talkingTo: 'sejong' | 'soheon' | 'jangyeongsil' | null,
  ) => void;
  dispose: () => void;
}

interface PatrolState {
  waypoints: Array<[number, number]>;
  index: number;
  pauseTimer: number;
  walkDist: number;
  walking: boolean;
}

export function createRoyalParents(
  materials: GyubangMaterials,
  groundY: number,
): RoyalParentsRig {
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
  group.name = 'royalParents';

  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    }),
  );
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  const buildTail = (parent: THREE.Object3D, baseY: number, baseZ: number) => {
    const segs: THREE.Group[] = [];
    const root = new THREE.Group();
    root.position.set(0, baseY, baseZ);
    parent.add(root);
    let curr = root;
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Group();
      if (i > 0) seg.position.set(0, 0.03, -0.11);
      curr.add(seg);
      segs.push(seg);

      const rB = 0.042 - i * 0.0035;
      const rT = 0.039 - i * 0.0038;
      const geo = trackGeo(new THREE.CylinderGeometry(rT, rB, 0.13, 12));
      geo.rotateX(Math.PI / 2);
      const mat =
        i === 5
          ? materials.tigerCream
          : i % 2 === 1
            ? materials.tigerDarkStripe
            : materials.tigerFur;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(0, 0.015, -0.055);
      m.castShadow = true;
      seg.add(m);
      curr = seg;
    }
    return { root, segs };
  };

  // =========================================================================
  // 1. KING SEJONG HOME TERRACE & PATROLLING PAPA TIGER (Adult 1.26x)
  // =========================================================================
  const sejongTerrace = new THREE.Group();
  sejongTerrace.position.set(SCENE_COORDS.sejong.x, groundY, SCENE_COORDS.sejong.z);
  sejongTerrace.rotation.y = -Math.PI * 0.42;
  sejongTerrace.scale.setScalar(1.26);
  group.add(sejongTerrace);

  const sejongPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.35, 1.45, 0.06, 24)),
    materials.graniteStone,
  );
  sejongPad.position.y = 0.03;
  sejongPad.receiveShadow = true;
  sejongTerrace.add(sejongPad);

  // Angbuilgu (Bronze Hemispherical Sundial) & Hunminjeongeum Study Board on East Terrace
  const sundialGroup = new THREE.Group();
  sundialGroup.position.set(-0.78, 0.06, 0.45);
  sejongTerrace.add(sundialGroup);

  const sdPedestal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.56, 12)),
    materials.graniteStone,
  );
  sdPedestal.position.y = 0.28;
  sdPedestal.castShadow = true;
  sundialGroup.add(sdPedestal);

  const sdBowl = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.19, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
    materials.royalGold,
  );
  sdBowl.position.y = 0.68;
  sdBowl.castShadow = true;
  sundialGroup.add(sdBowl);

  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 640;
  const bCtx = boardCanvas.getContext('2d')!;
  bCtx.fillStyle = '#f2e7d0';
  bCtx.fillRect(0, 0, 512, 640);
  bCtx.strokeStyle = '#9e2b25';
  bCtx.lineWidth = 14;
  bCtx.strokeRect(20, 20, 472, 600);
  bCtx.fillStyle = '#8b2420';
  bCtx.font = 'bold 54px serif';
  bCtx.textAlign = 'center';
  bCtx.fillText('訓民正音', 256, 100);
  bCtx.fillStyle = '#241b15';
  bCtx.font = 'bold 42px serif';
  bCtx.fillText('훈 민 정 음', 256, 165);
  bCtx.font = 'bold 62px serif';
  bCtx.fillStyle = '#1b4770';
  bCtx.fillText('ㄱ ㄴ ㅁ ㅅ ㅇ', 256, 285);
  bCtx.font = '32px serif';
  bCtx.fillStyle = '#5a432c';
  bCtx.fillText('발음 기관을 본뜬 자음', 256, 345);
  bCtx.font = 'bold 74px serif';
  bCtx.fillStyle = '#9e2b25';
  bCtx.fillText('·   ㅡ   ㅣ', 256, 465);
  bCtx.font = '32px serif';
  bCtx.fillStyle = '#5a432c';
  bCtx.fillText('하늘 · 땅 · 사람 (천지인)', 256, 535);

  const boardTex = trackTex(new THREE.CanvasTexture(boardCanvas));
  boardTex.colorSpace = THREE.SRGBColorSpace;
  const boardMat = trackMat(new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.72 }));

  const boardEasel = new THREE.Group();
  boardEasel.position.set(0.78, 0.06, 0.28);
  boardEasel.rotation.y = -0.35;
  sejongTerrace.add(boardEasel);

  const easelPostGeo = trackGeo(new THREE.BoxGeometry(0.05, 1.15, 0.05));
  [-0.26, 0.26].forEach((ex) => {
    const leg = new THREE.Mesh(easelPostGeo, materials.wheelWood);
    leg.position.set(ex, 0.56, 0);
    leg.castShadow = true;
    boardEasel.add(leg);
  });
  const boardFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 0.82, 0.045)),
    materials.darkLacquer,
  );
  boardFrame.position.set(0, 0.82, 0.02);
  boardFrame.castShadow = true;
  boardEasel.add(boardFrame);

  const boardFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.6, 0.74)), boardMat);
  boardFace.position.set(0, 0.82, 0.046);
  boardEasel.add(boardFace);

  // Patrolling King Sejong Character Rig
  const sejongWalker = new THREE.Group();
  sejongWalker.position.set(SCENE_COORDS.sejong.x, groundY + 0.06, SCENE_COORDS.sejong.z);
  sejongWalker.rotation.y = -Math.PI * 0.42;
  sejongWalker.scale.setScalar(1.26);
  group.add(sejongWalker);

  const sejongShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.18, 1.18)), shadowMat);
  sejongShadow.rotation.x = -Math.PI / 2;
  sejongShadow.position.set(0, 0.012, 0);
  sejongWalker.add(sejongShadow);

  const sejongRoot = new THREE.Group();
  sejongWalker.add(sejongRoot);

  const gonryongMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#a31f24',
      roughness: 0.4,
      sheen: 0.88,
      sheenColor: new THREE.Color('#ffd4b8'),
    }),
  );
  const bootMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b181d', roughness: 0.4, metalness: 0.08 }),
  );

  // Black Royal Court Boots (목화) with Gold Trim
  [-0.125, 0.125].forEach((bx) => {
    const boot = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.056, 0.085, 8, 12)),
      bootMat,
    );
    boot.rotation.x = Math.PI / 2;
    boot.position.set(bx, 0.052, 0.04);
    boot.castShadow = true;
    sejongRoot.add(boot);

    const bootRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.046, 0.008, 8, 16)),
      materials.royalGold,
    );
    bootRim.position.set(bx, 0.054, 0.09);
    sejongRoot.add(bootRim);
  });

  const kingRobePts = [
    new THREE.Vector2(0.36, 0.055),
    new THREE.Vector2(0.33, 0.27),
    new THREE.Vector2(0.25, 0.58),
    new THREE.Vector2(0.21, 0.86),
    new THREE.Vector2(0.165, 0.96),
  ];
  const kingRobe = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(kingRobePts, 28)), gonryongMat);
  kingRobe.castShadow = true;
  kingRobe.receiveShadow = true;
  sejongRoot.add(kingRobe);

  // White Inner Collar (Dongjeong)
  const kingCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.145, 0.023, 10, 24, Math.PI * 1.45)),
    materials.trimSilk,
  );
  kingCollar.rotation.x = Math.PI / 2 + 0.25;
  kingCollar.rotation.z = -Math.PI * 0.22;
  kingCollar.position.set(0, 0.93, 0.02);
  sejongRoot.add(kingCollar);

  // Wide Royal Gold Waist Belt (각대) with Square Clasp
  const gakdae = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.252, 0.264, 0.072, 28, 1, true)),
    materials.royalGold,
  );
  gakdae.position.set(0, 0.61, 0);
  sejongRoot.add(gakdae);

  const beltClasp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.08, 0.04)),
    materials.royalGold,
  );
  beltClasp.position.set(0, 0.61, 0.245);
  sejongRoot.add(beltClasp);

  // Chest & Twin Shoulder Gold Dragon Medallions (용보)
  const boGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.015, 24));
  boGeo.rotateX(Math.PI / 2);
  const chestBo = new THREE.Mesh(boGeo, materials.kingMedallion);
  chestBo.position.set(0, 0.77, 0.215);
  sejongRoot.add(chestBo);

  const boRimGeo = trackGeo(new THREE.TorusGeometry(0.096, 0.007, 8, 24));
  const chestBoRim = new THREE.Mesh(boRimGeo, materials.royalGold);
  chestBoRim.position.set(0, 0.77, 0.222);
  sejongRoot.add(chestBoRim);

  [-0.215, 0.215].forEach((sx) => {
    const sBo = new THREE.Mesh(boGeo, materials.kingMedallion);
    sBo.scale.setScalar(0.72);
    sBo.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sBo.position.set(sx, 0.82, 0);
    sejongRoot.add(sBo);
  });

  // King Sejong Head & Face
  const sejongHead = new THREE.Group();
  sejongHead.position.set(0, 1.03, 0.02);
  sejongRoot.add(sejongHead);

  const sHeadMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.25, 28, 24)),
    materials.tigerFur,
  );
  sHeadMesh.position.y = 0.14;
  sHeadMesh.scale.set(1.08, 0.98, 1.0);
  sHeadMesh.castShadow = true;
  sejongHead.add(sHeadMesh);

  // Fluffy Tiger Brow Stripes & Side Cheek Stripes on King Sejong
  const sStripeGeo = trackGeo(new THREE.CapsuleGeometry(0.009, 0.05, 6, 8));
  [-0.038, 0, 0.038].forEach((bx, idx) => {
    const fStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
    fStripe.position.set(bx, 0.28 + (idx === 1 ? 0.01 : 0), 0.215);
    fStripe.rotation.z = -bx * 2.0;
    fStripe.rotation.x = -0.35;
    sejongHead.add(fStripe);
  });

  const eyeCatchMat = trackMat(new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  const sScleraGeo = trackGeo(new THREE.SphereGeometry(0.042, 18, 14));
  const sIrisRimGeo = trackGeo(new THREE.SphereGeometry(0.032, 16, 14));
  const sEyeIrisGeo = trackGeo(new THREE.SphereGeometry(0.029, 16, 14));
  const sEyePupilGeo = trackGeo(new THREE.SphereGeometry(0.018, 14, 12));
  const sCatchGeo = trackGeo(new THREE.SphereGeometry(0.0075, 10, 10));
  const sCatchSmallGeo = trackGeo(new THREE.SphereGeometry(0.0038, 8, 8));
  const sLashGeo = trackGeo(new THREE.TorusGeometry(0.042, 0.0052, 8, 16, Math.PI * 0.82));

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.11, 16, 14)),
      materials.tigerCream,
    );
    cheek.position.set(side * 0.175, 0.08, 0.115);
    cheek.scale.set(1.08, 0.78, 0.78);
    sejongHead.add(cheek);

    const muzzle = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.092, 16, 14)),
      materials.tigerCream,
    );
    muzzle.position.set(side * 0.046, 0.085, 0.208);
    muzzle.scale.set(0.88, 0.74, 0.74);
    sejongHead.add(muzzle);

    for (let s = 0; s < 2; s++) {
      const cStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
      cStripe.position.set(side * (0.215 - s * 0.012), 0.135 - s * 0.035, 0.155);
      cStripe.rotation.z = side * (1.2 + s * 0.22);
      cStripe.rotation.y = side * 0.55;
      sejongHead.add(cStripe);
    }

    const sEyeGroup = new THREE.Group();
    sEyeGroup.position.set(side * 0.095, 0.168, 0.215);
    sEyeGroup.rotation.y = side * 0.34;
    sejongHead.add(sEyeGroup);

    const sclera = new THREE.Mesh(sScleraGeo, materials.tigerSclera);
    sclera.scale.set(1.18, 0.96, 0.5);
    sEyeGroup.add(sclera);

    const irisRim = new THREE.Mesh(sIrisRimGeo, materials.tigerIrisRim);
    irisRim.position.set(-side * 0.002, 0, 0.011);
    irisRim.scale.set(0.95, 1.02, 0.44);
    sEyeGroup.add(irisRim);

    const iris = new THREE.Mesh(sEyeIrisGeo, materials.tigerIris);
    iris.position.set(-side * 0.002, 0, 0.013);
    iris.scale.set(0.95, 1.02, 0.46);
    sEyeGroup.add(iris);

    const pupil = new THREE.Mesh(sEyePupilGeo, materials.tigerEye);
    pupil.position.set(-side * 0.002, 0, 0.0195);
    pupil.scale.set(0.92, 1.0, 0.45);
    sEyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(sCatchGeo, eyeCatchMat);
    catchlight.position.set(0.009, 0.01, 0.0265);
    sEyeGroup.add(catchlight);

    const catchlightSmall = new THREE.Mesh(sCatchSmallGeo, eyeCatchMat);
    catchlightSmall.position.set(-0.008, -0.008, 0.026);
    sEyeGroup.add(catchlightSmall);

    const lash = new THREE.Mesh(sLashGeo, materials.tigerDarkStripe);
    lash.position.set(0, 0.004, 0.01);
    lash.rotation.z = side > 0 ? 0.18 : Math.PI - 0.18 - Math.PI * 0.82;
    lash.rotation.x = -0.15;
    sEyeGroup.add(lash);

    const brow = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.014, 0.06, 6, 8)),
      materials.tigerCream,
    );
    brow.rotation.z = Math.PI / 2 - side * 0.14;
    brow.position.set(side * 0.096, 0.225, 0.212);
    sejongHead.add(brow);

    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.072, 16, 14)),
      materials.tigerFur,
    );
    ear.position.set(side * 0.19, 0.32, 0.01);
    ear.scale.set(1, 1.0, 0.55);
    sejongHead.add(ear);

    const earIn = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.042, 12, 10)),
      materials.tigerPink,
    );
    earIn.position.set(side * 0.19, 0.315, 0.032);
    earIn.scale.set(0.9, 0.9, 0.35);
    sejongHead.add(earIn);
  });

  const sNose = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.03, 14, 12)),
    materials.tigerPink,
  );
  sNose.position.set(0, 0.125, 0.268);
  sNose.scale.set(1.25, 0.85, 0.75);
  sejongHead.add(sNose);

  const sSmile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.044, 0.008, 8, 16, Math.PI)),
    materials.tigerDarkStripe,
  );
  sSmile.position.set(0, 0.072, 0.242);
  sSmile.rotation.z = Math.PI;
  sejongHead.add(sSmile);

  // Ikseongwan Royal Crown (Two-tiered black hat + gold rim band + twin rounded wings)
  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b181d', roughness: 0.42, metalness: 0.12 }),
  );
  const ikseongBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.118, 0.142, 0.14, 22)),
    crownMat,
  );
  ikseongBase.position.set(0, 0.4, 0);
  ikseongBase.castShadow = true;
  sejongHead.add(ikseongBase);

  const ikseongGoldBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.142, 0.008, 8, 24)),
    materials.royalGold,
  );
  ikseongGoldBand.rotation.x = Math.PI / 2;
  ikseongGoldBand.position.set(0, 0.335, 0);
  sejongHead.add(ikseongGoldBand);

  const ikseongTop = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.118, 18, 14)),
    crownMat,
  );
  ikseongTop.position.set(0, 0.475, 0);
  ikseongTop.scale.set(1, 0.72, 1.05);
  sejongHead.add(ikseongTop);

  // Upright rounded twin back wings of Ikseongwan
  const wingGeo = trackGeo(new THREE.CapsuleGeometry(0.042, 0.11, 8, 12));
  [-0.052, 0.052].forEach((wx) => {
    const wing = new THREE.Mesh(wingGeo, crownMat);
    wing.position.set(wx, 0.555, -0.055);
    wing.scale.set(0.35, 1, 0.9);
    wing.rotation.z = wx > 0 ? -0.1 : 0.1;
    sejongHead.add(wing);
  });

  // Sejong Articulated Arms + White Sleeve Cuffs + Hunminjeongeum Book in Right Arm
  const sArmGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.1, 0.4, 14));
  const sCuffGeo = trackGeo(new THREE.CylinderGeometry(0.101, 0.104, 0.048, 14));
  const sejongArms: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.24, 0.87, 0.02);
    sejongRoot.add(armPivot);
    sejongArms.push(armPivot);

    const arm = new THREE.Mesh(sArmGeo, gonryongMat);
    arm.position.set(0, -0.15, 0.07);
    arm.rotation.x = -0.58;
    arm.rotation.z = side * 0.14;
    arm.castShadow = true;
    armPivot.add(arm);

    const cuff = new THREE.Mesh(sCuffGeo, materials.trimSilk);
    cuff.position.set(-side * 0.04, -0.28, 0.18);
    cuff.rotation.x = -0.58;
    cuff.rotation.z = side * 0.14;
    armPivot.add(cuff);

    const paw = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.056, 14, 12)),
      materials.tigerFur,
    );
    paw.position.set(-side * 0.05, -0.32, 0.24);
    armPivot.add(paw);
  });

  // Bound Hunminjeongeum Book held neatly against his right side/chest
  const sejongBook = new THREE.Group();
  sejongBook.position.set(-0.22, 0.65, 0.2);
  sejongBook.rotation.set(0.15, 0.35, -0.18);
  sejongRoot.add(sejongBook);

  const bookBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.17, 0.23, 0.046)),
    materials.bookCoverMat,
  );
  bookBody.castShadow = true;
  sejongBook.add(bookBody);

  const bookPages = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.158, 0.218, 0.036)),
    materials.trimSilk,
  );
  bookPages.position.x = 0.008;
  sejongBook.add(bookPages);

  const sejongTail = buildTail(sejongRoot, 0.25, -0.3);

  const sejongHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 1.85, 1.3)), hitMat);
  sejongHit.position.set(0, 0.9, 0);
  sejongHit.layers.set(1);
  sejongHit.userData = { interactId: 'sejong' };
  sejongWalker.add(sejongHit);

  // =========================================================================
  // 2. QUEEN SOHEON HOME TERRACE & PATROLLING MAMA TIGER (Adult 1.18x)
  // =========================================================================
  const soheonTerrace = new THREE.Group();
  soheonTerrace.position.set(SCENE_COORDS.soheon.x, groundY, SCENE_COORDS.soheon.z);
  soheonTerrace.rotation.y = Math.PI * 0.42;
  soheonTerrace.scale.setScalar(1.18);
  group.add(soheonTerrace);

  const soheonPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.38, 1.48, 0.06, 24)),
    materials.graniteStone,
  );
  soheonPad.position.y = 0.03;
  soheonPad.receiveShadow = true;
  soheonTerrace.add(soheonPad);

  const teaTable = new THREE.Group();
  teaTable.position.set(0.75, 0.06, 0.45);
  soheonTerrace.add(teaTable);

  const sobanTop = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.28, 0.26, 0.24, 12)),
    materials.darkLacquer,
  );
  sobanTop.position.y = 0.12;
  sobanTop.castShadow = true;
  teaTable.add(sobanTop);

  const teapot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.08, 16, 14)),
    materials.celadonCeramic,
  );
  teapot.position.set(-0.04, 0.3, 0);
  teapot.castShadow = true;
  teaTable.add(teapot);

  const teacup = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.022, 0.045, 14)),
    materials.celadonCeramic,
  );
  teacup.position.set(0.11, 0.265, 0.06);
  teaTable.add(teacup);

  const jogakCanvas = document.createElement('canvas');
  jogakCanvas.width = 256;
  jogakCanvas.height = 256;
  const jCtx = jogakCanvas.getContext('2d')!;
  const patchColors = ['#d45b68', '#2f6f68', '#e5b869', '#5a7ea6', '#f2e4ce', '#9c4c6b'];
  const step = 64;
  for (let py = 0; py < 4; py++) {
    for (let px = 0; px < 4; px++) {
      jCtx.fillStyle = patchColors[(px * 3 + py * 2) % patchColors.length];
      jCtx.fillRect(px * step, py * step, step, step);
      jCtx.strokeStyle = '#faf3e6';
      jCtx.lineWidth = 4;
      jCtx.strokeRect(px * step, py * step, step, step);
    }
  }
  const jogakTex = trackTex(new THREE.CanvasTexture(jogakCanvas));
  jogakTex.colorSpace = THREE.SRGBColorSpace;
  const jogakMat = trackMat(new THREE.MeshStandardMaterial({ map: jogakTex, roughness: 0.58 }));

  const jogakStand = new THREE.Group();
  jogakStand.position.set(-0.76, 0.06, 0.36);
  jogakStand.rotation.y = 0.35;
  soheonTerrace.add(jogakStand);

  const jTable = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.42)),
    materials.wheelWood,
  );
  jTable.position.y = 0.14;
  jTable.castShadow = true;
  jogakStand.add(jTable);

  const jogakCloth = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.34)), jogakMat);
  jogakCloth.rotation.x = -Math.PI / 2;
  jogakCloth.position.y = 0.286;
  jogakStand.add(jogakCloth);

  const miniHoop = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.11, 0.012, 8, 24)),
    materials.wheelWood,
  );
  miniHoop.rotation.x = -0.35;
  miniHoop.position.set(0.12, 0.36, -0.08);
  jogakStand.add(miniHoop);

  // Patrolling Queen Soheon Character Rig
  const soheonWalker = new THREE.Group();
  soheonWalker.position.set(SCENE_COORDS.soheon.x, groundY + 0.06, SCENE_COORDS.soheon.z);
  soheonWalker.rotation.y = Math.PI * 0.42;
  soheonWalker.scale.setScalar(1.18);
  group.add(soheonWalker);

  const soheonShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.15, 1.15)), shadowMat);
  soheonShadow.rotation.x = -Math.PI / 2;
  soheonShadow.position.set(0, 0.012, 0);
  soheonWalker.add(soheonShadow);

  const soheonRoot = new THREE.Group();
  soheonWalker.add(soheonRoot);

  const queenWonsamMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#2b7a53',
      roughness: 0.4,
      sheen: 0.9,
      sheenColor: new THREE.Color('#f7e8d0'),
    }),
  );
  const queenOtgoreumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#6b1d45',
      roughness: 0.36,
      sheen: 0.85,
      sheenColor: new THREE.Color('#f5c9de'),
      side: THREE.DoubleSide,
    }),
  );
  const queenCushionMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d8286f',
      roughness: 0.36,
      sheen: 0.85,
    }),
  );

  // Crimson-Red Kkot-sin Shoes with Gold Tips peeking under Queen's skirt
  [-0.11, 0.11].forEach((qx) => {
    const qShoe = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.044, 0.075, 8, 12)),
      materials.coralBead,
    );
    qShoe.rotation.x = Math.PI / 2;
    qShoe.position.set(qx, 0.035, 0.14);
    soheonRoot.add(qShoe);

    const qShoeTip = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.024, 10, 10)),
      materials.royalGold,
    );
    qShoeTip.position.set(qx, 0.042, 0.202);
    qShoeTip.scale.set(1.05, 0.72, 0.9);
    soheonRoot.add(qShoeTip);
  });

  // Crimson-Red Chima Skirt with Wide Gold Dragon Brocade Band & Navy Lower Border
  const qSkirtPts = [
    new THREE.Vector2(0.41, 0.02),
    new THREE.Vector2(0.37, 0.24),
    new THREE.Vector2(0.27, 0.56),
    new THREE.Vector2(0.18, 0.72),
  ];
  const qSkirt = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(qSkirtPts, 28)),
    materials.queenSkirtSilk,
  );
  qSkirt.castShadow = true;
  qSkirt.receiveShadow = true;
  soheonRoot.add(qSkirt);

  // Emerald-Jade Green Queen Dangui Bodice + Royal Gold Shoulder Brocade Piping
  const qBodice = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.165, 0.21, 0.34, 20)),
    queenWonsamMat,
  );
  qBodice.position.y = 0.78;
  qBodice.castShadow = true;
  soheonRoot.add(qBodice);

  const qShoulderGoldRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.168, 0.011, 8, 28)),
    materials.royalGold,
  );
  qShoulderGoldRim.rotation.x = Math.PI / 2;
  qShoulderGoldRim.position.set(0, 0.92, 0);
  soheonRoot.add(qShoulderGoldRim);

  // Circular Gold-on-Navy Royal Chest Medallion
  const qBadge = new THREE.Mesh(boGeo, materials.queenMedallion);
  qBadge.scale.setScalar(0.92);
  qBadge.position.set(0, 0.74, 0.2);
  soheonRoot.add(qBadge);

  const qBadgeRim = new THREE.Mesh(boRimGeo, materials.royalGold);
  qBadgeRim.scale.setScalar(0.92);
  qBadgeRim.position.set(0, 0.74, 0.206);
  soheonRoot.add(qBadgeRim);

  // Plum-Burgundy Otgoreum Ribbon Bow (Twin Sculpted Loops & Flowing Sashes)
  const qOtgoreum = new THREE.Group();
  qOtgoreum.position.set(0.058, 0.855, 0.188);
  soheonRoot.add(qOtgoreum);

  const qKnot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.027, 12, 12)), queenOtgoreumMat);
  qOtgoreum.add(qKnot);

  const qLoopGeo = trackGeo(new THREE.TorusGeometry(0.032, 0.01, 8, 16, Math.PI * 1.45));
  [-1, 1].forEach((side) => {
    const bowLoop = new THREE.Mesh(qLoopGeo, queenOtgoreumMat);
    bowLoop.position.set(side * 0.032, 0.005, 0.006);
    bowLoop.rotation.z = side > 0 ? -0.4 : Math.PI + 0.4;
    bowLoop.scale.set(1.15, 0.78, 0.65);
    qOtgoreum.add(bowLoop);
  });

  const qSashLong = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.26, 0.012)),
    queenOtgoreumMat,
  );
  qSashLong.position.set(0.022, -0.13, 0.02);
  qSashLong.rotation.z = -0.12;
  qOtgoreum.add(qSashLong);

  const qSashShort = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.036, 0.18, 0.012)),
    queenOtgoreumMat,
  );
  qSashShort.position.set(-0.02, -0.095, 0.016);
  qSashShort.rotation.z = 0.16;
  qOtgoreum.add(qSashShort);

  const qCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.135, 0.022, 10, 24, Math.PI * 1.48)),
    materials.trimSilk,
  );
  qCollar.rotation.x = Math.PI / 2 + 0.28;
  qCollar.rotation.z = -Math.PI * 0.24;
  qCollar.position.set(0, 0.945, 0.022);
  soheonRoot.add(qCollar);

  // Queen Soheon Head & Royal Braided Gache Crown
  const soheonHead = new THREE.Group();
  soheonHead.position.set(0, 1.03, 0.02);
  soheonRoot.add(soheonHead);

  const qHeadMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.235, 28, 24)),
    materials.tigerFur,
  );
  qHeadMesh.position.y = 0.14;
  qHeadMesh.scale.set(1.06, 0.96, 1.0);
  qHeadMesh.castShadow = true;
  soheonHead.add(qHeadMesh);

  // Forehead tiger stripes
  [-0.035, 0, 0.035].forEach((bx, idx) => {
    const fStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
    fStripe.position.set(bx, 0.275 + (idx === 1 ? 0.01 : 0), 0.2);
    fStripe.rotation.z = -bx * 2.0;
    fStripe.rotation.x = -0.35;
    soheonHead.add(fStripe);
  });

  const qScleraGeo = trackGeo(new THREE.SphereGeometry(0.041, 18, 14));
  const qIrisRimGeo = trackGeo(new THREE.SphereGeometry(0.031, 16, 14));
  const qIrisGeo = trackGeo(new THREE.SphereGeometry(0.0285, 16, 14));
  const qPupilGeo = trackGeo(new THREE.SphereGeometry(0.0175, 14, 12));
  const qLashGeo = trackGeo(new THREE.TorusGeometry(0.041, 0.0055, 8, 18, Math.PI * 0.85));

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.098, 16, 14)),
      materials.tigerCream,
    );
    cheek.position.set(side * 0.165, 0.08, 0.112);
    cheek.scale.set(1.06, 0.78, 0.76);
    soheonHead.add(cheek);

    const muzzle = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.086, 16, 14)),
      materials.tigerCream,
    );
    muzzle.position.set(side * 0.042, 0.085, 0.196);
    muzzle.scale.set(0.86, 0.72, 0.72);
    soheonHead.add(muzzle);

    for (let s = 0; s < 2; s++) {
      const cStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
      cStripe.position.set(side * (0.198 - s * 0.012), 0.13 - s * 0.032, 0.148);
      cStripe.rotation.z = side * (1.2 + s * 0.22);
      cStripe.rotation.y = side * 0.55;
      soheonHead.add(cStripe);
    }

    const blush = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.032, 12, 10)),
      materials.tigerPink,
    );
    blush.position.set(side * 0.14, 0.1, 0.186);
    blush.scale.set(1.15, 0.62, 0.35);
    soheonHead.add(blush);

    const qEyeGroup = new THREE.Group();
    qEyeGroup.position.set(side * 0.09, 0.164, 0.205);
    qEyeGroup.rotation.y = side * 0.34;
    soheonHead.add(qEyeGroup);

    const sclera = new THREE.Mesh(qScleraGeo, materials.tigerSclera);
    sclera.scale.set(1.18, 0.96, 0.5);
    qEyeGroup.add(sclera);

    const irisRim = new THREE.Mesh(qIrisRimGeo, materials.tigerIrisRim);
    irisRim.position.set(-side * 0.002, 0, 0.011);
    irisRim.scale.set(0.95, 1.04, 0.44);
    qEyeGroup.add(irisRim);

    const iris = new THREE.Mesh(qIrisGeo, materials.tigerIris);
    iris.position.set(-side * 0.002, 0, 0.013);
    iris.scale.set(0.95, 1.04, 0.46);
    qEyeGroup.add(iris);

    const pupil = new THREE.Mesh(qPupilGeo, materials.tigerEye);
    pupil.position.set(-side * 0.002, 0, 0.0195);
    pupil.scale.set(0.92, 1.02, 0.45);
    qEyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(sCatchGeo, eyeCatchMat);
    catchlight.position.set(0.009, 0.01, 0.026);
    qEyeGroup.add(catchlight);

    const catchlightSmall = new THREE.Mesh(sCatchSmallGeo, eyeCatchMat);
    catchlightSmall.position.set(-0.008, -0.008, 0.0255);
    qEyeGroup.add(catchlightSmall);

    const lash = new THREE.Mesh(qLashGeo, materials.tigerDarkStripe);
    lash.position.set(0, 0.004, 0.01);
    lash.rotation.z = side > 0 ? 0.22 : Math.PI - 0.22 - Math.PI * 0.85;
    lash.rotation.x = -0.15;
    qEyeGroup.add(lash);

    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.068, 16, 14)),
      materials.tigerFur,
    );
    ear.position.set(side * 0.185, 0.295, 0.01);
    ear.scale.set(1, 1.0, 0.55);
    soheonHead.add(ear);

    const earIn = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.04, 12, 10)),
      materials.tigerPink,
    );
    earIn.position.set(side * 0.185, 0.29, 0.03);
    earIn.scale.set(0.9, 0.9, 0.35);
    soheonHead.add(earIn);
  });

  const qNose = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.026, 14, 12)),
    materials.tigerPink,
  );
  qNose.position.set(0, 0.12, 0.252);
  qNose.scale.set(1.2, 0.85, 0.75);
  soheonHead.add(qNose);

  const qSmile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.04, 0.007, 8, 16, Math.PI)),
    materials.tigerDarkStripe,
  );
  qSmile.position.set(0, 0.072, 0.228);
  qSmile.rotation.z = Math.PI;
  soheonHead.add(qSmile);

  // Sculpted Braided Eoyeo-meori / Gache Halo Crown (땋아져있는 동그라미) & Royal Queen Ornaments
  const gacheGroup = new THREE.Group();
  gacheGroup.position.set(0, 0.265, -0.025);
  gacheGroup.rotation.x = 0.22;
  soheonHead.add(gacheGroup);

  // Inner solid hair core so no gaps show between braid plaits
  const gacheCore = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.255, 0.034, 12, 32)),
    materials.hairDark,
  );
  gacheCore.scale.set(1.11, 0.89, 0.86);
  gacheCore.castShadow = true;
  gacheGroup.add(gacheCore);

  // 36 Pairs of Diagonal Herringbone Plait Lobes forming a Lush Braided Halo
  const braidLobeGeo = trackGeo(new THREE.CapsuleGeometry(0.031, 0.048, 6, 10));
  const braidCount = 36;
  const braidRx = 0.282;
  const braidRy = 0.226;

  for (let i = 0; i < braidCount; i++) {
    const tA = (i / braidCount) * Math.PI * 2;
    const tB = ((i + 0.5) / braidCount) * Math.PI * 2;

    // Outer/forward diagonal plait
    const txA = -braidRx * Math.sin(tA);
    const tyA = braidRy * Math.cos(tA);
    const angA = Math.atan2(tyA, txA);
    const nxA = Math.cos(angA - Math.PI / 2);
    const nyA = Math.sin(angA - Math.PI / 2);

    const lobeA = new THREE.Mesh(braidLobeGeo, materials.hairDark);
    lobeA.position.set(
      Math.cos(tA) * braidRx + nxA * 0.019,
      Math.sin(tA) * braidRy + nyA * 0.019,
      0.012,
    );
    lobeA.rotation.z = angA - Math.PI / 2 + 0.54;
    lobeA.rotation.x = 0.14;
    lobeA.scale.set(1.02, 1.0, 0.84);
    lobeA.castShadow = true;
    gacheGroup.add(lobeA);

    // Inner/back opposing diagonal plait (half-step offset for realistic herringbone weave)
    const txB = -braidRx * Math.sin(tB);
    const tyB = braidRy * Math.cos(tB);
    const angB = Math.atan2(tyB, txB);
    const nxB = Math.cos(angB - Math.PI / 2);
    const nyB = Math.sin(angB - Math.PI / 2);

    const lobeB = new THREE.Mesh(braidLobeGeo, materials.hairDark);
    lobeB.position.set(
      Math.cos(tB) * braidRx - nxB * 0.018,
      Math.sin(tB) * braidRy - nyB * 0.018,
      -0.008,
    );
    lobeB.rotation.z = angB - Math.PI / 2 - 0.54;
    lobeB.rotation.x = -0.14;
    lobeB.scale.set(1.02, 1.0, 0.84);
    lobeB.castShadow = true;
    gacheGroup.add(lobeB);
  }

  // Central Magenta Jokduri Silk Cushion wrapped with Embossed Gold Center Band
  const qCenterCushion = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.072, 18, 16)),
    queenCushionMat,
  );
  qCenterCushion.position.set(0, 0.455, 0.072);
  qCenterCushion.scale.set(1.04, 0.86, 0.92);
  soheonHead.add(qCenterCushion);

  const qCushionBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.068, 0.01, 8, 20, Math.PI * 1.1)),
    materials.royalGold,
  );
  qCushionBand.position.set(0, 0.456, 0.074);
  qCushionBand.rotation.y = Math.PI / 2;
  qCushionBand.rotation.z = -Math.PI * 0.05;
  soheonHead.add(qCushionBand);

  // Ornate Queenly Floral-Phoenix Crest (5 Gold Petals + Center Ruby + Jade Wings + Pearls)
  const qTopCrestGroup = new THREE.Group();
  qTopCrestGroup.position.set(0, 0.545, 0.078);
  soheonHead.add(qTopCrestGroup);

  const crestPetalGeo = trackGeo(new THREE.SphereGeometry(0.022, 10, 10));
  for (let p = 0; p < 5; p++) {
    const pAngle = -Math.PI * 0.35 + (p / 4) * Math.PI * 0.7;
    const petal = new THREE.Mesh(crestPetalGeo, materials.royalGold);
    petal.position.set(Math.sin(pAngle) * 0.036, Math.cos(pAngle) * 0.026, -0.004);
    petal.scale.set(0.9, 1.35, 0.45);
    petal.rotation.z = -pAngle;
    qTopCrestGroup.add(petal);
  }

  const qTopCup = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.022, 0.014, 14)),
    materials.royalGold,
  );
  qTopCup.rotation.x = Math.PI / 2;
  qTopCrestGroup.add(qTopCup);

  const qTopRuby = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.021, 12, 12)),
    materials.coralBead,
  );
  qTopRuby.position.set(0, 0, 0.014);
  qTopCrestGroup.add(qTopRuby);

  [-1, 1].forEach((side) => {
    const jadeWing = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.015, 10, 10)),
      materials.jadeOrnament,
    );
    jadeWing.position.set(side * 0.044, 0.004, 0.006);
    jadeWing.scale.set(1.25, 0.75, 0.5);
    jadeWing.rotation.z = side * 0.3;
    qTopCrestGroup.add(jadeWing);

    const crestPearl = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0095, 8, 8)),
      materials.pearlBead,
    );
    crestPearl.position.set(side * 0.026, -0.016, 0.012);
    qTopCrestGroup.add(crestPearl);
  });

  // Twin Multi-Petal Floral Medallions + Tiered Gold Binyeo Hairpins & Dangling Jade/Magenta Drops
  const rosettePetalGeo = trackGeo(new THREE.SphereGeometry(0.012, 8, 8));
  [-1, 1].forEach((side) => {
    const rosetteGroup = new THREE.Group();
    rosetteGroup.position.set(side * 0.228, 0.365, 0.068);
    rosetteGroup.rotation.y = side * 0.42;
    rosetteGroup.rotation.z = side * 0.22;
    soheonHead.add(rosetteGroup);

    const sideFlowerBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.046, 0.048, 0.014, 16)),
      materials.royalGold,
    );
    sideFlowerBase.rotation.x = Math.PI / 2;
    rosetteGroup.add(sideFlowerBase);

    for (let k = 0; k < 6; k++) {
      const ka = (k / 6) * Math.PI * 2;
      const gemMat =
        k % 3 === 0
          ? materials.coralBead
          : k % 3 === 1
            ? materials.jadeOrnament
            : materials.pearlBead;
      const petalGem = new THREE.Mesh(rosettePetalGeo, gemMat);
      petalGem.position.set(Math.cos(ka) * 0.029, Math.sin(ka) * 0.029, 0.009);
      petalGem.scale.set(1, 1, 0.6);
      rosetteGroup.add(petalGem);
    }

    const sideGem = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.017, 10, 10)),
      side > 0 ? materials.jadeOrnament : materials.coralBead,
    );
    sideGem.position.set(0, 0, 0.012);
    rosetteGroup.add(sideGem);

    // Ornate Gold Binyeo Finial & Secondary Upper Pin
    const pinFinial = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.024, 1)),
      materials.royalGold,
    );
    pinFinial.position.set(side * 0.315, 0.255, -0.02);
    pinFinial.scale.set(1.2, 0.85, 0.6);
    soheonHead.add(pinFinial);

    const upperPin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.006, 0.005, 0.14, 8)),
      materials.royalGold,
    );
    upperPin.position.set(side * 0.29, 0.305, 0.01);
    upperPin.rotation.z = side * 1.18;
    soheonHead.add(upperPin);

    const upperPinTip = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.013, 8, 8)),
      materials.pearlBead,
    );
    upperPinTip.position.set(side * 0.352, 0.33, 0.012);
    soheonHead.add(upperPinTip);

    // Dangling Jade & Magenta Jewel Ornaments suspended beside her cheeks
    const dangleCord = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.052, 6)),
      materials.royalGold,
    );
    dangleCord.position.set(side * 0.305, 0.222, -0.015);
    soheonHead.add(dangleCord);

    const jadeDrop = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.016, 10, 10)),
      materials.jadeOrnament,
    );
    jadeDrop.position.set(side * 0.305, 0.195, -0.015);
    jadeDrop.scale.set(0.85, 1.22, 0.85);
    soheonHead.add(jadeDrop);

    const magentaDrop = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.018, 10, 10)),
      queenCushionMat,
    );
    magentaDrop.position.set(side * 0.305, 0.158, -0.012);
    magentaDrop.scale.set(0.88, 1.18, 0.88);
    soheonHead.add(magentaDrop);
  });

  const qBinyeo = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0095, 0.0085, 0.62, 12)),
    materials.royalGold,
  );
  qBinyeo.rotation.z = Math.PI / 2;
  qBinyeo.position.set(0, 0.255, -0.02);
  soheonHead.add(qBinyeo);

  // Queen Gold-Brocade Emerald Sleeves + White Cuffs + Cream Paws
  const qArmGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.1, 0.38, 14));
  const qCuffGeo = trackGeo(new THREE.CylinderGeometry(0.102, 0.104, 0.045, 14));
  const soheonArms: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.215, 0.84, 0.02);
    soheonRoot.add(armPivot);
    soheonArms.push(armPivot);

    const arm = new THREE.Mesh(qArmGeo, materials.queenSleeveSilk);
    arm.position.set(0, -0.14, 0.06);
    arm.rotation.x = -0.45;
    arm.rotation.z = side * 0.18;
    arm.castShadow = true;
    armPivot.add(arm);

    const cuff = new THREE.Mesh(qCuffGeo, materials.trimSilk);
    cuff.position.set(-side * 0.04, -0.25, 0.16);
    cuff.rotation.x = -0.45;
    cuff.rotation.z = side * 0.18;
    armPivot.add(cuff);

    const paw = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.052, 14, 12)),
      materials.tigerFur,
    );
    paw.position.set(-side * 0.05, -0.28, 0.2);
    armPivot.add(paw);
  });

  const soheonTail = buildTail(soheonRoot, 0.22, -0.32);

  const soheonHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 1.85, 1.3)), hitMat);
  soheonHit.position.set(0, 0.9, 0);
  soheonHit.layers.set(1);
  soheonHit.userData = { interactId: 'soheon' };
  soheonWalker.add(soheonHit);

  // =========================================================================
  // 3. JANG YEONG-SIL SCIENCE TERRACE & SCHOLAR TIGER (Adult 1.16x)
  // =========================================================================
  const jangTerrace = new THREE.Group();
  jangTerrace.position.set(SCENE_COORDS.jangyeongsil.x, groundY, SCENE_COORDS.jangyeongsil.z);
  jangTerrace.rotation.y = -0.28;
  group.add(jangTerrace);

  const jangPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.42, 1.52, 0.06, 28)),
    materials.graniteStone,
  );
  jangPad.position.y = 0.03;
  jangPad.receiveShadow = true;
  jangTerrace.add(jangPad);

  // 3A. Chukwugi (측우기 - World's First Standardized Rain Gauge) on Left Side
  const chukwugiGroup = new THREE.Group();
  chukwugiGroup.position.set(-0.92, 0.06, 0.34);
  jangTerrace.add(chukwugiGroup);

  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#7e6238',
      roughness: 0.34,
      metalness: 0.68,
    }),
  );
  const darkHollowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b2b34', roughness: 0.25, metalness: 0.1 }),
  );

  const cwPlinthBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.1, 0.46)),
    materials.graniteStone,
  );
  cwPlinthBase.position.y = 0.05;
  cwPlinthBase.castShadow = true;
  cwPlinthBase.receiveShadow = true;
  chukwugiGroup.add(cwPlinthBase);

  const cwPedestal = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.38, 0.32)),
    materials.graniteStone,
  );
  cwPedestal.position.y = 0.29;
  cwPedestal.castShadow = true;
  chukwugiGroup.add(cwPedestal);

  const cwCylinder = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 20)),
    bronzeMat,
  );
  cwCylinder.position.y = 0.69;
  cwCylinder.castShadow = true;
  chukwugiGroup.add(cwCylinder);

  const cwMouth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.092, 18)),
    darkHollowMat,
  );
  cwMouth.rotation.x = -Math.PI / 2;
  cwMouth.position.y = 0.902;
  chukwugiGroup.add(cwMouth);

  [0.54, 0.69, 0.84].forEach((ry) => {
    const band = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.112, 0.008, 8, 20)),
      materials.royalGold,
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = ry;
    chukwugiGroup.add(band);
  });

  // 3B. Honcheonui (혼천의 - Rotating Golden Armillary Sphere) on Right Side
  const honcheonGroup = new THREE.Group();
  honcheonGroup.position.set(0.95, 0.06, 0.34);
  jangTerrace.add(honcheonGroup);

  const hcBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 16)),
    materials.darkLacquer,
  );
  hcBase.position.y = 0.05;
  hcBase.castShadow = true;
  honcheonGroup.add(hcBase);

  const hcPillar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 0.44, 12)),
    materials.darkLacquer,
  );
  hcPillar.position.y = 0.31;
  hcPillar.castShadow = true;
  honcheonGroup.add(hcPillar);

  const hcHorizonRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.32, 0.022, 10, 28)),
    materials.royalGold,
  );
  hcHorizonRing.rotation.x = Math.PI / 2;
  hcHorizonRing.position.y = 0.72;
  hcHorizonRing.castShadow = true;
  honcheonGroup.add(hcHorizonRing);

  const hcMeridianRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.28, 0.018, 10, 28)),
    materials.royalGold,
  );
  hcMeridianRing.position.y = 0.72;
  hcMeridianRing.castShadow = true;
  honcheonGroup.add(hcMeridianRing);

  const hcInnerSpinGroup = new THREE.Group();
  hcInnerSpinGroup.position.y = 0.72;
  honcheonGroup.add(hcInnerSpinGroup);

  const hcEclipticRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.22, 0.014, 10, 26)),
    materials.royalGold,
  );
  hcEclipticRing.rotation.x = 0.42;
  hcEclipticRing.rotation.y = 0.5;
  hcInnerSpinGroup.add(hcEclipticRing);

  const hcEarthOrb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.065, 16, 14)),
    materials.celadonCeramic,
  );
  hcInnerSpinGroup.add(hcEarthOrb);

  // Patrolling Jang Yeong-sil Tiger Character Rig
  const jangWalker = new THREE.Group();
  jangWalker.position.set(SCENE_COORDS.jangyeongsil.x, groundY + 0.06, SCENE_COORDS.jangyeongsil.z);
  jangWalker.rotation.y = -0.35;
  jangWalker.scale.setScalar(1.16);
  group.add(jangWalker);

  const jangShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.14, 1.14)), shadowMat);
  jangShadow.rotation.x = -Math.PI / 2;
  jangShadow.position.set(0, 0.012, 0);
  jangWalker.add(jangShadow);

  const jangRoot = new THREE.Group();
  jangWalker.add(jangRoot);

  const jangDanryeongMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#204b6e',
      roughness: 0.42,
      sheen: 0.85,
      sheenColor: new THREE.Color('#bfd8f0'),
    }),
  );
  const jangBadgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1b3550',
      roughness: 0.38,
      metalness: 0.25,
    }),
  );

  // Black Court Boots (목화)
  [-0.12, 0.12].forEach((bx) => {
    const boot = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.052, 0.08, 8, 12)),
      bootMat,
    );
    boot.rotation.x = Math.PI / 2;
    boot.position.set(bx, 0.05, 0.04);
    boot.castShadow = true;
    jangRoot.add(boot);
  });

  // Indigo-Blue Scholar-Official Danryeong Robe (관복)
  const jangRobePts = [
    new THREE.Vector2(0.35, 0.052),
    new THREE.Vector2(0.32, 0.27),
    new THREE.Vector2(0.24, 0.58),
    new THREE.Vector2(0.2, 0.86),
    new THREE.Vector2(0.16, 0.96),
  ];
  const jangRobe = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(jangRobePts, 28)),
    jangDanryeongMat,
  );
  jangRobe.castShadow = true;
  jangRobe.receiveShadow = true;
  jangRoot.add(jangRobe);

  const jangCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.14, 0.022, 10, 24, Math.PI * 1.45)),
    materials.trimSilk,
  );
  jangCollar.rotation.x = Math.PI / 2 + 0.25;
  jangCollar.rotation.z = -Math.PI * 0.22;
  jangCollar.position.set(0, 0.93, 0.02);
  jangRoot.add(jangCollar);

  // Official Gold & Dark Lacquer Waist Belt (각대)
  const jangBelt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.242, 0.254, 0.068, 28, 1, true)),
    materials.darkLacquer,
  );
  jangBelt.position.set(0, 0.61, 0);
  jangRoot.add(jangBelt);

  const jangBeltClasp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.072, 0.036)),
    materials.royalGold,
  );
  jangBeltClasp.position.set(0, 0.61, 0.238);
  jangRoot.add(jangBeltClasp);

  // Square Official Rank Chest Badge (사각형 흉배 with Golden Rim)
  const jangHyungbae = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.165, 0.165, 0.02)),
    jangBadgeMat,
  );
  jangHyungbae.position.set(0, 0.77, 0.208);
  jangRoot.add(jangHyungbae);

  const jangHyungbaeEmblem = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.052, 0)),
    materials.royalGold,
  );
  jangHyungbaeEmblem.scale.set(1, 1, 0.35);
  jangHyungbaeEmblem.position.set(0, 0.77, 0.222);
  jangRoot.add(jangHyungbaeEmblem);

  // Jang Yeong-sil Tiger Head & Samo Winged Official Hat
  const jangHead = new THREE.Group();
  jangHead.position.set(0, 1.02, 0.02);
  jangRoot.add(jangHead);

  const jHeadMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.242, 28, 24)),
    materials.tigerFur,
  );
  jHeadMesh.position.y = 0.14;
  jHeadMesh.scale.set(1.07, 0.97, 1.0);
  jHeadMesh.castShadow = true;
  jangHead.add(jHeadMesh);

  [-0.036, 0, 0.036].forEach((bx, idx) => {
    const fStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
    fStripe.position.set(bx, 0.275 + (idx === 1 ? 0.01 : 0), 0.208);
    fStripe.rotation.z = -bx * 2.0;
    fStripe.rotation.x = -0.35;
    jangHead.add(fStripe);
  });

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.105, 16, 14)),
      materials.tigerCream,
    );
    cheek.position.set(side * 0.168, 0.08, 0.112);
    cheek.scale.set(1.08, 0.78, 0.78);
    jangHead.add(cheek);

    const muzzle = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.088, 16, 14)),
      materials.tigerCream,
    );
    muzzle.position.set(side * 0.044, 0.085, 0.202);
    muzzle.scale.set(0.88, 0.74, 0.74);
    jangHead.add(muzzle);

    for (let s = 0; s < 2; s++) {
      const cStripe = new THREE.Mesh(sStripeGeo, materials.tigerDarkStripe);
      cStripe.position.set(side * (0.206 - s * 0.012), 0.132 - s * 0.034, 0.15);
      cStripe.rotation.z = side * (1.2 + s * 0.22);
      cStripe.rotation.y = side * 0.55;
      jangHead.add(cStripe);
    }

    const jEyeGroup = new THREE.Group();
    jEyeGroup.position.set(side * 0.092, 0.165, 0.21);
    jEyeGroup.rotation.y = side * 0.34;
    jangHead.add(jEyeGroup);

    const sclera = new THREE.Mesh(sScleraGeo, materials.tigerSclera);
    sclera.scale.set(1.18, 0.96, 0.5);
    jEyeGroup.add(sclera);

    const irisRim = new THREE.Mesh(sIrisRimGeo, materials.tigerIrisRim);
    irisRim.position.set(-side * 0.002, 0, 0.011);
    irisRim.scale.set(0.95, 1.02, 0.44);
    jEyeGroup.add(irisRim);

    const iris = new THREE.Mesh(sEyeIrisGeo, materials.tigerIris);
    iris.position.set(-side * 0.002, 0, 0.013);
    iris.scale.set(0.95, 1.02, 0.46);
    jEyeGroup.add(iris);

    const pupil = new THREE.Mesh(sEyePupilGeo, materials.tigerEye);
    pupil.position.set(-side * 0.002, 0, 0.0195);
    pupil.scale.set(0.92, 1.0, 0.45);
    jEyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(sCatchGeo, eyeCatchMat);
    catchlight.position.set(0.009, 0.01, 0.0265);
    jEyeGroup.add(catchlight);

    const catchlightSmall = new THREE.Mesh(sCatchSmallGeo, eyeCatchMat);
    catchlightSmall.position.set(-0.008, -0.008, 0.026);
    jEyeGroup.add(catchlightSmall);

    const lash = new THREE.Mesh(sLashGeo, materials.tigerDarkStripe);
    lash.position.set(0, 0.004, 0.01);
    lash.rotation.z = side > 0 ? 0.18 : Math.PI - 0.18 - Math.PI * 0.82;
    lash.rotation.x = -0.15;
    jEyeGroup.add(lash);

    const brow = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.013, 0.056, 6, 8)),
      materials.tigerCream,
    );
    brow.rotation.z = Math.PI / 2 - side * 0.14;
    brow.position.set(side * 0.093, 0.222, 0.207);
    jangHead.add(brow);

    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.07, 16, 14)),
      materials.tigerFur,
    );
    ear.position.set(side * 0.185, 0.31, 0.01);
    ear.scale.set(1, 1.0, 0.55);
    jangHead.add(ear);

    const earIn = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.04, 12, 10)),
      materials.tigerPink,
    );
    earIn.position.set(side * 0.185, 0.305, 0.032);
    earIn.scale.set(0.9, 0.9, 0.35);
    jangHead.add(earIn);
  });

  const jNose = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.028, 14, 12)),
    materials.tigerPink,
  );
  jNose.position.set(0, 0.122, 0.26);
  jNose.scale.set(1.22, 0.85, 0.75);
  jangHead.add(jNose);

  const jSmile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.042, 0.0075, 8, 16, Math.PI)),
    materials.tigerDarkStripe,
  );
  jSmile.position.set(0, 0.072, 0.236);
  jSmile.rotation.z = Math.PI;
  jangHead.add(jSmile);

  // Samo Official Hat (사모: 2-tier dark silk cap + horizontal side wings)
  const samoBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.118, 0.145, 0.125, 22)),
    crownMat,
  );
  samoBase.position.set(0, 0.38, -0.01);
  samoBase.castShadow = true;
  jangHead.add(samoBase);

  const samoCrown = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.118, 18, 14)),
    crownMat,
  );
  samoCrown.position.set(0, 0.455, -0.025);
  samoCrown.scale.set(0.98, 0.78, 1.08);
  jangHead.add(samoCrown);

  const samoBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.144, 0.007, 8, 24)),
    materials.royalGold,
  );
  samoBand.rotation.x = Math.PI / 2;
  samoBand.position.set(0, 0.325, -0.01);
  jangHead.add(samoBand);

  const samoWingGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.085, 0.018));
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(samoWingGeo, crownMat);
    wing.position.set(side * 0.22, 0.41, -0.05);
    wing.rotation.y = side * -0.22;
    wing.rotation.z = side * -0.08;
    wing.castShadow = true;
    jangHead.add(wing);
  });

  // Articulated Scholar Arms + Rolled Astronomy Blueprint Scroll
  const jangArms: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.23, 0.86, 0.02);
    jangRoot.add(armPivot);
    jangArms.push(armPivot);

    const arm = new THREE.Mesh(sArmGeo, jangDanryeongMat);
    arm.position.set(0, -0.15, 0.07);
    arm.rotation.x = -0.54;
    arm.rotation.z = side * 0.14;
    arm.castShadow = true;
    armPivot.add(arm);

    const cuff = new THREE.Mesh(sCuffGeo, materials.trimSilk);
    cuff.position.set(-side * 0.04, -0.27, 0.17);
    cuff.rotation.x = -0.54;
    cuff.rotation.z = side * 0.14;
    armPivot.add(cuff);

    const paw = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.054, 14, 12)),
      materials.tigerFur,
    );
    paw.position.set(-side * 0.05, -0.31, 0.23);
    armPivot.add(paw);
  });

  // Star-Chart Blueprint Scroll held by Jang Yeong-sil Tiger
  const blueprintScroll = new THREE.Group();
  blueprintScroll.position.set(-0.22, 0.64, 0.22);
  blueprintScroll.rotation.set(0.35, 0.25, -0.28);
  jangRoot.add(blueprintScroll);

  const scrollPaper = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 14)),
    materials.trimSilk,
  );
  scrollPaper.castShadow = true;
  blueprintScroll.add(scrollPaper);

  const scrollRibbon = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.03, 0.006, 8, 16)),
    materials.royalGold,
  );
  scrollRibbon.rotation.x = Math.PI / 2;
  blueprintScroll.add(scrollRibbon);

  const jangTail = buildTail(jangRoot, 0.24, -0.3);

  const jangHit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 1.85, 1.3)), hitMat);
  jangHit.position.set(0, 0.9, 0);
  jangHit.layers.set(1);
  jangHit.userData = { interactId: 'jangyeongsil' };
  jangWalker.add(jangHit);

  // Patrol routes for King Sejong, Queen Soheon & Scientist Jang Yeong-sil
  const sejongPatrol: PatrolState = {
    waypoints: [
      [9.2, -1.0],
      [10.2, 2.4],
      [8.6, 5.8],
      [8.6, -4.4],
    ],
    index: 0,
    pauseTimer: 2.2,
    walkDist: 0,
    walking: false,
  };

  const soheonPatrol: PatrolState = {
    waypoints: [
      [-9.2, -0.4],
      [-9.6, 3.8],
      [-7.2, 6.2],
      [-8.4, -4.4],
    ],
    index: 0,
    pauseTimer: 2.6,
    walkDist: 0,
    walking: false,
  };

  const jangPatrol: PatrolState = {
    waypoints: [
      [4.8, 6.8],
      [5.9, 5.2],
      [3.5, 5.3],
      [4.7, 8.2],
    ],
    index: 0,
    pauseTimer: 2.8,
    walkDist: 0,
    walking: false,
  };

  const _localTarget = new THREE.Vector3();
  const updatePatrol = (
    walker: THREE.Group,
    root: THREE.Group,
    head: THREE.Group,
    arms: THREE.Group[],
    patrol: PatrolState,
    princessPos: THREE.Vector3,
    isTalking: boolean,
    dt: number,
  ) => {
    const distToPrincess = Math.hypot(
      princessPos.x - walker.position.x,
      princessPos.z - walker.position.z,
    );
    const shouldFacePrincess = isTalking || distToPrincess < 2.25;

    if (shouldFacePrincess) {
      patrol.walking = false;
      const targetYaw = Math.atan2(
        princessPos.x - walker.position.x,
        princessPos.z - walker.position.z,
      );
      let diff = targetYaw - walker.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      walker.rotation.y += diff * (1 - Math.exp(-5.0 * dt));
      root.position.y = THREE.MathUtils.damp(root.position.y, 0, 8, dt);
      arms[0].rotation.x = THREE.MathUtils.damp(arms[0].rotation.x, 0, 8, dt);
      arms[1].rotation.x = THREE.MathUtils.damp(arms[1].rotation.x, 0, 8, dt);
    } else if (patrol.walking) {
      const wp = patrol.waypoints[patrol.index];
      const dx = wp[0] - walker.position.x;
      const dz = wp[1] - walker.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.15) {
        const speed = 1.05;
        const step = Math.min(d, speed * dt);
        walker.position.x += (dx / d) * step;
        walker.position.z += (dz / d) * step;
        patrol.walkDist += step;

        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - walker.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        walker.rotation.y += diff * (1 - Math.exp(-4.5 * dt));

        // Subtle Animal Crossing walking bounce & gentle arm swing
        const phase = patrol.walkDist * 4.8;
        root.position.y = Math.abs(Math.sin(phase)) * 0.032;
        root.rotation.z = Math.sin(phase) * 0.03;
        arms[0].rotation.x = Math.sin(phase) * 0.25;
        arms[1].rotation.x = -Math.sin(phase) * 0.25;
      } else {
        patrol.walking = false;
        patrol.pauseTimer = 3.2;
        patrol.index = (patrol.index + 1) % patrol.waypoints.length;
      }
    } else {
      patrol.pauseTimer -= dt;
      root.position.y = THREE.MathUtils.damp(root.position.y, 0, 6, dt);
      root.rotation.z = THREE.MathUtils.damp(root.rotation.z, 0, 6, dt);
      arms[0].rotation.x = THREE.MathUtils.damp(arms[0].rotation.x, 0, 6, dt);
      arms[1].rotation.x = THREE.MathUtils.damp(arms[1].rotation.x, 0, 6, dt);
      if (patrol.pauseTimer <= 0) {
        patrol.walking = true;
      }
    }

    // Gentle terrace elevation check
    const distHome = Math.hypot(
      walker.position.x - patrol.waypoints[0][0],
      walker.position.z - patrol.waypoints[0][1],
    );
    const targetGround = distHome < 1.35 ? groundY + 0.06 : groundY;
    walker.position.y = THREE.MathUtils.damp(walker.position.y, targetGround, 8, dt);

    // Loving gaze tracking toward Princess Tiger when close
    _localTarget.copy(princessPos);
    walker.worldToLocal(_localTarget);
    const distSq = _localTarget.x * _localTarget.x + _localTarget.z * _localTarget.z;
    let desiredYaw = 0;
    if (distSq < 18) {
      desiredYaw = THREE.MathUtils.clamp(Math.atan2(_localTarget.x, _localTarget.z), -0.6, 0.6);
    }
    head.rotation.y = THREE.MathUtils.damp(head.rotation.y, desiredYaw, 4.5, dt);
  };

  const update = (
    time: number,
    dt: number,
    princessPos: THREE.Vector3,
    talkingTo: 'sejong' | 'soheon' | 'jangyeongsil' | null,
  ) => {
    updatePatrol(
      sejongWalker,
      sejongRoot,
      sejongHead,
      sejongArms,
      sejongPatrol,
      princessPos,
      talkingTo === 'sejong',
      dt,
    );
    updatePatrol(
      soheonWalker,
      soheonRoot,
      soheonHead,
      soheonArms,
      soheonPatrol,
      princessPos,
      talkingTo === 'soheon',
      dt,
    );
    updatePatrol(
      jangWalker,
      jangRoot,
      jangHead,
      jangArms,
      jangPatrol,
      princessPos,
      talkingTo === 'jangyeongsil',
      dt,
    );

    // Rotate Honcheonui armillary celestial rings gently
    hcInnerSpinGroup.rotation.y = time * 0.42;
    hcInnerSpinGroup.rotation.z = Math.sin(time * 0.35) * 0.14;

    // Natural waving tails (livelier when strolling!)
    sejongTail.root.rotation.x = 0.35 + Math.sin(time * 1.4) * 0.06;
    soheonTail.root.rotation.x = 0.35 + Math.sin(time * 1.5 + 0.8) * 0.06;
    jangTail.root.rotation.x = 0.35 + Math.sin(time * 1.45 + 1.6) * 0.06;
    const sFreq = sejongPatrol.walking ? 3.2 : 2.3;
    const qFreq = soheonPatrol.walking ? 3.4 : 2.5;
    const jFreq = jangPatrol.walking ? 3.3 : 2.4;
    for (let i = 0; i < 6; i++) {
      const ph1 = time * sFreq - i * 0.52;
      sejongTail.segs[i].rotation.y = Math.sin(ph1) * (0.1 + i * 0.028);
      const ph2 = time * qFreq - i * 0.52 + 1.1;
      soheonTail.segs[i].rotation.y = Math.sin(ph2) * (0.11 + i * 0.03);
      const ph3 = time * jFreq - i * 0.52 + 2.1;
      jangTail.segs[i].rotation.y = Math.sin(ph3) * (0.1 + i * 0.028);
    }
  };

  return {
    group,
    getSejongWorldPos: (out: THREE.Vector3) => out.copy(sejongWalker.position),
    getSoheonWorldPos: (out: THREE.Vector3) => out.copy(soheonWalker.position),
    getJangWorldPos: (out: THREE.Vector3) => out.copy(jangWalker.position),
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      extraMaterials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}
