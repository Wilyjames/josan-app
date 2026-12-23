// ============================================================
//  PROJEKTIERUNG · LE DESSIN SUR LE LAGEPLAN (l'écran)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 7.
//  Demande du propriétaire (16.11.2026) : tracer la Projektierung sur le vrai
//  plan de voies, la page de Lageplan jointe au Sicherungsplan.
//
//  L'écran ne calcule rien : lageplan.js cale l'image et rend les objets,
//  ici on les peint en SVG par-dessus l'image que le parent a déjà rendue
//  (lageplanBild.js). Le SVG a pour repère les pixels de l'image : il suit
//  l'image quelle que soit la largeur à laquelle elle s'affiche.
//
//  CONTRÔLÉ : le dessin du planificateur (points de référence, décalages)
//  arrive par `zeichnung` et repart par `onZeichnung(neu)`. Rien n'est gardé
//  ici, sauf deux choses d'un instant : la case « un clic pose un point » et
//  le dernier refus à montrer.
//
//  Trois gestes : un clic sur le plan pose un point de référence, dont le km
//  se saisit dans la liste ; un point ou un symbole se déplace en le glissant ;
//  « Entfernen » et « Zurücksetzen » défont. Un symbole déplacé GARDE SON KM :
//  le décalage est graphique, le trait fin le relie à sa vraie place sur la
//  voie, et l'écran le dit.
//
//  Ce que le calage ne sait pas, le dessin ne le cache pas : un Beginn der
//  Annäherungsstrecke hors du plan est posé au bord avec une flèche et son km ;
//  ce qui dépasse les points de référence est tracé en pointillé.
//
//  Couleurs : rouge pour la zone et les Annäherungsstrecken, comme sur les
//  feuilles de la maison ; bleu pour le calage, qui n'est pas de la feuille.
//  Aucune ne porte seule le sens : chaque objet a son mot, son sigle ou son km.
//
//  Props : { bild, breite, hoehe, blatt, zeichnung, onZeichnung, nurLesen }
//  et, en option, `fehler` — le code d'un refus de lageplanSeite(), pour que
//  sa phrase s'affiche ici plutôt que d'être réécrite ailleurs.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { kmText } from "../schema.js";
import {
  LAGEPLAN_CODE as C, OBJEKT_ART, OBJEKT_ID, hausSymbol, kmGerundet, kmLesen, leereZeichnung, objektVerschieben, objektZuruecksetzen,
  referenzAendern, referenzEntfernen, referenzSetzen, zeichnen,
  freieObjekte, freiesObjektEntfernen, freiesObjektSetzen, freiesObjektVerschieben,
} from "../lageplan.js";
import { automatischEinzeichnen } from "../lageplanAuto.js";
import { METER_VERSATZ, dessinPlan } from "../lageplanEtiketten.js";
import { HANDSCHALTER_TEXT } from "../hinweisTextHandschalter.js";

