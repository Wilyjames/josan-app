// ============================================================
//  03.11.2026 · DIE BANDE EINER ZENTRALE — über jedem Schirm, der zu einer
//  Zentrale gehört : der Name der Zentrale, ihr Satz, und ihre Module als
//  Karten. Ein Klick = `go(view)`, derselbe Weg wie das Menü (Rechte
//  inklusive). Warum : `zentralen.js`.
//  Zweite Hand (Inhaber : « grossier … on doit se repérer ») : jedes Modul
//  trägt die Ikone, die es im Menü trägt — dasselbe Zeichen hier und dort ;
//  keine Nummer, kein Emoji. Das geöffnete Modul ist die goldene Karte.
// ============================================================
import { tt } from "../../i18n.js";
import { zentraleBand, kontoBand, EIGENER_KOPF } from "./zentralen.js";
import LinienIcon from "./LinienIcon.jsx"; import "./zentraleBand.css";

// REFONTE 11.2026 (canvas v32, Szene.dc.html) : le sigle du Ressort dans la pastille de gauche,
// peint par la feuille (refonte/szene.js, attribut data-kurz) : aucun texte ajoute au DOM.
// Sans sigle (Mein Konto), l icone au trait reste.
const KURZ = Object.freeze({ kraftstoff: "KS", fuhrpark: "FP", unterkunft: "UK", fahrgemeinschaft: "FG", planung: "DI", protokoll: "PA", material: "MA", lohn: "LG", statistik: "CO", koordination: "KO", kommunikation: "KM", qualitaet: "QM", projekt: "PJ", assistenz: "AS", leistungsnachweise: "LN", system: "VS", personal: "PE" });

/** Ein Abschnitt von « Mein Konto » : der Abschnitt, dessen Titel so heißt. */
function zumAbschnitt(knopf, titel) {
  const schirm = knopf && knopf.closest ? knopf.closest(".konto-schirm") : null;
  const ziel = schirm && [...schirm.querySelectorAll(".sec")].find((s) => {
    const t = s.querySelector(".sec-t");
    return t && t.textContent.trim() === tt(titel);
  });
  if (ziel && ziel.scrollIntoView) ziel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Au telephone la bande defile en largeur : le module ouvert est ramene dans la bande (sa seule barre, jamais la page).
const zeigeAktiv = (el) => { const n = el && el.parentElement; if (!n || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(), b = n.getBoundingClientRect(); if (r.right > b.right || r.left < b.left) n.scrollLeft += r.left - b.left - 16; };

// KOMM-11 (08.11) : à 320 la bande coupait « Durch… » net. Comme la palette (.xs.ovf de team.js) : l'état de
// débordement est posé sur la bande (data-ueberlauf = start | mitte | ende), le fondu se met du côté qui déborde
// (zentraleBand.css). Rien n'est posé quand tout tient. Ref à nettoyage (React 19).
const ueberlauf = (n) => {
  if (!n) return undefined;
  const setzen = () => {
    const mehr = n.scrollWidth - n.clientWidth;
    const z = mehr <= 1 ? "" : n.scrollLeft <= 1 ? "start" : n.scrollLeft >= mehr - 1 ? "ende" : "mitte";
    if ((n.dataset.ueberlauf || "") !== z) { if (z) n.dataset.ueberlauf = z; else delete n.dataset.ueberlauf; }
  };
  setzen();
  n.addEventListener("scroll", setzen, { passive: true });
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(setzen) : null;
  if (ro) ro.observe(n);
  return () => { n.removeEventListener("scroll", setzen); if (ro) ro.disconnect(); };
};

export default function ZentraleBand({ view, nav, go, konto = null }) {
  // 04.11.2026 : « Mein Konto » trägt seine Zentrale — die Karten sind seine Abschnitte.
  const z = konto ? kontoBand(konto) : zentraleBand(view, nav);
  if (!z) return null;
  return (
    <section className="zentrale no-print" data-anker={`zentrale.${z.id}`} aria-label={tt(z.titel)} data-kompakt={EIGENER_KOPF.includes(view) ? "ja" : undefined}>
      <div className="zentrale-kopf">
        <span className="zentrale-ic" aria-hidden="true" data-kurz={KURZ[z.id]}><LinienIcon name={z.linie} size={24} /></span>
        <div className="zentrale-text">
          <span className="zentrale-ueber">{tt("Ressort")} · {z.glieder.length} {tt(z.wort || "Module")}</span>
          <h2 className="zentrale-titel">{tt(z.titel)}</h2>
          <p className="zentrale-satz">{tt(z.satz)}</p>
        </div>
      </div>
      <nav className="zentrale-glieder" ref={ueberlauf} aria-label={tt("Module des Ressorts")}>
        {z.glieder.map((g) => (
          <button key={g.view} type="button" className={"zentrale-glied" + (g.an ? " an" : "")} aria-current={g.an ? "page" : undefined} ref={g.an ? zeigeAktiv : undefined} title={g.unter ? tt(g.unter) : undefined}
            data-anker={`zentrale.${z.id}.${g.view}`} onClick={(ev) => { if (konto) { zumAbschnitt(ev.currentTarget, g.titel); return; } if (!g.an && typeof go === "function") go(g.view); }}>
            <span className="zentrale-glied-ic" aria-hidden="true">{g.ikone || (g.linie ? <LinienIcon name={g.linie} size={18} /> : null)}</span>
            <span className="zentrale-glied-text">
              <b className="zentrale-glied-t">{tt(g.label)}</b>
              <span className="zentrale-glied-u">{tt(g.unter)}</span>
            </span>
          </button>))}
      </nav>
      {z.team && (
        // KOMM 08.11 (Wilfrid) : « Team » remplace Showroom et Mitteilungen (Anträge garde sa carte) —
        // leurs écrans s'ouvrent ici, comme onglets de Team ; même `go`, mêmes droits (seuls les écrans du menu).
        <nav className="zentrale-team" data-anker={`zentrale.${z.id}.team`} aria-label={tt("Team")}>
          {z.team.map((t) => (
            <button key={t.view} type="button" className={"zentrale-team-reiter" + (t.an ? " an" : "")} aria-current={t.an ? "page" : undefined}
              data-anker={`zentrale.${z.id}.team.${t.view}`} onClick={() => { if (!t.an && typeof go === "function") go(t.view); }}>
              {tt(t.label)}
            </button>))}
        </nav>)}
    </section>);
}
