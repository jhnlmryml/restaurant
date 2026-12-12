import type { CSSProperties } from "react";
import Image from "next/image";

// Stem position (viewport percentages), width, and resting angle.
const foliage = [
  ["long-dark", -3, 1, 28, 24], ["young-sage", 7, -4, 19, 67],
  ["curved-olive", -5, 10, 19, 43], ["broad-olive", 103, -2, 25, 144],
  ["slender-forest", 104, 9, 17, 112], ["broad-olive", -3, 99, 25, -47],
  ["young-sage", 5, 104, 17, -70], ["long-dark", 102, 98, 28, 213],
  ["curved-olive", 94, 104, 21, 244], ["slender-forest", 105, 86, 17, 198],
] as const;

function Logo() {
  return (
    <svg className="intro-logo" viewBox="0 0 2011 1286" overflow="visible" aria-hidden="true">
      <defs>
        <clipPath id="sun-horizon" clipPathUnits="userSpaceOnUse"><rect width="2011" height="601" /></clipPath>
        <clipPath id="bowl-entry" clipPathUnits="userSpaceOnUse">
          <rect x="-400" width="2811" height="1286" />
        </clipPath>
        <mask id="leaf-reveal" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
          x="0" y="0" width="2011" height="1286">
          <path className="ink-leaf" d="M954 1400C954 1350 950 1310 955.289 1279.24C953 1249 971 1106 1451 899C1948 685 1965 487 1963.76 450.017" pathLength="1"
            fill="none" stroke="white" strokeWidth="210" strokeLinecap="round" />
        </mask>
      </defs>
      <g clipPath="url(#sun-horizon)">
        <path className="intro-sun" d="M1560 600C1560 521.207 1544.48 443.185 1514.33 370.39C1484.17 297.595 1439.98 231.451 1384.26 175.736C1328.55 120.021 1262.41 75.8251 1189.61 45.6723C1116.81 15.5195 1038.79 -3.44416e-06 960 0C881.207 3.44416e-06 803.185 15.5195 730.39 45.6723C657.595 75.8251 591.451 120.021 535.736 175.736C480.021 231.451 435.825 297.595 405.672 370.39C375.519 443.185 360 521.207 360 600L960 600H1560Z" fill="#B75B36" />
      </g>
      <g clipPath="url(#bowl-entry)">
        <g className="intro-bowl-position">
          <path className="intro-bowl" d="M1921 646H0C0 646 257.5 1266.71 960.5 1274.92C1663.5 1283.13 1921 646 1921 646Z" fill="#41472A" />
        </g>
      </g>
      <g className="intro-logo-leaf">
        <path mask="url(#leaf-reveal)" d="M955.289 1279.24C949.626 1241 945.957 1037.14 1445.35 806.127C1928.7 582.531 1962.94 478.162 1963.76 455.059C1963.53 451.754 1963.28 450.017 1963.28 450.017C1963.28 450.017 1963.89 451.657 1963.76 455.059C1966.72 496.674 1968.02 787.022 1456.75 991.763C996.851 1175.93 956.098 1257.25 955.289 1279.24C955.914 1283.46 956.563 1285.66 956.563 1285.66C956.563 1285.66 955.127 1283.64 955.289 1279.24Z" fill="#B99A55" />
      </g>
    </svg>
  );
}

export default function Intro() {
  return (
    <div className="intro-scene">
      {foliage.map(([leaf, x, y, width, angle]) => (
        <span key={x + ":" + y} aria-hidden="true" className="intro-sprig"
          style={{ left: x + "%", top: y + "%", "--size": width, "--angle": angle + "deg" } as CSSProperties}>
          <Image src={`/intro/leaf-${leaf}.svg`} alt="" width={500} height={250} loading="eager" />
        </span>
      ))}
      <div className="intro-lockup">
        <Logo />
        <h2 className="intro-name">Saloob</h2>
        <p className="intro-subtext text-gold" role="img">FILIPINO KITCHEN & TABLE</p>
      </div>
    </div>
  );
}
