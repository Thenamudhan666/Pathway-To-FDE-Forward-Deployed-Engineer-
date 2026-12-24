import * as THREE from 'three';

export interface ArchTextureSet {
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  plazaMap: THREE.CanvasTexture;
  plazaBump: THREE.CanvasTexture;
  soilMap: THREE.CanvasTexture;
  soilBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  glassBump: THREE.CanvasTexture;
  solarMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Fast deterministic PRNG so textures look crisp & consistent across reloads
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createArchitecturalTextures(): ArchTextureSet {
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Board-Formed Architectural Concrete (albedo + bump)
  const [concC, concCtx] = makeCanvas(256);
  const [concBC, concBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(101);
    concCtx.fillStyle = '#c8cdd4';
    concCtx.fillRect(0, 0, 256, 256);
    concBCtx.fillStyle = '#808080';
    concBCtx.fillRect(0, 0, 256, 256);

    // Subtle tonal patches & mineral aggregate speckles
    for (let i = 0; i < 3800; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const r = 0.6 + rng() * 2.2;
      const v = Math.floor(178 + (rng() - 0.5) * 44);
      concCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.28)`;
      concCtx.fillRect(x, y, r, r);

      const bv = Math.floor(128 + (rng() - 0.5) * 60);
      concBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      concBCtx.fillRect(x, y, r, r);
    }

    // Architectural formwork panel seams & recessed tie-rod holes
    concCtx.strokeStyle = 'rgba(72, 80, 92, 0.34)';
    concCtx.lineWidth = 1.5;
    concBCtx.strokeStyle = '#383838';
    concBCtx.lineWidth = 2;

    for (const y of [0, 64, 128, 192]) {
      concCtx.beginPath();
      concCtx.moveTo(0, y);
      concCtx.lineTo(256, y);
      concCtx.stroke();
      concBCtx.beginPath();
      concBCtx.moveTo(0, y);
      concBCtx.lineTo(256, y);
      concBCtx.stroke();
    }
    for (const x of [0, 128]) {
      concCtx.beginPath();
      concCtx.moveTo(x, 0);
      concCtx.lineTo(x, 256);
      concCtx.stroke();
      concBCtx.beginPath();
      concBCtx.moveTo(x, 0);
      concBCtx.lineTo(x, 256);
      concBCtx.stroke();
    }
    // Formwork tie holes
    for (const y of [32, 96, 160, 224]) {
      for (const x of [32, 96, 160, 224]) {
        concCtx.fillStyle = 'rgba(65, 72, 82, 0.45)';
        concCtx.beginPath();
        concCtx.arc(x, y, 2.2, 0, Math.PI * 2);
        concCtx.fill();

        concBCtx.fillStyle = '#202020';
        concBCtx.beginPath();
        concBCtx.arc(x, y, 2.4, 0, Math.PI * 2);
        concBCtx.fill();
      }
    }
  }
  const concreteMap = track(finalizeTexture(concC, 2, 2, true));
  const concreteBump = track(finalizeTexture(concBC, 2, 2, false));

  // 2. Granite / Travertine Plaza Flagstone Pavers (albedo + bump)
  const [plazaC, plazaCtx] = makeCanvas(256);
  const [plazaBC, plazaBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(202);
    plazaCtx.fillStyle = '#8b9199';
    plazaCtx.fillRect(0, 0, 256, 256);
    plazaBCtx.fillStyle = '#282828';
    plazaBCtx.fillRect(0, 0, 256, 256);

    const rows = 4;
    const cols = 4;
    const cellH = 256 / rows;
    const cellW = 256 / cols;

    for (let r = 0; r < rows; r++) {
      const offsetX = r % 2 === 0 ? 0 : cellW * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * cellW + offsetX;
        const y = r * cellH;
        const shade = Math.floor(156 + (rng() - 0.5) * 28);
        const warm = Math.floor((rng() - 0.35) * 8);
        plazaCtx.fillStyle = `rgb(${shade + warm},${shade + warm - 1},${shade - 3})`;
        plazaCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

        const bShade = Math.floor(175 + (rng() - 0.5) * 35);
        plazaBCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
        plazaBCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
      }
    }
    // Fine stone grain across pavers
    for (let i = 0; i < 3000; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const v = Math.floor(110 + rng() * 90);
      plazaCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
      plazaCtx.fillRect(x, y, 1.5, 1.5);
    }
  }
  const plazaMap = track(finalizeTexture(plazaC, 8, 8, true));
  const plazaBump = track(finalizeTexture(plazaBC, 8, 8, false));

  // 3. Compacted Construction Soil & Crushed Gravel (albedo + bump)
  const [soilC, soilCtx] = makeCanvas(256);
  const [soilBC, soilBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(303);
    soilCtx.fillStyle = '#5a5047';
    soilCtx.fillRect(0, 0, 256, 256);
    soilBCtx.fillStyle = '#7a7a7a';
    soilBCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 6500; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const sz = 1 + rng() * 3.2;
      const pick = rng();
      if (pick < 0.35) {
        soilCtx.fillStyle = 'rgba(130, 118, 104, 0.45)';
        soilBCtx.fillStyle = 'rgba(205, 205, 205, 0.5)';
      } else if (pick < 0.7) {
        soilCtx.fillStyle = 'rgba(78, 69, 60, 0.5)';
        soilBCtx.fillStyle = 'rgba(95, 95, 95, 0.45)';
      } else {
        soilCtx.fillStyle = 'rgba(155, 146, 134, 0.38)';
        soilBCtx.fillStyle = 'rgba(230, 230, 230, 0.45)';
      }
      soilCtx.fillRect(x, y, sz, sz);
      soilBCtx.fillRect(x, y, sz, sz);
    }
    // Subtle heavy-machinery grading lines
    soilCtx.strokeStyle = 'rgba(46, 40, 34, 0.22)';
    soilCtx.lineWidth = 3;
    for (let y = 18; y < 256; y += 36) {
      soilCtx.beginPath();
      soilCtx.moveTo(0, y);
      soilCtx.lineTo(256, y + 6);
      soilCtx.stroke();
    }
  }
  const soilMap = track(finalizeTexture(soilC, 6, 6, true));
  const soilBump = track(finalizeTexture(soilBC, 6, 6, false));

  // 4. Architectural Dark Asphalt (albedo + bump)
  const [aspC, aspCtx] = makeCanvas(256);
  const [aspBC, aspBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(404);
    aspCtx.fillStyle = '#2d3138';
    aspCtx.fillRect(0, 0, 256, 256);
    aspBCtx.fillStyle = '#707070';
    aspBCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 8000; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const v = Math.floor(34 + rng() * 44);
      aspCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.55)`;
      aspCtx.fillRect(x, y, 1.6, 1.6);

      const bv = Math.floor(70 + rng() * 125);
      aspBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
      aspBCtx.fillRect(x, y, 1.8, 1.8);
    }
  }
  const asphaltMap = track(finalizeTexture(aspC, 10, 10, true));
  const asphaltBump = track(finalizeTexture(aspBC, 10, 10, false));

