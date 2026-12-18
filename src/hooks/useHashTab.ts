import { useCallback, useEffect, useState } from 'react';
import type { TabId } from '../types';

const TABS: TabId[] = ['directory', 'runner', 'sharebag', 'prices'];
const read = (): TabId => {
  const h = window.location.hash.replace('#', '') as TabId;
  return TABS.includes(h) ? h : 'directory';
};

/** Active tab mirrored in the URL hash, so the back button and shared links work. */
export function useHashTab(): [TabId, (tab: TabId) => void] {
  const [tab, setTab] = useState<TabId>(read);
  useEffect(() => {
    const onHash = () => setTab(read());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = useCallback((next: TabId) => {
    if (next !== read()) window.location.hash = next;
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  return [tab, go];
}
