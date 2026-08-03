export function Pill({ status, children }) {
  const map = {
    taken: 'bg-okBg text-ok',
    missed: 'bg-warnBg text-warn',
    upcoming: 'bg-brown-1 text-brown-3',
    pending: 'bg-brown-1 text-brown-3',
    completed: 'bg-okBg text-ok'
  };
  return <span className={`pill ${map[status] || 'bg-brown-1 text-brown-3'}`}>{children}</span>;
}

export function Cite({ children }) {
  return (
    <span className="text-[11.5px] text-green-4 bg-green-1 px-1.5 py-0.5 rounded ml-1.5">
      {children}
    </span>
  );
}

export function Card({ title, children }) {
  return (
    <div className="bg-white border border-green-1 rounded-2xl p-5 mb-4 shadow-sm">
      {title && <h3 className="text-[17px] font-serif text-brown-4 mb-3">{title}</h3>}
      {children}
    </div>
  );
}

export function Disclaimer({ children }) {
  return (
    <div className="text-xs text-inkSoft bg-brown-1 rounded-lg px-3 py-2 mt-2.5 border-l-[3px] border-brown-3">
      {children}
    </div>
  );
}

export function Flag({ tone = 'warn', children }) {
  const bg = tone === 'warn' ? 'bg-warnBg border-warn' : 'bg-green-1 border-green-3';
  return <div className={`flex gap-2.5 p-3.5 rounded-xl border-l-4 ${bg} mb-2.5 text-sm`}>{children}</div>;
}

export function Btn({ children, onClick, variant = 'solid', className = '' }) {
  const base = 'px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer';
  const style =
    variant === 'outline'
      ? 'bg-transparent text-green-4 border border-green-2'
      : 'bg-green-3 text-white hover:bg-green-4';
  return (
    <button onClick={onClick} className={`${base} ${style} ${className}`}>
      {children}
    </button>
  );
}
