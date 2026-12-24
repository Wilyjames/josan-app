// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — LES LECTURES QUI MANQUAIENT aux intérieurs Baustelle, Baustellen, Wochenplan, Berichte, Mitarbeiter,
//  Sakra et Projekte (modèles : lesen/innen/modell1222/domaenen). Clé commune planspiel:innen_modell_1222, AUS : le MÊME objet, rien n'est lu.
//  Seulement des lectures que l'app fait déjà (sGetStand, la liste des documents, la liste des comptes) ; AUCUNE écriture, aucune minuterie :
//   · bestaetigungen  state:conf + state:conf2 → le statut de bestaetigung/logic.js#wochenStatus (la règle de l'écran, mot pour mot) ;
//   · durchfuehrung   state:durchfuehrung → l'état seul ; le motif (« krank »…) n'est JAMAIS repris ;
//   · lnStaende       state:ln → état, période, date ; la raison d'un refus seulement avec l'écran LN ; ni nom de déposant ; le fichier et le contrôleur seulement avec l'écran LN (C2-ANSCHLUSS-MITTEL) ;
//   · lnDigital       la liste des documents → les Leistungsnachweise nés du plan (lib/dokument/abgeleitet.js), signés ou à signer ;
//   · sperren         state:antraege par host/innenSperrenLesen1220.js (personne et jour, jamais le motif) ;
//   · kontoMa         Berichte : compte → fiche (kontoZuMa), pour écrire un nom au lieu de « Konto n » ; vues « berichte » ET « stamm » ;
//   · personal        les heures du contrat, le reste de congé, la PSA confirmée (./innenPersonal1223.js), avec les droits de l'app ;
//   · darf            { domaine: bool } : les droits d'écrire du profil (roles.js#darfSchreiben, la surcharge des Stammdaten comprise).
//  Une lecture tombée, refusée ou illisible → la source n'est pas posée → le modèle dit « nicht gelesen ».
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { INNEN_MODELL_SCHALTER, innenModellAn } from "../../../lib/planspielInnenModell1222.js";
import { namensSchluessel } from "../../../lib/format.js";
import { isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { sperrenNurLesen, SPERREN_KEY } from "./innenSperrenLesen1220.js";
import { kontoZuMa } from "./innenQuellen1220.js";

export { INNEN_MODELL_SCHALTER, innenModellAn };

const SCHICHT = ["bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "sperren", "nachweise"];   // nachweise (23.12.) : ./nachweisGilt1223.js, la porte de planification de l'app
/** Ce que chaque domaine reçoit en plus. */
export const W1_QUELLEN = Object.freeze({ baustelle: [...SCHICHT, "fotos", "rechnungsdateien", "unterschriftsdokumente"], baustellen: SCHICHT, wochenplan: SCHICHT, mitarbeiter: [...SCHICHT, "personal", "rueckmeldungen", "wege"], sakra: SCHICHT, projekte: [...SCHICHT, "projektStunden"], berichte: ["bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "kontoMa", "lnAnfragen"] });
/** Les droits d'écrire que les gestes des domaines demandent. */
export const BEREICHE = Object.freeze(["plan", "bestaetigung", "durchfuehrung", "ln", "ln_anforderung", "material", "unterkunft", "fahrgemeinschaft", "antraege", "kraftstoff", "sakra", "projekte", "nachtrag", "nachtrag_entscheiden", "dateien"]);

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const t = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const montagVon = (w) => { const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null; return g ? g.von : null; };

/** PUR : les statuts de lib/schichtKern.js (Map « tag_bi_d_pi » → { st }) → [{ montag, bi, d, pi, st }]. */
export function bestaetigungenFlach(weeks, conf, conf2, status) {
  if (!Array.isArray(weeks) || typeof status !== "function") return null;
  const aus = [];
  for (const w of weeks) {
    const montag = montagVon(w); if (!montag) continue;
    for (const [id, s] of status(w, istObj(conf) ? conf : {}, istObj(conf2) ? conf2 : {})) {
      const m = /_(\d+)_(\d+)_(\d+)$/.exec(String(id));
      if (m && istObj(s) && t(s.st)) aus.push({ montag, bi: +m[1], d: +m[2], pi: +m[3], st: t(s.st) });
    }
  }
  return aus;
}

/** PUR : state:durchfuehrung ({ « tag_nom »: { schichten: { « b0:t1:p2 »: { st } } } }) → [{ montag, bi, d, pi, st }]. La clé porte le nom de la
 *  cellule (durchfuehrung/logic.js#dwKey) : on la fabrique comme elle, personne ne sort. */
export function durchfuehrungFlach(weeks, roh) {
  if (!Array.isArray(weeks) || !istObj(roh)) return null;
  const aus = [];
  for (const w of weeks) {
    const montag = montagVon(w); if (!montag) continue;
    liste(w.blocks).forEach((b, bi) => liste(b && b.pers).forEach((r, pi) => liste(r && r.perDay).forEach((p, d) => {
      const name = t(p && p.abgerechnet) || t(p && p.gemeldet); if (!name) return;
      const e = roh[`${w.tag}_${namensSchluessel(name)}`], x = istObj(e) && istObj(e.schichten) ? e.schichten[`b${bi}:t${d}:p${pi}`] : null;
      if (istObj(x) && /^(durchgefuehrt|nicht_durchgefuehrt)$/.test(t(x.st))) aus.push({ montag, bi, d, pi, st: t(x.st) });
    })));
  }
  return aus;
}

/** PUR : state:ln ({ « tag|bi|d »: rec }) → [{ montag, bi, d, st, von, bis, am, motiv? }] ; la clé « …|box » (Zeitraum de la Disposition) n'est pas un jour.
 *  Un « digital » sans document ne compte pas (`zaehltNicht` = la règle de l'écran LN, injectée). */
export function lnStaendeFlach(weeks, roh, { mitMotiv = false, mitDatei = false, zaehltNicht = () => false } = {}) {
  if (!Array.isArray(weeks) || !istObj(roh)) return null;
  const montage = new Map(weeks.map((w) => [t(w && w.tag), montagVon(w)]).filter(([k, m]) => k && m)), aus = [];
  for (const [key, rec] of Object.entries(roh)) {
    const m = /^(.*)\|(\d+)\|([0-6])$/.exec(key), montag = m ? montage.get(m[1]) : null;
    if (!montag || !istObj(rec) || !t(rec.st) || zaehltNicht(rec)) continue;
    const z = istObj(rec.zeitraum) ? rec.zeitraum : {}, abgelehnt = t(rec.st) === "abgelehnt", motiv = mitMotiv && abgelehnt ? t(rec.motiv) : "";
    aus.push({ montag, bi: +m[2], d: +m[3], st: t(rec.st), von: isoTag(z.von) || null, bis: isoTag(z.bis) || null, am: isoTag(rec.pruefTs || rec.ts) || null, ...(motiv ? { motiv } : {}), ...(mitDatei ? { datei: t(rec.fname) || t((liste(rec.dateien)[0] || {}).fname) || null, dateien: liste(rec.dateien).length || (t(rec.fileId) ? 1 : 0), eingereichtAm: isoTag(rec.ts) || null, pruefer: t(rec.pruefer) || null, prueftAm: isoTag(rec.pruefTs) || null } : {}), ...(abgelehnt && !mitMotiv ? { motivZu: true } : {}) });   // motivZu : la raison n'est pas pour ce profil, ce n'est pas « ohne Begründung »
  }
  return aus;
}

/** PUR : les documents (têtes) → [{ montag, bi, d, st }] par le `sid` du jour ; `index`, `zustand` = lib/dokument/abgeleitet.js. */
export function lnDigitalFlach(weeks, dokumente, { index, zustand }) {
  if (!Array.isArray(weeks) || !Array.isArray(dokumente)) return null;
  const I = index(dokumente), aus = [];
  for (const w of weeks) {
    const montag = montagVon(w); if (!montag) continue;
    liste(w.blocks).forEach((b, bi) => liste(b && b.days).forEach((day, d) => { const x = t(day && day.sid) ? zustand(I, day.sid) : null; if (x) aus.push({ montag, bi, d, st: x.lnStatus }); }));
  }
  return aus;
}

const kv = (key, leer) => import("../../../lib/storage.js").then((m) => m.sGetStand(key, leer)).then((r) => (istObj(r) && !r.gefallen ? r.wert : null));

/** Les pièces déposées d'une Baustelle : la lecture du Datencenter (innenW3Belege1222.js), une seule fois pour les trois sortes. Sans l'écran Datencenter,
 *  ou une sorte que ce profil n'y voit pas : null → « nicht gelesen ». Le titre d'une photo est un nom de fichier : jamais repris. */
const STUECK = { fotos: "foto", rechnungsdateien: "rechnung", unterschriftsdokumente: "ausgangsdokument" }, einmal = new WeakMap();
const stuecke = (name) => async (b, rechte, profil, laden = null) => {
  if (!rechte.includes("datencenter")) return null;
  if (!einmal.has(b)) einmal.set(b, (async () => (laden || (await import("./innenW3Belege1222.js")).belegeLaden)(Object.values(STUECK), { profil, weeks: b.weeks }))());
  const r = await einmal.get(b);
  return !r || r.fehlt.includes(STUECK[name]) ? null : r.zeilen.filter((z) => z.kategorie === STUECK[name] && z.montag).map((z) => ({ id: z.id, montag: z.montag, bi: z.bi, titel: name === "fotos" ? null : z.titel, am: z.am, datei: z.datei || z.freigegeben, ...(z.dateiname ? { dateiname: z.dateiname } : {}), stand: z.stand, urteil: z.urteil, wartet: z.wartet || null }));
};

/** Les lectures, par source : (basis, rechte) → la valeur ou null. Injectables (les bancs ne touchent jamais la base). */
export const W1_LESEN = Object.freeze({
  bestaetigungen: async (b) => {
    const [K, conf, conf2] = await Promise.all([import("../../bestaetigung/logic.js"), kv("state:conf", {}), kv("state:conf2", {})]);
    return conf == null || conf2 == null ? null : bestaetigungenFlach(b.weeks, conf, conf2, K.wochenStatus);   // 23.12. : la fonction de l'écran Bestätigungen ; sans elle, un vieux refus se disait « nicht gelesen » alors que l'écran dit « abgelehnt »
  },
  durchfuehrung: async (b) => durchfuehrungFlach(b.weeks, await kv("state:durchfuehrung", {})),
  lnStaende: async (b, rechte) => {
    const [D, roh] = await Promise.all([import("../../ln/digitalOhneDokument.js").catch(() => null), kv("state:ln", {})]);
    return lnStaendeFlach(b.weeks, roh, { mitMotiv: rechte.includes("ln"), mitDatei: rechte.includes("ln"), zaehltNicht: D && typeof D.lnRecZaehltNicht === "function" ? D.lnRecZaehltNicht : () => false });
  },
  lnDigital: async (b) => {
    const [L, A, Q] = await Promise.all([import("../../../lib/dokument/listenLeser.js"), import("../../../lib/dokument/abgeleitet.js"), import("../../../data/queryClient.js")]);
    const dok = await Q.queryClient.fetchQuery({ ...L.dokumenteListeAbfrage(), staleTime: 60000 });   // le même cache que l'écran LN
    return lnDigitalFlach(b.weeks, dok, { index: A.abgeleiteteLnIndex, zustand: A.abgeleiteterLn });
  },
  /** Heures Ist / Soll de l'écran Projekte, sans montant ; seulement avec le droit « projekte ». Une lecture tombée → [] : chaque projet dit « nicht gelesen ». */
  projektStunden: async (b, rechte, _profil, projekte = null) => {   // `projekte` : la même lecture, déjà faite dans ce passage (leseMerk1223.js)
    if (!rechte.includes("projekte")) return null;
    const [{ W3_LESER }, V, D] = await Promise.all([import("./innenW3Lesen1222.js"), import("./projektVertrag1223.js"), import("../../../lib/dates.js")]);
    return V.projektStundenFlach(await (projekte || W3_LESER.projekte)(null), D.berlinTag(new Date())) || [];
  },
  fotos: stuecke("fotos"), rechnungsdateien: stuecke("rechnungsdateien"), unterschriftsdokumente: stuecke("unterschriftsdokumente"),
  sperren: async (b) => sperrenNurLesen(() => import("../../../lib/storage.js").then((m) => m.sGetStand(SPERREN_KEY, null)), { weeks: b.weeks, mitarbeiter: b.mitarbeiter }),
  nachweise: async (b) => (await import("./nachweisGilt1223.js")).nachweisLesen({ weeks: b.weeks, mitarbeiter: b.mitarbeiter }),
  personal: async (b, rechte, profil) => (await import("./innenPersonal1223.js")).personalLesen(b, rechte, profil),   // C2-ANSCHLUSS-MITTEL 23.12. : Vertragsstunden, Urlaub, PSA, chacun avec son droit
  rueckmeldungen: async (b, rechte) => (await import("./innenRueck1223.js")).rueckLesen(b, rechte),   // les retours WhatsApp et téléphone de chaque personne ; jamais leur motif
  wege: async (b, rechte) => (await import("./innenWege1223.js")).wegeLesen(b, rechte),   // les kilomètres déjà connus de l'app ; jamais une adresse
  lnAnfragen: async (b, rechte) => (await import("./innenRueck1223.js")).lnAnfragenLesen(b.weeks, rechte),
  kontoMa: async (b, rechte) => {
    if (!rechte.includes("berichte") || !rechte.includes("stamm") || !Array.isArray(b.mitarbeiter)) return null;
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await (await import("../../../lib/kontenListe1223.js")).kontenListeRufen(supabase);
    const m = error || !istObj(data) ? null : kontoZuMa(data.profiles, b.mitarbeiter);
    return m ? [...m].map(([konto, ma]) => ({ konto, ma })) : null;
  },
});
const darfLesen = (profil) => import("../../../lib/roles.js").then((R) => Object.fromEntries(BEREICHE.map((b) => [b, R.darfSchreiben(b, profil, R.schreibRechteAktuell())])));

/**
 * `basis` (les sources déjà lues par l'hôte) + les sources du domaine. AUS, autre domaine, ou sans l'écran « plan » ni « ln » → `basis` tel quel.
 * Une source que l'hôte a déjà posée garde la main.
 */
export async function innenW1Quellen(domaene, basis, { rechte = null, profil = null, an = schalterAn, lesen = W1_LESEN, darf = darfLesen, jetzt = () => new Date().toISOString() } = {}) {
  if (!innenModellAn(an) || !Object.prototype.hasOwnProperty.call(W1_QUELLEN, domaene) || !istObj(basis)) return basis;
  const R = Array.isArray(rechte) ? rechte : [];
  if (!["plan", "ln", "berichte", "projekte"].some((v) => R.includes(v))) return basis;
  const namen = W1_QUELLEN[domaene].filter((n) => typeof lesen[n] === "function" && !Array.isArray(basis[n]) && (n === "kontoMa" || Array.isArray(basis.weeks)));
  const sicher = (f) => Promise.resolve().then(f).then((v) => (Array.isArray(v) ? v : null), () => null);
  const [d, ...werte] = await Promise.all([Promise.resolve().then(() => darf(profil)).then((v) => (istObj(v) ? v : null), () => null), ...namen.map((n) => sicher(() => lesen[n](basis, R, profil)))]);
  const out = { ...basis, quellenAm: { ...(istObj(basis.quellenAm) ? basis.quellenAm : {}) } };
  if (d) out.darf = { ...d, ...(istObj(basis.darf) ? basis.darf : {}) };
  namen.forEach((n, i) => { if (werte[i]) { out[n] = werte[i]; out.quellenAm[n] = jetzt(); } else if (n === "nachweise") out.nachweise = null; });   // demandée et pas lue : le modèle le dit
  return out;
}
