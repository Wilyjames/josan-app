// ============================================================
//  PLANSPIEL 1222 · K1 (compte 4) — les lectures des modules Planung et Terrain.
//  Seulement les lectures EXISTANTES de l'app (les mêmes clés et dépôts que ses écrans), jamais une écriture. Une lecture tombée
//  lève (« nicht gelesen ») : elle ne vaut jamais « rien ». Une lecture réussie est partagée 45 s entre les modules ouverts.
// ============================================================
import { wochenImFenster, montagVon } from "../../../../zwillingRegler/stundenKetteLaden.js";

export const HALTEN_MS = 45000;
const plus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export class NichtGelesen extends Error {
  constructor(quelle, art = "lesung") { super(art === "recht" ? `Dein Profil öffnet „${quelle}“ nicht.` : `${quelle}: nicht gelesen`); this.quelle = quelle; this.art = art; }
}

/** Partage les lectures : une promesse par nom, gardée 45 s ; un échec n'est jamais gardé. */
export function teilen({ jetzt = () => Date.now(), ms = HALTEN_MS } = {}) {
  const m = new Map();
  const lesen = (name, f) => {
    const alt = m.get(name);
    if (alt && jetzt() - alt.t < ms) return alt.p;
    const e = { t: jetzt(), p: null };
    e.p = Promise.resolve().then(f).catch((x) => { if (m.get(name) === e) m.delete(name); throw x; });
    m.set(name, e);
    return e.p;
  };
  return { lesen, vergessen: () => m.clear() };
}

/** Les seules clés dont l'absence est un état normal : une saisie facultative que l'app n'écrit qu'à son premier usage. */
export const KANN_FEHLEN = Object.freeze(["state:conf", "state:erinner", "state:verf", "state:anwesen"]);
const LISTE = [], KARTE = {};   // seulement la FORME attendue ; jamais un repli pour une lecture manquante
const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const WORT = {
  "app:stammdaten": "Stammdaten", "state:conf": "Bestätigungen", "state:conf2": "Antworten der Mitarbeiter", "state:wa": "Planversand", "state:erinner": "Erinnerungen",
  "state:durchfuehrung": "Durchführung", "state:ist": "Ist-Zeiten", "state:anwesen": "Präsenz", "state:antraege": "Anträge", "state:sonstige_antraege": "Tausch, Vorschuss, Check-in",
  "state:ln": "Leistungsnachweise", "state:msgs": "Nachrichten", "state:qualis": "Qualifikationen", "state:verf": "Verfügbarkeit", "state:verwaltung": "Nachweise und Schulungen",
};

/** La porte de confirmation (lib/woche.js) est posée par l'app à son démarrage. Avant elle, « nicht bestätigt » manque et les nombres sont trop
 *  petits : on l'ATTEND, on ne la pose jamais d'ici (une lecture tombée poserait une porte vide pour toute l'app, paie comprise). */
export async function torAbwarten({ lesen, ms = 12000, schritt = 150 } = {}) {
  for (let t = 0; ; t += schritt) { if (lesen() != null) return true; if (t >= ms) return false; await new Promise((r) => setTimeout(r, schritt)); }
}

