// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — LES LECTURES des intérieurs Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale et des profils
//  Geschäftsführung, Statistik, Projektleitung, Administration du modèle 1222 (clé planspiel:innen_modell_1222).
//  Ordre du Chef : « Les intérieurs ne sont pas là … Fais tout, corrige tout. » Trois sources n'étaient lues nulle part dans la ville :
//   · les Einweisungen : elles sont dans le Wochenplan que la ville a déjà (jour planifié, « Einweisung ist Pflicht ») ;
//   · les coûts et le Defizit : LA lecture de l'écran « Kosten & Erlöse » telle que le livre de la Statistik la rejoue
//     (dokumentation/repository.js, LESER.statistik : mêmes dépôts, mêmes portes), avec les droits de cet écran ;
//   · la vraie file des Signale : la Glocke de la personne connectée (innenMeldungen1220.js).
//  AUS : `innenW3Quellen1222` rend l'objet reçu lui-même et rien n'est lu.
//  LECTURE SEULE : aucune écriture, aucune file d'envoi, aucune minuterie. Une lecture refusée, tombée ou illisible → la source n'est
//  pas posée → « nicht gelesen » (jamais 0). Une source dont le profil n'a pas l'écran n'est pas lue.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { feldZu, sichtWort } from "./serverSicht1223.js";
import { darfInnen, baustellenIndex, isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen, kwVon } from "../lesen/innen/kw.js";
import * as A from "./innenW3Auszug1222.js";
import { EIN_NAME_SCHALTER } from "../../signale1216/einName1223.js"; import { berlinTag } from "../../../lib/dates.js";
import { SIGNAL_FRISTEN_SCHALTER } from "../../signale1216/signalStandard.js";

export const INNEN_MODELL_1222_SCHALTER = "planspiel:innen_modell_1222";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export function innenModell1222An(an = schalterAn) { try { return an(INNEN_MODELL_1222_SCHALTER) === true; } catch { return false; } }

/** Ce que lit chaque lieu ; un profil lit la réunion de ses domaines. */
const DOM = {
  antraege: ["antraege", "abwesenheiten", "belege"], finanzen: ["rechnreg", "ergebnisse", "wirtschaft", "kostenOffen", "belege"], kommunikation: ["post", "postfach", "vonMitarbeitern", "antraege", "abwesenheiten", "unbestaetigt", "rueckzug", "belege", "meldungen"], verwaltung: ["verwaltung", "personen", "belege"],
  qm: ["abweichungen", "einweisungen", "schulungen", "unfaelle", "auditmappen", "belege", "noten"], signale: ["meldungen"],
  statistiker: ["kostenOffen", "ergebnisse", "befunde"], projektmanager: ["projekte", "nachtraege"], administrator: ["konten", "meldungen"],
};
export const W3_QUELLEN = Object.freeze({ ...DOM, master: DOM.administrator, chefin: [...DOM.antraege, ...DOM.finanzen, ...DOM.qm, ...DOM.signale, "nachtraege"].filter((n) => n !== "belege" && n !== "noten") });   // le Chefbüro décide ; les pièces sont dans leurs bâtiments
/** L'écran qui ouvre chaque source (un seul suffit) ; null = la lecture juge elle-même. */
//  Rechnungen : seulement les écrans qui montrent vraiment des factures ; Bilanz, Monat et Quartal n'en montrent aucune.
export const W3_ANSICHTEN = Object.freeze({ antraege: ["antr"], abwesenheiten: ["abwesenheiten"], rechnreg: ["finanzen", "rentab"], ergebnisse: ["rentab", "defizit"], wirtschaft: ["projekte"], belege: ["datencenter"], kostenOffen: ["statzuord"], befunde: ["rentab"], post: null, postfach: ["showroom"], vonMitarbeitern: ["showroom"], unbestaetigt: ["unbest"], rueckzug: null,
  verwaltung: ["dokumente"], personen: ["stamm", "dokumente"], abweichungen: ["abweichungen", "qmcockpit"], einweisungen: ["plan"], schulungen: ["schulungen"], unfaelle: null, auditmappen: ["auditmappe"], noten: ["notation"], konten: ["stamm"], projekte: ["projekte"], nachtraege: ["projekte"], meldungen: null });
