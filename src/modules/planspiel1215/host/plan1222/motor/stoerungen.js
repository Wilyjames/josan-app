// ============================================================
//  PLANSPIEL 1222 · MOTOR ③ — les perturbations arrivées et l'anticipation en cours, chacune posée sur SA place du schéma
//  (maillon ou condition). Source : la file unique du serveur (zwilling_fakten_lesen), déjà filtrée pour le compte. PUR.
//   · arrivée   : un événement (ch. 13), ou un constat dont la date est aujourd'hui, passée ou absente ;
//   · en vue    : un constat dont la date est à venir (il passera au rouge ce jour-là si rien n'est fait).
//  Les alarmes (Arbeitsunfall, Sicherheitsrisiko) n'entrent pas ici : canal direct, alarm.js. Un même objet ne compte ses
//  heures qu'une fois par place. Un constat sans place connue est gardé et dit « ohne Platz », jamais jeté.
//   · en travail : un Ablauf ouvert (file, quelle « netz ») : le problème est connu et quelqu'un y travaille ; compté à part ;
//   · les écrans (befunde.js) complètent la file ; le même constat des deux côtés ne compte qu'une fois.
//  « Ruhig » exige la file ET l'écran de la place lus en entier ; sinon « keine Meldung » ou ce qui manque, par son nom.
// ============================================================
import { txt, obj, arr, zeitMs, zeitDe, datumDe, tagIso, tageZwischen, mehrzahl, platz, PLAETZE, REGEL_PLATZ, NICHT_GELESEN, titelRein } from "./_form.js";
import { befundeAus, schirmVon, PLATZ_QUELLE } from "./befunde.js";
import { REGEL_BESITZER } from "./besitzer.gen.js";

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
/** Les Abläufe qui répondent à une perturbation (modèles du Netz). Lohn, Arbeitsunfall et Verwaltung courante : pas ici. */
const ABLAUF_PLATZ = Object.freeze({
  neue_baustelle: ["glied", 1], nachtrag: ["glied", 1], abwesenheit_ersatz: ["glied", 2], schicht_tausch: ["glied", 3], wochenplan_bestaetigung: ["glied", 3], problem_baustelle: ["glied", 4], baustellenende: ["glied", 4],
  ln_anforderung: ["glied", 5], rechnung_verfolgung: ["glied", 7], nachweis_ablauf: ["bedingung", "person_regel"], unterweisung_schulung: ["bedingung", "einweisung"],
  fahrzeug_schaden: ["bedingung", "fahrzeug"], fahrzeug: ["bedingung", "fahrzeug"], fuehrerschein_kontrolle: ["bedingung", "fahrzeug"], fahrgemeinschaft_ausfall: ["bedingung", "fahrt"],
  unterkunft_problem: ["bedingung", "unterkunft"], materialbestellung: ["bedingung", "material"], material_verlust: ["bedingung", "material"], tank_beleg_fehlt: ["bedingung", "kraftstoff"],
});
const ABLAUF_NEUTRAL = Object.freeze({ abwesenheit_ersatz: "Ausfall einer Person: Ersatz und Folgen" });   // jamais le motif
const REGEL_FAMILIE = [[/^ln_/, "glied", 5], [/^(lohn_|monat_)/, "glied", 6], [/^(planung_|abwesenheit_)/, "glied", 2], [/^(lv_|nachtrag)/, "glied", 1], [/^(kraftstoff|beleg)_/, "bedingung", "kraftstoff"], [/^fahrzeug_/, "bedingung", "fahrzeug"], [/^unterkunft_/, "bedingung", "unterkunft"], [/^material_/, "bedingung", "material"]];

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

