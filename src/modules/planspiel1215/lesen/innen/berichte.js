// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « TAGESBERICHTE / LN » (clé planspiel:innen_berichte_1218, AUS par défaut).
//  Ordre COORD LOT 7. Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées). La KW = celle de « heute ».
//
//  DEUX PARTIES, chacune selon l'écran que le profil ouvre (`rechte`) :
//   · Tagesberichte (écran « berichte ») : le Erfassungsstand du bureau pour la KW —
//       tbStand = tagesberichtRepository.standLesen({ von: lundi, bis: dimanche }) (src/modules/tagesbericht/repository.js,
//       RPC tagesbericht_stand) : { personen: [{ profil_id, soll, erfasst, offen: [dates], letzter_tag }] }.
//       JAMAIS LUS : email, le contenu des jours, les rappels (letzte_erinnerung). Une personne = son id de compte, pas
//       un nom ; aucun tri par retard (ordre des ids), aucune note.
//   · Leistungsnachweise (écran « ln ») : l'état LN de chaque Schicht de la KW, lu dans le Wochenplan —
//       weeks (App.jsx) : block.days[d].ln ∈ LN_STATUS (src/modules/ln/logic.js:222).
//   · baustellen = [{ id, name }] (titre du Kasten → baustelleId) ; signale = la file des signaux.
//  Absente → « nicht gelesen » ; sans l'écran → la partie dit « kein Recht », jamais une valeur.
// ============================================================
import {
  NICHT_GELESEN, txt, liste, istObj, istFehler, darfInnen, verweigert, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw } from "./kw.js";
import { BUERO } from "../signale.js";   // les 15 profils du bureau (public.zwilling_buero_profile())

