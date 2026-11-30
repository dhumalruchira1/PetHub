import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, MapPin, PawPrint, Search, SlidersHorizontal } from 'lucide-react';
import api from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PET_SPECIES } from '../lib/content.js';

export default function Adoption() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/adoption', { params: { species, search: search || undefined } })
      .then(({ data }) => active && setPets(data))
      .catch(() => active && setError('Could not load adoption listings. Please try again.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [species, search]);

  const availableCount = useMemo(
    () => pets.filter((pet) => pet.status === 'available').length,
    [pets]
  );

  return (
    <>
      <PageHeader
        title="Find Your New Best Friend"
        subtitle="Every pet below is listed by the PetHub care team and is ready for a loving home. Open a profile, read the details, then apply online and track your application in your dashboard."
        breadcrumb={[{ label: 'Adoption' }]}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="badge-orange">
            <PawPrint size={13} /> {availableCount} pets available now
          </span>
          <span className="badge-green">
            <HeartHandshake size={13} /> Home checks before handover
          </span>
        </div>
      </PageHeader>

      <section className="section pt-10">
        <div className="container-page">
          <div className="card flex flex-col gap-4 p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, breed or city"
                  className="input pl-11"
                  aria-label="Search adoption pets"
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink/45">
                <SlidersHorizontal size={15} /> Filter
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSpecies('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  species === 'all' ? 'bg-orange text-white' : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
                }`}
              >
                All pets
              </button>
              {PET_SPECIES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSpecies(option.value)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    species === option.value
                      ? 'bg-orange text-white'
                      : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <Loader label="Finding lovely pets..." />
            ) : error ? (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
            ) : pets.length === 0 ? (
              <EmptyState
                title="No pets match this search"
                description="Try another species or clear the search to see all pets waiting for a home."
                actionLabel="Clear filters"
                onAction={() => {
                  setSearch('');
                  setSpecies('all');
                }}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {pets.map((pet) => (
                  <article key={pet._id} className="card card-hover group flex flex-col overflow-hidden">
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={pet.image || '/images/hero.jpg'}
                        alt={pet.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute left-3 top-3 ${
                          pet.status === 'available'
                            ? 'badge-green'
                            : pet.status === 'pending'
                            ? 'badge-orange'
                            : 'badge-grey'
                        }`}
                      >
                        {pet.status === 'available' ? 'Available' : pet.status === 'pending' ? 'Pending' : 'Adopted'}
                      </span>
                      {pet.vaccinated && (
                        <span className="absolute right-3 top-3 badge-blue">Vaccinated</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold">{pet.name}</h3>
                        <span className="text-2xl">{PET_SPECIES.find((s) => s.value === pet.species)?.label === 'Dog' ? '🐶' : pet.species === 'cat' ? '🐱' : pet.species === 'bird' ? '🐦' : pet.species === 'rabbit' ? '🐰' : pet.species === 'hamster' ? '🐹' : '🐠'}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-ink/55">
                        {pet.breed} · {pet.age} · {pet.gender}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/50">
                        <MapPin size={13} className="text-orange" /> {pet.location}
                      </p>
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/55">{pet.description}</p>
                      <Link to={`/adoption/${pet._id}`} className="btn-outline btn-sm mt-5 w-full">
                        View Pet Details
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
