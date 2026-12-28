import { useEffect, useRef } from "react";
import { Link } from "react-router";

const icons = {
  today: "M7 4l12 8-12 8z",
  paths: "M4 19C10 19 9 6 20 6M16 3l4 3-4 3",
  board: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  progress: "M5 20v-6M12 20V9M19 20V4",
  you: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-6 8-6s7 1 8 6",
  pause: "M9 5v14M15 5v14",
  save: "M7 4h10v16l-5-4-5 4z",
  why: "M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.01",
  hear: "M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12",
  next: "M5 12h14M13 6l6 6-6 6",
  quiet: "M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z",
  like: "M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z",
  check: "M5 12.500l4.500 4.500L19 7",
  note: "M4 20l1-4L16 5l3 3L8 19z",
  close: "M6 6l12 12M18 6L6 18",
};

export const Icon = ({ name, size = 22, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <path d={icons[name]} />
  </svg>
);

export const Flame = () => (
  <svg width="16" height="19" viewBox="0 0 17 20" aria-hidden="true" className="shrink-0">
    <path d="M9 0C10 5 16 7 16 13A7.500 7 0 0 1 1 13C1 9 4 8 4.500 4.500C7 6 7 7 7.500 8C9 6 9.500 3 9 0Z" fill="var(--hot)" />
  </svg>
);

/** One screen. It sets the tab title and moves focus to the heading, so a screen reader starts in the right place. */
export function Page({ title, children, surface = "paper", bare, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    document.title = `${title} | Selftrick`;
    window.scrollTo(0, 0);
    ref.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [title]);
  return (
    <main ref={ref} className={`${surface} relative min-h-dvh ${bare ? "" : "pb-32 lg:pb-16 lg:pl-60"} ${className}`}>
      <div className="relative mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-6 pt-8 sm:px-10 lg:pt-14">{children}</div>
    </main>
  );
}

export const Heading = ({ children, sub, className = "title" }) => (
  <header className="flex max-w-[46rem] flex-col gap-2.5">
    <h1 tabIndex={-1} className={`big ${className}`}>
      {children}
    </h1>
    {sub && <p className="soft text-[1.0625rem]">{sub}</p>}
  </header>
);

/** Two columns on a computer, one on a phone. */
export const Split = ({ children }) => <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">{children}</div>;

export const Bar = ({ at, of }) => <span aria-hidden="true" className="block h-[5px] rounded-full" style={{ background: `linear-gradient(90deg, var(--mark) ${(at / of) * 100}%, var(--line) 0)` }} />;

export function Choice({ label, options, value, onPick, hideLabel }) {
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? "sr-only" : "pb-2.5 font-bold"}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, text]) => (
          <button key={String(id)} type="button" className="chip" aria-pressed={Array.isArray(value) ? value.includes(id) : value === id} onClick={() => onPick(id)}>
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export const RowLink = ({ to, title, text, onClick, href }) => {
  const inner = (
    <>
      <span className="block text-[1.0625rem] font-bold">{title}</span>
      <span className="small mt-0.5 block">{text}</span>
    </>
  );
  const cls = "block w-full py-3.5 text-left";
  if (href) return <a href={href} className={cls}>{inner}</a>;
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
};

const X = [8, 92, 170, 254, 334];
const LEN = [0, 27, 51, 77, 100];
const spots = { 1: [0, 4], 2: [0, 2, 4], 3: [0, 1, 3, 4], 4: [0, 1, 2, 3, 4] };
const shapes = {
  low: { h: 56, y: [48, 45, 28, 14, 8], d: "M8 48C90 48 110 40 170 28S280 10 334 8", w: 5 },
  high: { h: 150, y: [136, 124, 80, 34, 16], d: "M8 136C90 136 110 112 170 80S280 24 334 16", w: 8 },
};

/** The learning curve: one dot for the start and one for each lesson. */
export function Curve({ steps, at, label, shape = "low" }) {
  const { h, y, d, w } = shapes[shape];
  // Long paths, such as a seven-day week, have more dots than the curve has fixed places.
  const dots = spots[steps]?.map((i) => ({ x: X[i], y: y[i], len: LEN[i] })) ?? Array.from({ length: steps + 1 }, (_, i) => between(i / steps, y));
  const now = dots[Math.min(at, steps)];
  return (
    <svg viewBox={`0 0 342 ${h}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <path d={d} fill="none" stroke="var(--ink)" strokeOpacity="0.3" strokeWidth={w / 2 + 0.5} />
      <path key={now.len} d={d} pathLength="100" strokeDasharray={`${now.len} 100`} fill="none" stroke="var(--hot)" strokeWidth={w} className="draw" />
      {dots.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p === now ? 8 : steps > 4 ? 4 : 5} fill={i <= at ? "var(--hot)" : "var(--bg)"} stroke={p === now ? "var(--ink)" : i < at ? "var(--hot)" : "color-mix(in srgb, var(--ink) 55%, var(--bg))"} strokeWidth="3" />
      ))}
    </svg>
  );
}

// The curve is made of two bends. Read a point from the right one.
function between(t, y) {
  const s = Math.min(1, t * 2 - (t > 0.5 ? 1 : 0));
  const p = t <= 0.5 ? [[8, y[0]], [90, y[0]], [110, y[2] + (y[0] - y[2]) * 0.58], [170, y[2]]] : [[170, y[2]], [230, y[2] - (y[0] - y[2]) * 0.58], [280, y[4] + 2], [334, y[4]]];
  const at = (k) => (1 - s) ** 3 * p[0][k] + 3 * (1 - s) ** 2 * s * p[1][k] + 3 * (1 - s) * s ** 2 * p[2][k] + s ** 3 * p[3][k];
  return { x: at(0), y: at(1), len: t * 100 };
}

const ROUTES = ["M20 300C180 300 200 60 380 50S600 20 780 30", "M20 300C180 300 220 130 400 130S620 90 780 110", "M20 300C200 300 240 380 420 390S640 340 780 350", "M20 300C180 300 220 480 400 500S620 440 780 450", "M20 300C180 300 200 560 380 570S620 560 780 555"];
export const Routes = ({ className }) => (
  <svg viewBox="0 0 800 600" fill="none" aria-hidden="true" className={className}>
    {ROUTES.map((d) => (
      <path key={d} d={d} stroke="var(--ink)" strokeOpacity="0.35" strokeWidth="3" />
    ))}
    <path d="M20 300C200 300 250 235 420 240S640 215 780 225" pathLength="100" strokeDasharray="100 100" stroke="var(--hot)" strokeWidth="9" className="draw" />
    {[[224, 268], [420, 240], [611, 231]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="13" fill="var(--hot)" />
    ))}
    <circle cx="20" cy="300" r="18" fill="var(--ink)" />
    <circle cx="780" cy="225" r="20" fill="var(--hot)" />
  </svg>
);
