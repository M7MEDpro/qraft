export type StudioMode = 'studio' | 'linktree';

export interface BatchLinkItem {
  id: string;
  url: string;
  label: string;
}

export type QrContentType =
  | 'url'
  | 'linktree'
  | 'wifi'
  | 'vcard'
  | 'whatsapp'
  | 'event'
  | 'text'
  | 'email'
  | 'phone'
  | 'sms'
  | 'location'
  | 'social';

export type SocialPlatform =
  | 'instagram'
  | 'x'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'github'
  | 'telegram'
  | 'facebook'
  | 'instapay'
  | 'paypal';

export interface UrlPayload {
  url: string;
}

export interface TextPayload {
  text: string;
}

export interface WifiPayload {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardPayload {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  street: string;
  city: string;
  country: string;
  note: string;
}

export interface WhatsappPayload {
  phone: string;
  message: string;
}

export interface EventPayload {
  title: string;
  location: string;
  start: string;
  end: string;
  allDay: boolean;
  description: string;
}

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

export interface PhonePayload {
  phone: string;
}

export interface SmsPayload {
  phone: string;
  message: string;
}

export interface LocationPayload {
  lat: string;
  lng: string;
  label: string;
  format: 'maps' | 'geo';
}

export interface SocialPayload {
  platform: SocialPlatform;
  handle: string;
  amount: string;
}

export interface ContentState {
  url: UrlPayload;
  text: TextPayload;
  wifi: WifiPayload;
  vcard: VCardPayload;
  whatsapp: WhatsappPayload;
  event: EventPayload;
  email: EmailPayload;
  phone: PhonePayload;
  sms: SmsPayload;
  location: LocationPayload;
  social: SocialPayload;
}

export type DotStyle =
  | 'square'
  | 'rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded'
  | 'diamond';

export type EyeOuterStyle =
  | 'square'
  | 'rounded'
  | 'extra-rounded'
  | 'circle'
  | 'leaf';

export type EyeInnerStyle = 'square' | 'rounded' | 'circle' | 'diamond';

export type ForegroundMode = 'solid' | 'linear' | 'radial';

export type LogoType = 'none' | 'upload' | 'icon' | 'text';

export type LogoShape = 'silhouette' | 'clear' | 'circle' | 'rounded' | 'none';

export interface LogoAlphaMask {
  size: number;
  bits: string;
  hasTransparency: boolean;
}

export type FrameStyle =
  | 'none'
  | 'bottom-bar'
  | 'top-bar'
  | 'outline'
  | 'pill'
  | 'card';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type ExportResolution = 512 | 1024 | 2048 | 4096;

export interface QrStyleConfig {
  // Colors
  fgColor: string;
  fgMode: ForegroundMode;
  fgGradientColor2: string;
  fgGradientAngle: number;
  bgColor: string;
  bgTransparent: boolean;
  customEyeColors: boolean;
  eyeOuterColor: string;
  eyeInnerColor: string;

  // Shape
  dotStyle: DotStyle;
  eyeOuterStyle: EyeOuterStyle;
  eyeInnerStyle: EyeInnerStyle;
  margin: number;

  // Logo
  logoType: LogoType;
  logoImage: string;
  logoAlphaMask?: LogoAlphaMask | null;
  logoIcon: string;
  logoText: string;
  logoSize: number; // 0.14 - 0.32
  logoPadding: number; // 0 - 12
  logoShape: LogoShape;
  logoColor: string;

  // Frame
  frameStyle: FrameStyle;
  frameLabel: string;
  frameColor: string;
  frameTextColor: string;

