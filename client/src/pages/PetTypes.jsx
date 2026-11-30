import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import api from '../lib/api';
import PetTypeCard from '../components/PetTypeCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import { HEALTH_NOTICE } from '../lib/content.js';

export default function PetTypes() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => setError('Could not load pet categories. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="Explore Our Lovely Pets"
        subtitle="Dogs, cats, birds, rabbits, hamsters and fish each need different food, grooming and health care. Choose a pet type to read our complete care guide."
        breadcrumb={[{ label: 'Pet Types' }]}
      >
        <div className="mt-5 flex flex-wrap gap-3">
          <span className="badge-orange">
            <BookOpen size={13} /> 6 complete care guides
          </span>
          <span className="badge-green">
            <ShieldCheck size={13} /> Vet-reviewed information
          </span>
        </div>
      </PageHeader>

      <section className="section pt-10">
        <div className="container-page">
          {loading ? (
            <Loader label="Loading pet categories..." />
          ) : error ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <PetTypeCard key={category._id} category={category} />
              ))}
            </div>
          )}

          <div className="mt-12 grid gap-4 rounded-3xl border border-orange/15 bg-white p-6 sm:grid-cols-3 sm:p-8">
            <div>
              <h3 className="font-display text-lg font-semibold">Not sure where to start?</h3>
              <p className="mt-2 text-sm text-ink/55">
                Our care guides cover the basics, but every pet is an individual.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end">
              <Link to="/book-appointment" className="btn-primary btn-sm">
                Talk to a vet <ArrowRight size={14} />
              </Link>
              <Link to="/contact" className="btn-outline btn-sm">
                Ask our care team
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-[11px] text-ink/40">{HEALTH_NOTICE}</p>
        </div>
      </section>
    </>
  );
}
