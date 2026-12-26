// ============================================================
//  12.11.2026 · SUITE JOSAN ASSISTANT G5 · G6 · G7 (RAPPORT m2-josan-suite ;
//  docs/PLAN-SMART-1112.md §5.b.6 « relié aux 7 dimensions »).
//  Interrupteur `read_from["josan.dimensionen"] = "ein"` (josanSchalter.js).
//
//   · G5 — VORSCHAU : « Was kommt diese Woche? » pour les profils de bureau.
//     La réponse vient de la file des décisions du profil, la même que son
//     Kompass (`kompassFuerProfil`, lib/kompass.js, LU) : les tâches dont la
//     Frist tombe dans les 7 jours, celles déjà dues, celles sans Frist. Les
//     droits sont ceux de la file (chaque profil ne lit que ses tâches).
//     File non lue : « nicht gelesen », jamais « rien ».
//   · G6 — ERFAHRUNG : la réponse qui nomme une Baustelle cite la leçon qui
//     VAUT ici (`lektionenFuerLage`, stand « treffen »). Une leçon « unklar »
//     n'est pas citée : elle n'engage personne.
//   · G7 — VERBUNDEN : la réponse qui nomme une Baustelle (ou une personne)
//     porte le bouton « Verbunden » de CH5 (`VerbundenKnopf`), sur le monde que
//     l'assistant a déjà lu.
//
//  AUS (défaut) : rien de ce fichier n'est appelé par l'écran.
//  Pur : aucune écriture, aucun réseau ; seule la carte `read_from` est lue.
// ============================================================
import { josanSchalterAn, JOSAN_SCHALTER } from "./josanSchalter.js";
import { kompassFuerProfil } from "../../lib/kompass.js";
import { FRAGEN } from "../../lib/assistent/faktenraum.js";
import { ttFor } from "../../i18n.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js"; import { fensterText, kommtNoch, vorschauAn, vorschauFaecher, vorschauPlan } from "../smart/vorschau1226.js"; import { lageJetzt } from "../smart/lageQuelle.js"; import { sammelKurz, wasMitZahl } from "../smart/sammelTitel1226.js"; import { orteText } from "../smart/lageListe.js";

export const DIMENSIONEN_SCHALTER = JOSAN_SCHALTER.DIMENSIONEN;
export const dimensionenAn = () => josanSchalterAn(DIMENSIONEN_SCHALTER);

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");

// ------------------------------------------------------------
//  G5 — « WAS KOMMT DIESE WOCHE? »
// ------------------------------------------------------------
/** Vrai pour « Was kommt diese Woche? », « Was steht an? », « Welche Fristen diese Woche? ». */
export function wasKommtFrage(text) {
  const t = norm(text);
  if (!t) return false;
  return /\bwas kommt\b|\bwas steht (diese woche |jetzt )?an\b|\bfristen\b.*\b(woche|7 tage)\b|\b(woche|7 tage)\b.*\bfristen\b|\bwelche termine (?:habe ich|haben wir|stehen|gibt es)\b(?!.*\b(?:werkstatt|tuv|tüv|fahrzeug|auto|audit|kunde|projekt)\w*)/.test(t);
}

const ISO = /^\d{4}-\d{2}-\d{2}/;
// audit modC 08.12 : « heute » est le jour de BERLIN (les Fristen sont des jours de Berlin) — avant : le jour du poste,
// un poste hors de Berlin (ou à minuit en UTC) comptait la Frist d'hier dans « les 7 prochains jours ».
const datumWort = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

