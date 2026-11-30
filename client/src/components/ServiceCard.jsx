import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, Home, Scissors, Stethoscope, Utensils } from 'lucide-react';

const ICONS = { scissors: Scissors, stethoscope: Stethoscope, utensils: Utensils, home: Home };

export default function ServiceCard({ service, variant = 'compact' }) {
  const Icon = ICONS[service.icon] || Stethoscope;

  if (variant === 'wide') {
    return (
      <article className="card overflow-hidden">
        <div className="relative h-52 overflow-hidden">
          <img src={service.image} alt={service.title} loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-orange-deep shadow-sm">
            <Icon size={20} />
          </span>
          <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-orange-deep">
            {service.price}
          </span>
        </div>
        <div className="p-6">
          <h3 className="font-display text-xl font-semibold">{service.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">{service.description}</p>
          <ul className="mt-4 space-y-2">
            {service.includes.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-ink/65">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-orange" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/book-appointment" className="btn-primary btn-sm">
              <CalendarCheck size={14} /> Book Now
            </Link>
            <Link to="/contact" className="btn-outline btn-sm">
              Ask a question
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card card-hover flex items-center gap-4 p-4">
      <img
        src={service.image}
        alt={service.title}
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-2xl object-cover"
      />
      <div className="min-w-0">
        <h3 className="font-display text-[15px] font-semibold">{service.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink/55">{service.short}</p>
        <Link
          to="/services"
          className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-orange hover:gap-2"
        >
          Learn More <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}
