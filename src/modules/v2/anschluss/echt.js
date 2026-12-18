// ============================================================
//  V2 · ANSCHLUSS · echt.js (plan 1217, V2-RACCORD LOT 4) — CE QUE LES ÉCRANS V2 MONTRENT SUR LES DONNÉES RÉELLES.
//  Entrée : l'état déposé par le relais du Wochenplan (appStand.js). Lecture : `anschlussLesen` (16.7). Calcul : les
//  moteurs V2 en prod (personal `personalPruefen`, `koennenTeilen`). Chaque verdict passe par `mitDatenstand` :
//  une source obligatoire « nicht gelesen » → « zu bestätigen · Daten fehlen: … », jamais « bereit ».
//  Aucun nom inventé, aucun montant (aucun prix de renfort dans l'app : « nicht gemessen »), rien d'écrit ni d'envoyé.
//  Les verdicts gardent l'id du kern : le MÊME dans Lage, Wochenplan, Dossier et Vergleich.
//  PUR : aucune horloge (le jour « heute » est passé par l'écran).
// ============================================================
import { anschlussLesen } from "./lesen.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn } from "./juges/index.js";
import { mitDatenstand, zustandZeile, fehlendeQuellen } from "./datenFehlen.js";
import { personalPruefen } from "../personal/motor.js";
import { koennenTeilen } from "../personal/fragen.js";
import { berlinTeile, plusTage, istIsoTag, stundenText as std } from "../kern/index.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const zwei = (n) => String(n).padStart(2, "0");
const kurzId = (id) => `v2·${String(id || "").replace(/^v2-/, "").slice(0, 4)}`;

/** Le lundi (Berlin) d'une semaine de l'app (`monday` ISO ou Date). */
export function montagVon(w) {
  if (!w || !w.monday) return "";
  const d = new Date(w.monday);
  if (Number.isNaN(d.getTime())) return "";
  return berlinTeile(Math.floor(d.getTime() / 60000)).tag;
}

/** La semaine à montrer : celle affichée au plan, sinon celle qui contient `heute`, sinon la première. */
export function wocheWaehlen(stand, heute = "") {
  const weeks = stand && Array.isArray(stand.weeks) ? stand.weeks : [];
  const w = (stand && stand.week) || (istIsoTag(heute) && weeks.find((x) => { const m = montagVon(x); return m && m <= heute && heute <= plusTage(m, 6); })) || weeks[0] || null;
  const von = montagVon(w);
  return { week: w, von, bis: von ? plusTage(von, 6) : "" };
}

/** Le jour et l'heure d'un segment, en Berlin : « Di 15.12., 06–14 Uhr ». */
export function segmentText(s) {
  if (!s) return "";
  const a = berlinTeile(s.von), b = berlinTeile(s.bis);
  const [y, m, d] = a.tag.split("-");
  const wt = WT[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()];
  const uhr = (t) => (t.minute ? `${t.stunde}:${zwei(t.minute)}` : String(t.stunde));
  return `${wt} ${d}.${m}., ${uhr(a)}–${uhr(b)} Uhr`;
}

/** La lecture réelle de la semaine : → { a (anschlussLesen), von, bis, gelesen: boolean }. */
export function echtLesen(stand, opt = {}) {
  const { a, von, bis, gelesen } = lauf(stand, opt);
  return { a, von, bis, gelesen };
}

