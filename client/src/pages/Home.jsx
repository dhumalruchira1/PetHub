import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CalendarHeart,
  Heart,
  HeartHandshake,
  MessageSquareQuote,
  PawPrint,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Wallet,
} from 'lucide-react';
import api from '../lib/api';
import { SERVICES, WHY_CHOOSE, HEALTH_NOTICE } from '../lib/content.js';
import PetTypeCard from '../components/PetTypeCard.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import BlogCard from '../components/BlogCard.jsx';
import StarRating from '../components/StarRating.jsx';
import Loader from '../components/Loader.jsx';

const WHY_ICONS = { award: Award, wallet: Wallet, shield: ShieldCheck, heart: Heart, calendar: CalendarHeart };

const TRUST = [
  { icon: ShieldCheck, label: 'Trusted &', sub: 'Experienced' },
  { icon: HeartHandshake, label: 'Safe &', sub: 'Compassionate' },
  { icon: PawPrint, label: 'Tailored Care', sub: 'for Every Pet' },
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [reviewData, setReviewData] = useState({ reviews: [], average: 0, total: 0 });
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/categories'),
      api.get('/stats'),
      api.get('/reviews', { params: { limit: 6 } }),
      api.get('/blogs', { params: { limit: 3 } }),
    ])
      .then(([categoriesRes, statsRes, reviewsRes, blogsRes]) => {
        if (!active) return;
        setCategories(categoriesRes.data);
        setStats(statsRes.data);
        setReviewData(reviewsRes.data);
        setBlogs(blogsRes.data);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden pb-10 pt-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-orange-soft to-transparent" />
        <div className="container-page relative">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-orange/10 bg-white px-5 pb-10 pt-10 shadow-card sm:px-10 lg:px-14 lg:pb-14 lg:pt-14">
            <div className="dotted-bg pointer-events-none absolute left-4 top-24 h-28 w-32 opacity-50" />
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange/10 blur-3xl" />

            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
              <div className="relative z-10">
                <span className="eyebrow">
                  <Sparkles size={13} /> Your pet&apos;s second home
                </span>
                <h1 className="mt-5 font-display text-[40px] font-extrabold leading-[1.08] tracking-tight sm:text-[54px] lg:text-[60px]">
                  Happy Pets,
                  <br />
                  <span className="text-orange">Happy Life</span>{' '}
                  <Heart className="mb-2 inline-block h-7 w-7 fill-orange/15 text-orange sm:h-9 sm:w-9" strokeWidth={2.2} />
                </h1>
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/65 sm:text-base">
                  Give your lovely pets the care, love and attention they deserve. Explore expert pet
                  services, adoption opportunities and everything your furry friends need.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/book-appointment" className="btn-primary">
                    Book a Service <ArrowRight size={16} />
                  </Link>
                  <Link to="/services" className="btn-outline">
                    Explore Services
                  </Link>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-orange/10 pt-6">
                  {TRUST.map(({ icon: Icon, label, sub }) => (
                    <div key={label} className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                        <Icon size={17} />
                      </span>
                      <p className="text-[13px] font-semibold leading-tight text-ink/75">
                        {label}
                        <span className="block text-[12px] font-medium text-ink/45">{sub}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                <div className="absolute inset-6 rounded-[45%_55%_48%_52%/48%_44%_56%_52%] bg-gradient-to-br from-orange-soft to-[#FFE6CE]" />
                <img
                  src="/images/hero.jpg"
                  alt="A young woman hugging her happy golden retriever"
                  className="relative z-10 w-full rounded-[2rem] object-cover"
                />
                <div className="absolute -left-2 top-6 z-20 flex items-center gap-2 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur sm:left-2 lg:-left-6">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange text-white">
                    <Star size={15} className="fill-white" />
                  </span>
                  <div>
                    <p className="text-sm font-bold leading-none">
                      {reviewData.average ? reviewData.average.toFixed(1) : '—'}
                      <span className="text-xs font-medium text-ink/40"> / 5</span>
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-ink/50">
                      {reviewData.total} user review{reviewData.total === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <div className="absolute -right-1 bottom-6 z-20 flex items-center gap-2 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur sm:right-2 lg:-right-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-soft text-orange-deep">
                    <PawPrint size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-bold leading-none">
                      {stats?.petsListed ?? 0}
                      <span className="text-xs font-medium text-ink/40"> pets</span>
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-ink/50">waiting for a home</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Services ---------------- */}
      <section className="section pt-6">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Our Services</span>
            <h2 className="section-title mt-4">Everything your pet needs</h2>
            <p className="section-sub mx-auto">
              Everything your pet needs for a happy, healthy life — delivered by people who genuinely
              love animals.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link to="/services" className="btn-outline btn-sm">
              View all service details <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Statistics ---------------- */}
      <section className="container-page">
        <div className="rounded-[2rem] bg-gradient-to-r from-orange-soft via-[#FFEFE0] to-orange-soft px-5 py-7 sm:px-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-orange-deep">
              <span className="h-2 w-2 animate-pulse rounded-full bg-orange" />
              Live PetHub numbers
            </div>
            <p className="text-[11px] text-ink/45">
              Counts come straight from our MongoDB database, not marketing claims.
            </p>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: HeartHandshake, value: stats?.users ?? 0, label: 'Registered pet parents' },
              { icon: PawPrint, value: stats?.petsListed ?? 0, label: 'Pets listed for adoption' },
              { icon: CalendarCheck, value: stats?.appointmentsCompleted ?? 0, label: 'Appointments completed' },
              { icon: Star, value: stats?.rating ? stats.rating.toFixed(1) : '—', label: 'Average user rating' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange shadow-sm">
                  <Icon size={21} />
                </span>
                <div>
                  <p className="font-display text-2xl font-bold leading-none text-ink">{value}</p>
                  <p className="mt-1 text-xs font-medium text-ink/55">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Pet Types ---------------- */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Pet Types</span>
              <h2 className="section-title mt-4">Explore Our Lovely Pets</h2>
              <p className="section-sub">
                Every species has its own needs. Open a pet type to read food recommendations, health
                guidance, grooming tips and daily care instructions.
              </p>
            </div>
            <Link to="/pet-types" className="btn-outline btn-sm shrink-0">
              All pet types <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <Loader label="Loading pet categories..." />
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <PetTypeCard key={category._id} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Why choose ---------------- */}
      <section className="section pt-0">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="relative">
              <img
                src="/images/vet.jpg"
                alt="Veterinarian examining a dog at PetHub"
                className="w-full rounded-[2rem] object-cover shadow-card"
              />
              <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-soft text-orange-deep">
                  <Stethoscope size={18} />
                </span>
                <div>
                  <p className="text-sm font-bold leading-none">Certified vets</p>
                  <p className="mt-1 text-[11px] text-ink/50">On-staff & on call</p>
                </div>
              </div>
            </div>

            <div>
              <span className="eyebrow">Why Choose PetHub?</span>
              <h2 className="section-title mt-4">Care that treats your pet like family</h2>
              <p className="section-sub">
                From the first checkup to the tenth grooming visit, everything is organised around your
                pet&apos;s comfort and your convenience.
              </p>
              <div className="mt-7 space-y-4">
                {WHY_CHOOSE.map((item) => {
                  const Icon = WHY_ICONS[item.icon] || Heart;
                  return (
                    <div key={item.title} className="flex gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-soft text-orange-deep">
                        <Icon size={19} />
                      </span>
                      <div>
                        <h3 className="font-display text-[15px] font-semibold">{item.title}</h3>
                        <p className="mt-0.5 text-sm leading-relaxed text-ink/55">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Reviews ---------------- */}
      <section className="section pt-0">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Customer Reviews</span>
            <h2 className="section-title mt-4">Loved by pet parents</h2>
            <p className="section-sub mx-auto">
              Real ratings and reviews submitted by registered PetHub users.
            </p>
          </div>

          {loading ? (
            <Loader label="Loading reviews..." />
          ) : reviewData.reviews.length === 0 ? (
            <p className="mt-8 text-center text-sm text-ink/50">
              No reviews yet. Be the first to share your experience.
            </p>
          ) : (
            <>
              <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {reviewData.reviews.map((review) => (
                  <article key={review._id} className="card card-hover flex flex-col p-6">
                    <MessageSquareQuote size={22} className="text-orange/40" />
                    <div className="mt-3">
                      <StarRating value={review.rating} />
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/65">“{review.comment}”</p>
                    <div className="mt-5 flex items-center gap-3 border-t border-orange/10 pt-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-soft text-sm font-bold text-orange-deep">
                        {review.name?.charAt(0)?.toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-semibold leading-none">{review.name}</p>
                        <p className="mt-1 text-[11px] text-ink/45">
                          {review.petName ? `Pet parent of ${review.petName}` : 'PetHub member'}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-7 text-center">
                <Link to="/dashboard/reviews" className="btn-soft btn-sm">
                  Share your experience
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ---------------- Blogs ---------------- */}
      <section className="section pt-0">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Latest Pet Care Blogs</span>
              <h2 className="section-title mt-4">Tips from our care team</h2>
              <p className="section-sub">
                Grooming, nutrition and health guides written to be useful at home.
              </p>
            </div>
            <Link to="/blog" className="btn-outline btn-sm shrink-0">
              Read all articles <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="container-page pb-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-orange/30 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-6 h-48 w-48 rounded-full bg-orange/20 blur-3xl" />
          <PawPrint className="mx-auto h-10 w-10 text-orange" />
          <h2 className="mt-4 font-display text-3xl font-semibold text-white sm:text-4xl">
            Ready to make your pet&apos;s day?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60">
            Book a grooming session, a vet checkup or start an adoption application — all in one place.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/book-appointment" className="btn-primary">
              <CalendarCheck size={16} /> Book Now
            </Link>
            <Link to="/adoption" className="btn border-2 border-white/25 text-white hover:bg-white/10">
              Meet adoptable pets
            </Link>
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-[11px] leading-relaxed text-white/35">{HEALTH_NOTICE}</p>
        </div>
      </section>
    </>
  );
}
