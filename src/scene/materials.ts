import * as THREE from 'three';
import {
  createBookCoverTexture,
  createBraidedHairTexture,
  createDancheongTexture,
  createDragonMedallionTexture,
  createEmbroideryCanvasTexture,
  createHanbokSilkTexture,
  createHangulScrollTexture,
  createHanjiLatticeTexture,
  createJogakboClothTexture,
  createMinhwaCanvasTexture,
  createQueenSkirtTexture,
  createQueenSleeveTexture,
  createTigerFurTexture,
  createWoodGrainTexture,
} from './textures';
import { DYE_COLORS, DyeColorId, HANBOK_PALETTES, HanbokPaletteId } from './types';

export interface GyubangMaterials {
  tigerFur: THREE.MeshStandardMaterial;
  tigerCream: THREE.MeshStandardMaterial;
  tigerPink: THREE.MeshStandardMaterial;
  tigerDarkStripe: THREE.MeshStandardMaterial;
  tigerEye: THREE.MeshPhysicalMaterial;
  tigerIris: THREE.MeshPhysicalMaterial;
  tigerIrisRim: THREE.MeshPhysicalMaterial;
  tigerSclera: THREE.MeshPhysicalMaterial;

  danguiSilk: THREE.MeshPhysicalMaterial;
  chimaSilk: THREE.MeshPhysicalMaterial;
  trimSilk: THREE.MeshPhysicalMaterial;
  ribbonSilk: THREE.MeshPhysicalMaterial;
  royalGold: THREE.MeshPhysicalMaterial;
  princessMedallion: THREE.MeshPhysicalMaterial;
  kingMedallion: THREE.MeshPhysicalMaterial;
  queenMedallion: THREE.MeshPhysicalMaterial;
  queenSkirtSilk: THREE.MeshPhysicalMaterial;
  queenSleeveSilk: THREE.MeshPhysicalMaterial;
  bookCoverMat: THREE.MeshStandardMaterial;
  jadeOrnament: THREE.MeshPhysicalMaterial;
  coralBead: THREE.MeshPhysicalMaterial;
  pearlBead: THREE.MeshPhysicalMaterial;
  hairDark: THREE.MeshPhysicalMaterial;

  wheelWood: THREE.MeshStandardMaterial;
  deckWood: THREE.MeshStandardMaterial;
  darkLacquer: THREE.MeshPhysicalMaterial;
  dancheong: THREE.MeshStandardMaterial;
  hanjiDoor: THREE.MeshStandardMaterial;
  giwaTile: THREE.MeshStandardMaterial;
  graniteStone: THREE.MeshStandardMaterial;
  celadonCeramic: THREE.MeshPhysicalMaterial;
  onggiClay: THREE.MeshPhysicalMaterial;

  embroiderySilk: THREE.MeshPhysicalMaterial;
  minhwaPaper: THREE.MeshStandardMaterial;
  hangulPaper: THREE.MeshStandardMaterial;
  jogakboSilk: THREE.MeshPhysicalMaterial;

  dyeLiquid: THREE.MeshPhysicalMaterial;
  dyedBannerSilk: THREE.MeshPhysicalMaterial;
  breezeUniforms: { uTime: { value: number }; uWind: { value: number } };

  setHanbokPalette: (paletteId: HanbokPaletteId) => void;
  setDyeColor: (dyeId: DyeColorId) => void;
  dispose: () => void;
}

