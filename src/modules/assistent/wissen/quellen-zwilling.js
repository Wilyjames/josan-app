// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — groupe « zwilling » : ce que l'hôte lit pour Josan, en lecture seule.
//  Chaque entrée : nom → async (ctx) => données. ctx = { drole, kontoId, person, kontext }.
//  Le résultat entre dans welt.wissen[nom] ; une erreur → null (« nicht gelesen »), jamais une exception.
//
//  Toutes les lectures passent par les portes DÉJÀ écrites des modules du Zwilling (aucun appel supabase à la main).
//  Une clé du Zwilling éteinte, un refus du serveur, une vue absente du menu : null. Le plan (welt.data.weeks),
//  le magasin des LN (welt.lnState) et la file (welt.file) ne sont PAS relus ici : l'hôte les a déjà.
// ============================================================
import { ansichtenVon } from "../../../lib/roles.js";

const darf = (ctx, view) => { try { return (ansichtenVon(ctx && ctx.drole) || []).includes(view); } catch { return false; } };
// N2 13.12 (passe ÉCRANS pose 2) : les portes zwilling_* ci-dessous sont celles du BUREAU (le serveur répond 403 au
// Mitarbeiter, que l'hôte passe avec drole null) — le résultat était déjà null ; on ne frappe plus à la porte.
const buero = (ctx) => !!(ctx && ctx.drole);
const ok = (r) => (r && typeof r === "object" && !r.fehler ? r : null);
const sicher = (f) => async (ctx) => { try { const r = await f(ctx || {}); return r === undefined ? null : r; } catch { return null; } };

/** PLAN 1222 (fix:ein_fenster_1222) : la chaîne du Leitstand, par sa lecture partagée ; {} clé AUS (rien de lu en plus) ; gemeinsam null = pas lue. */
async function ketteGemeinsamLesen(ctx) {
  const { einFensterAn, startZeitraum } = await import("../../../lib/einFenster1222.js");
  const { leitstandAn } = await import("../../zwillingRegler/leitstand/schalter.js");
  if (!einFensterAn() || !leitstandAn()) return {};
  try {
    const { berlinTag } = await import("../../../lib/dates.js"), heute = berlinTag(new Date());
    const { leitstandLesen, geteilteLesung, leitstandPorten } = await import("../../zwillingRegler/leitstand/laden.js");
    const { ketteFuerJosan } = await import("../../zwillingRegler/quelle/sollGemeinsam1222.js");
    return { gemeinsam: ketteFuerJosan(await geteilteLesung(`${heute}|josan`, () => leitstandLesen(heute, { profil: ctx.drole, porten: { ...leitstandPorten(), vorwarnungMelden: null } })), heute, startZeitraum(heute)) };
  } catch { return { gemeinsam: null }; }
}

