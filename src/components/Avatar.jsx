export default function Avatar({ name, tone = 'light', size = 'sm' }) {
  const initials = (name || '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const px = size === 'sm' ? 28 : size === 'md' ? 34 : 40;
  const fs = size === 'sm' ? 11 : size === 'md' ? 12.5 : 14;
  const bg = tone === 'dark' ? 'var(--zinc-800)' : 'var(--zinc-200)';
  const color = tone === 'dark' ? '#fff' : 'var(--zinc-600)';
  return (
    <span
      style={{
        width: px,
        height: px,
        borderRadius: '50%',
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: bg,
        color,
        font: `var(--weight-semibold) ${fs}px/1 var(--font-sans)`,
      }}
    >
      {initials}
    </span>
  );
}
