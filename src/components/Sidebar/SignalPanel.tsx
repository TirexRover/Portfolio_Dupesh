import type { Metadata } from '@/types/data';

type Props = {
  stats?: Metadata['stats'];
};

export function SignalPanel({ stats }: Props) {
  if (!stats) return null;

  return (
    <section className="glass-panel flex shrink-0 flex-col gap-3 p-4 text-slate-900 sm:gap-4 sm:p-5 dark:text-slate-100 lg:min-h-48 lg:flex-[1.15]">
      <div className="shrink-0">
        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 sm:text-xs dark:text-slate-400">Snapshot</p>
        <p className="text-2xl font-semibold text-primary-600 sm:text-3xl dark:text-primary-300">
          {stats.yearsExperience}+ yrs
        </p>
        <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-300">Building AI systems end-to-end</p>
      </div>
      <div aria-label="Snapshot skills" role="region" tabIndex={0} className="thin-scrollbar grid grid-cols-2 items-start gap-2 overflow-y-auto text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500 sm:gap-3 sm:text-sm lg:min-h-0 lg:flex-1 lg:content-start">
        {stats.topSkills.map((skill: string) => (
          <div
            key={skill}
            className="flex min-h-11 items-center justify-center rounded-xl border border-white/60 bg-white/70 px-2.5 py-1 text-center text-slate-800 shadow-sm sm:rounded-2xl sm:px-3 dark:border-slate-600/50 dark:bg-slate-700/60 dark:text-slate-100 backdrop-blur-sm"
          >
            <span className="line-clamp-2">{skill}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
