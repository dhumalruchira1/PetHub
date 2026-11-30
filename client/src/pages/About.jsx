import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, CalendarCheck, HeartHandshake, PawPrint, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import api from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import { HEALTH_NOTICE, WHY_CHOOSE } from '../lib/content.js';

const VALUES = [
  { icon: HeartHandshake, title: 'Compassion first', text: 'Every decision starts with what is best for the animal in front of us.' },
  { icon: ShieldCheck, title: 'Safety and hygiene', text: 'Sanitised spaces, trained handling and clear vaccination requirements.' },
  { icon: Stethoscope, title: 'Evidence-based advice', text: 'Our guides follow standard veterinary guidance, reviewed by our vets.' },
  { icon: Award, title: 'Transparent pricing', text: 'Published starting prices and no surprise add-ons at the counter.' },
];

export default function About() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats').then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  return (
    <>
      <PageHeader
        title="About PetHub"
        subtitle="PetHub began with a simple idea: pet care should be easy to find, fairly priced and genuinely kind. Today we bring grooming, veterinary care, nutrition, adoption and shopping together in one platform."
        breadcrumb={[{ label: 'About Us' }]}
      />

      <section className="section pt-10">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <img
              src="/images/daycare.jpg"
              alt="Dogs playing at PetHub daycare"
              className="w-full rounded-[2rem] object-cover shadow-card"
            />
            <div className="absolute -bottom-5 right-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-soft text-orange-deep">
                <PawPrint size={18} />
              </span>
              <div>
                <p className="text-sm font-bold leading-none">{stats?.registeredPets ?? 0} pets</p>
                <p className="mt-1 text-[11px] text-ink/50">registered on PetHub</p>
              </div>
            </div>
          </div>

          <div>
            <span className="eyebrow">Our story</span>
            <h2 className="section-title mt-4">Built by pet people, for pet parents</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-ink/65">
              <p>
                PetHub started as a college project with a very practical question: why is it so hard to
                find trustworthy pet care in one place? Booking a groomer, finding an adoptable pet,
                remembering a vaccination date and buying the right food usually means five different
                websites and a lot of guesswork.
              </p>
              <p>
                We designed PetHub around the pet parent&apos;s day: book a service in a few taps, read
                clear care guidance, keep every health record together, buy what you need and give a
                rescue pet a home. Behind the scenes, our vets and groomers keep the advice practical and
                the standards high.
              </p>
              <p>
                This platform is a complete MERN application — React on the front end, Express and MongoDB
                on the back end — built as an MCA individual project and used as a working demonstration
                of a modern pet care platform.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Users, value: stats?.users ?? 0, label: 'Pet parents' },
                { icon: CalendarCheck, value: stats?.appointmentsCompleted ?? 0, label: 'Visits completed' },
                { icon: PawPrint, value: stats?.petsListed ?? 0, label: 'Pets for adoption' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="rounded-2xl bg-white p-4 text-center shadow-card">
                  <Icon className="mx-auto text-orange" size={18} />
                  <p className="mt-2 font-display text-xl font-bold">{value}</p>
                  <p className="text-[11px] text-ink/50">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-page">
          <div className="rounded-[2rem] bg-white p-7 shadow-card sm:p-10">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">What we stand for</span>
              <h2 className="section-title mt-4">Our values</h2>
            </div>
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl bg-cream/70 p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange text-white">
                    <Icon size={19} />
                  </span>
                  <h3 className="mt-3.5 font-display text-[15px] font-semibold">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink/55">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="card p-7">
              <h2 className="font-display text-xl font-semibold">Why pet parents choose us</h2>
              <ul className="mt-4 space-y-3">
                {WHY_CHOOSE.map((item) => (
                  <li key={item.title} className="flex gap-3 text-sm text-ink/65">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                    <span>
                      <span className="font-semibold text-ink">{item.title}.</span> {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card flex flex-col justify-between overflow-hidden p-0">
              <img src="/images/grooming.jpg" alt="Groomer caring for a dog" className="h-56 w-full object-cover" />
              <div className="p-7">
                <h2 className="font-display text-xl font-semibold">Visit our care centre</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  PetHub Care Centre, 21 Kothrud Road, Pune, Maharashtra 411038. Open Monday to Saturday,
                  9:00 AM to 8:00 PM.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/contact" className="btn-primary btn-sm">
                    Get directions <ArrowRight size={14} />
                  </Link>
                  <Link to="/book-appointment" className="btn-outline btn-sm">
                    Book a visit
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-[11px] text-ink/40">{HEALTH_NOTICE}</p>
        </div>
      </section>
    </>
  );
}
