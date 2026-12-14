export default function Input({ label, className = '', ...props }) {
  return (
    <label className={`field ${className}`.trim()}>
      {label && <span className="field__label">{label}</span>}
      <input className="field__input" {...props} />
    </label>
  );
}
