"use client";

import { useEffect, useRef } from "react";

// The three destination outlines follow the supplied full-color Climatrix artwork.
const outlines = [
  "M29,32 32,33 34,36 36,36 38,39 40,39 42,42 46,42 48,40 51,25 53,23 56,23 56,22 112,22 112,24 110,24 107,27 107,29 103,32 101,37 99,38 96,47 67,48 67,49 61,50 61,51 55,53 54,55 52,55 44,63 44,65 42,66 40,72 39,72 38,78 37,78 36,90 37,90 37,97 38,97 39,103 40,103 42,109 44,110 44,112 53,121 55,121 56,123 60,124 60,125 66,126 66,127 71,127 71,128 124,128 124,143 123,143 123,148 122,148 122,151 121,151 120,155 56,155 51,151 50,144 49,144 49,141 48,141 48,137 46,135 41,136 40,138 36,139 35,141 33,141 30,144 26,144 10,128 9,124 10,124 11,120 13,119 13,117 15,116 15,114 17,113 18,107 1,102 1,100 0,100 0,77 3,74 15,71 19,68 18,64 15,62 15,60 9,54 9,50 25,33Z",
  "M131,116 130,116 129,110 128,110 126,104 124,103 124,101 123,101 122,97 120,96 119,92 117,91 114,83 112,82 106,68 105,68 104,60 103,60 104,47 105,47 105,44 106,44 109,36 114,31 114,29 123,21 124,21 123,28 124,28 124,38 125,38 125,43 126,43 126,46 127,46 128,53 130,55 130,58 131,58 138,74 142,78 143,82 145,83 148,91 149,91 151,100 152,100 152,105 153,105 153,125 152,125 151,132 149,134 149,137 147,138 146,142 143,144 143,146 140,149 138,149 136,152 129,155 131,147 132,147 132,142 133,142 133,125 132,125Z",
  "M139,20 140,16 145,11 145,9 152,2 155,1 155,17 156,17 156,22 157,22 157,26 158,26 159,32 160,32 160,35 162,37 162,40 163,40 168,52 169,52 169,54 173,58 174,62 176,63 179,71 180,71 180,74 182,76 182,79 183,79 183,83 184,83 185,104 184,104 184,109 183,109 182,115 181,115 179,121 177,122 177,124 174,126 174,128 163,136 161,136 161,133 162,133 162,129 163,129 163,125 164,125 163,99 162,99 161,93 160,93 156,83 154,82 152,76 150,75 148,69 146,68 143,60 141,59 138,51 137,51 136,46 135,46 134,32 135,32 136,24Z",
];
const plans = [
  "M8 20H111V10H179V100H149V142H67V131H8Z",
  "M39 46H103V55H65V102H57V54H39Z",
  "M122 38H153V83H134V112H125V75H145V47H122Z",
];
const colors = ["#101316", "#de300d", "#0080ff"];
const stages = ["Floor plan", "Airflow", "Climatrix"];
const ease = (progress: number, start: number, end: number) => {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

function sample(path: SVGPathElement) {
  const length = path.getTotalLength();
  return Array.from({ length: 160 }, (_, index) =>
    path.getPointAtLength((length * index) / 160),
  );
}

// Pair the two closed contours in the same direction, with the shortest total travel.
function pairContours(from: DOMPoint[], to: DOMPoint[]) {
  let best = { cost: Infinity, start: 0, direction: 1 };
  const n = from.length;
  for (const direction of [1, -1]) {
    for (let start = 0; start < n; start++) {
      let cost = 0;
      for (let i = 0; i < n; i += 4) {
        const target = to[(start + direction * i + n) % n];
        cost += (target.x - from[i].x) ** 2 + (target.y - from[i].y) ** 2;
      }
      if (cost < best.cost) best = { cost, start, direction };
    }
  }
  return from.map((a, i) => {
    const b = to[(best.start + best.direction * i + n) % n];
    return { x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y };
  });
}

export function BrandStory() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current!;
    const sheet = root.querySelector<HTMLElement>(".brand-sheet")!;
    const shapes = Array.from(
      root.querySelectorAll<SVGPathElement>(".morph-path"),
    );
    const traces = root.querySelectorAll<SVGPathElement>("defs .destination");
    const pairs = shapes.map((shape, i) => {
      shape.setAttribute("d", plans[i]);
      return pairContours(sample(shape), sample(traces[i]));
    });
    const assembly = root.querySelector<SVGGElement>(".brand-assembly")!;
    const walls = root.querySelector<SVGGElement>(".plan-details")!;
    const mark = root.querySelector<SVGImageElement>(".finished-logo")!;
    const aperture = root.querySelector<SVGRectElement>("clipPath rect")!;
    const labels = root.querySelectorAll<HTMLElement>(".brand-stages li");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = -1;

    function draw() {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - sheet.offsetHeight);
      const p = reduced.matches
        ? 1
        : Math.min(1, Math.max(0, -rect.top / travel));
      if (last === p) return;
      last = p;
      const morph = ease(p, 0.16, 0.66);
      const settle = ease(p, 0.66, 0.94);
      const ink = ease(p, 0.5, 0.73);
      assembly.setAttribute(
        "transform",
        `translate(${148 - settle * 117} ${29 + settle * 100}) scale(${2.28 - settle * 1.365})`,
      );
      walls.style.opacity = String(1 - ease(p, 0.08, 0.47));
      shapes.forEach((shape, index) => {
        const points = pairs[index];
        const path =
          points
            .map(
              ({ x, y, dx, dy }, i) =>
                (i === 0 ? "M" : "L") +
                (x + dx * morph).toFixed(2) +
                "," +
                (y + dy * morph).toFixed(2),
            )
            .join("") + "Z";
        shape.setAttribute("d", path);
        shape.setAttribute("fill-opacity", String(ink));
        if (index > 0)
          shape.setAttribute(
            "stroke-dashoffset",
            String(0.82 * (1 - ease(p, 0, 0.31))),
          );
        shape.style.opacity = String(1 - ease(p, 0.74, 0.85));
      });
      mark.style.opacity = String(ease(p, 0.67, 0.79));
      aperture.setAttribute("width", String(189 + 531 * settle));
      const stage = p < 0.25 ? 0 : p < 0.73 ? 1 : 2;
      labels.forEach((label, index) =>
        label.toggleAttribute("data-active", index === stage),
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function configure() {
      root.dataset.animated = String(!reduced.matches);
      last = -1;
      draw();
    }
    configure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", configure);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", configure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="identity"
      tabIndex={-1}
      className="brand-story"
      ref={section}
      aria-labelledby="identity-title"
    >
      <div className="brand-sheet">
        <div className="brand-composition">
          <div className="brand-story-copy">
            <h2 id="identity-title">
              Climate control for <em>modern spaces.</em>
            </h2>
            <ol className="brand-stages" aria-hidden="true">
              {stages.map((stage) => (
                <li key={stage}>{stage}</li>
              ))}
            </ol>
          </div>
          <svg
            viewBox="0 0 720 400"
            className="brand-drawing"
            role="img"
            aria-label="A home floor plan and its air paths form the full-color Climatrix HVAC Solutions logo"
          >
            <defs>
              {outlines.map((path, i) => (
                <path className="destination" key={i} d={path} />
              ))}
              <clipPath id="logo-reveal">
                <rect width="720" height="155" />
              </clipPath>
            </defs>
            <g
              className="brand-assembly"
              transform="translate(31 129) scale(.915)"
            >
              <g
                className="plan-details"
                fill="none"
                stroke="#64737d"
                strokeWidth=".85"
                opacity="0"
              >
                {/* Room partitions, door swings, beds, sofa and dining table. */}
                <path d="M10 23H109M12 24V127H65M111 12V49M111 62V97H145M69 140V83H103M80 23V38M80 51V70H10M110 70H177M149 99V140H70" />
                <path
                  d="M80 38h13a13 13 0 0 1-13 13M111 49h13a13 13 0 0 1-13 13M69 83V70a13 13 0 0 1 13 13"
                  strokeWidth=".55"
                />
                <rect x="17" y="27" width="19" height="33" rx="1.6" />
                <rect x="19" y="29" width="15" height="6" rx="1" />
                <rect x="16" y="87" width="15" height="33" rx="2" />
                <path d="M19 89v29m1-21h9m-9 12h9" />
                <rect x="83" y="103" width="22" height="14" rx="3" />
                <path d="M87 100h5m4 0h5m-14 20h5m4 0h5" />
                <path d="M155 16h18v24h-7V23h-11zM153 82h20v13h-20z" />
                <g stroke="#a9b5bb" strokeWidth=".5">
                  <path d="M8 2h171M8 0v5m171-5v5M0 20v111m-2-111h5m-5 111h5M67 151h82m-82-2v4m82-4v4" />
                </g>
              </g>
              {plans.map((d, i) => (
                <path
                  key={d}
                  className="morph-path"
                  d={d}
                  fill={colors[i]}
                  fillOpacity="0"
                  stroke={colors[i]}
                  strokeWidth={i === 0 ? 1.75 : 1.05}
                  strokeLinejoin="round"
                  pathLength="1"
                  strokeDasharray={i ? "1 1" : undefined}
                  opacity="0"
                />
              ))}
              <image
                className="finished-logo"
                href="/climatrix/logo.png"
                width="720"
                height="155"
                clipPath="url(#logo-reveal)"
              />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
