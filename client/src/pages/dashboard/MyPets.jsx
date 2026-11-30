import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarClock,
  ChevronDown,
  FileText,
  Pill,
  Plus,
  ShieldPlus,
  Syringe,
  Trash2,
} from 'lucide-react';
import api, { formatDate, getErrorMessage, toInputDate } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import ImageUploader from '../../components/ImageUploader.jsx';
import { HEALTH_NOTICE, PET_SPECIES } from '../../lib/content.js';

const emptyPet = {
  name: '',
  species: 'dog',
  breed: '',
  age: 0,
  gender: 'Unknown',
  weight: 0,
  color: '',
  image: '',
  notes: '',
};

const emptyVaccine = { name: '', givenOn: '', nextDue: '', vet: '' };
const emptyMedicine = { name: '', dosage: '', frequency: 'Once daily', startDate: '', endDate: '', notes: '' };
const emptyRecord = { title: '', date: '', description: '', vet: '' };

const daysUntil = (date) => {
  if (!date) return null;
  const diff = new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.round(diff / 86400000);
};

const Reminder = ({ date, label }) => {
  const days = daysUntil(date);
  if (days === null) return null;
  const overdue = days < 0;
  const soon = days >= 0 && days <= 30;
  if (!overdue && !soon) return null;
  return (
    <span className={`badge ${overdue ? 'badge-red' : 'badge-orange'}`}>
      <CalendarClock size={12} /> {label} {overdue ? `${Math.abs(days)}d overdue` : `in ${days}d`}
    </span>
  );
};

