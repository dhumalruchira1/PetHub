import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarCheck, CalendarDays, Clock, Stethoscope, XCircle } from 'lucide-react';
import api, { formatDate, getErrorMessage } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState('');

  const load = () => {
    api
      .get('/appointments/mine')
      .then(({ data }) => setAppointments(data))
      .catch(() => toast.error('Could not load appointments'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancel = async (appointment) => {
    if (!window.confirm(`Cancel the appointment for ${appointment.petName} on ${formatDate(appointment.date)}?`)) return;
    setCancellingId(appointment._id);
    try {
      const { data } = await api.patch(`/appointments/${appointment._id}/cancel`);
      setAppointments((current) =>
        current.map((item) => (item._id === appointment._id ? { ...item, status: data.appointment.status } : item))
      );
      toast.success('Appointment cancelled');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setCancellingId('');
    }
  };

  const upcoming = appointments.filter(
    (a) => ['pending', 'confirmed'].includes(a.status) && a.date >= new Date().toISOString().slice(0, 10)
  );

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">My Appointments</h2>
          <p className="text-sm text-ink/55">Your booking history and upcoming veterinary visits.</p>
        </div>
        <Link to="/book-appointment" className="btn-primary btn-sm">
          <CalendarCheck size={14} /> Book new
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Total bookings', value: appointments.length },
          { label: 'Upcoming', value: upcoming.length },
          { label: 'Completed', value: appointments.filter((a) => a.status === 'completed').length },
        ].map((stat) => (
          <div key={stat.label} className="card p-4 text-center">
            <p className="font-display text-2xl font-bold text-orange-deep">{stat.value}</p>
            <p className="text-[11px] text-ink/50">{stat.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          description="Book a checkup for your pet and it will appear here."
          actionLabel="Book an appointment"
          actionTo="/book-appointment"
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div key={appointment._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-soft text-orange-deep">
                    <Stethoscope size={19} />
                  </span>
                  <div>
                    <p className="font-display text-sm font-semibold">
                      Dr. {appointment.doctor?.name || 'Veterinarian'}
                    </p>
                    <p className="text-xs text-ink/50">{appointment.doctor?.specialization}</p>
                    <p className="mt-1 text-xs text-ink/60">
                      {appointment.petName} · {appointment.petType} · ₹{appointment.fee}
                    </p>
                  </div>
                </div>
                <StatusBadge status={appointment.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-orange/10 pt-3 text-xs text-ink/55">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-orange" /> {formatDate(appointment.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={13} className="text-orange" /> {appointment.time}
                </span>
                {appointment.reason && <span className="text-ink/45">“{appointment.reason}”</span>}
              </div>

              {['pending', 'confirmed'].includes(appointment.status) && (
                <button
                  type="button"
                  onClick={() => cancel(appointment)}
                  disabled={cancellingId === appointment._id}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <XCircle size={14} /> {cancellingId === appointment._id ? 'Cancelling...' : 'Cancel appointment'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
