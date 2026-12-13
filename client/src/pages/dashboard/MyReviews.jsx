import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageSquareHeart, Star, Trash2 } from 'lucide-react';
import api, { formatDate, getErrorMessage } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import StarRating from '../../components/StarRating.jsx';

export default function MyReviews() {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ rating: 5, petName: '', comment: '' });

  useEffect(() => {
    api
      .get('/reviews/mine')
      .then(({ data }) => {
        setReview(data);
        if (data) setForm({ rating: data.rating, petName: data.petName || '', comment: data.comment });
      })
      .catch(() => toast.error('Could not load your review'))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (form.comment.trim().length < 10) return toast.error('Please write at least 10 characters');
    setSaving(true);
    try {
      const { data } = await api.post('/reviews', form);
      setReview(data.review);
      toast.success(data.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Remove your review?')) return;
    try {
      await api.delete(`/reviews/${review._id}`);
      setReview(null);
      setForm({ rating: 5, petName: '', comment: '' });
      toast.success('Review removed');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Loader label="Loading your review..." />;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="card p-6">
        <div className="flex items-center gap-2">
          <MessageSquareHeart size={18} className="text-orange" />
          <h2 className="font-display text-lg font-semibold">{review ? 'Update your review' : 'Write a review'}</h2>
        </div>
        <p className="mt-1 text-sm text-ink/55">
          Reviews are shown on the homepage and are linked to your registered account.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <span className="label">Your rating</span>
            <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
          </div>

          <div>
            <label className="label" htmlFor="petName">Pet name (optional)</label>
            <input
              id="petName"
              value={form.petName}
              onChange={(event) => setForm({ ...form, petName: event.target.value })}
              className="input"
              placeholder="Bruno"
            />
          </div>

          <div>
            <label className="label" htmlFor="comment">Your experience</label>
            <textarea
              id="comment"
              rows={4}
              required
              value={form.comment}
              onChange={(event) => setForm({ ...form, comment: event.target.value })}
              className="input resize-none"
              placeholder="What did you and your pet love about PetHub?"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className="btn-primary btn-sm">
              <Star size={14} /> {saving ? 'Saving...' : review ? 'Update review' : 'Submit review'}
            </button>
            {review && (
              <button type="button" onClick={remove} className="btn-outline btn-sm !border-red-200 !text-red-600">
                <Trash2 size={14} /> Delete review
              </button>
            )}
          </div>
        </form>
      </div>

      {review && (
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold">Your published review</h3>
            {!review.approved && <span className="badge-grey">Awaiting approval</span>}
          </div>
          <div className="mt-3">
            <StarRating value={review.rating} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">“{review.comment}”</p>
          <p className="mt-3 text-[11px] text-ink/40">
            Posted {formatDate(review.createdAt)} {review.petName ? `· about ${review.petName}` : ''}
          </p>
        </div>
      )}
    </div>
  );
}