// Chaque code de lageplan.js a sa phrase ici (le banc lageplan.test.js le vérifie).
const CODE_TEXT = {
  [C.BILD_FEHLT]: "Das Bild des Lageplans fehlt.",
  [C.BILD_ANDERES_FORMAT]: "Die Zeichnung gehört zu einem Bild mit anderem Seitenverhältnis (andere Seite oder andere Drehung). Die Punkte werden nicht übertragen.",
  [C.ZU_WENIG_PUNKTE]: "Für die Eichung fehlen Referenzpunkte: mindestens zwei Punkte mit Kilometer.",
  [C.PUNKT_UNGUELTIG]: "Ein Referenzpunkt hat keine gültige Lage im Bild.",
  [C.KM_UNGUELTIG]: "Der Kilometer ist keine Zahl.",
  [C.KM_DOPPELT]: "Zwei Referenzpunkte tragen denselben Kilometer. Das geht nur bei einem Plan in mehreren Zeilen: am Ende einer Zeile und am Anfang der nächsten, mit je einem weiteren Punkt in beiden Zeilen.",
  [C.PUNKT_DOPPELT]: "Zwei Referenzpunkte liegen an derselben Stelle.",
  [C.KM_NICHT_MONOTON]: "Die Kilometer laufen entlang der Linie nicht in einer Richtung: Ein Kilometer ist falsch eingetragen oder ein Punkt falsch gesetzt. Bei einem Bogen von mehr als 90° einen Zwischenpunkt setzen.",
  [C.PUNKT_UNBEKANNT]: "Diesen Referenzpunkt gibt es nicht.",
  [C.OBJEKT_UNBEKANNT]: "Dieses Objekt gibt es in der Zeichnung nicht.",
  [C.VERSATZ_UNGUELTIG]: "Die Verschiebung ist ungültig.",
  [C.BLATT_KM_FEHLT]: "Im Projektierungsblatt fehlen Kilometer: Es kann nichts eingezeichnet werden.",
  [C.ZIELBREITE_UNGUELTIG]: "Die Bildbreite ist ungültig.",
  [C.SEITE_UNBEKANNT]: "Diese Seite gibt es im Sicherungsplan nicht.",
  [C.LEINWAND_FEHLT]: "Die Seite kann hier nicht als Bild dargestellt werden.",
  [C.DATEI_LEER]: "Die Datei ist leer oder wurde bereits von einem anderen Leser verbraucht.",
  [C.PDF_UNLESBAR]: "Die Datei konnte nicht gelesen werden.",
  [C.PUNKT_OHNE_KM]: "Ein Referenzpunkt hat noch keinen Kilometer und zählt nicht mit.",
  [C.PUNKT_AUSSERHALB_BILD]: "Ein Referenzpunkt liegt außerhalb des Bildes.",
  [C.MASSSTAB_UNGEPRUEFT]: "Mit zwei Punkten ist der Maßstab nicht geprüft. Ein dritter Punkt prüft die Eichung.",
  [C.MASSSTAB_ABWEICHUNG]: "Der Maßstab eines Abschnitts weicht um mehr als 15 % von den anderen ab: Die Eichung ist zweifelhaft.",
  [C.MASSSTAB_UNEINHEITLICH]: "Der Maßstab ändert sich entlang der Linie um mehr als 15 %: Der Plan ist nicht maßstäblich oder die Eichung ist zweifelhaft.",
  [C.ARBEITSSTELLE_AUSSERHALB]: "Die Arbeitsstelle liegt außerhalb des Bildes.",
  [C.BEGINN_AUSSERHALB]: "Der Beginn der Annäherungsstrecke liegt außerhalb des Bildes. Er wird am Bildrand mit Pfeil und Kilometer gezeigt, nicht an seinem wirklichen Ort.",
  [C.OBJEKT_NICHT_IM_BILD]: "Ein Warngeber oder die Zentrale liegt außerhalb des Bildes.",
  [C.EXTRAPOLIERT]: "Außerhalb der Referenzpunkte wird die Linie gerade verlängert: Die Lage dort ist unsicher.",
  [C.EINSCHALTUNG_FEHLT]: "Die Art der Einschaltung ist nicht festgelegt: Das Symbol am Beginn der Annäherungsstrecke trägt kein Kürzel.",
  [C.ANNAEHERUNG_PASST_NICHT]: "Die Länge der Annäherungsstrecke und die Kilometer des Blattes passen nicht zusammen.",
  [C.AUTO_VERALTET]: "Automatisch eingezeichnete Symbole passen nicht mehr zum Blatt oder zur Eichung und werden nicht gezeigt. Bitte „automatisch einzeichnen“ erneut ausführen.",
  [C.FREI_UNBEKANNT]: "Dieses eingezeichnete Symbol gibt es nicht.",
  [C.FREI_UNGUELTIG]: "Das Symbol hat keine gültige Art oder Lage.",
};
// Les objets libres : palette (pose à la main), légende, pose automatique.
const FREI_WORT = {
  [OBJEKT_ART.POSTEN_HFE]: "Posten mit Handschalter (ZFS)",
  [OBJEKT_ART.HANDSCHALTER]: "Handschalter (HS)",
  [OBJEKT_ART.EINSCHALTPUNKT]: "Einschaltpunkt (Beginn der Annäherungsstrecke)",
  [OBJEKT_ART.WARNBEREICH_GRENZE]: "Grenze des Warnbereichs",
  [OBJEKT_ART.WARNGEBER]: "Warngeber (WG)",
  [OBJEKT_ART.ZENTRALE]: "Zentrale (ZP)",
};
/** Les tailles du plan à l'écran : 0 = tout le plan dans la largeur ; sinon un facteur, jamais sous la largeur lisible. */
const GROESSEN = [0, 1, 1.5, 2.25, 3.4];
/** Les cellules des tableaux du Lageplan : sur un petit écran le texte passe à la ligne, il n'est pas coupé. */
const LESBAR_PX = 760;
const PALETTE = [OBJEKT_ART.POSTEN_HFE, OBJEKT_ART.HANDSCHALTER, OBJEKT_ART.WARNGEBER, OBJEKT_ART.ZENTRALE];
const FREI_KURZ = { [OBJEKT_ART.POSTEN_HFE]: "ZFS", [OBJEKT_ART.HANDSCHALTER]: "HS", [OBJEKT_ART.WARNGEBER]: "WG", [OBJEKT_ART.ZENTRALE]: "ZP" };
const ORANGE = "#f08a00";
const hinweisSatz = (h) => { const t = HANDSCHALTER_TEXT[h.code]; return typeof t === "function" ? t(h) : t || null; };

/**
 * Les images de la maison (poste, Warngeber, Zentrale), chargées une fois, à la demande : le fichier
 * de données ne voyage pas avec l'écran. Tant qu'elles manquent, les formes tracées restent.
 */
let hausGeladen = null;
function useHausSymbole() {
  const [haus, setHaus] = useState(hausGeladen);
  useEffect(() => {
    if (hausGeladen) return undefined;
    let lebt = true;
    import("../symbolBilder.js").then((m) => {
      hausGeladen = Object.freeze({ zfs: m.symbolUrl("zfs"), wg: m.symbolUrl("wg"), zp: m.symbolUrl("zp") });
      if (lebt) setHaus(hausGeladen);
    }).catch(() => {});
    return () => { lebt = false; };
  }, []);
  return haus;
}
/** Une image de la maison centrée sur (x, y) ; `hs` vient de hausSymbol(), en unités du dessin. */
function hausBild(haus, hs, x, y, e) {
  const b = hs.breite * e;
  const h = hs.hoehe * e;
  return <image data-haus={hs.bild} href={haus[hs.bild]} x={zehntel(x - b / 2)} y={zehntel(y - h / 2)} width={zehntel(b)} height={zehntel(h)} preserveAspectRatio="xMidYMid meet" />;
}

