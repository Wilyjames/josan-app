// ============================================================
//  08.11.2026 · MA-DESIGN — LA PORTE DE HEUTE (bascule avec repli).
//
//  App.jsx (jeton A, blocs L19961 et L19964) lui passe, TELS QUELS, les deux éléments
//  d'avant : `lageEl` (<div lage-ma.tor><LageMitarbeiter …/></div>) et `sakraEl`
//  (<SakraMappe …/>). Rien n'est recopié dans App.jsx : la porte lit leurs props.
//   · mode neuf (défaut) : MaHeute (palette mx-) avec ces mêmes sources et ces mêmes portes ;
//   · repli : localStorage « ma.heute » = « alt » → les deux éléments d'avant, inchangés.
// ============================================================
import { josanFeldOeffnen } from "./josanOeffnen.js"; import { NACHWEIS_ZIEL, springen } from "../maHeute/knoepfe1224.js";   // 24.12 : l'ancre « ma-nachweise » n'existe plus, le lien restait en haut du Profil
import { palettePastille } from "./paletteKopf.js";
import { tt } from "../../i18n.js"; import { lesbarAn, maLageGelesen } from "../../lib/lesbarErledigt1215.js";
import { startNaechste, startKw } from "../../lib/smart/startseite.js";
import MaHeute from "./MaHeute.jsx"; import BautagebuchHeute from "../bautagebuch/components/BautagebuchHeute.jsx";
import StatusNichtAngekommen from "../antraege/components/StatusOffen.jsx";   // MA-1 23.12 : une fin de travail refusée se dit
import DeineLageKarte from "./DeineLage.jsx";
import { deineLageSetzen } from "./deineLageQuelle.js";
import UnterwegsLeiste from "../../components/UnterwegsLeiste.jsx";
import { mq2StilEinsetzen } from "../maDesign2/stil.js";
import MaKopfTor from "./MaKopfTor.jsx"; import MaAbend, { MaAbendKarte } from "../smart/profil/MaAbend.jsx";   import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { heuteBasis } from "./heuteBasis.js";
import { heuteAlt } from "./heuteSchalter.js";
import { useNeuInTeamDaten } from "./neuInTeamDaten.js";
import { usePaletteSaatBereit, demoSaatKette } from "./paletteSaat.js";

/** MaHeute avec « Neu in Team » (A 10:06Z : MaHeuteTor ne le passait pas, la carte de dk-heute.png ne montait jamais). */
// Recette APRÈS-A (A 17:20Z, « two children with the same key », Heute au bureau) : des semis du monde palette (B3,
// maB3Palette.js mitUhr) remplacent `globalThis.Date` le temps de leurs écritures. Rendue pendant ce temps, la page lit
// une horloge qui recule (02.11, 03.11…) : « Diese Woche » gardait des jours d'une autre semaine. Heute attend donc la
// fin des semis, comme la cloche de l'en-tête (usePaletteSaatBereit). Hors monde palette (prod) : prêt d'emblée.
function MaHeuteMitTeam(props) {
  const bereit = usePaletteSaatBereit();
  const neuInTeam = useNeuInTeamDaten(props.q, props.name);
  if (!bereit) return <div className="mx-page" data-anker="ma-heute.saat" aria-busy="true"><div className="mx-skel" aria-label={tt("Wird geladen")}><i /><i /><i /></div></div>;
  return <MaHeute {...props} neuInTeam={neuInTeam} unterwegs={<>{props.unterwegs}<BautagebuchHeute q={props.q} name={props.name} jetzt={props.jetzt} /><StatusNichtAngekommen meId={(props.q && props.q.me && props.q.me.id) || ""} /></>} />;   // A2 1223 : « Bautagebuch » du Sakra, sous la carte de sa Schicht
}


// Abweichung melden et Frag Josan vivent juste sous Heute (MaAbweichungMelden QM-01, AssistentFrage) :
// la porte y mène et ouvre le formulaire / pose le curseur, sans second chemin d'écriture.
const oeffne = (sel, fokus = null) => () => { try { const el = document.querySelector(sel); if (!el) return; if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (fokus) { const f = el.querySelector(fokus); if (f && f.focus) f.focus({ preventScroll: true }); } else if (el.click) el.click(); } catch { /* rien */ } };
const zeige = (sel) => () => { try { const el = document.querySelector(sel); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } };

