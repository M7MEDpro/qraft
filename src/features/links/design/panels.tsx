import type { LinkTreeData, LinkTreeStyle } from '../../../types/qr';
import { DEFAULT_LINK_TREE_STYLE, LINK_TREE_TEMPLATES, type LinkTreeTemplate } from '../../../lib/link-tree';
import { computeContrastRatio } from '../../../lib/qr-verify';
import { VECTOR_ICONS } from '../../../lib/icon-registry';
import { Choice, ColorField, Field, inputClass, Slider } from '../../../ui/controls';
import { ImagePicker } from '../../../ui/ImagePicker';
import { backgroundStyle, buttonStyle, FONT_STACKS, patternStyle, RADIUS_CLASS } from '../page/page-style';
import { ImageFraming } from './ImageFraming';

export interface PanelProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
}

const useStyle = ({ data, onChange }: PanelProps) =>
  [
    { ...DEFAULT_LINK_TREE_STYLE, ...data.style },
    (patch: Partial<LinkTreeStyle>) => onChange({ ...data, style: { ...data.style, ...patch } }),
  ] as const;

function ContrastWarning({ text, background, what }: { text: string; background: string; what: string }) {
  if (computeContrastRatio(text, background) >= 4.5) return null;
  return (
    <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-950 dark:bg-amber-950 dark:text-amber-200">
      {what} is hard to read on this color. Pick a darker or lighter one.
    </p>
  );
}

