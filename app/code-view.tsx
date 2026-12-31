import { useLayoutEffect, useRef } from "react";
import { FLOWS, type FlowId } from "./flow-data";
import { EASE, prefersStill } from "./motion";

const LINE = 24; // px

const linesOf = (id: FlowId, step: number) =>
  FLOWS[id].code.flatMap(([, ...steps], i) => (steps.includes(step) ? [i] : []));

const dotAt = (line: number) => `translateY(${line * LINE + 4}px)`;

// The dot goes to the first line of the step, then down through the others.
function travel(dot: HTMLElement, from: number, to: number[]) {
  const offset = (i: number) => (to.length === 1 ? 1 : 0.5 + (0.5 * i) / (to.length - 1));
  dot.animate(
    [{ transform: dotAt(from), offset: 0 }, ...to.map((line, i) => ({ transform: dotAt(line), offset: offset(i) }))],
    { duration: to.length > 1 ? 1500 : 900, easing: EASE },
  );
}

// The code of a flow, with the lines of the current step lit up.
export function CodeView({ id, step }: { id: FlowId; step: number }) {
  const { code, steps } = FLOWS[id];
  const { kind, note } = steps[step];
  const lit = linesOf(id, step);
  const last = lit[lit.length - 1];

  const box = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const previous = useRef({ id, step });

  useLayoutEffect(() => {
    const was = previous.current;
    previous.current = { id, step };
    if (was.id === id && was.step === step) return;
    const lines = linesOf(id, step);
    if (was.id === id && step === was.step + 1 && !prefersStill()) {
      travel(dot.current!, linesOf(id, was.step).at(-1)!, lines);
    }
    const middle = ((lines[0] + lines[lines.length - 1] + 1) / 2) * LINE + 12;
    box.current!.scrollTo({
      top: middle - box.current!.clientHeight / 2,
      behavior: prefersStill() ? "auto" : "smooth",
    });
  }, [id, step]);

  return (
    <div className="code" ref={box} tabIndex={0} role="group" aria-label="Example code for this flow">
      <div className="lines">
        {code.map(([line], i) => (
          <div key={i} className={`line ${lit.includes(i) ? `lit ${kind}` : line.startsWith("//") ? "comment" : ""}`}>
            <span className="number" aria-hidden="true">
              {i + 1}
            </span>
            <code>{line}</code>
            {i === last ? <span className="note">{note}</span> : null}
          </div>
        ))}
        <div className={`code-dot ${kind}`} ref={dot} style={{ transform: dotAt(last) }} aria-hidden="true" />
      </div>
    </div>
  );
}
