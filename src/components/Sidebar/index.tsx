import type { Metadata } from '@/types/data';
import { ProfileCard } from './ProfileCard';
import { SignalPanel } from './SignalPanel';
import { TimelineCard } from './TimelineCard';

type Props = {
  metadata?: Metadata;
};

export function Sidebar({ metadata }: Props) {
  return (
    <aside className="thin-scrollbar flex min-h-0 min-w-0 shrink-0 flex-col gap-4 lg:h-full lg:overflow-y-auto">
      <ProfileCard metadata={metadata?.candidate} />
      <SignalPanel stats={metadata?.stats} />
      <TimelineCard stats={metadata?.stats} />
    </aside>
  );
}
