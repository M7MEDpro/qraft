import type { LinkTreeData } from '../../types/qr';
import { LinkTreeView, type PageTarget } from './page/LinkTreeView';

export function PhonePreview({ data, onSelect }: { data: LinkTreeData; onSelect: (target: PageTarget) => void }) {
  return (
    <div className="mx-auto h-full w-full max-w-[340px] overflow-hidden rounded-[2.25rem] border-[7px] border-zinc-900 bg-zinc-900 dark:border-zinc-700">
      <div className="h-full overflow-y-auto rounded-[1.75rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <LinkTreeView data={data} compact onSelect={onSelect} />
      </div>
    </div>
  );
}
