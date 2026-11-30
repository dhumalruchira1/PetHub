import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  IndianRupee,
  PawPrint,
  Stethoscope,
} from 'lucide-react';
import api, { formatDate, getErrorMessage } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { PET_SPECIES } from '../lib/content.js';

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

export default function BookAppointment() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(today());
  const [slotData, setSlotData] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [time, setTime] = useState('');
  const [form, setForm] = useState({
    petName: '',
    petType: 'dog',
    ownerName: user?.name || '',
    ownerEmail: user?.email || '',
    ownerPhone: user?.phone || '',
    reason: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    api
      .get('/doctors')
      .then(({ data }) => {
        setDoctors(data);
        if (data.length) setSelectedDoctor(data[0]);
      })
      .catch(() => toast.error('Could not load veterinarians.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedDoctor || !date) return;
    let active = true;
    setSlotsLoading(true);
    setTime('');
    api
      .get(`/doctors/${selectedDoctor._id}/slots`, { params: { date } })
      .then(({ data }) => active && setSlotData(data))
      .catch(() => active && setSlotData(null))
      .finally(() => active && setSlotsLoading(false));
    return () => {
      active = false;
    };
  }, [selectedDoctor, date]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const fee = selectedDoctor?.fee || 0;

  const availableSlots = useMemo(
    () => (slotData?.worksToday ? slotData.slots.filter((slot) => slot.available) : []),
    [slotData]
  );

  const submit = async (event) => {
    event.preventDefault();
    if (!selectedDoctor) return toast.error('Please choose a veterinarian.');
    if (!time) return toast.error('Please select an available time slot.');

    setSubmitting(true);
    try {
      const { data } = await api.post('/appointments', {
        ...form,
        doctor: selectedDoctor._id,
        date,
        time,
      });
      setBooking(data);
      toast.success('Appointment booked successfully!');
      setSlotData(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader full label="Loading veterinarians..." />;

  if (booking) {
    return (
      <>
        <PageHeader title="Appointment Confirmed" breadcrumb={[{ label: 'Book Appointment' }]} />
        <section className="section pt-10">
          <div className="container-page">
            <div className="card mx-auto max-w-2xl p-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
              <h2 className="mt-3 font-display text-2xl font-bold">You&apos;re booked!</h2>
              <p className="mt-2 text-sm text-ink/60">
                A confirmation is saved in your dashboard. Please arrive 10 minutes early with your
                pet&apos;s vaccination record if you have one.
              </p>
              <div className="mt-6 grid gap-3 rounded-2xl bg-cream p-5 text-left text-sm sm:grid-cols-2">
                <p>
                  <span className="text-ink/45">Veterinarian</span>
                  <span className="mt-0.5 block font-semibold">Dr. {booking.doctor?.name}</span>
                </p>
                <p>
                  <span className="text-ink/45">Specialization</span>
                  <span className="mt-0.5 block font-semibold">{booking.doctor?.specialization}</span>
                </p>
                <p>
                  <span className="text-ink/45">Date</span>
                  <span className="mt-0.5 block font-semibold">{formatDate(booking.date)}</span>
                </p>
                <p>
                  <span className="text-ink/45">Time</span>
                  <span className="mt-0.5 block font-semibold">{booking.time}</span>
                </p>
                <p>
                  <span className="text-ink/45">Pet</span>
                  <span className="mt-0.5 block font-semibold">{booking.petName}</span>
                </p>
                <p>
                  <span className="text-ink/45">Consultation fee</span>
                  <span className="mt-0.5 block font-semibold">₹{booking.fee}</span>
                </p>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/dashboard/appointments" className="btn-primary">
                  View booking history
                </Link>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setBooking(null);
                    setForm((current) => ({ ...current, petName: '', reason: '' }));
                    setTime('');
                  }}
                >
                  Book another visit
                </button>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Book a Veterinary Appointment"
        subtitle="Choose a veterinarian, an available date and a time slot. Your appointment is saved to your dashboard where you can review or cancel it."
        breadcrumb={[{ label: 'Book Appointment' }]}
      />

      <section className="section pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold">1. Choose a veterinarian</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {doctors.map((doctor) => {
                  const active = selectedDoctor?._id === doctor._id;
                  return (
                    <button
                      key={doctor._id}
                      type="button"
                      onClick={() => setSelectedDoctor(doctor)}
                      className={`card flex gap-3 p-4 text-left transition ${
                        active ? 'border-orange ring-2 ring-orange/20' : 'hover:border-orange/40'
                      }`}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-soft font-display text-base font-bold text-orange-deep">
                        {doctor.name.split(' ').map((part) => part[0]).join('')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold">Dr. {doctor.name}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-orange-deep">{doctor.specialization}</p>
                        <p className="mt-1 text-[11px] text-ink/50">
                          {doctor.experience} yrs · ₹{doctor.fee}
                        </p>
                        <p className="mt-1 text-[11px] text-ink/40">{doctor.availableDays.join(', ')}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedDoctor && (
              <div className="card flex flex-col gap-4 p-5 sm:flex-row">
                <img
                  src="/images/vet.jpg"
                  alt="PetHub clinic"
                  className="h-32 w-full rounded-2xl object-cover sm:w-40"
                />
                <div>
                  <h3 className="font-display text-base font-semibold">Dr. {selectedDoctor.name}</h3>
                  <p className="text-xs font-medium text-orange-deep">{selectedDoctor.specialization}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{selectedDoctor.bio}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-ink/50">
                    <span className="flex items-center gap-1">
                      <Award size={12} className="text-orange" /> {selectedDoctor.qualification}
                    </span>
                    <span className="flex items-center gap-1">
                      <IndianRupee size={12} className="text-orange" /> Consultation ₹{selectedDoctor.fee}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h2 className="font-display text-xl font-semibold">2. Pick a date and slot</h2>
              <div className="card mt-4 p-5">
                <label className="label" htmlFor="date">
                  Appointment date
                </label>
                <input
                  id="date"
                  type="date"
                  min={today()}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="input sm:max-w-xs"
                />

                <div className="mt-5">
                  <p className="label">Available time slots</p>
                  {slotsLoading ? (
                    <p className="text-sm text-ink/45">Checking availability...</p>
                  ) : !slotData?.worksToday ? (
                    <p className="rounded-xl bg-orange-soft px-3 py-2 text-sm text-orange-deep">
                      Dr. {selectedDoctor?.name} does not consult on{' '}
                      {slotData?.dayName || 'this day'}. Please choose one of {selectedDoctor?.availableDays.join(', ')}.
                    </p>
                  ) : availableSlots.length === 0 ? (
                    <p className="rounded-xl bg-orange-soft px-3 py-2 text-sm text-orange-deep">
                      All slots are booked for this date. Please try another day.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {slotData.slots.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setTime(slot.time)}
                          className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                            time === slot.time
                              ? 'border-orange bg-orange text-white'
                              : slot.available
                              ? 'border-orange/25 text-ink/70 hover:border-orange hover:text-orange-deep'
                              : 'cursor-not-allowed border-gray-200 text-gray-300 line-through'
                          }`}
                        >
                          <Clock size={12} /> {slot.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="card h-fit space-y-4 p-6">
            <div className="flex items-center gap-2">
              <CalendarCheck size={18} className="text-orange" />
              <h2 className="font-display text-lg font-semibold">3. Your details</h2>
            </div>

            <div>
              <label className="label" htmlFor="petName">Pet name *</label>
              <input id="petName" required value={form.petName} onChange={update('petName')} className="input" placeholder="Bruno" />
            </div>

            <div>
              <label className="label" htmlFor="petType">Pet type *</label>
              <select id="petType" value={form.petType} onChange={update('petType')} className="input">
                {PET_SPECIES.map((species) => (
                  <option key={species.value} value={species.value}>
                    {species.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="ownerName">Owner name *</label>
              <input id="ownerName" required value={form.ownerName} onChange={update('ownerName')} className="input" />
            </div>

            <div>
              <label className="label" htmlFor="ownerEmail">Email *</label>
              <input id="ownerEmail" type="email" required value={form.ownerEmail} onChange={update('ownerEmail')} className="input" />
            </div>

            <div>
              <label className="label" htmlFor="ownerPhone">Phone *</label>
              <input
                id="ownerPhone"
                required
                pattern="[0-9+ ]{8,15}"
                value={form.ownerPhone}
                onChange={update('ownerPhone')}
                className="input"
                placeholder="9876543210"
              />
            </div>

            <div>
              <label className="label" htmlFor="reason">Reason for visit</label>
              <textarea
                id="reason"
                rows={3}
                value={form.reason}
                onChange={update('reason')}
                className="input resize-none"
                placeholder="Routine checkup, vaccination, skin issue..."
              />
            </div>

            <div className="rounded-2xl bg-cream p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink/50">Selected slot</span>
                <span className="font-semibold">{time || 'Not selected'}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-ink/50">Date</span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <CalendarDays size={13} className="text-orange" /> {formatDate(date)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between border-t border-orange/10 pt-2 font-display">
                <span className="text-ink/60">Consultation fee</span>
                <span className="font-bold text-orange-deep">₹{fee}</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink/40">
              <PawPrint size={12} /> You can cancel from your dashboard.
            </p>
            <div className="flex items-center gap-2 border-t border-orange/10 pt-3 text-[11px] text-ink/45">
              <Stethoscope size={13} className="text-orange" />
              For emergencies, call us directly on +91 98765 43210.
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
