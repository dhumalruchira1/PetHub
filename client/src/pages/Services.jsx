import { Link } from 'react-router-dom';
import { CalendarCheck, ClipboardList, HeartPulse, Stethoscope, Syringe, Truck } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import { SERVICES, HEALTH_NOTICE } from '../lib/content.js';

const STEPS = [
  { icon: ClipboardList, title: 'Choose a service', text: 'Pick grooming, veterinary care, nutrition advice or daycare and boarding.' },
  { icon: CalendarCheck, title: 'Book a slot', text: 'Choose your pet, a veterinarian and a time that suits you.' },
  { icon: Stethoscope, title: 'Visit PetHub', text: 'Our team reviews your pet\'s history before the visit begins.' },
  { icon: HeartPulse, title: 'Follow-up care', text: 'Get a visit summary and reminders saved in your dashboard.' },
];

export default function Services() {
  return (
    <>
      <PageHeader
        title="Our Services"
        subtitle="Grooming, veterinary care, nutrition planning and daycare — professional care for every kind of pet, with transparent pricing and easy online booking."
        breadcrumb={[{ label: 'Services' }]}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/book-appointment" className="btn-primary">
            <CalendarCheck size={16} /> Book an appointment
          </Link>
          <Link to="/contact" className="btn-outline">
            Ask about a service
          </Link>
        </div>
      </PageHeader>

      <section className="section pt-10">
        <div className="container-page">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((service) => (
              <ServiceCard key={service.slug} service={service} variant="wide" />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-page">
          <div className="rounded-[2rem] bg-white p-7 shadow-card sm:p-10">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">How it works</span>
              <h2 className="section-title mt-4">Four simple steps</h2>
            </div>
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <div key={title} className="relative rounded-2xl bg-cream/70 p-5">
                  <span className="absolute right-4 top-4 font-display text-2xl font-bold text-orange/20">
                    0{index + 1}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange text-white">
                    <Icon size={19} />
                  </span>
                  <h3 className="mt-3.5 font-display text-[15px] font-semibold">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink/55">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Syringe, title: 'Vaccination reminders', text: 'Keep every due date in one place.' },
              { icon: Truck, title: 'Shop essentials', text: 'Food, toys and grooming products delivered.' },
              { icon: Stethoscope, title: 'Expert guidance', text: 'Ask the care team anytime you are unsure.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="card flex items-start gap-3 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                  <Icon size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-0.5 text-xs text-ink/55">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-[11px] text-ink/40">{HEALTH_NOTICE}</p>
        </div>
      </section>
    </>
  );
}
