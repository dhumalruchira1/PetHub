import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HeartHandshake, MessageSquareText } from 'lucide-react';
import api, { formatDate, imageUrl } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/adoption/applications/mine')
      .then(({ data }) => setApplications(data))
      .catch(() => toast.error('Could not load your applications'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">My Adoption Applications</h2>
          <p className="text-sm text-ink/55">Track the status of every pet you have applied to adopt.</p>
        </div>
        <Link to="/adoption" className="btn-primary btn-sm">
          <HeartHandshake size={14} /> Browse pets
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake size={26} />}
          title="No adoption applications yet"
          description="Meet the pets waiting for a home and submit your first application."
          actionLabel="Browse adoption pets"
          actionTo="/adoption"
        />
      ) : (
        <div className="space-y-3">
          {applications.map((application) => (
            <div key={application._id} className="card p-5">
              <div className="flex flex-wrap items-start gap-4">
                <img
                  src={imageUrl(application.pet?.image)}
                  alt={application.pet?.name || 'Pet'}
                  className="h-20 w-20 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold">{application.pet?.name || 'Pet'}</h3>
                    <StatusBadge status={application.status} />
                  </div>
                  <p className="text-xs text-ink/50">
                    {application.pet?.breed} · Applied on {formatDate(application.createdAt)}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink/60">
                    <span className="font-semibold">Your reason:</span> {application.reason}
                  </p>
                  {application.adminNote && (
                    <p className="mt-2 flex gap-1.5 rounded-xl bg-orange-soft px-3 py-2 text-xs text-orange-deep">
                      <MessageSquareText size={14} className="mt-0.5 shrink-0" />
                      {application.adminNote}
                    </p>
                  )}
                </div>
                {application.pet?._id && (
                  <Link to={`/adoption/${application.pet._id}`} className="btn-outline btn-sm">
                    View pet
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
