import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  FileText,
  Mail,
  Package,
  PawPrint,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react';
import api, { formatDate } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/stats'), api.get('/appointments'), api.get('/adoption/manage/applications')])
      .then(([statsRes, appointmentRes, applicationRes]) => {
        setStats({ ...statsRes.data, applications: applicationRes.data.length });
        setAppointments(appointmentRes.data.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading admin overview..." />;

  const cards = [
    { label: 'Registered users', value: stats?.users ?? 0, icon: Users, to: '/admin/users' },
    { label: 'Adoption pets', value: stats?.petsListed ?? 0, icon: PawPrint, to: '/admin/adoption' },
    { label: 'Appointments', value: stats?.appointmentsTotal ?? 0, icon: CalendarCheck, to: '/admin/appointments' },
    { label: 'Adoption applications', value: stats?.applications ?? 0, icon: FileText, to: '/admin/applications' },
    { label: 'Products', value: stats?.products ?? 0, icon: ShoppingBag, to: '/admin/products' },
    { label: 'Orders', value: stats?.orders ?? 0, icon: Package, to: '/admin/orders' },
    { label: 'Published articles', value: stats?.blogs ?? 0, icon: FileText, to: '/admin/blogs' },
    { label: 'Unread messages', value: stats?.unreadMessages ?? 0, icon: Mail, to: '/admin/messages' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="card card-hover flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-soft text-orange-deep">
              <Icon size={19} />
            </span>
            <div>
              <p className="font-display text-xl font-bold leading-none">{value}</p>
              <p className="mt-1 text-[11px] text-ink/50">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">Website ratings</h2>
          <p className="text-sm text-ink/55">
            {stats?.reviews ?? 0} approved reviews · average {stats?.rating ?? 0} out of 5
          </p>
        </div>
        <div className="flex items-center gap-2 text-orange">
          <Star size={18} className="fill-orange" />
          <span className="font-display text-xl font-bold">{stats?.rating ?? 0}</span>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-orange/10 px-5 py-3">
          <h2 className="font-display text-base font-semibold">Latest appointments</h2>
          <Link to="/admin/appointments" className="text-xs font-semibold text-orange">
            Manage all →
          </Link>
        </div>
        {appointments.length === 0 ? (
          <p className="px-5 py-6 text-sm text-ink/50">No appointments booked yet.</p>
        ) : (
          <div className="table-wrap border-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pet</th>
                  <th>Owner</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td className="font-medium">{appointment.petName}</td>
                    <td>{appointment.ownerName}</td>
                    <td>{appointment.doctor?.name || '—'}</td>
                    <td>
                      {formatDate(appointment.date)} · {appointment.time}
                    </td>
                    <td>
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
