import React from "react";

export type MascotMood = "happy" | "waving" | "cheering" | "thinking";

interface NumitaMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export function NumitaMascot({
  mood = "happy",
  size = 96,
  className = "",
}: NumitaMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mascota Numita"
    >
      {/* Soft warm halo */}
      <circle cx="60" cy="62" r="48" fill="#FEF6E4" />

      {/* Body - friendly rounded sun-drop / hand-heart character */}
      <path
        d="M60 18C83.5 18 100 35.5 100 60C100 84.5 83.5 102 60 102C36.5 102 20 84.5 20 60C20 35.5 36.5 18 60 18Z"
        fill="#E85D3F"
      />
      {/* Warm sunlit belly highlight */}
      <ellipse cx="60" cy="75" rx="24" ry="18" fill="#FF8C6B" opacity="0.45" />

      {/* Little top sprout / sunbeam crest */}
      <path
        d="M54 20C54 12 60 8 60 8C60 8 66 12 66 20"
        stroke="#F4A925"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="23" r="4" fill="#F4A925" />
      <circle cx="76" cy="23" r="4" fill="#F4A925" />

      {/* Left hand */}
      {mood === "waving" || mood === "cheering" ? (
        <g>
          <path
            d="M22 58C13 52 10 42 15 36C19 31 26 35 28 44"
            fill="#F4A925"
            stroke="#1E242B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="15" cy="36" r="4.5" fill="#F4A925" />
        </g>
      ) : (
        <ellipse
          cx="19"
          cy="66"
          rx="8"
          ry="6"
          transform="rotate(-18 19 66)"
          fill="#F4A925"
        />
      )}

      {/* Right hand */}
      {mood === "cheering" ? (
        <g>
          <path
            d="M98 58C107 52 110 42 105 36C101 31 94 35 92 44"
            fill="#F4A925"
            stroke="#1E242B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="105" cy="36" r="4.5" fill="#F4A925" />
        </g>
      ) : mood === "thinking" ? (
        <ellipse
          cx="82"
          cy="72"
          rx="8"
          ry="6"
          transform="rotate(20 82 72)"
          fill="#F4A925"
        />
      ) : (
        <ellipse
          cx="101"
          cy="66"
          rx="8"
          ry="6"
          transform="rotate(18 101 66)"
          fill="#F4A925"
        />
      )}

      {/* Face */}
      {/* Cheeks */}
      <ellipse cx="38" cy="64" rx="6" ry="3.8" fill="#F4A925" opacity="0.65" />
      <ellipse cx="82" cy="64" rx="6" ry="3.8" fill="#F4A925" opacity="0.65" />

      {/* Eyes */}
      {mood === "cheering" ? (
        <>
          <path
            d="M41 54C43 49 49 49 51 54"
            stroke="#1E242B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M69 54C71 49 77 49 79 54"
            stroke="#1E242B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="46" cy="54" r="5" fill="#1E242B" />
          <circle cx="48" cy="52" r="1.8" fill="#FFFFFF" />
          <circle cx="74" cy="54" r="5" fill="#1E242B" />
          <circle cx="76" cy="52" r="1.8" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth */}
      {mood === "thinking" ? (
        <path
          d="M54 67C58 65 63 65 67 67"
          stroke="#1E242B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ) : mood === "cheering" ? (
        <path
          d="M49 63C52 73 68 73 71 63Z"
          fill="#1E242B"
        />
      ) : (
        <path
          d="M50 64C53.5 70 66.5 70 70 64"
          stroke="#1E242B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Sparkles for cheering */}
      {mood === "cheering" && (
        <>
          <circle cx="24" cy="22" r="3.5" fill="#2B8A6E" />
          <circle cx="96" cy="20" r="3" fill="#2B8A6E" />
        </>
      )}
    </svg>
  );
}
