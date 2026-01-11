export default function InlineError({ error }) {
  if (!error) return null;

  return (
    <div className="rounded-md bg-red-50 border border-red-200 p-3">
      <p className="text-sm text-red-700">
        {error.message}
      </p>
    </div>
  );
}
