"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type Service = {
  tag: string;
  image: string;
  alt: string;
  name: string;
  text: string;
};

const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));

function paintAir(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) {
  ctx.clearRect(0, 0, width, height);
  const alignment = clamp(progress / 1.25);
  const travel = progress * width * 0.9;
  const span = width * 1.22;
  const amplitude = height * (0.21 - alignment * 0.19);
  const light = ctx.createLinearGradient(0, 0, width, height * 0.42);
  light.addColorStop(0, "rgba(176, 213, 241, 0)");
  light.addColorStop(0.33, "rgba(176, 213, 241, .8)");
  light.addColorStop(0.72, "rgba(217, 233, 247, .75)");
  light.addColorStop(1, "rgba(176, 213, 241, 0)");
  ctx.strokeStyle = light;

  function streamY(x: number, index: number) {
    const flow = (x / width) * 2.8 + index * (0.3 - alignment * 0.13);
    return (
      height * (0.3 + index * (0.023 + alignment * 0.009)) +
      Math.sin(flow + progress * 2) * amplitude +
      (x - width * 0.5) * (0.29 - 0.47 * alignment)
    );
  }

  for (let index = 0; index < 13; index += 1) {
    ctx.beginPath();
    ctx.globalAlpha = 0.36 + (index % 4) * 0.12;
    ctx.lineWidth = index % 4 === 0 ? 1.55 : 0.8;
    for (let point = 0; point <= 36; point += 1) {
      const x = width * (point / 36);
      ctx.lineTo(x, streamY(x, index));
    }
    ctx.stroke();

    ctx.globalAlpha = 0.52;
    ctx.fillStyle = "#d9e9f7";
    for (let mote = 0; mote < 6; mote += 1) {
      const x =
        ((mote * width * 0.21 + index * 29 + travel) % span) - width * 0.11;
      ctx.fillRect(x, streamY(x, index), 2.2 + (index % 3), 1.4);
    }
  }
  ctx.globalAlpha = 1;
}

export function SolutionStory({ services }: { services: Service[] }) {
  const story = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = story.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!root || !surface || !context) return;
    const cards = Array.from(
      root.querySelectorAll<HTMLElement>(".service-step"),
    );
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function draw() {
      frame = 0;
      if (!root || !surface || !context) return;
      const bounds = root.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const mobile = window.matchMedia("(max-width: 760px)").matches;
      const focus = window.innerHeight * (mobile ? 0.68 : 0.58);
      const centers = cards.map((card) => {
        const bounds = card.getBoundingClientRect();
        return bounds.top + bounds.height / 2;
      });
      const next = centers.findIndex((center) => center >= focus);
      const last = centers.length - 1;
      const before = Math.max(0, next - 1);
      const progress =
        next < 0
          ? last
          : next === 0
            ? 0
            : before +
              clamp(
                (focus - centers[before]) / (centers[next] - centers[before]),
              );
      root.dataset.chapter = String(Math.round(progress));

      const { width, height } = surface.getBoundingClientRect();
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * density);
      const pixelHeight = Math.round(height * density);
      if (surface.width !== pixelWidth || surface.height !== pixelHeight) {
        surface.width = pixelWidth;
        surface.height = pixelHeight;
      }
      context.setTransform(density, 0, 0, density, 0, 0);
      paintAir(context, width, height, progress);
    }

    function schedule() {
      if (!motion.matches && !frame) frame = requestAnimationFrame(draw);
    }

    function configure() {
      if (!root) return;
      root.dataset.motion = motion.matches ? "off" : "on";
      schedule();
    }

    configure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", configure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", configure);
    };
  }, []);

  return (
    <div className="solution-story" ref={story} data-chapter="0">
      <div className="solution-stage" aria-hidden="true">
        {services.map((service, index) => (
          <div className="solution-layer" data-layer={index} key={service.tag}>
            <Image
              src={`/climatrix/${service.image}.webp`}
              alt=""
              fill
              sizes="(max-width: 760px) 94vw, 65vw"
            />
          </div>
        ))}
        <canvas ref={canvas} />
      </div>
      <div className="solution-steps">
        {services.map((service) => (
          <article className="service-step" key={service.tag}>
            <div className="service-still">
              <Image
                src={`/climatrix/${service.image}.webp`}
                alt={service.alt}
                fill
                sizes="(max-width: 760px) 94vw, 65vw"
              />
            </div>
            <div>
              <h3>{service.name}</h3>
              <p className="tab">{service.tag}</p>
              <p>{service.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
