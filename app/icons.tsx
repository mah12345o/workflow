import type { ReactNode } from "react";

// Line icons for the nodes, drawn in a 24 x 24 box.
export const ICONS = {
  react: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  gateway: (
    <>
      <rect x="10" y="3" width="4" height="18" rx="1.5" />
      <path d="M2 12h7M6.5 9.5 9 12l-2.5 2.5M14 6h7M14 12h7M14 18h7" />
    </>
  ),
  layers: <path d="M12 3 2.5 7.5 12 12l9.5-4.5zM2.5 12 12 16.5l9.5-4.5M2.5 16.5 12 21l9.5-4.5" />,
  lock: (
    <>
      <rect x="4" y="10.5" width="16" height="10.5" rx="2" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2" />
    </>
  ),
  checklist: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 13l2 2 4-4.5" />
    </>
  ),
  sliders: (
    <>
      <path d="M3 8h10M19 8h2M3 16h2M11 16h10" />
      <circle cx="16" cy="8" r="2.6" />
      <circle cx="8" cy="16" r="2.6" />
    </>
  ),
  cube: <path d="M12 2.5 20 7v10l-8 4.5L4 17V7zM4 7l8 4.5L20 7M12 11.5v10" />,
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="2.8" />
      <path d="M4 5v14c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8V5M4 12c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8" />
    </>
  ),
  browser: <path d="M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" />,
  fork: <path d="M12 21V11M12 11 5 5M12 11l7-6M5 9V5h4M15 5h4v4" />,
  swap: <path d="M3 8h17M16 4l4 4-4 4M21 16H4M8 12l-4 4 4 4" />,
  server: <path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01" />,
  search: <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21" />,
  list: <path d="M9 6h12M9 12h12M9 18h12M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" />,
  addPage: <path d="M5 3h14v18H5zM12 8v8M8 12h8" />,
  decision: <path d="M12 3l9 9-9 9-9-9zM9 12h6M13 10l2 2-2 2" />,
  key: <path d="M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 12l9-9M16 7l3 3" />,
  user: <path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0" />,
  folder: <path d="M3 5.5h6l2 2.5h10V19H3zM8 13.5h8" />,
  card: <path d="M3 6h18v13H3zM3 10h18M15 15h3" />,
  percent: (
    <path d="M19 5 5 19M7 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  pencil: <path d="M4 20h4L20 8l-4-4L4 16zM13 7l4 4" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;
