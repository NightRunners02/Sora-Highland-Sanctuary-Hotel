import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Logo, Menu, Footer, Action, Arrow } from "./components/ui";
import { Home } from "./pages/Home";
import { rooms, articles, guides } from "./data/data";
import { Room, Rooms } from "./pages/Rooms";
import { Booking } from "./pages/Booking";
import {
  Story,
  Dining,
  Wellness,
  Beach,
  Collection,
  Index,
  Article,
  MapPage,
  Gallery,
  Contact,
} from "./pages/Pages";
import "@fontsource-variable/syne";
import "@fontsource-variable/dm-sans";
import "@fontsource/allura/latin-400.css";
import "./styles/style.css";
import "./styles/rivieraday.css";
import "./styles/illustrated.css";
import "./styles/horizontal.css";
import "./styles/editorial.css";
import "./styles/loader.css";
import "./styles/animations.css";
import "./styles/admin.css";
import { Loader } from "./components/Loader";
import { Planner, Itinerary } from "./pages/Itinerary";
import { Effects } from "./components/Effects";
import { LangToggle } from "./components/LangToggle";
import { ThemeToggle } from "./components/ThemeToggle";
import { Admin } from "./pages/Admin";
import { ThemeProvider } from "./context/ThemeContext";
import { LangProvider, useLang } from "./context/LangContext";
import { BookingProvider } from "./context/BookingContext";
import {
  useHorizontalEngine,
  scrollElementIntoStage,
  scrollStageBy,
  scrollStageTo,
} from "./utils/scroll";

const positions = new Map();
history.scrollRestoration = "manual";

