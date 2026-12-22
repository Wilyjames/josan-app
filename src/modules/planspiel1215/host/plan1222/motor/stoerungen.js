// ============================================================
//  PLANSPIEL 1222 · MOTOR ③ — les perturbations arrivées et l'anticipation en cours, chacune posée sur SA place du schéma
//  (maillon ou condition). Source : la file unique du serveur (zwilling_fakten_lesen), déjà filtrée pour le compte. PUR.
//   · arrivée   : un événement (ch. 13), ou un constat dont la date est aujourd'hui, passée ou absente ;
//   · en vue    : un constat dont la date est à venir (il passera au rouge ce jour-là si rien n'est fait).
//  Les alarmes (Arbeitsunfall, Sicherheitsrisiko) n'entrent pas ici : canal direct, alarm.js. Un même objet ne compte ses
//  heures qu'une fois par place. Un constat sans place connue est gardé et dit « ohne Platz », jamais jeté.
// ============================================================
import { txt, obj, arr, zeitMs, zeitDe, datumDe, tagIso, tageZwischen, mehrzahl, platz, PLAETZE, REGEL_PLATZ, NICHT_GELESEN } from "./_form.js";

export const ALARM_ARTEN = Object.freeze(["arbeitsunfall", "sicherheitsrisiko"]);
export const EREIGNIS = Object.freeze({
  krankmeldung: ["Ausfall gemeldet", "glied", 2], ausfall: ["Schicht ohne Besetzung", "glied", 2], sperrpause: ["Auftrag geändert", "glied", 2],
  planaenderung: ["Planänderung", "glied", 3], neuer_auftrag: ["Neuer Auftrag", "glied", 1], baustellenende: ["Baustellenende", "glied", 4],
  ln_abgelehnt: ["LN abgelehnt", "glied", 5], aufnahme: ["Aufnahme", "bedingung", "person_regel"], nachweis_ablauf: ["Nachweis läuft ab", "bedingung", "person_regel"],
  panne: ["Panne am Fahrzeug", "bedingung", "fahrzeug"],
});
/** Les assistants (herkunft) et familles de règles, quand la règle n'est pas déjà celle d'une condition (stundenKette.js). */
const HERKUNFT = Object.freeze({
  ln_pruefscore: ["glied", 5], ln_postfach_radar: ["glied", 5], lohn_pruefung: ["glied", 6], projektierung_besetzung: ["glied", 2], statistik_entscheidungen: ["glied", 7],
  fahrgemeinschaft_probleme: ["bedingung", "fahrt"], unterkunft_bedarf: ["bedingung", "unterkunft"], unterkunft_leerstand: ["bedingung", "unterkunft"],
  material_nachbestell_radar: ["bedingung", "material"], kraftstoff_plausibilitaet: ["bedingung", "kraftstoff"],
});
const REGEL_FAMILIE = [[/^ln_/, "glied", 5], [/^(lohn_|monat_)/, "glied", 6], [/^planung_/, "glied", 2], [/^(lv_|nachtrag)/, "glied", 1], [/^(kraftstoff|beleg)_/, "bedingung", "kraftstoff"], [/^fahrzeug_/, "bedingung", "fahrzeug"], [/^unterkunft_/, "bedingung", "unterkunft"], [/^material_/, "bedingung", "material"]];

export function platzVon(f) {
  const h = txt(f && f.herkunft), r = txt(f && f.regel);
  if (f && f.quelle === "ereignis" && EREIGNIS[h]) { if (h === "nachweis_ablauf" && f.objekt_art === "fahrzeug") return platz("bedingung", "fahrzeug"); return platz(EREIGNIS[h][1], EREIGNIS[h][2]); }
  if (REGEL_PLATZ.has(r)) return platz("bedingung", REGEL_PLATZ.get(r));
  if (HERKUNFT[h]) return platz(...HERKUNFT[h]);
  const m = REGEL_FAMILIE.find(([re]) => re.test(r)); return m ? platz(m[1], m[2]) : null;
}
const QUELLE = Object.freeze({ kompass: "Kompass", netz: "Netz", assistent: "Assistent", ereignis: "Ereignis" });
const std = (f) => { const h = obj(f.daten) ? f.daten.stunden : null; return typeof h === "number" && Number.isFinite(h) && h > 0 ? h : null; };
const R1 = (x) => Math.round(x * 10) / 10;

