// ============================================================
//  WAS BEI EINEM DIENST OFFEN IST (V7, FONCTIONS-1, 25.12.2026 ; Schlüssel `zwilling:dossier_1225`). Liest nur, erst wenn jemand eine Aufgabe gibt.
//  Die Lage nennt nicht alles : ein Bett, eine Rückgabe, eine Abweichung, ein Schritt des Lohns steht nur in seinem Haus. Hier fragt Wily dieses Haus, mit demselben Urteil wie die Stadt :
//    Unterkunft, Material, Fuhrpark, Fahrgemeinschaft   das Modell der Stadt (lib/zwilling/loesen/beweis-ressourcen.js, hausLesen)
//    Qualitätsmanagement                               die offenen Abweichungen          Lohn   die Schritte des Lohn-Monats (beweis-geld.js)
//  Was der Leser nicht lesen darf oder was nicht gelesen ist, fehlt hier : die Aufgabe geht dann ohne Sache weg, wie gestern.
// ============================================================
import { alleLoesungen } from "../../lib/zwilling/loesen/register.js";
import { URSACHEN, dienstVon } from "../../lib/zwilling/loesen/vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim();
const HAUS = Object.freeze({ unterkunft: "unterkunft", material: "material", fuhrpark: "fuhrpark", fahrgemeinschaft: "fahrgemeinschaft" }), OFFEN = new Set(["blockiert", "offen"]);
/** Dieselben Worte, nach denen die Stadt ihre Sachen ordnet (stau.js, REGEL) ; passt keins, entscheidet, wo es einen Knopf gibt. */
const WORT = [["pruefen", /[Nn]och nicht geprüft|Prüfung fehlt/u], ["bett", /noch nicht gefunden|ohne Unterkunft|kein Bett/u], ["aufenthalt", /Aufenthalt zu bestätigen/u], ["fahrt", /Mitfahrt ist nicht eingetragen|ohne Fahrt/u], ["bestand", /Mindestbestand|Stück frei im Lager|^Der Bestand|^Bestand /u],
  ["defekt", /defekt|Verlust/u], ["rueckgabe", /draußen|Rückgabe/u], ["uebernahme", /Übernahme (?:ist )?nicht unterschrieben/u], ["fahrzeug", /TÜV|Versicherung|Werkstatt|Führerschein/u]];
const NUR_AUFGABE = /(?:^|-)aufgabe(?:-|$)/u;
/** Unter welcher Ursache dieses Ding bei diesem Dienst einen eigenen Knopf hat ; "" : keine. */
export function ursacheVon(d, an) {
  const t = `${txt(d.grund)} ${txt(d.name)}`, zuerst = WORT.filter(([, re]) => re.test(t)).map(([u]) => u);
  return [...new Set([...zuerst, ...Object.keys(URSACHEN)])].find((u) => dienstVon(u, [d]) === an && alleLoesungen().some((l) => { try { return l.ursache === u && !NUR_AUFGABE.test(l.id) && !!l.passt && !!l.passt(d, { drole: an }, [d]); } catch { return false; } })) || "";
}
/** PUR. Die offenen Dinge eines Hauses → Zeilen. */
export const zeilenAus = (objekte, an) => L(objekte).filter((o) => OFFEN.has(o.zustand)).flatMap((o) => { const d = { id: txt(o.id), name: txt(o.name), grund: txt(Array.isArray(o.grund) ? L(o.grund).join(" · ") : o.grund) }, ursache = d.id ? ursacheVon(d, an) : ""; return ursache ? [{ ursache, dinge: [d], text: `${d.name} ${d.grund}` }] : []; });

const NK = Object.freeze({ erfasst: "Noch nicht bewertet" });
async function qm() {
  const l = await (await import("../../lib/audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository.liste();
  return L(l).filter((n) => n.status !== "geschlossen").map((n) => { const d = { id: `abweichung:${txt(n.id)}`, name: ["Abweichung", txt(n.titel) || txt(n.baustelle)].filter(Boolean).join(" – "), grund: NK[txt(n.status)] || "Noch nicht geschlossen" }; return { ursache: "abweichung", dinge: [d], text: `${d.name} ${txt(n.id)} Nichtkonformität ${d.grund} ${txt(n.baustelle)}` }; });
}
/** Welche Worte einen Schritt meinen, neben dem Grund, den er selbst nennt. */
const SCHRITT = Object.freeze({ pruefung: "Prüfung", abzuege: "Abzüge", vorschuss: "Vorschuss", abschluss: "Monatsabschluss Abschluss Monat abschließen", datev: "DATEV Export Personalnummer", auszahlung: "Auszahlung überwiesen" });
async function lohn(jetzt) {
  const [{ lageLesen, QUELLE }, { SCHRITTE }] = await Promise.all([import("../../lib/zwilling/loesen/beweis-leser.js"), import("../lohn/kette1223/kette.js")]), dinge = SCHRITTE.filter((s) => SCHRITT[s.id]).map((s) => ({ id: `lohnschritt:${s.id}`, name: s.name }));
  const lage = await lageLesen("lohn", dinge, { ...QUELLE, jetzt: () => jetzt }); return dinge.flatMap((d) => { const x = lage.get(d.id); return x && x.offen ? [{ ursache: "lohn", dinge: [{ ...d, grund: txt(x.grund) }], text: `${SCHRITT[d.id.slice(12)]} ${txt(x.grund)}` }] : []; });
}
/** → [{ ursache, dinge, text }] ; ein Dienst ohne eigenes Haus : []. */
export async function diensteZeilen(an, jetzt = new Date()) {
  if (an === "qm") return qm(); if (an === "lohn") return lohn(jetzt); if (!HAUS[an]) return [];
  const [{ hausLesen }, { QUELLE }] = await Promise.all([import("../../lib/zwilling/loesen/beweis-ressourcen.js"), import("../../lib/zwilling/loesen/beweis-leser.js")]);
  return zeilenAus((await hausLesen(HAUS[an], { ...QUELLE, jetzt: () => jetzt })).objekte, an);
}