const IST_REGEL = "lohn_ist_abweichung", MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** C2-BLOCKADEN (23.12.2026) : 234 fois le même constat d'heures = UNE ligne pour la Lohnbuchhaltung, avec les mois et le nombre ; ni nom, ni heures, ni montant. Rien n'est fermé. */
export function istStundenEins(offen) {
  const alle = offen.filter((f) => f.quelle === "kompass" && txt(f.regel) === IST_REGEL); if (alle.length < 2) return offen;
  const mon = alle.map((f) => { const d = obj(f.daten) ? txt(f.daten.tag) : "", m = /(20\d\d)-(0[1-9]|1[0-2])-\d\d/.exec(d || txt(f.id)); return m ? `${m[1]}-${m[2]}` : null; });
  const w = mon.includes(null) ? [] : [...new Set(mon)].sort().map((m) => MONATE[Number(m.slice(5)) - 1]), wann = w.length ? ` ${w.length > 1 ? `${w.slice(0, -1).join(", ")} und ` : ""}${w.at(-1)}` : "";
  const erst = [...alle].sort((a, b) => txt(a.erste_am).localeCompare(txt(b.erste_am)))[0], titel = `Ist-Stunden${wann} prüfen`, anzahl = alle.reduce((s, f) => s + (obj(f.daten) && Number.isInteger(f.daten.anzahl) && f.daten.anzahl > 0 ? f.daten.anzahl : 1), 0);
  const eins = { ...erst, id: `kompass:${IST_REGEL}:alle`, titel, objekt_art: null, objekt_ref: null, frist: null, schwere: alle.some((f) => f.schwere === "rot") ? "rot" : erst.schwere, daten: { text: titel, anzahl, handelt: "lohn", ziel: obj(erst.daten) ? erst.daten.ziel : undefined } };
  return [...offen.filter((f) => !alle.includes(f)), eins];
}

/** S2 (23.12.2026, COORD2 21:22 : 18 cas « Niemand zuständig ») : le profil que le CATALOGUE nomme pour une règle (`besitzer`, lib/entscheidungen.js).
 *  Il dit qui agit quand ni la file, ni une liste courte, ni la place du schéma ne le disent. Aucun droit ne change : un nom sur une carte.
 *  besitzer.gen.js : tiré du catalogue, comparé par motor-zustaendig-1223 (le catalogue entier tirerait toute l'app dans la planche). */
export const besitzerVon = (regel) => (Object.prototype.hasOwnProperty.call(REGEL_BESITZER, txt(regel)) ? REGEL_BESITZER[txt(regel)] : null);

const RANG = { rot: 0, orange: 1, info: 2 };
const isoTag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const wannText = (n) => (n == null ? null : n < 0 ? `seit ${mehrzahl(-n, "Tag", "Tagen")} überfällig` : n === 0 ? "heute" : n === 1 ? "morgen" : `in ${n} Tagen`);

/** Une place, dite honnêtement. `laedt` : les écrans sont en cours de lecture. */
function platzZustand(p, { da, voraus, laeuft, gelesen, quelle }) {
  if (da.some((x) => x.schwere === "rot")) return "rot";
  if (da.some((x) => x.schwere === "orange") || laeuft.some((x) => x.tage != null && x.tage < 0)) return "orange";
  if (da.length || voraus.length || laeuft.length) return "voraus";
  if (quelle && quelle.zustand === "laedt") return "laedt";
  if (!gelesen || (quelle && quelle.zustand === "nicht")) return "ungelesen";
  if (quelle && quelle.zustand === "teil") return "teil";
  return quelle ? "ruhig" : "still";   // still : aucune Meldung, et aucun écran ne prouve le calme
}

/**
 * @param stand  la file (zwilling_fakten_lesen) ou null
 * @param o      { jetzt, namen, profilNamen, innen, schichten, ansichten, dossiers (les Abläufe ouverts de l'app) } — innen : voir befunde.js
 */
