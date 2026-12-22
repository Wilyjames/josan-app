// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « WOCHENPLAN / DISPOSITION » (clé planspiel:innen_wochenplan_1218, AUS par défaut).
//  Ordre COORD LOT 7. Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées). La KW = celle de « heute »
//  (le curseur KW fixe heute) : la semaine du plan dont le lundi tombe dans cette KW.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · weeks       = les semaines du Wochenplan de l'app (App.jsx, state « weeks ») : [{ tag, monday, blocks }] ;
//                   un block (= un Kasten) : { titles[7], spur, zeile, days[7]: { uhrzeit, status, ln, anr },
//                   pers: [{ perDay[7]: { maId, gemeldet } }] }.
//                   JAMAIS LUS : perDay.abgerechnet, perDay.funktion, days.z, days.stand, addr, nachweis, eigentum, mat
//                   (paie, texte libre ; le matériel est l'intérieur Material/Baustelle).
//   · sperren     = [{ maId, datum }] : un Mitarbeiter gesperrt ce jour-là (ArbZG, Pflicht…) ; le grund n'est JAMAIS lu.
//   · baustellen  = [{ id, name }] des Stammdaten (le titre du Kasten est un nom → baustellenIndex).
//   · mitarbeiter = [{ id, name }] des Stammdaten : le nom pour le bureau (_innen.js#namenRegel) ; sert aussi à relier
//                   un « gemeldet » sans maId à son id.
//   · signale     = la file des signaux : [{ code|regel|typ, objektId? }].
//  Couverture : une Schicht (un jour actif d'un Kasten) sans personne = « Lücke ». Aucune absence ni motif ne sort d'ici.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, standKw } from "./kw.js";
import { idVonNameEindeutig } from "./_schichten.js";

