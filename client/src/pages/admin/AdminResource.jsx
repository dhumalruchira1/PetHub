import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { formatDate, formatPrice, getErrorMessage, imageUrl } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import Modal from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import ImageUploader from '../../components/ImageUploader.jsx';
import { RESOURCES } from './resources.js';

const getValue = (object, path) =>
  path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

const buildInitial = (fields, item) => {
  const initial = {};
  fields.forEach((field) => {
    const raw = item ? getValue(item, field.name) : undefined;
    if (field.type === 'tags') {
      initial[field.name] = Array.isArray(raw) ? raw.join(', ') : '';
    } else if (field.type === 'boolean') {
      initial[field.name] = Boolean(raw ?? true);
    } else if (field.type === 'number') {
      initial[field.name] = raw ?? 0;
    } else {
      initial[field.name] = raw ?? '';
    }
  });
  return initial;
};

const preparePayload = (fields, values) => {
  const payload = {};
  fields.forEach((field) => {
    const value = values[field.name];
    if (field.type === 'tags') {
      payload[field.name] = String(value || '')
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
    } else if (field.type === 'number') {
      payload[field.name] = value === '' ? 0 : Number(value);
    } else if (field.type === 'boolean') {
      payload[field.name] = Boolean(value);
    } else {
      payload[field.name] = value;
    }
  });
  return payload;
};

const renderCell = (row, column) => {
  const value = getValue(row, column.key);
  if (column.type === 'image') {
    return (
      <img
        src={imageUrl(value)}
        alt={row.name || row.title || 'Record'}
        className="h-10 w-10 rounded-lg object-cover"
      />
    );
  }
  if (column.type === 'status') return <StatusBadge status={value} />;
  if (column.type === 'boolean') {
    return (
      <span className={value ? 'badge-green' : 'badge-grey'}>
        {value ? column.trueLabel || 'Yes' : column.falseLabel || 'No'}
      </span>
    );
  }
  if (column.type === 'date') return value ? formatDate(value) : '—';
  if (column.type === 'price') return formatPrice(value);
  if (column.type === 'array') {
    if (!Array.isArray(value) || value.length === 0) return '—';
    return `${value.length} item${value.length === 1 ? '' : 's'}`;
  }
  if (column.type === 'truncate') {
    return <span className="line-clamp-2 block max-w-[260px] text-xs text-ink/60">{value || '—'}</span>;
  }
  if (value === undefined || value === null || value === '') return '—';
  return String(value);
};

export default function AdminResource({ resource }) {
  const config = RESOURCES[resource];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api
      .get(config.listUrl, config.listParams ? { params: config.listParams } : undefined)
      .then(({ data }) => setItems(Array.isArray(data) ? data : data.reviews || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [config]);

  useEffect(() => {
    setSearch('');
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const term = search.toLowerCase();
    return items.filter((item) => JSON.stringify(item).toLowerCase().includes(term));
  }, [items, search]);

  const openCreate = () => {
    setEditing(null);
    setValues(buildInitial(config.fields, null));
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setValues(buildInitial(config.fields, item));
    setModalOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    for (const field of config.fields) {
      if (field.required && !String(values[field.name] || '').trim()) {
        return toast.error(`${field.label} is required`);
      }
    }
    setSaving(true);
    try {
      const payload = preparePayload(config.fields, values);
      if (editing) {
        const url = config.updateUrl ? config.updateUrl(editing._id) : `${config.itemBase || config.listUrl}/${editing._id}`;
        await api.put(url, payload);
        toast.success('Changes saved');
      } else {
        await api.post(config.createUrl || config.listUrl, payload);
        toast.success('Record created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const name = item.name || item.title || item.orderNumber || item.comment || 'this record';
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      const url = config.deleteUrl ? config.deleteUrl(item._id) : `${config.itemBase || config.listUrl}/${item._id}`;
      await api.delete(url);
      toast.success('Record deleted');
      setItems((current) => current.filter((row) => row._id !== item._id));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">{config.title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-ink/55">{config.subtitle}</p>
        </div>
        {config.canCreate !== false && (
          <button type="button" onClick={openCreate} className="btn-primary btn-sm">
            <Plus size={14} /> Add new
          </button>
        )}
      </div>

      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${config.title.toLowerCase()}...`}
          className="input pl-11"
          aria-label={`Search ${config.title}`}
        />
      </div>

      {loading ? (
        <Loader label="Loading records..." />
      ) : error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="card px-5 py-8 text-center text-sm text-ink/50">No records found.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {config.columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  {config.columns.map((column) => (
                    <td key={column.key}>{renderCell(item, column)}</td>
                  ))}
                  <td>
                    <div className="flex justify-end gap-1.5">
                      {config.fields.length > 0 && (
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label="Edit record"
                          className="rounded-lg p-2 text-ink/45 transition hover:bg-orange-soft hover:text-orange-deep"
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {config.canDelete !== false && (
                        <button
                          type="button"
                          onClick={() => remove(item)}
                          aria-label="Delete record"
                          className="rounded-lg p-2 text-ink/45 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Edit record` : `Add new ${config.title.replace(/s$/, '').toLowerCase()}`}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => {
              if (field.type === 'image') {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <ImageUploader
                      value={values[field.name]}
                      onChange={(url) => setValues((current) => ({ ...current, [field.name]: url }))}
                      label={field.label}
                    />
                  </div>
                );
              }

              const common = {
                id: field.name,
                value: values[field.name] ?? '',
                required: Boolean(field.required),
                placeholder: field.placeholder,
                onChange: (event) =>
                  setValues((current) => ({ ...current, [field.name]: event.target.value })),
                className: 'input',
              };

              return (
                <div
                  key={field.name}
                  className={field.type === 'textarea' ? 'sm:col-span-2' : ''}
                >
                  <label className="label" htmlFor={field.name}>
                    {field.label}
                    {field.required ? ' *' : ''}
                  </label>

                  {field.type === 'textarea' ? (
                    <textarea {...common} rows={field.rows || 3} className="input resize-y" />
                  ) : field.type === 'select' ? (
                    <select {...common}>
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'boolean' ? (
                    <label className="flex h-[46px] items-center gap-2 rounded-2xl border border-orange/20 px-4 text-sm text-ink/65">
                      <input
                        type="checkbox"
                        checked={Boolean(values[field.name])}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, [field.name]: event.target.checked }))
                        }
                        className="h-4 w-4 rounded border-orange/30 text-orange focus:ring-orange"
                      />
                      {field.label}
                    </label>
                  ) : (
                    <input
                      {...common}
                      type={field.type === 'number' ? 'number' : 'text'}
                      step={field.type === 'number' ? 'any' : undefined}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 border-t border-orange/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary btn-sm">
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
