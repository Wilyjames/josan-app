// ============================================================
//  08.11.2026 · MA-DESIGN — LA PORTE DE L'EN-TÊTE MA (jeton A : App.jsx L19790–L19908, sur place).
//
//  App.jsx lui passe, TEL QUEL, l'en-tête d'avant (`altEl` = <header className="mahead">…</header>).
//   · mode neuf (défaut) : .mx-top de la palette — date · KW (+ « Nicht stören »), salut,
//     puis TOUS les gestes de droite d'avant, inchangés (avatar/Profil, Tutorial, Suche, cloche
//     NotificationBell, Avatar, Abmelden) : aucun geste perdu, aucun second chemin ;
//   · repli : localStorage « ma.kopf » = « alt » → l'en-tête d'avant, inchangé.
// ============================================================
import { Children, isValidElement, useEffect, useRef, useState } from "react";
import { Ic, Sheet } from "./MaHeute.jsx"; import AppInstallieren from "../pwa/AppInstallieren.jsx";
import { nichtStoerenLesen } from "../notifications/nichtStoeren.js";
import { tt } from "../../i18n.js";
import { kopfDatum, heuteSchichten, heuteHauptSchicht, schichtPhase } from "../maHeute/logic.js";
import { kopfGruss, initialen, kopfTitel, kopfOhneKw, nichtStoerenAbfrage, grussVorname } from "./kopfLogik.js"; import { grussAn } from "../../lib/hotfixGutenTag1215.js"; import { EntlastenMaGruss } from "../../components/EntlastenFalte.jsx";   // AUDIT2-1113 : jamais un identifiant dans le salut
import { KopfSlotPlatz } from "./MaKopfSlot.jsx"; import { titelMaCss } from "../../lib/titelV2_1222.js";   // css:v2_titel_normal_ma_1222 (AUS : "")
import { kopfAlt } from "./heuteSchalter.js"; import { maKartenStil } from "../../lib/maKarten1222.jsx";   // css:v2_ma_karten_1222 (AUS : null)
import { josanUeberKnopf } from "./josanOeffnen.js";
import { glockePalette, nichtStoerenPaletteLeser, paletteWeltMarkieren } from "./paletteKopf.js";
import { kopfMenuSetzen } from "./kopfMenu.js";
import { teamPastilleAn } from "../maHeute/teamRest.js"; import TeamRestZaehler from "../maHeute/components/TeamRestZaehler.jsx";   // nuit 1121 : le reste de Team, sous interrupteur
import { useGlockeSaatBereit } from "./paletteSaat.js";
import { herkunftMerken, herkunftDurch, herkunftGeste, herkunftVergessen, herkunftZurueck } from "./standHerkunft.js"; import DeineLageKarte from "./DeineLage.jsx"; import { zuAntraege } from "../../lib/navigation/zuAntraege.js";
import { deineLageQuelle } from "./deineLageQuelle.js";
import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js"; import { MeinStandZeile, MeinStandInhalt } from "../zwillingMa/Einstieg.jsx"; import { maErweitertAn, maZwillingSichtbarAn, MZ_TITEL, MZ_OEFFNEN } from "../zwillingMa/schalter.js";   // M3 08.12 : jumeau étendu MA (zwilling:ma_erweitert_1208 ; AUS : null, rien chargé)

const rechtsVon = (el) => {
  const kinder = el && el.props ? Children.toArray(el.props.children) : [];
  const r = kinder.find((k) => isValidElement(k) && k.props && k.props.className === "mahead-r");
  return r ? Children.toArray(r.props.children).filter(Boolean) : [];
};
// Palette : la cloche et l'avatar à droite du salut, rien d'autre (DÉCIDÉ A 04:22Z). Les autres gestes
// d'avant (Profil, Tutorial, Unterweisung, Suche, Avatar, Abmelden…) passent dans un menu (mx-sheet)
// ouvert par l'avatar rond : MÊMES onClick, rien de supprimé.
// L'amorce du tutoriel intégré (profil + sicht, pas d'onClick à elle : elle porte le sien).
const istAnstoss = (k) => isValidElement(k) && k.props && typeof k.props.profil === "string" && "sicht" in k.props;
// L'Avatar d'avant (id, name, size ; ni geste ni mot) : une pastille « M » dorée sans texte dans le menu, absente de la
// maquette — le nom est déjà le titre du menu et l'avatar rond son bouton (css fxwi) : il n'y entre pas.
const istDekoAvatar = (k) => isValidElement(k) && k.props && "size" in k.props && "name" in k.props
  && typeof k.props.onClick !== "function" && !k.props.title && !k.props["aria-label"];