/** Le symbole d'un objet libre, autour de (x, y), de rayon r. Sert au plan et à la légende. */
function freiSymbol(art, x, y, r, e, haus) {
  const hs = haus ? hausSymbol({ art }) : null;
  if (hs && haus[hs.bild]) return hausBild(haus, hs, x, y, e);
  const p = (dx, dy) => `${Math.round((x + dx * r) * 10) / 10},${Math.round((y + dy * r) * 10) / 10}`;
  if (art === OBJEKT_ART.POSTEN_HFE) return (<>
    <circle cx={x} cy={y - r * 0.85} r={r * 0.33} fill="#1a1a1a" />
    <polygon points={`${p(-0.55, 1.1)} ${p(-0.42, -0.4)} ${p(0.42, -0.4)} ${p(0.55, 1.1)}`} fill={ORANGE} stroke="#1a1a1a" strokeWidth={e * 0.08} strokeLinejoin="round" />
    <line x1={x + r * 0.42} y1={y - r * 0.2} x2={x + r * 0.95} y2={y + r * 0.25} stroke="#1a1a1a" strokeWidth={e * 0.12} strokeLinecap="round" />
    <rect x={x + r * 0.8} y={y + r * 0.15} width={r * 0.4} height={r * 0.4} fill="#c00000" stroke="#1a1a1a" strokeWidth={e * 0.05} />
  </>);
  if (art === OBJEKT_ART.HANDSCHALTER) return (<>
    <rect x={x - r * 0.9} y={y - r * 0.65} width={r * 1.8} height={r * 1.3} rx={r * 0.25} fill="#ffffff" stroke="#1a1a1a" strokeWidth={e * 0.1} />
    <circle cx={x} cy={y} r={r * 0.36} fill="#c00000" stroke="#1a1a1a" strokeWidth={e * 0.06} />
  </>);
  if (art === OBJEKT_ART.EINSCHALTPUNKT) return <polygon points={`${p(0, -0.6)} ${p(0.6, 0)} ${p(0, 0.6)} ${p(-0.6, 0)}`} fill="#c00000" stroke="#ffffff" strokeWidth={e * 0.06} />;
  if (art === OBJEKT_ART.WARNBEREICH_GRENZE) return <line x1={x} y1={y - r} x2={x} y2={y + r} stroke="#c00000" strokeWidth={e * 0.16} strokeLinecap="round" />;
  if (art === OBJEKT_ART.WARNGEBER) return <polygon points={`${p(0, -1)} ${p(1, 0.75)} ${p(-1, 0.75)}`} fill="#f5c400" stroke="#1a1a1a" strokeWidth={e * 0.1} strokeLinejoin="round" />;
  return <rect x={x - r} y={y - r * 0.7} width={2 * r} height={1.4 * r} fill="#ffffff" stroke="#1a1a1a" strokeWidth={e * 0.1} />;
}
// Ce qui se lit sans rien demander ; ce qui demande un regard ; le reste est un refus.
// « Il manque des points » n'est pas une faute : c'est l'état de départ.
const NUR_INFO = new Set([C.ZU_WENIG_PUNKTE, C.MASSSTAB_UNGEPRUEFT, C.BEGINN_AUSSERHALB, C.PUNKT_OHNE_KM]);
const ZU_PRUEFEN = new Set([C.AUTO_VERALTET, C.PUNKT_AUSSERHALB_BILD, C.MASSSTAB_ABWEICHUNG, C.MASSSTAB_UNEINHEITLICH, C.ARBEITSSTELLE_AUSSERHALB,
  C.OBJEKT_NICHT_IM_BILD, C.EXTRAPOLIERT, C.EINSCHALTUNG_FEHLT, C.ANNAEHERUNG_PASST_NICHT]);
const STUFE = { SPERREND: "sperrend", PRUEFEN: "pruefen", INFO: "info" };
const STUFE_CHIP = { [STUFE.SPERREND]: "kf-chip orange", [STUFE.PRUEFEN]: "kf-chip grau", [STUFE.INFO]: "kf-chip grau" };
const STUFE_WORT = { [STUFE.SPERREND]: "muss korrigiert werden", [STUFE.PRUEFEN]: "bitte prüfen", [STUFE.INFO]: "zur Kenntnis" };
const stufeVon = (code) => (NUR_INFO.has(code) ? STUFE.INFO : ZU_PRUEFEN.has(code) ? STUFE.PRUEFEN : STUFE.SPERREND);

const OBJEKT_WORT = {
  [OBJEKT_ID.ARBEITSSTELLE]: "Arbeitsstelle",
  [OBJEKT_ID.AS_LINKS]: "Annäherungsstrecke links",
  [OBJEKT_ID.AS_RECHTS]: "Annäherungsstrecke rechts",
  [OBJEKT_ID.BEGINN_LINKS]: "Beginn der Annäherungsstrecke links",
  [OBJEKT_ID.BEGINN_RECHTS]: "Beginn der Annäherungsstrecke rechts",
  [OBJEKT_ID.WARNGEBER_LINKS]: "Warngeber links",
  [OBJEKT_ID.WARNGEBER_RECHTS]: "Warngeber rechts",
  [OBJEKT_ID.ZENTRALE]: "Zentrale",
};
// Le sigle écrit sous le symbole. Celui du Beginn (HFE, TD, Sipo) vient de la feuille.
const SYMBOL_KURZ = { [OBJEKT_ART.WARNGEBER]: "WG", [OBJEKT_ART.ZENTRALE]: "Zentrale" };
const SEITE_WORT = [["links", "links"], ["rechts", "rechts"]];
const seiteWort = (seite) => { const p = SEITE_WORT.find(([k]) => k === seite); return p ? tt(p[1]) : ""; };

const ROT = "#c00000";
const BLAU = "#0b5cad";
const DUNKEL = "#1a1a1a";
const GELB = "#f5c400";
const WEISS = "#ffffff";

const zehntel = (z) => Math.round(z * 10) / 10;
const prozent = (anteil) => `${Math.round(anteil * 100)} %`;
const punkteText = (punkte) => punkte.map((p) => `${zehntel(p.x)},${zehntel(p.y)}`).join(" ");
const istLinie = (o) => o.art === OBJEKT_ART.ARBEITSSTELLE || o.art === OBJEKT_ART.ANNAEHERUNG;

/** Ce qui s'écrit à côté d'une alerte : le tronçon, le côté, le km en cause. */
function bezug(h) {
  if (h.code === C.MASSSTAB_ABWEICHUNG) return `km ${kmText(h.kmVon)} – ${kmText(h.kmBis)} · ${prozent(h.abweichung)}`;
  if (h.code === C.MASSSTAB_UNEINHEITLICH) return prozent(h.abweichung);
  if (h.code === C.BEGINN_AUSSERHALB) return `${seiteWort(h.seite)} · km ${kmText(h.km)}${h.ausserhalbM != null ? ` · ${tt("außerhalb des Bildes etwa")} ${h.ausserhalbM} m` : ""}`;
  if (h.code === C.ANNAEHERUNG_PASST_NICHT) return seiteWort(h.seite);
  if (h.code === C.EXTRAPOLIERT) return `${tt("Verlängerung bis zu")} ${h.maxM} m`;
  if (h.code === C.KM_DOPPELT || h.code === C.KM_NICHT_MONOTON) return h.km != null ? `km ${kmText(h.km)}` : "";
  if (h.code === C.OBJEKT_NICHT_IM_BILD) return (h.objekte || []).map((id) => tt(OBJEKT_WORT[id])).join(" · ");
  return "";
}

