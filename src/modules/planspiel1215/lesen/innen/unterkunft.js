// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « UNTERKUNFT » (clé planspiel:innen_unterkunft_1218, AUS par défaut).
//  Ordre COORD LOT 5 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  La KW se déduit de « heute » (le curseur KW fixe heute) : seules les Belegungen qui recoupent cette KW sortent.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · unterkuenfte = unterkunftRepository.liste()  (src/modules/unterkunft/repository.js, state:unterkunft) :
//                    [{ id, name, baustelle, plaetze, status, belegungen: [{ id, maId, name, von, bis }] }].
//                    JAMAIS LUS : adresse, kontakt, eigentuemer, telefon, email, kostenMonat, zahlungen, notiz, dateien
//                    (aucune ville ni adresse pour un Mitarbeiter ; aucun montant).
//   · baustellen   = [{ id, name }] des Stammdaten (le champ baustelle d'une Unterkunft est un nom → baustellenIndex).
//   · mitarbeiter  = [{ id, name }] des Stammdaten : le nom pour le bureau (_innen.js#namenRegel).
//   · signale      = la file des signaux : [{ code|regel|typ, objektId? }].
//  Une Belegung : période (von, bis) + « belegt » ; jamais un lieu.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, ueberlapptKw, standKw } from "./kw.js";

export const DOMAENE = "unterkunft";
export const INNEN_UNTERKUNFT_SCHALTER = "planspiel:innen_unterkunft_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["unterkunft"]);
export const QUELLEN = Object.freeze(["unterkuenfte", "baustellen", "mitarbeiter", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "d1_befehle_unterkunft", "unterkunft_ablauf_haus", "unterkunft_ablauf_vertrag_zahlung", "unterkunft_ablauf_kaution_schluessel",
  "unterkunft_ablauf_zuordnung", "unterkunft_ablauf_belegung", "unterkunft_ablauf_wochenplan_bedarf", "unterkunft_ablauf_entscheidung",
  "unterkunft_ablauf_problem_buero", "unterkunft_ablauf_einstellungen",
]);
export const SIGNALE = Object.freeze({ unterkunft_fehlt: "Unterkunft fehlt" });
export const SCHIRME = [
  [/^src\/modules\/unterkunft\//, { view: "unterkunft" }],
  [/^src\/modules\/wochenplan\//, { view: "plan" }],
  [/./, null],
];

/** L'état d'une Belegung pour la KW : läuft (recoupe la KW et n'est pas finie avant), kommt, endet. */
function belegungZustand(b, g) {
  const von = isoTag(b.von), bis = isoTag(b.bis);
  if (von && von > g.bis) return "kommt";
  if (bis && bis < g.von) return "vorbei";
  if (bis && bis <= g.bis) return "endet";
  return "laeuft";
}
const ZUSTAND_TEXT = Object.freeze({ laeuft: "belegt", endet: "belegt, Auszug in dieser Woche", kommt: "kommt", vorbei: "vorbei" });

export function lesenInnenUnterkunft(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;   // la règle des noms est namenRegel
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const U = Array.isArray(q.unterkuenfte) && !istFehler(q.unterkuenfte) ? q.unterkuenfte.filter(istObj) : null;
  if (!U) nichtGelesen.push(nichtGelesenEintrag("unterkuenfte"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M3 : un Mitarbeiter ne voit que SES Belegungen

  const objekte = [], links = [];
  const belegungIds = U && g ? [] : null;
  for (const u of liste(U)) {
    if (!txt(u.id)) continue;
    const hid = `haus:${txt(u.id)}`;
    const imKw = g ? liste(u.belegungen).filter((b) => istObj(b) && ueberlapptKw(isoTag(b.von), isoTag(b.bis) || null, g)) : [];
    const plaetze = typeof u.plaetze === "number" && Number.isFinite(u.plaetze) && u.plaetze > 0 ? u.plaetze : NICHT_GELESEN;
    objekte.push({ id: hid, art: "haus", titel: txt(u.name) || "Unterkunft", zustand: txt(u.status) || NICHT_GELESEN, zustandText: txt(u.status) || leer("", u, "status"),
      stand: NICHT_GELESEN, werte: { plaetze: leer(plaetze, u, "plaetze"), belegtInKw: g && team ? imKw.length : NICHT_GELESEN }, innen: null });
    const bs = txt(u.baustelle);
    if (bs) { const id = bauId ? bauId(bs) : null; if (id) links.push({ von: hid, nach: `baustelle:${id}`, art: "fuer_baustelle" }); }
    for (const b of imKw) {
      if (!txt(b.id) || !sicht(b.maId)) continue;
      const bid = `belegung:${txt(b.id)}`, z = belegungZustand(b, g);
      objekte.push({ id: bid, art: "belegung", titel: "Belegung", zustand: z, zustandText: ZUSTAND_TEXT[z],
        stand: NICHT_GELESEN, werte: { von: leer(isoTag(b.von), b, "von"), bis: isoTag(b.bis) || "offen", belegt: true }, innen: null });
      links.push({ von: bid, nach: hid, art: "in_haus" });
      if (txt(b.maId)) { links.push({ von: bid, nach: `mitarbeiter:${txt(b.maId)}`, art: "fuer" }); N.add(txt(b.maId), txt(b.name)); }
      if (z === "laeuft" || z === "endet") belegungIds.push(bid);
    }
  }

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));   // sans objet lisible ici : « nicht gelesen »
  imAblauf.set("unterkunft_ablauf_belegung", belegungIds);
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const aus = {
    domaene: DOMAENE, titel: "Unterkunft",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}
