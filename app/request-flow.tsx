"use client";

import { useEffect, useState } from "react";
import { ASIDES } from "./asides";
import { CodeView } from "./code-view";
import { FLOWS, type FlowId, type Kind } from "./flow-data";
import { FlowDiagram } from "./flow-diagram";

const STEP_MS = 2600;
const WAY: Record<Kind, string> = { req: "Request going in", ok: "Response coming back" };

type Place = { flow: FlowId; step: number };

export function RequestFlow() {
  const [view, setView] = useState<Place & { playing: boolean }>({ flow: "full", step: 0, playing: false });
  const [trail, setTrail] = useState<Place[]>([]); // where each open flow was opened from
  const { flow, step, playing } = view;
  const { title, steps } = FLOWS[flow];
  const last = steps.length - 1;
  const aside = ASIDES[flow];

  // The step numbers, split where the request turns into a response or back.
  const groups: number[][] = [];
  steps.forEach(({ kind }, i) => {
    if (steps[i - 1]?.kind === kind) groups[groups.length - 1].push(i);
    else groups.push([i]);
  });

  function open(id: FlowId) {
    setTrail([...trail, { flow, step }]);
    setView({ flow: id, step: 0, playing: false });
  }

  function goBack() {
    setView({ ...trail[trail.length - 1], playing: false });
    setTrail(trail.slice(0, -1));
  }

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
    <div className="flow">
      {title ? (
        <div className="bar top">
          <button type="button" className="pill" onClick={goBack}>
            {`Back to ${FLOWS[trail[trail.length - 1].flow].name}`}
          </button>
          <p>{title}</p>
        </div>
      ) : null}

      <div className={`current ${steps[step].kind}`} aria-live="polite">
        <h2>
          <span>{step + 1}.</span> {steps[step].title}
        </h2>
      </div>

      <FlowDiagram id={flow} step={step} onOpen={open} />

      <div className="bar">
        <button
          type="button"
          className="pill play"
          onClick={() => setView({ flow, step: !playing && step === last ? 0 : step, playing: !playing })}
        >
          {playing ? "Pause" : step === last ? "Replay" : "Play"}
        </button>
        <div className="steps" role="group" aria-label="Choose a step">
          {groups.map((group) => {
            const { kind } = steps[group[0]];
            return (
              <div key={group[0]}>
                <div className={`way ${kind}`}>{WAY[kind]}</div>
                <div className="numbers">
                  {group.map((i) => (
                    <button
                      key={i}
                      type="button"
                      className={i <= step ? kind : ""}
                      aria-label={`Step ${i + 1}: ${steps[i].title}`}
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => setView({ flow, step: i, playing: false })}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="details">
        <CodeView id={flow} step={step} />
        {aside ? <div className="aside">{aside}</div> : null}
      </div>
    </div>
  );
}
