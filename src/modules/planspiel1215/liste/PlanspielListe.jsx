// ============================================================
//  FENÊTRE P · H6 AUDIT PLANSPIEL (CV:781, 358-364) — clé planspiel:liste_1218 (AUS = l'onglet Planspiel d'hier, à l'octet).
//  · ListeTor : la bascule « Karte | Liste » au-dessus de la ville et le bandeau de l'état de travail (Echt / Simulation).
//    AUS : rend ses enfants tels quels (aucun élément de plus). AN : la ville reste montée (cachée en « Liste »), rien n'est relu.
//  · PlanspielListe : les mêmes éléments que la ville (Baustellen de la KW montrée, Abläufe du catalogue, Signale), triables,
//    filtrables ; une ligne ouvre le même intérieur que la ville (PL_SEITE.innen(id), sinon la fiche PL_SEITE.oeffne(id)).
//  · ArbeitsBand : dit quand on regarde une simulation et non le réel (même phrase que le bandeau de Mein Zwilling).
//  Lecteur : lesen/liste.js (pur). Nuit de l'Entwurf (jetons --ps-* posés par PlanspielTor sous .ps1215-tor), rem, aucun <select>.
//  Fiche : docs/schalter/planspiel-liste-1218.md.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { stilSetzen } from "./stil.js";
import { ausDerStadt, inDerStadtOeffnen } from "./stadt.js";
import { lesenListe, sortiere, filtere, arbeitsStand, listeAn, SORTIERUNGEN, ARTEN, ART_WORT } from "../lesen/liste.js";

const SEITE = 80;
export function ArbeitsBand({ modus, stand }) {
  const a = arbeitsStand({ modus, stand });
  return (
    <p className="ps-liste-band" role="status" data-art={a.art} data-anker="planspiel-liste.band">
      <b><span aria-hidden="true">{a.zeichen}</span>{tt(a.wort)}</b><span>{tt(a.satz)}</span>
    </p>
  );
}

