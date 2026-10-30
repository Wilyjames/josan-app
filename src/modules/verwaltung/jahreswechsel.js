// ============================================================
//  30.10.2026 · K1-URLAUB-JAHR — DER JAHRESWECHSEL DER URLAUBSKONTEN
//  (Audit Business 18-H1 und 18-H4, Frist 01.01.2027).
//
//  Fichier NEUF : `logic.js` et `repository.js` sont cités ligne par ligne
//  dans `docs/` et leurs bancs exigent le 1:1. La règle vit donc ici, et
//  `logic.js#jahresUebergang` la délègue sans changer de signature.
//
//  GEMESSEN (18-H1, gegen die echte Funktion) : das Konto
//  {jahr 2026, anspruch 24, genommen 10, uebertrag 3, genommenJahre {2027: 2}}
//  ging mit `uebertrag 3` nach 2027. Der Übertrag aus 2025, seit dem
//  01.04.2026 verfallen, galt wieder bis zum 31.03.2027 (Rest 25), die 14
//  Resttage aus 2026 fehlten, und die Liste zeigte vor dem Öffnen der Akte 22
//  — zwei Wahrheiten für ein Konto.
//  GEMESSEN (18-H4) : ein Konto OHNE Tasche blieb im Vorjahr stehen. Am
//  01.02.2027 las der Mitarbeiter „Urlaubsanspruch 2026 · Rest 14“, und der
//  Anspruch 2027 entstand nie. Die alte Regel « un compte SANS poche n'est pas
//  touché » war genau dieser Fehler : das `genommen` eines Kontos gehört zu
//  SEINEM Jahr (`konto.jahr`), nicht zum Jahr, in dem man es liest.
//
//  DIE REGEL, Jahr für Jahr beim Wechsel in ein SPÄTERES Jahr :
//   · Übertrag ins neue Jahr = max(0, urlaubRest(Vorjahr am 31.12.)) — mit dem
//     Anspruch aus dem Vertrag (`standard`) und ohne die von Krank mit AU
//     verdrängten Tage (`belegtDurch`) : dieselbe Rechnung wie der Schirm.
//     Am 31.12. ist der alte Übertrag schon verfallen, er lebt nicht auf.
//   · der alte Übertrag bleibt in `uebertragJahre[Vorjahr]` (Rückweg) ;
//   · `genommen` des Vorjahres geht in seine Tasche `genommenJahre[Vorjahr]`,
//     das neue Jahr beginnt mit seiner eigenen Tasche (0 ohne Tasche).
//   · Anspruch bleibt wie er ist (Eintrag oder Vertrag).
//  Nichts verschwindet : zurück ins Vorjahr gibt genommen und Übertrag von
//  vorher. Verfall und Verbrauchsreihenfolge : QCM U1–U3, unten. Fachlich
//  OFFEN beim Inhaber (RENDU K1) : Teilzeit, anteiliger Anspruch.
// ============================================================

/** Fonction PURE. `restAm(konto, now, standard, belegtDurch)` = `urlaubRest`
 *  de logic.js (passé en paramètre : pas d'import circulaire).
 *  Rend `{ konto, uebernommen, vonJahr, gewechselt }` — `uebernommen` = jours
 *  repris de la poche de l'année visée, `gewechselt` = l'année a changé. Sans
 *  poche et sans changement d'année, `konto` est l'objet reçu, inchangé. */
