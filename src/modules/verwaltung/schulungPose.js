// ============================================================
//  23.10.2026 · TRAIN 5 · #8 — CE QUE DIT LA PORTE DE LA SCHULUNG À CELUI QUI
//  LA POSE, ET À CELUI QUI LA SUBIT.
//
//  CE QUI EXISTAIT, ET N'EST PAS RÉÉCRIT ICI :
//   · la serrure du plan (`darfEingeplantWerden` + `schulungAm`,
//     einsatzsteuerung/logic.js) — elle refuse une Schicht NEUVE un jour de
//     Schulung, et le tiroir du plan nomme le conflit d'une cellule DÉJÀ posée
//     (50a5f3d89) ;
//   · l'avis au Mitarbeiter aux TROIS portes — création/modification,
//     annulation, retour (schulungAvis.js, lot A) ; sa cloche se traduit chez
//     le LECTEUR (`textTeile`, `tt(n.titel)`) ; son identifiant est
//     déterministe (`schulung-angekuendigt:<id>` …), donc un même avis ne
//     s'écrit qu'une fois (garde de `sende`, et côté serveur
//     20261023000000 + `on conflict (empfaenger_id, quelle_id)`).
//
//  LES DEUX TROUS QUE CE FICHIER BOUCHE :
//
//  ① LE PUSH PARTAIT EN ALLEMAND. Le push (Edge `notify` → `push-dispatch`)
//     ne connaît pas `textTeile` : il lit le TITRE plat. Pour un homme dont la
//     fiche dit `sprache: "ro"`, le téléphone verrouillé affichait
//     « Schulung abgesagt ». Le texte plat, lui, ne porte que des VALEURS
//     (thème, dates, lieu, motif) — c'est le titre seul qui parle allemand.
//     Pour un avis NOMINATIF (`ma:<id>`), le titre est donc dit dans la langue
//     de SA fiche. Ce n'est pas « traduire chez l'émetteur » que la maison
//     refuse (ereignisse.js : « figerait la langue de celui qui a POSÉ ») :
//     c'est la langue de l'UNIQUE lecteur, connue à l'émission. La cloche
//     reste juste — `tt()` d'un texte déjà dans la langue le rend tel quel.
//     Une Gruppenschulung (`ma:*`) n'a pas UN lecteur : son titre reste la
//     clé allemande, traduite chez chacun par la cloche. Le push de groupe
//     reste allemand ; c'est dit, pas caché.
//
//  ② LE CONFLIT N'ÉTAIT PAS NOMMÉ À CELUI QUI POSE. Poser une Schulung sur un
//     jour où l'homme est DÉJÀ planifié réussissait sans un mot côté
//     Verwaltung : le conflit n'apparaissait qu'au plan, sous les yeux d'un
//     autre. La porte rend maintenant `konflikte` — jour, Schicht (horaire,
//     fonction), chantier — et l'écran les dit. RIEN N'EST BLOQUÉ : la
//     Schulung est écrite, la Schicht reste posée, la personne tranche.
//     Lecture best-effort : un plan illisible rend `null` (inconnu), jamais
//     une liste vide qui affirmerait « aucun conflit ».
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { sGet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { tt, ttFor, uebersetzungenLaden } from "../../i18n.js";

/** Les phrases de l'écran — en allemand, `tt()` au rendu, cinq langues dans
 *  i18n.auto.js. Écrites en LITTÉRAL dans `schulungKonfliktSatz` aussi, pour
 *  que le moissonneur les voie (leçon d'`AVIS_WEG_TEXT`, lot C ①). */
export const KONFLIKT_TEXT = Object.freeze({
  kopf: "Am Schulungstag schon eingeplant",
  rat: "Schicht umplanen oder Schulung verschieben",
  unbekannt: "Plan nicht lesbar — ob am Schulungstag schon Schichten stehen, ist nicht geprüft", // T6-P : le retour d'une porte dont le plan n'a pas pu être lu
});

const isoAus = (x) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || "").trim());
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
};
const tagDe = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/** La période de la Schulung, en ISO — les deux graphies (`von/bis`,
 *  `datum/bisDatum`) ramenées à une, comme la porte de l'enregistrement. */
