import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Photo, Action, Logo, Sun, Controls, src } from "../components/ui";
import { useLang } from "../context/LangContext";
import { getStage, scrollElementIntoStage } from "../utils/scroll";

import { Dial, useDay } from "../components/Day";
function Cover() {
  const { pack } = useLang();
  const [i, change] = useState(0);
  const slides = ["cover", "salon", "swim", "sunset"];
  const ref = useRef();
  useEffect(() => {
    const stage = getStage();
    if (!stage) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const pan = () => {
      if (!media.matches && stage.scrollLeft <= innerWidth && ref.current)
        ref.current.style.transform =
          "translateX(" + stage.scrollLeft * 0.16 + "px)";
    };
    stage.addEventListener("scroll", pan, { passive: true });
    return () => stage.removeEventListener("scroll", pan);
  }, []);
  return (
    <section
      className="cover"
      aria-label={"SORA — " + pack.siteSubtitle}
    >
      <h1>
        <Sun />
        <Logo />
        <span className="label">{pack.siteSubtitle}</span>
      </h1>
      <div ref={ref} className="cinema">
        {slides.map((id, j) => (
          <img
            key={id}
            crossOrigin="anonymous"
            className={i === j ? "show" : ""}
            src={src(id)}
            alt={pack.home.coverSlidesAlt[j]}
            aria-hidden={i !== j}
            fetchPriority={j === 0 ? "high" : "low"}
          />
        ))}
      </div>
      <div className="edge">
        <div className="soundset" aria-hidden="true" />
        <a
          href="#day"
          aria-label={pack.ui.scrollToBegin}
          className="discover label"
          onClick={(e) => {
            e.preventDefault();
            scrollElementIntoStage(document.getElementById("day"));
          }}
        >
          {pack.ui.scrollToBegin}
        </a>
        <Controls i={i} count={4} change={change} />
      </div>
    </section>
  );
}
function Sprig() {
  return (
    <svg
      className="sprig"
      aria-hidden="true"
      viewBox="0 0 160 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M5 84Q50 60 76 45T147 7M33 68 46 43M78 44l7-21M60 54l22 3M100 30l20 3" />
      {[
        [43, 49, -63],
        [56, 55, -88],
        [80, 36, -65],
        [98, 29, -88],
        [109, 23, -23],
        [34, 69, 7],
        [66, 56, 11],
        [82, 57, -10],
        [113, 32, 17],
        [126, 15, -5],
      ].map(([x, y, a], i) => (
        <g
          key={i}
          transform={"translate(" + x + " " + y + ")rotate(" + a + ")"}
        >
          <path d="M0 0Q10-8 35-2Q14 6 0 0L29-2" />
        </g>
      ))}
      <ellipse cx="58" cy="40" rx="5" ry="9" transform="rotate(15 58 40)" />
      <ellipse cx="96" cy="43" rx="5" ry="9" transform="rotate(-35 96 43)" />
    </svg>
  );
}
export function Home() {
  const day = useDay();
  const { pack, articles } = useLang();
  const h = pack.home;
  return (
    <>
      <Cover day={day} />
      <Dial day={day} />
      <section id="day" className="welcome wrap">
        <Sprig />
        <span className="label">{h.welcomeKicker}</span>
        <h2>{h.welcomeTitle}</h2>
        <p>{h.welcomeCopy}</p>
        <Action to="/story">{h.welcomeCta}</Action>
      </section>
      <section className="morning wrap">
        <div className="shutters">
          <Photo id="dawn-0" alt={h.morningTitle1 + " " + h.morningTitle2} />
        </div>
        <div>
          <span className="label">{h.morningKicker}</span>
          <h2>
            {h.morningTitle1}
            <br /> {h.morningTitle2}
          </h2>
          <p>{h.morningCopy}</p>
          <Action to="/rooms">{h.morningCta}</Action>
        </div>
      </section>
      <section className="breakfast wrap">
        <div>
          <span className="label">{h.breakfastKicker}</span>
          <h2>{h.breakfastTitle}</h2>
          <p>{h.breakfastCopy}</p>
          <Action to="/dining">{h.breakfastCta}</Action>
          <Photo id="dawn-1" />
        </div>
        <Photo id="dawn-2" />
      </section>
      <section className="grove">
        <Photo id="garden" alt={h.groveTitle} />
        <div>
          <img className="engraving" crossOrigin="anonymous" src={src("ink-0")} alt="" />
          <span className="label">{h.groveKicker}</span>
          <h2>{h.groveTitle}</h2>
          <p>{h.groveCopy}</p>
          <Action to="/experiences">{h.groveCta}</Action>
        </div>
      </section>
      <section className="noon">
        <Photo id="swim" />
        <div>
          <span className="label">{h.noonKicker}</span>
          <h2>{h.noonTitle}</h2>
          <Action to="/wellness">{h.noonCta}</Action>
        </div>
      </section>
      <section className="rest wrap">
        <Photo id="dusk-0" />
        <div>
          <span className="label">{h.restKicker}</span>
          <h2>{h.restTitle}</h2>
          <p>{h.restCopy}</p>
          <Action to="/wellness">{h.restCta}</Action>
        </div>
        <Photo id="spa-3" />
      </section>
      <section className="evening">
        <div className="wrap">
          <span className="label">{h.eveningKicker}</span>
          <h2>{h.eveningTitle}</h2>
          <Photo id="dusk-1" />
          <p>{h.eveningCopy}</p>
          <Action to="/dining#bar">{h.eveningCta}</Action>
        </div>
      </section>
      <section className="supper wrap">
        <Photo id="dusk-2" />
        <div>
          <span className="label">{h.supperKicker}</span>
          <h2>{h.supperTitle}</h2>
          <p>{h.supperCopy}</p>
          <Action to="/dining#dinner">{h.supperCta}</Action>
        </div>
        <Photo id="dusk-3" />
      </section>
      <section className="beyond wrap">
        <div>
          <span className="label">{h.beyondKicker}</span>
          <h2>{h.beyondTitle}</h2>
          <p>{h.beyondCopy}</p>
          <Action to="/destination">{h.beyondCta1}</Action>
          <br />
          <Action to="/experiences">{h.beyondCta2}</Action>
          <br />
          <Action to="/itinerary">{h.beyondCta3}</Action>
        </div>
        <Photo id="dawn-3" />
      </section>
      <section className="atlas">
        <Link to="/map">
          <Photo id="map" alt={h.atlasCta} />
          <span className="label solid">{h.atlasCta}</span>
        </Link>
      </section>
      <section className="journalTease wrap">
        <span className="label">{h.journalKicker}</span>
        <h2>{h.journalTitle}</h2>
        <div className="trio">
          {articles.slice(0, 3).map((a) => (
            <Link key={a.slug} to={a.url}>
              <Photo id={a.pic} />
              <h3>{a.title}</h3>
            </Link>
          ))}
        </div>
        <Action to="/journal">{h.journalCta}</Action>
      </section>
      <section className="closing">
        <Photo id="night" alt={h.closingTitle} />
        <div className="goodnight">
          <span className="label">{h.closingKicker}</span>
          <div className="script">{h.closingScript}</div>
        </div>
        <div className="lastcall">
          <Sun />
          <h2>{h.closingTitle}</h2>
          <Action to="/reservations" solid>
            {h.closingCta1}
          </Action>
          <Action to="/offers">{h.closingCta2}</Action>
        </div>
      </section>
    </>
  );
}