export function jahresUebergangRechnen(konto, jahr, { standard = null, belegtDurch = null } = {}, restAm) {
  const k = konto || {};
  const ziel = +jahr || +k.jahr || new Date().getFullYear();
  const vonJahr = +k.jahr || null;
  if (vonJahr && ziel > vonJahr) return vorwaerts(k, vonJahr, ziel, standard, belegtDurch, restAm);
  const poche = { ...(k.genommenJahre || {}) };
  const uebernommen = +poche[String(ziel)] || 0;
  const hist = { ...(k.uebertragJahre || {}) };
  const uebertragFrueher = vonJahr && ziel < vonJahr ? hist[String(ziel)] : undefined;
  if (!(uebernommen > 0) && uebertragFrueher == null) return { konto: k, uebernommen: 0, vonJahr, gewechselt: false };
  poche[String(ziel)] = 0;
  // Même année : la poche se replie SUR le compteur (cas rare — des jours de
  // l'année en cours mis de côté par un autre chemin).
  if (!vonJahr || vonJahr === ziel) {
    return { konto: { ...k, jahr: ziel, genommen: (+k.genommen || 0) + uebernommen, genommenJahre: poche },
      uebernommen, vonJahr, gewechselt: false };
  }
  // Retour vers une année ANTÉRIEURE (le Rückweg d'un passage) : l'année qu'on
  // quitte range ses jours dans sa poche, l'année retrouvée reprend les siens
  // et, si le passage l'avait rangé, son report d'origine.
  poche[String(vonJahr)] = (+poche[String(vonJahr)] || 0) + (+k.genommen || 0);
  const neu = { ...k, jahr: ziel, genommen: uebernommen, genommenJahre: poche };
  if (uebertragFrueher != null) {
    delete hist[String(ziel)];
    neu.uebertrag = +uebertragFrueher || 0;
    neu.uebertragJahre = hist;
  }
  return { konto: neu, uebernommen, vonJahr, gewechselt: true };
}

/** Le passage EN AVANT, une année après l'autre : un compte resté deux ans en
 *  arrière passe par l'année intermédiaire, avec son propre report. */
function vorwaerts(k, vonJahr, ziel, standard, belegtDurch, restAm) {
  const poche = { ...(k.genommenJahre || {}) };
  const hist = { ...(k.uebertragJahre || {}) };
  let cur = { ...k };
  let restVorjahr = 0;
  let uebernommen = 0;
  for (let y = vonJahr; y < ziel; y++) {
    restVorjahr = restAm({ ...cur, jahr: y }, new Date(`${y}-12-31T12:00:00`), standard, belegtDurch);
    poche[String(y)] = (+poche[String(y)] || 0) + (+cur.genommen || 0);
    hist[String(y)] = +cur.uebertrag || 0;
    const neu = +poche[String(y + 1)] || 0;
    if (String(y + 1) in poche) poche[String(y + 1)] = 0;
    if (y + 1 === ziel) uebernommen = neu;
    cur = { ...cur, jahr: y + 1, genommen: neu, uebertrag: Math.max(0, restVorjahr) };
  }
  return { konto: { ...cur, genommenJahre: poche, uebertragJahre: hist }, uebernommen, vonJahr,
    gewechselt: true, uebertragAlt: +k.uebertrag || 0, uebertragNeu: cur.uebertrag, restVorjahr };
}

/** n°158 / 18-H1 : la ligne de Verlauf du passage d'année garde l'ANCIEN report
 *  et le nouveau, à côté des jours déplacés (le Rückweg se lit). */
export function jahreswechselSpur(maId, wer, bisher, k, ueb) {
  return { aktion: "urlaub_jahreswechsel", akteur: wer, ref: { mitarbeiterId: maId, jahr: k.jahr },
    vorher: `${ueb.vonJahr || "?"}: genommen ${+bisher.genommen || 0} · Übertrag ${+bisher.uebertrag || 0}`,
    nachher: `${k.jahr}: genommen ${k.genommen} · Übertrag ${+k.uebertrag || 0}`,
    details: { mitarbeiterId: maId, vonJahr: ueb.vonJahr, jahr: k.jahr, uebernommen: ueb.uebernommen,
      genommenJahre: k.genommenJahre, uebertragAlt: +bisher.uebertrag || 0, uebertragNeu: +k.uebertrag || 0,
      ...(ueb.restVorjahr != null ? { restVorjahr: ueb.restVorjahr } : {}) } };
}

/** 18-H4 (DELTA ROT 6525456155, Befund 1) — le Jahreslauf de TOUS les comptes
 *  passe par la porte qui existe déjà, `urlaubJahrUebernehmen`, compte après
 *  compte (bouton `UrlaubJahreswechselKnopf.jsx`) : aucune porte d'écriture
 *  nouvelle, le Gate Sweep et le registre des liens restent ce qu'ils sont.
 *  Chaque appel est idempotent et trace sa ligne. */