  // 5. Warm Architectural Cedar Wood Soffit Slats (albedo + bump)
  const [woodC, woodCtx] = makeCanvas(256);
  const [woodBC, woodBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(505);
    woodCtx.fillStyle = '#8d5b34';
    woodCtx.fillRect(0, 0, 256, 256);
    woodBCtx.fillStyle = '#b0b0b0';
    woodBCtx.fillRect(0, 0, 256, 256);

    const slats = 16;
    const h = 256 / slats;
    for (let i = 0; i < slats; i++) {
      const y = i * h;
      const tone = Math.floor((rng() - 0.5) * 26);
      woodCtx.fillStyle = `rgb(${152 + tone},${102 + Math.floor(tone * 0.7)},${62 + Math.floor(tone * 0.5)})`;
      woodCtx.fillRect(0, y + 1, 256, h - 2);

      // Grain streaks
      for (let g = 0; g < 18; g++) {
        woodCtx.fillStyle = `rgba(74, 42, 18, ${0.08 + rng() * 0.14})`;
        woodCtx.fillRect(0, y + 2 + rng() * (h - 4), 256, 1);
      }

      // Shadow gap between slats
      woodCtx.fillStyle = '#3b2412';
      woodCtx.fillRect(0, y, 256, 2);
      woodBCtx.fillStyle = '#181818';
      woodBCtx.fillRect(0, y, 256, 2.2);
    }
  }
  const woodMap = track(finalizeTexture(woodC, 3, 3, true));
  const woodBump = track(finalizeTexture(woodBC, 3, 3, false));

