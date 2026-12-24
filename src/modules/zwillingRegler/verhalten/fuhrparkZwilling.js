// ============================================================
//  Z1 · F5b (13.12.2026) — RESSOURCEN · FUHRPARK (concept ch. 6 : « Véhicule proposé d'après le plan. TÜV et
//  Führerschein comparés aux Schichten futures. Un Schaden rend le véhicule indisponible et recompose les trajets. »).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  UNE AUTORITÉ : le besoin véhicule du plan (fuhrpark/planBedarf.js#fahrzeugBedarf — les lignes « Auto » du plan, le
//  véhicule de chaque conducteur jour par jour, ses motifs, les véhicules LIBRES proposés). Le Zwilling n'en refait
//  aucune règle ; il y ajoute :
//   · l'horizon : les 8 semaines qui viennent (l'écran Fahrzeugbedarf regarde la semaine et la suivante) — un TÜV ou un
//     Führerschein qui tombe avant une Schicht future se voit avant la semaine ;
//   · le Schaden : une Panne/un Unfall encore ouvert (panneStatus ≠ « erledigt ») rend le véhicule indisponible dès son
//     jour — il entre dans la règle comme un véhicule « werkstatt » : ses trajets ressortent ouverts, avec un véhicule
//     libre proposé (recomposition) ;
//   · l'assurance : un véhicule dont l'assurance finit avant une Schicht planifiée.
//  Les vues du Fuhrpark choisissent ce qu'elles montrent (Führerschein, TÜV, Schaden, Versicherung, tout).
// ============================================================
import { fahrzeugBedarf, fahrzeugVorschlaege, BEDARF_MOTIVE } from "../../fuhrpark/planBedarf.js"; import { fuhrparkBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js"; import { fuehrerscheinStatus } from "../../fuhrpark/logic.js"; import { fuhrparkInfo } from "./ressourcenInfo1223.js"; import { wahrerSatz } from "../../../lib/kohaerenz1216.js"; /* FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) : « Fahrten offen » ; AUS : tel quel */   // hotfix:chiffres_ressourcen_1215 R6

const WOCHEN = 8;
const RANG = ["schaden", "fahrzeug_gesperrt", "tuev", "fuehrerschein", "versicherung", "kein_fahrzeug", "plaetze", "unbekannt"];
const SCHADEN_TYPEN = new Set(["panne", "unfall"]);
export const FZ_MOTIVE = Object.freeze({ ...BEDARF_MOTIVE, schaden: "Schaden offen — Fahrzeug nicht verfügbar", versicherung: "Versicherung endet vor der Schicht" });

const plusTage = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function montageAb(heute, n = WOCHEN) {
  const d = new Date(`${heute}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return [];
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const m = d.toISOString().slice(0, 10);
  return Array.from({ length: n }, (_, i) => plusTage(m, 7 * i));
}
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

/** Les Schäden ouverts par véhicule : { fahrzeugId → { seit, art } }. */
export function offeneSchaeden(ereignisse = []) {
  const m = new Map();
  for (const e of Array.isArray(ereignisse) ? ereignisse : []) {
    if (!e || !e.fahrzeugId || !SCHADEN_TYPEN.has(e.typ) || e.panneStatus === "erledigt" || e.geloescht) continue;
    const seit = String(e.datum || e.zeitpunkt || "").slice(0, 10);
    const alt = m.get(e.fahrzeugId);
    if (!alt || (seit && seit < alt.seit)) m.set(e.fahrzeugId, { seit, art: e.typ === "unfall" ? "Unfall" : "Panne" });
  }
  return m;
}

/** La fin d'assurance active d'un véhicule (ISO) ou "" (inconnue : rien n'est supposé). */
function versicherungBis(versicherungen, fahrzeugId) {
  const v = (Array.isArray(versicherungen) ? versicherungen : []).filter((x) => x && x.fahrzeugId === fahrzeugId && x.status !== "gekuendigt" && x.status !== "beendet" && x.bis);
  return v.length ? v.map((x) => String(x.bis).slice(0, 10)).sort().pop() : "";
}

/**
 * Les besoins véhicule des 8 semaines qui viennent, Schaden et assurance compris.
 * → [{ ...besoin planBedarf, motive (avec schaden / versicherung), schaden?, vorschlaege }]
 */
export function fuhrparkLage({ data, mitarbeiter = [], fp = {}, heute = "" } = {}) {
  const schaden = offeneSchaeden(fp.ereignisse);
  // un Schaden ouvert : le véhicule entre dans la règle comme « werkstatt » (indisponible, proposé à personne)
  const fahrzeuge = (fp.fahrzeuge || []).map((f) => (f && schaden.has(f.id) && f.status !== "stillgelegt" ? { ...f, status: "werkstatt", _schaden: schaden.get(f.id) } : f));
  const bedarf = fahrzeugBedarf({ data, montage: montageAb(heute), mitarbeiter, fahrzeuge, zuordnungen: fp.zuordnungen || [], protokolle: fp.protokolle || [], fuehrerscheine: fp.fuehrerscheine || {}, vorschlagMax: 4 });
  const out = []; Object.defineProperty(out, "fahrtage", { value: new Set(bedarf.flatMap((b) => (b.tage || []).filter((t) => t.datum >= heute).map((t) => `${b.name}|${t.datum}`))).size });   // ressourcen:info_1223 : « 9 von 24 Fahrtagen »
  for (const b of bedarf) {
    const tage = (b.tage || []).filter((t) => t.datum >= heute);
    if (!tage.length) continue;
    // A4 23.12 : seuls les jours qui viennent comptent. Un lundi sans véhicule ne garde plus la semaine ouverte le mercredi.
    const jeTag = tage.map((t) => new Set(t.motive || b.motive)), motive = new Set(jeTag.flatMap((m) => [...m]));
    if (b.motive.includes("unbekannt")) { motive.add("unbekannt"); for (const m of jeTag) m.add("unbekannt"); }
    let sch = null;
    for (const [i, t] of tage.entries()) {
      const f = t.fahrzeugId && fahrzeuge.find((x) => x && x.id === t.fahrzeugId);
      if (f && f._schaden && (!f._schaden.seit || f._schaden.seit <= t.datum)) { sch = { ...f._schaden, kennzeichen: f.kennzeichen || "" }; motive.add("schaden"); motive.delete("fahrzeug_gesperrt"); jeTag[i].add("schaden"); jeTag[i].delete("fahrzeug_gesperrt"); }
      const vb = f ? versicherungBis(fp.versicherungen, f.id) : "";
      if (vb && vb < t.datum) { motive.add("versicherung"); jeTag[i].add("versicherung"); }
    }
    if (!motive.size) continue;
    const rest = { ...b, tage, von: tage[0].datum, plaetzeNoetig: Math.max(1, ...tage.map((t) => t.plaetzeNoetig || 1)) };
    const fzTag = tage.map((t) => t.fahrzeugId && fahrzeuge.find((x) => x && x.id === t.fahrzeugId)).find(Boolean) || null;
    if (rest.von !== b.von && ["kein_fahrzeug", "fahrzeug_gesperrt", "schaden", "tuev", "plaetze"].some((m) => motive.has(m))) rest.vorschlaege = fahrzeugVorschlaege({ bedarf: rest, fahrzeuge, zuordnungen: fp.zuordnungen || [], protokolle: fp.protokolle || [], max: 4 });
    out.push({ ...rest, betroffen: tage.filter((_, i) => jeTag[i].size), tageJe: Object.fromEntries([...motive].map((m) => [m, tage.filter((_, i) => jeTag[i].has(m))])), fsText: motive.has("fuehrerschein") ? fuehrerscheinStatus((fp.fuehrerscheine || {})[b.maId] || null, new Date(`${tage[tage.length - 1].datum}T12:00:00Z`)).label : "", versBis: fzTag ? versicherungBis(fp.versicherungen, fzTag.id) : "", tuevBis: fzTag ? String(fzTag.tuevBis || "").slice(0, 10) : "", motive: [...motive].sort((x, y) => RANG.indexOf(x) - RANG.indexOf(y)), schaden: sch });
  }
  // un même véhicule n'est jamais proposé deux fois le même jour : chaque besoin prend le premier véhicule encore libre
  const vergeben = new Map();
  for (const b of out) {
    const frei = (b.vorschlaege || []).filter((v) => !b.tage.some((t) => (vergeben.get(t.datum) || new Set()).has(v.fahrzeugId)));
    b.vorschlaege = frei;
    if (frei[0]) for (const t of b.tage) { if (!vergeben.has(t.datum)) vergeben.set(t.datum, new Set()); vergeben.get(t.datum).add(frei[0].fahrzeugId); }
  }
  return out;
}

/** Les véhicules en service sans assurance active datée : rien n'a pu être comparé au plan. */
export function ohneVersicherungZahl(fahrzeuge, versicherungen) {
  return (Array.isArray(fahrzeuge) ? fahrzeuge : []).filter((f) => f && f.id && !f.geloescht && !/stillgelegt|verkauft|abgemeldet/i.test(String(f.status || "")) && !versicherungBis(versicherungen, f.id)).length;
}

const SICHT = Object.freeze({
  fzfuehrerschein: ["fuehrerschein"],
  fzwartung: ["tuev"],
  fzversicherung: ["versicherung"],
  fzadac: ["schaden", "fahrzeug_gesperrt"], fzereignis: ["schaden", "fahrzeug_gesperrt"], fzprotokoll: ["schaden", "fahrzeug_gesperrt"],
});
/** Une personne sur trois semaines reste UNE personne (« 6 Fahrer brauchen … » en comptait trois). */
export const personenVon = (liste) => new Set(liste.map((b) => b.maId || b.name || b.schluessel)).size;
const TON = { schaden: "rot", tuev: "rot", fuehrerschein: "rot", fahrzeug_gesperrt: "rot", versicherung: "orange", kein_fahrzeug: "orange", plaetze: "orange", unbekannt: "info" };

/** Le Befund d'une vue du Fuhrpark. `uebernehmen(b, v)` : le geste existant (zuordnenPeriode), ou null. */
export function fuhrparkBefund({ lage = [], view = "fzliste", uebernehmen = null, darf = true, flotte = null, ohneVersicherung = 0, heute = "" } = {}) {
  const nur = SICHT[view] || null;
  const liste = lage.filter((b) => !nur || b.motive.some((m) => nur.includes(m)));
  const zahl = (ms) => personenVon(liste.filter((b) => b.motive.some((m) => ms.includes(m))));
  const vorschlagbar = liste.filter((b) => (b.vorschlaege || []).length);
  const erst = vorschlagbar[0] || null;
  const zeilen = liste.map((b) => {
    const m = (nur ? b.motive.filter((x) => nur.includes(x)) : b.motive)[0] || b.motive[0];
    const v = (b.vorschlaege || [])[0], je = (b.tageJe && b.tageJe[m]) || b.tage;
    const grund = m === "schaden" && b.schaden ? `${b.schaden.art} an ${b.schaden.kennzeichen || "dem Fahrzeug"} offen — ${b.tage.length} Fahrt${b.tage.length === 1 ? "" : "en"} neu ordnen`
      : m === "tuev" && b.tuevBis && b.tuevBis >= b.von ? `TÜV nur bis ${kurz(b.tuevBis)} — ${je.length} von ${b.tage.length} Fahrtagen danach`
      : `${FZ_MOTIVE[m] || m}${je.length < b.tage.length ? ` — an ${je.length} von ${b.tage.length} Fahrtagen` : ""}`;   // Z3 24.12 : la ligne dit le même nombre que le titre
    return {
      key: b.schluessel || `${b.name}|${b.von}`,
      tag: kurz(b.von), klein: b.tage.length > 1 ? `${b.tage.length} Tage bis ${kurz(b.tage[b.tage.length - 1].datum)}` : WT[new Date(`${b.von}T12:00:00Z`).getUTCDay()] || "",
      wer: b.name, was: [b.kennzeichen, (b.baustellen || [])[0]].filter(Boolean).join(" · "),
      grund: v ? `${grund} → Vorschlag: ${v.kennzeichen || v.name || "Fahrzeug"}` : grund,
      warum: [...b.motive.filter((x) => x !== m).map((x) => FZ_MOTIVE[x] || x), ...(v ? (v.gruende || []).map((g) => `${v.kennzeichen || "Vorschlag"}: ${g}`) : ["Kein freies Fahrzeug im Zeitraum."])],
      ton: TON[m] || "orange",
    };
  });
  const sicht = { fzfuehrerschein: "Führerscheine gegen die künftigen Schichten", fzwartung: "TÜV gegen die künftigen Schichten", fzversicherung: "Versicherungen gegen die künftigen Schichten" }[view];
  // A4 23.12 : une vue qui ne regarde que les Schäden ne dit plus « alle Fahrten haben ein fahrbereites Fahrzeug » quand un TÜV ou un Führerschein manque.
  const andere = nur && !liste.length ? personenVon(lage) : 0;
  const nurSchaden = nur && nur.includes("schaden");
  return fuhrparkInfo(fuhrparkBefund1215({
    titel: liste.length ? `${liste.length} ${liste.length === 1 ? "Fahrt braucht" : "Fahrten brauchen"} eine Entscheidung vor der Schicht` : "Alle geplanten Fahrten der nächsten 8 Wochen sind gedeckt",
    ruhig: !liste.length,
    ruhigText: nurSchaden ? "Kein offener Schaden trifft eine geplante Fahrt der nächsten 8 Wochen"
      : view === "fzversicherung" && ohneVersicherung ? `Keine eingetragene Versicherung endet vor einer Schicht — ${ohneVersicherung} ${ohneVersicherung === 1 ? "Fahrzeug" : "Fahrzeuge"} ohne eingetragene Versicherung, nicht geprüft`
      : sicht ? `${sicht}: nichts läuft vor einer geplanten Schicht ab` : "Alle geplanten Fahrten der nächsten 8 Wochen haben ein fahrbereites Fahrzeug",
    ...(andere ? { ruhigSub: `${andere} Fahrer ${andere === 1 ? "braucht" : "brauchen"} aus einem anderen Grund eine Entscheidung (TÜV, Führerschein, Fahrzeug): siehe Fahrzeugliste.` } : {}),
    sub: "Aus dem Plan der nächsten 8 Wochen: Fahrzeug je Fahrer, TÜV, Führerschein und Versicherung am Fahrtag, offene Schäden. Ein freies Fahrzeug wird vorgeschlagen.",
    zahlen: [
      { n: zahl(["schaden", "fahrzeug_gesperrt"]), text: wahrerSatz("Schaden: Fahrten neu"), ton: zahl(["schaden", "fahrzeug_gesperrt"]) ? "rot" : "ok" },
      { n: zahl(["tuev", "fuehrerschein", "versicherung"]), text: "TÜV · Führerschein · Versicherung", ton: zahl(["tuev", "fuehrerschein", "versicherung"]) ? "rot" : "ok" },
      { n: personenVon(vorschlagbar), text: "mit Vorschlag", ton: "info" },
    ],
    zeilen,
    listeLabel: "Fahrten nach Dringlichkeit",
    aktion: erst && typeof uebernehmen === "function"
      ? { text: `Vorschlag übernehmen: ${erst.vorschlaege[0].kennzeichen || "Fahrzeug"} → ${erst.name}`, anker: "zwilling.fz-vorschlag", grund: darf ? "" : "Nur-Lese-Zugriff auf den Fuhrpark.", los: () => uebernehmen(erst, erst.vorschlaege[0]) }
      : null,
  }, liste, view, flotte), { liste, nur, heute, uebernehmen, darf, lage, fahrtage: lage.fahrtage });
}