export const DOMAENE = "wochenplan";
export const INNEN_WOCHENPLAN_SCHALTER = "planspiel:innen_wochenplan_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["plan"]);
export const QUELLEN = Object.freeze(["weeks", "sperren", "baustellen", "mitarbeiter", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "d1_app_woche_anlegen", "d1_app_woche_kopieren", "d1_app_laufende_woche", "d1_app_wochenplan_aufbauen", "d1_app_kasten_ausstatten",
  "d1_app_kasten_duplizieren", "d1_app_plan_mit_assistent", "d1_app_schicht_stornieren", "d1_app_schicht_loeschen", "d1_app_schichttausch",
  "d1_app_plan_konflikt", "d1_app_plan_versand", "d1_einsatzsteuerung_woche_planen_und_senden", "d1_einsatzsteuerung_schicht_detail_pflegen",
  "d1_ma_woche_bestaetigen", "d1_bestaetigung_plan_umbau", "d5_ketten_ersatz_schichten",
]);
export const SIGNALE = Object.freeze({
  schicht_problem: "Problem in einer Schicht", schicht_unbestaetigt: "Schicht unbestätigt", ma_nicht_planbar: "Mitarbeiter nicht planbar",
  pflicht_vor_einsatz: "Pflicht vor dem Einsatz", anforderung_ueberfaellig_bestaetigung: "Bestätigung überfällig",
  anforderung_ueberfaellig_verfuegbarkeit: "Verfügbarkeit überfällig",
});
export const SCHIRME = [
  [/^src\/modules\/(einsatzsteuerung|wochenplan|bestaetigung)\//, { view: "plan" }],
  [/^src\/modules\/(ma|maB3|maHeute|ma-design|maDesign2)\//, { ma: "plan" }],
  [/./, null],
];
/** « 1 Lücke » / « 2 Lücken » (LOT 11b). */
export const lueckenText = (n) => `${n} ${n === 1 ? "Lücke" : "Lücken"}`;
const SPUR = Object.freeze({ F: "Früh", T: "Tag", S: "Spät", N: "Nacht" });
const storniert = (d) => /storn|abgesagt|entf/i.test(txt(d && d.status));
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");

export function lesenInnenWochenplan(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;   // la règle des noms est namenRegel
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const W = Array.isArray(q.weeks) && !istFehler(q.weeks) ? q.weeks.filter(istObj) : null;
  if (!W) nichtGelesen.push(nichtGelesenEintrag("weeks"));
  const SP = Array.isArray(q.sperren) ? q.sperren.filter(istObj) : null;
  if (!SP) nichtGelesen.push(nichtGelesenEintrag("sperren"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M2 : un Mitarbeiter ne voit ni les Sperren ni les comptes des autres
  const idVonName = idVonNameEindeutig(q.mitarbeiter);   // F43 B4 : un homonyme n'a pas d'id (jamais deviné)

  const woche = W && g ? W.find((w) => inKw(isoTag(w.monday), g)) || null : null;
  const objekte = [], links = [];
  const ab = { luecken: [], storniert: [], besetzt: [] };
  const gesperrt = new Set(liste(SP).filter((s) => g && inKw(isoTag(s.datum), g) && txt(s.maId)).map((s) => `${txt(s.maId)}|${isoTag(s.datum)}`));
  let schichten = 0, luecken = 0, besetzteSchichten = 0;

  liste(woche && woche.blocks).forEach((b, bi) => {
    if (!istObj(b)) return;
    const titel = liste(b.titles).map(txt).find(Boolean) || "";
    const tage = [0, 1, 2, 3, 4, 5, 6].filter((d) => txt(liste(b.titles)[d]));
    if (!tage.length) return;
    const kid = `kasten:${bi}`;
    const spur = SPUR[txt(b.spur).toUpperCase()] || null;
    let kLuecken = 0;
    for (const d of tage) {
      const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
      const sid = `schicht:${bi}-${d}`, datum = g.tage[d];
      const leute = [];
      for (const r of liste(b.pers)) {
        const p = istObj(r) && istObj(liste(r.perDay)[d]) ? r.perDay[d] : null;
        if (!p || !(txt(p.maId) || txt(p.gemeldet))) continue;
        leute.push({ maId: txt(p.maId) || idVonName.get(norm(p.gemeldet)) || null, name: txt(p.gemeldet) });
      }
      const st = storniert(day);
      const luecke = !st && leute.length === 0;
      const ges = leute.filter((l) => l.maId && gesperrt.has(`${l.maId}|${datum}`)).length;
      if (!st) { schichten++; if (luecke) { luecken++; kLuecken++; } else besetzteSchichten++; }
      objekte.push({ id: sid, art: "schicht", titel: `${titel}${spur ? ` · ${spur}` : ""}`,
        zustand: st ? "storniert" : luecke ? "luecke" : "besetzt", zustandText: st ? "storniert" : luecke ? "Lücke: niemand eingeteilt" : "besetzt",
        stand: NICHT_GELESEN, werte: { tag: datum, uhrzeit: leer(txt(day.uhrzeit), day, "uhrzeit"), personen: team ? leute.length : NICHT_GELESEN, gesperrt: SP && team ? ges : NICHT_GELESEN }, innen: "baustelle" });
      links.push({ von: sid, nach: kid, art: "im_kasten" });
      for (const l of leute) if (l.maId && sicht(l.maId)) {
        links.push({ von: sid, nach: `mitarbeiter:${l.maId}`, art: gesperrt.has(`${l.maId}|${datum}`) ? "eingeteilt_gesperrt" : "eingeteilt" });
        N.add(l.maId, l.name);
      }
      (st ? ab.storniert : luecke ? ab.luecken : ab.besetzt).push(sid);
    }
    objekte.push({ id: kid, art: "kasten", titel: titel || "Kasten", zustand: kLuecken ? "luecken" : "ok", zustandText: kLuecken ? lueckenText(kLuecken) : "besetzt",
      stand: NICHT_GELESEN, werte: { tage: tage.length, spur: spur || "—", luecken: kLuecken }, innen: "baustelle" });
    const bid = titel && bauId ? bauId(titel) : null;
    if (bid) links.push({ von: kid, nach: `baustelle:${bid}`, art: "baustelle" });
  });
  for (const s of liste(SP)) {
    if (!g || !inKw(isoTag(s.datum), g) || !txt(s.maId) || !sicht(s.maId)) continue;
    const id = `sperre:${txt(s.maId)}-${isoTag(s.datum)}`;
    objekte.push({ id, art: "sperre", titel: `Gesperrt am ${isoTag(s.datum).slice(8, 10)}.${isoTag(s.datum).slice(5, 7)}.`, zustand: "gesperrt", zustandText: "gesperrt", stand: NICHT_GELESEN, werte: { tag: isoTag(s.datum) }, innen: null });
    links.push({ von: id, nach: `mitarbeiter:${txt(s.maId)}`, art: "gesperrt" });
    N.add(txt(s.maId), "");
  }
  if (woche) objekte.push({ id: `woche:${g.kw}`, art: "woche", titel: `KW ${Number(g.kw.slice(-2))}`, zustand: luecken ? "luecken" : "ok",
    zustandText: luecken ? lueckenText(luecken) : "alle Schichten besetzt", stand: NICHT_GELESEN,
    werte: { schichten, besetzt: besetzteSchichten, luecken }, innen: null });
  if (W && g && !woche) nichtGelesen.push({ id: "woche", text: `KW ${Number(g.kw.slice(-2))}: keine Woche im Plan angelegt.` });

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (woche) {
    imAblauf.set("d1_app_wochenplan_aufbauen", ab.luecken);
    imAblauf.set("d1_app_schicht_stornieren", ab.storniert);
    imAblauf.set("d5_ketten_ersatz_schichten", ab.luecken);
  }
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const aus = {
    domaene: DOMAENE, titel: "Wochenplan",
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
