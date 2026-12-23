// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — CHAQUE DOSSIER EN COURS EST UN POINT SUR SON ÉTAPE. PUR, sans horloge (`heute` est passé).
//  Lecture : ablaufGesten.liste() → { ketten: [{ kette, lage }] } (dossiers funktion_folge, `lage` = folgeLage : le juge de l'app) et
//  kettenRepository.liste() (les 10 chaînes du code). Un dossier fini ou interrompu n'est pas un point.
//  ZUSTAND : gruen = avance · orange = en retard · rot = bloqué. Tout point orange ou rouge porte au moins un MOTIF (concept Netz §9) :
//   verspaetet    la Frist de l'étape est passée                     kein_traeger   personne ne porte la fonction aujourd'hui
//   wartet_mensch la Weitergabe, un Ja ou une correction manque       wartet_fakt    l'étape ne se ferme que sur un fait, pas encore là
//  Rouge l'emporte sur orange ; un point peut avoir deux motifs (en retard ET attend un fait), le premier est le principal.
// ============================================================
import { heuteVon } from "./katalog700.js";
import { MOTIV, MOTIV_TEXT, datumText, tageText, seitText, endeText } from "./worte.js";
import { ALARM, LOHN_NIE_GESPIELT, rattachement } from "./rattachement.js";
import { modellVon } from "./zuordnung.js";
import { traegerVon, traegerText } from "./traeger.js";
import { bezugVon, stundenAmOrt } from "./stunden.js";
import { TAG, tagVon, werktageZwischen } from "./zeit.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const DURCH = new Set(["erledigt"]);

/** La Frist d'une étape → { tag, rest (Werktage, négatif = passée), text }. */
export function fristVon(tag, heute) {
  if (!TAG.test(txt(tag))) return { tag: null, rest: null, text: "Ohne Frist" };
  if (!TAG.test(txt(heute))) return { tag, rest: null, text: `Frist ${datumText(tag)}` };
  const rest = werktageZwischen(heute, tag);
  if (tag < heute) return { tag, rest, text: rest ? `${seitText(Math.abs(rest))} in Verzug (Frist ${datumText(tag)})` : `In Verzug (Frist ${datumText(tag)})` };
  if (tag === heute) return { tag, rest: 0, text: "Frist heute" };
  return { tag, rest, text: rest ? `Noch ${tageText(rest)} (Frist ${datumText(tag)})` : `Frist ${datumText(tag)}` };
}

const motiv = (key, text) => ({ key, titel: MOTIV_TEXT[key], text });

/** La comparaison d'un dossier à son modèle : étapes sautées, étapes tenues ou non. */
const NICHT_BEGONNEN = new Set([null, "storniert", "spaeter", "wartet"]);
export function dossierVergleich(schritte, heute, jetzt = -1) {
  const aktiv = (s) => !NICHT_BEGONNEN.has(s.stand) && !(s.vonKette && s.stand === "offen");   // dans une chaîne, « offen » = pas encore commencé
  let letzte = -1;
  schritte.forEach((s, i) => { if (aktiv(s)) letzte = i; });
  const uebersprungen = schritte.filter((s, i) => i < letzte && i !== jetzt && !aktiv(s)).map((s) => ({ nr: s.nr, titel: s.titel, storniert: s.stand === "storniert" }));
  const spaet = schritte.filter((s) => s.frist && ((s.stand === "erledigt" && s.erledigt && s.erledigt > s.frist) || (s.stand === "offen" && heute && s.frist < heute)))
    .map((s) => ({ nr: s.nr, titel: s.titel, tage: werktageZwischen(s.frist, s.stand === "erledigt" ? s.erledigt : heute), offen: s.stand === "offen" }));
  return { uebersprungen, spaet };
}

/** Qui peut relayer (tagesbericht/ablaufRepository.js) : le porteur de l'étape faite, ou la Geschäftsführung. */
function werGibtWeiter(vorher, traeger, umfeld) {
  const t = traegerVon(vorher, traeger, umfeld), gf = "Geschäftsführung";
  return !t.key || t.name.includes(gf) ? `Die ${gf}` : `${t.name} oder die ${gf}`;
}

