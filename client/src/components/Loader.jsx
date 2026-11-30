export default function Loader({ label = 'Loading...', full = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-orange/20 border-t-orange" />
      <p className="text-sm font-medium text-ink/50">{label}</p>
    </div>
  );

  if (full) return <div className="flex min-h-[60vh] items-center justify-center">{content}</div>;
  return content;
}
