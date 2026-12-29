"use client";

import { useEffect, useState } from "react";
import { NODES, SCENARIOS, codeFor } from "./flow-data";
import { FlowDiagram } from "./flow-diagram";

const STEP_MS = 1800;

// The page opens on a finished POST request, with its whole path lit up.
const INITIAL_VIEW = { scenario: 1, step: SCENARIOS[1].steps.length - 1, playing: false };

export function RequestFlow() {
  const [view, setView] = useState(INITIAL_VIEW);
  const { scenario, step, playing } = view;
  const { method, steps } = SCENARIOS[scenario];
  const last = steps.length - 1;
  const { node, say, data } = steps[step];
  const { file, code } = codeFor(node, method);
  const stepsSoFar = steps.slice(0, step + 1);

  // Every button press sets a new view, which also restarts the wait for the next step.
  useEffect(() => {
    if (!view.playing) return;
    const timer = setTimeout(() => {
      const next = view.step + 1;
      setView({ ...view, step: next, playing: next < last });
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [view, last]);

  return (
    <>
      <div className="requests" role="group" aria-label="Request chuniye">
        {SCENARIOS.map(({ label }, i) => (
          <button
            key={label}
            aria-pressed={i === scenario}
            onClick={() => setView({ scenario: i, step: 0, playing: true })}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Both layouts are rendered; the stylesheet shows the one that fits. */}
      <div className="diagram">
        <FlowDiagram layout="wide" steps={stepsSoFar} />
        <FlowDiagram layout="narrow" steps={stepsSoFar} />
      </div>

      <section className="current">
        <div>
          <div aria-live="polite">
            <p className="count">{`Step ${step + 1} / ${steps.length}`}</p>
            <h2>{NODES[node].heading}</h2>
            <p>{say}</p>
            <p className="data">{data}</p>
          </div>
          <div className="controls">
            <button onClick={() => setView({ scenario, step: step === last ? 0 : step, playing: !playing })}>
              {playing ? "Pause" : "Play"}
            </button>
            <button disabled={step === 0} onClick={() => setView({ scenario, step: step - 1, playing: false })}>
              Pichla
            </button>
            <button disabled={step === last} onClick={() => setView({ scenario, step: step + 1, playing: false })}>
              Agla
            </button>
          </div>
        </div>
        <div>
          <p className="file">{file}</p>
          <pre tabIndex={0} aria-label="Code">
            <code>{code}</code>
          </pre>
        </div>
      </section>
    </>
  );
}
