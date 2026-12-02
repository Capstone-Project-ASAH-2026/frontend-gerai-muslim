import { PackageSearch } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageSearch,
  title = 'Data tidak ditemukan',
  description,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gm-border-strong bg-gm-linen/60 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gm-border bg-gm-paper text-gm-forest">
        <Icon className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-serif text-xl font-semibold text-gm-ink">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-gm-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
