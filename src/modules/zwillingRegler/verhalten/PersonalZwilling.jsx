// ============================================================
//  Z1 · F5b (13.12.2026) — PERSONAL à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé, rien lu).
//  Règles : personalZwilling.js. Un seul panneau par écran :
//   · PersonalZwilling (défaut) — dans la Personalakte (VerwaltungBereich), choisi par `view` :
//       bestaetigungen · urlaubverw · dokumente · schulungen · psakleidung · medizinisch ;
//   · StammZwilling — dans les Stammdaten (vue stamm).
//  Composant EXTERNE : teste la clé et rend null ; composant INTERNE : fait les lectures (seulement allumé).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { heuteIso, dayDate, isoDay, revDate } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { sGet } from "../../../lib/storage.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { namensSchluessel } from "../../../lib/format.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { modulVerhaltenAn } from "./schalter.js";
import { useBestaetigungRisiko } from "./useBestaetigungRisiko.js";
import { nachweisBefund, psaBefund, unterweisungBefund, bestaetigungBefund, urlaubBefund, stammBefund } from "./personalZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

/** Les Schichten du plan, à plat, avec fonction et horaires : [{ maId, name, datum, funktion, zweitfunktion, von, bis, baustelle }]. */
let planMerker = null;   // A3 23.12 : le plan déplié sert à tous les panneaux d'UN rendu (même objet weeks), puis s'oublie : une semaine changée sur place se relit
export function planEinsaetze(weeks = []) {
  if (planMerker && planMerker.weeks === weeks) return planMerker.out;
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    let l = [];
    try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      const d = dayDate(w.monday, e.tag);
      if (d) out.push({ maId: e.maId || "", name: e.name || "", datum: isoDay(d), funktion: e.funktion || "", zweitfunktion: e.zweitfunktion || "", von: e.von || "", bis: e.bis || "", baustelle: e.baustelle || "", weekTag: e.weekTag != null ? e.weekTag : (w.tag || null), block: e.block, tag: e.tag });
    }
  }
  if (!planMerker) setTimeout(() => { planMerker = null; }, 0);
  planMerker = { weeks, out };
  return out;
}

/** La semaine jugée pour « bis Montag » : la prochaine semaine du plan (lundi après aujourd'hui), sinon celle d'aujourd'hui. */
export function naechsteWoche(weeks = [], heute = "") {
  const mit = (Array.isArray(weeks) ? weeks : []).map((w) => ({ w, mo: isoDay(revDate(w && w.monday)) })).filter((x) => x.mo).sort((a, b) => (a.mo < b.mo ? -1 : 1));
  return (mit.find((x) => x.mo > heute) || [...mit].reverse().find((x) => x.mo <= heute) || { w: null }).w;
}

const ANSICHT = Object.freeze({
  dokumente: { ueber: "Zwilling · Nachweise", anker: "zwilling.nachweise" },
  psakleidung: { ueber: "Zwilling · PSA", anker: "zwilling.psa" },
  medizinisch: { ueber: "Zwilling · Vorsorge", anker: "zwilling.vorsorge" },
  schulungen: { ueber: "Zwilling · Unterweisungen", anker: "zwilling.unterweisungen" },
  urlaubverw: { ueber: "Zwilling · Urlaub", anker: "zwilling.urlaub" },
  bestaetigungen: { ueber: "Zwilling · Bestätigungen", anker: "zwilling.bestaetigungen" },
});
const ANDERE = new Set(["schulungen", "urlaubverw", "kosten", "psakleidung", "medizinisch", "bestaetigungen"]);
/** La vue telle que la Personalakte la rend (son `switch` : tout le reste tombe sur « dokumente »). */
export const personalView = (view) => (ANDERE.has(view) ? view : "dokumente");

function Nachweise({ v, vw, mitarbeiter, weeks, einstellungen, heute, person }) {
  const daten = useMemo(() => ({
    art: v === "psakleidung" ? "psa" : v === "medizinisch" ? "medizinisch" : "dokumente",
    mitarbeiter, maDokumente: vw.maDokumente || [], dokumentTypen: vw.dokumentTypen || [], maFunktionen: vw.maFunktionen || {},
    einstellungen, schichten: planEinsaetze(weeks), heute, psaArtikel: vw.psaArtikel || [], psaBestellungen: vw.psaBestellungen || [],
    oeffnen: v === "dokumente" && typeof person === "function" ? (id) => person({ id, t: Date.now(), kasten: true }) : null,
  }), [v, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, vw.psaArtikel, vw.psaBestellungen, mitarbeiter, weeks, einstellungen, heute, person]);
  return <ZwillingBefund an rechne={v === "psakleidung" ? psaBefund : nachweisBefund} daten={daten} ueber={ANSICHT[v].ueber} anker={ANSICHT[v].anker} bereit={!vw.laedt && !vw.lesefehler} />;
}

function Unterweisungen({ vw, mitarbeiter, weeks, heute }) {
  const daten = useMemo(() => ({ mitarbeiter, schulungen: vw.schulungen || [], schichten: planEinsaetze(weeks), heute }), [mitarbeiter, vw.schulungen, weeks, heute]);
  return <ZwillingBefund an rechne={unterweisungBefund} daten={daten} ueber={ANSICHT.schulungen.ueber} anker={ANSICHT.schulungen.anker} bereit={!vw.laedt && !vw.lesefehler} />;
}