function App() {
  const { pathname, hash, key } = useLocation(),
    nav = useNavigationType();
  const { pack, pages, rooms: lRooms, articles: lArticles, guides: lGuides } = useLang();
  const path = pathname.replace(/\/+$/, "") || "/";
  const [menu, setMenu] = useState(false),
    [scroll, setScroll] = useState(false),
    [rail, setRail] = useState({ pct: 0, canPrev: false, canNext: false });
  const stageRef = useRef(null);
  const home = path === "/",
    book = path === "/reservations",
    admin = path.startsWith("/admin");
  const currentRoom = lRooms.find((r) => r.url === path);
  const bookUrl = currentRoom
    ? "/reservations?room=" + currentRoom.slug
    : "/reservations";

  useHorizontalEngine(stageRef, home && !admin);

  useEffect(() => {
    document.title = admin
      ? "Admin Dashboard — SORA"
      : (pages[path] || pack.ui.beyondTheWall) + " — SORA · " + pack.siteTag;
  }, [path, pages, pack, admin]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("h-mode", home && !admin);
    setMenu(false);
    if (admin) {
      window.scrollTo(0, 0);
      return;
    }

    if (nav !== "POP" && !book && !hash)
      document.querySelector("main")?.focus({ preventScroll: true });

    if (home) {
      const stage = stageRef.current;
      if (!stage) return;

      let frame;
      function measure() {
        frame = null;
        const x = stage.scrollLeft;
        const max = Math.max(0, stage.scrollWidth - stage.clientWidth);
        setScroll(x > 55);
        positions.set(key, x);
        setRail({
          pct: max > 4 ? Math.min(100, Math.max(0, (x / max) * 100)) : 0,
          canPrev: x > 32,
          canNext: max > 32 && x < max - 32,
        });
      }
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(measure);
      };

      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (target) {
        requestAnimationFrame(() => scrollElementIntoStage(target, 0, true));
      } else {
        scrollStageTo(nav === "POP" ? positions.get(key) || 0 : 0, true);
      }

      measure();
      stage.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      const ro = new ResizeObserver(onScroll);
      ro.observe(stage);
      if (stage.firstElementChild) ro.observe(stage.firstElementChild);

      return () => {
        stage.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        ro.disconnect();
        if (frame) cancelAnimationFrame(frame);
      };
    }

    // Vertical scroll mode for all internal pages
    setRail({ pct: 0, canPrev: false, canNext: false });
    function update() {
      setScroll(scrollY > 55);
      positions.set(key, scrollY);
    }
    if (!book || nav === "POP") {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (target) target.scrollIntoView();
      else window.scrollTo(0, nav === "POP" ? positions.get(key) || 0 : 0);
    }
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [key, home]);

  useEffect(() => {
    const stage = home ? stageRef.current : null;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("seen");
            obs.unobserve(e.target);
          }
      },
      home
        ? { root: stage, rootMargin: "0px 140px 0px 140px" }
        : { rootMargin: "100px" },
    );
    document.querySelectorAll("main .photo").forEach((el) => {
      const offscreen = home
        ? el.getBoundingClientRect().left > innerWidth
        : el.getBoundingClientRect().top > innerHeight;
      if (offscreen) {
        el.classList.add("reveal");
        obs.observe(el);
      }
    });
    return () => obs.disconnect();
  }, [path, home]);

  const showEdgeNav = home && scroll && (rail.canPrev || rail.canNext);

  if (admin) {
    return (
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/*" element={<Admin />} />
      </Routes>
    );
  }

  return (
    <>
      <a className="skip" href="#main">
        {pack.ui.skip}
      </a>
      <header className={home && !scroll ? "clear" : ""}>
        <button
          className="hamburger label"
          onClick={() => setMenu(true)}
          aria-expanded={menu}
        >
          <i />
          {pack.ui.index}
        </button>
        {(!home || scroll) && (
          <Link to="/" className="brand" aria-label="SORA">
            <Logo />
          </Link>
        )}
        <div className="tools">
          <LangToggle />
          <ThemeToggle />
          {book ? (
            <Link className="label leave" to="/">
              {pack.ui.leave}
            </Link>
          ) : (
            <Link className="label reserve" to={bookUrl}>
              {pack.ui.reserveNow}
            </Link>
          )}
        </div>
      </header>
      <Effects path={path} />
      {menu && <Menu close={() => setMenu(false)} />}
      <div
        id="h-stage"
        className={home ? "h-stage" : "v-stage"}
        ref={stageRef}
      >
        <main
          id="main"
          key={path}
          tabIndex={-1}
          className={
            home
              ? "home"
              : ["/dining", "/beach"].includes(path)
                ? "full"
                : "inner"
          }
        >
          <Routes>
            {Object.entries({
              "/": <Home />,
              "/itinerary": <Itinerary />,
              "/rooms": <Rooms />,
              "/story": <Story />,
              "/reservations": <Booking />,
              "/dining": <Dining />,
              "/wellness": <Wellness />,
              "/beach": <Beach />,
              "/map": <MapPage />,
              "/experiences": <Collection kind="experiences" />,
              "/offers": <Collection kind="offers" />,
              "/destination": <Index />,
              "/journal": <Index journal />,
              "/gallery": <Gallery />,
              "/contact": <Contact />,
            }).map(([url, element]) => (
              <Route key={url} path={url} element={element} />
            ))}
            {rooms.map((r, idx) => (
              <Route key={r.slug} path={r.url} element={<Room r={lRooms[idx]} />} />
            ))}
            {articles.map((a, idx) => (
              <Route
                key={a.url}
                path={a.url}
                element={<Article a={lArticles[idx]} items={lArticles} isJournal />}
              />
            ))}
            {guides.map((a, idx) => (
              <Route
                key={a.url}
                path={a.url}
                element={<Article a={lGuides[idx]} items={lGuides} />}
              />
            ))}
            <Route
              path="*"
              element={
                <div className="intro">
                  <h1>{pack.ui.beyondTheWall}</h1>
                  <Action to="/">{pack.ui.backToSora}</Action>
                </div>
              }
            />
          </Routes>
        </main>
        {!book && <Footer />}
      </div>
      {home && (rail.canPrev || rail.canNext) && (
        <div className="h-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${rail.pct / 100})` }} />
        </div>
      )}
      {showEdgeNav && (
        <div className="h-nav" aria-label="Horizontal navigation">
          <button
            type="button"
            className="circle"
            aria-label="Scroll left"
            disabled={!rail.canPrev}
            onClick={() => scrollStageBy(-Math.min(760, innerWidth * 0.72))}
          >
            <Arrow deg={180} />
          </button>
          <button
            type="button"
            className="circle"
            aria-label="Scroll right"
            disabled={!rail.canNext}
            onClick={() => scrollStageBy(Math.min(760, innerWidth * 0.72))}
          >
            <Arrow />
          </button>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ThemeProvider>
      <LangProvider>
        <BookingProvider>
          <Loader />
          <Planner>
            <App />
          </Planner>
        </BookingProvider>
      </LangProvider>
    </ThemeProvider>
  </BrowserRouter>,
);
