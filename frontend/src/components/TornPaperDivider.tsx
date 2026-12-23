interface TornPaperDividerProps {
  fill?: string;
  flip?: boolean;
  className?: string;
}

export function TornPaperDivider({
  fill = "var(--bg-frost)",
  flip = false,
  className = "",
}: TornPaperDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none ${
        flip ? "rotate-180" : ""
      } ${className}`}
    >
      <svg
        viewBox="0 0 1440 36"
        preserveAspectRatio="none"
        className="block h-5 w-full sm:h-7"
      >
        <path
          d="M0,18 L34,6 L68,22 L104,9 L142,24 L180,8 L216,20 L254,5 L292,23 L332,9 L370,25 L410,7 L448,21 L486,6 L526,24 L564,10 L604,22 L642,5 L680,24 L720,8 L758,21 L798,6 L836,24 L876,9 L914,22 L954,5 L992,23 L1032,8 L1070,24 L1110,7 L1148,22 L1188,6 L1226,24 L1266,9 L1304,21 L1344,7 L1382,23 L1418,10 L1440,18 L1440,36 L0,36 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
