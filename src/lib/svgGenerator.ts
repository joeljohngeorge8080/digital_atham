export type PaletteKey = 'traditional' | 'golden' | 'rainbow' | 'floral' | 'sunset';
export type StyleKey = 'layered' | 'sparse' | 'dense';

export interface PookalamConfig {
  rings: number;
  palette: PaletteKey;
  style: StyleKey;
  size: number;
}

export const PALETTES: Record<PaletteKey, { name: string; colors: string[] }> = {
  traditional: {
    name: 'Traditional',
    colors: ['#FF6B00', '#FFD700', '#FFFFFF', '#FF1493', '#FFA500', '#FF69B4', '#FF4500'],
  },
  golden: {
    name: 'Golden',
    colors: ['#FFD700', '#FFA500', '#FF8C00', '#FFEC8B', '#FF6347', '#FFF8DC', '#F4A460'],
  },
  rainbow: {
    name: 'Rainbow',
    colors: ['#FF0000', '#FF7F00', '#FFD700', '#32CD32', '#1E90FF', '#8A2BE2', '#FF69B4'],
  },
  floral: {
    name: 'Floral',
    colors: ['#FF69B4', '#FF1493', '#FFB6C1', '#DDA0DD', '#FF6347', '#FFD700', '#FFFFFF'],
  },
  sunset: {
    name: 'Sunset',
    colors: ['#FF4500', '#FF6347', '#FF7F50', '#FFA500', '#FFD700', '#FF1493', '#FF69B4'],
  },
};

function lighten(hex: string, amount: number = 0.35): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.min(255, Math.floor(r + (255 - r) * amount))},${Math.min(255, Math.floor(g + (255 - g) * amount))},${Math.min(255, Math.floor(b + (255 - b) * amount))})`;
}

function darken(hex: string, amount: number = 0.3): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.max(0, Math.floor(r * (1 - amount)))},${Math.max(0, Math.floor(g * (1 - amount)))},${Math.max(0, Math.floor(b * (1 - amount)))})`;
}

export function generatePookalamSVG(config: PookalamConfig): string {
  const { size = 600, rings = 5, palette: pk = 'traditional', style = 'layered' } = config;
  const colors = PALETTES[pk].colors;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.43;

  // Build defs
  let defs = '<defs>';
  colors.forEach((color, i) => {
    defs += `<radialGradient id="pg${i}" cx="50%" cy="30%" r="75%">
      <stop offset="0%" stop-color="${lighten(color, 0.5)}"/>
      <stop offset="50%" stop-color="${color}"/>
      <stop offset="100%" stop-color="${darken(color, 0.35)}"/>
    </radialGradient>`;
  });
  defs += `<radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#1A6B30"/>
    <stop offset="100%" stop-color="#0C3A18"/>
  </radialGradient>`;
  defs += `<filter id="glow">
    <feGaussianBlur stdDeviation="2" result="blur"/>
    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
  defs += '</defs>';

  let elements = '';

  // Background
  elements += `<rect width="${size}" height="${size}" fill="#0a1a0e"/>`;
  elements += `<circle cx="${cx}" cy="${cy}" r="${size * 0.5}" fill="url(#bgGrad)"/>`;
  elements += `<circle cx="${cx}" cy="${cy}" r="${maxRadius + 20}" fill="#1A5C28"/>`;

  // Outer leaf border
  const outerLeafCount = Math.round(maxRadius * 0.55);
  for (let i = 0; i < outerLeafCount; i++) {
    const angle = (i / outerLeafCount) * 360;
    elements += `<ellipse cx="${cx}" cy="${cy - maxRadius - 8}" rx="4" ry="13" fill="#2E7D32" opacity="0.9" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
  }
  for (let i = 0; i < outerLeafCount; i++) {
    const angle = (i / outerLeafCount) * 360 + 180 / outerLeafCount;
    elements += `<ellipse cx="${cx}" cy="${cy - maxRadius + 2}" rx="2.5" ry="8" fill="#388E3C" opacity="0.8" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
  }

  // Flower rings (outermost first so inner renders on top)
  for (let r = rings - 1; r >= 0; r--) {
    const ringRadius = maxRadius * ((r + 1) / rings) * 0.87;
    const colorIndex = r % colors.length;
    const gradId = `pg${colorIndex}`;

    let petalCount: number;
    if (style === 'sparse') petalCount = 6 + r * 2;
    else if (style === 'dense') petalCount = 14 + r * 5;
    else petalCount = 8 + r * 4;

    const petalRx = ringRadius * 0.16;
    const petalRy = ringRadius * 0.30;

    // Main petals
    for (let p = 0; p < petalCount; p++) {
      const angle = (p / petalCount) * 360;
      elements += `<ellipse cx="${cx}" cy="${cy - ringRadius}" rx="${petalRx}" ry="${petalRy}" fill="url(#${gradId})" opacity="0.95" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
    }

    // Second layer of petals (offset by half step) for layered style
    if (style === 'layered') {
      const secColorIndex = (r + 1) % colors.length;
      const secGradId = `pg${secColorIndex}`;
      const halfStep = 180 / petalCount;
      const secPetalRx = petalRx * 0.65;
      const secPetalRy = petalRy * 0.65;
      for (let p = 0; p < petalCount; p++) {
        const angle = (p / petalCount) * 360 + halfStep;
        elements += `<ellipse cx="${cx}" cy="${cy - ringRadius}" rx="${secPetalRx}" ry="${secPetalRy}" fill="url(#${secGradId})" opacity="0.8" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
      }
    }

    // Ring center dot (green separator)
    elements += `<circle cx="${cx}" cy="${cy}" r="${ringRadius * 0.11}" fill="#1A5C28"/>`;
  }

  // Center flower
  const centerSize = maxRadius * 0.075;
  for (let p = 0; p < 10; p++) {
    const angle = (p / 10) * 360;
    elements += `<ellipse cx="${cx}" cy="${cy - centerSize * 1.7}" rx="${centerSize * 0.45}" ry="${centerSize * 1.0}" fill="url(#pg0)" filter="url(#glow)" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
  }
  for (let p = 0; p < 6; p++) {
    const angle = (p / 6) * 360 + 18;
    elements += `<ellipse cx="${cx}" cy="${cy - centerSize * 0.9}" rx="${centerSize * 0.3}" ry="${centerSize * 0.65}" fill="url(#pg1)" transform="rotate(${angle}, ${cx}, ${cy})"/>`;
  }
  elements += `<circle cx="${cx}" cy="${cy}" r="${centerSize * 0.75}" fill="${colors[0]}" filter="url(#glow)"/>`;
  elements += `<circle cx="${cx}" cy="${cy}" r="${centerSize * 0.4}" fill="${colors[2] || '#FFD700'}"/>`;
  elements += `<circle cx="${cx}" cy="${cy}" r="${centerSize * 0.18}" fill="#FF6B00"/>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  ${defs}
  ${elements}
</svg>`;
}