function Urlaub({ vw, mitarbeiter, weeks, heute, antraege }) {
  const q = useQuery({ queryKey: ["antraege", "zwilling-verhalten"], queryFn: () => sGet("state:antraege", []), enabled: antraege === undefined, staleTime: 60000 });
  const liste = antraege !== undefined ? antraege : q.data, ungelesen = !!useLeseFehler("state:antraege");   // MA-1 24.12 : nicht gelesen ≠ « kein Antrag wartet »
  const daten = useMemo(() => (Array.isArray(liste) ? { antraege: liste, mitarbeiter, maFunktionen: vw.maFunktionen || {}, schichten: planEinsaetze(weeks), heute } : null), [liste, mitarbeiter, vw.maFunktionen, weeks, heute]);
  return <ZwillingBefund an rechne={urlaubBefund} daten={daten} ueber={ANSICHT.urlaubverw.ueber} anker={ANSICHT.urlaubverw.anker} bereit={!!daten && !(ungelesen && !liste.length)} />;
}

function Bestaetigungen({ mitarbeiter, weeks, heute, akte, conf2 }) {
  const week = useMemo(() => naechsteWoche(weeks, heute), [weeks, heute]);
  // L'heure d'envoi du plan (magasin WhatsApp) n'est ni relue ni transmise ici (garde b6bis : aucun lecteur nouveau) :
  // sans elle, la règle « réponse tardive » ne compte pas — un point inconnu ne compte pas (bestaetigungRisiko.js).
  const ub = useUnbestaetigt(week);
  const bild = useBestaetigungRisiko({ week, zeilen: ub.zeilen, an: true, conf2 });
  const daten = useMemo(() => ({
    bild, monday: week ? isoDay(revDate(week.monday)) : "",
    oeffnen: typeof akte === "function" ? (z) => { const m = (mitarbeiter || []).find((x) => x && ((z.maId && x.id === z.maId) || namensSchluessel(x.name || "") === namensSchluessel(z.wer || ""))); if (m) akte(m.id); } : null,
  }), [bild, week, akte, mitarbeiter]);
  return <ZwillingBefund an rechne={bestaetigungBefund} daten={daten} ueber={ANSICHT.bestaetigungen.ueber} anker={ANSICHT.bestaetigungen.anker} bereit={!!week && !!bild && !ub.laedt} />;
}

/** Le panneau de la Personalakte. `vw` : useVerwaltung() de l'écran ; `med` : le profil lit le médical ; `akte(id)` ouvre
 *  la Personalakte (Bestätigungen) ; `person({id,t})` ouvre la personne dans « Dokumente & Scheine ». `an` : bancs et scènes. */
export default function PersonalZwilling({ view, vw, mitarbeiter = [], weeks = [], einstellungen = null, med = false, akte = null, person = null, an = undefined, heute = undefined, antraege = undefined, conf2 = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein || !vw || vw.leseOhneDaten === true) return null;
  const v = personalView(view);
  const h = heute || heuteIso();
  const ma = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  if (v === "dokumente" || v === "psakleidung" || (v === "medizinisch" && med)) return <Nachweise v={v} vw={vw} mitarbeiter={ma} weeks={weeks} einstellungen={einstellungen} heute={h} person={person} />;
  if (v === "schulungen") return <Unterweisungen vw={vw} mitarbeiter={ma} weeks={weeks} heute={h} />;
  if (v === "urlaubverw") return <Urlaub vw={vw} mitarbeiter={ma} weeks={weeks} heute={h} antraege={antraege} />;
  if (v === "bestaetigungen") return <Bestaetigungen mitarbeiter={ma} weeks={weeks} heute={h} akte={akte} conf2={conf2} />;
  return null;
}

function StammInnen({ sd, weeks, vw, qualis, einstellungen, heute }) {
  const sdWeg = !!useLeseFehler("app:stammdaten") && !(sd.mitarbeiter || []).length, vwWeg = !!useLeseFehler("state:verwaltung") && !!vw.ohneWert;   // MA-1 24.12 : ohne gelesene Stammdaten und Nachweise kein « keine Aufnahme offen »
  const daten = useMemo(() => ({
    sd, weeks, schichten: planEinsaetze(weeks), heute, qualis: Array.isArray(qualis) ? qualis : null,
    maDokumente: vw.maDokumente || [], dokumentTypen: vw.dokumentTypen || [], maFunktionen: vw.maFunktionen || {},
    einstellungen: einstellungen || sd || null,   // la maison passe les Stammdaten comme « einstellungen » (dokumentRegel(sd))
  }), [sd, weeks, heute, qualis, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, einstellungen]);
  return <ZwillingBefund an rechne={stammBefund} daten={daten} ueber="Zwilling · Stammdaten" anker="zwilling.stamm" bereit={!vw.laedt && !vw.lesefehler && !sdWeg && !vwWeg} />;
}

/** Le panneau des Stammdaten. `vw` : le useVerwaltung() de l'écran (aucune lecture de plus). */
export function StammZwilling({ sd, weeks = [], vw, qualis = null, einstellungen = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein || !vw || !sd) return null;
  return <StammInnen sd={sd} weeks={weeks} vw={vw} qualis={qualis} einstellungen={einstellungen} heute={heute || heuteIso()} />;
}
