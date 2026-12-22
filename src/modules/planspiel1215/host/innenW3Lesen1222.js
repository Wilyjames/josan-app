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
import { darfInnen, baustellenIndex, isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import * as A from "./innenW3Auszug1222.js";

export const INNEN_MODELL_1222_SCHALTER = "planspiel:innen_modell_1222";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export function innenModell1222An(an = schalterAn) { try { return an(INNEN_MODELL_1222_SCHALTER) === true; } catch { return false; } }

/** Ce que lit chaque lieu ; un profil lit la réunion de ses domaines. */
const DOM = {
  antraege: ["antraege", "abwesenheiten"], finanzen: ["rechnreg", "ergebnisse", "wirtschaft"], kommunikation: ["post"], verwaltung: ["verwaltung", "personen"],
  qm: ["abweichungen", "einweisungen", "schulungen", "unfaelle", "auditmappen"], signale: ["meldungen"],
  statistiker: ["kostenOffen", "ergebnisse", "befunde"], projektmanager: ["projekte", "nachtraege"], administrator: ["konten", "meldungen"],
};
export const W3_QUELLEN = Object.freeze({ ...DOM, master: DOM.administrator, chefin: [...DOM.antraege, ...DOM.finanzen, ...DOM.qm, ...DOM.signale, "nachtraege"] });
/** L'écran qui ouvre chaque source (un seul suffit) ; null = la lecture juge elle-même. */
export const W3_ANSICHTEN = Object.freeze({ antraege: ["antr"], abwesenheiten: ["abwesenheiten"], rechnreg: ["finanzen", "rentab", "bilanz", "monat", "quartal"], ergebnisse: ["rentab", "defizit"], wirtschaft: ["projekte"], kostenOffen: ["statzuord"], befunde: ["rentab"], post: null,
  verwaltung: ["dokumente"], personen: ["stamm", "dokumente"], abweichungen: ["abweichungen", "qmcockpit"], einweisungen: ["plan"], schulungen: ["schulungen"], unfaelle: null, auditmappen: ["auditmappe"], konten: ["stamm"], projekte: ["projekte"], nachtraege: ["projekte"], meldungen: null });
/** Les droits d'écrire que les gestes demandent. */
export const W3_BEREICHE = Object.freeze(["antraege", "abwesenheit", "nichtkonformitaet", "nichtkonformitaet_massnahme", "nichtkonformitaet_abschluss", "audit_mappe", "kosten", "ln", "nachtrag", "nachtrag_entscheiden", "projekte", "verwaltung", "plan", "nachrichten"]);

/** Une clé lue pour de vrai : la valeur (`leer` si elle n'existe pas encore), ou null si la lecture n'a pas abouti (jamais le repli). */
async function schluessel(k, leer = null) {
  const [S, F] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
  const aus = { gefallen: null }, v = await S.sGet(k, null, aus);
  return (aus.gefallen && v == null) || !S.frischGelesen(k) || F.leseFehlerFuer(k) ? null : v ?? leer;
}
const monatVon = (tag) => ({ art: "monat", von: `${tag.slice(0, 7)}-01`, bis: `${tag.slice(0, 7)}-${String(new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7), 0)).getUTCDate()).padStart(2, "0")}` });
const jahrVon = (tag) => ({ art: "jahr", von: `${tag.slice(0, 4)}-01-01`, bis: `${tag.slice(0, 4)}-12-31` });
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** Les lectures réelles (celles des écrans). Injectables, une à une, pour les bancs. */
export const W3_LESER = Object.freeze({
  schluessel,
  // la même lecture que l'écran « Kosten & Erlöse » (le livre de la Statistik la rejoue à l'identique)
  async statistik(spanne) {
    const { LESER_FUER_TEST } = await import("../../dokumentation/repository.js"), w = await LESER_FUER_TEST.statistik(spanne);
    const { leseFehlerFuer } = await import("../../../lib/leseFehler.js");
    return leseFehlerFuer(["state:finanzen", "state:rechnreg", "app:stammdaten"]) ? null : w;
  },
  async projekte(spanne) {
    const { LESER_FUER_TEST } = await import("../../dokumentation/repository.js"), w = await LESER_FUER_TEST.projekte(spanne);
    const { leseFehlerFuer } = await import("../../../lib/leseFehler.js");
    return leseFehlerFuer(["state:projekte", "state:nachtraege"]) ? null : w;
  },
  lvDaten: () => import("../../projekte/projektPremium.js").then((m) => m.lvDatenLaden()),
  abweichungen: async (profil) => {
    const [N, R, V, F] = await Promise.all([import("../../../lib/audit/nichtkonformitaeten.js"), import("../../../lib/roles.js"), import("../../../lib/verlauf.js"), import("../../../lib/leseFehler.js")]);
    const alle = await N.nichtkonformitaetenRepository.liste();
    return F.leseFehlerFuer(N.NK_KEY) ? null : N.nkSichtbarFuer(alle, { drole: profil, person: V.verlaufAkteur(), schreibRechte: R.schreibRechteAktuell() });
  },
  verwaltung: () => import("./verwaltungLesen1220.js").then((m) => m.verwaltungLesen1220()),
  qm: () => import("./qmLesen1220.js").then((m) => m.JE_QM_1220.qm),
  rechnreg: () => import("./innenFinanzenLesen1220.js").then((m) => m.JE_FINANZEN_1220.rechnreg()),
  tauschDaten: (antrag) => import("../../antraege/tauschPruefungLesen1213.js").then((m) => m.tauschPruefungDaten(antrag)),
  async post() { const m = await import("./kommunikationQuelle.js"); if (!(await m.darfLesen())) return null; const ich = await m.sitzungsIch(); return ich ? { roh: await m.rohLesen(), ich } : null; },
  async konten() { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.functions.invoke("admin-accounts", { body: { action: "list" } }); return error || !data || !Array.isArray(data.profiles) ? null : data.profiles; },
  meldungen: (profil) => import("./innenMeldungen1220.js").then((m) => m.innenMeldungenLesen(m.sitzungsWer(profil))),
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
async function ergebnisse(w, monat) {
  const W = await import("../../statistik/wirtschaft.js");
  return w ? A.ergebnisseAuszug(w.rent, w.rechnungen, { stufen: W.erloesStufenJeBaustelle, luecken: W.lueckenJeBaustelle, vollstaendigkeit: W.vollstaendigkeit, urteil: W.defizitUrteil, monat }) : null;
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
    return ergebnisse(await c.statistik(), `${MONATE[+c.tag.slice(5, 7) - 1]} ${c.tag.slice(0, 4)}`);
  },
  // M.7 : par projet. L'année n'est lue que si le profil a l'écran des coûts ; les montants ne sortent que pour la Geschäftsführung (modèle)
  async wirtschaft(c) {
    const w = await c.projekte();
    if (!w) return null;
    const geld = darfInnen(c.rechte, W3_ANSICHTEN.ergebnisse), [J, P, X, lv] = await Promise.all([geld ? c.jahr().then((s) => ergebnisse(s, c.tag.slice(0, 4))).catch(() => null) : null,
      import("../../projekte/logic.js"), import("../../projekte/projektPremium.js"), c.L.lvDaten().catch(() => null)]);
    const roh = new Map((w.projekte || []).filter(Boolean).map((p) => [A.txt(p.id), p]));
    const zahlen = (id) => dSicher(() => {
      const p = roh.get(id), eigene = (w.nachtraege || []).filter((n) => n && n.projektId === p.id), ist = P.projektIst({ weeks: w.weeks || [], projekt: p, katalogKunde: (w.kataloge || {})[p.kunde] || {}, heute: c.tag });
      const v = X.premiumAn() && lv ? X.pjpZahlen({ p, ist, nachtraege: eigene, lvDaten: lv, heute: c.tag }) : null, s = v ? v.stand : P.budgetStand(p, ist, eigene), L = X.lvAuftragswert(p);
      const verbraucht = v ? v.abgerufen.wert : s.verbraucht;
      return { lv: L && L.summe != null ? L.summe : null, gesamt: s.gesamt, verbraucht: s.stufe === "ohne_preis" ? null : verbraucht, quote: s.gesamt > 0 && s.stufe !== "ohne_preis" ? verbraucht / s.gesamt : null, stufe: s.stufe,
        stundenIst: ist.gesamtStunden, stundenSoll: X.sollStundenVon(p), zeit: X.zeitAnteil(p.zeitraum || null, c.tag) };
    });
    return A.wirtschaftAuszug(A.projekteAuszug(w.projekte, () => null), A.nachtraegeAuszug(w.nachtraege, null), J, { zahlen, jahrText: c.tag.slice(0, 4) });
  },
  kostenOffen: async (c) => { const w = await c.statistik(); return w ? A.kostenOffenAuszug(w.kostenListe) : null; },
  befunde: async (c) => A.befundeAuszug(await c.L.schluessel("state:statistik_befunde", { befunde: [] })),
  async post(c) {
    const p = await c.L.post();
    if (!p) return null;
    const [H, R] = await Promise.all([import("../../dispoteam/logic.js"), import("../../../lib/roles.js")]);
    return A.postAuszug(p.roh, p.ich, c.jetzt, { ...H, nameAusEmail: R.nameAusEmail });
  },
  verwaltung: async (c) => { const v = await c.verwaltung(); return v ? { typen: v.typen, dokumente: v.dokumente } : null; },
  schulungen: async (c) => { const v = await c.verwaltung(); return v && Array.isArray(v.schulungen) ? v.schulungen : null; },
  personen: async (c) => A.personenAuszug(await c.stammdaten()),
  async abweichungen(c) {
    const N = await import("../../../lib/audit/nichtkonformitaeten.js");
    return A.abweichungenAuszug(await c.L.abweichungen(c.profil), { status: N.nkStatus, fehlt: N.nkFehlendeSchritte, alleGemeldet: N.nkAlleMassnahmenGemeldet });
  },
  einweisungen: async (c) => (Array.isArray(c.quellen.weeks) ? (await c.plan()).einweisungen() : null),
  unfaelle: async (c) => (await c.L.qm()).unfaelle({ rechte: c.rechte }),
  auditmappen: async (c) => (await c.L.qm()).auditmappen({ rechte: c.rechte }),
  async konten(c) {
    const [konten, sd] = await Promise.all([c.L.konten(), c.stammdaten()]);
    if (!konten || !sd || !Array.isArray(sd.mitarbeiter)) return null;
    return A.kontenAuszug((await import("../../stammdaten/kontenHotfix1213.js")).kontenPruefung({ konten, mitarbeiter: sd.mitarbeiter, heute: c.tag }));
  },
  async projekte(c) {
    const w = await c.projekte(), P = await import("../../projekte/logic.js");
    return w ? A.projekteAuszug(w.projekte, (p) => dSicher(() => {
      const ist = P.projektIst({ weeks: w.weeks || [], projekt: p, katalogKunde: (w.kataloge || {})[p.kunde] || {}, heute: c.tag });
      return { ...P.budgetStand(p, ist, (w.nachtraege || []).filter((n) => n && n.projektId === p.id)), stunden: ist.gesamtStunden };
    })) : null;
  },
  nachtraege: async (c) => { const w = await c.projekte(); return w ? A.nachtraegeAuszug(w.nachtraege, A.projekteAuszug(w.projekte, () => null)) : null; },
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
export async function innenW3Quellen1222(domaene, quellen, { rechte = null, profil = null, heute = null, kw = null, an = schalterAn, leser = null, jetzt = Date.now() } = {}) {
  if (!Object.prototype.hasOwnProperty.call(W3_QUELLEN, domaene) || !innenModell1222An(an) || !A.istObj(quellen)) return quellen;
  const g = kwGrenzen(A.txt(kw)), h = isoTag(heute) || null, tag = h && (!g || (h >= g.von && h <= g.bis)) ? h : (g && g.von) || h;
  const L = { ...W3_LESER, ...(leser || {}) }, merk = new Map();
  const einmal = (name, f) => () => { if (!merk.has(name)) merk.set(name, Promise.resolve().then(f)); return merk.get(name); };
  const spanne = tag ? monatVon(tag) : null;
  const c = { quellen, rechte, profil, tag: h || tag, jetzt, L, plan: einmal("plan", () => planAus(quellen)), statistik: einmal("statistik", () => (spanne ? L.statistik(spanne) : null)), jahr: einmal("jahr", () => (tag ? L.statistik(jahrVon(tag)) : null)), projekte: einmal("projekte", () => (spanne ? L.projekte(spanne) : null)),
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
  const darf = await rechteKarte(profil).catch(() => null);
  return { ...out, ...neu, ...(darf ? { darf } : {}) };
}