/** Les portes de l'app. Un banc passe les siennes (mêmes noms). */
export function portenBauen({ stand = null, module = {} } = {}) {
  const M = {
    bautagebuch: () => import("../../../../bautagebuch/repository.js"), anforderungen: () => import("../../../../anforderungen/anforderungen.js"),
    anschlaege: () => import("../../../../anschlaege/repository.js"), chat: () => import("../../../../chat/gruppen.js"), verlauf: () => import("../../../../../lib/verlauf.js"),
    verwaltung: () => import("../../../../verwaltung/repository.js"), kraftstoff: () => import("../../../../kraftstoff/repository.js"), einsatz: () => import("../../../../einsatzsteuerung/repository.js"),
    fahrgemeinschaft: () => import("../../../../fahrgemeinschaft/repository.js"), unterkunft: () => import("../../../../unterkunft/repository.js"),
    storage: () => import("../../../../../lib/storage.js"), woche: () => import("../../../../../lib/woche.js"), ...module,
  };
  const t = teilen();
  const g = (name, f, gut = (v) => v != null) => t.lesen(name, async () => {
    let v; try { v = await f(); } catch { throw new NichtGelesen(name); }
    if (!gut(v)) throw new NichtGelesen(name);
    return v;
  });
  /** Une clé du magasin. Tombée, ou absente → lève : le magasin rend « absente » aussi quand la ligne est refusée à ce profil, et « lue et vide »
   *  est une vraie liste vide. Seulement pour KANN_FEHLEN, absente veut dire « personne ne l'a encore remplie » : rien. */
  const kv = (key, form) => t.lesen(key, async () => {
    const lies = stand || (await M.storage()).sGetStand;
    let r; try { r = await lies(key, null); } catch { throw new NichtGelesen(WORT[key] || key); }
    if (!r || r.gefallen) throw new NichtGelesen(WORT[key] || key);
    if (r.wert == null && !KANN_FEHLEN.includes(key)) throw new NichtGelesen(WORT[key] || key);
    const v = r.wert == null ? {} : r.wert;
    if (Array.isArray(form) !== Array.isArray(v) || (!Array.isArray(form) && !obj(v))) throw new NichtGelesen(WORT[key] || key);
    return v;
  });
  return {
    vergessen: t.vergessen,
    /** Le plan : huit semaines derrière (les habitudes), cinq devant. */
    wochen: (heute) => g("Wochenplan", async () => { const mo = montagVon(heute); const [w, tor] = await Promise.all([wochenImFenster(plus(mo, -56), plus(mo, 35)), M.woche().then((x) => torAbwarten({ lesen: x.bestaetigungsTorLesen }))]); return tor ? w : null; }, Array.isArray),
    stammdaten: () => kv("app:stammdaten", KARTE),
    conf: () => kv("state:conf", KARTE), conf2: () => kv("state:conf2", KARTE), wa: () => kv("state:wa", KARTE), erinner: () => kv("state:erinner", KARTE),
    durchfuehrung: () => kv("state:durchfuehrung", KARTE), ist: () => kv("state:ist", KARTE), anwesen: () => kv("state:anwesen", KARTE),
    antraege: () => kv("state:antraege", LISTE), ln: () => kv("state:ln", KARTE), msgs: () => kv("state:msgs", LISTE), qualis: () => kv("state:qualis", LISTE), verf: () => kv("state:verf", KARTE),
    // state:sonstige_antraege lue telle quelle : uebersicht() du dépôt fait un Schicht-Abgleich qui peut écrire
    sonstige: () => kv("state:sonstige_antraege", KARTE),
    verwaltung: () => kv("state:verwaltung", KARTE),
    freigaben: () => g("Freigaben", async () => (await M.verwaltung()).verwaltungRepository.einsatzFreigaben(), Array.isArray),
    fahrgemeinschaften: () => g("Fahrgemeinschaften", async () => (await M.fahrgemeinschaft()).fahrgemeinschaftenRepository.liste(), Array.isArray),
    fgVorschlaege: () => g("Fahrgemeinschaft-Vorschläge", async () => (await M.fahrgemeinschaft()).fgVorschlagRepository.liste(), Array.isArray),
    unterkuenfte: () => g("Unterkünfte", async () => (await M.unterkunft()).unterkunftRepository.liste(), Array.isArray),
    kraftstoff: () => g("Kraftstoff-Anfragen", async () => (await M.kraftstoff()).kraftstoffRepository.leitstand(), (l) => obj(l) && Array.isArray(l.anfragen)),
    fahrzeuge: () => g("Fahrzeuge", async () => (await M.kraftstoff()).kraftstoffRepository.fahrzeuge(), Array.isArray),
    distanzen: () => g("Entfernungen", async () => (await M.einsatz()).distanzRepository.lesen(), obj),
    verbrauchRegeln: () => g("Regeln Kraftstoff", async () => (await M.kraftstoff()).kraftstoffRepository.verbrauchRegeln(), obj),
    anforderungen: () => g("Anforderungen", async () => (await M.anforderungen()).anforderungenRepository.lesen({})),
    anschlaege: () => g("Aushänge", async () => (await M.anschlaege()).anschlaegeRepository.list()),
    lesungen: () => g("Lesebestätigungen", async () => (await M.anschlaege()).anschlaegeRepository.lesungen()),
    unterweisungenOffen: () => g("Unterweisungen im Team", async () => (await M.chat()).gruppenServer.unterweisungOffenBuero(), Array.isArray),
    unfaelle: () => g("Unfallmeldungen", async () => {
      const [V, A] = await Promise.all([M.verlauf(), import("../../../../zwillingRegler/verhalten/alarmZwilling.js")]);
      const l = await V.verlaufListeGezielt({ aktionen: [A.UNFALL_AKTION] });
      return Array.isArray(l) && l.unvollstaendig === true && !l.length ? null : l;
    }, Array.isArray),
    bautagebuch: (heute) => g("Bautagebuch", async () => (await M.bautagebuch()).bautagebuchRepository.liste(plus(heute, -14), heute), Array.isArray),
  };
}
let _porten = null;
export const porten = () => (_porten = _porten || portenBauen());
/** Pour les bancs, et « Neu lesen ». */
export const portenVergessen = () => { if (_porten) _porten.vergessen(); _porten = null; };
