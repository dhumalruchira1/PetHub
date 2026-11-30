import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Home,
  MapPin,
  PawPrint,
  ShieldCheck,
  Syringe,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  address: '',
  homeType: 'Apartment',
  hasOtherPets: false,
  experience: '',
  reason: '',
};

export default function AdoptionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/adoption/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setPet(data);
        setForm((current) => ({
          ...current,
          fullName: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          city: user?.city || '',
          address: user?.address || '',
        }));
      })
      .catch(() => active && setError('This adoption listing could not be found.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, user]);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/adoption/${id}` } });
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/adoption/${id}/apply`, form);
      setApplied(true);
      toast.success('Application submitted! Track its status in your dashboard.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader full label="Loading pet profile..." />;
  if (error) {
    return (
      <div className="container-page py-32 text-center">
        <p className="text-lg font-semibold">{error}</p>
        <Link to="/adoption" className="btn-primary mt-5">
          Back to adoption
        </Link>
      </div>
    );
  }

  return (
    <section className="bg-cream pb-16 pt-28">
      <div className="container-page">
        <Link
          to="/adoption"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-deep hover:text-orange"
        >
          <ArrowLeft size={14} /> All adoption pets
        </Link>

        <div className="mt-5 grid gap-7 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <img
              src={pet.image || '/images/hero.jpg'}
              alt={pet.name}
              className="h-80 w-full rounded-[2rem] object-cover shadow-card sm:h-[420px]"
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h2 className="font-display text-base font-semibold">About {pet.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{pet.description}</p>
              </div>
              <div className="card space-y-2.5 p-5 text-sm">
                <p className="flex justify-between">
                  <span className="text-ink/45">Breed</span>
                  <span className="font-semibold">{pet.breed || '—'}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-ink/45">Age</span>
                  <span className="font-semibold">{pet.age}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-ink/45">Gender</span>
                  <span className="font-semibold">{pet.gender}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-ink/45">Adoption fee</span>
                  <span className="font-semibold text-orange-deep">
                    {pet.fee ? `₹${pet.fee}` : 'Free to a good home'}
                  </span>
                </p>
                <p className="flex items-center gap-1.5 border-t border-orange/10 pt-2.5 text-xs text-ink/55">
                  <MapPin size={13} className="text-orange" /> {pet.location}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {pet.vaccinated && (
                    <span className="badge-green">
                      <Syringe size={12} /> Vaccinated
                    </span>
                  )}
                  {pet.neutered && (
                    <span className="badge-blue">
                      <ShieldCheck size={12} /> Neutered
                    </span>
                  )}
                </div>
              </div>
            </div>
            {pet.healthNotes && (
              <div className="card mt-4 flex gap-3 p-5">
                <Heart size={18} className="mt-0.5 shrink-0 text-orange" />
                <div>
                  <h3 className="text-sm font-semibold">Health notes</h3>
                  <p className="mt-1 text-sm text-ink/60">{pet.healthNotes}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="card p-6 sm:p-7">
              <span
                className={
                  pet.status === 'available'
                    ? 'badge-green'
                    : pet.status === 'pending'
                    ? 'badge-orange'
                    : 'badge-grey'
                }
              >
                {pet.status === 'available'
                  ? 'Available for adoption'
                  : pet.status === 'pending'
                  ? 'Application in progress'
                  : 'Already adopted'}
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold">Meet {pet.name}</h1>
              <p className="mt-2 text-sm text-ink/55">
                Fill this application to be considered. Our team reviews every application, arranges a
                meet-and-greet, and then completes a short home check.
              </p>

              {applied ? (
                <div className="mt-6 rounded-2xl bg-green-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
                  <h3 className="mt-2 font-display text-base font-semibold text-green-800">
                    Application submitted
                  </h3>
                  <p className="mt-1 text-sm text-green-700/80">
                    Thank you for choosing adoption. You can follow the status in your dashboard.
                  </p>
                  <Link to="/dashboard/applications" className="btn-primary btn-sm mt-4">
                    Track application
                  </Link>
                </div>
              ) : pet.status === 'adopted' ? (
                <div className="mt-6 rounded-2xl bg-cream p-5 text-center text-sm text-ink/60">
                  {pet.name} has already found a home. Have a look at the other pets waiting for a
                  family.
                  <Link to="/adoption" className="btn-outline btn-sm mt-4 w-full">
                    Browse other pets
                  </Link>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="fullName">
                        Full name *
                      </label>
                      <input
                        id="fullName"
                        required
                        value={form.fullName}
                        onChange={update('fullName')}
                        className="input"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="phone">
                        Phone *
                      </label>
                      <input
                        id="phone"
                        required
                        value={form.phone}
                        onChange={update('phone')}
                        className="input"
                        placeholder="10-digit number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label" htmlFor="email">
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={update('email')}
                      className="input"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="city">
                        City *
                      </label>
                      <input
                        id="city"
                        required
                        value={form.city}
                        onChange={update('city')}
                        className="input"
                        placeholder="Pune"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="homeType">
                        Home type
                      </label>
                      <select id="homeType" value={form.homeType} onChange={update('homeType')} className="input">
                        <option>Apartment</option>
                        <option>Independent house</option>
                        <option>Farm / Rural</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label" htmlFor="address">
                      Address *
                    </label>
                    <textarea
                      id="address"
                      required
                      rows={2}
                      value={form.address}
                      onChange={update('address')}
                      className="input resize-none"
                      placeholder="House, area, landmark"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm text-ink/65">
                    <input
                      type="checkbox"
                      checked={form.hasOtherPets}
                      onChange={update('hasOtherPets')}
                      className="h-4 w-4 rounded border-orange/30 text-orange focus:ring-orange"
                    />
                    I already have pets at home
                  </label>

                  <div>
                    <label className="label" htmlFor="experience">
                      Pet experience
                    </label>
                    <input
                      id="experience"
                      value={form.experience}
                      onChange={update('experience')}
                      className="input"
                      placeholder="e.g. 4 years with dogs and cats"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="reason">
                      Why would this be a good home? *
                    </label>
                    <textarea
                      id="reason"
                      required
                      rows={3}
                      value={form.reason}
                      onChange={update('reason')}
                      className="input resize-none"
                      placeholder="Tell us about your daily routine and where the pet will live."
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting...' : isAuthenticated ? 'Apply for Adoption' : 'Login to apply'}
                  </button>
                  {!isAuthenticated && (
                    <p className="text-center text-[11px] text-ink/45">
                      You need a PetHub account to submit an application.{' '}
                      <Link to="/login" className="font-semibold text-orange">
                        Log in
                      </Link>
                    </p>
                  )}
                </form>
              )}
            </div>

            <div className="card mt-4 flex gap-3 p-5">
              <Home size={18} className="mt-0.5 shrink-0 text-orange" />
              <p className="text-xs leading-relaxed text-ink/55">
                Adoption is a long-term commitment. Please make sure everyone at home agrees, and that
                your budget and routine can accommodate a new pet before applying.
              </p>
            </div>
            <div className="card mt-4 flex items-center gap-3 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                <PawPrint size={18} />
              </span>
              <p className="text-xs leading-relaxed text-ink/55">
                Questions about {pet.name}?{' '}
                <Link to="/contact" className="font-semibold text-orange">
                  Contact our adoption team
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
