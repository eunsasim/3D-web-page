import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createTigerFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Rich warm golden-orange Korean royal tiger coat gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ec8f31');
  grad.addColorStop(0.58, '#de7a22');
  grad.addColorStop(1, '#f4d3a7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft plush fur micro-strokes
  for (let i = 0; i < 4600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 5 + Math.random() * 10;
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(255, 224, 174, 0.18)' : 'rgba(138, 60, 12, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y + len);
    ctx.stroke();
  }

  // Crisp dark tiger stripes across back & sides
  ctx.fillStyle = '#1b120d';
  const stripeRows = [64, 138, 218, 300, 384];
  stripeRows.forEach((sy, rowIdx) => {
    for (let side = 0; side < 2; side++) {
      const startX = side === 0 ? 14 : 498;
      const dir = side === 0 ? 1 : -1;
      const reach = 136 + (rowIdx % 2) * 42;
      ctx.beginPath();
      ctx.moveTo(startX, sy - 16);
      ctx.quadraticCurveTo(
        startX + dir * (reach * 0.55),
        sy - 22 + (rowIdx % 2 === 0 ? 10 : -8),
        startX + dir * reach,
        sy + 2,
      );
      ctx.quadraticCurveTo(
        startX + dir * (reach * 0.52),
        sy + 15,
        startX,
        sy + 14,
      );
      ctx.closePath();
      ctx.fill();
    }
  });

  // Forehead 王 (Wang) royal tiger crest motif
  ctx.strokeStyle = '#1b120d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(220, 54);
  ctx.lineTo(292, 54);
  ctx.moveTo(230, 82);
  ctx.lineTo(282, 82);
  ctx.moveTo(218, 110);
  ctx.lineTo(294, 110);
  ctx.moveTo(256, 52);
  ctx.lineTo(256, 112);
  ctx.stroke();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createDragonMedallionTexture(
  bgHex: string,
  goldHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.save();
  ctx.translate(128, 128);
  // Concentric gold border rings
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 98, 0, Math.PI * 2);
  ctx.stroke();

  // Stylized coiled royal dragon / phoenix embroidery emblem
  ctx.strokeStyle = goldHex;
  ctx.fillStyle = goldHex;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 6, 56, 0.25, Math.PI * 1.65);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-10, -8, 30, Math.PI * 0.7, Math.PI * 2.1);
  ctx.stroke();

  // Jewel pearl center & cloud flourishes
  ctx.beginPath();
  ctx.arc(0, -10, 11, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 80, Math.sin(a) * 80, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createQueenSkirtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#a82026';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle silk pleat shading
  for (let x = 0; x < 512; x += 24) {
    const g = ctx.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.16)');
    g.addColorStop(0.5, 'rgba(255,220,210,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 24, 512);
  }

  // Deep royal navy bottom border
  ctx.fillStyle = '#20325a';
  ctx.fillRect(0, 474, 512, 38);

  // Wide gold dragon-cloud brocade border band (스란단)
  ctx.fillStyle = '#e7be58';
  ctx.fillRect(0, 392, 512, 6);
  ctx.fillRect(0, 466, 512, 6);

  ctx.strokeStyle = '#ebc45f';
  ctx.lineWidth = 3;
  for (let x = 32; x < 512; x += 64) {
    ctx.save();
    ctx.translate(x, 432);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ebc45f';
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 12, Math.sin(a) * 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 2, 1);
}

