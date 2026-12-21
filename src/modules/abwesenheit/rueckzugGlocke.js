// ============================================================
//  M9 L5 (30.11.2026) · C20/C21 étape 4 — LE MITARBEITER REPREND SA DEMANDE D'ABSENCE : LES BUREAUX N'EN SAVAIENT RIEN.
//
//  `abwesenheitTor.zurueckziehen` (repository.js, sous abwesenheit:selbstrueckzug) pose `storniert` sur un Urlaub, une
//  Krankmeldung, un Gespräch… que personne n'a tranché. Puis rien : la cloche « Neu: Urlaubsantrag » (`antrag:<id>…`,
//  App.jsx submit) restait chez chaque bureau jusqu'au balai manuel, et aucun bureau n'apprenait que sa file venait
//  de perdre une ligne. Les Anträge « sonstige » (Tausch, Vorschuss) font déjà ce qu'il faut à la même fin non décidée
//  par un tiers (`entfallenFolgen`, antraege/repository.js:246) : les cloches du cycle se retirent, et UNE cloche
//  `antrag_entfallen` part chez chaque décideur. C'est la même affaire, la même forme, le même mot.
//  Côté réseau (Zwilling) : B05 (« glocke:antrag_entfallen » clôt « urlaub_antrag ») n'entendait jamais un Urlaub,
//  faute d'émetteur — cet émetteur-ci. Le câblage lui-même reste au lot du réseau (drahtVorschlaege.js, non touché).
//
//  Le texte nomme la personne, le type et les dates ; JAMAIS le motif du retrait (une Krankmeldung reprise peut
//  porter un motif de santé, et la cloche se lit dans un panneau de bureau). Le motif reste au Verlauf.
//
//  INTERRUPTEUR `abwesenheit:rueckzug_glocke_1130`, AUS (une cloche nouvelle et une cloche retirée sont visibles).
//   · AUS (défaut, clé absente, autre valeur, erreur de lecture) : rien, octet pour octet ;
//   · "an" : après un retrait RÉUSSI (pas un second clic sans effet), en tâche de fond, sans jamais lever.
//  Interrupteur CLIENT : fiche docs/schalter/abwesenheit-rueckzug-glocke-1130.md. Banc src/__tests__/l5/rueckzug-glocke.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { antragGlockenEmpfaenger, antragGlockenIdsMitAuch, kreisGlockenId } from "../antraege/logic.js";   // F1 (M3 vague 3, 30.11) · L5 : les cibles `ma:` de glockeAuch se retirent aussi

export const RUECKZUG_GLOCKE = "abwesenheit:rueckzug_glocke_1130";
const WORT = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", gespraech: "Gesprächsantrag", sonstige: "Sonstiger Antrag" };

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function rueckzugGlockeAn() {
  try { return schalterAn(RUECKZUG_GLOCKE) === true; } catch { return false; }
}

/** `{ weg, neu }` : les clés des cloches du cycle à retirer, et une cloche par décideur. Pure. */
export function rueckzugGlocken(antrag) {
  const id = clean(antrag && antrag.id);
  if (!id) return { weg: [], neu: [] };
  const was = WORT[antrag.typ] || "Antrag";
  const von = antrag.von ? berlinDatum(antrag.von) : "", bis = antrag.bis && antrag.bis !== antrag.von ? berlinDatum(antrag.bis) : "";
  const zeitraum = von ? ` · ${von}${bis ? " – " + bis : ""}` : "";
  const neu = antragGlockenEmpfaenger(antrag.typ).map((drole) => ({ an: "dispo:" + drole, typ: "antrag_entfallen",
    prioritaet: "info", id: kreisGlockenId("antrag-entfallen:" + id + ":dispo", drole),
    titel: `${was} zurückgezogen`, text: `${clean(antrag.name) || "Mitarbeiter"}${zeitraum} — vom Mitarbeiter zurückgezogen`,
    ziel: { view: "antr" } }));
  return { weg: antragGlockenIdsMitAuch(antrag, id), neu };
}

