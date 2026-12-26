import { useState, type ReactNode } from 'react';
import { Check, Copy, ExternalLink, KeyRound } from 'lucide-react';
import { buildDeployedEditUrl } from '../../lib/supabase-trees';
import { cardClass, Field, iconButton, primaryButton, secondaryButton } from '../../ui/controls';
import { useCopy } from '../../ui/useCopy';
import { StatsCard } from './StatsCard';
import type { LinkPage } from './useLinkPage';

/** Suggests an address from the page name, when it has Latin letters. */
function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function PublishTab({ page, qr }: { page: LinkPage; qr: ReactNode }) {
  const { data, deployed, dirty, busy, error, saved } = page;
  const [slug, setSlug] = useState<string | null>(null);
  const [copied, copy] = useCopy();
  const address = slug ?? suggestSlug(data.name);
  const empty = !data.name.trim() && data.links.length === 0;

  return (
    <div className="space-y-4">
      <section aria-label="Publish" className={`${cardClass} space-y-4 p-4`}>
        {deployed ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <span className={`h-2 w-2 rounded-full ${dirty ? 'bg-amber-500' : 'bg-emerald-600'}`} />
                {dirty ? 'You have changes that are not live yet' : 'Your page is live'}
              </h2>
              {dirty && (
                <button type="button" disabled={busy} onClick={() => page.publish()} className={primaryButton}>
                  {busy ? 'Publishing...' : 'Publish changes'}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-300 px-3 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                <span className="truncate">{page.url.replace(/^https?:\/\//, '')}</span>
                <ExternalLink className="ms-auto h-4 w-4 shrink-0" />
              </a>
              <button type="button" onClick={() => copy(page.url, 'live')} className={secondaryButton}>
                {copied === 'live' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === 'live' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex items-start gap-3 rounded-lg bg-amber-100 p-3 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="text-[13px] leading-relaxed">
                <p>
                  There is no account, so your private edit link is the only way back in from another device. Anyone who has it can
                  change your page.
                </p>
                <button
                  type="button"
                  onClick={() => copy(buildDeployedEditUrl(deployed.id, deployed.editToken), 'edit')}
                  className="mt-1 h-9 font-semibold underline"
                >
                  {copied === 'edit' ? 'Copied. Keep it somewhere safe.' : 'Copy private edit link'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void page.publish(address);
            }}
          >
            <Field label="Page address" hint="This cannot be changed later. Leave it empty to get a random one.">
              {(id) => (
                <div
                  dir="ltr"
                  className="flex h-11 items-center rounded-lg border border-zinc-300 bg-white focus-within:border-zinc-950 focus-within:ring-1 focus-within:ring-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:focus-within:border-zinc-300 dark:focus-within:ring-zinc-300"
                >
                  <span className="shrink-0 ps-3 text-sm text-zinc-600 dark:text-zinc-400">{window.location.host}/p/</span>
                  <input
                    id={id}
                    value={address}
                    maxLength={48}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="your-name"
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    className="h-full min-w-0 flex-1 bg-transparent pe-3 text-sm font-medium focus:outline-none"
                  />
                </div>
              )}
            </Field>
            <button type="submit" disabled={busy || empty} className={`${primaryButton} w-full`}>
              {busy ? 'Publishing...' : 'Publish page'}
            </button>
            {empty && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Add a name or a link first.</p>
            )}
          </form>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
      </section>

      {!deployed && !empty && (
        <p className="px-1 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
          The code below already works, but it holds the whole page inside it. Publish first for a simpler code that scans
          faster and keeps working when you change your links.
        </p>
      )}
      {!empty && qr}

      {deployed && <StatsCard page={deployed} data={data} />}

      <section aria-label="Your pages" className={`${cardClass} p-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Your pages on this device</h2>
          <button type="button" onClick={page.startNew} disabled={empty} className={secondaryButton}>
            New page
          </button>
        </div>
        {saved.length > 0 && (
          <ul className="mt-3 space-y-1">
            {saved.map((dep) => {
              const active = dep.id === deployed?.id;
              return (
                <li key={dep.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={busy || active}
                    onClick={() => page.openPublished(dep.id, dep.editToken)}
                    className={`flex h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 text-start text-sm ${
                      active ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span dir="auto" className="truncate">
                      {dep.name}
                    </span>
                    <span className="ms-auto shrink-0 text-xs text-zinc-600 dark:text-zinc-400">
                      {active ? 'Open now' : `/p/${dep.id}`}
                    </span>
                  </button>
                  <a href={`/p/${encodeURIComponent(dep.id)}`} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${dep.name}`} className={iconButton}>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