export function createQueenSleeveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#2c7852';
  ctx.fillRect(0, 0, 256, 256);

  // Gold brocade floral & cloud motifs matching Queen Soheon's sleeves
  ctx.strokeStyle = '#e6be56';
  ctx.fillStyle = '#e6be56';
  ctx.globalAlpha = 0.78;
  for (let y = 32; y < 256; y += 64) {
    for (let x = 32; x < 256; x += 64) {
      ctx.save();
      ctx.translate(x + ((y / 64) % 2) * 18, y);
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -10, 4, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createBookCoverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#c8aa78';
  ctx.fillRect(0, 0, 256, 320);

  // Traditional Korean thread-bound spine stitching (오침안정법)
  ctx.fillStyle = '#8b6a42';
  ctx.fillRect(0, 0, 28, 320);
  ctx.strokeStyle = '#f2e6cf';
  ctx.lineWidth = 3;
  [44, 110, 176, 242, 288].forEach((sy) => {
    ctx.beginPath();
    ctx.moveTo(14, sy);
    ctx.lineTo(28, sy);
    ctx.stroke();
  });

  // White title slip (제첨) with 훈민정음 calligraphy
  ctx.fillStyle = '#f6efe2';
  ctx.fillRect(148, 38, 66, 190);
  ctx.strokeStyle = '#3b2b1f';
  ctx.lineWidth = 3;
  ctx.strokeRect(148, 38, 66, 190);

  ctx.fillStyle = '#1f1814';
  ctx.font = 'bold 30px serif';
  ctx.textAlign = 'center';
  ['훈', '민', '정', '음'].forEach((ch, idx) => {
    ctx.fillText(ch, 181, 78 + idx * 42);
  });

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createHanbokSilkTexture(
  baseHex: string,
  goldHex: string,
  isSkirt: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven silk sheen stripes
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Vertical pleat shading on Chima skirt
  if (isSkirt) {
    for (let x = 0; x < 512; x += 24) {
      const pGrad = ctx.createLinearGradient(x, 0, x + 24, 0);
      pGrad.addColorStop(0, 'rgba(0,0,0,0.12)');
      pGrad.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      pGrad.addColorStop(1, 'rgba(0,0,0,0.12)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(x, 0, 24, 512);
    }
  }

  // Royal Geumbak (gold-leaf) floral & cloud medallions
  ctx.strokeStyle = goldHex;
  ctx.fillStyle = goldHex;
  const cols = isSkirt ? 6 : 4;
  const rows = isSkirt ? 4 : 4;
  const stepX = 512 / cols;
  const stepY = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (isSkirt && r < 2) continue; // Keep Geumbak band concentrated toward lower skirt hem
      const cx = (c + 0.5 + (r % 2) * 0.25) * stepX;
      const cy = (r + 0.5) * stepY;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = isSkirt ? 0.72 : 0.65;
      // 6-petal royal plum/peony rosette
      for (let p = 0; p < 6; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, -11, 4.5, 8.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Lower gold border band for royal skirt
  if (isSkirt) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = goldHex;
    ctx.fillRect(0, 472, 512, 5);
    ctx.fillRect(0, 488, 512, 3);
    ctx.globalAlpha = 1;
  }

  return finalizeColorTexture(canvas, maxAnisotropy, isSkirt ? 2 : 1, 1);
}

export function createDancheongTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = '#2d5d4e'; // Jichaek celadon green base
  ctx.fillRect(0, 0, 512, 128);

  // Red & Ochre horizontal framing bands
  ctx.fillStyle = '#a8332a';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 110, 512, 18);
  ctx.fillStyle = '#e5b858';
  ctx.fillRect(0, 18, 512, 5);
  ctx.fillRect(0, 105, 512, 5);

  // Repeating lotus roundels (Yeonhwamun)
  for (let x = 32; x < 512; x += 64) {
    ctx.save();
    ctx.translate(x, 64);
    ctx.fillStyle = '#224570';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2e8d4';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let p = 0; p < 8; p++) {
      ctx.save();
      ctx.rotate((p * Math.PI) / 4);
      ctx.fillStyle = p % 2 === 0 ? '#d4514a' : '#f2c15a';
      ctx.beginPath();
      ctx.ellipse(0, -14, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f7f1e3';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 3, 1);
}

export function createEmbroideryCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Fine cream silk fabric background
  ctx.fillStyle = '#f6efe2';
  ctx.fillRect(0, 0, 512, 512);

  // Fine woven silk grid
  ctx.strokeStyle = 'rgba(180, 165, 140, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Korean Jasu embroidery: Lotus blossom, leaves & twin butterflies
  // Stem & leaves
  ctx.strokeStyle = '#2f6d52';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 440);
  ctx.quadraticCurveTo(240, 340, 256, 255);
  ctx.stroke();

  // Embroidered lotus leaves
  const drawLeaf = (cx: number, cy: number, rx: number, ry: number, rot: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9b85c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };
  drawLeaf(178, 355, 56, 28, -0.35, '#3b7c5b');
  drawLeaf(334, 345, 52, 26, 0.35, '#4b8f6b');

  // Layered pink-coral silk satin-stitched Lotus flower
  const petals = [
    { angle: -0.65, len: 74, w: 26, color: '#e67887' },
    { angle: 0.65, len: 74, w: 26, color: '#e67887' },
    { angle: -0.32, len: 86, w: 28, color: '#f0949f' },
    { angle: 0.32, len: 86, w: 28, color: '#f0949f' },
    { angle: 0, len: 94, w: 30, color: '#f7b2ba' },
  ];
  petals.forEach((p) => {
    ctx.save();
    ctx.translate(256, 265);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, -p.len * 0.5, p.w, p.len * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fce7ea';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });

  // Golden stamen stitches
  ctx.fillStyle = '#e8bd4c';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(256 + i * 9, 240 - Math.abs(i) * 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Embroidered Korean butterfly (호랑나비 / 꽃나비)
  const drawButterfly = (bx: number, by: number, scale: number) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#4c7fb8';
    ctx.beginPath();
    ctx.ellipse(-18, -8, 18, 12, -0.3, 0, Math.PI * 2);
    ctx.ellipse(18, -8, 18, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b84c';
    ctx.beginPath();
    ctx.ellipse(-13, 10, 12, 9, 0.3, 0, Math.PI * 2);
    ctx.ellipse(13, 10, 12, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2420';
    ctx.fillRect(-2, -16, 4, 30);
    ctx.restore();
  };
  drawButterfly(365, 165, 1.05);
  drawButterfly(155, 190, 0.78);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createMinhwaCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 640);

  // Aged Jangji mulberry paper background
  const paper = ctx.createRadialGradient(256, 320, 40, 256, 320, 420);
  paper.addColorStop(0, '#f4ebd7');
  paper.addColorStop(1, '#dfd0b2');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 512, 640);

  // Subtle paper fibers
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = 'rgba(130, 105, 75, 0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 640, 3, 1);
  }

  // Minhwa rock & gnarled pine branch
  ctx.fillStyle = '#5a6368';
  ctx.beginPath();
  ctx.moveTo(40, 600);
  ctx.quadraticCurveTo(95, 455, 220, 505);
  ctx.quadraticCurveTo(285, 535, 315, 600);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#4a3525';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(430, 450);
  ctx.quadraticCurveTo(320, 330, 195, 240);
  ctx.quadraticCurveTo(130, 190, 80, 130);
  ctx.stroke();

  // Pine needle fan clusters
  const drawPineFan = (px: number, py: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.strokeStyle = '#2d5c3b';
    ctx.lineWidth = 2.5;
    for (let a = -1.2; a <= 1.2; a += 0.16) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(a) * 44, -Math.cos(a) * 44);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawPineFan(90, 132);
  drawPineFan(175, 215);
  drawPineFan(295, 290);

  // Vibrant Minhwa Peonies (모란 - king of flowers)
  const drawPeony = (cx: number, cy: number, r: number, outer: string, inner: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.55, r * 0.38, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3 + 0.25);
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.32, r * 0.26, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f2c144';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawPeony(195, 420, 68, '#d44256', '#f27c8c');
  drawPeony(325, 465, 54, '#e05b6d', '#f7a1ad');

  // Cute Minhwa Magpie (까치) perched on the pine branch
  ctx.save();
  ctx.translate(230, 225);
  ctx.fillStyle = '#1b2330';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 15, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-20, -14, 12, 0, Math.PI * 2);
  ctx.fill();
  // Tail
  ctx.fillStyle = '#254a78';
  ctx.beginPath();
  ctx.moveTo(16, 4);
  ctx.lineTo(54, 24);
  ctx.lineTo(48, 32);
  ctx.closePath();
  ctx.fill();
  // White belly & wing patch
  ctx.fillStyle = '#f6f2ea';
  ctx.beginPath();
  ctx.ellipse(0, 6, 12, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak & eye
  ctx.fillStyle = '#302b28';
  ctx.beginPath();
  ctx.moveTo(-30, -16);
  ctx.lineTo(-42, -13);
  ctx.lineTo(-30, -10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-23, -16, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Traditional red artist seal (낙관)
  ctx.fillStyle = '#b82e28';
  ctx.fillRect(54, 540, 34, 34);
  ctx.strokeStyle = '#f4ebd7';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 544, 26, 26);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createHangulScrollTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Fine warm Hanji scroll paper
  ctx.fillStyle = '#f5ecd9';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical ruled ink lines (전통 계선)
  ctx.strokeStyle = 'rgba(130, 65, 50, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 464);
  for (let x = 104; x < 464; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, 488);
    ctx.stroke();
  }

  // Brush-ink Hangul calligraphy (Right-to-left vertical columns, traditional Hunminjeongeum style)
  ctx.fillStyle = '#1e1916';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const columns = [
    ['훈', '민', '정', '음'],
    ['나', '랏', '말', '싸', '미'],
    ['가', '나', '다', '라', '마'],
    ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'],
    ['규', '방', '문', '화'],
  ];

  columns.forEach((chars, colIdx) => {
    const x = 448 - colIdx * 80;
    ctx.font = colIdx === 0 ? 'bold 42px "Noto Serif KR", serif' : '36px "Gowun Batang", serif';
    chars.forEach((ch, rowIdx) => {
      const y = 86 + rowIdx * 78;
      ctx.fillText(ch, x, y);
    });
  });

  // Royal crimson seal stamp (어보 / 낙관)
  ctx.fillStyle = '#b52a24';
  ctx.fillRect(46, 396, 42, 42);
  ctx.fillStyle = '#f5ecd9';
  ctx.font = 'bold 16px serif';
  ctx.fillText('세종', 67, 417);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createHanjiLatticeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#efe7d6';
  ctx.fillRect(0, 0, 256, 512);

  // Mulberry fiber speckles
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = 'rgba(180, 160, 130, 0.14)';
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 4, 1);
  }

  // Traditional Korean wooden lattice frame (살)
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 502);

  ctx.lineWidth = 4;
  for (let x = 64; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createWoodGrainTexture(
  baseHex: string,
  grainHex: string,
  maxAnisotropy: number,
  repeatX = 2,
  repeatY = 2,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Plank seams
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.35)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Organic wood grain lines
  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 512;
    ctx.globalAlpha = 0.18 + Math.random() * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      170,
      y + (Math.random() - 0.5) * 14,
      340,
      y + (Math.random() - 0.5) * 14,
      512,
      y,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(18, 14, 10, 0.52)');
  grad.addColorStop(0.55, 'rgba(18, 14, 10, 0.22)');
  grad.addColorStop(1, 'rgba(18, 14, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPetalTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);
  ctx.save();
  ctx.translate(32, 32);
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  grad.addColorStop(0, 'rgba(255, 224, 232, 1)');
  grad.addColorStop(0.7, 'rgba(246, 174, 192, 0.92)');
  grad.addColorStop(1, 'rgba(240, 148, 172, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createBraidedHairTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#181417';
  ctx.fillRect(0, 0, 256, 256);

  // Fine glossy silk-hair strand highlights
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const isHighlight = Math.random() > 0.45;
    ctx.strokeStyle = isHighlight ? 'rgba(84, 72, 86, 0.34)' : 'rgba(10, 8, 12, 0.5)';
    ctx.lineWidth = 0.8 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 85, x - 4, 170, x, 256);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 2, 2);
}

