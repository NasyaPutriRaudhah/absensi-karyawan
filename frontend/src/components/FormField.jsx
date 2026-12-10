export default function FormField({ label, id, as = 'input', children, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {as === 'select' && <select id={id} {...props}>{children}</select>}
      {as === 'textarea' && <textarea id={id} {...props} />}
      {as === 'input' && <input id={id} {...props} />}
    </div>
  );
}