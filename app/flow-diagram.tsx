import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { FLOWS, type Flow, type FlowId, type FlowNode, type Kind } from "./flow-data";
import { ICONS } from "./icons";
import { EASE, prefersStill } from "./motion";

// Sizes are in the diagram's own units. The stylesheet scales them (--u) so that the whole path fits the screen.
const HEIGHT = 372;
const HALF_NODE = 62;
const THERE = 136; // height of the arrows that go to the next node
const BACK = 172; // of the arrows that come back from it
const BOTTOM = 220; // of the nodes
const SHELF = 300; // of the line that takes responses straight home

const nodeX = (i: number) => 100 + 170 * i;
const units = (n: number) => `calc(${n} * var(--u))`;

type Point = [x: number, y: number];

// What the request has touched up to the given step, by the colour it left there.
function trace({ steps, home }: Flow, step: number) {
  const seen: Record<number, Kind> = { [steps[0].node]: steps[0].kind };
  const wires: Record<string, Kind> = {};
  for (let i = 1; i <= step; i++) {
    const from = steps[i - 1].node;
    const { node, kind } = steps[i];
    seen[node] = kind;
    if (node > from) {
      wires[`next ${from}`] = "req";
    } else if (node === home) {
      wires[`exit ${from}`] = wires.home = kind;
      for (let n = from; n > home; n--) wires[`shelf ${n}`] = kind;
    } else {
      wires[`reply ${node}`] = kind;
    }
  }
  return { seen, wires };
}

// The way the dot moves between two steps.
function wayBetween({ steps, home }: Flow, step: number): Point[] {
  const from = nodeX(steps[step - 1].node);
  const to = nodeX(steps[step].node);
  if (to > from) return [[from, THERE], [to, THERE]];
  if (steps[step].node === home) return [[from, 190], [from, SHELF], [to, SHELF], [to, 190]];
  return [[from, BACK], [to, BACK]];
}

function travel(dot: SVGGElement, way: Point[]) {
  const lengths = way.map(([x, y], i) => (i ? Math.hypot(x - way[i - 1][0], y - way[i - 1][1]) : 0));
  const total = lengths.reduce((a, b) => a + b);
  let done = 0;
  dot.animate(
    way.map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: (done += lengths[i]) / total })),
    { duration: way.length > 2 ? 1500 : 900, easing: EASE },
  );
}

type WireProps = { d: string; head?: string; kind?: Kind };

function Wire({ d, head, kind }: WireProps) {
  return (
    <g className={`wire ${kind ?? ""}`}>
      <path d={d} />
      {head ? <path className="head" d={head} /> : null}
    </g>
  );
}

function Wires({ flow, wires }: { flow: Flow; wires: Record<string, Kind> }) {
  const { nodes, home, exits, replies } = flow;
  const homeX = nodeX(home);
  const lastExit = exits[exits.length - 1][0];
  return (
    <>
      {nodes.slice(1).map((_, n) => {
        const tip = nodeX(n + 1) - HALF_NODE - 1;
        return (
          <Wire
            key={n}
            d={`M${nodeX(n) + HALF_NODE} ${THERE}H${tip - 6}`}
            head={`M${tip - 8} ${THERE - 4}L${tip} ${THERE}L${tip - 8} ${THERE + 4}Z`}
            kind={wires[`next ${n}`]}
          />
        );
      })}
      {replies.map((n) => {
        const tip = nodeX(n) + HALF_NODE + 1;
        return (
          <Wire
            key={n}
            d={`M${nodeX(n + 1) - HALF_NODE} ${BACK}H${tip + 6}`}
            head={`M${tip + 8} ${BACK - 4}L${tip} ${BACK}L${tip + 8} ${BACK + 4}Z`}
            kind={wires[`reply ${n}`]}
          />
        );
      })}
      {exits.map(([n]) => (
        <Wire key={n} d={`M${nodeX(n)} ${BOTTOM}V${SHELF}`} kind={wires[`exit ${n}`]} />
      ))}
      {Array.from({ length: lastExit - home }, (_, i) => lastExit - i).map((n) => (
        <Wire key={n} d={`M${nodeX(n)} ${SHELF}H${nodeX(n - 1)}`} kind={wires[`shelf ${n}`]} />
      ))}
      <Wire
        d={`M${homeX} ${SHELF}V${BOTTOM + 7}`}
        head={`M${homeX - 4} ${BOTTOM + 9}L${homeX} ${BOTTOM + 1}L${homeX + 4} ${BOTTOM + 9}Z`}
        kind={wires.home}
      />
    </>
  );
}

