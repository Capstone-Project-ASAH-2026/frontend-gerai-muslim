import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  error: {
    box: 'border-gm-terracotta/30 bg-gm-terracotta-soft text-gm-terracotta',
    icon: AlertCircle,
    iconColor: 'text-gm-terracotta',
  },
  warning: {
    box: 'border-gm-ochre/30 bg-gm-ochre-soft text-gm-ink',
    icon: AlertTriangle,
    iconColor: 'text-gm-ochre',
  },
  success: {
    box: 'border-gm-forest/25 bg-gm-forest-soft text-gm-forest',
    icon: CheckCircle2,
    iconColor: 'text-gm-forest',
  },
  info: {
    box: 'border-gm-border bg-gm-linen text-gm-ink',
    icon: Info,
    iconColor: 'text-gm-forest',
  },
};

export default function AlertBanner({ type = 'info', title, message, action }) {
  const style = STYLES[type] || STYLES.info;
  const Icon = style.icon;

  return (
    <div className={`rounded-lg border p-4 ${style.box}`} role="alert">
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
        <div className="flex-1 text-sm">
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className={title ? 'mt-1 leading-relaxed opacity-90' : 'leading-relaxed'}>{message}</p>}
          {action && <div className="mt-3">{action}</div>}
        </div>
      </div>
    </div>
  );
}
