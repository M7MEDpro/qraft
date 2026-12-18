import type { QrStyleConfig } from '../types/qr';

export const DEFAULT_QR_STYLE: QrStyleConfig = {
  fgColor: '#09090B',
  fgMode: 'solid',
  fgGradientColor2: '#2563EB',
  fgGradientAngle: 135,
  bgColor: '#FFFFFF',
  bgTransparent: false,
  customEyeColors: false,
  eyeOuterColor: '#09090B',
  eyeInnerColor: '#09090B',

  dotStyle: 'square',
  eyeOuterStyle: 'square',
  eyeInnerStyle: 'square',
  margin: 4,

  logoType: 'none',
  logoImage: '',
  logoAlphaMask: null,
  logoIcon: 'link',
  logoText: '',
  logoSize: 0.22,
  logoPadding: 6,
  logoShape: 'rounded',
  logoColor: '#09090B',

  frameStyle: 'none',
  frameLabel: 'SCAN ME',
  frameColor: '#09090B',
  frameTextColor: '#FFFFFF',

  ecc: 'M',
  minVersion: 0,
  maskPattern: -1,
  exportSize: 1024,
};

export interface QrPreset {
  id: string;
  name: string;
  swatch: string;
  transparent?: boolean;
  patch: Partial<QrStyleConfig>;
}

export const QR_PRESETS: QrPreset[] = [
  {
    id: 'classic',
    name: 'Classic',
    swatch: '#09090B',
    patch: {
      fgColor: '#09090B',
      fgMode: 'solid',
      bgColor: '#FFFFFF',
      bgTransparent: false,
      customEyeColors: false,
      dotStyle: 'square',
      eyeOuterStyle: 'square',
      eyeInnerStyle: 'square',
      frameStyle: 'none',
    },
  },
  {
    id: 'modern',
    name: 'Modern',
    swatch: '#18181B',
    patch: {
      fgColor: '#18181B',
      fgMode: 'solid',
      bgColor: '#FFFFFF',
      bgTransparent: false,
      customEyeColors: false,
      dotStyle: 'classy-rounded',
      eyeOuterStyle: 'extra-rounded',
      eyeInnerStyle: 'rounded',
    },
  },
  {
    id: 'transparent',
    name: 'Transparent',
    swatch: '#09090B',
    transparent: true,
    patch: {
      fgColor: '#09090B',
      fgMode: 'solid',
      bgTransparent: true,
      customEyeColors: false,
      dotStyle: 'rounded',
      eyeOuterStyle: 'rounded',
      eyeInnerStyle: 'rounded',
      frameStyle: 'none',
    },
  },
  {
    id: 'inverted',
    name: 'Inverted',
    swatch: '#18181B',
    patch: {
      fgColor: '#FAFAFA',
      fgMode: 'solid',
      bgColor: '#09090B',
      bgTransparent: false,
      customEyeColors: false,
      dotStyle: 'rounded',
      eyeOuterStyle: 'rounded',
      eyeInnerStyle: 'rounded',
      frameColor: '#FAFAFA',
      frameTextColor: '#09090B',
    },
  },
  {
    id: 'blueprint',
    name: 'Cobalt',
    swatch: '#1D4ED8',
    patch: {
      fgColor: '#1E3A8A',
      fgMode: 'linear',
      fgGradientColor2: '#2563EB',
      fgGradientAngle: 135,
      bgColor: '#FFFFFF',
      bgTransparent: false,
      customEyeColors: true,
      eyeOuterColor: '#1E3A8A',
      eyeInnerColor: '#2563EB',
      dotStyle: 'rounded',
      eyeOuterStyle: 'extra-rounded',
      eyeInnerStyle: 'circle',
      frameColor: '#1E3A8A',
      frameTextColor: '#FFFFFF',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    swatch: '#065F46',
    patch: {
      fgColor: '#064E3B',
      fgMode: 'solid',
      bgColor: '#FFFFFF',
      bgTransparent: false,
      customEyeColors: true,
      eyeOuterColor: '#064E3B',
      eyeInnerColor: '#059669',
      dotStyle: 'dots',
      eyeOuterStyle: 'leaf',
      eyeInnerStyle: 'circle',
      frameColor: '#064E3B',
      frameTextColor: '#FFFFFF',
    },
  },
];

export const COLOR_SWATCHES = [
  '#09090B',
  '#1E3A8A',
  '#2563EB',
  '#065F46',
  '#0D9488',
  '#B91C1C',
  '#C2410C',
  '#7C2D12',
  '#4C1D95',
  '#FFFFFF',
];
