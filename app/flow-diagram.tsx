import { EDGES, NODES, type Edge, type NodeId, type Step } from "./flow-data";

type Layout = "wide" | "narrow";

const VIEW_BOX = { wide: "10 25 1160 435", narrow: "0 0 400 840" };

// Half the width and half the height of each shape.
const HALF_SIZE = {
  wide: { pill: [66, 32], box: [70, 32], diamond: [76, 52], cylinder: [68, 42] },
  narrow: { pill: [58, 32], box: [76, 32], diamond: [82, 52], cylinder: [68, 42] },
};

const GAP = 4; // between an arrowhead and the shape it points to

function place(id: NodeId, layout: Layout) {
  const [x, y] = NODES[id][layout];
  const [w, h] = HALF_SIZE[layout][NODES[id].shape];
  return { x, y, w, h };
}

function Arrow({ edge, layout, lit }: { edge: Edge; layout: Layout; lit: boolean }) {
  const a = place(edge.from, layout);
  const b = place(edge.to, layout);
  const startGap = edge.twoWay ? GAP : 0;
  let d: string;
  let labelX = 0;
  let labelY = 0;

  if (edge.to === "react") {
    // Responses share one line back: under the wide diagram, or up the right side of the narrow one.
    d =
      layout === "wide"
        ? `M${a.x} ${a.y + a.h}V440H${b.x}V${b.y + b.h + GAP}`
        : `M${a.x + a.w} ${a.y}H386V${b.y}H${b.x + b.w + GAP}`;
  } else if (a.y === b.y) {
    const start = a.x + a.w + startGap;
    const end = b.x - b.w - GAP;
    d = `M${start} ${a.y}H${end}`;
    labelX = (start + end) / 2;
    labelY = a.y - 12;
  } else {
    const start = a.y + a.h + startGap;
    const end = b.y - b.h - GAP;
    d = `M${a.x} ${start}V${end}`;
    labelX = layout === "wide" ? a.x : a.x + 38;
    labelY = (start + end) / 2 + 4;
  }

  const head = `url(#arrow-${layout})`;
  return (
    <>
      <path
        className={lit ? "edge on" : "edge"}
        d={d}
        markerStart={edge.twoWay ? head : undefined}
        markerEnd={head}
      />
      {edge.label ? (
        <text className="label" x={labelX} y={labelY}>
          {edge.label}
        </text>
      ) : null}
    </>
  );
}

function Shape({ id, layout }: { id: NodeId; layout: Layout }) {
  const { x, y, w, h } = place(id, layout);
  const { shape, color } = NODES[id];

  if (shape === "diamond") {
    return <path className="shape" fill={color} d={`M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}L${x} ${y + h}Z`} />;
  }
  if (shape === "cylinder") {
    const top = y - h + 9;
    const bottom = y + h - 9;
    return (
      <>
        <path className="shape" fill={color} d={`M${x - w} ${top}V${bottom}A${w} 9 0 0 0 ${x + w} ${bottom}V${top}`} />
        <ellipse className="shape" fill={color} cx={x} cy={top} rx={w} ry={9} />
      </>
    );
  }
  return (
    <rect
      className="shape"
      fill={color}
      x={x - w}
      y={y - h}
      width={2 * w}
      height={2 * h}
      rx={shape === "pill" ? h : 5}
    />
  );
}

function Node({ id, layout, on, now }: { id: NodeId; layout: Layout; on: boolean; now: boolean }) {
  const { x, y } = place(id, layout);
  const { shape, title, subtitle } = NODES[id];
  const textY = shape === "cylinder" ? y + 6 : y;
  return (
    <g className={`node${on ? " on" : ""}${now ? " now" : ""}`}>
      <Shape id={id} layout={layout} />
      <text x={x} y={textY - 3}>
        {title}
      </text>
      <text className="subtitle" x={x} y={textY + 15}>
        {subtitle}
      </text>
    </g>
  );
}

// Draws the whole flow and lights up the path taken by the given steps.
export function FlowDiagram({ layout, steps }: { layout: Layout; steps: Step[] }) {
  const current = steps[steps.length - 1].node;
  const visited = new Set(steps.map((step) => step.node));
  const stops = steps.flatMap(({ skips, node }) => (skips ? [skips, node] : [node]));
  const isLit = ({ from, to }: Edge) =>
    stops.some((stop, i) => (stop === to && stops[i - 1] === from) || (stop === from && stops[i - 1] === to));

  // Responses share one line back to React, so the lit one goes last, on top of the others.
  const isLitResponse = (edge: Edge) => edge.to === "react" && isLit(edge);
  const edges = [...EDGES].sort((a, b) => Number(isLitResponse(a)) - Number(isLitResponse(b)));

  return (
    <svg
      className={layout}
      viewBox={VIEW_BOX[layout]}
      role="img"
      aria-label="React se request middleware, auth, validation, controller aur model se MySQL tak jaati hai; har response React ko wapas milta hai"
    >
      <defs>
        <marker
          id={`arrow-${layout}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="9"
          markerHeight="9"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" fill="#ddd" />
        </marker>
      </defs>
      {edges.map((edge) => (
        <Arrow key={`${edge.from}-${edge.to}`} edge={edge} layout={layout} lit={isLit(edge)} />
      ))}
      {layout === "wide" ? (
        <text className="label" x={285} y={445}>
          response wapas React ko
        </text>
      ) : null}
      {(Object.keys(NODES) as NodeId[]).map((id) => (
        <Node key={id} id={id} layout={layout} on={visited.has(id)} now={id === current} />
      ))}
    </svg>
  );
}