export function schulungZeitraum(s) {
  const x = s || {};
  const von = isoAus(x.von || x.datum);
  const bis = isoAus(x.bis || x.bisDatum || x.von || x.datum);
  return von ? { von, bis: bis && bis >= von ? bis : von } : null;
}

/** PUR. Les Schichten DÉJÀ planifiées qui tombent dans la période.
 *  `einsaetze` : la sortie de `weekEinsaetze`, chaque entrée augmentée de son
 *  `datum` ISO. Une Schicht qui ne compte pas (Storniert, `wirk.zaehlt`
 *  faux) n'est pas un conflit. L'homme est reconnu par son IDENTIFIANT ; une
 *  cellule ancienne sans identifiant retombe sur le nom (U0.1), et un nom
 *  porté par deux fiches ne désigne personne. Gruppenschulung (aucun
 *  Mitarbeiter nommé) : « alle » = chacun (n°425), donc toute Schicht. */
export function schulungSchichtKonflikte(schulung, einsaetze, sd = null) {
  const z = schulungZeitraum(schulung);
  if (!z) return [];
  const maId = clean(schulung && schulung.mitarbeiterId);
  const leute = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : [];
  const ma = maId ? leute.find((m) => m && m.id === maId) : null;
  const namensGleiche = ma ? leute.filter((m) => m && gleicherName(m.name, ma.name)).length : 0;
  const trifft = (e) => {
    if (!maId) return true;
    if (clean(e.maId)) return clean(e.maId) === maId;
    return !!ma && namensGleiche === 1 && gleicherName(e.name, ma.name);
  };
  return (einsaetze || [])
    .filter((e) => e && e.datum && e.datum >= z.von && e.datum <= z.bis)
    .filter((e) => !(e.wirk && e.wirk.zaehlt === false))
    .filter(trifft)
    .map((e) => ({ datum: e.datum, name: clean(e.name), baustelle: clean(e.baustelle),
      von: clean(e.von), bis: clean(e.bis), funktion: clean(e.funktion) }))
    .sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.name.localeCompare(b.name)));
}

/** La phrase de l'écran : QUI, QUEL JOUR, QUELLE Schicht, QUEL chantier — et
 *  la réparation. Cinq conflits au plus en clair, le reste compté. `""` quand
 *  il n'y a rien à dire. */
export function schulungKonfliktSatz(konflikte, t = tt) {
  const l = Array.isArray(konflikte) ? konflikte : [];
  if (!l.length) return "";
  const stueck = l.slice(0, 5).map((k) => [
    k.name, tagDe(k.datum),
    k.von && k.bis ? `${k.von}–${k.bis}` : "", k.funktion, k.baustelle,
  ].filter(Boolean).join(" · "));
  const rest = l.length > 5 ? ` (+${l.length - 5})` : "";
  return `${t("Am Schulungstag schon eingeplant")}: ${stueck.join("; ")}${rest} — ${t("Schicht umplanen oder Schulung verschieben")}`;
}

/** Les Stammdaten, best-effort : une fiche illisible ne fait pas échouer
 *  l'inscription (même règle que `melde`). */
export async function sdLesen() {
  try { return await sGet(STAMMDATEN_KEY, null); } catch { return null; }
}

/** Les Schichten planifiées dans la période, lues du plan. `null` = le plan
 *  n'a pas pu être lu (inconnu) ; `[]` = lu, et rien ne se chevauche. Les
 *  modules lourds viennent à la demande, comme `dokumentation/repository.js`
 *  (`wochenLesen`) : l'import de la Verwaltung n'en paie rien. */