function TemplateThumb({ template }: { template: LinkTreeTemplate }) {
  const st = template.style;
  const data = { style: st, accent: template.accent } as LinkTreeData;
  const arabic = ['cairo', 'tajawal', 'amiri'].includes(st.font);
  return (
    <div style={backgroundStyle(st)} className="relative flex h-36 flex-col items-center overflow-hidden">
      <div style={patternStyle(st)} className="absolute inset-0" />
      {st.coverStyle !== 'none' && (
        <div
          className="absolute inset-x-0 top-0 h-7"
          style={{ background: st.coverStyle === 'gradient' ? `linear-gradient(135deg, ${template.accent}, ${st.bgColor2})` : template.accent }}
        />
      )}
      <div className="relative flex w-full flex-1 flex-col items-center px-3 pt-3.5">
        <div
          className={`h-7 w-7 border-2 ${st.avatarShape === 'circle' ? 'rounded-full' : 'rounded-lg'}`}
          style={{ backgroundColor: template.accent, borderColor: st.bgColor }}
        />
        <span dir={arabic ? 'rtl' : 'ltr'} style={{ color: st.textColor, fontFamily: FONT_STACKS[st.font].heading }} className="mt-1 text-xs font-bold">
          {arabic ? 'منى علي' : 'Mona Ali'}
        </span>
        <div className={`mt-2 w-full gap-1.5 ${st.layout === 'grid' ? 'grid grid-cols-2' : 'flex flex-col'}`}>
          {[0, 1].map((i) => (
            <div key={i} style={buttonStyle(data, false)} className={`${st.layout === 'grid' ? 'h-9' : 'h-4'} ${RADIUS_CLASS[st.btnRadius]}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TemplatesPanel({ data, onChange }: PanelProps) {
  // Photos belong to the owner, not the template, so they survive a switch.
  const apply = (tpl: LinkTreeTemplate) =>
    onChange({
      ...data,
      theme: tpl.theme,
      accent: tpl.accent,
      style: {
        ...tpl.style,
        avatarTransform: data.style.avatarTransform,
        avatarPadding: data.style.avatarPadding,
        avatarSize: data.style.avatarSize,
        ...(data.style.coverImage ? { coverImage: data.style.coverImage, coverStyle: data.style.coverStyle, coverTransform: data.style.coverTransform } : {}),
      },
    });
  const active = (tpl: LinkTreeTemplate) =>
    tpl.accent === data.accent && tpl.style.bgColor === data.style.bgColor && tpl.style.font === data.style.font;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {LINK_TREE_TEMPLATES.map((tpl) => (
        <button
          key={tpl.id}
          type="button"
          aria-pressed={active(tpl)}
          onClick={() => apply(tpl)}
          className={`overflow-hidden rounded-xl border-2 text-start transition-colors ${
            active(tpl)
              ? 'border-zinc-950 dark:border-zinc-100'
              : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600'
          }`}
        >
          <TemplateThumb template={tpl} />
          <span className="block px-3 py-2 text-[13px] font-medium">{tpl.name}</span>
        </button>
      ))}
    </div>
  );
}

export function BackgroundPanel(props: PanelProps) {
  const [st, patch] = useStyle(props);
  return (
    <div className="space-y-4">
      <Choice
        label="Background"
        value={st.bgMode}
        options={[
          { id: 'solid', label: 'Color' },
          { id: 'gradient', label: 'Gradient' },
          { id: 'image', label: 'Photo' },
        ]}
        onChange={(bgMode) => patch({ bgMode })}
      />
      {st.bgMode === 'image' ? (
        <>
          <ImagePicker kind="background" label="Upload a photo" value={st.bgImage} onChange={(bgImage) => patch({ bgImage })} />
          {st.bgImage.trim() && (
            <>
              <Slider label="Darken" value={st.bgOverlay} min={0} max={80} step={5} unit="%" onChange={(bgOverlay) => patch({ bgOverlay })} />
              <Slider label="Blur" value={st.bgBlur} min={0} max={20} unit="px" onChange={(bgBlur) => patch({ bgBlur })} />
              <ImageFraming value={st.bgTransform} onChange={(bgTransform) => patch({ bgTransform })} />
            </>
          )}
        </>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <ColorField label={st.bgMode === 'gradient' ? 'From' : 'Color'} value={st.bgColor} onChange={(bgColor) => patch({ bgColor })} />
          {st.bgMode === 'gradient' && (
            <ColorField label="To" value={st.bgColor2} onChange={(bgColor2) => patch({ bgColor2 })} />
          )}
        </div>
      )}
      {st.bgMode === 'gradient' && (
        <Slider label="Gradient angle" value={st.bgAngle} min={0} max={360} step={5} unit="°" onChange={(bgAngle) => patch({ bgAngle })} />
      )}
      <Choice
        label="Pattern"
        value={st.pattern}
        options={[
          { id: 'none', label: 'None' },
          { id: 'dots', label: 'Dots' },
          { id: 'grid', label: 'Grid' },
        ]}
        onChange={(pattern) => patch({ pattern })}
      />
    </div>
  );
}

export function ButtonsPanel(props: PanelProps) {
  const [st, patch] = useStyle(props);
  const { data, onChange } = props;
  return (
    <div className="space-y-4">
      <Choice
        label="Style"
        value={st.btnStyle}
        columns={3}
        options={[
          { id: 'fill', label: 'Filled' },
          { id: 'outline', label: 'Outline' },
          { id: 'soft', label: 'Soft' },
          { id: 'glass', label: 'Glass' },
          { id: 'shadow', label: 'Hard shadow' },
        ]}
        onChange={(btnStyle) => patch({ btnStyle })}
      />
      <Choice
        label="Corners"
        value={st.btnRadius}
        options={[
          { id: 'sharp', label: 'Square' },
          { id: 'rounded', label: 'Rounded' },
          { id: 'pill', label: 'Pill' },
        ]}
        onChange={(btnRadius) => patch({ btnRadius })}
      />
      <Choice
        label="Layout"
        value={st.layout}
        options={[
          { id: 'list', label: 'List' },
          { id: 'grid', label: 'Two columns' },
        ]}
        onChange={(layout) => patch({ layout })}
      />
      <div className="grid grid-cols-2 gap-3">
        {(st.btnStyle === 'fill' || st.btnStyle === 'shadow') && (
          <ColorField label="Button" value={st.btnColor} onChange={(btnColor) => patch({ btnColor })} />
        )}
        <ColorField label="Button text" value={st.btnTextColor} onChange={(btnTextColor) => patch({ btnTextColor })} />
        {(st.btnStyle === 'fill' || st.btnStyle === 'outline' || st.btnStyle === 'shadow') && (
          <ColorField label="Border" value={st.btnBorderColor} onChange={(btnBorderColor) => patch({ btnBorderColor })} />
        )}
        <ColorField label="Highlighted button" value={data.accent} onChange={(accent) => onChange({ ...data, accent })} />
      </div>
      {(st.btnStyle === 'fill' || st.btnStyle === 'shadow') && (
        <ContrastWarning what="Button text" text={st.btnTextColor} background={st.btnColor} />
      )}
      <Choice
        label="Spacing"
        value={st.btnSpacing ?? 'normal'}
        options={[
          { id: 'compact', label: 'Tight' },
          { id: 'normal', label: 'Normal' },
          { id: 'relaxed', label: 'Airy' },
        ]}
        onChange={(btnSpacing) => patch({ btnSpacing })}
      />
      <Choice
        label="Movement"
        value={st.btnAnim ?? 'lift'}
        columns={4}
        options={[
          { id: 'none', label: 'None' },
          { id: 'lift', label: 'Lift' },
          { id: 'pulse', label: 'Pulse' },
          { id: 'shimmer', label: 'Shimmer' },
          { id: 'glow', label: 'Glow' },
          { id: 'bounce', label: 'Bounce' },
          { id: 'wiggle', label: 'Wiggle' },
        ]}
        onChange={(btnAnim) => patch({ btnAnim })}
      />
      <Choice
        label="When the page opens"
        value={st.btnEntrance === false ? 'off' : 'on'}
        options={[
          { id: 'on', label: 'Buttons fade in' },
          { id: 'off', label: 'Show at once' },
        ]}
        onChange={(next) => patch({ btnEntrance: next === 'on' })}
      />
    </div>
  );
}

export function TextPanel(props: PanelProps) {
  const [st, patch] = useStyle(props);
  const { data, onChange } = props;
  return (
    <div className="space-y-4">
      <Choice
        label="Font"
        value={st.font}
        columns={2}
        options={[
          { id: 'sans', label: 'Clean' },
          { id: 'display', label: 'Modern' },
          { id: 'serif', label: 'Editorial' },
          { id: 'mono', label: 'Technical' },
          { id: 'cairo', label: 'Cairo القاهرة' },
          { id: 'tajawal', label: 'Tajawal تجوال' },
          { id: 'amiri', label: 'Amiri أميري' },
        ]}
        renderLabel={(o) => <span style={{ fontFamily: FONT_STACKS[o.id].heading }}>{o.label}</span>}
        onChange={(font) => patch({ font })}
      />
      <Choice
        label="Text direction"
        value={data.dir ?? 'auto'}
        options={[
          { id: 'auto', label: 'Automatic' },
          { id: 'ltr', label: 'Left to right' },
          { id: 'rtl', label: 'Right to left' },
        ]}
        onChange={(dir) => onChange({ ...data, dir })}
      />
      <Choice
        label="Name and about"
        value={st.align}
        options={[
          { id: 'center', label: 'Centered' },
          { id: 'left', label: 'At the start' },
        ]}
        onChange={(align) => patch({ align })}
      />
      <div className="grid grid-cols-2 gap-3">
        <ColorField label="Name" value={st.textColor} onChange={(textColor) => patch({ textColor })} />
        <ColorField label="About" value={st.subtextColor} onChange={(subtextColor) => patch({ subtextColor })} />
      </div>
      {st.bgMode !== 'image' && (
        <>
          <ContrastWarning what="The name" text={st.textColor} background={st.bgColor} />
          <ContrastWarning what="The about text" text={st.subtextColor} background={st.bgColor} />
        </>
      )}
    </div>
  );
}

export function HeaderPanel(props: PanelProps) {
  const [st, patch] = useStyle(props);
  const { data, onChange } = props;
  return (
    <div className="space-y-4">
      <Choice
        label="Picture"
        value={data.avatarMode}
        options={[
          { id: 'image', label: 'Photo or logo' },
          { id: 'initials', label: 'Initials' },
          { id: 'icon', label: 'Icon' },
        ]}
        onChange={(avatarMode) => onChange({ ...data, avatarMode, avatarValue: '' })}
      />
      {data.avatarMode === 'image' && (
        <>
          <ImagePicker kind="avatar" label="Upload a photo" value={data.avatarValue} onChange={(avatarValue) => onChange({ ...data, avatarValue })} />
          {data.avatarValue.trim() && (
            <>
              <ImageFraming value={st.avatarTransform} onChange={(avatarTransform) => patch({ avatarTransform })} />
              <Choice
                label="Behind the picture"
                value={st.avatarBg ?? 'transparent'}
                options={[
                  { id: 'transparent', label: 'Nothing' },
                  { id: 'white', label: 'White' },
                  { id: 'dark', label: 'Black' },
                  { id: 'accent', label: 'Accent' },
                ]}
                onChange={(avatarBg) => patch({ avatarBg })}
              />
              <Slider label="Space around it" value={st.avatarPadding ?? 0} min={0} max={16} unit="px" onChange={(avatarPadding) => patch({ avatarPadding })} />
            </>
          )}
        </>
      )}
      {data.avatarMode === 'initials' && (
        <Field label="Letters" hint="Leave empty to use the first letters of your name.">
          {(id) => (
            <input id={id} dir="auto" maxLength={2} value={data.avatarValue} onChange={(e) => onChange({ ...data, avatarValue: e.target.value })} className={inputClass} />
          )}
        </Field>
      )}
      {data.avatarMode === 'icon' && (
        <Field label="Icon">
          {(id) => (
            <select id={id} value={data.avatarValue || 'link'} onChange={(e) => onChange({ ...data, avatarValue: e.target.value })} className={inputClass}>
              {VECTOR_ICONS.map((icon) => (
                <option key={icon.id} value={icon.id}>
                  {icon.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      <Choice
        label="Picture size"
        value={st.avatarSize ?? 'md'}
        options={[
          { id: 'sm', label: 'Small' },
          { id: 'md', label: 'Medium' },
          { id: 'lg', label: 'Large' },
          { id: 'xl', label: 'Largest' },
        ]}
        onChange={(avatarSize) => patch({ avatarSize })}
      />
      <Choice
        label="Picture shape"
        value={st.avatarShape}
        options={[
          { id: 'circle', label: 'Circle' },
          { id: 'rounded', label: 'Rounded' },
          { id: 'wide', label: 'Wide logo' },
        ]}
        onChange={(avatarShape) => patch({ avatarShape })}
      />
      <Choice
        label="Banner on top"
        value={st.coverStyle}
        options={[
          { id: 'none', label: 'None' },
          { id: 'accent', label: 'Color' },
          { id: 'gradient', label: 'Gradient' },
          { id: 'image', label: 'Photo' },
        ]}
        onChange={(coverStyle) => patch({ coverStyle })}
      />
      {st.coverStyle === 'image' && (
        <>
          <ImagePicker kind="cover" label="Upload a banner" value={st.coverImage} onChange={(coverImage) => patch({ coverImage })} />
          {st.coverImage.trim() && (
            <ImageFraming value={st.coverTransform} onChange={(coverTransform) => patch({ coverTransform })} />
          )}
        </>
      )}
      <ColorField label="Accent color" value={data.accent} onChange={(accent) => onChange({ ...data, accent })} />
    </div>
  );
}