export function createPalaceFlagstoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#978d7d';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 6;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? cellW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * cellW + offset;
      const y = r * cellH;
      const shade = 164 + ((r * 7 + c * 13) % 24) - 12;
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 9})`;
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Granite mineral speckle
      ctx.fillStyle = 'rgba(72, 65, 56, 0.12)';
      for (let s = 0; s < 10; s++) {
        const sx = x + 6 + ((r * 19 + s * 29 + c * 11) % Math.max(8, cellW - 12));
        const sy = y + 6 + ((r * 31 + s * 17 + c * 23) % Math.max(8, cellH - 12));
        ctx.fillRect(sx, sy, 3, 2);
      }
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 4, 4);
}

export function createPalacePlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 192);
  // Deep royal black lacquer background
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, 512, 192);

  // Outer crimson & gold Dancheong frame
  ctx.strokeStyle = '#9e2f29';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.strokeStyle = '#e5b869';
  ctx.lineWidth = 5;
  ctx.strokeRect(22, 22, 468, 148);

  // Corner lotus gold dots
  const corners = [
    [36, 36],
    [476, 36],
    [36, 156],
    [476, 156],
  ];
  ctx.fillStyle = '#e5b869';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Gold calligraphy title: 閨 房 殿 (규방전)
  ctx.fillStyle = '#f2cc6c';
  ctx.font = 'bold 76px "Noto Serif KR", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('閨 房 殿', 256, 86);

  ctx.fillStyle = '#edd8ab';
  ctx.font = 'bold 22px "Noto Serif KR", sans-serif';
  ctx.fillText('공주마마 규방 궁궐', 256, 144);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createJogakboClothTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#f3ead7';
  ctx.fillRect(0, 0, 512, 512);

  // Authentic asymmetric Korean Jogakbo patchwork grid in natural dye hues
  const patches: Array<[number, number, number, number, string]> = [
    // Outer frame & strips
    [0, 0, 180, 140, '#285284'],      // 쪽빛
    [180, 0, 190, 100, '#f3ead7'],    // 소색 명주
    [370, 0, 142, 160, '#cf5367'],    // 홍화빛
    [0, 140, 110, 220, '#e2a93b'],    // 치자빛
    [110, 140, 70, 110, '#678c62'],   // 쑥빛
    [180, 100, 190, 70, '#cf5367'],   // 홍화빛
    // Center heart patches
    [180, 170, 130, 140, '#e2a93b'],  // 치자빛
    [310, 160, 100, 150, '#285284'],  // 쪽빛
    [410, 160, 102, 200, '#678c62'],  // 쑥빛
    [110, 250, 70, 110, '#f3ead7'],   // 소색 명주
    // Lower patchwork rows
    [0, 360, 160, 152, '#678c62'],    // 쑥빛
    [160, 310, 150, 100, '#cf5367'],  // 홍화빛
    [310, 310, 100, 90, '#f3ead7'],   // 소색 명주
    [160, 410, 190, 102, '#285284'],  // 쪽빛
    [350, 400, 162, 112, '#e2a93b'],  // 치자빛
    [410, 360, 102, 40, '#cf5367'],   // 홍화빛
  ];

  patches.forEach(([x, y, w, h, color]) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);

    // Delicate silk weave cross-grain inside each patch
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.14)';
    ctx.lineWidth = 1;
    for (let ly = y + 6; ly < y + h; ly += 8) {
      ctx.beginPath();
      ctx.moveTo(x + 2, ly);
      ctx.lineTo(x + w - 2, ly);
      ctx.stroke();
    }

    // Traditional Ssam-sol seam & Gamchimjil whip-stitch border
    ctx.strokeStyle = 'rgba(252, 245, 228, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.setLineDash([]);
  });

  // Outer fine border
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 506);

  return finalizeColorTexture(canvas, maxAnisotropy);
}



