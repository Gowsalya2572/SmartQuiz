/**
 * StatCard – coloured summary card with icon, value and label.
 */
const StatCard = ({ icon, label, value, color = 'blue', trend }) => {
  const colorMap = {
    blue:   { bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', shadow: 'rgba(37,99,235,.3)' },
    green:  { bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', shadow: 'rgba(5,150,105,.3)' },
    purple: { bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', shadow: 'rgba(109,40,217,.3)' },
    amber:  { bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', shadow: 'rgba(217,119,6,.3)'  },
    rose:   { bg: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)', shadow: 'rgba(190,18,60,.3)'  },
    cyan:   { bg: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', shadow: 'rgba(8,145,178,.3)'  },
  };
  const { bg, shadow } = colorMap[color] || colorMap.blue;

  return (
    <div
      className="card-hoverable animate-slide-up"
      style={{
        background: bg,
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        boxShadow: `0 4px 20px ${shadow}`,
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        border: 'none',
        cursor: 'default',
      }}
    >
      {/* Background circle decoration */}
      <div style={{
        position: 'absolute', top: '-30%', right: '-15%',
        width: 140, height: 140,
        background: 'rgba(255,255,255,.1)', borderRadius: '50%',
      }} />
      <div style={{
        position: 'absolute', bottom: '-40%', right: '15%',
        width: 90, height: 90,
        background: 'rgba(255,255,255,.07)', borderRadius: '50%',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' }}>
        <div>
          <p style={{ fontSize: '.8rem', fontWeight: 600, opacity: .8, marginBottom: '.5rem', color: 'rgba(255,255,255,.9)' }}>
            {label}
          </p>
          <p style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1, color: '#fff' }}>{value}</p>
          {trend && (
            <p style={{ fontSize: '.75rem', marginTop: '.5rem', opacity: .8 }}>{trend}</p>
          )}
        </div>
        <div style={{
          background: 'rgba(255,255,255,.2)',
          borderRadius: 'var(--radius-md)',
          padding: '.625rem',
          display: 'flex',
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