export function PlanspielListe({ profil, quellen, oeffnen }) {
  const [nach, setNach0] = useState("art");
  const [art, setArt0] = useState(null);
  const [suche, setSuche0] = useState("");
  const [zahl, setZahl] = useState(SEITE);
  const neu = (f) => (v) => { f(v); setZahl(SEITE); };   // un autre tri ou filtre : de nouveau la première page
  const setNach = neu(setNach0), setArt = neu(setArt0), setSuche = neu(setSuche0);
  const r = useMemo(() => lesenListe(quellen, { profil }), [quellen, profil]);
  const zeilen = useMemo(() => sortiere(filtere(r.zeilen, { art, suche }), nach), [r, art, suche, nach]);
  const gezeigt = zeilen.slice(0, zahl);
  return (
    <section className="ps-liste" aria-label={tt("Liste der Stadt")} data-anker="planspiel-liste">
      <h3>{tt("Alles in der Stadt, als Liste")}</h3>
      <p className="pl-unter">{r.kw ? tt(`Baustellen der KW ${r.kw}, Abläufe und Signale. Ein Klick öffnet dasselbe wie in der Karte.`) : tt("Baustellen, Abläufe und Signale. Ein Klick öffnet dasselbe wie in der Karte.")}</p>
      <div className="pl-reihe" role="group" aria-label={tt("Art")}>
        <span>{tt("Zeigen")}</span>
        <button type="button" className="kn" aria-pressed={art === null} onClick={() => setArt(null)}>{tt("Alle")}<em>{r.stand === "nicht_gelesen" ? tt("nicht gelesen") : r.zeilen.length}</em></button>
        {ARTEN.map((k) => (
          <button key={k} type="button" className="kn" aria-pressed={art === k} onClick={() => setArt(k)} data-art={k}>
            {tt(k === "baustelle" ? "Baustellen" : k === "ablauf" ? "Abläufe" : "Signale")}<em>{r.zahl[k] == null ? tt("nicht gelesen") : r.zahl[k]}</em>
          </button>
        ))}
      </div>
      <div className="pl-reihe" role="group" aria-label={tt("Sortieren")}>
        <span>{tt("Sortieren nach")}</span>
        {SORTIERUNGEN.map((s) => <button key={s.id} type="button" className="kn" aria-pressed={nach === s.id} onClick={() => setNach(s.id)} data-sort={s.id}>{tt(s.wort)}</button>)}
      </div>
      <div className="pl-reihe">
        <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={tt("Suchen …")} aria-label={tt("In der Liste suchen")} />
      </div>
      {r.nichtGelesen.map((n) => <p key={n.art} className="pl-nicht">{tt(n.satz)}</p>)}
      {gezeigt.length ? (
        <ul>
          {gezeigt.map((z) => (
            <li key={z.id}>
              <button type="button" className="pl-zeile" data-zustand={z.zustand} data-id={z.id} aria-disabled={z.ziel ? undefined : "true"}
                onClick={() => { if (z.ziel && oeffnen) oeffnen(z.ziel); }}>
                <i aria-hidden="true">{z.zeichen}</i>
                <b>{z.titel}</b>
                <em>{tt(ART_WORT[z.art])}{z.hinweis ? ` · ${tt(z.hinweis)}` : ""}</em>
                <small><span className="pl-wort">{tt(z.wort)}</span>{z.text ? tt(z.text) : ""}{z.wer && z.wer.length ? ` · ${tt("Wer")}: ${z.wer.join(", ")}` : ""}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="pl-leer">{r.stand === "nicht_gelesen" ? tt("Die Stadt ist noch nicht gelesen.") : tt("Nichts gefunden.")}</p>}
      {zeilen.length > zahl ? <button type="button" className="kn pl-mehr" onClick={() => setZahl(zahl + SEITE)}>{tt(`Weitere zeigen (${zeilen.length - zahl} übrig)`)}</button> : null}
    </section>
  );
}

/** La bascule « Karte | Liste » et le bandeau, autour de la ville. AUS : les enfants, tels quels.
 *  `an`, `holen`, `oeffnen`, `takt` : les portes des bancs. */
export function ListeTor({ profil, children, an = schalterAn, holen = ausDerStadt, oeffnen = inDerStadtOeffnen, takt = 1500 }) {
  const ein = listeAn(an);
  const [blick, setBlick] = useState("karte");
  const [lage, setLage] = useState(() => (ein ? holen() : null));
  useEffect(() => { if (ein) stilSetzen(); }, [ein]);
  // le bandeau suit la ville (un Spiel lancé dans la carte) ; la liste est relue à chaque bascule
  useEffect(() => {
    if (!ein || !takt) return undefined;
    const t = setInterval(() => {
      let n = null; try { n = holen(); } catch { n = null; }
      if (n) setLage((v) => (v && v.modus === n.modus && v.stand === n.stand ? v : { ...(v || n), modus: n.modus, stand: n.stand }));
    }, takt);
    return () => clearInterval(t);
  }, [ein, holen, takt]);
  if (!ein) return <>{children}</>;
  const zeige = (b) => {
    if (b === "liste") { try { setLage(holen()); } catch { /* ville pas prête */ } }
    else setTimeout(() => { try { window.dispatchEvent(new Event("resize")); } catch { /* sans fenêtre */ } }, 0);   // la ville se remesure
    setBlick(b);
  };
  return (
    <div className="ps-liste-tor" data-blick={blick}>
      <ArbeitsBand modus={lage && lage.modus} stand={lage && lage.stand} />
      <div className="ps-liste-wahl" role="group" aria-label={tt("Ansicht der Stadt")}>
        <button type="button" aria-pressed={blick === "karte"} data-geste="planspiel-liste-karte" onClick={() => zeige("karte")}>{tt("Karte")}</button>
        <button type="button" aria-pressed={blick === "liste"} data-geste="planspiel-liste-liste" onClick={() => zeige("liste")}>{tt("Liste")}</button>
      </div>
      <div hidden={blick === "liste"}>{children}</div>
      {blick === "liste" ? <PlanspielListe profil={profil} quellen={lage ? lage.quellen : null} oeffnen={(id) => { zeige("karte"); setTimeout(() => oeffnen(id), 0); }} /> : null}
    </div>
  );
}

export default ListeTor;