  // Technical
  ecc: ErrorCorrectionLevel;
  minVersion: number; // 0 = auto, 1-40
  maskPattern: number; // -1 = auto, 0-7
  exportSize: ExportResolution;
}

export type LinkTreeTheme = 'light' | 'dark' | 'stone' | 'contrast';

export type LinkTreeBgMode = 'solid' | 'gradient' | 'image';
export type LinkTreePattern = 'none' | 'dots' | 'grid';
export type LinkTreeButtonStyle = 'fill' | 'outline' | 'soft' | 'shadow' | 'glass';
export type LinkTreeButtonRadius = 'sharp' | 'rounded' | 'pill';
export type LinkTreeFont =
  | 'sans'
  | 'serif'
  | 'display'
  | 'mono'
  | 'cairo'
  | 'tajawal'
  | 'amiri';
export type LinkTreeDirection = 'auto' | 'ltr' | 'rtl';
export type LinkTreeAlign = 'center' | 'left';
export type LinkTreeLayout = 'list' | 'grid';
export type LinkTreeAvatarShape = 'circle' | 'rounded' | 'wide';
export type LinkTreeAvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type LinkTreeAvatarBg = 'transparent' | 'white' | 'dark' | 'accent';
export type LinkTreeButtonAnimation =
  | 'none'
  | 'lift'
  | 'pulse'
  | 'shimmer'
  | 'glow'
  | 'bounce'
  | 'wiggle';
export type LinkTreeButtonSpacing = 'compact' | 'normal' | 'relaxed';
export type LinkTreeCoverStyle = 'none' | 'accent' | 'gradient' | 'image';

export interface ImageTransform {
  zoom: number; // 25 - 500 (%)
  x: number; // -100 - 100 (%)
  y: number; // -100 - 100 (%)
  rotate: number; // -180 - 180 (deg)
  fit: 'cover' | 'contain';
  flipX?: boolean;
  flipY?: boolean;
}

export interface LinkTreeStyle {
  bgMode: LinkTreeBgMode;
  bgColor: string;
  bgColor2: string;
  bgAngle: number;
  bgImage: string;
  bgBlur: number;
  bgOverlay: number;
  bgTransform?: ImageTransform;
  pattern: LinkTreePattern;
  textColor: string;
  subtextColor: string;
  btnStyle: LinkTreeButtonStyle;
  btnRadius: LinkTreeButtonRadius;
  btnColor: string;
  btnTextColor: string;
  btnBorderColor: string;
  btnAnim?: LinkTreeButtonAnimation;
  btnEntrance?: boolean;
  btnSpacing?: LinkTreeButtonSpacing;
  font: LinkTreeFont;
  align: LinkTreeAlign;
  layout: LinkTreeLayout;
  avatarShape: LinkTreeAvatarShape;
  avatarSize?: LinkTreeAvatarSize;
  avatarBg?: LinkTreeAvatarBg;
  avatarPadding?: number;
  avatarTransform?: ImageTransform;
  coverStyle: LinkTreeCoverStyle;
  coverImage: string;
  coverTransform?: ImageTransform;
}

/** 'link' is a normal button. Items saved before kinds existed have none and are links. */
export type LinkTreeItemKind = 'link' | 'heading' | 'embed' | 'contact';

export interface LinkTreeContact {
  name: string;
  phone: string;
  email: string;
  org: string;
}

export interface LinkTreeSocial {
  id: string;
  icon: string;
  url: string;
}

export interface LinkTreeItem {
  id: string;
  kind?: LinkTreeItemKind;
  title: string;
  subtitle?: string;
  url: string;
  icon: string;
  customIcon?: string;
  highlight?: boolean;
  /** Kept in the editor, not shown to visitors. */
  hidden?: boolean;
  /** ISO timestamps. The item shows from startAt until endAt. */
  startAt?: string;
  endAt?: string;
  contact?: LinkTreeContact;
}

export interface LinkTreeData {
  name: string;
  bio: string;
  avatarMode: 'initials' | 'icon' | 'image';
  avatarValue: string;
  theme: LinkTreeTheme;
  accent: string;
  style: LinkTreeStyle;
  links: LinkTreeItem[];
  socials?: LinkTreeSocial[];
  /** Text direction. 'auto' follows the page's own text. */
  dir?: LinkTreeDirection;
}

export interface QrHistoryEntry {
  id: string;
  timestamp: number;
  type: QrContentType;
  label: string;
  payload: string;
  style: Omit<QrStyleConfig, 'logoImage'> & { logoImage?: string };
}
