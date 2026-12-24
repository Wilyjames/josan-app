// JOSAN HANDELN 12 (24.12.2026) — Unterkunft, unt-a4 : les cas « nicht beurteilbar », ce qui leur manque, et une tâche à qui tient la donnée. Clé `josan:zwilling_eins_1223`.
// Le jugement est celui du veilleur de l'écran (`pruefungLauf`) ; la tâche passe par la porte existante `aufgabeAnlegen`. Les adresses ne sont ni sur la carte ni dans la tâche.
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { txt, klein, rufNeu, orteIm, maVon, sdVon, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { kurz, leuteIm, fremdesWort } from "./haus-hilfe.js";

const QUELLE = { fahrgemeinschaften: "Fahrgemeinschaften", "fg-vorschlaege": "Vorschläge für Fahrgemeinschaften", plan: "Wochenplan", mitarbeiter: "Mitarbeiter", "baustellen-adressen": "Adressen der Baustellen", unterkuenfte: "Unterkünfte", "tank-anfragen": "Tankanfragen", regeln: "Regeln der Unterkunft", "distanz-matrix": "Entfernungen" };
const nichtGelesen = (l) => `Nicht gelesen: ${l.join(", ")}. Josan beurteilt nichts und gibt keine Aufgabe weiter. Frag gleich noch einmal.`;
/** Ce qui manque → qui le tient, et la phrase de la tâche. */
const FEHLT = {
  wohnort: { an: "verwaltung", wort: "Startadresse der Person", titel: (c) => `Startadresse ergänzen: ${kurz(namen(c), 5)}` },
  baustelle: { an: "einsatzleiter", wort: "Adresse der Baustelle", titel: (c) => `Adresse der Baustelle ergänzen: ${kurz([...new Set(c.map((f) => f.baustelle))], 5)}` },
  strecke: { an: "einsatzleiter", wort: "Entfernung", titel: (c) => `Entfernung berechnen: ${kurz([...new Set(c.map((f) => `${f.mitarbeiterName} nach ${f.baustelle}`))], 4)}` },
  regel: { an: "unterkunft", wort: "Regel für die Fahrtkosten", titel: () => "Fahrtkostenregel in den Parametern der Unterkunft festlegen" },
};
const namen = (c) => [...new Set(c.map((f) => f.mitarbeiterName))];
/** Pour un cas sans jugement : les données absentes, par qui les tient. */
function luecken(f) {
  const l = []; const text = (f.motiv || []).join(" "); if (!txt(f._start)) l.push("wohnort"); if (!txt(f._ziel)) l.push("baustelle"); if (!l.length && /Entfernung/u.test(text)) l.push("strecke"); if (/Fahrtkostenregel|Kilometersatz|Verbrauch|Kraftstoffpreis/u.test(text) || !l.length) l.push("regel"); return l;
}

/** Les mêmes sources que le veilleur. Ce qui n'est pas lu reste `null`, et le jugement le nomme. */
async function pruefungQuellen() {
  const { QUELLEN } = await import("../wissen/fragen-quellen/unterkunft.js"); const [haus, pruefung] = await Promise.all([QUELLEN.unterkunft(), QUELLEN.unterkunftPruefung()]); return haus && pruefung ? { haus, pruefung } : null;
}
const FRIST = new RegExp(`\\bbis\\s+(?:zum\\s+)?(${TAGWORT})`, "iu");
async function pruefenLesen(o) {
  const weeks = ((o.welt || {}).data || {}).weeks; const sd = sdVon(o.welt); if (!Array.isArray(weeks) || !sd) return { halt: nichtGelesen(["Wochenplan"]) }; const heute = berlinTag(o.jetzt);
  const orte = orteIm(o.welt).filter((x) => klein(o.satz).includes(klein(x))); const { personen, halt, rest } = leuteIm(o.satz, o, orte); if (halt) return { halt };
  const fremd = fremdesWort(rest.replace(/\b(?:Fälle?n?|Dossiers?|Angaben|Daten|Prüfung\p{L}*|Aufgaben?)(?=[\s,.!]|$)/gu, ""), personen, { bekannt: orte }); if (fremd) return { halt: `Josan findet „${fremd}“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App.` };
  const m = FRIST.exec(o.satz); const bis = m ? tagLesen(m[1], o.jetzt) : berlinTagPlus(heute, 3); if (!bis) return { halt: "Dieser Tag ist schon vorbei." };
  const q = await o.lesen.pruefungQuellen(); if (!q) return { halt: nichtGelesen(["Unterkünfte", "Prüfung"]) };
  const [{ pruefungLauf, faelleAusPlan }, { regelMitKraftstoff }, { darfAufgabeZuweisen }] = await Promise.all([import("../../unterkunft/pruefung.js"), import("../../unterkunft/entscheidung.js"), import("../../koordination/logic.js")]); const { haus, pruefung: P } = q;
  const quellen = { weeks, mitarbeiter: maVon(o.welt), baustellenAdr: sd.baustellenAdr || {}, unterkuenfte: haus.liste, zuordnungen: haus.zuordnungen || [], kandidaten: P.kandidaten, tankAnfragen: P.tankAnfragen, distanzMatrix: P.distanz, fahrgemeinschaften: P.fahrten, fgVorschlaege: P.vorschlaege, heute, jetzt: o.jetzt };
  const lauf = pruefungLauf({ ...quellen, regeln: P.regeln ? regelMitKraftstoff(P.regeln, P.kraftstoff) : null });
  if (lauf.praemissen.fehlt.length || !haus.zuordnungen) return { halt: nichtGelesen([...lauf.praemissen.fehlt.map((f) => QUELLE[f] || f), ...(haus.zuordnungen ? [] : ["Belegungen"])]) };
  const tage = faelleAusPlan(quellen).map((f) => f.tage || []);   // un dossier sans règle ne rend pas ses jours : le cas d'entrée les a, dans le même ordre
  const offen = lauf.faelle.map((f, i) => ({ ...f, tage: tage[i] || [] })).filter((f) => f.orientierung === "angaben_fehlen" && f.tage.some((t) => t >= heute) && (!orte.length || orte.some((x) => klein(x) === klein(f.baustelle))) && (!personen.length || personen.some((p) => (p.maId ? p.maId === f.mitarbeiterId : klein(p.name) === klein(f.mitarbeiterName)))));
  if (!offen.length) return { halt: `Ab heute gibt es ${orte.length || personen.length ? "dafür " : ""}keinen Fall, der nicht beurteilbar ist.` };
  const mit = offen.map((f) => ({ f, l: luecken(f) })); const zeilen = [["Nicht beurteilbar", `${offen.length} ${offen.length === 1 ? "Fall" : "Fälle"}`], ...mit.slice(0, 8).map(({ f, l }) => [f.mitarbeiterName, `${f.baustelle}, ab ${anzeigeTag(f.tage.find((t) => t >= heute))}. Es fehlt: ${l.map((x) => FEHLT[x].wort).join(", ")}`]), ...(mit.length > 8 ? [["Weitere", `${mit.length - 8} Fälle stehen in der Unterkunft unter „Prüfung“`]] : [])];
  if (!darfAufgabeZuweisen(o.kontext.drole)) return { halt: "Dein Profil schlägt Aufgaben vor, es weist keine zu.", zeilen };
  const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return { halt: nichtGelesen(["Aufgaben"]), zeilen };
  const schritte = []; const hinweise = [];
  for (const art of Object.keys(FEHLT)) {
    const c = mit.filter(({ l }) => l.includes(art)).map(({ f }) => f); if (!c.length) continue; const { an, titel: bauen } = FEHLT[art]; const titel = bauen(c);
    if (an === o.kontext.drole) { hinweise.push(`Das machst du selbst: ${titel}`); continue; }
    if (todos.some((t) => t && t.besitzerRolle === an && klein(t.titel) === klein(titel) && !["erledigt", "geprueft", "storniert", "verworfen"].includes(t.status))) { hinweise.push(`Schon aufgegeben: ${titel}`); continue; }
    zeilen.push([`Aufgabe an ${DROLE_LABEL[an]}`, `${titel}, bis ${anzeigeTag(bis)}`]); schritte.push({ porte: "aufgabeAnlegen", args: { an, titel, bis, ruf: rufNeu(), profil: o.kontext.drole }, text: `${DROLE_LABEL[an]}: ${titel}` });
  }
  if (!schritte.length) return { halt: hinweise.join(" · "), zeilen };
  return { zeilen, offen: [...hinweise, "Josan trägt selbst keine Adresse ein und bucht nichts. Sind die Angaben da, beurteilt die Prüfung den Fall neu."], schritte };
}

export const PR_GESTEN = Object.freeze([
  { id: "uk_pruefen", titel: "Fehlende Angaben anfordern", auftrag: "aufgabe-zuweisen", ansichten: ["unterkunft"], recht: ["unterkunft"], re: /^(?:bitte\s+)?(?:prüfe?|kläre?|bearbeite|schau|geh|fordere?)\s.*(?:\b(?:nicht|un)\s?beurteilbar|\b(?:fehlende\p{L}*|offene\p{L}*)\s+angaben\b.*\bunterk)/iu, passt: (s) => !/\?\s*$/u.test(s), lesen: pruefenLesen },
]);
export const PR_LESEN = Object.freeze({ pruefungQuellen });
