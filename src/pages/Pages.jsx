import { Save } from "./Itinerary";
import { Estate } from "./Estate";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Photo, Action, Viewer, num, src } from "../components/ui";
import { euro } from "../data/data";
import { useLang } from "../context/LangContext";

export function Story() {
  const { pack } = useLang();
  const s = pack.story;
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s1-head">
          <div className="ed-folio">
            {s.folio1}
            <br />
            {s.folio2}
          </div>
          <h1 className="ed-display">{s.title}</h1>
        </div>

        <div className="ed-meta">
          {s.meta.map(([label, val]) => (
            <span key={label}>
              {label}<strong>{val}</strong>
            </span>
          ))}
        </div>

        <div className="ed-s1-grid">
          <div className="ed-copy">
            <p>{s.p1}</p>
            <p>{s.p2}</p>
          </div>
          <div className="ed-triptych">
            <Photo id="house-0" alt={s.title} eager />
            <Photo id="house-1" alt={s.folio1} eager />
            <Photo id="house-3" alt="SORA" eager />
          </div>
        </div>
      </section>

      <section className="ed-band">
        <div className="ed-s3-head">
          <div className="ed-folio-sm">{s.s3Left}</div>
          <h2 className="ed-h2">{s.s3Title}</h2>
          <div className="ed-folio-sm">{s.s3Right}</div>
        </div>

        <div className="ed-s3-top">
          <div className="ed-s3-wide">
            <Photo id="house-3" alt={s.s3Title} />
          </div>
          <div className="ed-s3-col1 ed-copy">
            <p>{s.p3}</p>
            <p>{s.p4}</p>
          </div>
          <div className="ed-s3-col2 ed-copy">
            <p>{s.p5}</p>
            <p>{s.p6}</p>
          </div>
        </div>

        <div className="ed-s3-bottom">
          <div className="ed-s3-statement">
            <p className="ed-lead">{s.lead}</p>
            <p className="script">{s.sign}</p>
            <div className="ed-actions">
              <Action to="/map">{s.cta1}</Action>
              <Action to="/rooms">{s.cta2}</Action>
            </div>
          </div>
          <div className="ed-s3-square">
            <Photo id="house-2" alt="SORA" />
          </div>
        </div>
      </section>
    </div>
  );
}

const venueMeta = [
  { id: "breakfast", pic: "food-0", insetPic: "dawn-1", saveId: "terrace" },
  { id: "bar", pic: "food-1", insetPic: "dusk-1", saveId: "bar" },
  { id: "dinner", pic: "food-3", insetPic: "food-2", saveId: "supper" },
];

