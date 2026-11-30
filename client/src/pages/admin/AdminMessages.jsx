import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import api, { formatDate, getErrorMessage } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState('');

  useEffect(() => {
    api
      .get('/contact')
      .then(({ data }) => setMessages(data))
      .catch(() => toast.error('Could not load messages'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => (filter === 'all' ? messages : messages.filter((message) => message.status === filter)),
    [messages, filter]
  );

  const markRead = async (message) => {
    if (message.status === 'read') {
      setOpenId(openId === message._id ? '' : message._id);
      return;
    }
    try {
      const { data } = await api.put(`/contact/${message._id}`, { status: 'read' });
      setMessages((current) => current.map((item) => (item._id === message._id ? data : item)));
      setOpenId(message._id);
      toast.success('Marked as read');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const remove = async (message) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/contact/${message._id}`);
      setMessages((current) => current.filter((item) => item._id !== message._id));
      toast.success('Message deleted');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="font-display text-lg font-semibold">Contact Messages</h2>
        <p className="mt-1 text-sm text-ink/55">Every message submitted through the contact form.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {['all', 'new', 'read'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                filter === option ? 'bg-orange text-white' : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
              }`}
            >
              {option === 'all' ? 'All messages' : option === 'new' ? 'Unread' : 'Read'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader label="Loading messages..." />
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Mail size={26} />} title="No messages" description="New contact form submissions will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map((message) => (
            <div key={message._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold">{message.subject}</h3>
                    <StatusBadge status={message.status} />
                  </div>
                  <p className="mt-1 text-xs text-ink/50">
                    {message.name} · {message.email}
                    {message.phone ? ` · ${message.phone}` : ''} · {formatDate(message.createdAt)}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => markRead(message)}
                    className="btn-outline btn-sm"
                  >
                    {message.status === 'read' ? <MailOpen size={13} /> : <Mail size={13} />}
                    {openId === message._id ? 'Hide' : 'Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(message)}
                    aria-label="Delete message"
                    className="rounded-full p-2 text-ink/35 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className={`mt-3 text-sm leading-relaxed text-ink/65 ${openId === message._id ? '' : 'line-clamp-2'}`}>
                {message.message}
              </p>
              <a
                href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}
                className="mt-2 inline-block text-xs font-semibold text-orange"
              >
                Reply by email →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
