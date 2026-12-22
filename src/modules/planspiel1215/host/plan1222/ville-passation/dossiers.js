// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — LES DOSSIERS D'UN BÂTIMENT, PUR (concept V2 §11.1, §14.4, §14.7 ; recettes G.12, G.16).
//  Un dossier = ses résultats ; un résultat = UNE pièce et UN seul profil responsable (une étape à plusieurs parties fait une pièce
//  par partie). Calculs de la V2, jamais recopiés : szenario/profile.js (ergebnisVerantwortung), ausfuehrung/wiederaufnahme.js
//  (teilStand), ausfuehrung/wirkung.js (aktionUndErgebnis, verfolgung). Les faits : app._q.dossiers (tagesbericht : folgeLage).
//  « angenommen » n'est jamais « erledigt » ; « erledigt gemeldet » n'est jamais « geprüft ». Pas lu = null, jamais 0.
// ============================================================
import { ergebnisVerantwortung } from "../../../../v2/szenario/profile.js";
import { teilStand } from "../../../../v2/ausfuehrung/wiederaufnahme.js";
import { aktionUndErgebnis, verfolgung } from "../../../../v2/ausfuehrung/wirkung.js";
import { vertretungJeProfil } from "./modell.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const FERTIG = new Set(["erledigt", "geprueft"]), HAKT = new Set(["blockiert", "unzureichend", "storniert", "verworfen"]), LAEUFT = new Set(["in_arbeit"]);
const fristLage = (d, heute) => (!d || !heute ? null : d < heute ? "ueberfaellig" : d === heute ? "heute" : "offen");
/** Une tâche reprise : elle repart après un blocage ou un retour. */
const neuStarts = (a) => liste(a && a.statusVerlauf).filter((v) => v && (v.von === "blockiert" || v.von === "unzureichend") && (v.nach === "in_arbeit" || v.nach === "offen" || v.nach === "zugewiesen")).length;

/** Les résultats d'un dossier, à plat : une ligne par étape ou par partie d'étape. */
export function ergebnisseVon({ kette, lage }, heute) {
  const ss = liste(kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.schritte), out = [];
  let vor = [];
  for (const z of liste(lage)) {
    const s = ss.find((x) => x && Number(x.nr) === Number(z.nr)) || {}, lauf = liste(kette.schritte).find((x) => x && x.code === `folge_${z.nr}`) || {};
    const teile = liste(z.teile).length ? z.teile.map((t) => ({ k: t.k, profil: txt(t.profil), titel: txt(t.titel), a: t.aufgabe || null })) : [{ k: 0, profil: txt(s.profil) || txt(z.aufgabe && z.aufgabe.besitzerRolle), titel: txt(z.titel), a: z.aufgabe || null }];
    const hier = teile.map((t) => {
      const st = txt(t.a && t.a.status), frist = t.a && t.a.deadline ? txt(t.a.deadline).slice(0, 10) : null;
      const stand = FERTIG.has(st) ? "erledigt" : HAKT.has(st) ? "hakt" : t.a ? "offen" : z.stand === "wartet" || (z.stand === "offen" && !t.a) ? "wartet" : "spaeter";
      return { id: `${z.nr}${t.k ? `.${t.k}` : ""}`, nr: Number(z.nr), k: t.k, titel: t.titel, profil: t.profil || null, funktion: txt(z.funktion_name) || null, stand, status: st || null,
        angenommen: LAEUFT.has(st) || FERTIG.has(st) || HAKT.has(st), geprueft: st === "geprueft", grund: txt(t.a && t.a.blockGrund) || null, frist: stand === "erledigt" ? null : frist, fristLage: stand === "erledigt" ? null : fristLage(frist, heute),
        nach: vor, versuche: t.a ? Math.max(1, Number(lauf.versuche) || 1) + neuStarts(t.a) : Number(lauf.versuche) || 0, aufgabe: t.a }; // garde:null-ok compteur de départs : sans tâche, aucun départ
    });
    out.push(...hier); vor = hier.map((x) => x.id);
  }
  return out;
}

/** Le catalogue et les porteurs d'UN dossier, sous la forme que lit la V2. */
function v2Eingabe(E, regler) {
  const vk = vertretungJeProfil(regler);
  const katalog = { ablaeufe: [{ id: "d", schritte: E.filter((x) => x.profil).map((x) => ({ nr: x.id, titel: x.titel, profil: x.profil, bereich: x.profil, berechtigt: [x.profil],
    vertreter: vk && vk[x.profil] ? { profil: vk[x.profil], quelle: "leitung" } : null })) }] };
  const zuordnung = Object.fromEntries(E.map((x) => [x.id, { ablauf: "d", nr: x.id, teil: null, text: x.titel }]));
  const traeger = regler && Array.isArray(regler.matrix) ? { profile: regler.matrix.filter((m) => m && txt(m.profil)).map((m) => ({ profil: m.profil, konten: m.abwesend === true || !Number.isInteger(m.konten) ? [] : Array.from({ length: m.konten }, (_, i) => `${m.profil}:${i}`) })) } : null;
  return { katalog, zuordnung, traeger };
}
const OP = { erledigt: "bestaetigt", hakt: "abgelehnt" };

