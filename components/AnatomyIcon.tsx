"use client";

/**
 * Schematic anatomy icons for onboarding. Lateral-view ankle silhouette
 * with bones suggested by interior lines. Coral highlights mark either
 * an anatomical landmark (a dot + halo) or an injury zone (a soft blob).
 */

type SvgProps = { className?: string };

const STROKE = "#0b1220";
const SKIN = "#f4ecd8";
const BONE = "#d8d2c1";
const CORAL = "#ff5c47";
const CORAL_SOFT = "#ff7a6b";

function Base({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
    >
      {children}
    </svg>
  );
}

/* -------- Shared anatomy primitives -------- */

function LegFootLateral() {
  return (
    <g
      stroke={STROKE}
      strokeOpacity="0.55"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Leg (calf tapering to ankle) */}
      <path
        d="M40 6 Q39 5 41 5 L59 5 Q61 5 60 6 L60 50 Q60 58 56 62 L52 64 L40 64 Q39 60 39 56 Z"
        fill={SKIN}
      />
      {/* Lateral malleolus bump (outer ankle bone) */}
      <path
        d="M56 56 Q62 58 62 62 Q62 65 58 65 Q55 65 54 62 Z"
        fill={BONE}
      />
      {/* Foot dorsum (top) + heel + sole */}
      <path
        d="M52 64 L40 64 Q24 64 14 68 Q6 72 6 76 Q6 80 10 81 L66 81 Q74 81 76 76 Q76 70 70 66 Q66 64 60 64 Z"
        fill={SKIN}
      />
      {/* Heel curve accent */}
      <path
        d="M66 81 Q74 80 76 75"
        fill="none"
      />
      {/* Toes hint */}
      <path d="M14 76 L20 76 M22 77 L28 77 M30 78 L36 78" />
      {/* Bones: tibia (anterior) and fibula (posterior) */}
      <line x1="46" y1="8" x2="46" y2="56" stroke={BONE} strokeWidth="2.5" />
      <line x1="54" y1="8" x2="54" y2="54" stroke={BONE} strokeWidth="2.5" />
    </g>
  );
}

function LegFootMedial() {
  // Same drawing mirrored horizontally — foot points to the right.
  return (
    <g transform="translate(100,0) scale(-1,1)">
      <LegFootLateral />
    </g>
  );
}

function HighlightDot({
  cx,
  cy,
  r = 5,
}: {
  cx: number;
  cy: number;
  r?: number;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 2.2} fill={CORAL} fillOpacity="0.18" />
      <circle cx={cx} cy={cy} r={r * 1.4} fill={CORAL} fillOpacity="0.32" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={CORAL}
        stroke="#fff"
        strokeWidth="1.2"
      />
    </g>
  );
}

function HighlightBlob({
  cx,
  cy,
  rx,
  ry,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx * 1.4} ry={ry * 1.4} fill={CORAL_SOFT} fillOpacity="0.22" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={CORAL} fillOpacity="0.55" />
    </g>
  );
}

/* -------- Injury type icons -------- */

export function LateralSprainIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Lateral ankle sprain — outer ankle ligaments">
      <LegFootLateral />
      {/* Highlight the ATFL/CFL zone — small ligament fans below the malleolus */}
      <HighlightBlob cx={62} cy={66} rx={9} ry={5} />
      <path
        d="M58 60 L66 70 M58 62 L70 68"
        stroke={CORAL}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </Base>
  );
}

export function HighAnkleSprainIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="High ankle (syndesmotic) sprain">
      <LegFootLateral />
      {/* Highlight the tibiofibular syndesmosis — above the joint line */}
      <HighlightBlob cx={50} cy={36} rx={9} ry={12} />
      <path
        d="M46 26 L54 26 M46 36 L54 36 M46 46 L54 46"
        stroke={CORAL}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </Base>
  );
}

export function PostSurgicalIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Post-surgical or fracture — in a boot">
      <LegFootLateral />
      {/* CAM walker boot outline around the foot + lower leg */}
      <g
        stroke={CORAL}
        strokeWidth="1.8"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M34 18 L34 64 Q34 86 50 86 L78 86 Q82 86 82 82 L82 70 Q82 64 76 62" />
        <path d="M34 30 L66 30 M34 42 L66 42 M34 54 L66 54" strokeDasharray="3 3" />
      </g>
      {/* Surgical mark */}
      <path
        d="M59 58 L67 64"
        stroke={CORAL}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M60 60 L61 59 M62 62 L63 61 M64 64 L65 63"
        stroke={CORAL}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </Base>
  );
}

/* -------- Ottawa Ankle Rules landmark icons -------- */

export function OttawaLateralMalleolusIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Outer ankle bone (lateral malleolus)">
      <LegFootLateral />
      <HighlightDot cx={59} cy={62} />
    </Base>
  );
}

export function OttawaMedialMalleolusIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Inner ankle bone (medial malleolus)">
      <LegFootMedial />
      <HighlightDot cx={41} cy={62} />
    </Base>
  );
}

export function OttawaNavicularIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Navicular — top of midfoot arch">
      <LegFootMedial />
      <HighlightDot cx={62} cy={66} />
      <path
        d="M62 56 L62 60"
        stroke={CORAL}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </Base>
  );
}

export function OttawaFifthMetatarsalIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Base of the 5th metatarsal — outside midfoot">
      <LegFootLateral />
      <HighlightDot cx={36} cy={70} />
      <path
        d="M36 60 L36 64"
        stroke={CORAL}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </Base>
  );
}

export function OttawaWeightBearingIcon({ className }: SvgProps) {
  return (
    <Base className={className} label="Walking four steps">
      <g
        fill={SKIN}
        stroke={STROKE}
        strokeOpacity="0.55"
        strokeWidth="1.2"
      >
        {/* 4 small footprints in a trail */}
        <ellipse cx="20" cy="28" rx="8" ry="11" />
        <ellipse cx="42" cy="50" rx="8" ry="11" transform="rotate(-12 42 50)" />
        <ellipse cx="62" cy="68" rx="8" ry="11" transform="rotate(8 62 68)" />
        <ellipse cx="82" cy="86" rx="8" ry="11" transform="rotate(-6 82 86)" />
      </g>
      <g fill={CORAL} fontFamily="ui-sans-serif, system-ui" fontWeight="700">
        <text x="16" y="32" fontSize="10">1</text>
        <text x="38" y="54" fontSize="10">2</text>
        <text x="58" y="72" fontSize="10">3</text>
        <text x="78" y="90" fontSize="10">4</text>
      </g>
    </Base>
  );
}