export async function schulungKonflikteLesen(schulung, sd = null) {
  const z = schulungZeitraum(schulung);
  if (!z) return [];
  try {
    const [{ planungRepository }, { weekEinsaetze }, { dayDate, isoDay, montagVonWeekTag }] = await Promise.all([
      import("../../data/repositories/planung.js"), import("../../lib/woche.js"), import("../../lib/dates.js")]);
    const tags = await planungRepository.listWeeks();
    const unten = new Date(z.von + "T00:00:00"); unten.setDate(unten.getDate() - 6);
    const untere = isoDay(unten);
    const einsaetze = [];
    for (const tag of Array.isArray(tags) ? tags : []) {
      const mo = montagVonWeekTag(tag);
      const m = mo ? isoDay(mo) : "";
      if (m && (m < untere || m > z.bis)) continue;
      const week = await planungRepository.readWeek(tag, { basis: false });
      if (!week) continue;
      for (const e of weekEinsaetze(week)) {
        const d = week.monday ? dayDate(week.monday, e.tag) : null;
        einsaetze.push({ ...e, datum: d ? isoDay(d) : "" });
      }
    }
    return schulungSchichtKonflikte(schulung, einsaetze, sd);
  } catch (err) {
    console.warn("[verwaltung] Schulung ↔ Plan", err);
    return null;
  }
}

/** ① L'avis NOMINATIF, titre dans la langue de SA fiche. Tout le reste de
 *  l'avis (id, `textTeile`, texte plat) est rendu tel quel : l'identifiant ne
 *  bouge pas, donc l'idempotence non plus. Un avis de groupe, une fiche sans
 *  langue ou en allemand, une clé sans traduction : l'avis sort inchangé. */
export async function avisInSeinerSprache(n, sd = null) {
  if (!n || !/^ma:/.test(String(n.an || "")) || n.an === "ma:*") return n;
  const maId = String(n.an).slice(3);
  const ma = (sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : []).find((m) => m && m.id === maId);
  const L = clean(ma && ma.sprache).toLowerCase();
  if (!L || L === "de") return n;
  try { await uebersetzungenLaden(L); } catch { return n; }
  const titel = ttFor(L, n.titel);
  return titel && titel !== n.titel ? { ...n, titel } : n;
}

// ============================================================
//  23.10.2026 · SIM5 · T6-P — LE RETOUR DU PAPIERKORB DIT CE QUE LA POSE DIT.
//
//  `schulungWiederherstellen` re-pose la période et rend ses `konflikte`
//  (repository.js:1969) ; l'écran du Papierkorb (VerwaltungBereich.jsx:1721)
//  ne lisait que l'avis et JETAIT le reste. Ramener une formation sur un jour
//  où l'homme est déjà posé se faisait donc sans un mot.
//
//  · MÊME PHRASE qu'à la pose : `schulungKonfliktSatz`, pas une seconde
//    rédaction (une seule question, posée une fois — n°275).
//  · `warn`, jamais `err` : la Schulung EST revenue, la Schicht reste posée,
//    la personne tranche. Rien n'est bloqué, rien n'est perdu.
//  · `null` (plan illisible) n'est PAS « aucun conflit » : le contrôle n'a pas
//    eu lieu, et l'écran le DIT — un contrôle tu serait un refus sans motif.
//    `[]` et un retour absent n'ont rien à dire.
//  · Le composant `RueckwegKnopf` n'est pas touché : c'est l'appelant qui
//    parle, ses toasts s'empilent avec celui du composant (legacy/App.jsx:1210).
// ============================================================

/** La phrase d'un retour de porte : les conflits nommés, ou l'aveu que le
 *  plan n'a pas pu être lu. `""` quand il n'y a rien à dire. La phrase de
 *  l'inconnu est écrite en LITTÉRAL pour que le moissonneur la voie. */
export function schulungKonfliktHinweis(r, t = tt) {
  if (!r || typeof r !== "object") return "";
  if (r.konflikte === null) return t("Plan nicht lesbar — ob am Schulungstag schon Schichten stehen, ist nicht geprüft");
  return schulungKonfliktSatz(r.konflikte, t);
}

/** Ce que l'écran fait du retour : un toast `warn` quand il y a quelque chose
 *  à dire, rien sinon. Sans `toast`, rien ne tombe. */
export function schulungKonfliktMelden(r, toast, t = tt) {
  const satz = schulungKonfliktHinweis(r, t);
  if (satz && typeof toast === "function") toast("⚠ " + satz, "warn");
  return satz;
}