  // 6. Manicured Campus Lawn Grass (albedo + bump)
  const [grassC, grassCtx] = makeCanvas(256);
  const [grassBC, grassBCtx] = makeCanvas(256);
  {
    const rng = mulberry32(606);
    grassCtx.fillStyle = '#3c5a37';
    grassCtx.fillRect(0, 0, 256, 256);
    grassBCtx.fillStyle = '#808080';
    grassBCtx.fillRect(0, 0, 256, 256);

    // Subtle lawn mower stripes
    for (let x = 0; x < 256; x += 64) {
      grassCtx.fillStyle = 'rgba(255,255,255,0.035)';
      grassCtx.fillRect(x, 0, 32, 256);
    }
    for (let i = 0; i < 7500; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const g = Math.floor(76 + rng() * 48);
      const r = Math.floor(g * 0.62);
      const b = Math.floor(g * 0.52);
      grassCtx.fillStyle = `rgba(${r},${g},${b},0.45)`;
      grassCtx.fillRect(x, y, 1.5, 3);

      const bv = Math.floor(85 + rng() * 110);
      grassBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.4)`;
      grassBCtx.fillRect(x, y, 1.5, 3);
    }
  }
  const grassMap = track(finalizeTexture(grassC, 6, 6, true));
  const grassBump = track(finalizeTexture(grassBC, 6, 6, false));

  // 7. Brushed Anodized Metal Roughness Map
  const [metC, metCtx] = makeCanvas(256);
  {
    const rng = mulberry32(707);
    metCtx.fillStyle = '#626262';
    metCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = Math.floor(72 + rng() * 54);
      metCtx.fillStyle = `rgb(${v},${v},${v})`;
      metCtx.fillRect(0, y, 256, 1);
    }
  }
  const metalRoughness = track(finalizeTexture(metC, 2, 2, false));

  // 8. Architectural Curtain-Wall Glass Panel Seam Bump
  const [glC, glCtx] = makeCanvas(256);
  {
    glCtx.fillStyle = '#909090';
    glCtx.fillRect(0, 0, 256, 256);
    glCtx.strokeStyle = '#303030';
    glCtx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 64) {
      glCtx.beginPath();
      glCtx.moveTo(x, 0);
      glCtx.lineTo(x, 256);
      glCtx.stroke();
    }
    for (let y = 0; y <= 256; y += 128) {
      glCtx.beginPath();
      glCtx.moveTo(0, y);
      glCtx.lineTo(256, y);
      glCtx.stroke();
    }
  }
  const glassBump = track(finalizeTexture(glC, 2, 1, false));

  // 9. Rooftop Photovoltaic Solar Panel Grid
  const [solC, solCtx] = makeCanvas(256);
  {
    solCtx.fillStyle = '#14233b';
    solCtx.fillRect(0, 0, 256, 256);
    // Silicon cell grid
    solCtx.strokeStyle = 'rgba(148, 197, 255, 0.35)';
    solCtx.lineWidth = 1.5;
    for (let x = 0; x <= 256; x += 32) {
      solCtx.beginPath();
      solCtx.moveTo(x, 0);
      solCtx.lineTo(x, 256);
      solCtx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      solCtx.beginPath();
      solCtx.moveTo(0, y);
      solCtx.lineTo(256, y);
      solCtx.stroke();
    }
    // Silver busbars
    solCtx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    solCtx.lineWidth = 3;
    solCtx.strokeRect(2, 2, 252, 252);
  }
  const solarMap = track(finalizeTexture(solC, 2, 1, true));

  return {
    concreteMap,
    concreteBump,
    plazaMap,
    plazaBump,
    soilMap,
    soilBump,
    asphaltMap,
    asphaltBump,
    woodMap,
    woodBump,
    grassMap,
    grassBump,
    metalRoughness,
    glassBump,
    solarMap,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
