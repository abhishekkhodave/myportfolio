/** Decorative constellation background for the Intro page — a fixed,
 *  deterministic set of nodes connected by thin lines, matching the
 *  template's network-graphic hero. Pure SVG (no canvas/animation
 *  library), so it costs nothing at runtime and never depends on window
 *  size at render time like a canvas redraw loop would. aria-hidden
 *  since it is purely decorative. */
const NODES = [
  [78, 10], [92, 18], [86, 30], [70, 24], [60, 14], [95, 42], [82, 48],
  [68, 44], [58, 34], [48, 20], [40, 10], [30, 16], [20, 8], [12, 20],
  [22, 30], [36, 36], [50, 46], [64, 58], [78, 64], [90, 60], [96, 72],
  [84, 80], [70, 74], [56, 66], [42, 58], [30, 50], [16, 44], [8, 56],
  [18, 68], [32, 76], [46, 82], [60, 90], [74, 94], [88, 90],
]

const EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [5, 6], [6, 7], [7, 3],
  [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 8],
  [8, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 5], [19, 20],
  [20, 21], [21, 22], [22, 17], [22, 23], [23, 24], [24, 25], [25, 26],
  [26, 27], [27, 28], [28, 16], [28, 29], [29, 30], [30, 31], [31, 32],
  [32, 33], [21, 33], [15, 24], [9, 14],
]

export default function NetworkGraphic({ className = '' }) {
  return (
    <svg
      className={`network-graphic ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={NODES[a][0]} y1={NODES[a][1]}
          x2={NODES[b][0]} y2={NODES[b][1]}
        />
      ))}
      {NODES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 0.9 : 0.5} />
      ))}
    </svg>
  )
}
