// ============================================================
//  11.09.2026, 23 h 40 — ORDRE DE LE PROPRIÉTAIRE : « adapte également les données de
//  démo qu'elles soient adaptées à toute l'app ». La démo est faite de vingt
//  semis (App.jsx#useDemo), écrits module par module depuis juillet ; l'app a
//  gagné des modules et des clés depuis. Ce banc JOUE la démo entière hors
//  ligne (mode DEMO : tout s'écrit en mémoire) et lit ensuite CHAQUE clé que
//  l'application connaît : pleine, vide, ou jamais posée. La table imprimée
//  est la mesure ; l'assertion dit quelles clés la démo DOIT remplir.
// ============================================================
import { describe, it, expect } from "vitest";
import { setDemo, sGet, sSet } from "../lib/storage.js";
import { demoData } from "../lib/demoData.js";

const LEGACY = {
  antraege: "state:antraege", msgs: "state:msgs", brett: "state:brett", brettack: "state:brettack", ln: "state:ln",
  ist: "state:ist", verf: "state:verf", anwesen: "state:anwesen", psaq: "state:psaq", qualis: "state:qualis",
  fuelwk: "state:fuelwk", hinweise: "state:hinweise", conf: "state:conf", rechnreg: "state:rechnreg",
  finanzen: "state:finanzen", dispoprofiles: "state:dispoprofiles", dispomsgs: "state:dispomsgs", showroom: "state:showroom",
};

/** Combien d'enregistrements une valeur porte (tableaux, cartes, objets de tableaux). */
export function fuelle(v) {
  if (v == null) return 0;
  if (Array.isArray(v)) return v.length;
  if (typeof v !== "object") return 1;
  const ks = Object.keys(v);
  if (!ks.length) return 0;
  let n = 0;
  for (const k of ks) {
    const x = v[k];
    if (Array.isArray(x)) n += x.length;
    else if (x && typeof x === "object") n += Object.keys(x).length ? 1 : 0;
    else if (x != null && x !== "") n += 1;
  }
  return n;
}

export const KLEFS = [
  "state:material", "state:msgs", "state:verwaltung", "state:antraege", "state:fileindex", "state:eventlog", "state:fuelreq",
  "state:finanzen", "state:unterkunft", "state:statistik", "state:lohnsaetze", "state:ist", "state:ln", "state:notifv2",
  "state:fuhrpark", "state:baustellenfotos", "state:dispoprofiles", "state:tankbelegzuordnung", "state:qualis", "state:projekte",
  "state:monatsabschluss", "state:hinweise", "state:conf2", "state:conf", "state:showroom", "state:sonstige_antraege", "state:brett",
  "state:personalakte", "state:notation", "state:durchfuehrung", "state:unterkunft_zuordnungen", "state:buero", "state:rechnungzuordnung",
  "state:rechnreg", "state:fuelwk", "state:bueroabschluss", "state:lohnkonfig", "state:koordination", "state:anwesen", "state:psaq",
  "state:dateien_status", "state:nachweis", "state:lnklaerung", "state:fahrgemeinschaften", "state:dispomsgs", "state:brettack",
  "state:anschlaege", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:verf", "state:unterkunft_vertraege",
  "state:unterkunft_zahlungen", "state:sakrakanal", "state:nachtraege", "state:lohnklaerung", "state:anschlag_lesungen",
  "state:statistik_entscheidungen", "state:lohnexporte", "state:statistik_wirtschaftregeln", "state:lohnfreigabe", "state:buerokonfig",
  "state:bareme", "state:planungsfaelle", "state:elkontrolle", "state:erinner", "state:wa", "state:warueck", "state:kundenkataloge",
];