function PetCard({ pet, onChanged, onEdit, onDelete }) {
  const [openSection, setOpenSection] = useState('');
  const [vaccine, setVaccine] = useState(emptyVaccine);
  const [medicine, setMedicine] = useState(emptyMedicine);
  const [record, setRecord] = useState(emptyRecord);
  const [busy, setBusy] = useState(false);

  const post = async (path, payload, reset, successMessage) => {
    if (!payload.name && !payload.title) return toast.error('Please fill in the required field');
    setBusy(true);
    try {
      const { data } = await api.post(`/pets/${pet._id}/${path}`, payload);
      onChanged(data);
      if (reset) reset();
      toast.success(successMessage);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (path, successMessage) => {
    try {
      const { data } = await api.delete(`/pets/${pet._id}/${path}`);
      onChanged(data);
      toast.success(successMessage);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const SectionHeader = ({ id, icon: Icon, title, count }) => (
    <button
      type="button"
      onClick={() => setOpenSection(openSection === id ? '' : id)}
      className="flex w-full items-center justify-between rounded-2xl bg-cream px-4 py-3 text-left transition hover:bg-orange-soft/60"
    >
      <span className="flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} className="text-orange" /> {title}
        <span className="rounded-full bg-white px-2 text-[10px] font-bold text-ink/45">{count}</span>
      </span>
      <ChevronDown size={16} className={`text-ink/40 transition ${openSection === id ? 'rotate-180' : ''}`} />
    </button>
  );

  return (
    <article className="card overflow-hidden">
      <div className="flex flex-col gap-4 p-5 sm:flex-row">
        <img
          src={pet.image || '/images/hero.jpg'}
          alt={pet.name}
          className="h-32 w-full rounded-2xl object-cover sm:w-32"
        />
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold">{pet.name}</h3>
              <p className="text-xs text-ink/50">
                {PET_SPECIES.find((s) => s.value === pet.species)?.label || pet.species} · {pet.breed || 'Breed not set'} ·{' '}
                {pet.age} yr · {pet.gender}
                {pet.weight ? ` · ${pet.weight} kg` : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => onEdit(pet)} className="btn-outline btn-sm">
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(pet)}
                className="rounded-full p-2 text-ink/35 transition hover:bg-red-50 hover:text-red-600"
                aria-label={`Delete ${pet.name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {pet.vaccinations?.slice(0, 3).map((v) => (
              <Reminder key={v._id} date={v.nextDue} label={v.name} />
            ))}
            {pet.medications?.length > 0 && (
              <span className="badge-blue">
                <Pill size={12} /> {pet.medications.length} medicine
              </span>
            )}
          </div>

          {pet.notes && <p className="mt-2 text-xs leading-relaxed text-ink/50">{pet.notes}</p>}
        </div>
      </div>

      <div className="space-y-2.5 px-5 pb-5">
        <SectionHeader id="vaccines" icon={Syringe} title="Vaccination records" count={pet.vaccinations?.length || 0} />
        {openSection === 'vaccines' && (
          <div className="space-y-3 rounded-2xl border border-orange/10 p-4">
            {pet.vaccinations?.length === 0 && <p className="text-xs text-ink/45">No vaccinations recorded yet.</p>}
            {pet.vaccinations?.map((v) => (
              <div key={v._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-orange/5 pb-2 text-xs">
                <div>
                  <p className="text-sm font-semibold">{v.name}</p>
                  <p className="text-ink/50">
                    Given {formatDate(v.givenOn)} · Next due {formatDate(v.nextDue)} {v.vet ? `· ${v.vet}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(`vaccinations/${v._id}`, 'Vaccination removed')}
                  aria-label="Remove vaccination"
                  className="rounded p-1.5 text-ink/30 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            <div className="grid gap-2 pt-1 sm:grid-cols-4">
              <input
                value={vaccine.name}
                onChange={(event) => setVaccine({ ...vaccine, name: event.target.value })}
                placeholder="Vaccine name"
                className="input !py-2 text-xs"
              />
              <input
                type="date"
                value={vaccine.givenOn}
                onChange={(event) => setVaccine({ ...vaccine, givenOn: event.target.value })}
                className="input !py-2 text-xs"
                aria-label="Given on"
              />
              <input
                type="date"
                value={vaccine.nextDue}
                onChange={(event) => setVaccine({ ...vaccine, nextDue: event.target.value })}
                className="input !py-2 text-xs"
                aria-label="Next due"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => post('vaccinations', vaccine, () => setVaccine(emptyVaccine), 'Vaccination saved')}
                className="btn-primary btn-sm"
              >
                <Plus size={13} /> Add
              </button>
            </div>
            <p className="text-[10px] text-ink/40">Set a next due date to receive dashboard reminders.</p>
          </div>
        )}

        <SectionHeader id="medicines" icon={Pill} title="Medicine reminders" count={pet.medications?.length || 0} />
        {openSection === 'medicines' && (
          <div className="space-y-3 rounded-2xl border border-orange/10 p-4">
            {pet.medications?.length === 0 && <p className="text-xs text-ink/45">No medicines recorded.</p>}
            {pet.medications?.map((m) => (
              <div key={m._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-orange/5 pb-2 text-xs">
                <div>
                  <p className="text-sm font-semibold">
                    {m.name} {m.dosage ? `· ${m.dosage}` : ''}
                  </p>
                  <p className="text-ink/50">
                    {m.frequency} · {formatDate(m.startDate, false)} → {formatDate(m.endDate, false)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(`medications/${m._id}`, 'Medicine removed')}
                  aria-label="Remove medicine"
                  className="rounded p-1.5 text-ink/30 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              <input
                value={medicine.name}
                onChange={(event) => setMedicine({ ...medicine, name: event.target.value })}
                placeholder="Medicine name"
                className="input !py-2 text-xs"
              />
              <input
                value={medicine.dosage}
                onChange={(event) => setMedicine({ ...medicine, dosage: event.target.value })}
                placeholder="Dosage (e.g. 1 tablet)"
                className="input !py-2 text-xs"
              />
              <select
                value={medicine.frequency}
                onChange={(event) => setMedicine({ ...medicine, frequency: event.target.value })}
                className="input !py-2 text-xs"
              >
                <option>Once daily</option>
                <option>Twice daily</option>
                <option>Thrice daily</option>
                <option>Weekly</option>
                <option>As needed</option>
              </select>
              <input
                type="date"
                value={medicine.endDate}
                onChange={(event) => setMedicine({ ...medicine, endDate: event.target.value })}
                className="input !py-2 text-xs"
                aria-label="End date"
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                post('medications', medicine, () => setMedicine(emptyMedicine), 'Medicine reminder saved')
              }
              className="btn-primary btn-sm"
            >
              <Plus size={13} /> Add reminder
            </button>
          </div>
        )}

        <SectionHeader id="history" icon={FileText} title="Medical history" count={pet.records?.length || 0} />
        {openSection === 'history' && (
          <div className="space-y-3 rounded-2xl border border-orange/10 p-4">
            {pet.records?.length === 0 && <p className="text-xs text-ink/45">No medical history yet.</p>}
            {pet.records?.map((r) => (
              <div key={r._id} className="flex flex-wrap items-start justify-between gap-2 border-b border-orange/5 pb-2 text-xs">
                <div>
                  <p className="text-sm font-semibold">
                    {r.title} <span className="font-normal text-ink/45">· {formatDate(r.date)}</span>
                  </p>
                  <p className="text-ink/55">{r.description}</p>
                  {r.vet && <p className="text-ink/40">{r.vet}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => remove(`records/${r._id}`, 'Record removed')}
                  aria-label="Remove record"
                  className="rounded p-1.5 text-ink/30 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            <div className="grid gap-2 pt-1 sm:grid-cols-3">
              <input
                value={record.title}
                onChange={(event) => setRecord({ ...record, title: event.target.value })}
                placeholder="Visit title"
                className="input !py-2 text-xs"
              />
              <input
                type="date"
                value={record.date}
                onChange={(event) => setRecord({ ...record, date: event.target.value })}
                className="input !py-2 text-xs"
                aria-label="Visit date"
              />
              <input
                value={record.vet}
                onChange={(event) => setRecord({ ...record, vet: event.target.value })}
                placeholder="Veterinarian"
                className="input !py-2 text-xs"
              />
              <textarea
                value={record.description}
                onChange={(event) => setRecord({ ...record, description: event.target.value })}
                placeholder="Notes from the visit"
                rows={2}
                className="input resize-none !py-2 text-xs sm:col-span-2"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => post('records', record, () => setRecord(emptyRecord), 'Record saved')}
                className="btn-primary btn-sm"
              >
                <Plus size={13} /> Add record
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPet);
  const [saving, setSaving] = useState(false);

  const load = () => {
    api
      .get('/pets')
      .then(({ data }) => setPets(data))
      .catch(() => toast.error('Could not load your pets'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyPet);
    setModalOpen(true);
  };

  const openEdit = (pet) => {
    setEditing(pet);
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed || '',
      age: pet.age || 0,
      gender: pet.gender || 'Unknown',
      weight: pet.weight || 0,
      color: pet.color || '',
      image: pet.image || '',
      notes: pet.notes || '',
    });
    setModalOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return toast.error('Pet name is required');
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/pets/${editing._id}`, form);
        setPets((current) => current.map((pet) => (pet._id === data._id ? data : pet)));
        toast.success(`${data.name} updated`);
      } else {
        const { data } = await api.post('/pets', form);
        setPets((current) => [data, ...current]);
        toast.success(`${data.name} added`);
      }
      setModalOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (pet) => {
    if (!window.confirm(`Remove ${pet.name} and all their health records?`)) return;
    try {
      await api.delete(`/pets/${pet._id}`);
      setPets((current) => current.filter((item) => item._id !== pet._id));
      toast.success(`${pet.name} removed`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const replacePet = (updated) =>
    setPets((current) => current.map((pet) => (pet._id === updated._id ? updated : pet)));

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">My Pets</h2>
          <p className="text-sm text-ink/55">
            Store profiles, vaccinations, medicines and medical history for each pet.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary btn-sm">
          <Plus size={14} /> Add pet
        </button>
      </div>

      <div className="flex gap-2 rounded-2xl bg-orange-soft p-4 text-xs leading-relaxed text-orange-deep">
        <ShieldPlus size={16} className="mt-0.5 shrink-0" />
        <p>{HEALTH_NOTICE}</p>
      </div>

      {loading ? (
        <Loader label="Loading your pets..." />
      ) : pets.length === 0 ? (
        <EmptyState
          title="No pets added yet"
          description="Add your first pet to keep their health records and vaccination reminders together."
          actionLabel="Add your first pet"
          onAction={openAdd}
        />
      ) : (
        <div className="space-y-4">
          {pets.map((pet) => (
            <PetCard
              key={pet._id}
              pet={pet}
              onChanged={replacePet}
              onEdit={openEdit}
              onDelete={remove}
            />
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? `Edit ${editing.name}` : 'Add a pet'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="petName">Pet name *</label>
              <input
                id="petName"
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="petSpecies">Pet type *</label>
              <select
                id="petSpecies"
                value={form.species}
                onChange={(event) => setForm({ ...form, species: event.target.value })}
                className="input"
              >
                {PET_SPECIES.map((species) => (
                  <option key={species.value} value={species.value}>
                    {species.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="petBreed">Breed</label>
              <input
                id="petBreed"
                value={form.breed}
                onChange={(event) => setForm({ ...form, breed: event.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="petAge">Age (years)</label>
              <input
                id="petAge"
                type="number"
                min="0"
                step="0.5"
                value={form.age}
                onChange={(event) => setForm({ ...form, age: event.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="petGender">Gender</label>
              <select
                id="petGender"
                value={form.gender}
                onChange={(event) => setForm({ ...form, gender: event.target.value })}
                className="input"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Unknown</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="petWeight">Weight (kg)</label>
              <input
                id="petWeight"
                type="number"
                min="0"
                step="0.1"
                value={form.weight}
                onChange={(event) => setForm({ ...form, weight: event.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="petColor">Colour</label>
              <input
                id="petColor"
                value={form.color}
                onChange={(event) => setForm({ ...form, color: event.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="petNotes">Notes</label>
              <input
                id="petNotes"
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                className="input"
                placeholder="Allergies, temperament..."
              />
            </div>
          </div>

          <ImageUploader value={form.image} onChange={(url) => setForm({ ...form, image: url })} label="Pet photo" />

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary btn-sm">
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Add pet'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