const istHaupt = (k) => isValidElement(k) && k.props && (k.props["data-anker"] === "ma-avatar" || (k.props.who && k.props.who.art === "ma"));

// P6 (C coque 8728, A 16:12Z) : les gestes d'avant portaient des emojis (🎓 Tutorial, 🔎 Suchen) au milieu des SVG de la
// palette : dans le menu, leur icône est celle de la palette. Les autres gardent la leur (SVG, initiale du Profil).
const MENU_ICON = Object.freeze({ Tutorial: "learn", Suchen: "search" });

/** Les lignes du menu de l'avatar (mx-sheet) : le Profil, puis les autres gestes d'avant, puis « Frag Josan ».
 *  Exporté pour le banc (css fxwi : chaque ligne a un mot lisible). */
export function KopfGesten({ altEl = null, zu = () => {}, onLage = null, lage = deineLageQuelle() }) {
  const rechts = rechtsVon(altEl);
  const profil = rechts.find((k) => istHaupt(k) && k.props["data-anker"] === "ma-avatar") || null;
  const neben = rechts.filter((k) => !istHaupt(k) && !istDekoAvatar(k));
  // Une ligne du menu par geste : son mot (title / aria-label), son icône d'avant, SON onClick ; un geste
  // sans onClick (TutorialAnstoss, Avatar) est rendu tel quel.
  const zeile = (k, i) => {
    const wort = k.props.title || k.props["aria-label"];
    // css fxwi (A 13:22Z) : aucune ligne sans libellé. L'amorce du tutoriel (TutorialAnstoss : « 🎓 0 / 1 », chapitres vus
    // de cet écran) reçoit son mot ; elle peut ne rien rendre (bascule fermée), la ligne se tait alors (CSS :has).
    if (istAnstoss(k)) return (<div key={"t" + i} className="mx-row" data-anker="ma-kopf-tutorial-anstoss" onClick={(ev) => { const b = ev.currentTarget && ev.currentTarget.querySelector ? ev.currentTarget.querySelector("button") : null; /* revue 11.11 : le libellé ouvre la visite (par le bouton de l'amorce), puis le menu se ferme (la visite vit dans TutorialHost) */ if (b && !b.contains(ev.target)) b.click(); else zu(); }}>
      <span className="mx-ri">{k}</span><span className="mx-tx"><b>{tt("Diese Seite erklären")}</b><small>{tt("Kapitel gesehen")}</small></span></div>);
    if (typeof k.props.onClick !== "function" || !wort) return <div key={"r" + i} className="mx-row">{k}</div>;
    return (<button key={"g" + i} type="button" className="mx-row" data-anker={k.props["data-anker"] || undefined}
      onClick={(ev) => { zu(); k.props.onClick(ev); }}>
      <span className="mx-ri" aria-hidden="true">{MENU_ICON[wort] ? <Ic n={MENU_ICON[wort]} /> : k.props.children}</span><span className="mx-tx"><b>{tt(wort)}</b></span><Ic n="chev" /></button>);
  };
  return (
    <div className="mx-rows" data-anker="ma-kopf-gesten">
      {profil ? zeile(profil, "p") : null}<button type="button" className="mx-row" data-anker="ma-kopf-antraege" onClick={() => { zu(); zuAntraege(); }}>
        <span className="mx-ri" aria-hidden="true"><Ic n="doc" /></span><span className="mx-tx"><b>{tt("Anträge")}</b></span><Ic n="chev" /></button>
      {neben.map(zeile)}
      {/* DÉCISION A 03:25Z : « Deine Lage » (horizons, dimensions) passe ici au téléphone — zéro hauteur dans Heute. */}
      {lage && typeof onLage === "function" ? <button type="button" className="mx-row" data-anker="ma-kopf-lage" onClick={() => { zu(); onLage(); }}>
        <span className="mx-ri" aria-hidden="true"><Ic n="plan" /></span><span className="mx-tx"><b>{tt("Deine Lage")}</b><small>{tt("Heute, 7 und 30 Tage")}</small></span><Ic n="chev" /></button> : null}
      <button type="button" className="mx-row" data-anker="ma-kopf-josan" onClick={() => { zu(); josanUeberKnopf(); }}>
        <span className="mx-ri" aria-hidden="true"><Ic n="spark" /></span><span className="mx-tx"><b>{tt("Frag Wily")}</b></span><Ic n="chev" /></button><AppInstallieren form="ma" icon={<Ic n="plus" />} />
    </div>);
}

