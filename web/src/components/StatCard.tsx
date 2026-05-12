"use client";

interface Props {
  value: string | number;
  label: string;
  variant: "blue" | "green" | "red";
}

const VARIANT_MAP = {
  blue: {
    bg: "var(--color-primary-light)",
    color: "var(--color-primary)",
  },
  green: {
    bg: "var(--color-success-light)",
    color: "var(--color-success)",
  },
  red: {
    bg: "var(--color-danger-light)",
    color: "var(--color-danger)",
  },
};

export default function StatCard({ value, label, variant }: Props) {
  const v = VARIANT_MAP[variant];
  return (
    <div className="stat-card" style={{ background: v.bg }}>
      <span className="stat-value" style={{ color: v.color }}>{value}</span>
      <span className="stat-label">{label}</span>

      <style jsx>{`
        .stat-card {
          flex: 1;
          border-radius: var(--border-radius-md);
          padding: var(--space-4) var(--space-5);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100px;
          transition: transform 0.15s ease;
        }
        .stat-card:hover {
          transform: translateY(-2px);
        }
        .stat-value {
          font-size: 28px;
          font-weight: 700;
          line-height: 1.2;
        }
        .stat-label {
          font-size: 12px;
          color: var(--color-text-secondary);
          margin-top: var(--space-1);
          text-align: center;
        }
      `}</style>
    </div>
  );
}
