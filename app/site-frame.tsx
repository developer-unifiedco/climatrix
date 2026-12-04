"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";

const sections = [
  "Vision",
  "Solutions",
  "Approach",
  "Applications",
  "Support",
  "Company",
  "Contact",
];

export default function SiteFrame() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const targets = sections.map((name) =>
      document.getElementById(name.toLowerCase()),
    );
    let frame = 0;
    function update() {
      frame = 0;
      setScrolled(window.scrollY > 52);
      const line = Math.max(100, window.innerHeight * 0.34);
      let current = "";
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= line)
          current = target.id;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      )
        current = "contact";
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }

    function outside(event: Event) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("keydown", escape);
    window.addEventListener("hashchange", close);
    const desktop = window.matchMedia("(min-width: 901px)");
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", close);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="mast" ref={header} data-scrolled={scrolled}>
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <Image
            src="/climatrix/logo.png"
            width={720}
            height={155}
            alt="Climatrix home"
          />
        </a>
        <button
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          ref={toggle}
        >
          <i />
          <i />
        </button>
        <nav
          id="navigation"
          className={open ? "opened" : ""}
          aria-label="Main navigation"
        >
          {sections.map((section, index) => (
            <a
              href={"#" + section.toLowerCase()}
              key={section}
              aria-current={
                active === section.toLowerCase() ? "location" : undefined
              }
              style={{ "--i": index } as CSSProperties}
              onClick={(event) => {
                setOpen(false);
                if (
                  open &&
                  !event.metaKey &&
                  !event.ctrlKey &&
                  !event.shiftKey &&
                  !event.altKey
                ) {
                  document
                    .getElementById(section.toLowerCase())
                    ?.focus({ preventScroll: true });
                }
              }}
            >
              {section}
              {section === "Contact" && (
                <i className="arrow" aria-hidden="true" />
              )}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}
