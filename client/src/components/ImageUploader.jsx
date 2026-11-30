import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Loader2 } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';

export default function ImageUploader({ value, onChange, label = 'Image' }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-orange/15 bg-cream">
          {value ? (
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-orange/40">
              <ImagePlus size={20} />
            </span>
          )}
        </div>
        <div className="flex-1">
          <input
            value={value || ''}
            onChange={(event) => onChange(event.target.value)}
            className="input"
            placeholder="/images/dog.jpg or https://..."
          />
          <div className="mt-1.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange hover:text-orange-deep"
            >
              {uploading ? <Loader2 size={12} className="animate-spin" /> : <ImagePlus size={12} />}
              {uploading ? 'Uploading...' : 'Upload from computer'}
            </button>
            <input ref={inputRef} type="file" accept="image/*" onChange={upload} className="hidden" />
          </div>
        </div>
      </div>
    </div>
  );
}
