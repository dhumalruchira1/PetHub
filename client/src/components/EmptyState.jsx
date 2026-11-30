import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';

export default function EmptyState({ title, description, actionLabel, actionTo, onAction, icon }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-soft text-orange">
        {icon || <PawPrint size={28} />}
      </span>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-md text-sm text-ink/55">{description}</p>}
      {actionTo && (
        <Link to={actionTo} className="btn-primary btn-sm mt-2">
          {actionLabel}
        </Link>
      )}
      {onAction && !actionTo && (
        <button type="button" onClick={onAction} className="btn-primary btn-sm mt-2">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
