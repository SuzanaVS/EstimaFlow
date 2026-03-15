export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-primary">{title}</h1>
        {subtitle ? <p className="text-sm opacity-80">{subtitle}</p> : null}
      </div>

      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}
