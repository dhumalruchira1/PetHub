import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, Bell, CalendarCheck, HeartHandshake, Package, Pill, Syringe } from 'lucide-react';
import api, { formatDate } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { HEALTH_NOTICE } from '../../lib/content.js';

const ICONS = {
  appointment: CalendarCheck,
  vaccination: Syringe,
  medicine: Pill,
  adoption: HeartHandshake,
  order: Package,
  summary: Bell,
};

const TONES = {
  danger: 'bg-red-50 text-red-600',
  warn: 'bg-orange-soft text-orange-deep',
  success: 'bg-green-50 text-green-700',
  info: 'bg-sky-50 text-sky-700',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/notifications')
      .then(({ data }) => setNotifications(data))
      .catch(() => toast.error('Could not load notifications'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <h2 className="font-display text-lg font-semibold">Notifications & Reminders</h2>
        <p className="text-sm text-ink/55">
          Generated from your real appointments, vaccination due dates, medicine schedules and orders.
        </p>
        <p className="mt-2 text-[11px] text-ink/40">Last refreshed {formatDate(new Date(), false)}</p>
      </div>

      {loading ? (
        <Loader label="Loading reminders..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={26} />}
          title="Nothing needs your attention"
          description="Book an appointment or add a vaccination record and reminders will appear here."
          actionLabel="Add a pet"
          actionTo="/dashboard/pets"
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notification, index) => {
            const Icon = ICONS[notification.type] || Bell;
            return (
              <div key={`${notification.type}-${index}`} className="card flex gap-4 p-5">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    TONES[notification.tone] || TONES.info
                  }`}
                >
                  <Icon size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{notification.title}</p>
                  <p className="mt-0.5 text-sm text-ink/60">{notification.message}</p>
                  <Link to={notification.link} className="mt-1.5 inline-block text-xs font-semibold text-orange">
                    View details →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-2 rounded-2xl bg-orange-soft p-4 text-xs leading-relaxed text-orange-deep">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <p>{HEALTH_NOTICE} If your pet shows urgent symptoms, contact a veterinarian immediately.</p>
      </div>
    </div>
  );
}