/** K7 26.12 (smart:vorschau_1226) : dieselben Fächer wie « Was kommt » in der Lage, dieselbe Zahl, dieselbe Reihenfolge. Die Lage noch nicht gelesen : null, die Antwort von vorher. */
function wieInDerLage({ profil, jetzt, sprache, frage }) {
  const liste = lageJetzt(profil), plan = vorschauPlan(profil); if (!liste || !liste.gelesen || !plan) return null;
  const t = (x) => ttFor(sprache, x), satz = (text, extra = {}) => ({ schluessel: text, werte: null, text, quelle: "kompass", quelleText: t("Vorschau"), grenze: false, ...extra });
  const kommt = kommtNoch({ profil, plan, liste, jetzt: +jetzt }), F = vorschauFaecher(liste, kommt, +jetzt), h = /\bmonat/.test(norm(frage)) ? "monat" : /\bheute\b/.test(norm(frage)) ? "heute" : "woche", wort = { heute: "Heute", woche: "Diese Woche", monat: "Dieser Monat" }, n = F[h].anzahl, fenster = fensterText(h, +jetzt);
  const fehlt = [...new Set([...liste.nichtGelesen, ...kommt.nichtGelesen])], sachen = (k) => `${k} ${t(k === 1 ? "Sache" : "Sachen")}`, kopf = `${t(wort[h])}${fenster ? ` (${fenster})` : ""}`;
  const saetze = [satz(n ? `${kopf}: ${sachen(n)}.` : fehlt.length ? `${kopf}: ${t("Soweit gelesen, steht nichts an.")}` : `${kopf}: ${t("Es steht nichts an.")}`)];
  for (const x of F[h].zeilen.slice(0, 8)) {   // dieselbe Zeile wie in der Lage : ihr Titel mit seiner Zahl, ihre Orte, ihr erster Tag
    const viele = x.eintraege.length > 1, e = viele ? [...x.eintraege].sort((a, b) => String(a.tag || "9").localeCompare(String(b.tag || "9")))[0] : x.eintraege[0];
    const was = viele ? sammelKurz(x, liste, t) : wasMitZahl(e, t), wo = viele ? orteText(x.eintraege) : [e.person && e.person !== e.wo ? e.person : null, e.wo].filter(Boolean).join(", ");
    saetze.push(satz(`${[was, wo, e.bis ? `${t(e.vorbei || (e.seit && e.seit === e.tag) ? "seit" : e.kommt ? "am" : viele ? "zuerst bis" : "bis")} ${t(e.bis)}` : null].filter(Boolean).join(" · ")}.`));
  }
  if (F[h].zeilen.length > 8) saetze.push(satz(`+${F[h].zeilen.length - 8} ${t("weitere Zeilen in deiner Lage unter „Was kommt“")}.`));
  const sonst = ["heute", "woche", "monat"].filter((x) => x !== h && F[x].anzahl).map((x) => `${t(wort[x])}: ${F[x].anzahl}`); if (sonst.length) saetze.push(satz(`${sonst.join(" · ")}.`));
  if (fehlt.length) saetze.push(satz(`${t("Nicht gelesen")}: ${fehlt.map(t).join(", ")}.`, { grenze: true }));
  return { sprache, art: "antwort", gesten: [], saetze };
}

/**
 *  LA RÉPONSE, à la forme de `formulieren` (`{ sprache, art, gesten, saetze }`).
 *  @param profil  le profil de bureau (`kontext.drole`) ; sans profil : `null`
 *                 (le Mitarbeiter a sa propre réponse, maHeute.js).
 *  @param welt    le monde de la file (`fileWelt` de l'hôte) ; absent = non lu.
 */
