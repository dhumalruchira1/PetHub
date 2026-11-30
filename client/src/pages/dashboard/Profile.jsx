import { useState } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, Save, UserCircle } from 'lucide-react';
import api, { formatDate, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext.jsx';
import ImageUploader from '../../components/ImageUploader.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [saving, setSaving] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [changing, setChanging] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 3) return toast.error('Name must be at least 3 characters');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (passwords.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (passwords.newPassword !== passwords.confirm) return toast.error('New passwords do not match');
    setChanging(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setChanging(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={saveProfile} className="card p-6">
        <div className="flex items-center gap-2">
          <UserCircle size={18} className="text-orange" />
          <h2 className="font-display text-lg font-semibold">My Profile</h2>
        </div>
        <p className="mt-1 text-sm text-ink/55">Keep your contact details up to date for appointments and deliveries.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" required value={form.name} onChange={update('name')} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input value={user?.email || ''} className="input bg-cream" disabled />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" value={form.phone} onChange={update('phone')} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="city">City</label>
            <input id="city" value={form.city} onChange={update('city')} className="input" />
          </div>
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="address">Address</label>
          <textarea id="address" rows={2} value={form.address} onChange={update('address')} className="input resize-none" />
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="bio">About you</label>
          <textarea
            id="bio"
            rows={2}
            value={form.bio}
            onChange={update('bio')}
            className="input resize-none"
            placeholder="Tell us about your pets and experience"
          />
        </div>

        <div className="mt-4">
          <ImageUploader value={form.avatar} onChange={(url) => setForm((c) => ({ ...c, avatar: url }))} label="Profile photo" />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-ink/40">
            Member since {formatDate(user?.createdAt)} · Role: {user?.role}
          </p>
          <button type="submit" disabled={saving} className="btn-primary btn-sm">
            <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      <form onSubmit={changePassword} className="card p-6">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-orange" />
          <h2 className="font-display text-lg font-semibold">Change password</h2>
        </div>
        <p className="mt-1 text-sm text-ink/55">Passwords are stored as bcrypt hashes, never as plain text.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="newPassword">New password</label>
            <input
              id="newPassword"
              type="password"
              required
              value={passwords.newPassword}
              onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="confirmNew">Confirm new password</label>
            <input
              id="confirmNew"
              type="password"
              required
              value={passwords.confirm}
              onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })}
              className="input"
            />
          </div>
        </div>

        <button type="submit" disabled={changing} className="btn-outline btn-sm mt-5">
          {changing ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
