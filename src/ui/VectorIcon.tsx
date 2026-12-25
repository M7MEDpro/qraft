import { getVectorIcon } from '../lib/icon-registry';

export function VectorIcon({ id, className = 'h-4 w-4' }: { id: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: getVectorIcon(id).svg }}
    />
  );
}