// ============================================================
//  30.10.2026 · QCM DU PROPRIÉTAIRE U1–U3 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md)
//   U1 a) report complet et automatique du reste — note : « après le 31.03 de
//         l'année suivante tout s'annule » : ce qui reste du report à cette
//         date tombe EN ENTIER (pas de report partiel au-delà du 31.03).
//   U2 a) avertissement PAR COMPTE ; l'expiration ne vaut qu'après
//         l'avertissement. Un compte averti avant le 01.04 perd au 01.04 tout
//         ce qui reste du report (U1) ; un compte non averti garde son report,
//         qui entre au 31.12 dans le reste de l'année, donc dans le report
//         suivant. L'avertissement s'inscrit au compte, par année :
//         `uebertragHinweise[jahr] = "AAAA-MM-JJ"` (formulaire du compte).
//         Vaut pour le report de 2027 et des années suivantes : avant, aucun
//         avertissement ne pouvait s'inscrire, et le report 2025, mort le
//         01.04.2026, reste mort (rien ne revit, comportement d'aujourd'hui).
//   U3 a) le report se consomme D'ABORD : les jours de congé de l'année du
//         compte pris avant le 01.04 (jours datés, ceux que Krank n'a pas
//         repris) usent le report avant le droit de l'année. Au 01.04, seul
//         le report NON consommé tombe.
// ============================================================
export const UEBERTRAG_HINWEIS_AB = 2027;
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;

/** U2 — la date de l'avertissement inscrit pour le report de `jahr` (défaut :
 *  l'année du compte), ou `null`. */
export function uebertragHinweisAm(konto, jahr) {
  const k = konto || {};
  const v = (k.uebertragHinweise || {})[String(+jahr || +k.jahr || "")];
  return typeof v === "string" && ISO_TAG.test(v) ? v : null;
}

/** U1/U2 — l'expiration du report joue-t-elle à `now` ? `verfaelltAm(jahr)` =
 *  le jour où le report est mort (le 01.04, `logic.js#uebertragVerfaelltAm`). */
export function uebertragVerfallWirkt(konto, now, verfaelltAm) {
  const k = konto || {};
  const d = new Date(now);
  const jahr = +k.jahr || d.getFullYear();
  const am = verfaelltAm(jahr);
  if (d < new Date(`${am}T00:00:00`)) return false;
  if (jahr < UEBERTRAG_HINWEIS_AB) return true;
  const h = uebertragHinweisAm(k, jahr);
  return !!h && h < am;
}

/** U3 — la part du report CONSOMMÉE avant son expiration : les jours datés de
 *  l'année du compte avant `verfaelltAmIso`, sans ceux qu'un fait plus fort a
 *  repris, jamais plus que le report ni que les jours pris. Un compteur saisi
 *  à la main sans jours datés ne consomme rien (comportement d'aujourd'hui). */
export function uebertragVerbraucht(konto, tage, belegtDurch, verfaelltAmIso, genommen) {
  const k = konto || {};
  const u = Math.max(0, +k.uebertrag || 0);
  if (!u) return 0;
  const jahr = String(+k.jahr || new Date().getFullYear());
  const b = belegtDurch || {};
  const vor = (tage || []).filter((t) => String(t).slice(0, 4) === jahr && String(t) < verfaelltAmIso
    && !(b[t] && b[t] !== "Urlaub")).length;
  return Math.min(u, vor, Math.max(0, +genommen || 0));
}

/** U2 — ce que le formulaire fait de l'avertissement saisi pour `jahr` :
 *  `undefined` = champ absent, rien ne change ; "" = retiré ; "AAAA-MM-JJ" =
 *  inscrit. Rend la nouvelle table `uebertragHinweise`, ou `null` si rien ne
 *  change. */
export function uebertragHinweisSetzen(bisher, jahr, am) {
  if (am === undefined || am === null) return null;
  const v = String(am).trim();
  if (v && !ISO_TAG.test(v)) throw new Error("Hinweisdatum ungültig (TT.MM.JJJJ)");
  const j = String(+jahr || "");
  const alt = { ...((bisher && bisher.uebertragHinweise) || {}) };
  if ((alt[j] || "") === v) return null;
  if (v) alt[j] = v; else delete alt[j];
  return alt;
}

/** Befund 2 (ROT 6525456155) — la sperre des faits : vraie SEULEMENT quand
 *  les trois lectures ont réussi. Une lecture échouée (hors ligne, 5xx,
 *  délai) rend `false` : aucun report ne s'écrit sur des faits absents. */
export function faktenSperre(lesungen) {
  return Promise.all(lesungen || []).then(() => true, () => false);
}
