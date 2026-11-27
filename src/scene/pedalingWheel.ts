import * as THREE from 'three';
import { GyubangMaterials } from './materials';

export interface PedalingWheelRig {
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  leftPedalWorld: THREE.Vector3;
  rightPedalWorld: THREE.Vector3;
  update: (crankAngle: number) => void;
  dispose: () => void;
}

export function createPedalingWheel(
  materials: GyubangMaterials,
  deckY: number,
): PedalingWheelRig {
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const group = new THREE.Group();
  group.name = 'pedalingWheel';
  group.position.set(0, deckY, 0.1);
  group.scale.setScalar(0.82);

  // Base sleds (bottom-center grounded flush on deckY)
  const runnerGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.06, 0.92));
  [-0.36, 0.36].forEach((rx) => {
    const runner = new THREE.Mesh(runnerGeo, materials.wheelWood);
    runner.position.set(rx, 0.03, 0.02);
    runner.castShadow = true;
    runner.receiveShadow = true;
    group.add(runner);
  });

  // Cross-ties
  const tieGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.05, 0.08));
  [-0.32, 0.34].forEach((tz) => {
    const tie = new THREE.Mesh(tieGeo, materials.wheelWood);
    tie.position.set(0, 0.04, tz);
    tie.castShadow = true;
    tie.receiveShadow = true;
    group.add(tie);
  });

  // Upright A-frame posts supporting the crank axle & wheel hub
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.62, 14));
  [
    [-0.36, 0.31, 0.02],
    [0.36, 0.31, 0.02],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, materials.wheelWood);
    post.position.set(px, py, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);
  });

  // Upper wheel support stanchion on the right (+X) side
  const stanchionGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.44, 0.09));
  const stanchion = new THREE.Mesh(stanchionGeo, materials.wheelWood);
  stanchion.position.set(0.36, 0.5, 0.14);
  stanchion.rotation.x = 0.25;
  stanchion.castShadow = true;
  group.add(stanchion);

  // Brass decorative corner collars on the posts
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 16));
  [-0.36, 0.36].forEach((cx) => {
    const collar = new THREE.Mesh(collarGeo, materials.royalGold);
    collar.position.set(cx, 0.24, 0.02);
    group.add(collar);
  });

  // --- Crankshaft & Dual Foot Pedals (Y = 0.24, Z = 0.0) ---
  const crankGroup = new THREE.Group();
  crankGroup.position.set(0, 0.24, 0);
  group.add(crankGroup);

  const axleGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 16));
  axleGeo.rotateZ(Math.PI / 2);
  const crankAxle = new THREE.Mesh(axleGeo, materials.royalGold);
  crankAxle.castShadow = true;
  crankGroup.add(crankAxle);

  const crankRadius = 0.105;
  const crankArmGeo = trackGeo(new THREE.BoxGeometry(0.024, crankRadius, 0.032));
  const pedalPinGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 12));
  pedalPinGeo.rotateZ(Math.PI / 2);
  const pedalBoardGeo = trackGeo(new THREE.BoxGeometry(0.13, 0.024, 0.19));
  const pedalTrimGeo = trackGeo(new THREE.BoxGeometry(0.138, 0.01, 0.022));

  const buildPedalAssembly = (xOffset: number, phaseOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0, 0);
    armPivot.rotation.x = phaseOffset;
    crankGroup.add(armPivot);

    const arm = new THREE.Mesh(crankArmGeo, materials.royalGold);
    arm.position.set(0, crankRadius * 0.5, 0);
    arm.castShadow = true;
    armPivot.add(arm);

    const pedalPivot = new THREE.Group();
    pedalPivot.position.set(xOffset > 0 ? -0.05 : 0.05, crankRadius, 0);
    armPivot.add(pedalPivot);

    const pin = new THREE.Mesh(pedalPinGeo, materials.royalGold);
    pedalPivot.add(pin);

    const board = new THREE.Mesh(pedalBoardGeo, materials.darkLacquer);
    board.castShadow = true;
    board.receiveShadow = true;
    pedalPivot.add(board);

    const frontTrim = new THREE.Mesh(pedalTrimGeo, materials.royalGold);
    frontTrim.position.set(0, 0.01, 0.085);
    pedalPivot.add(frontTrim);

    return { armPivot, pedalPivot, board };
  };

  const leftPedal = buildPedalAssembly(-0.22, 0);
  const rightPedal = buildPedalAssembly(0.22, Math.PI);

  // Crank pulley wheel (drives belt to big spoked wheel)
  const pulleyGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.036, 24));
  pulleyGeo.rotateZ(Math.PI / 2);
  const crankPulley = new THREE.Mesh(pulleyGeo, materials.wheelWood);
  crankPulley.position.set(0.41, 0, 0);
  crankPulley.castShadow = true;
  crankGroup.add(crankPulley);

  // --- Main Hero 12-Spoked Wooden Drive Wheel (Mulrae 바퀴) at X = 0.48, Y = 0.62, Z = 0.14 ---
  const wheelCenter = new THREE.Vector3(0.48, 0.62, 0.14);
  const wheelRadius = 0.39;
  const mainWheelGroup = new THREE.Group();
  mainWheelGroup.position.copy(wheelCenter);
  group.add(mainWheelGroup);

  // Outer wooden rim (Torus in YZ plane)
  const rimGeo = trackGeo(new THREE.TorusGeometry(wheelRadius, 0.028, 16, 48));
  rimGeo.rotateY(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, materials.wheelWood);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  mainWheelGroup.add(rimMesh);

  // Inner brass inlay ring
  const brassRingGeo = trackGeo(new THREE.TorusGeometry(wheelRadius - 0.032, 0.008, 10, 48));
  brassRingGeo.rotateY(Math.PI / 2);
  const brassRing = new THREE.Mesh(brassRingGeo, materials.royalGold);
  mainWheelGroup.add(brassRing);

  // Carved Lotus Hub (LatheGeometry)
  const hubPoints = [
    new THREE.Vector2(0.0, -0.06),
    new THREE.Vector2(0.065, -0.05),
    new THREE.Vector2(0.08, 0.0),
    new THREE.Vector2(0.065, 0.05),
    new THREE.Vector2(0.032, 0.07),
    new THREE.Vector2(0.0, 0.075),
  ];
  const hubGeo = trackGeo(new THREE.LatheGeometry(hubPoints, 24));
  hubGeo.rotateZ(-Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, materials.darkLacquer);
  hubMesh.castShadow = true;
  mainWheelGroup.add(hubMesh);

  // Gold lotus center cap
  const capGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.042, 0.02, 16));
  capGeo.rotateZ(Math.PI / 2);
  const hubCap = new THREE.Mesh(capGeo, materials.royalGold);
  hubCap.position.set(0.065, 0, 0);
  mainWheelGroup.add(hubCap);

  // 12 turned wooden spokes + brass tips
  const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.013, wheelRadius - 0.06, 8));
  const tipGeo = trackGeo(new THREE.SphereGeometry(0.016, 10, 10));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spokeHolder = new THREE.Group();
    spokeHolder.rotation.x = a;
    const spoke = new THREE.Mesh(spokeGeo, materials.wheelWood);
    spoke.position.set(0, (wheelRadius + 0.05) * 0.5, 0);
    spoke.castShadow = true;
    spokeHolder.add(spoke);

    const tip = new THREE.Mesh(tipGeo, materials.royalGold);
    tip.position.set(0, wheelRadius - 0.02, 0);
    spokeHolder.add(tip);

    mainWheelGroup.add(spokeHolder);
  }

  // --- Secondary Silk-Winding Bobbin Spindle (가락) driven by the big wheel ---
  const bobbinGroup = new THREE.Group();
  bobbinGroup.position.set(0.46, 0.36, -0.34);
  group.add(bobbinGroup);

  const bobbinPostGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.34, 0.06));
  const bobbinPost = new THREE.Mesh(bobbinPostGeo, materials.wheelWood);
  bobbinPost.position.set(0.36, 0.19, -0.34);
  bobbinPost.castShadow = true;
  group.add(bobbinPost);

  const spoolCoreGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 20));
  spoolCoreGeo.rotateZ(Math.PI / 2);
  const spoolMesh = new THREE.Mesh(spoolCoreGeo, materials.ribbonSilk);
  spoolMesh.castShadow = true;
  bobbinGroup.add(spoolMesh);

  const flangeGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.014, 24));
  flangeGeo.rotateZ(Math.PI / 2);
  [-0.075, 0.075].forEach((fx) => {
    const flange = new THREE.Mesh(flangeGeo, materials.royalGold);
    flange.position.set(fx, 0, 0);
    bobbinGroup.add(flange);
  });

  // Silk drive cords connecting crank pulley -> main wheel -> silk bobbin
  const cordCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.41, 0.24 + 0.08, 0.0),
    new THREE.Vector3(0.45, 0.62 + 0.36, 0.14),
    new THREE.Vector3(0.45, 0.62 - 0.36, 0.14),
    new THREE.Vector3(0.41, 0.24 - 0.08, 0.0),
  ], true);
  const cordGeo1 = trackGeo(new THREE.TubeGeometry(cordCurve1, 48, 0.0045, 6, true));
  const cordMesh1 = new THREE.Mesh(cordGeo1, materials.trimSilk);
  group.add(cordMesh1);

  const cordCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 0.62 + 0.36, 0.14),
    new THREE.Vector3(0.46, 0.36 + 0.05, -0.34),
    new THREE.Vector3(0.46, 0.36 - 0.05, -0.34),
    new THREE.Vector3(0.48, 0.62 - 0.36, 0.14),
  ], true);
  const cordGeo2 = trackGeo(new THREE.TubeGeometry(cordCurve2, 48, 0.004, 6, true));
  const cordMesh2 = new THREE.Mesh(cordGeo2, materials.royalGold);
  group.add(cordMesh2);

  // Invisible simplified raycast hit proxy on Layer 1
  const hitGeo = trackGeo(new THREE.BoxGeometry(1.1, 1.05, 1.05));
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.position.set(0.12, 0.52, 0.05);
  hitProxy.layers.set(1);
  hitProxy.userData = { interactId: 'wheel' };
  group.add(hitProxy);

  const leftPedalWorld = new THREE.Vector3();
  const rightPedalWorld = new THREE.Vector3();

  const update = (crankAngle: number) => {
    // Rotate crank arms and counter-rotate pedals so footplates remain horizontal
    leftPedal.armPivot.rotation.x = crankAngle;
    leftPedal.pedalPivot.rotation.x = -crankAngle;

    rightPedal.armPivot.rotation.x = crankAngle + Math.PI;
    rightPedal.pedalPivot.rotation.x = -(crankAngle + Math.PI);

    // Sync main spoked wheel & silk bobbin rotations cleanly with pedaling
    mainWheelGroup.rotation.x = crankAngle * 0.85;
    bobbinGroup.rotation.x = crankAngle * 2.4;

    // Update exact world positions of left & right foot plates for leg IK
    group.updateMatrixWorld(true);
    leftPedal.board.getWorldPosition(leftPedalWorld);
    rightPedal.board.getWorldPosition(rightPedalWorld);
    leftPedalWorld.y += 0.018;
    rightPedalWorld.y += 0.018;
  };

  update(0);

  return {
    group,
    hitProxy,
    leftPedalWorld,
    rightPedalWorld,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      hitMat.dispose();
    },
  };
}