// LOT 6 (16.4, 16.7) — UN calcul par version de l'état et par jour, partagé par TOUS les consommateurs (écrans, Meine
// Signale, Josan) : même population, même calcul. Clé = les références des sources (l'app ne mute pas son état :
// une nouvelle version = un nouvel objet) + le jour. Petit cache (4 entrées) : rien ne s'accumule.
const CACHE = [];
let zaehler = 0;
const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen"];   // + parts du relais (LOT 4b, 4c)
/** La lecture ET le calcul personal de la semaine, mémorisés : → { a, von, bis, gelesen, r }. Ne pas muter le résultat. */
export function lauf(stand, { heute = "" } = {}) {
  const s = stand || {};
  const abdeckungAn = hfAbdeckungAn();   // LOT 4d : hotfix:abdeckung_1214, carte read_from déjà lue (AN en prod)
  const k = [...FELDER.map((f) => s[f] ?? null), String(heute || ""), !!stand, abdeckungAn];
  const hit = CACHE.find((e) => e.k.every((x, i) => x === k[i]));
  if (hit) return hit.wert;
  const { von, bis } = wocheWaehlen(stand, heute);
  const a = anschlussLesen({ weeks: s.weeks ?? null, sd: s.sd ?? null, verf: s.verf ?? null, antraege: s.antraege ?? null, qualis: s.qualis ?? null,
    fuhrpark: s.fuhrpark ?? null, material: s.material ?? null, unterkuenfte: s.unterkuenfte ?? null, katalog: s.katalog ?? null, schulungen: s.schulungen ?? null,
    maDokumente: s.maDokumente ?? null, dokumentTypen: s.dokumentTypen ?? null },
  { von, bis, richter: RICHTER_OHNE_LOHN, abdeckungAn });   // LOT 4b : juges sans paie + parts du relais ; LOT 4d : correctif de couverture
  const r = personalPruefen(a.eingabe);
  zaehler += 1;
  const wert = Object.freeze({ a, von, bis, gelesen: !!stand, r });
  CACHE.unshift({ k, wert });
  CACHE.length = Math.min(CACHE.length, 4);
  return wert;
}
// LOT 7 (16.4) : les calculs dérivés (Doppelbelegungen, Vergleich P1) sont faits UNE fois par résultat de `lauf`
// (Krise les relisait à chaque appel). Le résultat est partagé : ne pas le muter.
const ABGELEITET = new WeakMap();
function einmal(l, k, fn) {
  if (!ABGELEITET.has(l)) ABGELEITET.set(l, new Map());
  const m = ABGELEITET.get(l);
  if (!m.has(k)) m.set(k, fn());
  return m.get(k);
}
/** Pour les bancs : combien de calculs réels ont eu lieu (et remise à zéro). */
export const _laufZaehler = () => zaehler;
export function _laufLeeren() { CACHE.length = 0; zaehler = 0; }

const DOMAENEN = ["personal"];
/** Ce que les écrans réels ne vérifient pas encore : le relais du plan ne reçoit pas ces sources de l'app. */
export const NICHT_GEPRUEFT = "Fahrzeug, Unterkunft, Material, Büro und Katalog: in den Verdikten noch nicht geprüft (nur Personal).";   // LOT 4b : peuvent être lus (pastilles), pas encore jugés

