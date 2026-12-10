export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  disabled,
  children,
  ...props
}) {
  const className = [
    'btn',
    variant !== 'primary' && `btn-${variant}`,
    size === 'sm' && 'btn-sm',
    block && 'btn-block',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={className} disabled={disabled || loading} {...props}>
      {loading ? 'Memproses...' : children}
    </button>
  );
}