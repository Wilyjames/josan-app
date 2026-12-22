// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « PROJEKTE / AUFTRÄGE » (clé planspiel:innen_projekte_1218, AUS par défaut).
//  Ordre COORD LOT 7. Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées). La KW = celle de « heute ».
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · projekte   = projekteRepository.liste() (src/modules/projekte/repository.js, state:projekte) :
//                  [{ id, titel, kunde, pnr, anrs: [], zeitraum: { von, bis }, archiviert }].
//                  JAMAIS LUS : budget, preise, sollStunden, sollPersonal, sollMaterial, anforderungen (montants, Soll).
//   · nachtraege = projekteRepository.nachtraege() (state:nachtraege) : [{ id, projektId, nr, typ, status, updatedAt, createdAt }]
//                  — status ∈ NACHTRAG_STATUS (projekte/logic.js:38). JAMAIS LUS : betreff, menge, einheit, betrag, rechnung.
//   · weeks      = le Wochenplan (App.jsx) : les Schichten de la KW dont days[d].anr est une A-Nummer du projet.
//   · baustellen = [{ id, name }] (titre du Kasten → baustelleId) ; signale = la file des signaux.
//  Un projet est dans la KW si son zeitraum la recoupe, ou s'il a une Schicht dans la KW.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, ueberlapptKw, standKw } from "./kw.js";