/** Les suites d'un retrait réussi, si la clé est allumée. Ne lève jamais ; rend ce qui est parti, ou null. */
export async function rueckzugMelden(antrag, { repo, an = rueckzugGlockeAn() } = {}) {
  if (!an || !repo) return null;
  const g = rueckzugGlocken(antrag);
  if (!g.neu.length && !g.weg.length) return null;
  try { if (typeof repo.zurueckziehenAlle === "function") await repo.zurueckziehenAlle(g.weg); }
  catch (e) { console.warn("[abwesenheit] Rückzug: Glocken zurückziehen", e); }
  try { if (g.neu.length && typeof repo.sendeAlle === "function") await repo.sendeAlle(g.neu); }
  catch (e) { console.warn("[abwesenheit] Rückzug: Glocke", e); }
  return g;
}

// ============================================================
//  M9 L5-v2 (30.11.2026) · C20 — LA DÉCISION SUR UNE ABSENCE LAISSAIT LES CLOCHES « Neu: … » CHEZ LES BUREAUX.
//
//  `abwesenheitTor.entscheiden` (repository.js, l.187) écrit `genehmigt` / `abgelehnt` ; les cloches `antrag:<id>…`
//  (« Neu: Urlaubsantrag », « Neu: Krankmeldung »…) restaient chez chaque bureau jusqu'au balai MANUEL
//  (notifications/aufraeumen.js:284, `abwesenheitFakten`). Sous l'interrupteur, la décision réussie les retire
//  elle-même, par le même chemin que le retrait du MA (`antragGlockenIds`, `zurueckziehenAlle`, ci-dessus).
//  LA MÊME RÈGLE QUE LE BALAI : une Krankmeldung ACCORDÉE dont la période court encore (bis ≥ aujourd'hui, jour de
//  Berlin) garde sa cloche — « il faut encore le remplacer » (aufraeumen.js:282). Tout autre `genehmigt`, et tout
//  `abgelehnt`, la retire. Aucune cloche nouvelle : la décision a déjà sa propre suite.
//
//  INTERRUPTEUR `abwesenheit:entscheid_glocke_weg_1130`, AUS (une cloche qui disparaît est visible).
//   · AUS (défaut, clé absente, autre valeur, erreur de lecture) : rien, octet pour octet ;
//   · "an" : après une décision RÉUSSIE (pas un second clic sans effet), en tâche de fond, sans jamais lever.
//  Interrupteur CLIENT : fiche docs/schalter/abwesenheit-entscheid-glocke-weg-1130.md.
//  Banc src/__tests__/l5/entscheid-glocke-weg.test.js
// ============================================================
import { berlinTag } from "../../lib/dates.js";

export const ENTSCHEID_GLOCKE_WEG = "abwesenheit:entscheid_glocke_weg_1130";
const ENTSCHEID_STATUS = ["genehmigt", "abgelehnt"];

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function entscheidGlockeWegAn() {
  try { return schalterAn(ENTSCHEID_GLOCKE_WEG) === true; } catch { return false; }
}

/** Les clés des cloches « Neu: … » qu'une décision `status` sur `antrag` retire ([] : aucune). Pure. */
export function entscheidGlockenWeg(antrag, status, heute = berlinTag(new Date())) {
  const id = clean(antrag && antrag.id);
  if (!id || !ENTSCHEID_STATUS.includes(status)) return [];
  if (antrag.typ === "krank" && status === "genehmigt"
    && String(antrag.bis || antrag.von || "").slice(0, 10) >= String(heute || "")) return [];   // la règle du balai (aufraeumen.js:282)
  return antragGlockenIdsMitAuch(antrag, id.split(":")[0]);   // la clé du balai : le premier segment de l'id (+ F1 : les cibles `ma:` de glockeAuch)
}

/** Pour la porte : rend `ok` tel quel ; s'il est vrai et la clé allumée, retire les cloches en tâche de fond. */
export function entscheidGlockenWegNach(ok, antrag, status, { an = entscheidGlockeWegAn(), heute, laden } = {}) {
  if (!ok || !an) return ok;
  try {
    const ids = entscheidGlockenWeg(antrag, status, heute);
    if (!ids.length) return ok;
    const repo = laden ? Promise.resolve(laden())
      : import("../notifications/repository.js").then((m) => m.notificationsRepository);   // import dynamique : aucune dépendance statique neuve, rien n'est chargé sous AUS
    repo.then((r) => (r && typeof r.zurueckziehenAlle === "function" ? r.zurueckziehenAlle(ids) : null))
      .catch((e) => console.warn("[abwesenheit] Entscheid: Glocken zurückziehen", e));
  } catch (e) { console.warn("[abwesenheit] Entscheid: Glocken zurückziehen", e); }
  return ok;
}