export function createGyubangMaterials(
  maxAnisotropy: number,
  initialPalette: HanbokPaletteId = 'royal_sunflower',
  initialDye: DyeColorId = 'jjok',
): GyubangMaterials {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const palette = HANBOK_PALETTES[initialPalette];
  const dye = DYE_COLORS[initialDye];

  const furTex = trackTex(createTigerFurTexture(maxAnisotropy));
  const tigerFur = trackMat(
    new THREE.MeshStandardMaterial({
      map: furTex,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );

  const tigerCream = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f7ead5',
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const tigerPink = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eb9ba4',
      roughness: 0.62,
      metalness: 0.0,
    }),
  );

  const tigerDarkStripe = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1b120e',
      roughness: 0.76,
      metalness: 0.0,
    }),
  );

  const tigerEye = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#100b08',
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    }),
  );

  const tigerIris = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#e59235',
      emissive: new THREE.Color('#663408'),
      emissiveIntensity: 0.28,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    }),
  );

  const tigerIrisRim = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#6b3410',
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
    }),
  );

  const tigerSclera = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#fcfaf5',
      emissive: new THREE.Color('#302d26'),
      emissiveIntensity: 0.24,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  let danguiTex = trackTex(
    createHanbokSilkTexture(palette.danguiHex, palette.goldHex, false, maxAnisotropy),
  );
  let chimaTex = trackTex(
    createHanbokSilkTexture(palette.chimaHex, palette.goldHex, true, maxAnisotropy),
  );

  const danguiSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: danguiTex,
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.9,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color('#fff1dc'),
    }),
  );

  const chimaSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: chimaTex,
      roughness: 0.38,
      metalness: 0.03,
      sheen: 1.0,
      sheenRoughness: 0.3,
      sheenColor: new THREE.Color('#ffe8dc'),
      side: THREE.DoubleSide,
    }),
  );

  const trimSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.trimHex,
      roughness: 0.46,
      metalness: 0.0,
      sheen: 0.65,
      sheenColor: new THREE.Color('#ffffff'),
    }),
  );

  const ribbonSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.ribbonHex,
      roughness: 0.36,
      metalness: 0.04,
      sheen: 0.95,
      sheenColor: new THREE.Color('#ffd8cf'),
      side: THREE.DoubleSide,
    }),
  );

  const royalGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.goldHex,
      roughness: 0.2,
      metalness: 0.92,
      anisotropy: 0.75,
      clearcoat: 0.3,
    }),
  );

  let princessMedallionTex = trackTex(
    createDragonMedallionTexture(palette.ribbonHex, palette.goldHex, maxAnisotropy),
  );
  const princessMedallion = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: princessMedallionTex,
      roughness: 0.28,
      metalness: 0.35,
      sheen: 0.6,
    }),
  );

  const kingMedallionTex = trackTex(
    createDragonMedallionTexture('#9e1c20', '#ecc152', maxAnisotropy),
  );
  const kingMedallion = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: kingMedallionTex,
      roughness: 0.26,
      metalness: 0.42,
      sheen: 0.5,
    }),
  );

  const queenMedallionTex = trackTex(
    createDragonMedallionTexture('#2b3b74', '#ecc152', maxAnisotropy),
  );
  const queenMedallion = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: queenMedallionTex,
      roughness: 0.26,
      metalness: 0.42,
      sheen: 0.5,
    }),
  );

  const queenSkirtTex = trackTex(createQueenSkirtTexture(maxAnisotropy));
  const queenSkirtSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: queenSkirtTex,
      roughness: 0.38,
      metalness: 0.05,
      sheen: 0.95,
      sheenColor: new THREE.Color('#ffe8dc'),
      side: THREE.DoubleSide,
    }),
  );

  const queenSleeveTex = trackTex(createQueenSleeveTexture(maxAnisotropy));
  const queenSleeveSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: queenSleeveTex,
      roughness: 0.38,
      metalness: 0.08,
      sheen: 0.85,
      sheenColor: new THREE.Color('#f7e8d0'),
    }),
  );

  const bookCoverTex = trackTex(createBookCoverTexture(maxAnisotropy));
  const bookCoverMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: bookCoverTex,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const jadeOrnament = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#5fa88e',
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );

  const coralBead = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d94848',
      roughness: 0.16,
      metalness: 0.0,
      clearcoat: 0.9,
    }),
  );

  const pearlBead = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#faf4ec',
      roughness: 0.14,
      metalness: 0.08,
      iridescence: 0.65,
      clearcoat: 0.85,
    }),
  );

  const braidedHairTex = trackTex(createBraidedHairTexture(maxAnisotropy));
  const hairDark = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: braidedHairTex,
      color: '#ffffff',
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      sheen: 0.7,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color('#6c6070'),
    }),
  );

  const wheelWoodTex = trackTex(createWoodGrainTexture('#804c2c', '#542f19', maxAnisotropy, 1, 1));
  const deckWoodTex = trackTex(createWoodGrainTexture('#8c5d3a', '#59361d', maxAnisotropy, 4, 4));
  const dancheongTex = trackTex(createDancheongTexture(maxAnisotropy));
  const hanjiTex = trackTex(createHanjiLatticeTexture(maxAnisotropy));
  const embroideryTex = trackTex(createEmbroideryCanvasTexture(maxAnisotropy));
  const minhwaTex = trackTex(createMinhwaCanvasTexture(maxAnisotropy));
  const hangulTex = trackTex(createHangulScrollTexture(maxAnisotropy));
  const jogakboTex = trackTex(createJogakboClothTexture(maxAnisotropy));

  const wheelWood = trackMat(
    new THREE.MeshStandardMaterial({
      map: wheelWoodTex,
      roughness: 0.56,
      metalness: 0.04,
    }),
  );

  const deckWood = trackMat(
    new THREE.MeshStandardMaterial({
      map: deckWoodTex,
      roughness: 0.64,
      metalness: 0.02,
    }),
  );

  const darkLacquer = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#2c1814',
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );

  const dancheong = trackMat(
    new THREE.MeshStandardMaterial({
      map: dancheongTex,
      roughness: 0.58,
      metalness: 0.02,
    }),
  );

  const hanjiDoor = trackMat(
    new THREE.MeshStandardMaterial({
      map: hanjiTex,
      roughness: 0.84,
      metalness: 0.0,
      emissive: new THREE.Color('#ffb86b'),
      emissiveIntensity: 0.08,
    }),
  );

  const giwaTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#343a42',
      roughness: 0.72,
      metalness: 0.08,
    }),
  );

  const graniteStone = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#8f8b84',
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const celadonCeramic = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#7da896',
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
  );

  const onggiClay = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#4f3224',
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.78,
      clearcoatRoughness: 0.18,
    }),
  );

  const embroiderySilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: embroideryTex,
      roughness: 0.5,
      metalness: 0.0,
      sheen: 0.8,
      sheenColor: new THREE.Color('#fff5e6'),
      side: THREE.DoubleSide,
    }),
  );

  const minhwaPaper = trackMat(
    new THREE.MeshStandardMaterial({
      map: minhwaTex,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const hangulPaper = trackMat(
    new THREE.MeshStandardMaterial({
      map: hangulTex,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const jogakboSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: jogakboTex,
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.85,
      sheenColor: new THREE.Color('#fff5e6'),
      side: THREE.DoubleSide,
    }),
  );

  const dyeLiquid = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: dye.liquidHex,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  const breezeUniforms = { uTime: { value: 0 }, uWind: { value: 1.0 } };
  const dyedBannerSilk = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: dye.hex,
      roughness: 0.44,
      metalness: 0.02,
      sheen: 0.9,
      sheenColor: new THREE.Color('#ffffff'),
      side: THREE.DoubleSide,
    }),
  );
  dyedBannerSilk.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = breezeUniforms.uTime;
    shader.uniforms.uWind = breezeUniforms.uWind;
    shader.vertexShader = `uniform float uTime;\nuniform float uWind;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float hangFactor = clamp(0.5 - position.y, 0.0, 1.0);
       transformed.z += sin(uTime * 2.1 + position.y * 4.2 + position.x * 2.0) * (0.068 * uWind) * hangFactor;
       transformed.x += (cos(uTime * 1.4 + position.y * 2.8) * (0.024 * uWind) + max(0.0, uWind - 1.0) * 0.055) * hangFactor;`,
    );
  };

  return {
    tigerFur,
    tigerCream,
    tigerPink,
    tigerDarkStripe,
    tigerEye,
    tigerIris,
    tigerIrisRim,
    tigerSclera,
    danguiSilk,
    chimaSilk,
    trimSilk,
    ribbonSilk,
    royalGold,
    princessMedallion,
    kingMedallion,
    queenMedallion,
    queenSkirtSilk,
    queenSleeveSilk,
    bookCoverMat,
    jadeOrnament,
    coralBead,
    pearlBead,
    hairDark,
    wheelWood,
    deckWood,
    darkLacquer,
    dancheong,
    hanjiDoor,
    giwaTile,
    graniteStone,
    celadonCeramic,
    onggiClay,
    embroiderySilk,
    minhwaPaper,
    hangulPaper,
    jogakboSilk,
    dyeLiquid,
    dyedBannerSilk,
    breezeUniforms,
    setHanbokPalette: (paletteId: HanbokPaletteId) => {
      const next = HANBOK_PALETTES[paletteId];
      const oldDangui = danguiTex;
      const oldChima = chimaTex;
      const oldMedallion = princessMedallionTex;
      danguiTex = createHanbokSilkTexture(next.danguiHex, next.goldHex, false, maxAnisotropy);
      chimaTex = createHanbokSilkTexture(next.chimaHex, next.goldHex, true, maxAnisotropy);
      princessMedallionTex = createDragonMedallionTexture(next.ribbonHex, next.goldHex, maxAnisotropy);
      textures.push(danguiTex, chimaTex, princessMedallionTex);
      danguiSilk.map = danguiTex;
      danguiSilk.needsUpdate = true;
      chimaSilk.map = chimaTex;
      chimaSilk.needsUpdate = true;
      princessMedallion.map = princessMedallionTex;
      princessMedallion.needsUpdate = true;
      oldDangui.dispose();
      oldChima.dispose();
      oldMedallion.dispose();

      trimSilk.color.set(next.trimHex);
      ribbonSilk.color.set(next.ribbonHex);
      royalGold.color.set(next.goldHex);
    },
    setDyeColor: (dyeId: DyeColorId) => {
      const next = DYE_COLORS[dyeId];
      dyeLiquid.color.set(next.liquidHex);
      dyedBannerSilk.color.set(next.hex);
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