export const DOMAENE = "projekte";
export const INNEN_PROJEKTE_SCHALTER = "planspiel:innen_projekte_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["projekte"]);
export const QUELLEN = Object.freeze(["projekte", "nachtraege", "weeks", "baustellen", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "projekte_ablauf_projekt_aufsetzen", "projekte_ablauf_machbarkeit_annehmen", "projekte_ablauf_lv_lose_fuehren", "projekte_ablauf_nachtrag_beantragen",
  "projekte_ablauf_nachtrag_entscheiden", "projekte_ablauf_nachtrag_abrechnen", "projekte_ablauf_mehrleistung_terrain", "projekte_ablauf_kontrolle_vorbereiten",
  "projekte_ablauf_kontrolle_erfassen", "projekte_ablauf_projekt_doku", "projekte_ablauf_projekt_abschluss", "projekte_ablauf_lv_verbrauch_alarm",
  "projekte_ablauf_checkliste", "d1_befehle_nachtrag_einreichen", "d5_ketten_neuer_auftrag",
]);
export const SIGNALE = Object.freeze({ lv_alarm: "LV-Verbrauch an der Schwelle", rechnung_fehlt: "Rechnung fehlt", kontrolle_offen: "Kontrolle offen" });
export const SCHIRME = [
  [/^src\/modules\/(projekte|projektierung)\//, { view: "projekte" }],
  [/^src\/modules\/(einsatzsteuerung|wochenplan)\//, { view: "plan" }],
  [/./, null],
];
/** Les libellés des types de Nachtrag (src/modules/projekte/logic.js:39 NACHTRAG_TYP — logic.js n'est pas importé ici :
 *  il n'est pas prouvé pur ; un type inconnu s'écrit « Nachtrag »). */
const NACHTRAG_TYP_TEXT = Object.freeze({ stunden: "Stunden über Soll", funktion_fremd: "Funktion außerhalb des Solls", material: "Material über Soll",
  zeitraum: "Einsatz außerhalb des Zeitraums", ausfall: "Ausfallschicht", budget: "Budget-Schwelle erreicht", frei: "Nachtrag" });
const NT_TEXT = Object.freeze({ erfasst: "erfasst", pruefung: "in Prüfung", eingereicht: "eingereicht", genehmigt: "genehmigt", abgelehnt: "abgelehnt",
  abgerechnet: "abgerechnet", storniert: "storniert" });
const NT_OFFEN = ["erfasst", "pruefung", "eingereicht", "genehmigt"];

export function lesenInnenProjekte(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null } = {}) {
  void namen; void profil;   // aucun nom de personne ici
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const lies = (k) => (Array.isArray(q[k]) && !istFehler(q[k]) ? q[k].filter(istObj) : null);
  const P = lies("projekte"), NT = lies("nachtraege"), W = lies("weeks");
  for (const [k, v] of [["projekte", P], ["nachtraege", NT], ["weeks", W]]) if (!v) nichtGelesen.push(nichtGelesenEintrag(k));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));

  // les Schichten de la KW par A-Nummer (et la Baustelle du Kasten)
  const woche = W && g ? W.find((w) => inKw(isoTag(w.monday), g)) || null : null;
  const proAnr = new Map();
  liste(woche && woche.blocks).forEach((b, bi) => {
    if (!istObj(b)) return;
    const titel = liste(b.titles).map(txt).find(Boolean) || "";
    for (let d = 0; d < 7; d++) {
      if (!txt(liste(b.titles)[d])) continue;
      const anr = txt(istObj(liste(b.days)[d]) && b.days[d].anr);
      if (!anr) continue;
      if (!proAnr.has(anr)) proAnr.set(anr, { schichten: 0, kaesten: new Set(), baustellen: new Set() });
      const e = proAnr.get(anr);
      e.schichten++; e.kaesten.add(bi);
      const bid = titel && bauId ? bauId(titel) : null;
      if (bid) e.baustellen.add(bid);
    }
  });

  const objekte = [], links = [];
  const sichtbar = new Set();
  const ab = { aufsetzen: [], beantragen: [], entscheiden: [], abrechnen: [] };
  for (const p of liste(P)) {
    if (!txt(p.id) || p.geloescht || !g) continue;
    const anrs = liste(p.anrs).map(txt).filter(Boolean);
    const treffer = anrs.map((a) => proAnr.get(a)).filter(Boolean);
    const schichten = treffer.reduce((s, e) => s + e.schichten, 0);
    const z = istObj(p.zeitraum) ? p.zeitraum : {};
    const imZeitraum = ueberlapptKw(isoTag(z.von) || null, isoTag(z.bis) || null, g);
    if (!imZeitraum && !schichten) continue;
    const id = `projekt:${txt(p.id)}`;
    sichtbar.add(txt(p.id));
    const offen = liste(NT).filter((n) => txt(n.projektId) === txt(p.id) && NT_OFFEN.includes(txt(n.status))).length;
    objekte.push({ id, art: "projekt", titel: txt(p.titel) || "Projekt", zustand: p.archiviert ? "archiviert" : "aktiv", zustandText: p.archiviert ? "archiviert" : "aktiv",
      stand: NICHT_GELESEN,
      werte: { kunde: leer(txt(p.kunde), p, "kunde"), pnr: leer(txt(p.pnr), p, "pnr"), von: leer(isoTag(z.von), z, "von"), bis: leer(isoTag(z.bis), z, "bis"),
        schichtenInKw: woche ? schichten : NICHT_GELESEN, nachtraegeOffen: NT ? offen : NICHT_GELESEN }, innen: null });
    for (const e of treffer) {
      for (const bi of e.kaesten) links.push({ von: id, nach: `kasten:${bi}`, art: "schicht_in_kw" });
      for (const b of e.baustellen) links.push({ von: id, nach: `baustelle:${b}`, art: "baustelle" });
    }
    if (!anrs.length) ab.aufsetzen.push(id);
  }
  for (const n of liste(NT)) {
    if (!txt(n.id) || !g) continue;
    const st = txt(n.status);
    const geaendert = isoTag(n.updatedAt || n.createdAt);
    if (!(NT_OFFEN.includes(st) || inKw(geaendert, g))) continue;
    if (txt(n.projektId) && P && !sichtbar.has(txt(n.projektId)) && !NT_OFFEN.includes(st)) continue;
    const id = `nachtrag:${txt(n.id)}`;
    objekte.push({ id, art: "nachtrag", titel: NACHTRAG_TYP_TEXT[txt(n.typ)] || "Nachtrag", zustand: st || NICHT_GELESEN, zustandText: NT_TEXT[st] || st || leer("", n, "status"),
      stand: txt(n.updatedAt || n.createdAt) || NICHT_GELESEN, werte: { nr: leer(txt(n.nr), n, "nr") }, innen: null });
    if (txt(n.projektId)) links.push({ von: id, nach: `projekt:${txt(n.projektId)}`, art: "zu_projekt" });
    if (st === "erfasst" || st === "pruefung") ab.beantragen.push(id);
    if (st === "eingereicht") ab.entscheiden.push(id);
    if (st === "genehmigt") ab.abrechnen.push(id);
  }

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (P && g) imAblauf.set("projekte_ablauf_projekt_aufsetzen", ab.aufsetzen);
  if (NT && g) {
    imAblauf.set("projekte_ablauf_nachtrag_beantragen", ab.beantragen); imAblauf.set("d1_befehle_nachtrag_einreichen", ab.beantragen);
    imAblauf.set("projekte_ablauf_nachtrag_entscheiden", ab.entscheiden); imAblauf.set("projekte_ablauf_nachtrag_abrechnen", ab.abrechnen);
  }
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  return {
    domaene: DOMAENE, titel: "Projekte und Aufträge",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
}
