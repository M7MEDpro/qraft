import QRCode from 'qrcode';
import type { QrStyleConfig } from '../types/qr';
import { getVectorIcon } from './icon-registry';
import { SITE_URL } from './link-tree';

export interface QrRenderResult {
  svg: string;
  width: number;
  height: number;
  version: number;
  moduleCount: number;
  byteLength: number;
  versionAutoUpgraded: boolean;
  effectiveEcc: QrStyleConfig['ecc'];
  error?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isFinderCell(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
): string {
  const rTL = Math.min(tl, w / 2, h / 2);
  const rTR = Math.min(tr, w / 2, h / 2);
  const rBR = Math.min(br, w / 2, h / 2);
  const rBL = Math.min(bl, w / 2, h / 2);
  return [
    `M${(x + rTL).toFixed(3)},${y.toFixed(3)}`,
    `H${(x + w - rTR).toFixed(3)}`,
    rTR > 0 ? `A${rTR.toFixed(3)},${rTR.toFixed(3)} 0 0 1 ${(x + w).toFixed(3)},${(y + rTR).toFixed(3)}` : '',
    `V${(y + h - rBR).toFixed(3)}`,
    rBR > 0 ? `A${rBR.toFixed(3)},${rBR.toFixed(3)} 0 0 1 ${(x + w - rBR).toFixed(3)},${(y + h).toFixed(3)}` : '',
    `H${(x + rBL).toFixed(3)}`,
    rBL > 0 ? `A${rBL.toFixed(3)},${rBL.toFixed(3)} 0 0 1 ${x.toFixed(3)},${(y + h - rBL).toFixed(3)}` : '',
    `V${(y + rTL).toFixed(3)}`,
    rTL > 0 ? `A${rTL.toFixed(3)},${rTL.toFixed(3)} 0 0 1 ${(x + rTL).toFixed(3)},${y.toFixed(3)}` : '',
    'Z',
  ]
    .filter(Boolean)
    .join('');
}

function renderFinderOuter(
  x: number,
  y: number,
  cell: number,
  style: QrStyleConfig['eyeOuterStyle'],
  fill: string,
): string {
  const outer = 7 * cell;
  const inner = 5 * cell;
  const inset = cell;

  if (style === 'circle') {
    const cx = x + outer / 2;
    const cy = y + outer / 2;
    const r = 3 * cell;
    return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="none" stroke="${fill}" stroke-width="${cell.toFixed(2)}" />`;
  }

  let rOut = 0;
  let rIn = 0;
  let outerRadii: [number, number, number, number];
  let innerRadii: [number, number, number, number];

  if (style === 'rounded') {
    rOut = cell * 1.4;
    rIn = cell * 0.7;
    outerRadii = [rOut, rOut, rOut, rOut];
    innerRadii = [rIn, rIn, rIn, rIn];
  } else if (style === 'extra-rounded') {
    rOut = cell * 2.4;
    rIn = cell * 1.5;
    outerRadii = [rOut, rOut, rOut, rOut];
    innerRadii = [rIn, rIn, rIn, rIn];
  } else if (style === 'leaf') {
    rOut = cell * 2.3;
    rIn = cell * 1.4;
    outerRadii = [rOut, 0, rOut, 0];
    innerRadii = [rIn, 0, rIn, 0];
  } else {
    outerRadii = [0, 0, 0, 0];
    innerRadii = [0, 0, 0, 0];
  }

  const outerPath = roundedRectPath(x, y, outer, outer, ...outerRadii);
  const innerPath = roundedRectPath(x + inset, y + inset, inner, inner, ...innerRadii);
  return `<path d="${outerPath} ${innerPath}" fill="${fill}" fill-rule="evenodd" />`;
}

function renderFinderInner(
  x: number,
  y: number,
  cell: number,
  style: QrStyleConfig['eyeInnerStyle'],
  fill: string,
): string {
  const ix = x + 2 * cell;
  const iy = y + 2 * cell;
  const size = 3 * cell;

  if (style === 'circle') {
    const cx = ix + size / 2;
    const cy = iy + size / 2;
    return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(size / 2).toFixed(2)}" fill="${fill}" />`;
  }

  if (style === 'diamond') {
    const cx = ix + size / 2;
    const cy = iy + size / 2;
    const r = size / 2;
    return `<polygon points="${cx.toFixed(2)},${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)},${cy.toFixed(2)}" fill="${fill}" />`;
  }

  const r = style === 'rounded' ? cell * 0.85 : 0;
  return `<rect x="${ix.toFixed(2)}" y="${iy.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" fill="${fill}" />`;
}

function renderDataModule(
  row: number,
  col: number,
  x: number,
  y: number,
  cell: number,
  style: QrStyleConfig['dotStyle'],
  isDark: (r: number, c: number) => boolean,
): string {
  switch (style) {
    case 'square':
      return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(cell + 0.08).toFixed(2)}" height="${(cell + 0.08).toFixed(2)}" />`;

    case 'rounded': {
      const pad = cell * 0.06;
      const s = cell - pad * 2;
      const r = s * 0.34;
      return `<rect x="${(x + pad).toFixed(2)}" y="${(y + pad).toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" rx="${r.toFixed(2)}" ry="${r.toFixed(2)}" />`;
    }

    case 'dots': {
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      const r = cell * 0.43;
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" />`;
    }

    case 'diamond': {
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      const r = cell * 0.48;
      return `<polygon points="${cx.toFixed(2)},${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)},${cy.toFixed(2)}" />`;
    }

    case 'classy':
    case 'classy-rounded': {
      const top = isDark(row - 1, col);
      const bottom = isDark(row + 1, col);
      const left = isDark(row, col - 1);
      const right = isDark(row, col + 1);
      const radius = style === 'classy-rounded' ? cell * 0.48 : cell * 0.35;
      const tl = !top && !left ? radius : 0;
      const tr = !top && !right ? radius : 0;
      const br = !bottom && !right ? radius : 0;
      const bl = !bottom && !left ? radius : 0;
      const d = roundedRectPath(x, y, cell + 0.06, cell + 0.06, tl, tr, br, bl);
      return `<path d="${d}" />`;
    }
  }
}