/** Les droits d'écrire que les gestes demandent. */
export const W3_BEREICHE = Object.freeze(["antraege", "abwesenheit", "nichtkonformitaet", "nichtkonformitaet_massnahme", "nichtkonformitaet_abschluss", "audit_mappe", "kosten", "ln", "nachtrag", "nachtrag_entscheiden", "projekte", "verwaltung", "plan", "nachrichten", "dateien"]);

/** Une clé lue pour de vrai : la valeur (`leer` si elle n'existe pas encore), ou null si la lecture n'a pas abouti (jamais le repli). */
async function schluessel(k, leer = null) {
  const [S, F] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
  const aus = { gefallen: null }, v = await S.sGet(k, null, aus);
  return (aus.gefallen && v == null) || !S.frischGelesen(k) || F.leseFehlerFuer(k) ? null : v ?? leer;
}
/** La période sur laquelle les écrans « Rentabilität », « Wirtschaft » et « Kosten-Zuordnung » s'ouvrent (statistik/logic.js#gemerktePeriode) : l'année en cours. */
const jahrVon = (tag) => ({ art: "jahr", von: `${tag.slice(0, 4)}-01-01`, bis: `${tag.slice(0, 4)}-12-31` });

/** Les lectures réelles (celles des écrans). Injectables, une à une, pour les bancs. */
export const W3_LESER = Object.freeze({
  schluessel,
  // la lecture de l'écran « Kosten & Erlöse », sans la paie (AU-8.8) : ni taux, ni Konfig, ni Sonderfälle ; la somme déposée par Baustelle seulement
  async statistik(spanne, { lohnSumme = true } = {}) {
    const { LESER_FUER_TEST } = await import("../../dokumentation/repository.js"), w = await LESER_FUER_TEST.statistik(spanne, { ohnePaie: true, lohnSumme });
    const { leseFehlerFuer } = await import("../../../lib/leseFehler.js");
    return leseFehlerFuer(["state:finanzen", "state:rechnreg", "app:stammdaten"]) ? null : w;
  },
  async projekte(spanne) {
    const { LESER_FUER_TEST } = await import("../../dokumentation/repository.js"), w = await LESER_FUER_TEST.projekte(spanne);
    const { leseFehlerFuer } = await import("../../../lib/leseFehler.js");
    return leseFehlerFuer(["state:projekte", "state:nachtraege"]) ? null : w;
  },
  lvDaten: async () => (await import("./projektVertrag1223.js")).lvDatenLesen(),
  wirtschaft: async (o) => { const { wirtschaftGemerkt } = await import("./wirtschaftLesen1222.js"); return (await wirtschaftGemerkt(o)).bild; },
  abweichungen: async (profil) => {
    const [N, R, V, F] = await Promise.all([import("../../../lib/audit/nichtkonformitaeten.js"), import("../../../lib/roles.js"), import("../../../lib/verlauf.js"), import("../../../lib/leseFehler.js")]);
    const alle = await N.nichtkonformitaetenRepository.liste();
    return F.leseFehlerFuer(N.NK_KEY) ? null : N.nkSichtbarFuer(alle, { drole: profil, person: V.verlaufAkteur(), schreibRechte: R.schreibRechteAktuell() });
  },
  verwaltung: async () => { const { verwaltungLesen1220 } = await import("./verwaltungLesen1220.js"); return verwaltungLesen1220(); },
  qm: () => import("./qmLesen1220.js").then((m) => m.JE_QM_1220.qm),
  rechnreg: async () => { const { JE_FINANZEN_1220 } = await import("./innenFinanzenLesen1220.js"); return JE_FINANZEN_1220.rechnreg(); },
  tauschDaten: async (antrag) => { const { tauschPruefungDaten } = await import("../../antraege/tauschPruefungLesen1213.js"); return tauschPruefungDaten(antrag); },
  async post() { const m = await import("./kommunikationQuelle.js"); if (!(await m.darfLesen())) return null; const ich = await m.sitzungsIch(); return ich ? { roh: await m.rohLesen(), ich } : null; },
  // le Postfach de l'Abteilung : ce que l'app a déjà lu pour la pastille du menu (chat/hooks.js#useAbteilungPosteingang), le même nombre. Repris, jamais relu :
  // la lecture elle-même répare un index en base, et la ville n'écrit rien. Pas encore lu : null, « nicht gelesen »
  async postfach(profil) {
    const { queryClient } = await import("../../../data/queryClient.js");
    const da = queryClient.getQueryCache().findAll({ queryKey: ["chat-abt-buero", profil] }).filter((x) => x.queryKey[3] === 0 && Array.isArray(x.state.data)).sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt);
    return da.length ? da[0].state.data : null;
  },
  async konten() { const { supabase } = await import("../../../supabase.js"), { data, error } = await (await import("../../../lib/kontenListe1223.js")).kontenListeRufen(supabase); return error || !data || !Array.isArray(data.profiles) ? null : data.profiles; },
  // les relances retirées après une réponse : totaux par jour, sept jours ; le serveur juge le droit (la direction). Aucune identité
  async rueckzug(jetzt) { const { rueckzugLesen, rueckzugZeitraum } = await import("./KanalOrt1221.jsx"), r = await rueckzugLesen(rueckzugZeitraum(jetzt)); return r && r.gelesen === true ? r.zeilen : null; },
  belege: async (nur) => { const { belegeLesen } = await import("./innenW3Belege1222.js"); return belegeLesen(nur); },
  // ce que le serveur a retiré depuis hier parce que l'affaire est réglée : ses propres lignes, sans titre ni texte (clé signale:ein_name_1223)
  async selbstErledigt(jetzt) {
    const [{ supabase }, { kontoAktuell }] = await Promise.all([import("../../../supabase.js"), import("../../../lib/storage.js")]), uid = kontoAktuell();
    if (!uid) return null;
    const { data, error } = await supabase.from("notifications").select("id,typ,created_at,zurueckgezogen_am,daten").eq("empfaenger_id", uid).gte("zurueckgezogen_am", new Date(jetzt - 864e5).toISOString()).in("daten->>zurueck_grund", ["erledigt", "vorbei"]).order("zurueckgezogen_am", { ascending: false }).limit(100);
    return error ? null : data;
  },
  meldungen: async (profil) => { const { innenMeldungenLesen, sitzungsWer } = await import("./innenMeldungen1220.js"); return innenMeldungenLesen(sitzungsWer(profil)); },
});