export default function MaHeuteTor({ lageEl = null, sakraEl = null, alt = heuteAlt() }) {
  if (alt) return <>{lageEl}{sakraEl}</>;
  mq2StilEinsetzen();
  const L = (lageEl && lageEl.props && lageEl.props.children && lageEl.props.children.props) || {};
  const S = (sakraEl && sakraEl.props) || {};
  const q = L.heuteQuellen || null;
  const jetzt = new Date();
  const lage = L.lage || null;
  const n = lage ? startNaechste(lage, jetzt) : null;
  const roh = lage && lage.naechste ? lage.naechste : null;
  const zu = L.zurUnterschrift || (S.mappe && S.mappe.zurUnterschrift) || null;
  const basisRoh = heuteBasis({ lage, n, zurUnterschrift: zu, lnFehlt: L.lnFehlt, onPlan: L.onPlan, onSchicht: q && q.onSchicht, onDimension: L.onDimension, zeige });
  // Forme courte de la palette : « Mo., 07:00 · BS-014 » (jour court, Baustelle jusqu'au premier « · »).
  const startTag = roh && roh.start ? new Date(roh.start) : null;
  const naechste = n && !n.heute ? { wochentag: startTag && !isNaN(startTag) ? startTag.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, ".") : n.wochentag,
    von: roh && roh.von, baustelle: String(n.baustelle || "").split(" · ")[0] } : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  const nw = hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && hMonat.nachweise.liste.length ? hMonat.nachweise.liste[0] : null;
  // « Dein Führerschein-Nachweis läuft am 30.11. ab. » (heute-*.png) : le nom de la pièce, « -Nachweis » quand le nom
  // ne le dit pas, et le jour court (jamais l'ISO).
  const nwName = nw && nw.stueck ? String(nw.stueck.name || "") : "";
  const nwText = nwName ? (/nachweis/i.test(nwName) ? nwName : `${nwName}-${tt("Nachweis")}`) : tt("Nachweis");
  const nwBis = nw && nw.stueck && /^\d{4}-\d{2}-\d{2}/.test(String(nw.stueck.gueltigBis || "")) ? `${String(nw.stueck.gueltigBis).slice(8, 10)}.${String(nw.stueck.gueltigBis).slice(5, 7)}.` : (nw && nw.stueck && nw.stueck.gueltigBis) || "";
  const josanHinweis = nw && nw.stueck ? { text: `${tt("Dein")} ${nwText} ${nwBis ? `${tt("läuft am")} ${nwBis} ${tt("ab.")}` : tt("ist zu erneuern.")}`,
    onZiel: q && q.onProfil ? () => springen(NACHWEIS_ZIEL) : null } : null;
  // Une seule pièce à renouveler : la carte « Josan denkt mit » la dit (heute-*.png), la ligne « Nachweis erneuern » ne
  // la répète pas. Plusieurs : la ligne reste (elle les compte).
  // DÉCISION A 03:25Z : la ligne « Deine Lage » du menu de l'en-tête (téléphone) lit ces mêmes props.
  deineLageSetzen(lage ? { lage, dimensionen: L.dimensionen || [], onDimension: L.onDimension || null } : null);
  const basis = josanHinweis && hMonat.nachweise.liste.length === 1 ? basisRoh.filter((z) => z.id !== "nachweise") : basisRoh;
  // L'ancre « lage-ma.tor » reste : le Reiter « heute » EST l'accueil (hotfix 02.11), les bancs et les portes la cherchent.
  const seite = (<div data-anker="lage-ma.tor">
    <MaHeuteMitTeam q={q} name={L.name || S.name || ""} jetzt={jetzt} basis={basis} lage={lage}
      basisGelesen={!!(zu && zu.gemessen && Array.isArray(L.lnFehlt)) && (!lesbarAn() || maLageGelesen(lage))} naechste={naechste} zurUnterschrift={zu} kw={startKw(jetzt) || ""}
      onPlan={L.onPlan || null} onDokument={S.onDokument || (q && q.onDokument) || null} onNichtErhalten={S.onNichtErhalten || null}
      // V-18 (ba-01) : « Lesen » ouvre le Schwarzes Brett dans Team (q.onBrett, App.jsx — RENDU FAUTE à A) ; sans lui, Team comme avant.
      onAushaenge={q && q.onBrett ? () => q.onBrett() : S.onGehZu ? () => S.onGehZu({ tab: "chat" }) : null}
      onAbweichung={oeffne('[data-anker="ma.abweichung.oeffnen"]')} onJosan={josanFeldOeffnen}
      josanHinweis={josanHinweis}
      abend={q && zwillingEinsAn() ? (offen) => <MaAbendKarte lage={lage} data={q.data} person={{ name: L.name || S.name || "", maId: q.me && q.me.id }} jetzt={jetzt} onPlan={L.onPlan || null} offen={offen} /> : null}
      // Audit de parité (A 09.11 00:35Z) : la bande Unterwegs est la SEULE à lancer la file hors ligne (montage, `online`,
      // « Jetzt übertragen »). Sans elle, une signature prise sans réseau ne repartait plus. Habit palette, muette en ligne.
      unterwegs={sakraEl ? <UnterwegsLeiste unterwegs={S.unterwegs || null} mappe={S.mappe || null} name={S.name || ""} maId={S.maId || null}
        person={S.person || null} onDokument={S.onDokument || null} still klasse="mx-card mx-q-uw" /> : null}
      // Parité Heute b — « Deine Lage » (horizons, dimensions) de l'ancien Heute. DÉCISION A 09.11 02:00Z (doublon FIX-TEAM / 2c) :
      // la carte de FIX-TEAM (DeineLage.jsx, mêmes props que l'ancien LageMitarbeiter) ; MaLage.jsx de 2c n'est plus montée.
      lageKarte={lage ? <DeineLageKarte lage={lage} dimensionen={L.dimensionen || []} onDimension={L.onDimension || null} /> : null} /></div>);
  return q && zwillingEinsAn() ? <><MaAbend data={q.data} person={{ name: L.name || S.name || "", maId: q.me && q.me.id }} jetzt={jetzt} onPlan={L.onPlan || null} onSchicht={q.onSchicht || null} />{seite}</> : seite;   // S3-PROFILE (23.12) : « Geändert », au-dessus de Heute (le soir : `abend`, sous la Schicht) ; AUS : la page d'hier
}

// L'en-tête passe par le même import (App.jsx L71) : <MaHeuteTor.Kopf …/>.
MaHeuteTor.Kopf = MaKopfTor;
// La chaîne du semis démo s'inscrit par le même import (App.jsx) : la cloche attend sa fin (paletteSaat.js).
MaHeuteTor.demoSaatKette = demoSaatKette;
// Les pastilles de la barre dans le monde « palette » (DEV seulement ; en prod, rend la fonction reçue).
MaHeuteTor.palettePastille = palettePastille;
