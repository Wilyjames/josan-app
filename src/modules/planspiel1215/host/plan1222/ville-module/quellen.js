// ============================================================
//  PLANSPIEL 1222 · ville-module/ — LES LECTURES des modules (chacune une fois par passage, partagée). Rien de neuf côté serveur :
//  les mêmes dépôts et les mêmes droits que l'écran de l'app, seulement leurs portes de LECTURE. Une lecture tombée ou refusée → null
//  (« nicht gelesen »), jamais une liste vide inventée. Aucune écriture, aucune paie.
// ============================================================
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Le plan lu : 8 semaines derrière (la consommation du matériel), 8 devant (l'horizon des véhicules). */
export const WOCHEN_ZURUECK = 8, WOCHEN_VOR = 8;

const sauber = (key, wert) => (wert == null || (key && leseFehlerFuer(key)) ? null : wert);

export const QUELLEN = Object.freeze({
  async wochen({ heute }) {
    const { montagVon, wochenImFenster } = await import("../../../../zwillingRegler/stundenKetteLaden.js");
    const mo = montagVon(heute), l = await wochenImFenster(plus(mo, -7 * WOCHEN_ZURUECK), plus(mo, 7 * WOCHEN_VOR));
    return Array.isArray(l) && l.length ? l : null;
  },
  async stammdaten() {
    const { sGet } = await import("../../../../../lib/storage.js");
    const sd = sauber("app:stammdaten", await sGet("app:stammdaten", null));
    return sd && Array.isArray(sd.mitarbeiter) ? sd : null;
  },
  async fuhrpark() { const m = await import("../../../../fuhrpark/repository.js"); return sauber(m.FUHRPARK_KEY, await m.fuhrparkRepository.uebersicht()); },
  async material() { const m = await import("../../../../material/repository.js"); return sauber(m.MATERIAL_KEY, await m.materialRepository.uebersicht()); },
  async unterkuenfte() { const m = await import("../../../../unterkunft/repository.js"); const l = sauber(m.UNTERKUNFT_KEY, await m.unterkunftRepository.liste()); return Array.isArray(l) ? l : null; },
  async fahrgemeinschaften() { const m = await import("../../../../fahrgemeinschaft/repository.js"); const l = sauber(m.FAHRG_KEY, await m.fahrgemeinschaftenRepository.liste()); return Array.isArray(l) ? l : null; },
  async fgVorschlaege() { const m = await import("../../../../fahrgemeinschaft/repository.js"); const l = sauber(m.FAHRG_KEY, await m.fgVorschlagRepository.liste()); return Array.isArray(l) ? l : null; },
  // ---- Verwaltung und Konformität : state:verwaltung seul (jamais la Personalakte), le registre, le journal, la corbeille
  async verwaltung() {
    const v = await kv("state:verwaltung");
    if (!v || typeof v !== "object") return null;
    const l = (x) => (Array.isArray(x) ? x : []);
    const typen = l(v.dokumentTypen).filter((t) => t && t.kategorie !== "medizinisch" && t.medizinisch !== true), ok = new Set(typen.map((t) => t.id));
    return { dokumentTypen: typen, maDokumente: l(v.maDokumente).filter((d) => d && ok.has(d.typId)), maFunktionen: v.maFunktionen && typeof v.maFunktionen === "object" ? v.maFunktionen : {}, schulungen: l(v.schulungen), psaArtikel: l(v.psaArtikel), psaBestellungen: l(v.psaBestellungen) };
  },
  async qualis() { const v = await kv("state:qualis"); return Array.isArray(v) ? v : null; },
  async nks() { const m = await import("../../../../../lib/audit/nichtkonformitaeten.js"); const l = sauber(m.NK_KEY, await m.nichtkonformitaetenRepository.liste()); return Array.isArray(l) ? l : null; },
  async notation() { const m = await import("../../../../notation/repository.js"); return sauber(m.NOTATION_KEY, await m.notationRepository.uebersicht()); },
  async kraftstoffAnfragen() { const m = await import("../../../../kraftstoff/repository.js"); const r = await m.kraftstoffRepository.leitstand(); return r && Array.isArray(r.anfragen) ? r.anfragen : null; },
  async anfragen() {
    const { notificationsRepository } = await import("../../../../notifications/repository.js");
    const l = await notificationsRepository.meldungenVomTyp(["dokument_angefordert", "unterlage_angefordert"]);
    return Array.isArray(l) ? l : null;
  },
  /** Les pièces du Datencenter que CE profil voit ; jamais la paie ni la Personalakte (les fiches viennent de `verwaltung`). */
  async dokumente({ profil, lies }) {
    const [{ datencenterRepository }, Q, L] = await Promise.all([import("../../../../datencenter/repository.js"), import("../../../../datencenter/quellenTeil.js"), import("../../../../datencenter/logic.js")]);
    const [einst, status, verwaltung, wochen] = await Promise.all([datencenterRepository.einstellungen(), datencenterRepository.bearbStatusList(), lies("verwaltung"), lies("wochen")]);
    if (!einst || !verwaltung || !wochen) return null;
    const nie = new Set(["state:lohn", "state:lohnexporte", "state:verwaltung"]);
    const nur = (Q.quellenFuerKategorien(L.sichtbareKategorien(profil), einst.dokumente || {}) || Q.ALLE_QUELLEN).filter((k) => !nie.has(k));
    const roh = await datencenterRepository.quellen({ nur });
    if (!roh || (roh._stand && Array.isArray(roh._stand.fehlendeQuellen) && roh._stand.fehlendeQuellen.length)) return null;
    return L.nurSichtbareKategorien(L.wendeOverlayAn(L.sammleDokumente({ weeks: wochen, ...roh, verwaltung }), einst.dokumente || {}, { papierkorb: false, statusOverlay: status || {} }), profil);
  },
  /** Les documentations archivées des Abteilungen de CE profil (le dépôt retire lui-même ce qu'il ne doit pas voir). */
  async archiv({ profil }) {
    const [{ dokumentationRepository }, { abteilungenFuer }, { DOKUMENTATIONEN_KEY }] = await Promise.all([import("../../../../dokumentation/repository.js"), import("../../../../dokumentation/logic.js"), import("../../../../dokumentation/archiv.js")]);
    const abteilungIds = abteilungenFuer(profil).map((a) => a.id); if (!abteilungIds.length) return null;
    const l = sauber(DOKUMENTATIONEN_KEY, await dokumentationRepository.archivListe({ abteilungIds, drole: profil }));
    return Array.isArray(l) ? l : null;
  },
  /** La liste des comptes : demandée seulement par qui la porte la donne (admin-accounts « list ») ; les autres recevaient un refus 403 à chaque passage. */
  async konten({ heute, profil }) {
    const [m, { sGet }, { darfKontenliste }] = await Promise.all([import("../../../../verwaltung/kontoOhneAkte1214.js"), import("../../../../../lib/storage.js"), import("../../../../verwaltung/zugaengeLesen.js")]);
    if (!darfKontenliste(profil)) return null;
    return m.kontoOhneAkteLesen({ sGet, heute });
  },
  async traeger({ profil }) { const m = await import("../../../../../lib/n3TraegerOhneRecht1213.js"); return m.torDarf(profil) ? m.traegerOhneRechtListe(await m.traegerOhneRechtLesen()) : null; },
  /** Le journal des 7 derniers jours ; incomplet = pas lu. */
  async verlauf({ heute, profil }) {
    const [m, { gehaltMaskieren }] = await Promise.all([import("../../../../../lib/verlauf.js"), import("../../../../verlauf/lohnMaske.js")]);
    const l = await m.verlaufListe(null, { von: plus(heute, -6), bis: heute });
    return Array.isArray(l) && l.unvollstaendig !== true ? l.filter((e) => e && e.domaene !== "lohn").map((e) => gehaltMaskieren(e, profil)) : null;
  },
  async papierkorb() { const l = await (await import("../../../../papierkorb/repository.js")).papierkorbLesen(); return Array.isArray(l) ? l : null; },
  // ---- Kommunikation : les cloches du profil, les fils, les préparations de Josan, les leçons, les prévisions
  async glocken({ profil }) { const l = await (await import("../../../../notifications/repository.js")).notificationsRepository.list({ art: "dispo", drole: profil }); return Array.isArray(l) ? l : null; },
  async msgs() { const v = await kv("state:msgs"); return Array.isArray(v) ? v : null; },
  async teamPost() { const v = await kv("state:dispomsgs"); return Array.isArray(v) ? v : null; },
  async vorbereitungen() { const m = await import("../../../../assistent/dauerauftragServer.js"); return m.dauerauftragServerAn() ? m.dauerauftragServer().vorbereitungen() : null; },
  async lehren() { const [{ lehrenRepository }, { LEHREN_KEY }] = await Promise.all([import("../../../../../lib/erfahrung/repository.js"), import("../../../../../lib/erfahrung/lehren.js")]); const l = sauber(LEHREN_KEY, await lehrenRepository.liste()); return Array.isArray(l) ? l : null; },
  async vorhersagen() { const m = await import("../../../../zwillingRegler/verhalten/vorhersageRepository.js"); const l = await m.vorhersageRepository.liste(); return Array.isArray(l) && !(m.VORHERSAGE_KEY && leseFehlerFuer(m.VORHERSAGE_KEY)) ? l : null; },
});
async function kv(key) { const { sGet } = await import("../../../../../lib/storage.js"); return sauber(key, await sGet(key, null)); }

/** Un passage : `lies(nom)` lit une source au plus une fois ; null si elle tombe. `quellen` : les lectures (les bancs donnent les leurs). */
export function leser(ctx, quellen = QUELLEN) {
  const da = new Map();
  const lies = (name) => {
    if (!da.has(name)) da.set(name, Promise.resolve().then(() => quellen[name]({ ...ctx, lies })).then((r) => (r == null || (typeof r === "object" && (r.fehler || r.error)) ? null : r), () => null));
    return da.get(name);
  };
  return lies;
}
