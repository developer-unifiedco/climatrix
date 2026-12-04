import Image from "next/image";

export function ClimateHero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-scene" aria-hidden="true">
        <Image
          src="/climatrix/twilight-lobby.webp"
          alt=""
          fill
          sizes="100vw"
          preload
        />
      </div>
      <div className="hero-content">
        <div className="hero-type">
          <h1 id="hero-title">
            <span>Air, under</span> <span>control.</span>
          </h1>
          <p>
            Cooling, ventilation and cleaner air for the spaces where we live
            and work.
          </p>
          <a className="grid-button" href="#solutions">
            Explore solutions <i className="arrow" aria-hidden="true" />
          </a>
        </div>
        <div className="hero-foot">
          <p>
            HVAC solutions <span>Saudi Arabia</span>
          </p>
          <a href="#identity" aria-label="Scroll to the Climatrix story">
            Scroll <i className="arrow arrow-down" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
