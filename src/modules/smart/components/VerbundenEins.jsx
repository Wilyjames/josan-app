// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — LE VOLET « VERBUNDEN », POUR LES HUIT OBJETS (clé josan:zwilling_eins_1223).
//
//  Ce qui est relié en premier, chaque ligne entière est le bouton qui ouvre l'endroit exact ; ce qui est vide, pas lu ou
//  fermé à ce profil tient en une phrase calme au bas, chacun à part (« rien » n'est pas « nicht gelesen »).
//  Le calcul : lib/smart/verbundenEins.js. Les lectures : verbundenQuellen.js. La porte : verbundenHost.js.
// ============================================================
import { Fragment, useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { verbundenEins, quellenFuer, einsStand, objektEins, tagWort } from "../../../lib/smart/verbundenEins.js";
import { verbundenHost, verbundenHostAbo, hostWelt, hostDarf, hostGeh } from "../verbundenHost.js";
import { useVerbundenQuellen } from "../verbundenQuellen.js";
import Herkunft from "./Herkunft.jsx";
import { herkunftVerbunden } from "../../../lib/smart/herkunftZahlen.js";
import { verbundenEinsStil } from "../verbundenEinsStil.js";

verbundenEinsStil();   // déjà posée par la coque (verbundenHost.js) ; ici pour un écran monté sans elle
const tagText = (iso) => tagWort(iso, tt);

function Zeile({ e, onGeh }) {
  const wort = <span className={e.haupt || e.wann ? (e.ton ? `vbe-${e.ton}` : "vbe-text") : (e.ton ? `vbe-${e.ton}` : undefined)}>{tt(e.text)}</span>;
  const kopf = e.haupt || tagText(e.wann);
  const neben = [e.haupt && e.wann ? tagText(e.wann) : "", ...e.neben].filter(Boolean);
  const inhalt = (<>
    <span className="vbe-haupt">{kopf ? <>{kopf}<span className="vbe-neben">{wort}{neben.map((n, i) => <Fragment key={i}> · <span className={n.length < 24 ? "vbe-kurz" : undefined}>{n}</span></Fragment>)}</span></> : <>{wort}{!!neben.length && <span className="vbe-neben">{neben.join(" · ")}</span>}</>}</span>
    <span className="vbe-rechts">{e.zahl != null && <span>{e.zahl}</span>}{onGeh && <span className="vbe-pfeil" aria-hidden="true">›</span>}</span>
  </>);
  return (<li data-ton={e.ton || undefined}>{onGeh
    ? <button type="button" className="vbe-zeile" data-anker="verbunden-gehzu" onClick={onGeh}>{inhalt}</button>
    : <div className="vbe-zeile">{inhalt}</div>}</li>);
}

const Still = ({ wort, gruppen, anker, children = null }) => (gruppen.length
  ? <p className="vbe-still" data-anker={anker}>{tt(wort)}: {gruppen.map((g) => tt(g.titel)).join(", ")}{children}</p> : null);

/** Un objet illisible se dit, et ne lance aucune lecture. */
export default function VerbundenEins(props) {
  return objektEins(props.objekt) ? <Volet {...props} /> : <p className="vbe-still" data-anker="verbunden-kein-objekt">{tt("Hierzu gibt es nichts zu zeigen.")}</p>;
}

/**
 *  @param objekt  `{ art, … }` ; `welt` ce que l'écran hôte a lu ; `profil` son profil (à défaut, celui de la coque).
 *  @param vorGeh  fermer la fenêtre hôte avant de partir (le détail d'une Schicht).
 */
function Volet({ objekt, welt = null, profil = "", vorGeh = null }) {
  const host = useSyncExternalStore(verbundenHostAbo, verbundenHost, verbundenHost);
  const sig = JSON.stringify(objekt || {});
  const o = useMemo(() => JSON.parse(sig), [sig]);
  const drole = profil || (host && host.drole) || "";
  // Le monde de la coque dessous, celui de l'écran dessus ; une clé vide de l'écran ne couvre pas une clé lue.
  const basis = useMemo(() => {
    const w = hostWelt(host);
    for (const [k, v] of Object.entries(welt || {})) if (v !== undefined && v !== null) w[k] = v;
    if (Array.isArray(w.antraege) && !host) delete w.antraege;
    if (!w.jetzt) w.jetzt = new Date().toISOString();
    return w;
  }, [host, welt]);
  const noetig = useMemo(() => quellenFuer(o.art), [o.art]);
  const darf = useCallback((v) => hostDarf(v, host), [host]);
  const q = useVerbundenQuellen(noetig, basis, { darf, drole, objekt: o });
  const merke = useMemo(() => new Map([["", sig]]), [sig]);   // la mémoire des groupes de CET objet
  const sperre = q.gesperrt.join(), laedt = q.laedt.join();
  const r = useMemo(() => verbundenEins(o, q.welt, { profil: drole, darf, gesperrt: sperre.split(","), laedt: laedt.split(","), merke }),
    [o, q.welt, drole, darf, sperre, laedt, merke]);
  const wurzel = useRef(null);
  useEffect(() => {
    // Dans une ligne de tableau plus large que l'écran, le volet garde la largeur VISIBLE et reste sous les yeux.
    const el = wurzel.current, zelle = el && el.closest("td");
    if (!zelle || typeof ResizeObserver === "undefined") return undefined;
    const rahmen = zelle.closest("table").parentElement;   // le cadre qui défile ; pas de style lu ici, il forcerait une mise en page
    const messen = () => { if (el.offsetWidth > rahmen.clientWidth || el.style.maxWidth) el.style.maxWidth = `min(64rem, ${Math.max(0, rahmen.clientWidth - 32)}px)`; };
    const ro = new ResizeObserver(messen); ro.observe(rahmen);
    return () => ro.disconnect();
  }, []);

  const mit = (s) => r.gruppen.filter((g) => g.stand === s);
  const st = einsStand(r);
  const zumRoten = () => { const el = wurzel.current && wurzel.current.querySelector("[data-ton=rot]"); if (!el) return;
    el.scrollIntoView({ block: "center" }); const b = el.querySelector("button"); if (b) b.focus({ preventScroll: true }); };
  const geh = (ziel) => () => { if (vorGeh) vorGeh(); hostGeh(ziel); };
  return (
    <div className="vbe" data-anker="verbunden-schirm" data-objekt={o.art} ref={wurzel} aria-busy={!!st.laedt}>
      {(st.rot > 0 || st.laedt > 0) && <div className="vbe-stand" data-anker="verbunden-stand" role="status">
        {st.rot > 0 && <button type="button" className="vbe-klaeren" onClick={zumRoten}>{st.rot} {tt("zu klären")}</button>}
        {st.rot > 0 && !st.laedt && <Herkunft herkunft={herkunftVerbunden(r)} titel="Zu klären" />}
        {st.laedt > 0 && <span>{tt("Wird gelesen")} …</span>}
      </div>}
      <div className="vbe-gruppen">{mit("voll").map((g) => (
        <section key={g.id} className="vbe-gruppe" data-anker="verbunden-gruppe" data-gruppe={g.id}>
          <h5>{tt(g.titel)}</h5>
          <ul>{g.eintraege.map((e, i) => <Zeile key={`${e.text}|${e.haupt}|${e.wann}|${i}`} e={e} onGeh={e.ziel && host ? geh(e.ziel) : null} />)}</ul>
        </section>))}
      </div>
      <Still wort="Nichts verbunden" gruppen={mit("leer")} anker="verbunden-leer" />
      <Still wort="Nicht gelesen" gruppen={mit("fehlt")} anker="verbunden-ungelesen"><button type="button" onClick={q.erneut}>{tt("Erneut lesen")}</button></Still>
      <Still wort="Für dein Profil nicht offen" gruppen={mit("gesperrt")} anker="verbunden-gesperrt" />
    </div>
  );
}