export function renderQrSvg(payload: string, style: QrStyleConfig): QrRenderResult {
  const safePayload = payload.trim() ? payload : SITE_URL;
  const byteLength = new TextEncoder().encode(safePayload).length;

  let qr: ReturnType<typeof QRCode.create> | null = null;
  let versionAutoUpgraded = false;
  let effectiveEcc: QrStyleConfig['ecc'] = style.ecc;

  const eccOrder: QrStyleConfig['ecc'][] = ['H', 'Q', 'M', 'L'];
  const startIdx = Math.max(0, eccOrder.indexOf(style.ecc));
  const eccCandidates = eccOrder.slice(startIdx);

  const maskOpt =
    style.maskPattern >= 0 && style.maskPattern <= 7
      ? (style.maskPattern as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7)
      : undefined;

  let lastErr: unknown = null;
  for (const eccTry of eccCandidates) {
    const opts = {
      errorCorrectionLevel: eccTry,
      ...(maskOpt !== undefined ? { maskPattern: maskOpt } : {}),
    };
    try {
      if (style.minVersion >= 1 && style.minVersion <= 40 && eccTry === style.ecc) {
        try {
          qr = QRCode.create(safePayload, { ...opts, version: style.minVersion });
        } catch {
          qr = QRCode.create(safePayload, opts);
          versionAutoUpgraded = true;
        }
      } else {
        qr = QRCode.create(safePayload, opts);
      }
      effectiveEcc = eccTry;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!qr) {
    const message = lastErr instanceof Error ? lastErr.message : 'Payload exceeds QR capacity';
    return {
      svg: '',
      width: 400,
      height: 400,
      version: 0,
      moduleCount: 0,
      byteLength,
      versionAutoUpgraded: false,
      effectiveEcc: style.ecc,
      error: message,
    };
  }

  const moduleCount = qr.modules.size;
  const margin = Math.max(0, Math.min(8, style.margin));
  const totalModules = moduleCount + margin * 2;
  const qrCanvasSize = 400;
  const cell = qrCanvasSize / totalModules;

  // Frame layout calculations
  let viewWidth = qrCanvasSize;
  let viewHeight = qrCanvasSize;
  let qrOffsetX = 0;
  let qrOffsetY = 0;

  const frameLabel = (style.frameLabel || 'SCAN ME').trim().slice(0, 32);
  const frameBg = style.frameColor || style.fgColor || '#09090B';
  const frameText = style.frameTextColor || '#FFFFFF';

  if (style.frameStyle === 'bottom-bar') {
    viewWidth = qrCanvasSize + 32;
    viewHeight = qrCanvasSize + 86;
    qrOffsetX = 16;
    qrOffsetY = 16;
  } else if (style.frameStyle === 'top-bar') {
    viewWidth = qrCanvasSize + 32;
    viewHeight = qrCanvasSize + 86;
    qrOffsetX = 16;
    qrOffsetY = 70;
  } else if (style.frameStyle === 'outline') {
    viewWidth = qrCanvasSize + 40;
    viewHeight = qrCanvasSize + 82;
    qrOffsetX = 20;
    qrOffsetY = 20;
  } else if (style.frameStyle === 'pill') {
    viewWidth = qrCanvasSize + 24;
    viewHeight = qrCanvasSize + 76;
    qrOffsetX = 12;
    qrOffsetY = 12;
  } else if (style.frameStyle === 'card') {
    viewWidth = qrCanvasSize + 48;
    viewHeight = qrCanvasSize + 104;
    qrOffsetX = 24;
    qrOffsetY = 24;
  }

  // Build SVG <defs> for foreground gradient + logo clipPath
  const defs: string[] = [];
  let fgFill = style.fgColor;

  if (style.fgMode === 'linear') {
    const rad = ((style.fgGradientAngle - 90) * Math.PI) / 180;
    const x1 = 50 - Math.cos(rad) * 50;
    const y1 = 50 - Math.sin(rad) * 50;
    const x2 = 50 + Math.cos(rad) * 50;
    const y2 = 50 + Math.sin(rad) * 50;
    defs.push(
      `<linearGradient id="qraft-fg" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">` +
        `<stop offset="0%" stop-color="${escapeXml(style.fgColor)}" />` +
        `<stop offset="100%" stop-color="${escapeXml(style.fgGradientColor2)}" />` +
        `</linearGradient>`,
    );
    fgFill = 'url(#qraft-fg)';
  } else if (style.fgMode === 'radial') {
    defs.push(
      `<radialGradient id="qraft-fg" cx="50%" cy="50%" r="65%">` +
        `<stop offset="0%" stop-color="${escapeXml(style.fgColor)}" />` +
        `<stop offset="100%" stop-color="${escapeXml(style.fgGradientColor2)}" />` +
        `</radialGradient>`,
    );
    fgFill = 'url(#qraft-fg)';
  }

  // Logo footprint
  const hasLogo =
    (style.logoType === 'upload' && Boolean(style.logoImage)) ||
    (style.logoType === 'icon' && Boolean(style.logoIcon)) ||
    (style.logoType === 'text' && Boolean(style.logoText.trim()));

  const qrOriginX = qrOffsetX + margin * cell;
  const qrOriginY = qrOffsetY + margin * cell;
  const qrInnerSize = moduleCount * cell;
  const centerX = qrOriginX + qrInnerSize / 2;
  const centerY = qrOriginY + qrInnerSize / 2;
  const logoBoxSize = hasLogo ? qrInnerSize * Math.max(0.14, Math.min(0.32, style.logoSize)) : 0;
  const logoClearHalf = hasLogo ? logoBoxSize / 2 + style.logoPadding : 0;
  const lx = centerX - logoBoxSize / 2;
  const ly = centerY - logoBoxSize / 2;
  const silhouetteMask =
    style.logoType === 'upload' &&
    style.logoShape === 'silhouette' &&
    style.logoAlphaMask?.hasTransparency &&
    style.logoAlphaMask.bits.length === style.logoAlphaMask.size * style.logoAlphaMask.size
      ? style.logoAlphaMask
      : null;

  const isInsideLogoClearZone = (row: number, col: number): boolean => {
    if (!hasLogo || style.logoShape === 'none') return false;

    if (silhouetteMask) {
      const pad = style.logoPadding * 0.85 + cell * 0.15;
      const mx0 = qrOriginX + col * cell - pad;
      const my0 = qrOriginY + row * cell - pad;
      const mx1 = qrOriginX + (col + 1) * cell + pad;
      const my1 = qrOriginY + (row + 1) * cell + pad;

      if (mx1 < lx || mx0 > lx + logoBoxSize || my1 < ly || my0 > ly + logoBoxSize) {
        return false;
      }

      const mSize = silhouetteMask.size;
      const ix0 = Math.max(0, Math.floor(((mx0 - lx) / logoBoxSize) * mSize));
      const iy0 = Math.max(0, Math.floor(((my0 - ly) / logoBoxSize) * mSize));
      const ix1 = Math.min(mSize - 1, Math.ceil(((mx1 - lx) / logoBoxSize) * mSize));
      const iy1 = Math.min(mSize - 1, Math.ceil(((my1 - ly) / logoBoxSize) * mSize));

      for (let py = iy0; py <= iy1; py++) {
        const rowOff = py * mSize;
        for (let px = ix0; px <= ix1; px++) {
          if (silhouetteMask.bits.charCodeAt(rowOff + px) === 49) {
            return true;
          }
        }
      }
      return false;
    }

    const cx = qrOriginX + (col + 0.5) * cell;
    const cy = qrOriginY + (row + 0.5) * cell;
    if (style.logoShape === 'circle') {
      const dist = Math.hypot(cx - centerX, cy - centerY);
      return dist <= logoClearHalf + cell * 0.35;
    }
    return (
      Math.abs(cx - centerX) <= logoClearHalf + cell * 0.25 &&
      Math.abs(cy - centerY) <= logoClearHalf + cell * 0.25
    );
  };

  const isDarkDataCell = (r: number, c: number): boolean => {
    if (r < 0 || c < 0 || r >= moduleCount || c >= moduleCount) return false;
    if (isFinderCell(r, c, moduleCount)) return false;
    if (isInsideLogoClearZone(r, c)) return false;
    return Boolean(qr.modules.get(r, c));
  };

  // Render data modules
  const dataElements: string[] = [];
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (isFinderCell(row, col, moduleCount)) continue;
      if (!qr.modules.get(row, col)) continue;
      if (isInsideLogoClearZone(row, col)) continue;

      const x = qrOriginX + col * cell;
      const y = qrOriginY + row * cell;
      dataElements.push(renderDataModule(row, col, x, y, cell, style.dotStyle, isDarkDataCell));
    }
  }

  // Render 3 finder patterns
  const eyeOuterFill = style.customEyeColors ? style.eyeOuterColor : fgFill;
  const eyeInnerFill = style.customEyeColors ? style.eyeInnerColor : fgFill;
  const finderCoords: [number, number][] = [
    [0, 0],
    [0, moduleCount - 7],
    [moduleCount - 7, 0],
  ];

  const finderElements: string[] = [];
  for (const [fRow, fCol] of finderCoords) {
    const fx = qrOriginX + fCol * cell;
    const fy = qrOriginY + fRow * cell;
    finderElements.push(renderFinderOuter(fx, fy, cell, style.eyeOuterStyle, eyeOuterFill));
    finderElements.push(renderFinderInner(fx, fy, cell, style.eyeInnerStyle, eyeInnerFill));
  }

  // Render frame background & chrome
  const frameBackLayer: string[] = [];
  const frameFrontLayer: string[] = [];

  if (style.frameStyle === 'none') {
    if (!style.bgTransparent) {
      frameBackLayer.push(
        `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" fill="${escapeXml(style.bgColor)}" />`,
      );
    }
  } else if (style.frameStyle === 'bottom-bar') {
    frameBackLayer.push(
      `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" rx="20" fill="${escapeXml(frameBg)}" />`,
    );
    if (!style.bgTransparent) {
      frameBackLayer.push(
        `<rect x="${qrOffsetX}" y="${qrOffsetY}" width="${qrCanvasSize}" height="${qrCanvasSize}" rx="12" fill="${escapeXml(style.bgColor)}" />`,
      );
    } else {
      frameBackLayer.push(
        `<rect x="${qrOffsetX}" y="${qrOffsetY}" width="${qrCanvasSize}" height="${qrCanvasSize}" rx="12" fill="#FFFFFF" />`,
      );
    }
    frameFrontLayer.push(
      `<text x="${viewWidth / 2}" y="${qrOffsetY + qrCanvasSize + 44}" text-anchor="middle" fill="${escapeXml(frameText)}" font-family="Inter, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="0.08em">${escapeXml(frameLabel)}</text>`,
    );
  } else if (style.frameStyle === 'top-bar') {
    frameBackLayer.push(
      `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" rx="20" fill="${escapeXml(frameBg)}" />`,
    );
    frameBackLayer.push(
      `<rect x="${qrOffsetX}" y="${qrOffsetY}" width="${qrCanvasSize}" height="${qrCanvasSize}" rx="12" fill="${escapeXml(style.bgTransparent ? '#FFFFFF' : style.bgColor)}" />`,
    );
    frameFrontLayer.push(
      `<text x="${viewWidth / 2}" y="44" text-anchor="middle" fill="${escapeXml(frameText)}" font-family="Inter, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="0.08em">${escapeXml(frameLabel)}</text>`,
    );
  } else if (style.frameStyle === 'outline') {
    if (!style.bgTransparent) {
      frameBackLayer.push(
        `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" rx="20" fill="${escapeXml(style.bgColor)}" />`,
      );
    }
    frameBackLayer.push(
      `<rect x="6" y="6" width="${viewWidth - 12}" height="${viewHeight - 12}" rx="16" fill="none" stroke="${escapeXml(frameBg)}" stroke-width="5" />`,
    );
    frameFrontLayer.push(
      `<text x="${viewWidth / 2}" y="${qrOffsetY + qrCanvasSize + 42}" text-anchor="middle" fill="${escapeXml(frameBg)}" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="700" letter-spacing="0.1em">${escapeXml(frameLabel)}</text>`,
    );
  } else if (style.frameStyle === 'pill') {
    if (!style.bgTransparent) {
      frameBackLayer.push(
        `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" rx="18" fill="${escapeXml(style.bgColor)}" />`,
      );
    }
    const pillW = Math.min(viewWidth - 40, Math.max(180, frameLabel.length * 15 + 64));
    const pillX = (viewWidth - pillW) / 2;
    const pillY = qrOffsetY + qrCanvasSize + 10;
    frameFrontLayer.push(
      `<rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="44" rx="22" fill="${escapeXml(frameBg)}" />`,
    );
    frameFrontLayer.push(
      `<text x="${viewWidth / 2}" y="${(pillY + 29).toFixed(1)}" text-anchor="middle" fill="${escapeXml(frameText)}" font-family="Inter, -apple-system, sans-serif" font-size="18" font-weight="700" letter-spacing="0.08em">${escapeXml(frameLabel)}</text>`,
    );
  } else if (style.frameStyle === 'card') {
    frameBackLayer.push(
      `<rect x="0" y="0" width="${viewWidth}" height="${viewHeight}" rx="22" fill="${escapeXml(style.bgTransparent ? '#FFFFFF' : style.bgColor)}" stroke="#E4E4E7" stroke-width="2" />`,
    );
    frameFrontLayer.push(
      `<line x1="24" y1="${qrOffsetY + qrCanvasSize + 18}" x2="${viewWidth - 24}" y2="${qrOffsetY + qrCanvasSize + 18}" stroke="#E4E4E7" stroke-width="1.5" />`,
    );
    frameFrontLayer.push(
      `<text x="${viewWidth / 2}" y="${qrOffsetY + qrCanvasSize + 56}" text-anchor="middle" fill="${escapeXml(frameBg)}" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="700" letter-spacing="0.08em">${escapeXml(frameLabel)}</text>`,
    );
  }

  // Render Center Logo
  const logoElements: string[] = [];
  if (hasLogo) {
    const badgeSize = logoBoxSize + style.logoPadding * 2;
    const badgeX = centerX - badgeSize / 2;
    const badgeY = centerY - badgeSize / 2;
    const badgeFill = style.bgTransparent ? '#FFFFFF' : style.bgColor;

    if (style.logoShape === 'circle') {
      logoElements.push(
        `<circle cx="${centerX.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${(badgeSize / 2).toFixed(2)}" fill="${escapeXml(badgeFill)}" />`,
      );
    } else if (style.logoShape === 'rounded') {
      logoElements.push(
        `<rect x="${badgeX.toFixed(2)}" y="${badgeY.toFixed(2)}" width="${badgeSize.toFixed(2)}" height="${badgeSize.toFixed(2)}" rx="${(badgeSize * 0.22).toFixed(2)}" fill="${escapeXml(badgeFill)}" />`,
      );
    }

    if (style.logoType === 'upload' && style.logoImage) {
      if (style.logoShape === 'silhouette') {
        // Float transparent PNG/SVG directly inside its carved QR silhouette with zero box clipping
        logoElements.push(
          `<image href="${escapeXml(style.logoImage)}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoBoxSize.toFixed(2)}" height="${logoBoxSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet" />`,
        );
      } else {
        const clipR = style.logoShape === 'circle' ? logoBoxSize / 2 : logoBoxSize * 0.16;
        if (style.logoShape === 'circle') {
          defs.push(
            `<clipPath id="qraft-logo-clip"><circle cx="${centerX.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${(logoBoxSize / 2).toFixed(2)}" /></clipPath>`,
          );
        } else {
          defs.push(
            `<clipPath id="qraft-logo-clip"><rect x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoBoxSize.toFixed(2)}" height="${logoBoxSize.toFixed(2)}" rx="${clipR.toFixed(2)}" /></clipPath>`,
          );
        }
        logoElements.push(
          `<image href="${escapeXml(style.logoImage)}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoBoxSize.toFixed(2)}" height="${logoBoxSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#qraft-logo-clip)" />`,
        );
      }
    } else if (style.logoType === 'icon') {
      const iconDef = getVectorIcon(style.logoIcon);
      const iconColor = style.logoColor || style.fgColor;
      const scale = (logoBoxSize * 0.78) / 24;
      const tx = centerX - 12 * scale;
      const ty = centerY - 12 * scale;
      logoElements.push(
        `<g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(4)})" fill="none" stroke="${escapeXml(iconColor)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconDef.svg}</g>`,
      );
    } else if (style.logoType === 'text') {
      const txt = style.logoText.trim().slice(0, 3).toUpperCase();
      const txtColor = style.logoColor || style.fgColor;
      const fontSize = txt.length === 1 ? logoBoxSize * 0.62 : txt.length === 2 ? logoBoxSize * 0.48 : logoBoxSize * 0.36;
      logoElements.push(
        `<text x="${centerX.toFixed(2)}" y="${(centerY + fontSize * 0.36).toFixed(2)}" text-anchor="middle" fill="${escapeXml(txtColor)}" font-family="Inter, -apple-system, sans-serif" font-size="${fontSize.toFixed(1)}" font-weight="800" letter-spacing="-0.02em">${escapeXml(txt)}</text>`,
      );
    }
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} ${viewHeight}" width="${viewWidth}" height="${viewHeight}" shape-rendering="geometricPrecision">`,
    defs.length ? `<defs>${defs.join('')}</defs>` : '',
    frameBackLayer.join(''),
    `<g fill="${fgFill}">${dataElements.join('')}</g>`,
    `<g>${finderElements.join('')}</g>`,
    logoElements.join(''),
    frameFrontLayer.join(''),
    '</svg>',
  ]
    .filter(Boolean)
    .join('');

  return {
    svg,
    width: viewWidth,
    height: viewHeight,
    version: qr.version,
    moduleCount,
    byteLength,
    versionAutoUpgraded,
    effectiveEcc,
  };
}