/** La réunion des aides de l'écran, chargées à la demande (jamais au démarrage de la ville). */
async function planAus(quellen) {
  const [K, D, M, Z, I] = await Promise.all([import("../../../lib/schichtKern.js"), import("../../../lib/dates.js"), import("../../../lib/tagMarken.js"), import("../../einsatzsteuerung/zusatz.js"), import("../lesen/innen/_schichten.js")]);
  const tagVon = (montag, d) => { const x = dSicher(() => D.dayDate(montag, d)); return x ? D.isoDay(x) : null; };
  const bauId = baustellenIndex(quellen.baustellen) || (() => null), namen = I.idVonNameEindeutig(quellen.mitarbeiter);
  const idVonName = (n) => namen.get(A.txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ")) || null;
  const schichten = A.schichtenAuszug(quellen.weeks, { einsaetze: K.weekEinsaetzeOhnePaie, tagVon, baustelleId: bauId, idVonName });
  return { schichten, idVonName, einweisungen: () => A.einweisungenAuszug(quellen.weeks, schichten, { normalisieren: Z.einweisungNormalisieren, geplant: M.tagGeplant, tagVon }) };
}
const dSicher = (f) => { try { return f(); } catch { return null; } };

/** La Rentabilität lue → le verdict de chaque Baustelle, par les règles de l'écran Wirtschaft. */
async function ergebnisse(w, zeitraum) {
  const W = await import("../../statistik/wirtschaft.js");
  return w ? A.ergebnisseAuszug(w.rent, w.rechnungen, { stufen: W.erloesStufenJeBaustelle, luecken: W.lueckenJeBaustelle, vollstaendigkeit: W.vollstaendigkeit, urteil: W.defizitUrteil, zeitraum }) : null;
}

/** Une source → sa lecture. `c` : le contexte d'UN appel (les lectures communes n'y partent qu'une fois). */
const LADEN = {
  async antraege(c) {
    const l = A.antraegeAuszug(await c.L.schluessel("state:sonstige_antraege", { antraege: [] }));
    if (!l) return null;
    const T = await import("../../antraege/tauschPruefung1213.js"), plan = await c.plan().catch(() => null);
    return Promise.all(l.map(async (a) => {
      if (!/tausch/i.test(a.typ) || !["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt"].includes(a.status)) return a;
      const p = await c.L.tauschDaten(a).then((d) => A.tauschBedingungenAus(a, d, { pruefen: T.tauschPruefen, nachweiseOk: (iso) => T.TEXT.nachweiseOk(iso ? iso.split("-").reverse().join(".") : "") })).catch(() => ({}));
      const s = plan && plan.schichten ? plan.schichten.find((x) => x.datum === p.datum && x.kasten === (a.schichtRef || {}).block && x.ma === a.mitarbeiterId) : null;
      return { ...a, pruefung: { ...p, von: s ? s.von : null, bis: s ? s.bis : null } };
    }));
  },
  async abwesenheiten(c) { const p = await c.plan().catch(() => null); return A.abwesenheitenAuszug(await c.L.schluessel("state:antraege", []), p ? p.idVonName : undefined); },
  rechnreg: (c) => c.L.rechnreg(),
  async ergebnisse(c) {
    return ergebnisse(await c.statistik(), `Jahr ${c.tag.slice(0, 4)}`);
  },
  // M.7 : par projet — LE calcul de la Wirtschaft (wirtschaftLesen1222.js), un seul pour toute la ville. Sans l'écran des coûts, les coûts ne sont pas lus
  async wirtschaft(c) { return A.wirtschaftAuszug(await c.L.wirtschaft({ heute: c.tag, kosten: (c.lohnSumme !== false || c.quellen.allesLesen === true) && darfInnen(c.rechte, W3_ANSICHTEN.ergebnisse) })); },
  kostenOffen: async (c) => { const w = await c.statistik(); return w ? A.kostenOffenAuszug(w.kostenListe) : null; },
  befunde: async (c) => A.befundeAuszug(await c.L.schluessel("state:statistik_befunde", { befunde: [] })),
  async post(c) {
    const p = await c.L.post();
    if (!p) return null;
    const [H, R] = await Promise.all([import("../../dispoteam/logic.js"), import("../../../lib/roles.js")]);
    return A.postAuszug(p.roh, p.ich, c.jetzt, { ...H, nameAusEmail: R.nameAusEmail });
  },
  async postfach(c) {
    const f = await c.L.postfach(c.profil); if (!f) return null;
    return A.postfachAuszug(f, c.profil, (await import("../../chat/abteilungLesen.js")).nurGelesenVon);
  },
  async vonMitarbeitern(c) {
    const l = await c.L.schluessel("state:msgs", []); if (!Array.isArray(l)) return null;
    const [R, N] = await Promise.all([import("../../../lib/roles.js"), import("../../notifications/stichtag.js")]);
    return A.vonMitarbeiternAuszug(l, { themen: R.themenVon(c.profil), themaVon: R.msgTopic, wort: R.TOPICS, alt: N.vorStichtag });
  },
  // qui n'a pas encore répondu à son plan : la liste de l'écran « Bestätigungen » (bestaetigung/rueck.js#unbestaetigteZeilen), la même règle, la semaine montrée
  async unbestaetigt(c) {
    const g = c.kw || (c.tag ? kwGrenzen(kwVon(c.tag)) : null), w = g && Array.isArray(c.quellen.weeks) ? c.quellen.weeks.find((x) => A.istObj(x) && isoTag(x.monday) >= g.von && isoTag(x.monday) <= g.bis) : null;
    if (!w) return Array.isArray(c.quellen.weeks) && g ? [] : null;
    const [conf, conf2, wa, erinner] = await Promise.all(["state:conf", "state:conf2", "state:wa", "state:erinner"].map((x) => c.L.schluessel(x, {})));
    if (!conf || !conf2 || !wa) return null;
    const [K, R] = await Promise.all([import("../../../lib/schichtKern.js"), import("../../bestaetigung/rueck.js")]), status = K.wochenStatusOhnePaie(w, conf, conf2);
    // un vieux refus que seule la copie du plan (avec la paie) peut juger : l'écran le compte, la ville le montre comme « noch zu prüfen », jamais comme absent
    const alt = K.weekEinsaetzeOhnePaie(w).filter((e) => (status.get(e.id) || {}).st === K.NICHT_GELESEN_STATUS);
    return A.unbestaetigtAuszug(R.unbestaetigteZeilen(w, status, { waState: wa, erinnerungen: erinner || {}, jetzt: new Date(c.jetzt) }), alt, K.weekEinsaetzeOhnePaie(w));
  },
  rueckzug: async (c) => c.L.rueckzug(+new Date(c.jetzt)),
  // `gesperrt` (23.12.) : les documents à cause desquels l'app n'einplant pas cette personne ce jour-là (./nachweisGilt1223.js) ; illisible : pas de champ
  verwaltung: async (c) => {
    const [v, N] = await Promise.all([c.verwaltung(), Promise.resolve().then(async () => (c.L.nachweise ? c.L.nachweise(c.quellen) : c.passage ? c.passage.w1.nachweise(c.quellen, c.rechte, c.profil) : (await import("./nachweisGilt1223.js")).nachweisLesen(c.quellen))).catch(() => null)]);
    // l'interrupteur général « Plansperre » (23.12., ordre du Chef) : éteint, aucun papier n'arrête personne, et la carte le dit
    const haupt = await import("../../verwaltung/plansperreHaupt1223.js").then((m) => m.plansperreHauptAn(), () => null);
    return v ? { typen: v.typen, dokumente: v.dokumente, ...(haupt === false ? { sperreAus: true } : {}), ...(Array.isArray(N) ? { gesperrt: N.flatMap((x) => x.dok.map((dok) => ({ dok, ma: x.ma, datum: x.datum, kasten: x.bi }))) } : {}) } : null;
  },
  schulungen: async (c) => { const v = await c.verwaltung(); return v && Array.isArray(v.schulungen) ? v.schulungen : null; },
  personen: async (c) => A.personenAuszug(await c.stammdaten()),
  async abweichungen(c) {
    const N = await import("../../../lib/audit/nichtkonformitaeten.js");
    return A.abweichungenAuszug(await c.L.abweichungen(c.profil), { status: N.nkStatus, fehlt: N.nkFehlendeSchritte, alleGemeldet: N.nkAlleMassnahmenGemeldet });
  },
  einweisungen: async (c) => (Array.isArray(c.quellen.weeks) ? (await c.plan()).einweisungen() : null),
  unfaelle: async (c) => (await c.L.qm()).unfaelle({ rechte: c.rechte }),
  auditmappen: async (c) => (await c.L.qm()).auditmappen({ rechte: c.rechte }),
  noten: async (c) => (await import("./innenRueck1223.js")).notenLesen({ basis: c.quellen }),   // C2-ANSCHLUSS-MITTEL : les notes et Stellungnahmen, avec l'écran « Notation »
  async konten(c) {
    const [konten, sd] = await Promise.all([c.L.konten(), c.stammdaten()]);
    if (!konten || !sd || !Array.isArray(sd.mitarbeiter)) return null;
    return A.kontenAuszug((await import("../../stammdaten/kontenHotfix1213.js")).kontenPruefung({ konten, mitarbeiter: sd.mitarbeiter, heute: c.tag }));
  },
  async projekte(c) {
    const [w, lvDaten, V] = await Promise.all([c.projekte(), Promise.resolve().then(() => c.L.lvDaten()).catch(() => null), import("./projektVertrag1223.js")]);
    if (!w) return null;
    const rechnen = () => {   // les chiffres de l'écran Projekte (Auftragswert du LV, abgerufen, Stunden Ist / Soll)
      const von = V.projektVertrag(w, { lvDaten, heute: c.tag });
      return A.projekteAuszug(w.projekte, (p) => { const v = von(p); return v ? { ...v, stunden: v.stundenIst } : null; });
    };
    return c.passage ? c.passage.einmal(`projekte|${c.passage.nr(w)}|${c.passage.nr(lvDaten)}|${c.tag}`, rechnen) : rechnen();
  },
  nachtraege: async (c) => { const w = await c.projekte(); return w ? A.nachtraegeAuszug(w.nachtraege, A.projekteAuszug(w.projekte, () => null)) : null; },
  // H.4 : les pièces reçues, par la lecture du Datencenter ; seulement les catégories du bâtiment ouvert
  async belege(c) {
    const B = await import("./innenW3Belege1222.js"), p = await c.plan().catch(() => null);
    return B.BELEG_ORT[c.domaene] ? B.belegeLaden(B.BELEG_ORT[c.domaene], { lesen: c.L.belege, profil: c.profil, weeks: c.quellen.weeks, idVonName: p ? p.idVonName : undefined }) : null;
  },
  meldungen: (c) => (Array.isArray(c.quellen.meldungen) ? c.quellen.meldungen : c.L.meldungen(c.profil)),
};

/** Les droits d'écrire de `profil`, par la matrice de l'app : { bereich: bool } (un droit illisible n'est pas posé). */
async function rechteKarte(profil) {
  const R = await import("../../../lib/roles.js"), o = R.schreibRechteAktuell(), aus = {};
  for (const b of W3_BEREICHE) { const v = dSicher(() => R.darfSchreiben(b, profil, o)); if (typeof v === "boolean") aus[b] = v; }
  aus.konten = dSicher(() => R.istAdmin(profil)) === true; aus.einladen = dSicher(() => R.darfMitarbeiterEinladen(profil)) === true;
  return aus;
}

/**
 * Les sources du modèle 1222 pour un lieu de W3 : `quellen` (l'objet de host/innen.js) plus ce que le lieu lit, plus `darf`.
 * Clé AUS, ou lieu d'une autre fenêtre → `quellen` lui-même (le même objet, rien n'est lu).
 * @param {string} domaene un des domaines ou profils de W3_QUELLEN
 * @param {object} quellen
 * @param {{ rechte?: string[], profil?: string, heute?: string, kw?: string, an?: Function, leser?: object, jetzt?: number }} o
 */
export async function innenW3Quellen1222(domaene, quellen, { rechte = null, profil = null, heute = null, kw = null, an = schalterAn, leser = null, merk: passage = null, jetzt = Date.now() } = {}) {
  if (!Object.prototype.hasOwnProperty.call(W3_QUELLEN, domaene) || !innenModell1222An(an) || !A.istObj(quellen)) return quellen;
  const g = kwGrenzen(A.txt(kw)), h = isoTag(heute) || null, tag = h && (!g || (h >= g.von && h <= g.bis)) ? h : (g && g.von) || h;
  const L = { ...W3_LESER, ...(leser || {}) }, merk = new Map();
  const einmal = (name, f) => () => { if (!merk.has(name)) merk.set(name, Promise.resolve().then(f)); return merk.get(name); };
  const lohnSumme = quellen.ohneLohnSumme !== true;   // C2-KONZEPT-RECHTE 1223 : le Planspiel en direct, hors direction, ne demande pas la somme de la paie par Baustelle
  const c = { domaene, quellen, rechte, profil, lohnSumme, kw: g || null, tag: h || tag, jetzt, L, passage, plan: einmal("plan", () => (passage ? passage.einmal(`plan|${passage.nr(quellen.weeks)}|${passage.nr(quellen.baustellen)}|${passage.nr(quellen.mitarbeiter)}`, () => planAus(quellen)) : planAus(quellen))), statistik: einmal("statistik", () => (tag ? (lohnSumme ? L.statistik(jahrVon(tag)) : L.statistik(jahrVon(tag), { lohnSumme })) : null)), projekte: einmal("projekte", () => L.projekte(null)),
    verwaltung: einmal("verwaltung", () => L.verwaltung()), stammdaten: einmal("stammdaten", () => L.schluessel("app:stammdaten")) };
  const namen = [...new Set(W3_QUELLEN[domaene])], neu = {};
  const werte = await Promise.all(namen.map((n) => {
    const w = W3_ANSICHTEN[n];
    return w && !darfInnen(rechte, w) ? null : Promise.resolve().then(() => LADEN[n](c)).then((v) => (v == null || (A.istObj(v) && (v.fehler != null || v.error != null)) ? null : v), () => null);
  }));
  const out = { ...quellen };
  namen.forEach((n, i) => { delete out[n]; if (werte[i] != null) neu[n] = werte[i]; });   // une forme d'un autre lecteur (même nom) ne passe jamais pour la nôtre
  if (Array.isArray(quellen.weeks)) { const p = await c.plan().catch(() => null); if (p && Array.isArray(p.schichten)) neu.schichten = p.schichten; }
  if (namen.includes("meldungen") && tag) { const F = await import("../../../lib/feiertageLand.js").catch(() => null), j = +tag.slice(0, 4); if (F) neu.feiertage = [j - 1, j, j + 1].flatMap((x) => F.feiertageLand(x, "RP")); }
  if (namen.includes("meldungen") && an(SIGNAL_FRISTEN_SCHALTER) === true) { const l = await import("../../zwillingRegler/leitstand/fristenWirken.js").then((F) => F.fristenGelesen()).catch(() => null); if (Array.isArray(l)) neu.signalFristen = l; }   // les délais que l'Administrator a posés ; non lus : le standard
  // Z1 25.12 : die Glocke « Neuer Antrag » bleibt manchmal, wenn der Antrag entschieden oder zurückgenommen ist ; die Stadt zählte sie (8 statt 7). Welche Anträge noch warten, sagen ihre eigenen Listen ; eine nicht gelesen : keine Glocke wird weggelassen
  if (Array.isArray(neu.meldungen || out.meldungen) && (neu.meldungen || out.meldungen).some((m) => m && m.typ === "antrag_neu") && darfInnen(rechte, ["antr"])) {
    const [W, a, s] = await Promise.all([import("../../../lib/antraegeWarten1225.js"), ...["state:antraege", "state:sonstige_antraege"].map((x) => Promise.resolve().then(() => L.schluessel(x)).catch(() => null))]);
    if (Array.isArray(a) && s && Array.isArray(s.antraege)) neu.antraegeWarten = W.offeneKennungen(a, s.antraege);
  }
  if (domaene === "signale" && neu.meldungen && an(EIN_NAME_SCHALTER) === true) { const l = await Promise.resolve().then(() => L.selbstErledigt(jetzt)).catch(() => null); if (Array.isArray(l)) neu.selbstErledigt = l.filter((m) => berlinTag(m.zurueckgezogen_am) === berlinTag(new Date(jetzt))); }
  // le serveur donne la Verwaltung « en partie » : sans ses coûts, la liste est plus courte que la vraie, et la carte le dit (C2-ANSCHLUSS-MITTEL)
  if (Array.isArray(neu.kostenOffen) && ["teil", "zu"].includes(sichtWort(quellen, "state:verwaltung")) && feldZu(quellen, "state:verwaltung", await Promise.resolve().then(() => L.schluessel("state:verwaltung")).catch(() => null), "kostenPositionen")) neu.kostenTeil = true;
  const darf = await rechteKarte(profil).catch(() => null);
  // sans le droit de les traiter, l'écran ne rend que ses propres Abweichungen (lib/audit/nichtkonformitaeten.js#nkSichtbarFuer) : la maison le dit
  const teilweise = neu.abweichungen && darf && darf.nichtkonformitaet === false && darf.nichtkonformitaet_massnahme === false ? ["abweichungen"] : [];
  return { ...out, ...neu, ...(darf ? { darf } : {}), ...(teilweise.length ? { teilweise } : {}) };
}