/** Un dossier prêt à dessiner. */
export function dossierBauen(e, { heute, regler = null } = {}) {
  const k = e && e.kette; if (!k || k.abgebrochen) return null;
  const E = ergebnisseVon(e, heute); if (!E.length) return null;
  const { katalog, zuordnung, traeger } = v2Eingabe(E, regler);
  const ereignisse = Object.fromEntries(E.map((x) => [x.id, [x.angenommen ? { art: "gelesen", profil: x.profil } : null, x.stand === "erledigt" ? { art: "bestaetigt", profil: x.profil } : null].filter(Boolean)]));
  const v = ergebnisVerantwortung({ id: txt(k.id), pilot: txt(k.eroeffnetRolle) || null, ergebnisse: E.map((x) => ({ id: x.id, art: x.id, engagementId: null, zustand: x.stand })), ereignisse }, katalog, { traeger, zuordnung });
  const je = new Map(v.beitraege.map((b) => [b.ergebnis, b]));
  const t = teilStand({ operationen: E.map((x) => ({ id: x.id, status: OP[x.stand] || "geplant", modul: x.profil || "", abhaengig: x.nach, art: null, schritt: x.id })) });
  const aus = new Set(t.ausgesetzt), vorschlag = new Map(t.vorschlaege.filter((x) => x.art === "alternative").map((x) => [x.fuer, x.text]));
  const raeume = E.map((x) => { const b = je.get(x.id); return { ...x, verantwortung: b ? b.stand : null, vertreter: b ? b.vertreter : null, lohn: x.profil === "lohn", ausgesetzt: aus.has(x.id), alternative: vorschlag.get(x.id) || null,
    nachweis: nachweisVon(x) }; });
  const folge = k.kontext && k.kontext.folge;
  const offen = raeume.filter((x) => x.stand !== "erledigt"), jetzt = raeume.filter((x) => x.stand === "offen" || x.stand === "hakt" || x.stand === "wartet");
  return { id: txt(k.id), name: txt(folge && folge.modell && folge.modell.name) || "Ablauf", anlass: txt(k.kontext && k.kontext.anlass), pilot: v.pilot.profil, beitragende: [...new Set(raeume.map((x) => x.profil).filter((p) => p && p !== v.pilot.profil))],
    raeume, jetzt, offen: offen.length, fertig: raeume.length - offen.length,
    wieder: t.gescheitert.length ? { behalten: t.behalten, gescheitert: t.gescheitert, ausgesetzt: t.ausgesetzt, phase: t.phase } : null };
}

/** 14.7 : la preuve d'UN résultat ; demandé, attesté par les Aufgaben, réponse, vérifié par celui qui l'a donné. */
export function nachweisVon(x) {
  if (!x.versuche && !x.aufgabe) return { ...aktionUndErgebnis(null), versuche: 0, op: null };
  const op = { status: x.aufgabe ? "bestaetigt" : "gesendet", antworten: Array.from({ length: Math.max(1, x.versuche) }, () => ({ status: "gesendet" })) };
  const relesen = { antwort: x.angenommen, ergebnis: x.geprueft ? true : null, geschlossen: x.geprueft };
  return { ...aktionUndErgebnis(op, relesen), versuche: op.antworten.length, op, relesen };
}

const RANG = { ueberfaellig: 0, heute: 1 };
/** Les dossiers d'un bâtiment : il est à lui, il le pilote, ou il y contribue. null = pas lus. */
export function dossiersFuer(ketten, profil, { heute, regler = null } = {}) {
  if (!Array.isArray(ketten)) return null;
  const out = [];
  for (const e of ketten) {
    const d = dossierBauen(e, { heute, regler }); if (!d || !d.offen) continue;
    const dran = d.jetzt.filter((x) => x.profil === profil), rolle = dran.length ? "dran" : d.beitragende.includes(profil) ? "beitrag" : d.pilot === profil ? "pilot" : null;
    if (!rolle) continue;
    out.push({ ...d, rolle, eng: d.jetzt.some((x) => x.stand === "hakt" || x.stand === "wartet" || x.fristLage === "ueberfaellig") });
  }
  const r = (d) => ({ dran: 0, pilot: 1, beitrag: 1 })[d.rolle] * 10 + (d.eng ? 0 : 5) + Math.min(...d.jetzt.map((x) => RANG[x.fristLage] ?? 3), 3);
  return out.sort((a, b) => r(a) - r(b) || (a.id < b.id ? -1 : 1));
}

/** 14.7 : le tableau de suivi d'un bâtiment. Les tentatives à part des résultats distincts. */
export function nachweisTafel(ketten, profil, { heute } = {}) {
  if (!Array.isArray(ketten)) return null;
  const zeilen = [];
  for (const e of ketten) {
    const k = e && e.kette; if (!k || k.abgebrochen) continue;
    const name = txt(k.kontext && k.kontext.folge && k.kontext.folge.modell && k.kontext.folge.modell.name) || "Ablauf";
    for (const x of ergebnisseVon(e, heute)) { if (x.profil !== profil || (!x.aufgabe && x.stand !== "wartet")) continue; const n = nachweisVon(x); zeilen.push({ id: `${txt(k.id)}#${x.id}`, name, titel: x.titel, stand: x.stand, grund: x.grund, frist: x.frist, fristLage: x.fristLage, ...n }); }
  }
  return { zeilen, zahlen: verfolgung(zeilen.map((z) => ({ dossier: z.id, op: z.op, relesen: z.relesen }))) };
}