export function stoerungenModell(stand, { jetzt, namen = false, profilNamen = null, innen = null, schichten = null, ansichten = null, dossiers = null, laedt = false } = {}) {
  const file = obj(stand) ? arr(stand.fakten) : null, heute = tagIso(jetzt), B = befundeAus(innen, { heute, schichten, laedt, jetzt });
  const nichtGelesen = [...(file ? [] : [{ id: "fakten", text: "Störungen und Befunde" }])];
  if (!file && !B.liste.length) return { gelesen: false, laedt: B.laedt, gelesenAm: null, da: null, voraus: null, laeuft: null, plaetze: PLAETZE.map((p) => ({ ...p, da: null, voraus: null, laeuft: null, stunden: null, geschaetzt: false, fehlt: [], zustand: "ungelesen" })), ohnePlatz: null, unvollstaendig: null, satz: "Störungen: nicht gelesen.", nichtGelesen };
  const wer = (p) => (obj(profilNamen) && txt(profilNamen[p])) || null;
  const offen = (file || []).filter((f) => obj(f) && txt(f.id) && f.offen !== false && !ALARM_ARTEN.includes(txt(f.herkunft)));
  const ids = new Set((file || []).filter(obj).map((f) => txt(f.id)));
  // le même constat dans la file et à l'écran : le plus complet des deux, jamais les deux
  const menge = (f) => (obj(f.daten) && Number.isInteger(f.daten.anzahl) && f.daten.anzahl > 0 ? f.daten.anzahl : 1), regelVon = (f) => (f.quelle === "ereignis" ? (txt(f.herkunft) === "nachweis_ablauf" ? (f.objekt_art === "fahrzeug" ? "fahrzeug_tuev_laeuft_ab" : "nachweis_laeuft_ab") : txt(f.herkunft)) : HERKUNFT[txt(f.herkunft)] && !REGEL_PLATZ.has(txt(f.regel)) ? txt(f.herkunft) : txt(f.regel));
  const jeFile = new Map(), jeSchirm = new Map();
  for (const f of offen) if (f.quelle !== "netz") jeFile.set(regelVon(f), (jeFile.get(regelVon(f)) || 0) + menge(f));   // garde:null-ok compteur
  for (const b of B.liste) if (b.regel) jeSchirm.set(b.regel, (jeSchirm.get(b.regel) || 0) + 1);   // garde:null-ok compteur
  const schirmGilt = (r) => !!r && (jeSchirm.get(r) || 0) > (jeFile.get(r) || 0);   // garde:null-ok compteur
  const verantwortlich = (f, p) => {
    const d = obj(f.daten) ? txt(f.daten.handelt) : "", i = (arr(f.inhaber) || []).map(txt).filter(Boolean);
    const eigner = besitzerVon((obj(f.daten) && f.daten.quelle_regel) || f.regel);
    // une liste longue dit qui VOIT le constat, pas qui agit ; le premier qui donne un nom gilt
    for (const l of [d ? [d] : [], i.length <= 2 ? i : [], [p && p.profil], [eigner], i.slice(0, 1)]) { const n = l.map(wer).filter(Boolean); if (n.length) return n; }
    return [];
  };
  const fertig = (x) => { const tage = x.frist ? tageZwischen(heute, x.frist) : null; return { ereignis: null, seit: null, stunden: null, geschaetzt: false, objekt: null, neu: false, ...x, tage, fristText: x.frist ? datumDe(x.frist) : null, schirm: schirmVon(x.ziel, x.platz && x.platz.id, ansichten) }; };

  const ausFile = istStundenEins(offen).filter((f) => f.quelle !== "netz" && !schirmGilt(regelVon(f))
    && !(txt(f.herkunft) === "vorausblick" && obj(f.daten) && ids.has(txt(f.daten.quelle_fakt)))).map((f) => {   // « Frist morgen : … » répète un constat déjà dans la file
    const d = obj(f.daten) ? f.daten : {}, vor = txt(f.herkunft) === "vorausblick", ev = f.quelle === "ereignis" ? EREIGNIS[txt(f.herkunft)] : null;
    const p = platzVon(vor ? { ...f, herkunft: txt(d.quelle_regel), regel: txt(d.quelle_regel) } : f);
    const frist = isoTag(f.frist), tage = frist ? tageZwischen(heute, frist) : null, da = f.quelle === "ereignis" && !vor ? true : tage == null || tage <= 0;
    const allgemein = !txt(f.objekt_ref) && txt(d.text) === txt(f.titel);   // un titre de règle, sans objet : aucun nom possible
    const geschuetzt = f.quelle === "kompass" && !namen && !allgemein, n = menge(f), schicht = ev && isoTag(d.tag);
    const titel = ev && txt(f.herkunft) === "krankmeldung" ? ev[0] : schicht ? ev[0] : geschuetzt ? `Befund${p ? ` zu ${p.name}` : ""}` : titelRein(f.titel) || (ev ? ev[0] : "Befund");
    return fertig({ id: txt(f.id), art: ev ? "ereignis" : "befund", titel: n > 1 ? `${titel}: ${n} Fälle` : titel, ereignis: ev ? ev[0] : null, quelle: QUELLE[f.quelle] || NICHT_GELESEN, platz: p, da, schwere: ["rot", "orange"].includes(f.schwere) ? f.schwere : "info",
      seit: zeitMs(f.erste_am), seitText: `erkannt ${zeitDe(f.erste_am)}`, frist, wann: schicht ? `am ${datumDe(d.tag)}` : wannText(tage), stunden: std(f), geschaetzt: std(f) != null && d.geschaetzt === true,
      objekt: txt(f.objekt_ref) ? `${txt(f.objekt_art)}|${txt(f.objekt_ref)}` : null, ursache: geschuetzt || txt(f.herkunft) === "krankmeldung" || txt(f.herkunft) === "lohn_pruefung" ? null : txt(d.ursache) || (txt(d.text) !== txt(f.titel) ? txt(d.text) : "") || null,
      tun: ev && !!txt(d.ursache), verantwortlich: verantwortlich(f, p), neu: f.neu === true, ziel: txt(d.ziel) || null });
  });
  const ausSchirm = B.liste.filter((b) => !b.regel || schirmGilt(b.regel)).map((b) => {
    const p = PLAETZE.find((x) => x.id === b.platz) || null, tage = b.frist ? tageZwischen(heute, b.frist) : null, profil = b.wer || (p && p.profil);
    return fertig({ id: b.id, art: "befund", titel: b.titel, quelle: (PLATZ_QUELLE[b.platz] || [null, "Qualitätsmanagement"])[1], platz: p, da: tage == null || tage <= 0, schwere: b.schwere, seitText: b.seit ? `seit ${datumDe(b.seit)}` : "Beginn nicht bekannt", frist: b.frist, wann: b.seit ? `seit ${datumDe(b.seit)}` : wannText(tage),
      ursache: b.ursache || null, verantwortlich: [wer(profil) || wer(besitzerVon(b.regel))].filter(Boolean), ziel: b.ziel });
  });
  const eigen = (k) => Object.prototype.hasOwnProperty.call(ABLAUF_PLATZ, txt(k));
  const vorgang = (id, modell, o) => { const p = platz(...ABLAUF_PLATZ[modell]), tage = o.frist ? tageZwischen(heute, o.frist) : null;
    return fertig({ id, art: "ablauf", titel: ABLAUF_NEUTRAL[modell] || titelRein(o.name) || "Ablauf ohne Namen", quelle: QUELLE.netz, platz: p, da: false, laeuft: true, schwere: "info", seitText: `offen seit ${zeitDe(o.seit)}`, frist: o.frist, wann: wannText(tage),
      schritt: o.nr > 0 && o.von >= o.nr ? `Schritt ${o.nr} von ${o.von}: ${titelRein(o.schritt)}` : titelRein(o.schritt) || null, ursache: null, verantwortlich: [wer(o.profil || (p && p.profil))].filter(Boolean), ziel: null }); };
  // les Abläufe ouverts : la liste des dossiers de l'app ; ceux que la file porte et que la liste n'a pas s'y ajoutent
  const kette = arr(dossiers) ? dossiers.filter((x) => obj(x) && obj(x.kette) && arr(x.lage) && !x.kette.abgebrochen && obj(x.kette.kontext) && obj(x.kette.kontext.folge) && obj(x.kette.kontext.folge.modell) && eigen(x.kette.kontext.folge.modell.id)) : null;
  const bekannt = new Set((kette || []).map((x) => txt(x.kette.id)));
  const ausKette = (kette || []).flatMap((x) => { const l = x.lage.find((z) => obj(z) && z.stand !== "erledigt"), m = x.kette.kontext.folge.modell; if (!l) return [];
    return [vorgang(`ablauf:${x.kette.id}`, txt(m.id), { name: m.name, nr: Number(l.nr), von: x.lage.length, schritt: l.titel, frist: isoTag(obj(l.aufgabe) ? l.aufgabe.deadline : null), seit: x.kette.eroeffnetAm, profil: txt(l.profil) || (arr(l.teile) && l.teile[0] ? txt(l.teile[0].profil) : "") })]; });
  const laeuft = [...ausKette, ...offen.filter((f) => f.quelle === "netz" && eigen(f.herkunft) && !bekannt.has(txt(f.objekt_ref))).map((f) => { const d = obj(f.daten) ? f.daten : {}, i = arr(f.inhaber) || []; return vorgang(txt(f.id), txt(f.herkunft), { name: d.name, nr: Number(d.nr), von: Number(d.anzahl), schritt: f.titel, frist: isoTag(f.frist), seit: f.erste_am, profil: i.length === 1 ? txt(i[0]) : "" }); })]
    .sort((a, b) => (a.tage ?? Infinity) - (b.tage ?? Infinity) || a.id.localeCompare(b.id));
  if (!kette) nichtGelesen.push({ id: "dossiers", text: "Offene Abläufe" });

  const alle = [...ausFile, ...ausSchirm];
  const da = alle.filter((x) => x.da).sort((a, b) => RANG[a.schwere] - RANG[b.schwere] || (b.stunden || 0) - (a.stunden || 0) || (a.tage ?? 0) - (b.tage ?? 0) || (b.seit || 0) - (a.seit || 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const voraus = alle.filter((x) => !x.da).sort((a, b) => a.tage - b.tage || (b.stunden || 0) - (a.stunden || 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const hier = (l, p) => l.filter((x) => x.platz && x.platz.id === p.id);
  const plaetze = PLAETZE.map((p) => {
    const d = hier(da, p), v = hier(voraus, p), l = hier(laeuft, p), quelle = B.quellen[p.id] || null;
    return { ...p, da: d.length, voraus: v.length, laeuft: l.length, stunden: stundenEinmal([...d, ...v]), geschaetzt: [...d, ...v].some((x) => x.geschaetzt), fehlt: [...(file ? [] : ["Meldungen"]), ...(quelle ? quelle.fehlt : [])],
      zustand: platzZustand(p, { da: d, voraus: v, laeuft: l, gelesen: !!file, quelle }) };
  });
  const lueckig = plaetze.filter((p) => p.fehlt.length).map((p) => p.name), ohnePlatz = alle.filter((x) => !x.platz).length, naechste = voraus[0] || null;
  return { gelesen: true, laedt: B.laedt, gelesenAm: file ? zeitMs(stand.gelesenAm) : null, da, voraus, laeuft, plaetze, ohnePlatz, nichtGelesen, unvollstaendig: B.laedt ? null : lueckig,
    satz: `${mehrzahl(da.length, "Störung", "Störungen")} da, ${laeuft.length} in Bearbeitung, ${voraus.length} in Sicht${naechste ? ` (nächste ${naechste.wann})` : ""}.` };
}
