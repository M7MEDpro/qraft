import { cardClass } from '../../../ui/controls';
import { BackgroundPanel, ButtonsPanel, HeaderPanel, TemplatesPanel, TextPanel, type PanelProps } from './panels';

export type DesignSection = 'templates' | 'header' | 'text' | 'buttons' | 'background';

const SECTIONS = [
  { id: 'templates', label: 'Templates', Panel: TemplatesPanel },
  { id: 'header', label: 'Picture', Panel: HeaderPanel },
  { id: 'text', label: 'Text', Panel: TextPanel },
  { id: 'buttons', label: 'Buttons', Panel: ButtonsPanel },
  { id: 'background', label: 'Background', Panel: BackgroundPanel },
] as const;

interface DesignTabProps extends PanelProps {
  section: DesignSection;
  onSection: (section: DesignSection) => void;
}

export function DesignTab({ section, onSection, data, onChange }: DesignTabProps) {
  const { Panel } = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0];
  return (
    <div className={cardClass}>
      <nav aria-label="Design" className="flex gap-1 overflow-x-auto border-b border-zinc-200 px-2 dark:border-zinc-800">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-current={section === s.id ? 'true' : undefined}
            onClick={() => onSection(s.id)}
            className={`h-12 shrink-0 border-b-2 px-3 text-sm font-medium transition-colors ${
              section === s.id
                ? 'border-zinc-950 text-zinc-950 dark:border-zinc-100 dark:text-zinc-50'
                : 'border-transparent text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <div className="p-4">
        <Panel data={data} onChange={onChange} />
      </div>
    </div>
  );
}
