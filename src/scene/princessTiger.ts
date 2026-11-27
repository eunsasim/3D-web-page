import * as THREE from 'three';
import { GyubangMaterials } from './materials';
import { CraftFocus, PrincessMode } from './types';

import { ToolId } from '../game/gameData';

export type PrincessActionAnim = 'none' | 'swingNet' | 'castRod' | 'reelRod' | 'water' | 'celebrate';

export interface PrincessTigerRig {
  group: THREE.Group;
  seatGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  update: (
    time: number,
    dt: number,
    mode: PrincessMode,
    craftFocus: CraftFocus,
    leftPedalWorld: THREE.Vector3,
    rightPedalWorld: THREE.Vector3,
    isPedaling: boolean,
    walkSpeedNorm: number,
    walkDistance: number,
    equippedTool?: ToolId,
    actionAnim?: PrincessActionAnim,
    actionProgress?: number,
    isSitting?: boolean,
    jumpHeight?: number,
  ) => void;
  dispose: () => void;
}

const _localFootL = new THREE.Vector3();
const _localFootR = new THREE.Vector3();
const _hipPosL = new THREE.Vector3(-0.17, 0.26, 0.02);
const _hipPosR = new THREE.Vector3(0.17, 0.26, 0.02);

export function createPrincessTiger(
  materials: GyubangMaterials,
  deckY: number,
): PrincessTigerRig {
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Stationary Royal Silk Cushion (Bangseok) parked on Daecheong-maru deck
  const seatGroup = new THREE.Group();
  seatGroup.position.set(0, deckY, -0.35);
  seatGroup.scale.setScalar(0.72);

  const cushionGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.5, 0.09, 32));
  const cushionMesh = new THREE.Mesh(cushionGeo, materials.ribbonSilk);
  cushionMesh.position.set(0, 0.045, -0.02);
  cushionMesh.castShadow = true;
  cushionMesh.receiveShadow = true;
  seatGroup.add(cushionMesh);

  const cushionPipingGeo = trackGeo(new THREE.TorusGeometry(0.47, 0.014, 10, 40));
  cushionPipingGeo.rotateX(Math.PI / 2);
  const cushionPiping = new THREE.Mesh(cushionPipingGeo, materials.royalGold);
  cushionPiping.position.set(0, 0.088, -0.02);
  seatGroup.add(cushionPiping);

  const group = new THREE.Group();
  group.name = 'princessTiger';
  group.position.set(0, deckY, -0.35);
  // Distinctly smaller adorable baby tiger cub relative to King Sejong (1.26) & Queen Soheon (1.18)
  group.scale.setScalar(0.72);

  // --- Character Pelvis Root (subtle breathing / pedaling sway / standing lift) ---
  const bodyRoot = new THREE.Group();
  bodyRoot.position.set(0, 0.08, -0.02);
  group.add(bodyRoot);

  // --- Royal Hanbok Chima (Pleated Bell Skirt via LatheGeometry) ---
  const skirtPoints = [
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.4, 0.14),
    new THREE.Vector2(0.32, 0.34),
    new THREE.Vector2(0.22, 0.54),
    new THREE.Vector2(0.17, 0.62),
  ];
  const skirtGeo = trackGeo(new THREE.LatheGeometry(skirtPoints, 36));
  // Add gentle vertical pleat waves around the skirt
  const posAttr = skirtGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const angle = Math.atan2(vz, vx);
    const pleat = 1 + Math.sin(angle * 16) * 0.032 * (1 - vy * 1.1);
    posAttr.setXYZ(i, vx * pleat, vy, vz * pleat);
  }
  skirtGeo.computeVertexNormals();
  const chimaMesh = new THREE.Mesh(skirtGeo, materials.chimaSilk);
  chimaMesh.castShadow = true;
  chimaMesh.receiveShadow = true;
  bodyRoot.add(chimaMesh);

  // White inner Sokchima petticoat hem peeking slightly at bottom
  const sokGeo = trackGeo(new THREE.TorusGeometry(0.415, 0.015, 10, 36));
  sokGeo.rotateX(Math.PI / 2);
  const sokMesh = new THREE.Mesh(sokGeo, materials.trimSilk);
  sokMesh.position.set(0, 0.025, 0);
  bodyRoot.add(sokMesh);

  // --- Upper Torso & Royal Jeogori / Dangui ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.54, 0);
  bodyRoot.add(torsoGroup);

  const bodiceGeo = trackGeo(new THREE.CylinderGeometry(0.165, 0.21, 0.36, 24));
  const bodiceMesh = new THREE.Mesh(bodiceGeo, materials.danguiSilk);
  bodiceMesh.position.set(0, 0.16, 0);
  bodiceMesh.castShadow = true;
  torsoGroup.add(bodiceMesh);

  // Curved front & back royal Dangui apron flaps
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.14, 0.18);
  flapShape.lineTo(0.14, 0.18);
  flapShape.quadraticCurveTo(0.15, -0.06, 0.09, -0.17);
  flapShape.quadraticCurveTo(0, -0.21, -0.09, -0.17);
  flapShape.quadraticCurveTo(-0.15, -0.06, -0.14, 0.18);

  const flapGeo = trackGeo(
    new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  const frontFlap = new THREE.Mesh(flapGeo, materials.danguiSilk);
  frontFlap.position.set(0, 0.02, 0.17);
  frontFlap.rotation.x = -0.18;
  frontFlap.castShadow = true;
  torsoGroup.add(frontFlap);

  const backFlap = new THREE.Mesh(flapGeo, materials.danguiSilk);
  backFlap.position.set(0, 0.02, -0.19);
  backFlap.rotation.x = 0.22;
  backFlap.castShadow = true;
  torsoGroup.add(backFlap);

  // Pink & Gold Embroidered Circular Princess Chest Medallion (흉배 / 보)
  const badgeDiskGeo = trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 24));
  badgeDiskGeo.rotateX(Math.PI / 2);
  const chestBadge = new THREE.Mesh(badgeDiskGeo, materials.princessMedallion);
  chestBadge.position.set(0, 0.14, 0.19);
  torsoGroup.add(chestBadge);

  const badgeRimGeo = trackGeo(new THREE.TorusGeometry(0.074, 0.006, 8, 24));
  const chestBadgeRim = new THREE.Mesh(badgeRimGeo, materials.royalGold);
  chestBadgeRim.position.set(0, 0.14, 0.196);
  torsoGroup.add(chestBadgeRim);

  // White Dongjeong V-Collar
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.132, 0.022, 10, 24, Math.PI * 1.45));
  collarGeo.rotateX(Math.PI / 2 + 0.25);
  collarGeo.rotateZ(-Math.PI * 0.22);
  const collarMesh = new THREE.Mesh(collarGeo, materials.trimSilk);
  collarMesh.position.set(0, 0.33, 0.02);
  torsoGroup.add(collarMesh);

  // Sculpted Pink Otgoreum Ribbon Bow & Flowing Sashes
  const otgoreumGroup = new THREE.Group();
  otgoreumGroup.position.set(0.05, 0.24, 0.192);
  torsoGroup.add(otgoreumGroup);

  const knotGeo = trackGeo(new THREE.SphereGeometry(0.028, 12, 12));
  const knot = new THREE.Mesh(knotGeo, materials.ribbonSilk);
  otgoreumGroup.add(knot);

  const loopGeo = trackGeo(new THREE.TorusGeometry(0.036, 0.011, 8, 18));
  const loopL = new THREE.Mesh(loopGeo, materials.ribbonSilk);
  loopL.position.set(-0.032, 0.005, 0);
  loopL.scale.set(1.2, 0.65, 0.6);
  otgoreumGroup.add(loopL);

  const sashCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, -0.11, 0.04),
    new THREE.Vector3(0.05, -0.26, 0.075),
  ]);
  const sashGeo1 = trackGeo(new THREE.TubeGeometry(sashCurve1, 14, 0.014, 6, false));
  const sash1 = new THREE.Mesh(sashGeo1, materials.ribbonSilk);
  sash1.scale.set(1.6, 1, 0.35);
  otgoreumGroup.add(sash1);

  const sashCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.02, -0.09, 0.03),
    new THREE.Vector3(-0.01, -0.2, 0.055),
  ]);
  const sashGeo2 = trackGeo(new THREE.TubeGeometry(sashCurve2, 14, 0.013, 6, false));
  const sash2 = new THREE.Mesh(sashGeo2, materials.ribbonSilk);
  sash2.scale.set(1.5, 1, 0.35);
  otgoreumGroup.add(sash2);

  // --- Samjak Norigae (Jade Butterfly + Coral + Swaying Silk Tassel) ---
  const norigaePivot = new THREE.Group();
  norigaePivot.position.set(-0.13, 0.14, 0.2);
  torsoGroup.add(norigaePivot);

  const jadePendantGeo = trackGeo(new THREE.OctahedronGeometry(0.024, 1));
  const jadePendant = new THREE.Mesh(jadePendantGeo, materials.jadeOrnament);
  jadePendant.scale.set(1.2, 0.9, 0.45);
  jadePendant.position.set(0, -0.04, 0);
  norigaePivot.add(jadePendant);

  const coralGeo = trackGeo(new THREE.SphereGeometry(0.014, 10, 10));
  const coral = new THREE.Mesh(coralGeo, materials.coralBead);
  coral.position.set(0, -0.078, 0);
  norigaePivot.add(coral);

  const tasselGeo = trackGeo(new THREE.ConeGeometry(0.016, 0.1, 12));
  const tassel = new THREE.Mesh(tasselGeo, materials.ribbonSilk);
  tassel.position.set(0, -0.138, 0);
  norigaePivot.add(tassel);

  // --- Cute Baby Princess Tiger Cub Head & Pink Jokduri Crown ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.41, 0.02);
  // Larger cute cub head proportion matching the artwork
  headPivot.scale.setScalar(1.12);
  torsoGroup.add(headPivot);

  // Fluffy cream neck ruff
  const neckGeo = trackGeo(new THREE.SphereGeometry(0.14, 20, 16));
  const neckMesh = new THREE.Mesh(neckGeo, materials.tigerCream);
  neckMesh.position.set(0, -0.03, 0.02);
  neckMesh.scale.set(1.12, 0.72, 0.95);
  headPivot.add(neckMesh);

  // Main rounded tiger cub cranium
  const headGeo = trackGeo(new THREE.SphereGeometry(0.24, 32, 28));
  const headMesh = new THREE.Mesh(headGeo, materials.tigerFur);
  headMesh.position.set(0, 0.14, 0);
  headMesh.scale.set(1.1, 0.97, 1.0);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Fluffy white-cream cheek puffs (left & right)
  const cheekPuffGeo = trackGeo(new THREE.SphereGeometry(0.105, 18, 16));
  [-1, 1].forEach((side) => {
    const cheekPuff = new THREE.Mesh(cheekPuffGeo, materials.tigerCream);
    cheekPuff.position.set(side * 0.175, 0.08, 0.115);
    cheekPuff.scale.set(1.08, 0.78, 0.8);
    headPivot.add(cheekPuff);
  });

  // Soft cream muzzle + chin + pink nose + joyful smiling mouth
  const muzzleGeo = trackGeo(new THREE.SphereGeometry(0.088, 20, 16));
  [-1, 1].forEach((side) => {
    const muzzlePad = new THREE.Mesh(muzzleGeo, materials.tigerCream);
    muzzlePad.position.set(side * 0.044, 0.09, 0.2);
    muzzlePad.scale.set(0.86, 0.72, 0.74);
    headPivot.add(muzzlePad);
  });

  const chinMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.072, 16, 14)),
    materials.tigerCream,
  );
  chinMesh.position.set(0, 0.038, 0.175);
  chinMesh.scale.set(1.05, 0.72, 0.75);
  headPivot.add(chinMesh);

  // Happy cheerful baby tiger smile + cute pink tongue
  const smileGeo = trackGeo(new THREE.TorusGeometry(0.046, 0.011, 8, 16, Math.PI));
  const smileMesh = new THREE.Mesh(smileGeo, materials.tigerDarkStripe);
  smileMesh.position.set(0, 0.074, 0.228);
  smileMesh.rotation.z = Math.PI;
  headPivot.add(smileMesh);

  const tongueMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.024, 12, 10)),
    materials.tigerPink,
  );
  tongueMesh.position.set(0, 0.056, 0.236);
  tongueMesh.scale.set(1.0, 0.75, 0.45);
  headPivot.add(tongueMesh);

  const noseGeo = trackGeo(new THREE.SphereGeometry(0.027, 16, 14));
  const noseMesh = new THREE.Mesh(noseGeo, materials.tigerPink);
  noseMesh.position.set(0, 0.125, 0.258);
  noseMesh.scale.set(1.25, 0.85, 0.75);
  headPivot.add(noseMesh);

  // Crisp 3D Forehead & Cheek Tiger Stripes
  const browStripeGeo = trackGeo(new THREE.CapsuleGeometry(0.0085, 0.048, 6, 8));
  [-0.036, 0, 0.036].forEach((bx, idx) => {
    const stripe = new THREE.Mesh(browStripeGeo, materials.tigerDarkStripe);
    stripe.position.set(bx, 0.28 + (idx === 1 ? 0.012 : 0), 0.205);
    stripe.rotation.z = -bx * 2.2;
    stripe.rotation.x = -0.35;
    headPivot.add(stripe);
  });

  const cheekStripeGeo = trackGeo(new THREE.CapsuleGeometry(0.008, 0.052, 6, 8));
  [-1, 1].forEach((side) => {
    for (let s = 0; s < 2; s++) {
      const cStripe = new THREE.Mesh(cheekStripeGeo, materials.tigerDarkStripe);
      cStripe.position.set(side * (0.205 - s * 0.012), 0.13 - s * 0.032, 0.155 + s * 0.01);
      cStripe.rotation.z = side * (1.25 + s * 0.22);
      cStripe.rotation.y = side * 0.55;
      headPivot.add(cStripe);
    }
  });

  // Rosy princess blush cheeks
  const blushGeo = trackGeo(new THREE.SphereGeometry(0.034, 14, 12));
  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(blushGeo, materials.tigerPink);
    blush.position.set(side * 0.145, 0.1, 0.195);
    blush.scale.set(1.15, 0.62, 0.32);
    headPivot.add(blush);
  });

  // Big Clear Sparkling Eyes: White Sclera + Limbal Ring + Luminous Honey-Amber Iris + Pupil + Dual Catchlights
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.05, 20, 16));
  const irisRimGeo = trackGeo(new THREE.SphereGeometry(0.038, 18, 16));
  const irisGeo = trackGeo(new THREE.SphereGeometry(0.034, 18, 16));
  const pupilGeo = trackGeo(new THREE.SphereGeometry(0.021, 16, 14));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0085, 10, 10));
  const catchSmallGeo = trackGeo(new THREE.SphereGeometry(0.0042, 8, 8));
  const catchMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lashGeo = trackGeo(new THREE.TorusGeometry(0.049, 0.0058, 8, 18, Math.PI * 0.86));

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.096, 0.168, 0.226);
    eyeGroup.rotation.y = side * 0.34;
    headPivot.add(eyeGroup);

    const sclera = new THREE.Mesh(scleraGeo, materials.tigerSclera);
    sclera.scale.set(1.18, 1.02, 0.5);
    eyeGroup.add(sclera);

    const irisRim = new THREE.Mesh(irisRimGeo, materials.tigerIrisRim);
    irisRim.position.set(-side * 0.003, 0, 0.013);
    irisRim.scale.set(0.96, 1.04, 0.44);
    eyeGroup.add(irisRim);

    const iris = new THREE.Mesh(irisGeo, materials.tigerIris);
    iris.position.set(-side * 0.003, 0, 0.0155);
    iris.scale.set(0.95, 1.03, 0.46);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(pupilGeo, materials.tigerEye);
    pupil.position.set(-side * 0.003, 0, 0.0225);
    pupil.scale.set(0.92, 1.0, 0.45);
    eyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(catchGeo, catchMat);
    catchlight.position.set(0.01, 0.012, 0.0305);
    eyeGroup.add(catchlight);

    const catchlightSmall = new THREE.Mesh(catchSmallGeo, catchMat);
    catchlightSmall.position.set(-0.009, -0.01, 0.03);
    eyeGroup.add(catchlightSmall);

    const lash = new THREE.Mesh(lashGeo, materials.tigerDarkStripe);
    lash.position.set(0, 0.005, 0.012);
    lash.rotation.z = side > 0 ? 0.16 : Math.PI - 0.16 - Math.PI * 0.86;
    lash.rotation.x = -0.18;
    eyeGroup.add(lash);
  });

  // Rounded Tiger Ears with pink inner cartilage
  const earOuterGeo = trackGeo(new THREE.SphereGeometry(0.074, 18, 16));
  const earInnerGeo = trackGeo(new THREE.SphereGeometry(0.046, 14, 12));
  const earPivots: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.185, 0.315, 0.01);
    earPivot.rotation.z = -side * 0.36;
    headPivot.add(earPivot);
    earPivots.push(earPivot);

    const outer = new THREE.Mesh(earOuterGeo, materials.tigerFur);
    outer.scale.set(1, 1.05, 0.55);
    outer.castShadow = true;
    earPivot.add(outer);

    const inner = new THREE.Mesh(earInnerGeo, materials.tigerPink);
    inner.position.set(0, -0.005, 0.025);
    inner.scale.set(0.9, 0.9, 0.35);
    earPivot.add(inner);
  });

  // --- Royal Joseon Hair Bun, Jade Binyeo & Daenggi Ribbons ---
  const bunGeo = trackGeo(new THREE.SphereGeometry(0.085, 20, 18));
  const hairBun = new THREE.Mesh(bunGeo, materials.hairDark);
  hairBun.position.set(0, 0.19, -0.23);
  hairBun.scale.set(1.15, 0.9, 0.85);
  hairBun.castShadow = true;
  headPivot.add(hairBun);

  // Gold & Jade Binyeo hairpin piercing the bun
  const binyeoShaftGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.007, 0.32, 12));
  binyeoShaftGeo.rotateZ(Math.PI / 2);
  const binyeoShaft = new THREE.Mesh(binyeoShaftGeo, materials.royalGold);
  binyeoShaft.position.set(0, 0.19, -0.24);
  headPivot.add(binyeoShaft);

  const binyeoTipGeo = trackGeo(new THREE.SphereGeometry(0.022, 12, 12));
  [-0.16, 0.16].forEach((bx) => {
    const tip = new THREE.Mesh(binyeoTipGeo, materials.jadeOrnament);
    tip.position.set(bx, 0.19, -0.24);
    headPivot.add(tip);
  });

  // Twin Daenggi silk hair ribbons trailing down the back
  const daenggiPivot = new THREE.Group();
  daenggiPivot.position.set(0, 0.16, -0.26);
  headPivot.add(daenggiPivot);
  const daenggiGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.34, 0.008));
  [-0.03, 0.03].forEach((dx, idx) => {
    const ribbon = new THREE.Mesh(daenggiGeo, materials.ribbonSilk);
    ribbon.position.set(dx, -0.17, -0.01);
    ribbon.rotation.z = idx === 0 ? -0.12 : 0.12;
    ribbon.rotation.x = 0.14;
    daenggiPivot.add(ribbon);
  });

  // Bright Magenta-Pink Princess Jokduri Coronet (matching the uploaded artwork!)
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 0.355, 0.025);
  headPivot.add(crownGroup);

  const jokduriPts = [
    new THREE.Vector2(0.072, 0),
    new THREE.Vector2(0.098, 0.026),
    new THREE.Vector2(0.104, 0.068),
    new THREE.Vector2(0.065, 0.1),
    new THREE.Vector2(0.0, 0.105),
  ];
  const jokduriGeo = trackGeo(new THREE.LatheGeometry(jokduriPts, 24));
  const jokduriMesh = new THREE.Mesh(jokduriGeo, materials.ribbonSilk);
  jokduriMesh.castShadow = true;
  crownGroup.add(jokduriMesh);

  const crownRimGeo = trackGeo(new THREE.TorusGeometry(0.078, 0.011, 10, 28));
  crownRimGeo.rotateX(Math.PI / 2);
  const crownRim = new THREE.Mesh(crownRimGeo, materials.royalGold);
  crownRim.position.set(0, 0.01, 0);
  crownGroup.add(crownRim);

  // Top Gold & Coral Floral Ornament on Pink Jokduri
  const topCrest = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.022, 12, 12)),
    materials.coralBead,
  );
  topCrest.position.set(0, 0.122, 0.01);
  crownGroup.add(topCrest);

  // Front Gold & Jade Jewel on Crown + Colorful Tassels
  const centerJade = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.024, 14, 14)),
    materials.jadeOrnament,
  );
  centerJade.position.set(0, 0.06, 0.095);
  centerJade.scale.set(1, 1, 0.55);
  crownGroup.add(centerJade);

  const pearlRingGeo = trackGeo(new THREE.SphereGeometry(0.011, 10, 10));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pearl = new THREE.Mesh(pearlRingGeo, materials.royalGold);
    pearl.position.set(Math.cos(a) * 0.032, 0.06 + Math.sin(a) * 0.032, 0.092);
    crownGroup.add(pearl);
  }

  // Dangling pearl/coral Tteoljam side ornaments
  const tteoljamPivots: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const tp = new THREE.Group();
    tp.position.set(side * 0.088, 0.055, 0.035);
    crownGroup.add(tp);
    tteoljamPivots.push(tp);

    const dropStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.055, 8)),
      materials.royalGold,
    );
    dropStem.position.set(0, -0.028, 0);
    tp.add(dropStem);

    const coralDrop = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.013, 10, 10)),
      materials.coralBead,
    );
    coralDrop.position.set(0, -0.06, 0);
    tp.add(coralDrop);
  });

  // --- Articulated Arms + Hanbok Sleeves + Cute Paws with Toe Beans ---
  const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.056, 0.072, 0.22, 16));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.085, 0.2, 16));
  const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.086, 0.088, 0.038, 16));
  const pawGeo = trackGeo(new THREE.SphereGeometry(0.054, 16, 14));
  const toePadGeo = trackGeo(new THREE.SphereGeometry(0.014, 10, 8));

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.19, 0.29, 0.01);
    torsoGroup.add(shoulder);

    const upper = new THREE.Mesh(upperArmGeo, materials.danguiSilk);
    upper.position.set(0, -0.1, 0);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.2, 0);
    shoulder.add(elbow);

    const fore = new THREE.Mesh(forearmGeo, materials.danguiSilk);
    fore.position.set(0, -0.09, 0);
    fore.castShadow = true;
    elbow.add(fore);

    const cuff = new THREE.Mesh(cuffGeo, materials.trimSilk);
    cuff.position.set(0, -0.18, 0);
    elbow.add(cuff);

    const paw = new THREE.Mesh(pawGeo, materials.tigerCream);
    paw.position.set(0, -0.22, 0.01);
    paw.scale.set(0.95, 0.85, 1.15);
    paw.castShadow = true;
    elbow.add(paw);

    // Cute pink palm & toe-bean pads
    const palmPad = new THREE.Mesh(toePadGeo, materials.tigerPink);
    palmPad.position.set(0, -0.02, 0.044);
    palmPad.scale.set(1.4, 1.1, 0.4);
    paw.add(palmPad);

    return { shoulder, elbow, paw };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Craft tools held cleanly in right paw (toggled by activity)
  const needleTool = new THREE.Group();
  const needleMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.003, 0.001, 0.14, 8)),
    materials.royalGold,
  );
  needleMesh.rotation.x = Math.PI / 2;
  needleMesh.position.set(0, -0.01, 0.06);
  needleTool.add(needleMesh);
  armR.paw.add(needleTool);

  const brushTool = new THREE.Group();
  const brushHandle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.008, 0.007, 0.24, 10)),
    materials.wheelWood,
  );
  brushHandle.rotation.x = Math.PI / 2.4;
  brushHandle.position.set(0, 0.02, 0.07);
  brushTool.add(brushHandle);
  const brushTip = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.011, 0.045, 10)),
    materials.hairDark,
  );
  brushTip.rotation.x = Math.PI / 2.4;
  brushTip.position.set(0, -0.025, 0.185);
  brushTool.add(brushTip);
  armR.paw.add(brushTool);

  const paddleTool = new THREE.Group();
  const paddleShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 10)),
    materials.wheelWood,
  );
  paddleShaft.rotation.x = Math.PI / 3;
  paddleShaft.position.set(0, -0.06, 0.12);
  paddleTool.add(paddleShaft);
  armR.paw.add(paddleTool);

  // Delicate Celadon Teacup for Tea Pavilion resting mode
  const cupTool = new THREE.Group();
  const cupBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.042, 0.026, 0.056, 16)),
    materials.celadonCeramic,
  );
  cupBody.position.set(0, 0.015, 0.045);
  cupBody.castShadow = true;
  cupTool.add(cupBody);
  const cupTea = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.036, 16)),
    materials.jadeOrnament,
  );
  cupTea.rotation.x = -Math.PI / 2;
  cupTea.position.set(0, 0.04, 0.045);
  cupTool.add(cupTea);
  cupTool.visible = false;
  armR.paw.add(cupTool);

  // Animal Crossing Walk-Mode Tools (Butterfly Net, Bamboo Fishing Rod, Celadon Watering Can)
  const netMeshMat = new THREE.MeshStandardMaterial({
    color: '#faf4e6',
    roughness: 0.75,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  const netTool = new THREE.Group();
  const netHandle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.011, 0.013, 0.56, 10)),
    materials.wheelWood,
  );
  netHandle.rotation.x = Math.PI / 2.2;
  netHandle.position.set(0, 0.04, 0.22);
  netHandle.castShadow = true;
  netTool.add(netHandle);

  const netRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.145, 0.012, 8, 22)),
    materials.royalGold,
  );
  netRim.position.set(0, 0.14, 0.58);
  netRim.rotation.x = Math.PI / 2 - 0.2;
  netTool.add(netRim);

  const netCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.14, 0.24, 16, 1, true)),
    netMeshMat,
  );
  netCone.position.set(0, 0.02, 0.6);
  netCone.rotation.x = Math.PI - 0.2;
  netTool.add(netCone);
  netTool.visible = false;
  armR.paw.add(netTool);

  const rodTool = new THREE.Group();
  const rodShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.006, 0.014, 0.78, 10)),
    materials.wheelWood,
  );
  rodShaft.rotation.x = Math.PI / 2.6;
  rodShaft.position.set(0, 0.12, 0.34);
  rodShaft.castShadow = true;
  rodTool.add(rodShaft);

  const rodTip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.014, 8, 8)),
    materials.coralBead,
  );
  rodTip.position.set(0, 0.27, 0.69);
  rodTool.add(rodTip);
  rodTool.visible = false;
  armR.paw.add(rodTool);

  const waterCanTool = new THREE.Group();
  const canBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 14)),
    materials.celadonCeramic,
  );
  canBody.position.set(0, -0.02, 0.09);
  canBody.castShadow = true;
  waterCanTool.add(canBody);

  const canSpout = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.024, 0.14, 10)),
    materials.celadonCeramic,
  );
  canSpout.rotation.x = Math.PI / 3;
  canSpout.position.set(0, 0.01, 0.19);
  waterCanTool.add(canSpout);
  waterCanTool.visible = false;
  armR.paw.add(waterCanTool);

  // --- Articulated Legs & Kkot-sin (꽃신) Shoes driven by 2-Bone IK ---
  const thighLen = 0.28;
  const shinLen = 0.28;
  const thighGeo = trackGeo(new THREE.CylinderGeometry(0.062, 0.052, thighLen, 14));
  const shinGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.04, shinLen, 14));
  const shoeGeo = trackGeo(new THREE.CapsuleGeometry(0.042, 0.075, 8, 12));
  const shoeToeGeo = trackGeo(new THREE.SphereGeometry(0.032, 12, 10));

  const legsContainer = new THREE.Group();
  group.add(legsContainer);

  const buildLeg = (hipPos: THREE.Vector3) => {
    const hip = new THREE.Group();
    hip.position.copy(hipPos);
    legsContainer.add(hip);

    const thigh = new THREE.Mesh(thighGeo, materials.tigerFur);
    thigh.position.set(0, -thighLen * 0.5, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(shinGeo, materials.tigerCream);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -shinLen, 0);
    knee.add(ankle);

    // Traditional Korean Kkot-sin (floral silk shoe with upturned toe)
    const shoe = new THREE.Mesh(shoeGeo, materials.ribbonSilk);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, 0.01, 0.035);
    shoe.castShadow = true;
    ankle.add(shoe);

    const shoeTrim = new THREE.Mesh(shoeToeGeo, materials.trimSilk);
    shoeTrim.position.set(0, 0.032, 0.095);
    shoeTrim.scale.set(0.85, 0.75, 0.85);
    ankle.add(shoeTrim);

    return { hip, knee, ankle };
  };

  const legL = buildLeg(_hipPosL);
  const legR = buildLeg(_hipPosR);

  // Analytical 2-bone IK solver in the sagittal (Y-Z) plane
  const solveLegIK = (
    leg: { hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group },
    hipPos: THREE.Vector3,
    targetLocal: THREE.Vector3,
  ) => {
    const dy = targetLocal.y - hipPos.y;
    const dz = targetLocal.z - hipPos.z;
    const maxReach = thighLen + shinLen - 0.02;
    const dist = Math.min(Math.hypot(dy, dz), maxReach);

    // Angle from downward -Y axis toward +Z forward
    const baseAngle = Math.atan2(dz, -dy);
    const cosKneeOffset = THREE.MathUtils.clamp(
      (thighLen * thighLen + dist * dist - shinLen * shinLen) / (2 * thighLen * dist),
      -1,
      1,
    );
    const kneeOffset = Math.acos(cosKneeOffset);

    // Knee bends forward (+Z), so hip tilts more forward (+kneeOffset)
    const hipRotX = -(baseAngle + kneeOffset);
    const cosInteriorKnee = THREE.MathUtils.clamp(
      (thighLen * thighLen + shinLen * shinLen - dist * dist) / (2 * thighLen * shinLen),
      -1,
      1,
    );
    const interiorKnee = Math.acos(cosInteriorKnee);
    const kneeRotX = Math.PI - interiorKnee;

    leg.hip.rotation.x = hipRotX;
    leg.knee.rotation.x = kneeRotX;
    leg.ankle.rotation.x = -(hipRotX + kneeRotX) * 0.85;
  };

  // --- Natural 6-Segment Hierarchical Tiger Tail ---
  const tailSegments: THREE.Group[] = [];
  const tailRoot = new THREE.Group();
  tailRoot.position.set(0, 0.16, -0.34);
  bodyRoot.add(tailRoot);

  let parentTail = tailRoot;
  const segCount = 6;
  for (let i = 0; i < segCount; i++) {
    const segGroup = new THREE.Group();
    if (i > 0) {
      segGroup.position.set(0, 0.035, -0.115);
    }
    parentTail.add(segGroup);
    tailSegments.push(segGroup);

    const rBase = 0.044 - i * 0.0038;
    const rTip = 0.041 - i * 0.004;
    const segGeo = trackGeo(new THREE.CylinderGeometry(rTip, rBase, 0.135, 14));
    segGeo.rotateX(Math.PI / 2);
    const segMat = i === segCount - 1 ? materials.tigerCream : i % 2 === 1 ? materials.tigerDarkStripe : materials.tigerFur;
    const segMesh = new THREE.Mesh(segGeo, segMat);
    segMesh.position.set(0, 0.015, -0.06);
    segMesh.castShadow = true;
    segGroup.add(segMesh);

    if (i === segCount - 1) {
      const tipSphere = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.03, 12, 12)),
        materials.tigerDarkStripe,
      );
      tipSphere.position.set(0, 0.015, -0.125);
      segGroup.add(tipSphere);
    }

    parentTail = segGroup;
  }

  // Invisible hit proxy on Layer 1 for clicking the Princess Tiger
  const hitGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.45, 0.95));
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.position.set(0, 0.72, 0);
  hitProxy.layers.set(1);
  hitProxy.userData = { interactId: 'princess' };
  group.add(hitProxy);

  // Damped pose state for smooth transitions between activities & walking
  const poseState = {
    bodyY: 0.08,
    legsY: 0,
    headYaw: 0,
    headPitch: 0,
    torsoYaw: 0,
    armLX: -0.55,
    armLY: 0.15,
    armLZ: 0.2,
    elbowLX: -0.85,
    armRX: -0.65,
    armRY: -0.2,
    armRZ: -0.22,
    elbowRX: -0.95,
  };

  const update = (
    time: number,
    dt: number,
    mode: PrincessMode,
    craftFocus: CraftFocus,
    leftPedalWorld: THREE.Vector3,
    rightPedalWorld: THREE.Vector3,
    isPedaling: boolean,
    walkSpeedNorm: number,
    walkDistance: number,
    equippedTool: ToolId = 'hand',
    actionAnim: PrincessActionAnim = 'none',
    actionProgress = 0,
    isSitting = false,
    jumpHeight = 0,
  ) => {
    const isWalkingMode = mode === 'walk';
    const isTeaMode = mode === 'tea';
    const isCraftMode = mode === 'craft';
    const isStandingCraft = isCraftMode && craftFocus === 'dyeing';
    const isStanding = (isWalkingMode && !isSitting) || isStandingCraft;

    const walkPhase = walkDistance * 5.4;
    const strideAmp = isWalkingMode && !isSitting ? THREE.MathUtils.clamp(walkSpeedNorm, 0, 1.9) : 0;
    const runBlend = THREE.MathUtils.clamp((strideAmp - 1.0) / 0.85, 0, 1);

    // 1. Body elevation, breathing, running hop & jumping arc
    const walkHop =
      isWalkingMode && !isSitting && jumpHeight < 0.01
        ? Math.abs(Math.sin(walkPhase)) * (0.048 + 0.042 * runBlend) * Math.min(strideAmp, 1.4)
        : 0;
    const celebrateHop =
      actionAnim === 'celebrate' ? Math.abs(Math.sin(actionProgress * Math.PI * 2)) * 0.07 : 0;
    const pedalBob =
      isCraftMode && craftFocus === 'wheel' && isPedaling ? Math.sin(time * 4.5) * 0.01 : 0;
    const dyeBob = isStandingCraft ? Math.sin(time * 2.6) * 0.014 : 0;
    const targetBodyY =
      (isStanding ? 0.34 : 0.08) +
      Math.sin(time * 2.1) * 0.008 +
      pedalBob +
      walkHop +
      dyeBob +
      celebrateHop +
      jumpHeight;
    const targetLegsY = (isStanding ? 0.32 + walkHop * 0.85 + celebrateHop : 0) + jumpHeight;

    poseState.bodyY = THREE.MathUtils.damp(poseState.bodyY, targetBodyY, jumpHeight > 0.01 ? 22 : 9.0, dt);
    poseState.legsY = THREE.MathUtils.damp(poseState.legsY, targetLegsY, jumpHeight > 0.01 ? 22 : 9.0, dt);
    bodyRoot.position.y = poseState.bodyY;
    legsContainer.position.y = poseState.legsY;

    const targetTorsoLeanX =
      isWalkingMode && !isSitting ? 0.2 * runBlend + (jumpHeight > 0.02 ? 0.08 : 0) : 0;
    torsoGroup.rotation.x = THREE.MathUtils.damp(torsoGroup.rotation.x, targetTorsoLeanX, 10, dt);
    torsoGroup.rotation.z =
      isWalkingMode && !isSitting
        ? Math.sin(walkPhase) * (0.055 + 0.025 * runBlend) * Math.min(strideAmp, 1.35)
        : Math.sin(time * 1.4) * 0.022;

    // 2. Natural flowing multi-segment tail wave
    const tailFreq = isWalkingMode ? 3.2 + strideAmp * 2.0 : isTeaMode ? 1.9 : 2.6;
    const tailBoost = isWalkingMode ? 1.25 : isTeaMode ? 0.85 : 1.0;
    tailRoot.rotation.x = (isStanding ? 0.45 : 0.35) + Math.sin(time * 1.6) * 0.08;
    for (let i = 0; i < tailSegments.length; i++) {
      const phase = time * tailFreq - i * 0.55;
      const amp = (0.11 + i * 0.032) * tailBoost;
      tailSegments[i].rotation.y = Math.sin(phase) * amp;
      tailSegments[i].rotation.x = 0.14 + Math.cos(phase * 0.85) * 0.045;
    }

    // 3. Accessories gentle physics sway (Norigae, Tteoljam, Daenggi, Ears)
    const swayBoost = 1 + strideAmp * 0.85;
    norigaePivot.rotation.z = Math.sin(time * 2.3) * 0.06 * swayBoost;
    norigaePivot.rotation.x = Math.cos(time * 1.9) * 0.04 * swayBoost;
    daenggiPivot.rotation.z = Math.sin(time * 1.8 + 0.5) * 0.07 * swayBoost;
    tteoljamPivots[0].rotation.z = Math.sin(time * 3.1) * 0.08 * swayBoost;
    tteoljamPivots[1].rotation.z = -Math.sin(time * 3.1 + 0.4) * 0.08 * swayBoost;
    earPivots[0].rotation.x = Math.sin(time * 2.9) * 0.04;
    earPivots[1].rotation.x = Math.sin(time * 2.9 + 1.4) * 0.04;

    // 4. Head & Arm choreography (Walk + Tools + Action Anims vs Tea vs Pedaling Wheel vs Craft Zones)
    let targetHeadYaw = 0.05;
    let targetHeadPitch = 0.06;
    let targetTorsoYaw = 0;
    let tArmLX = -0.55;
    let tArmLY = 0.15;
    let tArmLZ = 0.18;
    let tElbowLX = -0.8;
    let tArmRX = -0.7;
    let tArmRY = -0.2;
    let tArmRZ = -0.2;
    let tElbowRX = -0.9;

    needleTool.visible =
      isCraftMode && (craftFocus === 'embroidery' || craftFocus === 'jogakbo');
    brushTool.visible =
      isCraftMode && (craftFocus === 'minhwa' || craftFocus === 'hangul');
    paddleTool.visible = isCraftMode && craftFocus === 'dyeing';
    cupTool.visible = isTeaMode;
    netTool.visible = isWalkingMode && equippedTool === 'net' && actionAnim !== 'celebrate';
    rodTool.visible = isWalkingMode && equippedTool === 'rod' && actionAnim !== 'celebrate';
    waterCanTool.visible =
      isWalkingMode && equippedTool === 'wateringCan' && actionAnim !== 'celebrate';

    if (actionAnim === 'celebrate') {
      targetHeadYaw = Math.sin(time * 5) * 0.08;
      targetHeadPitch = -0.14;
      tArmLX = -2.35;
      tArmLY = 0.18;
      tArmLZ = 0.35;
      tElbowLX = -0.25;
      tArmRX = -2.35;
      tArmRY = -0.18;
      tArmRZ = -0.35;
      tElbowRX = -0.25;
    } else if (isWalkingMode && actionAnim === 'swingNet') {
      const swingCurve = Math.sin(actionProgress * Math.PI);
      targetTorsoYaw = -0.2 + swingCurve * 0.45;
      tArmLX = -0.2;
      tArmLY = 0.1;
      tArmLZ = 0.25;
      tElbowLX = -0.45;
      tArmRX = -1.75 + swingCurve * 1.45;
      tArmRY = -0.25;
      tArmRZ = -0.25;
      tElbowRX = -0.25;
    } else if (isWalkingMode && actionAnim === 'castRod') {
      targetHeadPitch = 0.08;
      tArmLX = -0.35;
      tArmLY = 0.15;
      tArmLZ = 0.16;
      tElbowLX = -0.65;
      tArmRX = -0.82 + Math.sin(time * 2.2) * 0.03;
      tArmRY = -0.08;
      tArmRZ = -0.1;
      tElbowRX = -0.42;
    } else if (isWalkingMode && actionAnim === 'reelRod') {
      targetHeadPitch = -0.1;
      tArmLX = -0.65;
      tArmLY = 0.2;
      tArmLZ = 0.18;
      tElbowLX = -0.85;
      tArmRX = -1.85;
      tArmRY = -0.12;
      tArmRZ = -0.15;
      tElbowRX = -0.35;
    } else if (isWalkingMode && actionAnim === 'water') {
      const pourBob = Math.sin(actionProgress * Math.PI * 3) * 0.14;
      targetHeadPitch = 0.22;
      tArmLX = -0.28;
      tArmLY = 0.08;
      tArmLZ = 0.22;
      tElbowLX = -0.5;
      tArmRX = -0.95 + pourBob;
      tArmRY = -0.1;
      tArmRZ = -0.18;
      tElbowRX = -0.55 + pourBob;
    } else if (isWalkingMode && jumpHeight > 0.04) {
      targetHeadYaw = 0;
      targetHeadPitch = -0.1;
      tArmLX = -1.05;
      tArmLY = 0.15;
      tArmLZ = 0.52;
      tElbowLX = -0.4;
      tArmRX = -1.05;
      tArmRY = -0.15;
      tArmRZ = -0.52;
      tElbowRX = -0.4;
    } else if (isWalkingMode && isSitting) {
      targetHeadYaw = Math.sin(time * 0.85) * 0.14;
      targetHeadPitch = 0.05 + Math.sin(time * 1.3) * 0.04;
      targetTorsoYaw = Math.sin(time * 0.55) * 0.03;
      tArmLX = -0.54;
      tArmLY = 0.14;
      tArmLZ = 0.14;
      tElbowLX = -0.82;
      tArmRX = equippedTool !== 'hand' ? -0.62 : -0.54;
      tArmRY = -0.14;
      tArmRZ = -0.14;
      tElbowRX = -0.82;
    } else if (isWalkingMode) {
      targetHeadYaw = Math.sin(time * 1.3) * 0.08;
      targetHeadPitch = 0.03 + 0.05 * runBlend;
      targetTorsoYaw = Math.sin(walkPhase) * (0.06 + 0.04 * runBlend) * Math.min(strideAmp, 1.4);
      const armSwing = Math.sin(walkPhase) * (0.52 + 0.34 * runBlend) * Math.min(strideAmp, 1.5);
      tArmLX = -0.15 + armSwing;
      tArmLY = 0.05;
      tArmLZ = 0.22;
      tElbowLX = -0.35 - 0.35 * runBlend - Math.max(0, armSwing) * 0.4;

      if (equippedTool !== 'hand') {
        tArmRX = -0.58 - armSwing * 0.35;
        tArmRY = -0.08;
        tArmRZ = -0.18;
        tElbowRX = -0.65 - 0.2 * runBlend;
      } else {
        tArmRX = -0.15 - armSwing;
        tArmRY = -0.05;
        tArmRZ = -0.22;
        tElbowRX = -0.35 - 0.35 * runBlend - Math.max(0, -armSwing) * 0.4;
      }
    } else if (isTeaMode) {
      const sipWave = Math.pow(Math.max(0, Math.sin(time * 0.95)), 1.6);
      targetHeadYaw = Math.sin(time * 0.55) * 0.14;
      targetHeadPitch = 0.06 + sipWave * 0.12;
      targetTorsoYaw = Math.sin(time * 0.45) * 0.05;

      tArmLX = -0.45;
      tArmLY = 0.12;
      tArmLZ = 0.16;
      tElbowLX = -0.95;

      tArmRX = -0.68 - sipWave * 0.42;
      tArmRY = -0.22 - sipWave * 0.14;
      tArmRZ = -0.14;
      tElbowRX = -0.92 - sipWave * 0.55;
    } else if (craftFocus === 'wheel') {
      // Rhythmic silk thread guiding while feet pedal the Mulrae wheel
      targetHeadYaw = 0.12 + Math.sin(time * 1.1) * 0.06;
      targetHeadPitch = 0.12;
      targetTorsoYaw = 0.06;
      const guideWave = isPedaling ? Math.sin(time * 2.8) * 0.08 : 0;
      tArmLX = -0.58 + guideWave;
      tArmLY = 0.18;
      tArmLZ = 0.16;
      tElbowLX = -0.82;
      tArmRX = -0.66 - guideWave;
      tArmRY = -0.18;
      tArmRZ = -0.16;
      tElbowRX = -0.88;
    } else if (craftFocus === 'embroidery') {
      // Left paw steadies the Sutul hoop frame; right paw stitches smoothly up & down into the silk
      const stitch = Math.sin(time * 3.6);
      targetHeadYaw = Math.sin(time * 1.1) * 0.06;
      targetHeadPitch = 0.22;
      targetTorsoYaw = 0.05;
      tArmLX = -0.92;
      tArmLY = 0.22;
      tArmLZ = 0.12;
      tElbowLX = -0.78;
      tArmRX = -0.95 + stitch * 0.22;
      tArmRY = -0.22 + Math.cos(time * 3.6) * 0.08;
      tArmRZ = -0.12;
      tElbowRX = -0.75 + stitch * 0.28;
    } else if (craftFocus === 'dyeing') {
      // Standing beside Onggi vat stirring natural dye in wide circular motion
      const stir = time * 2.6;
      targetHeadYaw = Math.sin(time * 0.9) * 0.08;
      targetHeadPitch = 0.24;
      targetTorsoYaw = Math.sin(stir) * 0.08;
      tArmLX = -0.52;
      tArmLY = 0.12;
      tArmLZ = 0.2;
      tElbowLX = -0.68;
      tArmRX = -0.82 + Math.sin(stir) * 0.18;
      tArmRY = -0.18 + Math.cos(stir) * 0.22;
      tArmRZ = -0.15;
      tElbowRX = -0.58 + Math.sin(stir) * 0.12;
    } else if (craftFocus === 'minhwa') {
      // Seated at Minhwa easel brushing peony petals & magpie strokes across canvas
      const strokeX = Math.sin(time * 2.2);
      const strokeY = Math.cos(time * 3.1);
      targetHeadYaw = strokeX * 0.06;
      targetHeadPitch = 0.08 + strokeY * 0.04;
      targetTorsoYaw = strokeX * 0.05;
      tArmLX = -0.48;
      tArmLY = 0.14;
      tArmLZ = 0.18;
      tElbowLX = -0.85;
      tArmRX = -1.12 + strokeY * 0.16;
      tArmRY = -0.18 + strokeX * 0.22;
      tArmRZ = -0.16;
      tElbowRX = -0.62 + strokeY * 0.14;
    } else if (craftFocus === 'hangul') {
      // Seated at Seoan desk writing Hunminjeongeum calligraphy strokes on Hanji paper
      const writeX = Math.sin(time * 2.4);
      const writeZ = Math.cos(time * 1.7);
      targetHeadYaw = writeX * 0.05;
      targetHeadPitch = 0.26;
      targetTorsoYaw = writeX * 0.04;
      tArmLX = -0.58;
      tArmLY = 0.16;
      tArmLZ = 0.14;
      tElbowLX = -0.92;
      tArmRX = -0.88 + writeZ * 0.1;
      tArmRY = -0.16 + writeX * 0.16;
      tArmRZ = -0.14;
      tElbowRX = -0.84 + writeZ * 0.12;
    } else if (craftFocus === 'jogakbo') {
      // Seated at low sewing table piecing & overcast-stitching Jogakbo patchwork silk
      const sewWave = Math.sin(time * 3.1);
      targetHeadYaw = Math.sin(time * 0.9) * 0.07;
      targetHeadPitch = 0.25;
      targetTorsoYaw = Math.sin(time * 1.2) * 0.04;
      tArmLX = -0.78;
      tArmLY = 0.2;
      tArmLZ = 0.14;
      tElbowLX = -0.88;
      tArmRX = -0.82 + sewWave * 0.18;
      tArmRY = -0.18 + Math.cos(time * 3.1) * 0.1;
      tArmRZ = -0.14;
      tElbowRX = -0.8 + sewWave * 0.24;
    }

    const dampK = isWalkingMode ? 9.0 : 5.8;
    poseState.headYaw = THREE.MathUtils.damp(poseState.headYaw, targetHeadYaw, dampK, dt);
    poseState.headPitch = THREE.MathUtils.damp(poseState.headPitch, targetHeadPitch, dampK, dt);
    poseState.torsoYaw = THREE.MathUtils.damp(poseState.torsoYaw, targetTorsoYaw, dampK, dt);
    poseState.armLX = THREE.MathUtils.damp(poseState.armLX, tArmLX, dampK, dt);
    poseState.armLY = THREE.MathUtils.damp(poseState.armLY, tArmLY, dampK, dt);
    poseState.armLZ = THREE.MathUtils.damp(poseState.armLZ, tArmLZ, dampK, dt);
    poseState.elbowLX = THREE.MathUtils.damp(poseState.elbowLX, tElbowLX, dampK, dt);
    poseState.armRX = THREE.MathUtils.damp(poseState.armRX, tArmRX, dampK, dt);
    poseState.armRY = THREE.MathUtils.damp(poseState.armRY, tArmRY, dampK, dt);
    poseState.armRZ = THREE.MathUtils.damp(poseState.armRZ, tArmRZ, dampK, dt);
    poseState.elbowRX = THREE.MathUtils.damp(poseState.elbowRX, tElbowRX, dampK, dt);

    torsoGroup.rotation.y = poseState.torsoYaw;
    headPivot.rotation.y = poseState.headYaw;
    headPivot.rotation.x = poseState.headPitch;
    headPivot.rotation.z = Math.sin(time * 1.5) * 0.035;

    armL.shoulder.rotation.set(poseState.armLX, poseState.armLY, poseState.armLZ);
    armL.elbow.rotation.x = poseState.elbowLX;
    armR.shoulder.rotation.set(poseState.armRX, poseState.armRY, poseState.armRZ);
    armR.elbow.rotation.x = poseState.elbowRX;

    // 5. Legs: Jumping vs Sitting vs Running/Walking stride vs Standing Craft vs Seated Cushion vs 2-Bone Pedaling IK
    if (isWalkingMode && jumpHeight > 0.04) {
      legL.hip.rotation.x = THREE.MathUtils.damp(legL.hip.rotation.x, -0.45, 14, dt);
      legR.hip.rotation.x = THREE.MathUtils.damp(legR.hip.rotation.x, -0.32, 14, dt);
      legL.knee.rotation.x = THREE.MathUtils.damp(legL.knee.rotation.x, 0.85, 14, dt);
      legR.knee.rotation.x = THREE.MathUtils.damp(legR.knee.rotation.x, 0.72, 14, dt);
      legL.ankle.rotation.x = THREE.MathUtils.damp(legL.ankle.rotation.x, 0.18, 14, dt);
      legR.ankle.rotation.x = THREE.MathUtils.damp(legR.ankle.rotation.x, 0.18, 14, dt);
    } else if (isWalkingMode && isSitting) {
      legL.hip.rotation.x = THREE.MathUtils.damp(legL.hip.rotation.x, -1.25, 9, dt);
      legR.hip.rotation.x = THREE.MathUtils.damp(legR.hip.rotation.x, -1.25, 9, dt);
      legL.knee.rotation.x = THREE.MathUtils.damp(legL.knee.rotation.x, 1.85, 9, dt);
      legR.knee.rotation.x = THREE.MathUtils.damp(legR.knee.rotation.x, 1.85, 9, dt);
      legL.ankle.rotation.x = THREE.MathUtils.damp(legL.ankle.rotation.x, -0.35, 9, dt);
      legR.ankle.rotation.x = THREE.MathUtils.damp(legR.ankle.rotation.x, -0.35, 9, dt);
    } else if (isWalkingMode) {
      const legSwingAmp = (0.56 + 0.28 * runBlend) * Math.min(strideAmp, 1.45);
      const kneeKickAmp = (0.52 + 0.34 * runBlend) * Math.min(strideAmp, 1.45);
      const lSwing = Math.sin(walkPhase) * legSwingAmp;
      const rSwing = Math.sin(walkPhase + Math.PI) * legSwingAmp;
      legL.hip.rotation.x = THREE.MathUtils.damp(legL.hip.rotation.x, -lSwing, 12, dt);
      legR.hip.rotation.x = THREE.MathUtils.damp(legR.hip.rotation.x, -rSwing, 12, dt);
      legL.knee.rotation.x = THREE.MathUtils.damp(
        legL.knee.rotation.x,
        Math.max(0, Math.cos(walkPhase) * kneeKickAmp),
        12,
        dt,
      );
      legR.knee.rotation.x = THREE.MathUtils.damp(
        legR.knee.rotation.x,
        Math.max(0, Math.cos(walkPhase + Math.PI) * kneeKickAmp),
        12,
        dt,
      );
      legL.ankle.rotation.x = THREE.MathUtils.damp(legL.ankle.rotation.x, 0.05, 12, dt);
      legR.ankle.rotation.x = THREE.MathUtils.damp(legR.ankle.rotation.x, 0.05, 12, dt);
    } else if (isStandingCraft) {
      legL.hip.rotation.x = THREE.MathUtils.damp(legL.hip.rotation.x, -0.05, 8, dt);
      legR.hip.rotation.x = THREE.MathUtils.damp(legR.hip.rotation.x, 0.05, 8, dt);
      legL.knee.rotation.x = THREE.MathUtils.damp(legL.knee.rotation.x, 0.08, 8, dt);
      legR.knee.rotation.x = THREE.MathUtils.damp(legR.knee.rotation.x, 0.06, 8, dt);
      legL.ankle.rotation.x = THREE.MathUtils.damp(legL.ankle.rotation.x, 0.0, 8, dt);
      legR.ankle.rotation.x = THREE.MathUtils.damp(legR.ankle.rotation.x, 0.0, 8, dt);
    } else if (isTeaMode || (isCraftMode && craftFocus !== 'wheel')) {
      legL.hip.rotation.x = THREE.MathUtils.damp(legL.hip.rotation.x, -1.25, 8, dt);
      legR.hip.rotation.x = THREE.MathUtils.damp(legR.hip.rotation.x, -1.25, 8, dt);
      legL.knee.rotation.x = THREE.MathUtils.damp(legL.knee.rotation.x, 1.85, 8, dt);
      legR.knee.rotation.x = THREE.MathUtils.damp(legR.knee.rotation.x, 1.85, 8, dt);
      legL.ankle.rotation.x = THREE.MathUtils.damp(legL.ankle.rotation.x, -0.35, 8, dt);
      legR.ankle.rotation.x = THREE.MathUtils.damp(legR.ankle.rotation.x, -0.35, 8, dt);
    } else {
      group.updateMatrixWorld(true);
      _localFootL.copy(leftPedalWorld);
      _localFootR.copy(rightPedalWorld);
      group.worldToLocal(_localFootL);
      group.worldToLocal(_localFootR);
      solveLegIK(legL, _hipPosL, _localFootL);
      solveLegIK(legR, _hipPosR, _localFootR);
    }
  };

  return {
    group,
    seatGroup,
    hitProxy,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      catchMat.dispose();
      netMeshMat.dispose();
      hitMat.dispose();
    },
  };
}