export const DOMAENE = "berichte";
export const INNEN_BERICHTE_SCHALTER = "planspiel:innen_berichte_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["berichte", "ln"]);
export const QUELLEN = Object.freeze(["tbStand", "weeks", "baustellen", "signale"]);
export const KEIN_RECHT = "kein Recht";
export const ABLAUF_IDS = Object.freeze([
  "d2_tagesbericht_tagesbericht_schreiben", "d2_tagesbericht_erinnerung_nachziehen", "d2_tagesbericht_dialog_gf",
  "d2_ln_einreichung", "d2_ln_pruefung", "d2_ln_mahnen", "d2_ln_unterschrift", "d2_ln_klaerung", "d2_ln_postfach_woche", "d1_app_ln_eskalation",
]);
const TB_ABLAEUFE = ["d2_tagesbericht_tagesbericht_schreiben", "d2_tagesbericht_erinnerung_nachziehen", "d2_tagesbericht_dialog_gf"];
export const SIGNALE = Object.freeze({
  ln_fehlt: "LN fehlt", ln_abgelehnt: "LN abgelehnt", ln_unterschrift_fehlt: "Unterschrift fehlt", ln_ruecklauf_zu_pruefen: "Rücklauf prüfen",
  ln_korrektur_angefordert: "Korrektur angefordert", anforderung_ueberfaellig_ln: "LN-Anforderung überfällig", bericht_kritisch: "Bericht kritisch",
});
export const SCHIRME = [
  [/^src\/modules\/tagesbericht\//, { view: "berichte" }],
  [/^src\/modules\/ln\//, { view: "ln" }],
  [/^src\/modules\/(ma|maB3|ma-einreichen)\//, { ma: "stunden" }],
  [/./, null],
];
const LN_TEXT = Object.freeze({ angefordert: "angefordert", eingereicht: "eingereicht", abgelehnt: "abgelehnt", akzeptiert: "akzeptiert",
  abgeleitet: "abgeleitet", unterschrieben: "unterschrieben", entwurf: "Entwurf", rueckgabe_erhalten: "Rückgabe erhalten",
  in_korrektur: "in Korrektur", archiviert: "archiviert" });
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : NICHT_GELESEN);

export function lesenInnenBerichte(quellen = {}, { profil = null, heute = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;   // aucun nom de personne ici
  // F52 B1 : hors bureau (compte Mitarbeiter), rien d'autrui — son Tagesbericht (profil_id = selbst) et les LN de SES Schichten
  const buero = BUERO.includes(txt(profil)), ich = txt(selbst);
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const tbRecht = rechte.includes("berichte"), lnRecht = rechte.includes("ln");
  const q = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  const g = tag ? kwGrenzen(kwVon(tag)) : null;
  const nichtGelesen = [];
  const TB = tbRecht && istObj(q.tbStand) && !istFehler(q.tbStand) && Array.isArray(q.tbStand.personen) ? q.tbStand : null;
  if (tbRecht && !TB) nichtGelesen.push(nichtGelesenEintrag("tbStand"));
  const W = lnRecht && Array.isArray(q.weeks) ? q.weeks.filter(istObj) : null;
  if (lnRecht && !W) nichtGelesen.push(nichtGelesenEintrag("weeks"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));

  const objekte = [], links = [];
  const ab = { tbOffen: [], lnAngefordert: [], lnEingereicht: [], lnAbgelehnt: [] };
  // Tagesberichte : le Stand de la KW, par compte (id seul)
  for (const p of liste(TB && TB.personen)) {
    if (!istObj(p) || !txt(p.profil_id) || !g) continue;
    if (!buero && (!ich || txt(p.profil_id) !== ich)) continue;
    const offenKw = liste(p.offen).map(isoTag).filter((d) => inKw(d, g)).length;
    const id = `tagesbericht:${txt(p.profil_id)}`;
    objekte.push({ id, art: "tagesbericht", titel: "Tagesbericht", zustand: offenKw ? "offen" : "vollstaendig",
      zustandText: offenKw ? `${offenKw} Tag(e) offen` : "vollständig", stand: isoTag(p.letzter_tag) || NICHT_GELESEN,
      werte: { soll: zahl(p.soll), erfasst: zahl(p.erfasst), offenInKw: offenKw }, innen: null });
    links.push({ von: id, nach: `konto:${txt(p.profil_id)}`, art: "von" });
    if (offenKw) ab.tbOffen.push(id);
  }
  // LN : l'état de chaque Schicht de la KW
  const woche = W && g ? W.find((w) => inKw(isoTag(w.monday), g)) || null : null;
  liste(woche && woche.blocks).forEach((b, bi) => {
    if (!istObj(b)) return;
    const titel = liste(b.titles).map(txt).find(Boolean) || "";
    for (let d = 0; d < 7; d++) {
      if (!txt(liste(b.titles)[d])) continue;
      if (!buero && !(ich && liste(b.pers).some((r) => istObj(r) && istObj(liste(r.perDay)[d]) && txt(r.perDay[d].maId) === ich))) continue;
      const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
      const st = txt(day.ln);
      const id = `ln:${bi}-${d}`;
      objekte.push({ id, art: "ln", titel: `LN ${titel}`.trim(), zustand: st || "offen", zustandText: LN_TEXT[st] || (st ? st : "noch kein LN"),
        stand: NICHT_GELESEN, werte: { tag: g.tage[d] }, innen: "baustelle" });
      links.push({ von: id, nach: `kasten:${bi}`, art: "schicht" });
      const bid = titel && bauId ? bauId(titel) : null;
      if (bid) links.push({ von: id, nach: `baustelle:${bid}`, art: "baustelle" });
      if (!st || st === "angefordert") ab.lnAngefordert.push(id);
      if (st === "eingereicht") ab.lnEingereicht.push(id);
      if (st === "abgelehnt") ab.lnAbgelehnt.push(id);
    }
  });
  if (W && g && !woche) nichtGelesen.push({ id: "woche", text: `KW ${Number(g.kw.slice(-2))}: keine Woche im Plan angelegt.` });

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (TB && g) { imAblauf.set("d2_tagesbericht_tagesbericht_schreiben", ab.tbOffen); imAblauf.set("d2_tagesbericht_erinnerung_nachziehen", ab.tbOffen); }
  if (woche) {
    imAblauf.set("d2_ln_einreichung", ab.lnAngefordert); imAblauf.set("d2_ln_mahnen", ab.lnAngefordert);
    imAblauf.set("d2_ln_pruefung", ab.lnEingereicht); imAblauf.set("d1_app_ln_eskalation", ab.lnAbgelehnt);
  }
  const ids = ABLAUF_IDS.filter((id) => (TB_ABLAEUFE.includes(id) ? tbRecht : lnRecht));
  const kat = katalogAblaeufe(ids, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  return {
    domaene: DOMAENE, titel: "Tagesberichte und LN",
    stand: { ...standBauen(q, QUELLEN, tag), teile: { tagesberichte: tbRecht ? "Recht" : KEIN_RECHT, ln: lnRecht ? "Recht" : KEIN_RECHT } },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, Object.fromEntries(Object.entries(SIGNALE).filter(([k]) => (k === "bericht_kritisch" ? tbRecht : lnRecht))), (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
}