export const QUELLEN = {
  /** Étape 3 : le Soll de la Leitung (zwilling_soll_lesen). La chaîne elle-même se mesure sur welt.data. Clé AUS : null. */
  zwillingSoll: sicher(async (ctx) => {
    if (!darf(ctx, "gfcockpit")) return null;
    const { stundenKetteAn } = await import("../../zwillingRegler/stundenKette.js");
    if (!stundenKetteAn()) return null;
    const { sollLesen } = await import("../../zwillingRegler/stundenKetteLaden.js");
    const r = await sollLesen();
    // Le Soll refusé n'empêche pas la mesure : la chaîne prend alors les Startwerte (le lecteur le dit).
    return { soll: r && !r.fehler && Array.isArray(r.soll) ? r.soll : null, stand: new Date().toISOString(), ...(await ketteGemeinsamLesen(ctx)) };
  }),
  /** Étape 6 : les écarts de chaque Ablauf réel à son modèle (zwilling_ablauf_kontrolle). */
  zwillingAblaufKontrolle: sicher(async (ctx) => {
    if (!darf(ctx, "lage")) return null;
    const { ablaufKontrolleLesen } = await import("../../zwillingRegler/etape6/kontrolle.js");
    const r = ok(await ablaufKontrolleLesen());
    return r ? { ...r, stand: new Date().toISOString() } : null;
  }),
  /** Étape 2 : la file unique du serveur (zwilling_fakten_lesen) ; la même lecture que la coque, toutes les deux minutes. */
  zwillingZustand: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { zustandLesen } = await import("../../zwillingZustand/laden.js");
    return ok(await zustandLesen());
  }),
  /** Étape 1 : l'état du catalogue (zwilling_katalog_stand) — les Vertretungen du jour comprises. */
  zwillingKatalog: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { verteilungLesen } = await import("../../zwillingRegler/laden.js");
    return ok(await verteilungLesen());
  }),
  /** Étape 1 : les étapes que le catalogue m'adresse (zwilling_meine_ablaeufe, titres seulement). */
  zwillingMeineAblaeufe: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { meineAblaeufeLesen } = await import("../../zwillingRegler/laden.js");
    return ok(await meineAblaeufeLesen());
  }),
  /** Étape 7 : objectifs, scénarios enregistrés, matrice (zwilling_regler_lesen). */
  zwillingRegler: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { reglerAn, reglerPorten } = await import("../../zwillingRegler/etape7/stand.js");
    if (!reglerAn()) return null;
    return ok(await reglerPorten().lesen());
  }),
  /** Étape 7 : le niveau d'autonomie de chaque ligne du catalogue (zwilling_autonomie_lesen). */
  zwillingAutonomie: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { reglerAn, reglerPorten } = await import("../../zwillingRegler/etape7/stand.js");
    if (!reglerAn()) return null;
    const r = ok(await reglerPorten().autonomieLesen());
    return r && Array.isArray(r.zeilen) ? r : null;
  }),
  /** J2 13.12 (tableau C l. 350) : l'échelle UNIQUE (zwilling_autonomie_einheitlich : Leitung, sinon Netz 0-3, sinon départ).
   *  Clé josan:eine_skala_1213 éteinte, refus du serveur (clé du Leitstand éteinte : 55000) : null — Josan lit comme hier. */
  zwillingEineSkala: sicher(async (ctx) => {
    if (!buero(ctx)) return null;
    const { eineSkalaAn } = await import("../../../lib/assistent/wissen/vollHandeln.js");
    if (!eineSkalaAn()) return null;
    const { leitstandPorten } = await import("../../zwillingRegler/leitstand/laden.js");
    const r = ok(await leitstandPorten().autonomieEinheitlich());
    return r && Array.isArray(r.zeilen) ? r : null;
  }),
  /** Le Netz pour ma personne : étapes, Aufträge, Signale, Vertretung (tagesbericht_mein_zwilling_lesen, filtré au serveur). */
  zwillingMeinZwilling: sicher(async () => {
    const { meinZwillingAn } = await import("../../tagesbericht/schalter.js");
    if (!meinZwillingAn()) return null;
    const { tagesberichtRepository, istFehler } = await import("../../tagesbericht/repository.js");
    const r = await tagesberichtRepository.meinZwillingLesen();
    return !r || istFehler(r) || r.fehler ? null : r;
  }),
  /** Erfahrung : le magasin des leçons (state:lehren), en lecture. */
  zwillingLehren: sicher(async (ctx) => {
    if (!darf(ctx, "lage")) return null;
    const { lehrenRepository } = await import("../../../lib/erfahrung/repository.js");
    const r = await lehrenRepository.liste();
    return Array.isArray(r) ? r : null;
  }),
  /** Ketten : les dossiers (state:ketten), la même lecture que la Lage. */
  zwillingKetten: sicher(async (ctx) => {
    if (!darf(ctx, "lage")) return null;
    const { kettenRepository } = await import("../../../lib/ketten/repository.js");
    const { ketteKlarAn } = await import("../../../lib/ketten/ketteKlar1226.js");   // SMART · KETTE 26.12 : avec les conditions, comme la carte ; sans elles, tout ce qui attend serait « nicht gelesen »
    const r = await (ketteKlarAn() ? kettenRepository.listeMitBedingungen() : kettenRepository.liste());
    return Array.isArray(r) ? r : null;
  }),
  /** Bilanz : les photos de la file par semaine (state:smart-bilanz), pour les profils qui lisent la Bilanz. */
  zwillingBilanzWochen: sicher(async (ctx) => {
    if (!darf(ctx, "koord")) return null;
    const { rechtOderStandard } = await import("../../../lib/rechteSpeicher.js");
    const { bilanzRepository, BILANZ_PROFILE } = await import("../../smart/bilanzRepository.js");
    if (!rechtOderStandard("sonder.josan_bilanz", String(ctx.drole || ""), BILANZ_PROFILE)) return null;
    const r = await bilanzRepository.wochen();
    return Array.isArray(r) ? r : null;
  }),
  /** Z1 josan:voll_handeln_1213 — ce qui manquait au Vorausblick (« teilweise ») : documents, leurs types, Schulungen,
   *  par la lecture que la Verwaltung fait déjà ; sans pièce « medizinisch », sans note ni fichier. Clé AUS : null, aucun appel. */
  zVorausblickVoll: sicher(async (ctx) => {
    const { vollHandelnAn } = await import("../../../lib/assistent/wissen/vollHandeln.js");
    if (!vollHandelnAn() || !darf(ctx, "lage") || !(darf(ctx, "dokumente") || darf(ctx, "stamm"))) return null;
    const { verwaltungRepository } = await import("../../verwaltung/repository.js");
    const d = await verwaltungRepository.uebersicht();
    if (!d || !Array.isArray(d.maDokumente) || !Array.isArray(d.dokumentTypen)) return null;
    const typen = d.dokumentTypen.filter((t) => t && t.kategorie !== "medizinisch");
    const erlaubt = new Set(typen.map((t) => t.id));
    return {
      dokumentTypen: typen,   // le régime des types (aucune donnée de personne)
      maDokumente: d.maDokumente.filter((x) => x && erlaubt.has(x.typId)).map((x) => Object.fromEntries(Object.entries(x)
        .filter(([k]) => !/datei|file|url|notiz|foto|bild|scan/i.test(k)).map(([k, v]) => [k, k === "pruefung" && v ? { status: v.status } : v]))),
      schulungen: Array.isArray(d.schulungen) ? d.schulungen.filter(Boolean).map((s) => ({ id: s.id, mitarbeiterId: s.mitarbeiterId, thema: s.thema,
        von: s.von, bis: s.bis, bisDatum: s.bisDatum, datum: s.datum, deletedAt: s.deletedAt })) : null,
    };
  }),
};