function punkt(d, umfeld) {
  const { heute, traeger, stand, profil } = umfeld;
  const { schritte, i } = d;
  const s = schritte[i];
  const zu = d.kettenCode ? { ablauf: d.modellId, nr: s.modellNr, art: d.modellId ? "kette" : "ohne" } : modellVon(d.ablauf, s.nr);
  const modell = zu.ablauf ? umfeld.modelle.je.get(zu.ablauf) || null : null;
  const ms = modell && zu.nr ? modell.schritte.find((x) => x.nr === zu.nr) || null : null;
  const profile = s.profile;   // le dossier TEL QUE LU dit à qui est la tâche ; le modèle n'y ajoute personne
  const funktion = s.funktion || (ms && ms.funktion) || null;
  const tr = traegerVon({ ...s, profile, funktion }, traeger, umfeld);
  const ort = rattachement(zu.ablauf, profile[0] || null);
  const frist = !s.frist && s.stand === "wartet" && s.fristWerktage != null ? { tag: null, rest: null, text: `Frist läuft ab der Weitergabe (${tageText(s.fristWerktage)})` } : fristVon(s.frist, heute);
  const ende = s.ende || (ms && ms.ende && ms.ende.art ? ms.ende : endeText(null));
  const lohn = LOHN_NIE_GESPIELT.includes(zu.ablauf) || funktion === "personal_lohn" || profile.includes("lohn") || !!(ms && ms.lohn);

  const rot = [], orange = [];
  if (s.stand === "wartet") rot.push(motiv(MOTIV.mensch, i > 0 ? `Schritt ${schritte[i - 1].nr} ist fertig. ${werGibtWeiter(schritte[i - 1], traeger, umfeld)} muss an ${tr.name} weitergeben.` : "Der erste Schritt ist noch niemandem zugeteilt."));
  else if (s.stand === "storniert") rot.push(motiv(MOTIV.mensch, "Der Schritt wurde storniert: jemand muss entscheiden, wie es weitergeht."));
  else if (umfeld.jaHaengt && s.vonKette && s.stand === "offen" && !s.freigegeben && !lohn) rot.push(motiv(MOTIV.mensch, "Der Schritt wartet auf das Ja."));   // vorbereitet, noch von niemandem freigegeben (nur unter zwilling:nach_planspiel_1223)
  else if (s.stand === "zu_genehmigen") rot.push(motiv(MOTIV.mensch, "Das Ja für diesen Schritt fehlt."));
  else if (s.stand === "fehlgeschlagen") rot.push(motiv(MOTIV.mensch, "Der Schritt ist fehlgeschlagen und muss wiederholt werden."));
  else if (s.stand === "blockiert") rot.push(s.vonKette ? motiv(MOTIV.fakt, "Eine Vorbedingung ist nicht erfüllt.") : motiv(MOTIV.mensch, "Die Aufgabe ist als blockiert gemeldet."));
  else if (s.stand === "unzureichend") rot.push(motiv(MOTIV.mensch, "Die Prüfung war unzureichend: der Schritt muss nachgebessert werden."));
  if (tr.besetzt === false) rot.push(motiv(MOTIV.keinTraeger, traegerText(tr)));
  if (frist.tag && heute && frist.tag < heute) {
    orange.push(motiv(MOTIV.verspaetet, frist.text));
    if (!rot.length) orange.push(ende.art === "fakt" ? motiv(MOTIV.fakt, `Es fehlt: ${ende.text}.`) : motiv(MOTIV.mensch, `Es fehlt die Meldung „erledigt“ von ${tr.name}.`));
  }
  const motive = [...rot, ...orange], bezug = bezugVon(d.kontext, stand);
  return {
    id: d.id, name: d.name, ablauf: d.ablauf, kettenCode: d.kettenCode || null, modell: { ...zu, name: modell ? modell.name : null }, heute: d.kettenCode ? null : heuteVon(d.ablauf, s), ort,
    schritt: { nr: s.nr, position: i + 1, von: schritte.length, titel: s.titel, funktion, profile, ende, stand: s.stand },
    traeger: { ...tr, text: traegerText(tr) }, frist, zustand: rot.length ? "rot" : orange.length ? "orange" : "gruen", motive,
    fertig: schritte.filter((x) => DURCH.has(x.stand)).length, seit: s.seit, alarm: ALARM.includes(zu.ablauf), lohn,
    stunden: stundenAmOrt(ort, bezug), wo: bezug.name || [...new Set(liste(bezug.schichten).map((x) => txt(x.baustelle)).filter(Boolean))].join(', ') || null, vergleich: dossierVergleich(schritte, heute, i),
    duBistDran: !!profil && profile.includes(profil), schritte,
    ...(umfeld.freitext && s.blockGrund ? { blockGrund: s.blockGrund } : {}),
  };
}