/** Heures d'une liste, chaque objet une seule fois (le plus grand constat) ; aucune heure lue → null. */
export function stundenEinmal(liste) {
  const je = new Map();
  for (const x of liste) if (x.stunden != null) je.set(x.objekt || x.id, Math.max(je.get(x.objekt || x.id) || 0, x.stunden));
  return je.size ? R1([...je.values()].reduce((a, b) => a + b, 0)) : null;
}

export function stoerungenModell(stand, { jetzt, namen = false, profilNamen = null } = {}) {
  const roh = obj(stand) ? arr(stand.fakten) : null;
  if (!roh) return { gelesen: false, gelesenAm: null, da: null, voraus: null, plaetze: PLAETZE.map((p) => ({ ...p, da: null, voraus: null, stunden: null, geschaetzt: false, zustand: "ungelesen" })), ohnePlatz: null, satz: "Störungen: nicht gelesen.", nichtGelesen: [{ id: "fakten", text: "Störungen und Befunde" }] };
  const heute = tagIso(jetzt), wer = (p) => (obj(profilNamen) && txt(profilNamen[p])) || null;
  const alle = roh.filter((f) => obj(f) && txt(f.id) && f.offen !== false && f.quelle !== "netz" && !ALARM_ARTEN.includes(txt(f.herkunft))).map((f) => {
    const p = platzVon(f), ev = f.quelle === "ereignis" ? EREIGNIS[txt(f.herkunft)] : null;
    const frist = /^\d{4}-\d{2}-\d{2}/.test(txt(f.frist)) ? txt(f.frist).slice(0, 10) : null;
    const tage = frist ? tageZwischen(heute, frist) : null, da = f.quelle === "ereignis" ? true : tage == null || tage <= 0;
    const geschuetzt = f.quelle === "kompass" && !namen;   // un titre du Kompass peut nommer une personne
    return {
      id: txt(f.id), art: ev ? "ereignis" : "befund", titel: ev && txt(f.herkunft) === "krankmeldung" ? ev[0] : geschuetzt ? `Befund${p ? ` zu ${p.name}` : ""}` : txt(f.titel) || (ev ? ev[0] : "Befund"),
      ereignis: ev ? ev[0] : null, quelle: QUELLE[f.quelle] || NICHT_GELESEN, platz: p, da, schwere: ["rot", "orange"].includes(f.schwere) ? f.schwere : "info",
      seit: zeitMs(f.erste_am), seitText: zeitDe(f.erste_am), frist, fristText: frist ? datumDe(frist) : null,
      wann: tage == null ? null : tage < 0 ? `seit ${mehrzahl(-tage, "Tag", "Tagen")} überfällig` : tage === 0 ? "heute" : tage === 1 ? "morgen" : `in ${tage} Tagen`,
      tage, stunden: std(f), geschaetzt: std(f) != null && f.daten.geschaetzt === true, objekt: txt(f.objekt_ref) ? `${txt(f.objekt_art)}|${txt(f.objekt_ref)}` : null,
      verantwortlich: (arr(f.inhaber) || []).map(wer).filter(Boolean), neu: f.neu === true,
    };
  });
  const S = { rot: 0, orange: 1, info: 2 };
  const da = alle.filter((x) => x.da).sort((a, b) => S[a.schwere] - S[b.schwere] || (b.stunden || 0) - (a.stunden || 0) || (b.seit || 0) - (a.seit || 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const voraus = alle.filter((x) => !x.da).sort((a, b) => a.tage - b.tage || (b.stunden || 0) - (a.stunden || 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const plaetze = PLAETZE.map((p) => {
    const d = da.filter((x) => x.platz && x.platz.id === p.id), v = voraus.filter((x) => x.platz && x.platz.id === p.id);
    return { ...p, da: d.length, voraus: v.length, stunden: stundenEinmal([...d, ...v]), geschaetzt: [...d, ...v].some((x) => x.geschaetzt),
      zustand: d.some((x) => x.schwere === "rot") ? "rot" : d.length ? "orange" : v.length ? "voraus" : "ruhig" };
  });
  const ohnePlatz = alle.filter((x) => !x.platz).length, naechste = voraus[0] || null;
  return { gelesen: true, gelesenAm: zeitMs(stand.gelesenAm), da, voraus, plaetze, ohnePlatz, nichtGelesen: [],
    satz: `${mehrzahl(da.length, "Störung", "Störungen")} da, ${voraus.length} in Sicht${naechste ? ` (nächste ${naechste.wann})` : ""}.` };
}