export async function demoSpielen() {
  setDemo(true);
  const d = demoData();
  const S = d.demoStates || {};
  for (const [feld, key] of Object.entries(LEGACY)) if (S[feld] != null) await sSet(key, S[feld]);
  await sSet("app:stammdaten", d.stammdaten);
  const week = d.weeks[d.weeks.length > 1 ? 1 : 0];
  const { seedeDemoBestaetigung } = await import("../modules/bestaetigung/repository.js");
  const { seedeDemoKraftstoff } = await import("../modules/kraftstoff/repository.js");
  const { seedeDemoLn } = await import("../modules/ln/repository.js");
  const { seedeDemoLnManagement } = await import("../modules/ln/managementRepository.js");
  const { seedeDemoSakraKanal } = await import("../modules/ln/kanalRepository.js");
  const { seedeDemoChat } = await import("../modules/chat/repository.js");
  const { seedeDemoAnschlaege } = await import("../modules/anschlaege/repository.js");
  const { seedeDemoDateien } = await import("../modules/dateien/repository.js");
  const { seedeDemoVerwaltung } = await import("../modules/verwaltung/repository.js");
  const { seedeDemoStatistik } = await import("../modules/statistik/repository.js");
  const { seedeDemoLohn } = await import("../modules/lohn/repository.js");
  const { seedeDemoMaterial } = await import("../modules/material/repository.js");
  const { seedeDemoKoordination } = await import("../modules/koordination/repository.js");
  const { seedeDemoNotation } = await import("../modules/notation/repository.js");
  const { seedeDemoSonstigeAntraege } = await import("../modules/antraege/repository.js");
  const { seedeDemoDiagnose } = await import("../modules/diagnose/errorLog.js");
  const { seedeDemoUnterkunft } = await import("../modules/unterkunft/repository.js");
  const { seedeDemoFahrgemeinschaft } = await import("../modules/fahrgemeinschaft/repository.js");
  const { seedeDemoBuero } = await import("../modules/lohn/buero.js");
  const { seedeDemoLnKlaerung } = await import("../modules/ln/klaerung.js");
  const { seedeDemoNotifications } = await import("../modules/notifications/repository.js");
  const fehler = [];
  const lauf = async (name, fn) => { try { await fn(); } catch (e) { fehler.push(name + ": " + String((e && e.message) || e).slice(0, 160)); } };
  await lauf("bestaetigung", () => seedeDemoBestaetigung(week));
  await lauf("kraftstoff", () => seedeDemoKraftstoff(d.weeks));
  await lauf("ln", async () => {
    const ln = await seedeDemoLn(d.weeks, S.ln || {});
    const ln2 = await seedeDemoLnManagement(d.weeks, ln);
    if (ln2) await sSet("state:ln", ln2);
  });
  await lauf("sakrakanal", () => seedeDemoSakraKanal(d));
  await lauf("chat", () => seedeDemoChat(d));
  await lauf("anschlaege", () => seedeDemoAnschlaege());
  await lauf("dateien", () => seedeDemoDateien(d.weeks));
  await lauf("verwaltung", () => seedeDemoVerwaltung());
  await lauf("statistik", () => seedeDemoStatistik());
  await lauf("lohn", () => seedeDemoLohn());
  await lauf("material", () => seedeDemoMaterial());
  await lauf("koordination", () => seedeDemoKoordination());
  await lauf("notation", () => seedeDemoNotation(d.stammdaten.mitarbeiter));
  await lauf("sonstige_antraege", () => seedeDemoSonstigeAntraege(d.stammdaten.mitarbeiter, week));
  await lauf("diagnose", () => seedeDemoDiagnose());
  await lauf("unterkunft", () => seedeDemoUnterkunft());
  await lauf("fahrgemeinschaft", () => seedeDemoFahrgemeinschaft());
  await lauf("buero", () => seedeDemoBuero());
  await lauf("lnklaerung", () => seedeDemoLnKlaerung(d.weeks[0] && d.weeks[0].tag));
  await lauf("notifications", () => seedeDemoNotifications());
  // 11.09.2026, 23 h 50 — le semis du reste (demoWeltRest.js) : Lohnsätze, Fahrgemeinschaften, Unterkunft,
  // Durchführung, Personalakte, Projekte, Lohn-Freigaben, Statistik, Rechnung ↔ Kasten.
  const { seedeDemoRest } = await import("../lib/demoWeltRest.js");
  const rest = await seedeDemoRest(d);
  for (const f of rest.fehler || []) fehler.push("rest/" + f);
  const stand = {};
  for (const k of KLEFS) stand[k] = fuelle(await sGet(k, null));
  return { d, fehler, stand, rest: rest.stand };
}

/** Les clés que la démo DOIT remplir depuis le 11.09 (ordre de le propriétaire) : celles que le semis du reste couvre. */
export const PFLICHT = [
  "state:lohnsaetze", "state:fahrgemeinschaften", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen",
  "state:durchfuehrung", "state:personalakte", "state:projekte", "state:nachtraege", "state:kundenkataloge", "state:lohnfreigabe",
  "state:nachweis", "state:statistik_entscheidungen", "state:statistik_wirtschaftregeln", "state:rechnungzuordnung",
];

describe("La démo couvre toute l'app", () => {
  it("les vingt semis se jouent hors ligne, et chaque clé de l'app se lit ensuite", async () => {
    const { fehler, stand, rest } = await demoSpielen();
    const leer = Object.entries(stand).filter(([, n]) => !n).map(([k]) => k);
    const voll = Object.entries(stand).filter(([, n]) => n).map(([k, n]) => k + "=" + n);
    console.log("DEMO pleine : " + voll.join(" "));
    console.log("DEMO vide   : " + leer.join(" "));
    console.log("DEMO rest   : " + JSON.stringify(rest));
    console.log("DEMO fehler : " + (fehler.join(" | ") || "aucune"));
    expect(fehler, "un semis a jeté").toEqual([]);
    const pflichtLeer = PFLICHT.filter((k) => !stand[k]);
    expect(pflichtLeer, "clés que la démo doit remplir (le propriétaire, 11.09) et qui restent vides").toEqual([]);
  }, 90000);
});
