import { lazy, Suspense } from 'react';
import { LinkTreePage } from './features/links/page/LinkTreePage';

// Visitors open a link page on a phone, so they should not download the editor.
const StudioApp = lazy(() => import('./features/StudioApp').then((m) => ({ default: m.StudioApp })));

export function App() {
  const { pathname, search } = window.location;
  const published = pathname.match(/^\/p\/([^/]+)\/?$/)?.[1];
  if (published) return <LinkTreePage deployedId={decodeURIComponent(published)} />;
  if (pathname === '/t') {
    return <LinkTreePage deployedId={new URLSearchParams(search).get('p') ?? undefined} />;
  }
  return (
    <Suspense fallback={null}>
      <StudioApp />
    </Suspense>
  );
}

export default App;
