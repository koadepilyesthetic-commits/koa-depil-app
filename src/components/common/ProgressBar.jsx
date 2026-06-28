export default function ProgressBar({ value, max, label, color, showPercent = true }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div>
      {(label || showPercent) && (
        <div className="flex justify-between text-sm mb-2">
          {label && <span style={{ color: 'var(--gray-600)' }}>{label}</span>}
          {showPercent && <span style={{ fontWeight: 600, color: color || 'var(--purple)' }}>{pct}%</span>}
        </div>
      )}
      <div className="progress-bar-bg">
        <div
          className="progress-bar-fill"
          style={{
            width: `${pct}%`,
            background: color
              ? color
              : 'linear-gradient(90deg, var(--purple), var(--purple-light))',
          }}
        />
      </div>
    </div>
  )
}
