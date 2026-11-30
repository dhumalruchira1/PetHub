import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  HeartPulse,
  Info,
  Leaf,
  Scissors,
  Sparkles,
  Soup,
} from 'lucide-react';
import api from '../lib/api';
import Loader from '../components/Loader.jsx';
import { HEALTH_NOTICE, SERVICES } from '../lib/content.js';

const Section = ({ icon: Icon, title, subtitle, items }) => (
  <section className="card p-6 sm:p-7">
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-soft text-orange-deep">
        <Icon size={20} />
      </span>
      <div>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink/50">{subtitle}</p>}
      </div>
    </div>
    <div className="mt-5 space-y-4">
      {items.map((item) => (
        <div key={item.title} className="rounded-2xl bg-cream/70 p-4">
          <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.text}</p>
        </div>
      ))}
    </div>
  </section>
);

export default function PetTypeDetail() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/categories/${slug}`)
      .then(({ data }) => active && setCategory(data))
      .catch(() => active && setError('This pet category could not be found.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <Loader full label="Opening care guide..." />;

  if (error) {
    return (
      <div className="container-page py-32 text-center">
        <p className="text-lg font-semibold">{error}</p>
        <Link to="/pet-types" className="btn-primary mt-5">
          Back to pet types
        </Link>
      </div>
    );
  }

  const related = SERVICES.filter((service) => category.relatedServices?.includes(service.title));

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-soft to-cream pb-12 pt-28">
        <div className="container-page">
          <Link
            to="/pet-types"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-deep hover:text-orange"
          >
            <ArrowLeft size={14} /> All pet types
          </Link>

          <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <span className="badge-orange">Pet care guide</span>
              <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
                {category.name} {category.emoji}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/65">{category.introduction}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-2xl border border-orange/20 bg-white px-4 py-2 text-xs">
                  <span className="text-ink/45">Lifespan: </span>
                  <span className="font-semibold">{category.lifespan || 'Varies'}</span>
                </span>
                <span className="rounded-2xl border border-orange/20 bg-white px-4 py-2 text-xs">
                  <span className="text-ink/45">Size range: </span>
                  <span className="font-semibold">{category.sizeRange || 'Varies'}</span>
                </span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/book-appointment" className="btn-primary">
                  <CalendarCheck size={16} /> Book {category.name.toLowerCase()} care
                </Link>
                <Link to="/services" className="btn-outline">
                  Related services
                </Link>
              </div>
            </div>

            <img
              src={category.image}
              alt={category.name}
              className="h-72 w-full rounded-[2rem] object-cover shadow-card lg:h-80"
            />
          </div>
        </div>
      </section>

      <section className="section pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div className="card p-6 sm:p-7 lg:col-span-2">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-soft text-orange-deep">
                <Sparkles size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold">Popular breeds & varieties</h2>
                <p className="mt-1 text-sm text-ink/50">
                  A few common {category.name.toLowerCase()} you may meet at PetHub.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {category.breeds?.map((breed) => (
                <div key={breed.name} className="rounded-2xl border border-orange/10 bg-cream/60 p-4">
                  <h3 className="text-sm font-semibold">{breed.name}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{breed.description}</p>
                </div>
              ))}
            </div>
          </div>

          <Section
            icon={Soup}
            title="Food & nutrition"
            subtitle="What to feed, how much and what to avoid."
            items={category.food || []}
          />
          <Section
            icon={HeartPulse}
            title="Health & hygiene"
            subtitle="Preventive care, warning signs and hygiene."
            items={category.health || []}
          />
          <Section
            icon={Scissors}
            title="Grooming tips"
            subtitle="Coat, nails, ears and bathing."
            items={category.grooming || []}
          />
          <Section
            icon={Leaf}
            title="Care instructions"
            subtitle="Daily routine, housing and enrichment."
            items={category.care || []}
          />

          <div className="rounded-3xl border border-orange/15 bg-white p-6 lg:col-span-2 sm:p-7">
            <h2 className="font-display text-xl font-semibold">Related PetHub services</h2>
            <p className="mt-1 text-sm text-ink/50">
              {category.name} parents most often book these services.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {(related.length ? related : SERVICES.slice(0, 2)).map((service) => (
                <div key={service.slug} className="flex items-center gap-3 rounded-2xl bg-cream/70 p-4">
                  <img src={service.image} alt={service.title} className="h-16 w-16 rounded-xl object-cover" />
                  <div>
                    <h3 className="text-sm font-semibold">{service.title}</h3>
                    <p className="mt-0.5 text-xs text-ink/55">{service.short}</p>
                    <Link
                      to="/services"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-orange"
                    >
                      Learn more <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 rounded-3xl bg-orange-soft p-5 lg:col-span-2">
            <Info size={18} className="mt-0.5 shrink-0 text-orange-deep" />
            <p className="text-xs leading-relaxed text-orange-deep/80">{HEALTH_NOTICE}</p>
          </div>
        </div>
      </section>
    </>
  );
}