/** Un verdict réel, prêt pour l'écran (forme de tranche172 `anzeige` + tag, team, zeile). */
export function anzeigeEcht(v, a, bedarf = null) {
  const m = mitDatenstand(v, a, DOMAENEN);
  const b = bedarf || (a.eingabe.bedarfe || []).find((x) => x.engagementId === v.engagementId) || null;
  return {
    id: m.id, kurz: kurzId(m.id), zustand: m.zustand, baustelle: txt(v.baustelle) || txt(b && b.baustelle) || "—",
    engagementId: v.engagementId, segment: v.segment ? { ...v.segment } : null,
    // « Quelle nicht gelesen: … » : les pastilles de sources le disent déjà, une fois
    gruende: m.gruende.filter((g) => g.code !== "QUELLE_NICHT_GELESEN").map((g) => g.text), fehlend: m.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`), quellen: { ...m.quellen },
    tag: segmentText(v.segment), team: b ? `Team ${b.posten.map((p) => p.funktion).join(" + ")}` : "", zeile: zustandZeile(m),
  };
}

/** Tous les verdicts réels de la semaine, dans l'ordre du temps. */
export function echteVerdikte(stand, opt = {}) {
  const { a, r } = lauf(stand, opt);
  return r.verdikte.map((v) => anzeigeEcht(v, a)).sort((x, y) => (x.segment ? x.segment.von : 0) - (y.segment ? y.segment.von : 0) || (x.baustelle < y.baustelle ? -1 : 1));
}

/** Le Wochenplan réel : une ligne par Schicht, avec ses postes (qui / offen) et son verdict. */
export function echterPlan(stand, opt = {}) {
  const { a, von, bis, r } = lauf(stand, opt);
  const anzeige = new Map((a.eingabe.ressourcen || []).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  const zeilen = [...a.eingabe.bedarfe].sort((x, y) => x.segment.von - y.segment.von || (x.baustelle < y.baustelle ? -1 : 1)).map((b) => {
    const v = r.verdikte.find((x) => x.engagementId === b.engagementId);
    // la case montre le PLAN (qui y est inscrit), jamais la proposition du moteur : le verdict dit si elle tient
    const im = (a.eingabe.zuteilungen || []).filter((z) => z.engagementId === b.engagementId && !z.zweitfunktion);
    const posten = [];
    for (const p of b.posten) for (let k = 0; k < p.anzahl; k += 1) {
      const z = im.filter((x) => x.rolle === p.funktion)[k];
      posten.push({ key: `${p.funktion}-${k}`, funktion: p.funktion, wer: z ? anzeige.get(z.ressourceId) || z.ressourceId : null });
    }
    return { id: b.engagementId, baustelle: txt(b.baustelle) || "—", zeit: segmentText(b.segment), posten, verdikt: v ? anzeigeEcht(v, a, b) : null };
  });
  return { von, bis, zeilen, quellen: { ...a.quellen }, stand: a.stand, fehlend: fehlendeQuellen(a, DOMAENEN) };
}

/** Le dossier 17.2 réel : chaque personne planifiée deux fois au même moment, et ce que la solution commune en dit. */
export function echteDoppelbelegungen(stand, opt = {}) {
  const l = lauf(stand, opt);
  return einmal(l, "doppelt", () => doppelbelegungenRechnen(l));
}
function doppelbelegungenRechnen(l) {
  const { a } = l;
  return { faelle: doppeltKonflikte(l).map((k) => doppeltFall(l, k)), quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, DOMAENEN) };
}
/** LOT 7 : les cas, un par un (pour le calcul par étapes de rechnen.js). */
export const doppeltKonflikte = ({ r }) => r.konflikte.filter((k) => k.code === "DOPPELT_EINGEPLANT" && k.engagementIds.length >= 2);
export function doppeltFall({ a }, k) {
  const anzeige = new Map((a.eingabe.ressourcen || []).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  const ids = k.engagementIds.slice(0, 2);
  const t = koennenTeilen(a.eingabe, { ressourceId: k.ressourceId, engagementIds: ids });
  const bed = ids.map((id) => a.eingabe.bedarfe.find((b) => b.engagementId === id));
  return {
    person: anzeige.get(k.ressourceId) || k.ressourceId, ressourceId: k.ressourceId, zeit: segmentText(k.segment),
    baustellen: bed.map((b) => (b ? txt(b.baustelle) : "—")), antwort: t.antwort, satz: t.text,
    verdikte: t.gemeinsam.verdikte.map((v) => anzeigeEcht(v, a)),
  };
}
/** LOT 7 : dépose un résultat dérivé calculé ailleurs (par étapes) pour que les écrans le relisent sans recalcul. */
export function abgeleitetSetzen(l, k, wert) { einmal(l, k, () => wert); }

/** Une Verstärkung FICTIVE par poste manquant (sur la copie ; aucun prix dans l'app). */
function mitVerstaerkungen(eingabe, verdikte) {
  const plus = [];
  for (const v of verdikte) v.fehlend.forEach((f, i) => {
    for (let k = 0; k < f.anzahl; k += 1) plus.push({ typ: "person", id: `verstaerkung:${v.engagementId}:${f.funktion}:${i}:${k}`, verfuegbar: [],
      eigenschaften: { funktionen: { [f.funktion]: { gueltig: [{ ...f.segment }] } }, sperren: [], nein: [], unsicher: [], baustellen: [v.baustelle], anzeige: "Verstärkung (Kopie)", fiktiv: true } });
  });
  return { ...eingabe, ressourcen: [...(eingabe.ressourcen || []), ...plus], _plus: plus.length };
}

const varianteZeile = (id, name, r, a, zusatz) => {
  const v = r.verdikte.map((x) => anzeigeEcht(x, a));
  const rang = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
  const zustand = v.reduce((s, x) => (rang[x.zustand] > rang[s] ? x.zustand : s), v.length ? "bereit" : "zu_bestaetigen");
  const offen = v.filter((x) => x.zustand !== "bereit").length;
  return {
    id, name, zustand, verdikte: v,
    grund: offen ? `${offen} von ${v.length} Schichten nicht bereit.` : "Alle Schichten bereit.",
    stunden: std(Math.max(0, r.summe.minutenGefordert - r.summe.minutenBetroffen)), gefordert: std(r.summe.minutenGefordert),
    teams: `${r.summe.teamsVollstaendig} von ${r.summe.teamsGesamt}`, posten: `${r.summe.postenBesetzt} von ${r.summe.postenGesamt}`,
    zusatz,
  };
};

/** Le Vergleich réel : P0 le plan tel que lu ; P1 le même plan avec une Verstärkung fictive par poste manquant. */
export function echterVergleich(stand, opt = {}) {
  const l = lauf(stand, opt);
  return einmal(l, "vergleich", () => vergleichRechnen(l));
}
function vergleichRechnen({ a, von, bis, r: r0 }) {
  const e1 = mitVerstaerkungen(a.eingabe, r0.verdikte);
  const n = e1._plus; delete e1._plus;
  const r1 = n ? personalPruefen(e1) : r0;   // aucun poste ouvert : P1 = P0, même entrée, pas de second calcul
  return {
    von, bis, quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, DOMAENEN), nichtGeprueft: NICHT_GEPRUEFT,
    varianten: [
      varianteZeile("P0", "P0 · Plan wie gelesen", r0, a, "keine Änderung"),
      varianteZeile("P1", "P1 · mit Verstärkung je offenem Posten", r1, a, n ? `${n} Verstärkung${n === 1 ? "" : "en"} auf der Kopie · Kosten: nicht gemessen` : "kein offener Posten: nichts hinzugefügt"),
    ],
    kopie: true, schreibt: false,
  };
}

/** La Krise réelle : ce qui manque cette semaine, ce que cela pèse, les deux plans du Vergleich et le repli. */
export function echteKrise(stand, opt = {}) {
  const vg = echterVergleich(stand, opt);
  const [p0, p1] = vg.varianten;
  const doppelt = echteDoppelbelegungen(stand, opt).faelle;
  const ereignisse = [
    ...p0.verdikte.filter((v) => v.zustand === "nicht_moeglich").map((v) => ({ art: "fehlt", text: `${v.baustelle} · ${v.tag}: ${v.fehlend.join(", ") || "Team unvollständig"}` })),
    ...doppelt.map((d) => ({ art: "fehlt", text: `${d.person} zweimal eingeplant · ${d.zeit} (${d.baustellen.join(" und ")})` })),
    ...[...new Set([...vg.fehlend, ...p0.verdikte.flatMap((v) => Object.entries(v.quellen || {}).filter(([, z]) => z !== "gelesen").map(([q]) => q))])]   // LOT 4b : aussi ce qui bloque « bereit »
      .map((q) => ({ art: "offen", text: `Quelle nicht gelesen: ${q}` })),
    { art: "offen", text: NICHT_GEPRUEFT },
  ];
  return {
    titel: ereignisse.some((e) => e.art === "fehlt") ? "Diese Woche fehlt etwas." : "Diese Woche fehlt nichts Gemessenes.",
    ereignisse,
    bedeutung: [
      { was: "Dienst-Std. im Plan (alle Posten)", wert: p0.gefordert },
      { was: "Std. möglich, wenn bestätigt", wert: p0.stunden },
      { was: "Teams vollständig", wert: p0.teams },
    ],
    plaene: { P0: p0, P1: p1 },
    rueckfall: "P0 · Plan wie gelesen: gilt, solange niemand eine Verstärkung zusagt.",
    quellen: vg.quellen, fehlend: vg.fehlend, kopie: true, schreibt: false,
  };
}

/** LOT 7 : le résultat dérivé `k` ("doppelt", "vergleich") est-il déjà calculé pour ce résultat de `lauf` ? */
export const abgeleitetDa = (l, k) => ABGELEITET.has(l) && ABGELEITET.get(l).has(k);