type NodeProps = { node: FlowNode; x: number; state: string; onOpen: (id: FlowId) => void };

function Node({ node: { name, sub, icon, opens }, x, state, onOpen }: NodeProps) {
  const content = (
    <>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        {ICONS[icon]}
      </svg>
      <span>
        <b>{name}</b>
        <br />
        {sub}
        {opens ? <span className="see">See inside</span> : null}
      </span>
    </>
  );
  const props = { className: `node ${state}`, style: { left: units(x - HALF_NODE) } };
  return opens ? (
    <button type="button" {...props} onClick={() => onOpen(opens)}>
      {content}
    </button>
  ) : (
    <div {...props}>{content}</div>
  );
}

type FlowDiagramProps = { id: FlowId; step: number; onOpen: (id: FlowId) => void };

// Draws a flow and shows how far the request has come.
export function FlowDiagram({ id, step, onOpen }: FlowDiagramProps) {
  const flow = FLOWS[id];
  const { nodes, home, exits, footnote, steps } = flow;
  const { node, kind, tag, text } = steps[step];
  const { seen, wires } = trace(flow, step);
  const width = nodes.length * 170 + 30;
  const x = nodeX(node);
  const dotY = kind === "req" ? THERE : node === home ? 190 : BACK;

  const box = useRef<HTMLDivElement>(null);
  const dot = useRef<SVGGElement>(null);
  const previous = useRef({ id, step });

  useLayoutEffect(() => {
    const was = previous.current;
    previous.current = { id, step };
    if (was.id === id && was.step === step) return;
    // The button that opened or closed a flow is gone now, so the keyboard continues from the diagram.
    if (was.id !== id) box.current!.focus({ preventScroll: true });
    else if (step === was.step + 1 && !prefersStill()) travel(dot.current!, wayBetween(FLOWS[id], step));
    // On a small screen the diagram scrolls sideways; keep the current node in sight.
    const { scrollWidth, clientWidth } = box.current!;
    const left = (x / width) * scrollWidth - clientWidth / 2;
    box.current!.scrollTo({ left, behavior: prefersStill() ? "auto" : "smooth" });
  }, [id, step, x, width]);

  return (
    <div className="diagram" ref={box} tabIndex={0} role="group" aria-label="Request flow diagram">
      <div key={id} className={`stage ${id}`} style={{ "--w": width } as CSSProperties}>
        <svg viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
          <Wires flow={flow} wires={wires} />
          {exits.map(([n, status]) => (
            <g key={n} className={`status ${wires[`exit ${n}`] ?? ""}`}>
              <rect x={nodeX(n) - 26} y={246} width={52} height={26} rx={13} />
              <text x={nodeX(n)} y={263}>
                {status}
              </text>
            </g>
          ))}
          <g ref={dot} className={`dot ${kind}`} style={{ transform: `translate(${x}px, ${dotY}px)` }}>
            <circle className="ring" r={11} />
            <circle r={6} />
          </g>
        </svg>
        {nodes.map((n, i) => (
          <Node
            key={n.name}
            node={n}
            x={nodeX(i)}
            state={i === node ? `now ${kind}` : seen[i] ? `seen ${seen[i]}` : ""}
            onOpen={onOpen}
          />
        ))}
        <div className={`tag ${kind}`} style={{ left: units(x) }}>
          {tag}
        </div>
        <p className="footnote">{footnote ?? text}</p>
        <div className="legend">
          <span className="req">Request</span>
          <span className="ok">Response</span>
          <span className="bad">Error</span>
        </div>
      </div>
    </div>
  );
}