export function wasKommtAntwort({ profil = null, welt = null, aufschuebe = null, jetzt = null, sprache = "de", frage = "" } = {}) {
  if (!txt(profil)) return null;
  const wieLage = vorschauAn() ? wieInDerLage({ profil: txt(profil), jetzt: jetzt ? new Date(jetzt) : new Date(), sprache, frage }) : null; if (wieLage) return wieLage;
  const t = (x) => ttFor(sprache, x);
  const satz = (text, extra = {}) => ({ schluessel: text, werte: null, text, quelle: "kompass", quelleText: t("Kompass"), grenze: false, ...extra });
  const nun = jetzt ? new Date(jetzt) : new Date();
  const k = kompassFuerProfil(txt(profil), welt || null, { jetzt: nun.toISOString(), aufschuebe });
  if (!k || !k.gelesen) {
    return { sprache, art: "antwort", gesten: [], saetze: [satz(t("Die Aufgaben sind hier nicht gelesen: ich sage nichts über die Fristen dieser Woche."), { grenze: true })] };
  }
  const heute = berlinTag(nun);
  const bis = berlinTagPlus(heute, 7);
  const mitFrist = k.aufgaben.filter((a) => ISO.test(txt(a.frist)));
  const woche = mitFrist.filter((a) => { const f = txt(a.frist).slice(0, 10); return f >= heute && f < bis; })
    .sort((x, y) => txt(x.frist).localeCompare(txt(y.frist)));
  const faellig = mitFrist.filter((a) => txt(a.frist).slice(0, 10) < heute).length;
  const ohne = k.aufgaben.length - mitFrist.length;
  const saetze = [];
  saetze.push(woche.length
    ? satz(`${t("In den nächsten 7 Tagen")}: ${woche.length} ${t(woche.length === 1 ? "Frist" : "Fristen")}.`)
    : satz(t("In den nächsten 7 Tagen ist bei deinen Aufgaben keine Frist fällig.")));
  for (const a of woche.slice(0, 8)) {
    saetze.push(satz([datumWort(txt(a.frist)), t(txt(a.text)), txt(a.baustelle), txt(a.person)].filter(Boolean).join(" · ") + "."));
  }
  if (woche.length > 8) saetze.push(satz(`+${woche.length - 8} ${t("weitere")}.`));
  if (faellig) saetze.push(satz(`${t("Schon fällig")}: ${faellig}.`));
  if (ohne) saetze.push(satz(`${t("Ohne Frist")}: ${ohne}.`, { grenze: true }));
  return { sprache, art: "antwort", gesten: [], saetze };
}

// ------------------------------------------------------------
//  G6 · G7 — L'OBJET D'UNE RÉPONSE
// ------------------------------------------------------------
/** L'objet que la réponse nomme : la Baustelle lue dans la question
 *  (`parameter.ort`), sinon la personne (`parameter.person`). `null` sinon. */
export function antwortObjekt(e) {
  const p = e && e.parameter && typeof e.parameter === "object" ? e.parameter : null;
  if (!p) return null;
  if (txt(p.ort)) return { art: "baustelle", name: txt(p.ort) };
  const person = p.person && typeof p.person === "object" ? txt(p.person.name) : txt(p.person);
  if (person) return { art: "person", name: person };
  return null;
}

/** Le profil peut-il lire le plan ? (la même porte que la question « Tageslage »). */
export function darfObjektLesen(kontext) {
  if (!kontext || !txt(kontext.drole)) return false;
  const def = FRAGEN.tageslage;
  try { return !!def && !def.darf(kontext); } catch { return false; }
}

/** Le monde que le volet « Verbunden » lit : celui de la file, complété par le
 *  plan, l'effectif et les Anträge que l'assistant tient déjà. Une clé absente
 *  reste absente (« nicht gelesen » dans le volet). */
export function verbundenWelt(assistWelt, fileWelt) {
  const a = assistWelt && typeof assistWelt === "object" ? assistWelt : {};
  const d = a.data && typeof a.data === "object" ? a.data : {};
  const out = { ...(fileWelt && typeof fileWelt === "object" ? fileWelt : {}) };
  if (Array.isArray(d.weeks)) out.weeks = d.weeks;
  if (d.stammdaten && typeof d.stammdaten === "object") out.stammdaten = d.stammdaten;
  if (Array.isArray(a.antraege)) out.antraege = a.antraege;
  if (a.jetzt) out.jetzt = a.jetzt;
  return out;
}

/** G6 — les leçons QUI VALENT ici, parmi celles que `lektionenFuerLage` a
 *  rendues pour la Baustelle. `undefined` / `null` passent tels quels
 *  (pas encore lu / magasin muet). Au plus trois. */
export function lehrenZurAntwort(lektionen) {
  if (lektionen === undefined || lektionen === null) return lektionen;
  if (!Array.isArray(lektionen)) return [];
  return lektionen.filter((l) => l && l.stand === "treffen" && txt(l.text)).slice(0, 3);
}
