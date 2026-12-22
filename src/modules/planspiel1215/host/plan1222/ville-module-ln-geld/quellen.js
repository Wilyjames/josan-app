// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE LN & GELD (K2) — LES LECTURES des modules Abläufe, LN, Projekte, Geld. LECTURE SEULE.
//  Les mêmes dépôts que les écrans ; rien de neuf côté serveur, aucune écriture. Une lecture tombée, refusée ou illisible = null
//  (« nicht gelesen »), jamais une liste vide. Une lecture sert à plusieurs modules : gardée une minute (`leser(app)`), refaite dès
//  que la ville a relu (app._q neuf). Lohn : aucun dépôt de src/modules/lohn n'est appelé ici.
// ============================================================
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";

const MINUTE = 60000;
const liste = (v) => (Array.isArray(v) ? v : null);
const objekt = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null);

/** Une clé du magasin ; null si la lecture est tombée. */
async function kv(key) {
  const { sGet } = await import("../../../../../lib/storage.js");
  const w = await sGet(key, null);
  return leseFehlerFuer(key) ? null : w;
}
const ohneFehler = (keys, wert) => (leseFehlerFuer(keys) ? null : wert);

/** Les lectures, une fonction par source. `app` : l'hôte de la ville (ce qu'il a déjà lu sert d'abord). */
export const LESER = Object.freeze({
  // TOUTES les semaines du plan : une LV-Hülle ou un délai de retour mesuré sur trois semaines serait faux
  wochen: async () => {
    const { planungRepository, wochenLesen } = await import("../../../../../data/repositories/planung.js");
    const idx = await planungRepository.listWeeks();
    return Array.isArray(idx) ? (await wochenLesen(idx)).filter(Boolean) : null;
  },
  stamm: async () => objekt(await kv("app:stammdaten")),
  lnState: async (app) => {
    const l = app && app._q && app._q.leitstand && app._q.leitstand.lnState;
    return objekt(l) || objekt(await kv("state:ln"));
  },
  // les LN dérivés du plan vivent dans la Dokumentenablage : sans elle, un LN présent passerait pour manquant
  dokumente: async () => {
    const [{ queryClient }, { dokumenteListeAbfrage }] = await Promise.all([import("../../../../../data/queryClient.js"), import("../../../../../lib/dokument/listenLeser.js")]);
    return liste(await queryClient.fetchQuery(dokumenteListeAbfrage()));
  },
  projekte: async () => {
    const m = await import("../../../../projekte/repository.js");
    const [projekte, nachtraege, kataloge] = await Promise.all([m.projekteRepository.liste(), m.projekteRepository.nachtraege(), m.projekteRepository.kataloge()]);
    return ohneFehler(["state:projekte", "state:nachtraege", "state:kundenkataloge"], liste(projekte) && liste(nachtraege) ? { projekte, nachtraege, kataloge: objekt(kataloge) || {} } : null);
  },
  koordination: async () => {
    const m = await import("../../../../koordination/repository.js");
    const u = await m.koordinationRepository.uebersicht({});
    return u && !u.leseFehler && Array.isArray(u.todos) ? u : null;
  },
  abweichungen: async () => {
    const m = await import("../../../../../lib/audit/nichtkonformitaeten.js");
    return ohneFehler(m.NK_KEY, liste(await m.nichtkonformitaetenRepository.liste()));
  },
  ketten: async () => {
    const m = await import("../../../../../lib/ketten/repository.js");
    const l = await m.kettenRepository.liste();
    return ohneFehler(m.KETTEN_KEY, liste(l));
  },
  // l'index des dossiers, puis les plus récents (12) : le plan calculé d'un dossier n'est jamais enregistré, il se recalcule ici
  projektierung: async () => {
    const m = await import("../../../../projektierung/repository.js");
    const { eintraege, frisch } = await m.projektierungRepository.auflisten();
    if (!frisch || !Array.isArray(eintraege)) return null;
    const neu = eintraege.slice().sort((a, b) => String(b.geaendert || b.angelegt || "").localeCompare(String(a.geaendert || a.angelegt || ""))).slice(0, 12);
    const r = await m.projektierungRepository.regelwerkLesen(), haus = r && !r.fehler ? r.werte || {} : {};
    const dossiers = (await Promise.all(neu.map((e) => m.projektierungRepository.laden(e.id).catch(() => null)))).map((x) => x && x.dossier).filter(Boolean);
    return { dossiers, haus, anzahl: eintraege.length };
  },
  // les réponses des Mitarbeiter, toutes semaines : la même lecture que l'écran Bestätigung, semaine par semaine
  bestaetigung: async () => {
    const m = await import("../../../../bestaetigung/repository.js");
    const [conf, conf2] = await Promise.all([kv(m.CONF_KEY || "state:conf"), kv(m.CONF2_KEY || "state:conf2")]);
    return conf || conf2 ? { conf: conf || {}, conf2: conf2 || {} } : null;
  },
  istMagazine: async () => (await import("../../../../zwillingRegler/verhalten/tagesberichtQuellen.js")).istMagazineLesen(),
  bilanz: async () => liste(await (await import("../../../../smart/bilanzRepository.js")).bilanzRepository.wochen()),
  ist: async () => objekt(await kv("state:ist")),
  abschluss: async () => {
    const roh = await kv("state:monatsabschluss");
    const { nurAbschlussStatus } = await import("../../../../zwillingRegler/kettePremium/wahrheit.js");
    return leseFehlerFuer("state:monatsabschluss") ? null : nurAbschlussStatus(roh || {});   // le statut seul : ni photo, ni total
  },
  // Kraftstoff : demandes, véhicules, distances, lits, règles (les lectures de useVerbrauchsWochen) ; retenues et comptes ne sortent pas
  kraftstoff: async () => {
    const [K, D, U] = await Promise.all([import("../../../../kraftstoff/repository.js"), import("../../../../einsatzsteuerung/repository.js"), import("../../../../unterkunft/repository.js")]);
    const [l, fahrzeuge, regeln, matrix, betten] = await Promise.all([K.kraftstoffRepository.leitstand(), K.kraftstoffRepository.fahrzeuge(), K.kraftstoffRepository.verbrauchRegeln(), D.distanzRepository.lesen(), U.unterkunftRepository.liste().catch(() => null)]);
    return ohneFehler(K.FUELREQ_KEY, l && Array.isArray(l.anfragen) && Array.isArray(fahrzeuge) ? { anfragen: l.anfragen, transaktionen: l.transaktionen || [], fahrzeuge, regeln: regeln || {}, matrix: matrix || {}, unterkuenfte: liste(betten) } : null);
  },
  statistik: async () => (await import("../../../../statistik/hooks.js")).statistikDatenLaden(),
  // ce que la Rentabilität lit en plus (lib/geld.js) : Einnahmen, Rechnungsausgang, Kraftstoff-Wochen, agrégat Lohn déposé (jamais montré seul)
  geld: async () => {
    const [E, L] = await Promise.all([import("../../../../ln/erloesSchichtRepository.js"), import("../../../../statistik/lohnkosten.js")]);
    const [fin, rechnreg, fuelwk, erloes, lohnAgregate] = await Promise.all([kv("state:finanzen"), kv("state:rechnreg"), kv("state:fuelwk"), E.erloesSchichtRepository.list(), L.lohnkostenRepository.liste().catch(() => null)]);
    return ohneFehler(["state:finanzen", "state:rechnreg", "state:fuelwk"], { fin, rechnreg, fuelwk: fuelwk || {}, erloes, lohnAgregate });
  },
  anschlaege: async () => {
    const m = await import("../../../../anschlaege/repository.js");
    const [a, l] = await Promise.all([kv(m.ANSCHLAEGE_KEY), kv(m.LESUNGEN_KEY)]);
    return a && l ? { anschlaege: a, lesungen: l } : null;
  },
});

const JE_APP = new WeakMap();
/** → lies(name) : la lecture partagée de cette ville. `leser`, `jetzt` : bancs. */
export function leserFuer(app, { leser = LESER, jetzt = Date.now } = {}) {
  const schluessel = app || LESER;
  let z = JE_APP.get(schluessel);
  if (!z || z.leser !== leser) { z = { leser, q: undefined, je: new Map() }; JE_APP.set(schluessel, z); }
  return (name) => {
    const q = (app && app._q) || null;
    if (z.q !== q) { z.q = q; z.je.clear(); }
    const da = z.je.get(name);
    if (da && jetzt() - da.t < MINUTE) return da.p;
    const p = Promise.resolve().then(() => z.leser[name](app)).then((w) => (w == null || w.fehler ? null : w), () => null);
    z.je.set(name, { t: jetzt(), p });
    return p;
  };
}
