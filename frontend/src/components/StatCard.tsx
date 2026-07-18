interface Props {
  label: string;
  value: number | string;
  accent: string;
}

export default function StatCard({ label, value, accent }: Props) {
  return (
    <div className="card p-5">
      <p className="label mb-2">{label}</p>
      <p className="mono text-3xl font-bold" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}
