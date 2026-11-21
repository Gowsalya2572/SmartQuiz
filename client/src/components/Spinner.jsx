const Spinner = ({ size = 'md', className = '' }) => {
  const cls = size === 'sm' ? 'spinner spinner-sm' : size === 'lg' ? 'spinner spinner-lg' : 'spinner';
  return <div className={`${cls} ${className}`} role="status" aria-label="Loading" />;
};

export default Spinner;
