import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.phone && !/^[0-9+\-\s]{8,15}$/.test(form.phone)) next.phone = 'Enter a valid phone number.';
    if (form.subject.trim().length < 3) next.subject = 'Please add a subject.';
    if (form.message.trim().length < 10) next.message = 'Please write at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      await api.post('/contact', form);
      toast.success('Message sent! Our team will get back to you shortly.');
      setForm(initialForm);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Contact PetHub"
        subtitle="Questions about a service, an adoption application or an order? Send us a message and our care team will reply during working hours."
        breadcrumb={[{ label: 'Contact' }]}
      />

      <section className="section pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8" noValidate>
            <h2 className="font-display text-xl font-semibold">Send us a message</h2>
            <p className="text-sm text-ink/55">Fields marked * are required.</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">Name *</label>
                <input id="name" value={form.name} onChange={update('name')} className="input" placeholder="Your full name" />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
              <div>
                <label className="label" htmlFor="email">Email *</label>
                <input id="email" type="email" value={form.email} onChange={update('email')} className="input" placeholder="you@example.com" />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="phone">Phone number</label>
                <input id="phone" value={form.phone} onChange={update('phone')} className="input" placeholder="9876543210" />
                {errors.phone && <p className="field-error">{errors.phone}</p>}
              </div>
              <div>
                <label className="label" htmlFor="subject">Subject *</label>
                <input id="subject" value={form.subject} onChange={update('subject')} className="input" placeholder="How can we help?" />
                {errors.subject && <p className="field-error">{errors.subject}</p>}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="message">Message *</label>
              <textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={update('message')}
                className="input resize-none"
                placeholder="Tell us a little about your pet and what you need."
              />
              {errors.message && <p className="field-error">{errors.message}</p>}
            </div>

            <button type="submit" disabled={sending} className="btn-primary">
              <Send size={16} /> {sending ? 'Sending...' : 'Submit message'}
            </button>
          </form>

          <div className="space-y-4">
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold">Contact information</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <p className="font-semibold">Care centre</p>
                    <p className="text-ink/55">21 Kothrud Road, Pune, Maharashtra 411038</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                    <Phone size={18} />
                  </span>
                  <div>
                    <p className="font-semibold">Phone</p>
                    <a href="tel:+919876543210" className="text-ink/55 hover:text-orange">
                      +91 98765 43210
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                    <Mail size={18} />
                  </span>
                  <div>
                    <p className="font-semibold">Email</p>
                    <a href="mailto:hello@pethub.com" className="text-ink/55 hover:text-orange">
                      hello@pethub.com
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-deep">
                    <Clock size={18} />
                  </span>
                  <div>
                    <p className="font-semibold">Working hours</p>
                    <p className="text-ink/55">Mon – Sat, 9:00 AM – 8:00 PM</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="card overflow-hidden p-0">
              <iframe
                title="PetHub location map"
                src="https://www.google.com/maps?q=Kothrud,Pune,Maharashtra&output=embed"
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-4">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kothrud,Pune,Maharashtra"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-orange hover:text-orange-deep"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