export function Dining() {
  const { pack } = useLang();
  const dp = pack.diningPage;
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s1-head">
          <div className="ed-folio">
            {dp.folio1}
            <br />
            {dp.folio2}
          </div>
          <h1 className="ed-display">{dp.title}</h1>
        </div>

        <div className="ed-meta">
          {dp.meta.map(([label, val]) => (
            <span key={label}>
              {label}<strong>{val}</strong>
            </span>
          ))}
        </div>

        <div className="ed-s1-grid">
          <div className="ed-copy">
            <p>{dp.intro}</p>
          </div>
          <div className="ed-triptych">
            <Photo id="food-0" alt={dp.venues[0].title} eager />
            <Photo id="food-1" alt={dp.venues[1].title} eager />
            <Photo id="food-2" alt={dp.venues[2].title} eager />
          </div>
        </div>
      </section>

      {dp.venues.map((v, idx) => {
        const m = venueMeta[idx];
        return (
          <section id={m.id} key={m.id} className="ed-band">
            <div className="ed-s2-head">
              <div className="ed-folio-sm">
                {dp.folio1}
                <br />
                {v.setting}
              </div>
              <div className="ed-s2-title">
                <h2 className="ed-h2">{v.title}</h2>
              </div>
              <div className="ed-num">{num(idx + 1)}</div>
            </div>

            <div className="ed-meta">
              <span>
                {dp.hours}<strong>{v.time}</strong>
              </span>
              <span>
                {dp.setting}<strong>{v.setting}</strong>
              </span>
              <span>
                {dp.service}<strong>{v.note}</strong>
              </span>
              <span>
                {dp.reference}<strong>{dp.table} {num(idx + 1)}</strong>
              </span>
            </div>

            <div className="ed-s2-stage">
              <div className="ed-s2-inset">
                <Photo id={m.insetPic} alt={v.title} />
              </div>
              <div className="ed-s2-copy ed-copy">
                <p>{v.copy}</p>
                <div className="ed-open-block">
                  <div className="ed-open-title">{dp.samplePlates}</div>
                  {v.menu.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="ed-actions">
                  <Action
                    to={
                      m.id === "dinner"
                        ? "/reservations?add=supper"
                        : "/contact?subject=" + encodeURIComponent(v.title)
                    }
                  >
                    {m.id === "dinner" ? dp.addSupper : dp.askTable}
                  </Action>
                  <Save id={m.saveId} />
                </div>
              </div>
              <div className="ed-s2-hero">
                <Photo id={m.pic} alt={v.title} />
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function Wellness() {
  const { pack } = useLang();
  const wp = pack.wellnessPage;
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s2-head">
          <div className="ed-folio-sm">
            {wp.folio1}
            <br />
            {wp.folio2}
          </div>
          <div className="ed-s2-title">
            <h1 className="ed-display">{wp.title}</h1>
          </div>
          <div className="ed-num">01</div>
        </div>

        <div className="ed-meta">
          {wp.meta.map(([label, val]) => (
            <span key={label}>
              {label}<strong>{val}</strong>
            </span>
          ))}
        </div>

        <div className="ed-s2-stage">
          <div className="ed-s2-inset">
            <Photo id="spa-2" alt={wp.title} eager />
          </div>
          <div className="ed-s2-copy ed-copy">
            <p>{wp.p1}</p>
            <p>{wp.p2}</p>
            <div className="ed-actions">
              <Save id="baths" />
            </div>
          </div>
          <div className="ed-s2-hero">
            <Photo id="spa-0" alt={wp.title} eager />
          </div>
        </div>
      </section>

      <section className="ed-band">
        <div className="ed-s3-head">
          <div className="ed-folio-sm">{wp.s3Left}</div>
          <h2 className="ed-h2">{wp.s3Title}</h2>
          <div className="ed-folio-sm">{wp.s3Right}</div>
        </div>

        <div className="ed-s3-top">
          <div className="ed-s3-wide">
            <Photo id="spa-1" alt={wp.s3Title} />
          </div>
          <div className="ed-s3-cols-wide ed-copy">
            {wp.treatments.map((t, idx) => (
              <div className="ed-open-block" key={t.title}>
                <div className="ed-open-title">{t.title}</div>
                <p>{t.copy}</p>
                <div className="ed-actions">
                  <Action
                    to={
                      idx === 0
                        ? "/reservations?add=spa"
                        : "/contact?subject=" + encodeURIComponent(wp.folio1)
                    }
                  >
                    {idx === 0 ? wp.addStay : wp.askBook}
                  </Action>
                  {idx === 0 && <Save id="spa" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function Beach() {
  const { pack } = useLang();
  const bp = pack.beachPage;
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s1-head">
          <div className="ed-folio">
            {bp.folio1}
            <br />
            {bp.folio2}
          </div>
          <h1 className="ed-display">{bp.title}</h1>
        </div>

        <div className="ed-meta">
          {bp.meta.map(([label, val]) => (
            <span key={label}>
              {label}<strong>{val}</strong>
            </span>
          ))}
        </div>

        <div className="ed-s1-grid">
          <div className="ed-copy">
            <p>{bp.p1}</p>
            <p>{bp.p2}</p>
          </div>
          <div className="ed-triptych">
            <Photo id="shore-0" alt={bp.title} eager />
            <Photo id="shore-1" alt={bp.s3Left} eager />
            <Photo id="shore-2" alt={bp.s3Title} eager />
          </div>
        </div>
      </section>

      <section className="ed-band">
        <div className="ed-s3-head">
          <div className="ed-folio-sm">{bp.s3Left}</div>
          <h2 className="ed-h2">{bp.s3Title}</h2>
          <div className="ed-folio-sm">{bp.s3Right}</div>
        </div>

        <div className="ed-s3-top">
          <div className="ed-s3-wide">
            <Photo id="shore-2" alt={bp.s3Title} />
          </div>
          <div className="ed-s3-col1 ed-copy">
            <p>{bp.p3}</p>
            <p>{bp.p4}</p>
            <div className="ed-actions">
              <Action to="/rooms">{bp.cta1}</Action>
              <Save id="beach" />
            </div>
          </div>
          <div className="ed-s3-col2 ed-copy">
            <p>{bp.p5}</p>
            <div className="ed-actions">
              <Action to="/experiences">{bp.cta2}</Action>
            </div>
          </div>
        </div>

        <div className="ed-s3-bottom">
          <div className="ed-s3-statement">
            <p className="ed-lead">{bp.lead}</p>
          </div>
          <div className="ed-s3-square">
            <Photo id="shore-3" alt={bp.s3Right} />
          </div>
        </div>
      </section>
    </div>
  );
}

export function Collection({ kind }) {
  const { pack, offers, extras } = useLang();
  const cp = pack.collectionPage;
  const isOffer = kind === "offers",
    items = isOffer ? offers : extras.slice(0, 3);
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s1-head">
          <div className="ed-folio">
            {isOffer ? cp.offersFolio : cp.expFolio}
          </div>
          <h1 className="ed-display">
            {isOffer ? cp.offersTitle : cp.expTitle}
          </h1>
        </div>

        <div className="ed-meta">
          <span>
            {cp.entries}<strong>{num(items.length)} {cp.available}</strong>
          </span>
          <span>
            {cp.booking}<strong>{isOffer ? cp.onePerStay : cp.wholeParty}</strong>
          </span>
          <span>
            {cp.included}<strong>{cp.includedVal}</strong>
          </span>
          <span>
            {cp.scheduling}<strong>{cp.flexArrival}</strong>
          </span>
        </div>

        <div className="ed-copy" style={{ maxWidth: "62ch" }}>
          <p>{isOffer ? cp.offersIntro : cp.expIntro}</p>
        </div>
      </section>

      {items.map((item, i) => (
        <section key={item.id} className="ed-band">
          <div className="ed-s2-head">
            <div className="ed-folio-sm">
              {isOffer ? cp.offerLabel : cp.expLabel}
            </div>
            <div className="ed-s2-title">
              <h2 className="ed-h2">{item.name || item.title}</h2>
            </div>
            <div className="ed-num">{num(i + 1)}</div>
          </div>

          <div className="ed-meta">
            <span>
              {isOffer ? cp.stayLength : cp.duration}
              <strong>
                {isOffer ? cp.minimum + " " + item.min + " " + pack.ui.nights : item.time}
              </strong>
            </span>
            <span>
              {isOffer ? cp.privilege : cp.rate}
              <strong>{isOffer ? cp.includedInRes : euro(item.price)}</strong>
            </span>
            <span>
              {cp.availability}<strong>{cp.allRooms}</strong>
            </span>
            <span>
              {cp.reference}<strong>{num(i + 1)} / {num(items.length)}</strong>
            </span>
          </div>

          <div className="ed-s2-stage ed-s2-two">
            <div className="ed-s2-copy ed-copy">
              <p>{item.copy}</p>
              <div className="ed-actions">
                <Action
                  to={
                    "/reservations?" + (isOffer ? "offer" : "add") + "=" + item.id
                  }
                >
                  {isOffer ? cp.chooseOffer : cp.includeInStay}
                </Action>
                {!isOffer && <Save id={item.id} />}
              </div>
            </div>
            <div className="ed-s2-hero">
              <Photo id={item.pic} eager={i === 0} />
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export function Index({ journal = false }) {
  const { pack, articles, guides } = useLang();
  const ip = pack.indexPage;
  const items = journal ? articles : guides;
  const [hovered, setHovered] = useState(items[0].url);
  const preview = items.find((a) => a.url === hovered) || items[0];

  return (
    <div className="ed-page">
      <div className="ed-dir">
        <aside className="ed-dir-rail">
          <div>
            <div className="ed-folio">SORA</div>
            <div className="ed-folio">
              {journal ? ip.journalSub : ip.guidesSub}
            </div>
          </div>
          <div className="ed-copy">
            <p>{journal ? ip.journalIntro : ip.guidesIntro}</p>
          </div>
          {preview && (
            <Link to={preview.url} className="ed-dir-preview">
              <Photo key={preview.url} id={preview.pic} alt={preview.title} eager />
              <figcaption>
                {preview.line} — {preview.title}
              </figcaption>
            </Link>
          )}
        </aside>

        <section
          className="ed-dir-list"
          aria-label={journal ? ip.journalSub : ip.guidesSub}
        >
          {items.map((a, i) => (
            <Link
              to={a.url}
              key={a.url}
              className="ed-dir-row"
              onMouseEnter={() => setHovered(a.url)}
              onFocus={() => setHovered(a.url)}
            >
              <div>
                <span className="ed-dir-name">{a.title}</span>
                <span className="ed-dir-sub">{a.line}</span>
              </div>
              <span className="ed-dir-index">{num(i + 1)}</span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

export function Article({ a, items, isJournal = false }) {
  const { pack, routes } = useLang();
  const ip = pack.indexPage;
  const index = Math.max(0, items.findIndex((it) => it.slug === a.slug));
  if (isJournal) return <Letter a={a} items={items} index={index} />;
  const next = items[(index + 1) % items.length],
    path = "/destination";

  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s2-head">
          <div className="ed-folio-sm">
            <Link to={path}>{routes[path]}</Link>
          </div>
          <div className="ed-s2-title">
            <h1 className="ed-display">{a.title}</h1>
          </div>
          <div className="ed-num">{num(index + 1)}</div>
        </div>

        <div className="ed-meta">
          <span>
            {ip.route}<strong>{a.line}</strong>
          </span>
          <span>
            {ip.region}<strong>{ip.regionVal}</strong>
          </span>
          <span>
            {ip.departure}<strong>{ip.departureVal}</strong>
          </span>
          <span>
            {ip.guide}<strong>{num(index + 1)} / {num(items.length)}</strong>
          </span>
        </div>

        <div className="ed-s2-stage ed-s2-two">
          <div className="ed-s2-copy ed-copy">
            {a.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="ed-actions">
              <Save id={a.slug} />
              <Action to={next.url}>{pack.ui.next} · {next.title}</Action>
            </div>
          </div>
          <div className="ed-s2-hero">
            <Photo id={a.pic} alt={a.title} eager />
          </div>
        </div>
      </section>
    </div>
  );
}

const stopCoords = [
  [53, 21, "house-3", "/rooms"],
  [15, 20, "letters-0", "/experiences"],
  [82, 31, "food-0", "/dining"],
  [13, 52, "spa-0", "/wellness"],
  [44, 47, "cover", "/beach"],
  [81, 71, "shore-0", "/beach"],
];

export function MapPage() {
  const { pack } = useLang();
  const localizedStops = pack.mapPage.stops.map(([title, copy], i) => [
    title,
    stopCoords[i][0],
    stopCoords[i][1],
    stopCoords[i][2],
    copy,
    stopCoords[i][3],
  ]);
  return <Estate stops={localizedStops} />;
}

const GALLERY_CAPTIONS = {
  en: {
    house1: "SORA — West cedar façade",
    extra0: "Sengokuhara lane",
    house3: "Central shoji hall",
    letters3: "Cryptomeria boughs",
    dawn3: "Path to Lake Ashi",
    shore1: "Moss stone pathway",
    swim: "Mineral spring pool",
    shore3: "Lake Ashi skiff",
    spa0: "Stone onsen sanctuary",
    spa2: "Basalt steam room",
  },
  id: {
    house1: "SORA — Fasad cedar barat",
    extra0: "Jalur Sengokuhara",
    house3: "Aula shoji utama",
    letters3: "Dahan pohon cryptomeria",
    dawn3: "Jalur menuju Danau Ashi",
    shore1: "Setapak batu berlumut",
    swim: "Kolam mata air mineral",
    shore3: "Perahu kayu Danau Ashi",
    spa0: "Sanctuary onsen batu",
    spa2: "Ruang uap basalt",
  },
  ja: {
    house1: "SORA — 西側杉ファサード",
    extra0: "仙石原の小道",
    house3: "中央障子ホール",
    letters3: "老杉の枝葉",
    dawn3: "芦ノ湖への小径",
    shore1: "苔むした石畳",
    swim: "源泉露天プール",
    shore3: "芦ノ湖の木造和船",
    spa0: "石造りの温泉庵",
    spa2: "玄武岩スチーム室",
  },
  fr: {
    house1: "SORA — Façade ouest en cèdre",
    extra0: "Allée de Sengokuhara",
    house3: "Grand salon shoji",
    letters3: "Ramures de cryptoméria",
    dawn3: "Sentier vers le lac Ashi",
    shore1: "Allée de pierre moussue",
    swim: "Bassin d'eau thermale",
    shore3: "Barque du lac Ashi",
    spa0: "Sanctuaire onsen en pierre",
    spa2: "Hammam en basalte",
  },
  zh: {
    house1: "SORA — 西侧雪松立面",
    extra0: "仙石原林道",
    house3: "中央障子大厅",
    letters3: "古杉枝影",
    dawn3: "通往芦之湖的小径",
    shore1: "青苔石板路",
    swim: "天然矿泉泳池",
    shore3: "芦之湖木舟",
    spa0: "石造温泉秘境",
    spa2: "玄武岩蒸汽室",
  },
};

export function Gallery() {
  const { pack, rooms, lang } = useLang();
  const gp = pack.galleryPage;
  const gc = GALLERY_CAPTIONS[lang] || GALLERY_CAPTIONS.en;
  const groups = {
    "The Sanctuary": [
      ["house-1", gc.house1],
      ["extra-0", gc.extra0],
      ["house-3", gc.house3],
      ["letters-3", gc.letters3],
      ["dawn-3", gc.dawn3],
    ],
    Rooms: rooms.map((r) => [r.photos[0], r.name]),
    "Mist & stone": [
      ["shore-1", gc.shore1],
      ["swim", gc.swim],
      ["shore-3", gc.shore3],
      ["spa-0", gc.spa0],
      ["spa-2", gc.spa2],
    ],
    "At table": [
      ["dawn-1", pack.diningPage.venues[0].title],
      ["food-0", pack.diningPage.venues[0].setting],
      ["dusk-1", pack.diningPage.venues[1].title],
      ["food-2", pack.diningPage.venues[2].title],
      ["food-3", pack.diningPage.venues[2].setting],
      ["sunset", pack.siteTag],
    ],
  };
  const [filter, set] = useState("All"),
    [index, show] = useState(null);
  const list = groups[filter] || Object.values(groups).flat();
  const displayGroup = (g) => (g === "All" ? pack.ui.all : gp.groups[g] || g);

  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s1-head">
          <div className="ed-folio">
            {gp.folio1}
            <br />
            {gp.folio2}
          </div>
          <h1 className="ed-display">{gp.title}</h1>
        </div>

        <div className="ed-meta">
          <span>
            {gp.plates}<strong>{num(list.length)} {gp.selected}</strong>
          </span>
          <span>
            {gp.collection}<strong>{displayGroup(filter)}</strong>
          </span>
          <span>
            {gp.medium}<strong>{gp.mediumVal}</strong>
          </span>
          <span>
            {gp.viewing}<strong>{gp.viewingVal}</strong>
          </span>
        </div>

        <div
          className="filters"
          style={{ justifyContent: "flex-start", marginBottom: 32 }}
        >
          {["All", ...Object.keys(groups)].map((g) => (
            <button key={g} aria-pressed={filter === g} onClick={() => set(g)}>
              {displayGroup(g)}
            </button>
          ))}
        </div>

        <div className="ed-contact-sheet">
          {list.map(([pic, title], i) => (
            <button
              key={pic + "-" + i}
              className="ed-sheet-item"
              onClick={() => show(i)}
            >
              <Photo id={pic} alt={title} />
              <div className="ed-sheet-cap">
                <span>{title}</span>
                <span>{num(i + 1)}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {index !== null && (
        <Viewer
          photos={list.map((v) => v[0])}
          captions={list.map((v) => v[1])}
          index={index}
          close={() => show(null)}
        />
      )}
    </div>
  );
}

export function Contact() {
  const { pack, lang } = useLang();
  const cp = pack.contactPage;
  const [draft, set] = useState("");
  return (
    <div className="ed-page">
      <section className="ed-band">
        <div className="ed-s2-head">
          <div className="ed-folio-sm">
            {cp.folio1}
            <br />
            {cp.folio2}
          </div>
          <div className="ed-s2-title">
            <h1 className="ed-display">{cp.title}</h1>
          </div>
          <div className="ed-num">01</div>
        </div>

        <div className="ed-meta">
          {cp.meta.map(([label, val]) => (
            <span key={label}>
              {label}<strong>{val}</strong>
            </span>
          ))}
        </div>

        <div className="contact">
          <div className="ed-contact-info ed-copy">
            <div>
              <p>{cp.p1}</p>
            </div>
            <div>
              <p>{cp.p2}</p>
              <div className="ed-actions">
                <Action to="/map">{cp.mapCta}</Action>
              </div>
            </div>
            <Photo id="trip-3" alt={cp.title} />
          </div>

          <form
            onChange={() => set("")}
            onSubmit={(e) => {
              e.preventDefault();
              set(
                Array.from(new FormData(e.currentTarget))
                  .map(([key, v]) => key + " — " + v)
                  .join("\n\n"),
              );
            }}
          >
            <h3>{cp.formTitle}</h3>
            <p>{cp.formNote}</p>
            <label>
              {cp.name}
              <input name="From" required pattern=".*\S.*" />
            </label>
            <label>
              {cp.email}
              <input name="Email" type="email" required />
            </label>
            <label>
              {cp.topic}
              <input
                key={lang}
                name="Subject"
                defaultValue={
                  new URLSearchParams(location.search).get("subject") ||
                  cp.defaultTopic
                }
                required
              />
            </label>
            <label>
              {cp.message}
              <textarea required name="Message" rows="4" />
            </label>
            {draft ? (
              <a
                className="label solid"
                download="SORA-enquiry.txt"
                href={
                  "data:text/plain;charset=utf-8," + encodeURIComponent(draft)
                }
              >
                {cp.downloadNote}
              </a>
            ) : (
              <Action solid type="submit">
                {cp.draftEnquiry}
              </Action>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}

function Letter({ a, items, index }) {
  const { pack } = useLang();
  const ip = pack.indexPage;
  const [b, c, d, e] = a.body,
    next = items[(index + 1) % items.length];
  const photos = [
    "journey-1",
    "salon",
    "dispatch-3",
    "extra-2",
    "food-2",
    "shore-3",
    "shore-1",
    "notes-0",
    "notes-1",
    "notes-2",
  ];
  return (
    <article className="ed-page">
      <section className="ed-band">
        <div className="ed-s2-head">
          <div className="ed-folio-sm">
            <Link to="/journal">{ip.journalSub}</Link>
            <br />
            {a.line}
          </div>
          <div className="ed-s2-title">
            <h1 className="ed-display">{a.title}</h1>
          </div>
          <div className="ed-num">{num(index + 1)}</div>
        </div>

        <div className="ed-meta">
          <span>
            {ip.section}<strong>{a.line}</strong>
          </span>
          <span>
            {ip.entry}<strong>{num(index + 1)} / {num(items.length)}</strong>
          </span>
          <span>
            {ip.setting}<strong>SORA HIGHLAND SANCTUARY</strong>
          </span>
          <span>
            {ip.archive}<strong>{ip.regionVal}</strong>
          </span>
        </div>

        <div className="ed-s2-stage">
          <div className="ed-s2-inset">
            <img
              crossOrigin="anonymous"
              src={src("ink-" + [6, 5, 2, 1, 0, 6, 1, 0, 6, 4][index])}
              alt=""
              className="engraving"
            />
          </div>
          <div className="ed-s2-copy ed-copy">
            <p>{b}</p>
          </div>
          <div className="ed-s2-hero">
            <Photo id={a.pic} alt={a.title} eager />
          </div>
        </div>
      </section>

      <section className="ed-band">
        <div className="ed-s3-top">
          <div className="ed-s3-wide">
            <Photo id={photos[index]} alt={a.title} />
          </div>
          <div className="ed-s3-col1 ed-copy">
            <p>{c}</p>
          </div>
          <div className="ed-s3-col2 ed-copy">
            <p>{e}</p>
            <p className="script" style={{ marginTop: 18 }}>
              {index === 0 ? "Ayaka Sato" : pack.siteTag}
            </p>
          </div>
        </div>

        <div className="ed-s3-bottom">
          <div className="ed-s3-statement">
            <p className="ed-lead">{d}</p>
          </div>
          <div className="ed-s3-square">
            <Link to={next.url} className="ed-dir-preview">
              <Photo id={next.pic} alt={next.title} />
              <figcaption>
                {pack.ui.next} · {num(((index + 1) % items.length) + 1)} {next.title}
              </figcaption>
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