// A 04:13Z : la ligne « Deine Lage » ne doit pas attendre Heute (app ouverte sur Plan…). La coque passe `lageQuelle` (MÊMES props que
// Heute, calculées à l'ouverture du menu) ; Heute déjà rendu → sa source ; sinon la coque. Rien d'autre n'est calculé ici.
export function lageFuerMenu(lageQuelle) { // eslint-disable-line react-refresh/only-export-components
  const h = deineLageQuelle(); if (h) return h;
  try { const q = typeof lageQuelle === "function" ? lageQuelle() : null; return q && q.lage ? q : null; } catch { return null; }
}

export default function MaKopfTor({ altEl = null, name = "", daten = null, meId = "", tab = "heute", nurLesen = false, lageQuelle = null, alt = kopfAlt() }) {
  // « 🌙 Nicht stören » : la même lecture que KopfZeile (maHeute), dite dans la ligne de date de la palette.
  const [ns, setNs] = useState(null);
  const [menu, setMenu] = useState(false);
  const [lageBlatt, setLageBlatt] = useState(null);
  const [standBlatt, setStandBlatt] = useState(false);   // M3 08.12 : « Mein Stand »
  // A 14:22Z (DÉCIDÉ) : la bannière de la cloche n'annonce que les avis arrivés APRÈS le premier chargement ; ceux déjà là
  // se voient par la pastille. La cloche le fait déjà (ankunft.js : sa première lecture est la base). Dans le monde palette
  // (DEV), le semis écrit encore ses avis après le montage (« Schicht erfasst », demoWeltRest, +3,7 s) : la cloche ne s'y
  // monte qu'une fois le semis fini, pour que sa première lecture les trouve DÉJÀ LÀ. En production : toujours vrai.
  const saatBereit = useGlockeSaatBereit();   // 09.11 2c : et le semis démo (paletteSaat.js, demoSaatKette)
  const jetzt = new Date();
  let phase, frei = false;
  try { const alle = daten ? heuteSchichten(daten, name, meId, jetzt) : null; frei = !!alle && !alle.length;
    const s0 = alle ? heuteHauptSchicht(alle, jetzt) : null; phase = s0 ? schichtPhase(s0, jetzt).phase : null; } catch { phase = null; }
  // Sous « viewAs » (nurLesen : la Dispo regarde l'app d'un MA) : le réglage « Nicht stören » est celui de l'APPAREIL
  // qui regarde, pas du MA → aucune lecture, rien d'affiché (C.rel-k4, M1).
  useEffect(() => {
    const p = nichtStoerenAbfrage({ alt, nurLesen, lesen: nichtStoerenPaletteLeser(nichtStoerenLesen, frei) });
    if (!p) return undefined;
    let lebt = true; p.then((x) => { if (lebt) setNs(x); }, () => {});
    return () => { lebt = false; };
  }, [alt, nurLesen, frei]);
  // Monde « palette » (DEV) : la cloche garde 5 non lues, comme les captures (vraies lectures, paletteKopf.js).
  const glockeWer = (rechtsVon(altEl).find((k) => isValidElement(k) && k.props && k.props.who && k.props.who.art === "ma") || { props: {} }).props.who || null;
  const werId = glockeWer ? glockeWer.id : null;
  // A 05:50Z : c'est MOI qui fixe le compte final, APRÈS tous les fragments (certains sèment plus tard, B3 à +2 s) :
  // on règle tout de suite, puis encore à +4 s et +10 s.
  useEffect(() => {
    if (alt || nurLesen || !werId) return undefined;
    const t = [0, 4000, 10000].map((ms) => setTimeout(() => { glockePalette(glockeWer).catch(() => {}); }, ms));
    return () => t.forEach(clearTimeout);
  }, [alt, nurLesen, werId]); // eslint-disable-line react-hooks/exhaustive-deps
  // Au bureau, le panneau (« MA-13 · Profil ») ouvre ce menu : l'en-tête n'y montre plus l'avatar (dk-*.png).
  useEffect(() => (alt ? undefined : kopfMenuSetzen(() => setMenu(true))), [alt]);
  useEffect(() => { paletteWeltMarkieren(); }, []);  const tabRef = useRef(tab); useEffect(() => { const r = () => herkunftDurch(tabRef.current); window.addEventListener("popstate", r); return () => window.removeEventListener("popstate", r); }, []); useEffect(() => { tabRef.current = tab; }, [tab]);   /* une seule écoute, posée avant celle de la coque : elle voit encore l'écran quitté */  useEffect(() => { if (alt || nurLesen || !maErweitertAn() || !maZwillingSichtbarAn()) return undefined; const auf = () => setStandBlatt(true); window.addEventListener(MZ_OEFFNEN, auf); return () => window.removeEventListener(MZ_OEFFNEN, auf); }, [alt, nurLesen]);   // DOK 14.12 : « Alles ansehen » de Heute (ma:mein_zwilling_sichtbar_1214)
  if (alt) return altEl;
  const rechts = rechtsVon(altEl);
  const glocke = rechts.filter((k) => istHaupt(k) && k.props["data-anker"] !== "ma-avatar");
  const zu = () => setMenu(false);
  // Z0 23.12 (zwilling:nach_planspiel_1223 ; AUS : comme hier) : la liste de cette feuille est CELLE que Heute calcule. Ouverte depuis Plan, Stunden ou Team, elle
  // attendait pour toujours : Heute n'était pas monté. Il s'ouvre donc derrière la feuille, par la porte que la coque donne déjà (sans entrée de plus à ce geste).
  const standAuf = () => {
    const q = zwillingNeuAn() && tab !== "heute" && lageQuelle ? lageQuelle() : null;
    herkunftVergessen(); if (!q || !q.onDimension) { setStandBlatt(true); return; }
    herkunftMerken(); q.onDimension("heute"); setTimeout(() => setStandBlatt(true), 60);   // l'adresse d'abord, la feuille ensuite : le Retour ferme la feuille
  };
  // r35 (essai 4) : l'en-tête d'avant nommait la personne en entier ; le menu de l'avatar la nomme encore (« Anna Muster ·
  // Menü »), pour l'écran comme pour le lecteur d'écran — le salut, lui, ne dit que le prénom.
  const menuWort = [String(name || "").trim(), tt("Menü")].filter(Boolean).join(" · ");
  const kopfWort = [tt("Kopfzeile"), String(name || "").trim()].filter(Boolean).join(" · ");
  // Hors Heute : le titre de l'écran (date sans KW) ; Team aussi, avec son geste à droite (ordre de Proprietaire 09.11).
  const titel = kopfTitel(tab);
  return (<>{maKartenStil()}
    {teamPastilleAn() && <TeamRestZaehler data={daten} name={name} meId={meId} nurLesen={nurLesen} />}
    <header className="mx-top" data-anker="ma-kopf" data-tab={tab || undefined} aria-label={kopfWort}>
      <span className="mx-hi">
        <small data-anker="ma-kopf-datum">{titel ? (grussAn() && !nurLesen ? <EntlastenMaGruss name={grussVorname(name)} jetzt={jetzt} datum={kopfOhneKw(kopfDatum(jetzt))} /> : kopfOhneKw(kopfDatum(jetzt))) : kopfDatum(jetzt)}{!nurLesen && ns && ns.moeglich && ns.an ? <span data-anker="ma-kopf-nicht-stoeren"> · 🌙 {tt("Nicht stören")}</span> : null}</small>
        {titel ? <b data-anker="ma-kopf-titel">{tt(titel)}</b>
          : <b data-anker="ma-gruss">{tt(kopfGruss(jetzt, phase))}{grussVorname(name) ? `, ${grussVorname(name)}` : ""}</b>}
      </span>
      <KopfSlotPlatz />{titelMaCss() ? <style data-titel-ma-1222="">{titelMaCss()}</style> : null}
      {!saatBereit ? null : glocke}
      <button type="button" className="mx-avb no-print" data-anker="ma-kopf-menu" aria-haspopup="dialog" aria-expanded={menu}
        title={menuWort} aria-label={menuWort} onClick={() => setMenu(true)}><span className="mx-av">{initialen(name)}</span></button>
    </header>
    {menu ? <Sheet titel={name || tt("Menü")} onZu={zu}>
      <KopfGesten altEl={altEl} zu={zu} lage={lageFuerMenu(lageQuelle)} onLage={() => setLageBlatt(lageFuerMenu(lageQuelle))} />
      <MeinStandZeile nurLesen={nurLesen} Ic={Ic} onOeffnen={() => { zu(); standAuf(); }} />
    </Sheet> : null}
    {lageBlatt ? <Sheet titel={tt("Deine Lage")} onZu={() => setLageBlatt(null)}>
      <DeineLageKarte {...lageBlatt} offen />
    </Sheet> : null}
    {standBlatt && !nurLesen ? <Sheet titel={tt(maZwillingSichtbarAn() ? MZ_TITEL : "Mein Stand")} onZu={() => { setStandBlatt(false); herkunftZurueck(); }}>
      <MeinStandInhalt daten={daten} meId={meId} name={name} onZu={() => { herkunftGeste(); setStandBlatt(false); }} />
    </Sheet> : null}</>);
}
