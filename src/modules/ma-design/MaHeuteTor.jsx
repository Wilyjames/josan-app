// ============================================================
//  08.11.2026 · MA-DESIGN — LA PORTE DE HEUTE (bascule avec repli).
//
//  App.jsx (jeton A, blocs L19961 et L19964) lui passe, TELS QUELS, les deux éléments
//  d'avant : `lageEl` (<div lage-ma.tor><LageMitarbeiter …/></div>) et `sakraEl`
//  (<SakraMappe …/>). Rien n'est recopié dans App.jsx : la porte lit leurs props.
//   · mode neuf (défaut) : MaHeute (palette mx-) avec ces mêmes sources et ces mêmes portes ;
//   · repli : localStorage « ma.heute » = « alt » → les deux éléments d'avant, inchangés.
// ============================================================
import { tt } from "../../i18n.js";
import { startNaechste, startKw } from "../../lib/smart/startseite.js";
import MaHeute from "./MaHeute.jsx";
import MaKopfTor from "./MaKopfTor.jsx";
import { heuteBasis } from "./heuteBasis.js";
import { heuteAlt } from "./heuteSchalter.js";


// Abweichung melden et Frag Josan vivent juste sous Heute (MaAbweichungMelden QM-01, AssistentFrage) :
// la porte y mène et ouvre le formulaire / pose le curseur, sans second chemin d'écriture.
const oeffne = (sel, fokus = null) => () => { try { const el = document.querySelector(sel); if (!el) return; if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (fokus) { const f = el.querySelector(fokus); if (f && f.focus) f.focus({ preventScroll: true }); } else if (el.click) el.click(); } catch { /* rien */ } };
// « Frag Josan » : le champ de l'assistant (assistent.feld, hors Heute) reste caché sous la coque palette tant
// qu'on ne le demande pas (palette : un seul geste « Frag Josan ») ; le geste le montre, l'amène et y met le curseur.
const josan = () => { try { const el = document.querySelector('[data-anker="assistent.feld"]'); if (!el) return; el.setAttribute("data-mx-offen", "");
  if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); const f = el.querySelector("textarea,input"); if (f && f.focus) f.focus({ preventScroll: true }); } catch { /* rien */ } };
const zeige = (sel) => () => { try { const el = document.querySelector(sel); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } };

export default function MaHeuteTor({ lageEl = null, sakraEl = null, alt = heuteAlt() }) {
  if (alt) return <>{lageEl}{sakraEl}</>;
  const L = (lageEl && lageEl.props && lageEl.props.children && lageEl.props.children.props) || {};
  const S = (sakraEl && sakraEl.props) || {};
  const q = L.heuteQuellen || null;
  const jetzt = new Date();
  const lage = L.lage || null;
  const n = lage ? startNaechste(lage, jetzt) : null;
  const roh = lage && lage.naechste ? lage.naechste : null;
  const zu = L.zurUnterschrift || (S.mappe && S.mappe.zurUnterschrift) || null;
  const basis = heuteBasis({ lage, n, zurUnterschrift: zu, lnFehlt: L.lnFehlt, onPlan: L.onPlan, onDimension: L.onDimension, zeige });
  // Forme courte de la palette : « Mo., 07:00 · BS-014 » (jour court, Baustelle jusqu'au premier « · »).
  const startTag = roh && roh.start ? new Date(roh.start) : null;
  const naechste = n && !n.heute ? { wochentag: startTag && !isNaN(startTag) ? startTag.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, ".") : n.wochentag,
    von: roh && roh.von, baustelle: String(n.baustelle || "").split(" · ")[0] } : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  const nw = hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && hMonat.nachweise.liste.length ? hMonat.nachweise.liste[0] : null;
  const josanHinweis = nw && nw.stueck ? { text: `${tt("Dein")} ${nw.stueck.name || tt("Nachweis")} ${nw.stueck.gueltigBis ? `${tt("läuft am")} ${nw.stueck.gueltigBis} ${tt("ab.")}` : tt("ist zu erneuern.")}`,
    onZiel: q && q.onProfil ? () => q.onProfil("ma-nachweise") : null } : null;
  // L'ancre « lage-ma.tor » reste : le Reiter « heute » EST l'accueil (hotfix 02.11), les bancs et les portes la cherchent.
  return (<div data-anker="lage-ma.tor">
    <MaHeute q={q} name={L.name || S.name || ""} jetzt={jetzt} basis={basis}
      basisGelesen={!!(zu && zu.gemessen && Array.isArray(L.lnFehlt))} naechste={naechste} zurUnterschrift={zu} kw={startKw(jetzt) || ""}
      onPlan={L.onPlan || null} onDokument={S.onDokument || (q && q.onDokument) || null} onNichtErhalten={S.onNichtErhalten || null}
      onAushaenge={S.onGehZu ? () => S.onGehZu({ tab: "chat" }) : null}
      onAbweichung={oeffne('[data-anker="ma.abweichung.oeffnen"]')} onJosan={josan}
      josanHinweis={josanHinweis} /></div>);
}

// L'en-tête passe par le même import (App.jsx L71) : <MaHeuteTor.Kopf …/>.
MaHeuteTor.Kopf = MaKopfTor;