export default function LageplanZeichnung({ bild, breite, hoehe, blatt, zeichnung, onZeichnung, nurLesen, fehler, handschalter, blattNr }) {
  const [werkzeug, setWerkzeug] = useState(null);
  const [autoHinweise, setAutoHinweise] = useState([]);
  const [klickWahl, setKlickWahl] = useState(null);
  const [meldung, setMeldung] = useState(null);
  // La taille du plan à l'écran : sur un petit écran il garde une largeur lisible et se fait défiler (propriétaire,
  // 17.11.2026 : « si le dessin est petit, tu dois d'abord agrandir le dessin »). 0 = le plan entier dans la largeur.
  const [stufe, setStufe] = useState(1);
  const zug = useRef(null);
  const zugEnde = useRef(null);
  const haus = useHausSymbole();
  const stand = useMemo(() => zeichnen(blatt, zeichnung, { breite, hoehe }), [blatt, zeichnung, breite, hoehe]);
  // Ce qui se peint et où s'écrit chaque étiquette : un symbole par chose, aucune étiquette sur une autre (lageplanEtiketten.js).
  const dessin = useMemo(() => dessinPlan(stand, { breite, hoehe }, { mitBildern: Boolean(haus) }), [stand, breite, hoehe, haus]);

  const z = stand.zeichnungVoll || stand.zeichnung;
  const eich = stand.eichung;
  const e = stand.einheit;
  const referenzen = z ? z.referenzen : [];
  const mitKm = referenzen.filter((r) => r.km != null).length;
  const fest = Boolean(nurLesen) || !z || !onZeichnung;
  // Tant que le calage manque, un clic pose un point ; ensuite seulement si on le demande.
  const klickSetzt = !fest && (klickWahl ?? mitKm < 2);

  function senden(neu) {
    if (!neu || neu.fehler) { setMeldung(neu ? neu.fehler : null); return false; }
    setMeldung(null);
    onZeichnung(neu);
    return true;
  }

  function ortImBild(ev) {
    const svg = ev.currentTarget.ownerSVGElement || ev.currentTarget;
    const r = svg.getBoundingClientRect();
    if (!(r.width > 0) || !(r.height > 0)) return null;
    return { x: ((ev.clientX - r.left) * breite) / r.width, y: ((ev.clientY - r.top) * hoehe) / r.height };
  }

  function planKlick(ev) {
    // La palette l'emporte : un outil choisi pose son symbole au clic.
    if (werkzeug && !fest) {
      const ende = zugEnde.current;
      zugEnde.current = null;
      if (ende && ev.timeStamp - ende.zeit < 400) return;
      const ort = ortImBild(ev);
      if (!ort) return;
      const k = eich ? eich.punktZuKm(ort) : null;
      const id = `m_${freieObjekte(z).length + 1}_${Math.round(ort.x)}_${Math.round(ort.y)}`;
      senden(freiesObjektSetzen(z, { id, art: werkzeug, x: zehntel(ort.x), y: zehntel(ort.y), auto: false, km: k && !k.fehler ? Math.round(k.km * 1000) / 1000 : null, kuerzel: FREI_KURZ[werkzeug] || null }));
      setWerkzeug(null);
      return;
    }
    if (!klickSetzt) return;
    // La fin d'un glissement arrive aussi comme un clic, au même endroit et
    // dans l'instant : ce n'est pas un point.
    const ende = zugEnde.current;
    zugEnde.current = null;
    if (ende && ev.timeStamp - ende.zeit < 400 && Math.abs(ev.clientX - ende.x) < 3 && Math.abs(ev.clientY - ende.y) < 3) return;
    // Un point se pose aussi SUR un objet déjà dessiné (la zone couvre la voie,
    // et c'est sur la voie qu'on cale) ; seulement pas sur un point déjà posé.
    if (ev.target.closest && ev.target.closest("[data-referenz]")) return;
    const p = ortImBild(ev);
    if (p) senden(referenzSetzen(z, { x: zehntel(p.x), y: zehntel(p.y), km: null }));
  }

  function zugBeginnen(ev, was) {
    if (fest) return;
    const p = ortImBild(ev);
    if (!p) return;
    ev.preventDefault();
    const svg = ev.currentTarget.ownerSVGElement;
    if (svg && svg.setPointerCapture) { try { svg.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } }
    zug.current = { ...was, startX: p.x, startY: p.y, bewegt: false };
  }

  function zugBewegen(ev) {
    const g = zug.current;
    if (!g) return;
    const p = ortImBild(ev);
    if (!p) return;
    const dx = p.x - g.startX;
    const dy = p.y - g.startY;
    if (!g.bewegt && Math.hypot(dx, dy) < e * 0.15) return;
    g.bewegt = true;
    if (g.frei != null) {
      senden(freiesObjektVerschieben(z, g.frei, { x: zehntel(Math.min(breite, Math.max(0, g.basisX + dx))), y: zehntel(Math.min(hoehe, Math.max(0, g.basisY + dy))) }));
    } else if (g.referenz != null) {
      senden(referenzAendern(z, g.referenz, {
        x: zehntel(Math.min(breite, Math.max(0, g.basisX + dx))), y: zehntel(Math.min(hoehe, Math.max(0, g.basisY + dy))),
      }));
    } else senden(objektVerschieben(z, g.objekt, { dx: zehntel(g.basisX + dx), dy: zehntel(g.basisY + dy) }));
  }

  function zugBeenden(ev) {
    if (!zug.current) return;
    if (zug.current.bewegt) zugEnde.current = { zeit: ev.timeStamp, x: ev.clientX, y: ev.clientY };
    zug.current = null;
  }

  function kmEintragen(ev, index, alt) {
    const text = ev.target.value.trim();
    const km = text === "" ? null : kmLesen(text);
    if (text !== "" && km == null) { setMeldung(C.KM_UNGUELTIG); ev.target.value = alt == null ? "" : kmText(alt); return; }
    if (km === (alt ?? null)) return;
    if (!senden(referenzAendern(z, index, { km }))) ev.target.value = alt == null ? "" : kmText(alt);
  }

  const griff = (was) => (fest ? {} : { onPointerDown: (ev) => zugBeginnen(ev, was), style: { cursor: "grab", touchAction: "none" } });
  const versatzVon = (id) => (z && z.versatz[id]) || { dx: 0, dy: 0 };
  const schrift = { fontSize: e * 0.62, fontWeight: 700, textAnchor: "middle", stroke: WEISS, strokeWidth: e * 0.2, paintOrder: "stroke", strokeLinejoin: "round" };
  const strich = (extrapoliert) => (extrapoliert ? `${zehntel(e * 0.5)} ${zehntel(e * 0.35)}` : undefined);

  function linieMalen(o) {
    const zone = o.art === OBJEKT_ART.ARBEITSSTELLE;
    const v = versatzVon(o.id);
    const halt = griff({ objekt: o.id, basisX: v.dx, basisY: v.dy });
    // La zone reste sur la voie : on n'en saisit que l'étiquette. La cote d'une
    // Annäherungsstrecke se saisit n'importe où.
    return (
      <g key={o.id} data-objekt={o.id} data-anker={`projektierung-lageplan-objekt-${o.id}`} {...(zone ? {} : halt)}>
        {o.stuecke.map((s, i) => (
          <polyline key={i} points={punkteText(s.punkte)} fill="none" stroke={ROT} strokeWidth={zone ? e * 0.5 : e * 0.12}
            strokeOpacity={zone ? 0.45 : 1} strokeLinecap={zone ? "butt" : "round"} strokeLinejoin="round" strokeDasharray={strich(s.extrapoliert)} />))}
        {!zone && o.stuecke.map((s, i) => [s.punkte[0], s.punkte[s.punkte.length - 1]].map((p, k) => (
          (k === 0 ? s.anfangGekappt : s.endeGekappt) ? null : <circle key={`${i}-${k}`} cx={zehntel(p.x)} cy={zehntel(p.y)} r={e * 0.16} fill={ROT} />)))}
        {o.punktfoermig && <circle cx={zehntel(o.x)} cy={zehntel(o.y)} r={e * 0.35} fill={ROT} fillOpacity="0.6" />}
        {o.sichtbar && o.meter != null && <text x={zehntel(o.x)} y={zehntel(o.y + (zone ? METER_VERSATZ.zone : METER_VERSATZ.linie) * e)} fill={ROT} {...schrift} {...(zone ? halt : {})}>{`${o.meter} m`}</text>}
      </g>);
  }

  function symbolMalen(o) {
    const v = versatzVon(o.id);
    const x = zehntel(o.x);
    const y = zehntel(o.y);
    const r = e * 0.72;
    const kurz = o.art === OBJEKT_ART.BEGINN ? o.kuerzel || "" : tt(SYMBOL_KURZ[o.art]);
    // Le symbole de la maison, s'il y en a un pour cet objet et que les images sont là ; l'étiquette à sa place libre.
    const key = `o:${o.id}`;
    const hs = dessin.haus.get(key) || null;
    const halb = hs ? (hs.hoehe * e) / 2 : r;
    const lose = Boolean(o.ausserhalb || o.extrapoliert);
    const pfeilAb = hs ? halb + e * 0.25 : r;
    const wort = o.art === OBJEKT_ART.BEGINN ? dessin.text.get(key) : kurz;
    const ort = dessin.ort.get(key) || { x: o.x, y: o.y + halb + e };
    return (
      <g key={o.id} data-objekt={o.id} data-anker={`projektierung-lageplan-objekt-${o.id}`} {...griff({ objekt: o.id, basisX: v.dx, basisY: v.dy })}>
        {/* le trait fin relie le symbole à sa vraie place sur la voie */}
        <line x1={zehntel(o.anker.x)} y1={zehntel(o.anker.y)} x2={x} y2={y} stroke={DUNKEL} strokeWidth={e * 0.06} strokeOpacity="0.7" strokeDasharray={strich(o.verschoben)} />
        <circle cx={zehntel(o.anker.x)} cy={zehntel(o.anker.y)} r={e * 0.15} fill={DUNKEL} />
        {/* une image ne se met pas en pointillé : un cercle pointillé dit « lage unsicher » autour d'elle */}
        {hs && lose && <circle cx={x} cy={y} r={zehntel(halb + e * 0.25)} fill="none" stroke={o.ausserhalb ? ROT : DUNKEL} strokeWidth={e * 0.08} strokeDasharray={strich(true)} />}
        {hs && hausBild(haus, hs, x, y, e)}
        {!hs && o.art === OBJEKT_ART.BEGINN && <circle cx={x} cy={y} r={r} fill={WEISS} stroke={o.ausserhalb ? ROT : DUNKEL} strokeWidth={e * 0.1} strokeDasharray={strich(o.ausserhalb || o.extrapoliert)} />}
        {!hs && o.art === OBJEKT_ART.WARNGEBER && <polygon points={`${x},${zehntel(y - r)} ${zehntel(x + r)},${zehntel(y + r * 0.75)} ${zehntel(x - r)},${zehntel(y + r * 0.75)}`}
          fill={GELB} stroke={DUNKEL} strokeWidth={e * 0.1} strokeLinejoin="round" strokeDasharray={strich(o.extrapoliert)} />}
        {!hs && o.art === OBJEKT_ART.ZENTRALE && <rect x={zehntel(x - r)} y={zehntel(y - r * 0.7)} width={zehntel(2 * r)} height={zehntel(1.4 * r)}
          fill={WEISS} stroke={DUNKEL} strokeWidth={e * 0.1} strokeDasharray={strich(o.extrapoliert)} />}
        {o.art === OBJEKT_ART.BEGINN && !hs && <text x={x} y={zehntel(y + e * 0.2)} fill={DUNKEL} fontSize={e * 0.52} fontWeight="700" textAnchor="middle">{kurz}</text>}
        {/* sous l'image, le sigle du Beginn n'a plus de cercle où s'écrire : il précède le km */}
        {wort && <text x={zehntel(ort.x)} y={zehntel(ort.y)} fill={o.ausserhalb ? ROT : DUNKEL} {...schrift}>{wort}</text>}
        {/* hors du plan : la flèche part du symbole vers l'endroit où la voie sort */}
        {o.ausserhalb && o.pfeil && <polygon fill={ROT}
          transform={`translate(${x} ${y}) rotate(${zehntel((o.pfeil.winkel * 180) / Math.PI)})`}
          points={`${zehntel(pfeilAb + e * 0.15)},${zehntel(-e * 0.3)} ${zehntel(pfeilAb + e * 0.8)},0 ${zehntel(pfeilAb + e * 0.15)},${zehntel(e * 0.3)}`} />}
      </g>);
  }

  function freiMalen(o) {
    const x = zehntel(o.x);
    const y = zehntel(o.y);
    const r = e * 0.72;
    const hs = haus ? hausSymbol(o) : null;
    const halb = hs ? (hs.hoehe * e) / 2 : r;
    const text = o.etikett || o.kuerzel || "";
    const ort = dessin.ort.get(`f:${o.id}`) || { x: o.x, y: o.y + halb + e };
    return (
      <g key={o.id} data-frei={o.id} data-anker={`projektierung-lageplan-frei-${o.id}`} {...griff({ frei: o.id, basisX: o.x, basisY: o.y })}>
        {o.anker && <line x1={zehntel(o.anker.x)} y1={zehntel(o.anker.y)} x2={x} y2={y} stroke={DUNKEL} strokeWidth={e * 0.06} strokeOpacity="0.7" strokeDasharray={strich(o.verschoben || o.schematisch)} />}
        {freiSymbol(o.art, x, y, r, e, haus)}
        {text && <text x={zehntel(ort.x)} y={zehntel(ort.y)} fill={o.ausserhalb ? ROT : DUNKEL} {...schrift}>{text}</text>}
        {o.ausserhalb && o.pfeil && <polygon fill={ROT} transform={`translate(${x} ${y}) rotate(${zehntel((o.pfeil.winkel * 180) / Math.PI)})`}
          points={`${zehntel(halb + e * 0.45)},${zehntel(-e * 0.3)} ${zehntel(halb + e * 1.1)},0 ${zehntel(halb + e * 0.45)},${zehntel(e * 0.3)}`} />}
      </g>);
  }

  function autoZeichnen() {
    const r = automatischEinzeichnen(z, handschalter, { breite, hoehe }, { blatt: blattNr ?? 0 });
    setAutoHinweise(r.hinweise);
    if (r.zeichnung !== z) senden(r.zeichnung);
  }

  const frei = freieObjekte(stand.zeichnung);

  function lageWort(o) {
    if (!o.sichtbar) return tt("nicht im Bild");
    if (istLinie(o)) return o.gekappt ? tt("teilweise im Bild") : tt("im Bild");
    if (!o.ausserhalb) return tt("im Bild");
    return o.ausserhalbM != null ? `${tt("am Bildrand, außerhalb des Bildes etwa")} ${o.ausserhalbM} m` : tt("am Bildrand");
  }

  const hatBild = Boolean(bild) && breite > 0 && hoehe > 0;
  const gerundet = eich ? kmGerundet(1, eich.mProPx) : null;
  const massstabText = eich ? String(Number(eich.mProPx.toPrecision(2))).replace(".", ",") : "";
  const alarme = [...(fehler ? [{ code: fehler }] : []), ...(stand.fehler && hatBild ? [{ code: stand.fehler, ...(stand.detail || {}) }] : []), ...stand.hinweise];
  if (meldung && !alarme.some((h) => h.code === meldung)) alarme.unshift({ code: meldung });

  return (
    <section className="sec" data-anker="projektierung-lageplan">
      <div className="sec-h"><span className="sec-n">🗺️</span><span className="sec-t">{tt("PROJEKTIERUNG IM LAGEPLAN")}</span></div>
      <div className="sec-b">
        {!hatBild && <div className="hint" data-anker="projektierung-lageplan-ohne-bild">{tt("Kein Lageplan vorhanden.")}</div>}
        {hatBild && !fest && <div className="hint no-print">
          {tt("Im Plan mindestens zwei Stellen mit bekanntem Kilometer anklicken und den Kilometer in der Liste eintragen. Danach werden Arbeitsstelle, Annäherungsstrecken und Symbole eingezeichnet.")}{" "}
          {tt("Ist der Plan in zwei Zeilen gezeichnet: das Ende der oberen Zeile und den Anfang der unteren Zeile mit demselben Kilometer setzen, dazu je einen weiteren Punkt in jeder Zeile.")}
        </div>}
        {hatBild && !fest && <label className="no-print"><input type="checkbox" data-anker="projektierung-lageplan-klick" checked={klickSetzt}
          onChange={(ev) => setKlickWahl(ev.target.checked)} />{" "}{tt("Ein Klick in den Plan setzt einen Referenzpunkt")}</label>}

        {hatBild && <div className="no-print" data-anker="projektierung-lageplan-groesse" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", margin: "8px 0" }}>
          <button className="btn-ghost sm" data-anker="projektierung-lageplan-kleiner" disabled={stufe === 0} title={stufe === 0 ? tt("Der Plan ist bereits ganz zu sehen.") : tt("Zeigt den Plan kleiner.")}
            onClick={() => setStufe((x) => Math.max(0, x - 1))}>{tt("Kleiner")}</button>
          <button className="btn-ghost sm" data-anker="projektierung-lageplan-groesser" disabled={stufe === GROESSEN.length - 1} title={stufe === GROESSEN.length - 1 ? tt("Der Plan ist bereits in der größten Stufe.") : tt("Zeigt den Plan größer. Der Plan lässt sich dann verschieben.")}
            onClick={() => setStufe((x) => Math.min(GROESSEN.length - 1, x + 1))}>{tt("Größer")}</button>
        </div>}
        {hatBild && <div data-anker="projektierung-lageplan-fenster" style={{ overflow: "auto", maxWidth: "100%", WebkitOverflowScrolling: "touch" }}>
        <div data-anker="projektierung-lageplan-bild" data-stufe={stufe} style={{ position: "relative", lineHeight: 0, width: GROESSEN[stufe] === 0 ? "100%" : `max(${GROESSEN[stufe] * 100}%, ${Math.round(LESBAR_PX * GROESSEN[stufe])}px)`, border: "1px solid #c8c8c8" }}>
          <img src={bild} alt={tt("Lageplan")} width={breite} height={hoehe} draggable={false} style={{ display: "block", width: "100%", height: "auto" }} />
          <svg viewBox={`0 0 ${breite} ${hoehe}`} data-anker="projektierung-lageplan-zeichnung" role="img" aria-label={tt("PROJEKTIERUNG IM LAGEPLAN")}
            style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", cursor: klickSetzt ? "crosshair" : "default" }}
            onClick={planKlick} onPointerMove={zugBewegen} onPointerUp={zugBeenden} onPointerCancel={zugBeenden}>
            {eich && (eich.zeilen || [eich.punkte]).map((zeile, i) => <polyline key={`zeile-${i}`} points={punkteText(zeile)} fill="none" stroke={BLAU} strokeWidth={e * 0.06} strokeOpacity="0.6" strokeDasharray={`${zehntel(e * 0.3)} ${zehntel(e * 0.3)}`} />)}
            {stand.objekte.filter((o) => istLinie(o)).map(linieMalen)}
            {dessin.fest.map(symbolMalen)}
            {frei.map(freiMalen)}
            {referenzen.map((r, i) => (
              <g key={i} data-referenz={i} data-anker={`projektierung-lageplan-referenz-${i}`} {...griff({ referenz: i, basisX: r.x, basisY: r.y })}>
                <circle cx={zehntel(r.x)} cy={zehntel(r.y)} r={e * 0.42} fill={WEISS} fillOpacity="0.6" stroke={BLAU} strokeWidth={e * 0.09} strokeDasharray={strich(r.km == null)} />
                <line x1={zehntel(r.x - e * 0.7)} y1={zehntel(r.y)} x2={zehntel(r.x + e * 0.7)} y2={zehntel(r.y)} stroke={BLAU} strokeWidth={e * 0.07} />
                <line x1={zehntel(r.x)} y1={zehntel(r.y - e * 0.7)} x2={zehntel(r.x)} y2={zehntel(r.y + e * 0.7)} stroke={BLAU} strokeWidth={e * 0.07} />
                <text x={zehntel(Math.min(breite - e * 3, Math.max(e * 3, r.x)))} y={zehntel(r.y < e * 2 ? r.y + e * 1.5 : r.y - e * 0.95)} fill={BLAU} {...schrift}>{r.km == null ? `${i + 1} · km ?` : `${i + 1} · km ${kmText(r.km)}`}</text>
              </g>))}
          </svg>
        </div>
        </div>}

        {hatBild && <div className="no-print" data-anker="projektierung-lageplan-palette">
          {!fest && handschalter && <button className="btn-prim" data-anker="projektierung-lageplan-auto" onClick={autoZeichnen}>{tt("Handschalter und Warnmittel automatisch einzeichnen")}</button>}
          {!fest && <div className="seg" style={{ flexWrap: "wrap", maxWidth: "100%" }}>{PALETTE.map((art) => (
            <button key={art} className={werkzeug === art ? "on" : ""} data-anker={`projektierung-lageplan-werkzeug-${art}`} onClick={() => setWerkzeug(werkzeug === art ? null : art)}>{tt(FREI_WORT[art])}</button>))}</div>}
          {!fest && werkzeug && <div className="hint">{tt("In den Plan klicken, um das gewählte Symbol zu setzen.")}</div>}
        </div>}
        {hatBild && <div className="table-scroll pj-umbruch"><table className="tbl" data-anker="projektierung-lageplan-legende"><thead><tr><th>{tt("Symbol")}</th><th>{tt("Bedeutung")}</th></tr></thead>
          <tbody>{Object.keys(FREI_WORT).map((art) => (
            <tr key={art}><td><svg viewBox="0 0 40 40" width="28" height="28" role="img" aria-label={tt(FREI_WORT[art])}>{freiSymbol(art, 20, 20, 12, 14, haus)}</svg></td><td>{tt(FREI_WORT[art])}</td></tr>))}</tbody></table></div>}
        {autoHinweise.map((h, i) => (
          <div key={`auto-${h.code}-${i}`} className="hint" data-anker={`projektierung-lageplan-auto-hinweis-${h.code}`}>
            <span className="kf-chip grau">{tt("bitte prüfen")}</span>{" "}{hinweisSatz(h) || (CODE_TEXT[h.code] ? tt(CODE_TEXT[h.code]) : tt("Hinweis ohne Beschreibung"))}</div>))}
        {frei.length > 0 && <div className="table-scroll pj-umbruch pj-zeilen"><table className="tbl" data-anker="projektierung-lageplan-freie"><thead><tr>
          <th>{tt("Symbol")}</th><th className="r">{`km`}</th><th>{tt("Herkunft")}</th><th /></tr></thead>
          <tbody>{frei.map((o) => (
            <tr key={o.id}><td>{tt(FREI_WORT[o.art])}{o.etikett ? ` · ${o.etikett}` : ""}</td>
              <td className="r tnum b">{o.km == null ? "—" : kmText(o.km)}</td>
              <td><span className="kf-chip grau">{o.auto ? tt("automatisch") : tt("von Hand")}</span>
                {o.schematisch && <>{" "}<span className="kf-chip orange">{tt("schematisch, ohne Eichung")}</span></>}
                {o.ausserhalb && <>{" "}<span className="kf-chip grau">{o.ausserhalbM != null ? `${tt("am Bildrand, außerhalb des Bildes etwa")} ${o.ausserhalbM} m` : tt("am Bildrand")}</span></>}
                {o.verschoben && <>{" "}<span className="kf-chip grau">{tt("verschoben")}</span></>}</td>
              <td>{!fest && <button className="btn-dark no-print" data-anker={`projektierung-lageplan-frei-entfernen-${o.id}`} onClick={() => senden(freiesObjektEntfernen(z, o.id))}>{tt("Entfernen")}</button>}</td></tr>))}
          </tbody></table></div>}

        {alarme.map((h, i) => { const stufe = stufeVon(h.code); return (
          <div key={`${h.code}-${i}`} className="hint" data-anker={`projektierung-lageplan-hinweis-${h.code}`}>
            <span className={STUFE_CHIP[stufe]}>{tt(STUFE_WORT[stufe])}</span>{" "}{CODE_TEXT[h.code] ? tt(CODE_TEXT[h.code]) : tt("Hinweis ohne Beschreibung")}
            {bezug(h) && <div className="fns">{bezug(h)}</div>}
          </div>); })}
        {stand.zeichnung == null && stand.fehler === C.BILD_ANDERES_FORMAT && !nurLesen && onZeichnung && <button className="btn-dark no-print" data-anker="projektierung-lageplan-neu"
          onClick={() => { setMeldung(null); onZeichnung({ ...leereZeichnung(zeichnung ? zeichnung.seite ?? null : null), bild: { breite, hoehe } }); }}>{tt("Zeichnung neu beginnen")}</button>}

        {eich && <div className="hint" data-anker="projektierung-lageplan-massstab">
          {tt("Die Lage im Plan ist nur so genau wie die Eichung. Ein Bildpunkt entspricht etwa")}{" "}<b className="tnum">{`${massstabText} m`}</b>
          {gerundet && gerundet.schrittM > 1 && <>{" · "}{tt("Kilometer aus dem Bild sind höchstens genau auf")}{" "}<span className="tnum">{`${gerundet.schrittM} m`}</span></>}
        </div>}
        {stand.objekte.some((o) => o.verschoben) && <div className="hint" data-anker="projektierung-lageplan-verschoben">
          {tt("Verschobene Objekte behalten ihren Kilometer: Die Verschiebung ist nur zeichnerisch. Die dünne Linie führt zum wirklichen Ort am Gleis.")}</div>}

        {hatBild && referenzen.length > 0 && <div className="table-scroll pj-umbruch pj-zeilen pj-punkte"><table className="tbl" data-anker="projektierung-lageplan-referenzen"><thead><tr>
          <th>{tt("Referenzpunkt")}</th><th>{`km`}</th><th /></tr></thead>
          <tbody>{referenzen.map((r, i) => {
            const vorschlag = r.km == null && eich ? eich.punktZuKm(r) : null;
            const rund = vorschlag && !vorschlag.fehler ? kmGerundet(vorschlag.km, vorschlag.mProPx) : null;
            return (
              <tr key={i}><td className="b tnum"><span className="pj-schmal-wort">{tt("Punkt")}{" "}</span>{i + 1}</td>
                <td className="tnum">{fest ? (r.km == null ? "—" : kmText(r.km)) : (
                  <input className="inp num" style={{ maxWidth: 150 }} inputMode="decimal" key={`${i}|${r.km}`} data-anker={`projektierung-lageplan-km-${i}`} aria-label={tt("Kilometer des Referenzpunkts")}
                    defaultValue={r.km == null ? "" : kmText(r.km)} placeholder={rund ? `≈ ${rund.km.toFixed(rund.stellen).replace(".", ",")}` : "12,345"}
                    onBlur={(ev) => kmEintragen(ev, i, r.km)} onKeyDown={(ev) => { if (ev.key === "Enter") ev.target.blur(); }} />)}
                  {r.km == null && <>{" "}<span className="kf-chip grau">{tt("Kilometer fehlt")}</span></>}</td>
                <td>{!fest && <button className="btn-dark no-print" data-anker={`projektierung-lageplan-entfernen-${i}`} onClick={() => senden(referenzEntfernen(z, i))}>{tt("Entfernen")}</button>}</td></tr>);
          })}</tbody></table></div>}

        {stand.objekte.length > 0 && <div className="table-scroll pj-umbruch pj-zeilen"><table className="tbl" data-anker="projektierung-lageplan-objekte"><thead><tr>
          <th>{tt("Objekt")}</th><th className="r">{`km`}</th><th>{tt("Lage im Plan")}</th><th /></tr></thead>
          <tbody>{stand.objekte.map((o) => (
            <tr key={o.id}><td>{tt(OBJEKT_WORT[o.id])}{o.kuerzel ? ` (${o.kuerzel})` : ""}</td>
              <td className="r tnum b">{istLinie(o) ? `${kmText(o.kmVon)} – ${kmText(o.kmBis)}` : kmText(o.km)}</td>
              <td>{lageWort(o)}
                {o.sichtbar && o.extrapoliert && <>{" "}<span className="kf-chip grau">{tt("gerade verlängert")}</span></>}
                {o.verschoben && <>{" "}<span className="kf-chip grau">{tt("verschoben")}</span></>}</td>
              <td>{!fest && o.verschoben && <button className="btn-dark no-print" data-anker={`projektierung-lageplan-zurueck-${o.id}`}
                onClick={() => senden(objektZuruecksetzen(z, o.id))}>{tt("Zurücksetzen")}</button>}</td></tr>))}
          </tbody></table></div>}
      </div>
    </section>
  );
}