/** Un dossier funktion_folge → la forme commune, ou null (fini, interrompu, illisible). */
function ausFolge(e) {
  const k = e && e.kette, lage = liste(e && e.lage).filter(Boolean);
  if (!k || k.abgebrochen || !lage.length || lage.every((z) => z.stand === "erledigt")) return null;
  const folge = (k.kontext && k.kontext.folge) || {}, m = folge.modell || {};
  const schritte = lage.slice().sort((a, b) => Number(a.nr) - Number(b.nr)).map((z) => {
    const kopie = liste(folge.schritte).find((x) => x && Number(x.nr) === Number(z.nr)) || {}, a = z.aufgabe || null;
    const teile = liste(z.teile).length ? z.teile : liste(kopie.teile), offen = teile.filter((t) => t && t.stand !== "erledigt" && t.stand !== "storniert");
    const f = txt(z.funktion_id) || txt(kopie.funktion_id) || null;
    const profile = teile.length ? [...new Set((offen.length ? offen : teile).map((t) => txt(t.profil)).filter(Boolean))] : txt(kopie.profil) ? [txt(kopie.profil)] : f && f.startsWith("profil:") ? [f.slice(7)] : [];
    const roh = a ? txt(a.status) : "";
    const aufgaben = teile.map((t) => t && t.aufgabe).filter(Boolean), alle = aufgaben.length ? aufgaben : a ? [a] : [];
    const offeneA = alle.filter((x) => !["erledigt", "geprueft", "storniert", "verworfen"].includes(x.status));
    const fristen = (offeneA.length ? offeneA : alle).map((x) => txt(x.deadline).slice(0, 10)).filter((x) => TAG.test(x)).sort();
    const fertigAm = alle.map((x) => tagVon(x.erledigtAm)).filter(Boolean).sort();
    return { nr: Number(z.nr), titel: txt(z.titel), funktion: f, funktionName: txt(z.funktion_name) || null, profile,
      stand: z.stand === "offen" && ["blockiert", "unzureichend"].includes(roh) ? roh : z.stand || null, fristWerktage: Number.isFinite(z.frist_werktage) ? z.frist_werktage : null,
      frist: fristen[0] || null, seit: tagVon(a && a.createdAt), erledigt: z.stand === "erledigt" && alle.length && fertigAm.length === alle.length ? fertigAm[fertigAm.length - 1] : null,
      blockGrund: a ? txt(a.blockGrund) || null : null };
  });
  // le point est sur la première étape vivante ; une étape stornierte suivie d'une étape active est « sautée », pas un arrêt
  let i = schritte.findIndex((s) => !["erledigt", "storniert", "spaeter", "wartet", null].includes(s.stand));
  if (i < 0) i = schritte.findIndex((s) => s.stand === "wartet");
  if (i < 0) i = schritte.findIndex((s) => s.stand !== "erledigt");
  return { id: txt(k.id), name: txt(m.name) || "Ablauf ohne Namen", ablauf: txt(m.id) || null, kontext: k.kontext, schritte, i };
}

/** Un dossier d'une des 10 chaînes du code. `ketten` : la table de netz.js (titres, modèle, étapes). */
function ausKette(k, ketten) {
  const def = k && ketten.get(k.kette);
  if (!def || k.abgebrochen) return null;
  const st = new Map(liste(k.schritte).filter(Boolean).map((s) => [s.code, s]));
  const schritte = def.schritte.map((s) => {
    const x = st.get(s.code) || {};
    return { nr: s.nr, code: s.code, freigegeben: !!x.freigabe, titel: s.titel, funktion: s.funktion, funktionName: null, profile: s.profil ? [s.profil] : [], stand: txt(x.stand) || "offen", vonKette: true, fristWerktage: s.frist, frist: null, seit: null,
      erledigt: x.stand === "erledigt" ? tagVon(x.am || x.erledigtAm || (x.freigabe && x.freigabe.am)) : null, ende: s.ende, modellNr: s.modellNr, blockGrund: null };
  });
  const i = schritte.findIndex((s) => s.stand !== "erledigt");
  return i < 0 ? null : { id: txt(k.id), name: def.name, ablauf: k.kette, kettenCode: k.kette, modellId: def.modell, kontext: k.kontext, schritte, i };
}

const RANG = { rot: 0, orange: 1, gruen: 2 };
/** L'ordre : alarme directe, bloqué, en retard, puis les heures en jeu, puis la Frist la plus proche. */
export function ordnen(a, b) {
  return Number(b.alarm) - Number(a.alarm) || RANG[a.zustand] - RANG[b.zustand] || (b.stunden.wert ?? -1) - (a.stunden.wert ?? -1)
    || (a.frist.tag || "9999").localeCompare(b.frist.tag || "9999") || a.name.localeCompare(b.name, "de") || a.id.localeCompare(b.id);
}

/** → { punkte: [DOSSIER] | null, gelesen, nichtGelesen } ; null = la lecture manque (jamais []). */
export function dossiersLesen({ dossiers = null, kettenDossiers = null, ketten, ...umfeld }) {
  const da = !!dossiers && !dossiers.fehler && Array.isArray(dossiers.ketten), nichtGelesen = [];
  if (!da) nichtGelesen.push({ quelle: "Laufende Abläufe", text: "Laufende Abläufe nicht gelesen." });
  if (!Array.isArray(kettenDossiers)) nichtGelesen.push({ quelle: "Ketten", text: "Laufende Ketten nicht gelesen." });
  if (!umfeld.traeger.gelesen) nichtGelesen.push({ quelle: "Besetzung", text: "Wer heute zuständig ist: nicht gelesen." });
  if (!da && !Array.isArray(kettenDossiers)) return { punkte: null, gelesen: false, nichtGelesen };
  const roh = [...(da ? dossiers.ketten.map(ausFolge) : []), ...liste(kettenDossiers).map((k) => ausKette(k, ketten))].filter(Boolean);
  return { punkte: roh.map((d) => punkt(d, umfeld)).sort(ordnen), gelesen: da, nichtGelesen };
}
