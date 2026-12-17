interface Props {
  size?: number;
  className?: string;
  spinning?: boolean;
  accentDot?: boolean;
}

/**
 * Signature ORBIT vector geometry: concentric orbital trajectories with a single
 * precision satellite node. Used selectively in Hero, Checkout processing, and Success.
 */
export default function OrbitalMark({
  size = 420,
  className = "",
  spinning = true,
  accentDot = true,
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Outer dashed trajectory */}
      <g
        className={spinning ? "orbit-spin-slow origin-center" : ""}
        style={{ transformOrigin: "200px 200px" }}
      >
        <circle
          cx="200"
          cy="200"
          r="186"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        {accentDot && <circle cx="200" cy="14" r="4.5" fill="#FF542E" />}
      </g>

      {/* Tilted elliptical orbit */}
      <g
        className={spinning ? "orbit-spin-reverse origin-center" : ""}
        style={{ transformOrigin: "200px 200px" }}
      >
        <ellipse
          cx="200"
          cy="200"
          rx="168"
          ry="84"
          transform="rotate(-24 200 200)"
          stroke="currentColor"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
        {accentDot && <circle cx="352" cy="132" r="3" fill="#F5F2EB" fillOpacity="0.8" />}
      </g>

      {/* Inner precision ring */}
      <circle cx="200" cy="200" r="112" stroke="#FF542E" strokeOpacity="0.32" strokeWidth="1" />
    </svg>
  );
}
