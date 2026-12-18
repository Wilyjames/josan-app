// ============================================================
//  FENÊTRE P · H6 + LA LISTE SUIT LA KW (clé planspiel:liste_1218) — la liste elle-même, chargée par import() au premier
//  clic sur « Liste » (ListeTor, PlanspielListe.jsx) : ses catalogues ne pèsent jamais sur l'onglet tant qu'on ne l'ouvre pas.
//  Les mêmes éléments que la ville (Baustellen, Abläufe du catalogue, Signale) DANS LA KW du curseur de la ville (PL.bauWoche) :
//  passée = ce qui a été lu, courante, future = le plan ; non lu = « nicht gelesen ». Changer de KW ne relit rien.
//  Une ligne ouvre le même intérieur que la ville (PL_SEITE.innen(id), sinon la fiche). Rem, aucun <select>.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { lesenListe, sortiere, filtere, SORTIERUNGEN, ARTEN, ART_WORT } from "../lesen/liste.js";

const SEITE = 80;
const ZEIT_WORT = Object.freeze({ vergangen: "Vergangene KW · was gelesen wurde", aktuell: "Diese KW", zukunft: "Kommende KW · der Plan" });

/** Le curseur KW : les semaines que la ville a (−12 … +4), ‹ › ; le choix est celui de la ville (même curseur). */
function KwWahl({ r, kwWaehlen }) {
  const w = r.wochen || [];
  const i = w.findIndex((x) => x.montag === r.montag);
  const geh = (d) => { const z = w[i + d]; if (z && kwWaehlen) kwWaehlen(z.montag); };
  return (
    <div className="pl-reihe pl-kwwahl" role="group" aria-label={tt("Kalenderwoche")} data-anker="planspiel-liste.kw">
      <button type="button" className="kn" aria-label={tt("Vorige KW")} disabled={!kwWaehlen || i <= 0} onClick={() => geh(-1)}>‹</button>
      <b>{r.kw ? tt(`KW ${r.kw}`) : tt("KW: nicht gelesen")}</b>
      <button type="button" className="kn" aria-label={tt("Nächste KW")} disabled={!kwWaehlen || i < 0 || i >= w.length - 1} onClick={() => geh(1)}>›</button>
      <span data-zeit={r.zeit || "unbekannt"}>{r.zeit ? tt(ZEIT_WORT[r.zeit]) : tt("Ob vergangen oder geplant: nicht gelesen")}</span>
    </div>
  );
}

export default function PlanspielListe({ profil, quellen, heute = null, oeffnen, kwWaehlen = null }) {
  const [nach, setNach0] = useState("art");
  const [art, setArt0] = useState(null);
  const [suche, setSuche0] = useState("");
  const [zahl, setZahl] = useState(SEITE);
  const neu = (f) => (v) => { f(v); setZahl(SEITE); };   // un autre tri ou filtre : de nouveau la première page
  const setNach = neu(setNach0), setArt = neu(setArt0), setSuche = neu(setSuche0);
  const r = useMemo(() => lesenListe(quellen, { profil, heute }), [quellen, profil, heute]);
  const zeilen = useMemo(() => sortiere(filtere(r.zeilen, { art, suche }), nach), [r, art, suche, nach]);
  const gezeigt = zeilen.slice(0, zahl);
  return (
    <section className="ps-liste" aria-label={tt("Liste der Stadt")} data-anker="planspiel-liste">
      <h3>{tt("Alles in der Stadt, als Liste")}</h3>
      <p className="pl-unter">{r.kw ? tt(`Baustellen, Abläufe und Signale in der KW ${r.kw}. Ein Klick öffnet dasselbe wie in der Karte.`) : tt("Baustellen, Abläufe und Signale. Ein Klick öffnet dasselbe wie in der Karte.")}</p>
      <KwWahl r={r} kwWaehlen={kwWaehlen} />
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
            <li key={z.id} className={z.innenZiel ? "pl-mitinnen" : undefined}>
              <button type="button" className="pl-zeile" data-zustand={z.zustand} data-id={z.id} aria-disabled={z.ziel ? undefined : "true"}
                onClick={() => { if (z.ziel && oeffnen) oeffnen(z.ziel); }}>
                <i aria-hidden="true">{z.zeichen}</i>
                <b>{z.titel}</b>
                <em>{tt(ART_WORT[z.art])}{z.hinweis ? ` · ${tt(z.hinweis)}` : ""}</em>
                <small><span className="pl-wort">{tt(z.wort)}</span>{z.kwWort ? <span className="pl-kw">{tt(z.kwWort)}</span> : null}{z.text ? tt(z.text) : ""}{z.wer && z.wer.length ? ` · ${tt("Wer")}: ${z.wer.join(", ")}` : ""}</small>
              </button>
              {z.innenZiel ? <button type="button" className="kn pl-innen" data-innen={z.innenZiel} aria-label={tt(`Innen: ${z.titel}`)} onClick={() => { if (oeffnen) oeffnen(z.innenZiel); }}>{tt("Innen")}</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="pl-leer">{r.stand === "nicht_gelesen" ? tt("Die Stadt ist noch nicht gelesen.") : tt("Nichts gefunden.")}</p>}
      {zeilen.length > zahl ? <button type="button" className="kn pl-mehr" onClick={() => setZahl(zahl + SEITE)}>{tt(`Weitere zeigen (${zeilen.length - zahl} übrig)`)}</button> : null}
    </section>
  );
}
