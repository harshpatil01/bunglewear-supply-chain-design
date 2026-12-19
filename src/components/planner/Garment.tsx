// Original illustration of the fictional solar-module shirt.
export function Garment() {
  return (
    <svg className="garment" viewBox="0 0 510 306" aria-hidden="true">
      <defs>
        <linearGradient id="fabric" x2="1" y2=".6">
          <stop stopColor="#557b65" />
          <stop offset=".5" stopColor="#426653" />
          <stop offset="1" stopColor="#2b5142" />
        </linearGradient>
        <linearGradient id="solar" x2=".8" y2="1">
          <stop stopColor="#263c53" />
          <stop offset="1" stopColor="#18232f" />
        </linearGradient>
        <pattern id="cells" width="13" height="10" patternUnits="userSpaceOnUse">
          <rect width="12" height="9" rx="1" fill="#46617e" stroke="#88adc3" strokeWidth=".7" />
        </pattern>
        <g id="leaf">
          <path d="M0 0Q-16-47 32-76Q52-20 0 0" fill="#8ca17e" />
          <path d="M0 0L26-61" stroke="#587256" fill="none" strokeWidth="2" />
        </g>
      </defs>
      <circle cx="266" cy="155" r="141" fill="#f3bd83" />
      <circle
        cx="266"
        cy="155"
        r="129"
        stroke="#ffedd0"
        strokeDasharray="3 7"
        fill="none"
        strokeWidth="2"
      />
      <path
        d="M55 275Q131 260 121 132M417 268Q361 201 431 118"
        fill="none"
        stroke="#577459"
        strokeWidth="4"
      />
      <use href="#leaf" transform="translate(114 219) rotate(-78) scale(1.2)" />
      <use href="#leaf" transform="translate(117 199) rotate(15)" />
      <use href="#leaf" transform="translate(120 163) rotate(-54)" />
      <use href="#leaf" transform="translate(394 226) rotate(26) scale(1.3)" />
      <use href="#leaf" transform="translate(403 166) rotate(21)" />
      <use href="#leaf" transform="translate(417 140) rotate(-17)" />
      <ellipse cx="259" cy="285" rx="186" ry="9" fill="#604020" opacity=".11" />
      <g transform="rotate(-8 260 145)">
        <path d="M233 45q30 10 60 0l38 23-58 52-78-52Z" fill="#1e4232" />
        <path d="M252 62h21v12h-21Z" fill="#d3d5bb" />
        <path
          d="M226 41q5 38 36 38t36-38l54 18 59 59-46 44-27-23 6 129q-82 14-164 0l6-129-27 23-46-44 59-59Z"
          fill="url(#fabric)"
        />
        <path
          d="M226 41q5 38 36 38t36-38M121 110l46 44m190 0 46-44"
          fill="none"
          stroke="#2e4e3e"
          strokeWidth="6"
        />
        <path
          d="M172 59q19 32 14 80M352 59q-19 32-14 80M180 259q82 14 164 0"
          fill="none"
          stroke="#8dad95"
          strokeDasharray="3 3"
          strokeWidth="1.5"
        />
        <path
          d="M186 134l-29-47 20 53-18 22ZM338 134l29-47-20 53 18 22ZM186 140l15 85-20 24ZM338 140l-25 104 31 16Z"
          opacity=".21"
          fill="#0b3026"
        />
        <g transform="translate(274 104)">
          <rect
            width="54"
            height="65"
            rx="6"
            fill="#203932"
            stroke="#879b86"
            strokeDasharray="3 3"
          />
          <rect x="4" y="4" width="46" height="56" rx="4" fill="url(#solar)" />
          <rect x="8" y="9" width="38" height="49" fill="url(#cells)" />
          <path d="M7 9h30L7 43Z" fill="white" opacity=".14" />
        </g>
        <path d="M209 120q14 1 17-16-17 1-17 16m0 0q1-14-12-15 0 14 12 15" fill="#ecdcac" />
        <rect x="320" y="253" width="16" height="20" rx="2" fill="#ecb470" />
      </g>
      <g transform="translate(379 40) rotate(14)">
        <path d="M0 0h48l12 16v68H-12V16Z" fill="#fffae9" stroke="#e1c49e" strokeWidth="1.5" />
        <circle cx="24" cy="12" r="4" fill="#c9956c" />
        <path d="M24 13Q46-28 1-20T-42 33" stroke="#996448" strokeWidth="2" fill="none" />
        <circle cx="24" cy="49" r="11" fill="#f4a54b" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M24 34v-6"
            stroke="#c26b38"
            strokeWidth="2"
            transform={"rotate(" + i * 30 + " 24 49)"}
          />
        ))}
      </g>
      <g transform="translate(48 233) rotate(-12)">
        <rect width="105" height="30" rx="11" fill="#bb774c" />
        <rect y="-9" width="105" height="30" rx="11" fill="#ffaa65" />
        <rect x="7" y="-30" width="100" height="26" rx="11" fill="#fcf1d8" />
        <rect x="1" y="-51" width="108" height="23" rx="11" fill="#8aa89b" />
        <path d="M14-35h80M21-12h70M9 13h78" stroke="#354e3e" opacity=".3" strokeWidth="2" />
      </g>
    </svg>
  );
}
