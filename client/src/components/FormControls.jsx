const INPUT_CLASS =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none";

function Wrapper({ label, id, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, id, hint, children, ...props }) {
  return (
    <Wrapper label={label} id={id} hint={hint}>
      <select id={id} className={INPUT_CLASS} {...props}>
        {children}
      </select>
    </Wrapper>
  );
}

export function TextAreaField({ label, id, hint, ...props }) {
  return (
    <Wrapper label={label} id={id} hint={hint}>
      <textarea id={id} rows={5} className={INPUT_CLASS} {...props} />
    </Wrapper>
  );
}