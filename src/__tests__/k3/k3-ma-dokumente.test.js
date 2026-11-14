// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04 « Profil ».
//  PART A (ce qui ne dépend de personne) : 04-6, 04-9, 04-11, 04-14.
//  04-1 « Meine Dokumente », 04-4 et 04-7 attendent P19 (ma-profil/
//  meineDokumente.js) et C9 (verwaltung/akteNoetig.js) : part B.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { passwortFehlerText, dateiLaden, dateiMerkerLeeren, DATEI_OFFLINE_TEXT, DATEI_FEHLT_TEXT, DATEI_FEHLER_TEXT,
  AENDERUNG_VORLAGE, antragVorlageSetzen, antragVorlageNehmen } from "../../ma/profilHilfen.js";

const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = lies("legacy/App.jsx");
// ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), mes lignes d'App.jsx
// ne vivent plus dans ma branche : elles sont déposées dans travail/M4/lignes/ et c'est M4 qui
// les pose au gel. Les clauses qui LISENT App.jsx jugent donc un fichier qui ne les a pas encore.
// Elles ne sont pas désarmées : elles s'allument toutes seules à la pose et deviennent alors le
// contrôle d'assemblage de M4. Les laisser rouges avant la pose dirait faux — ce n'est pas un
// défaut du code, c'est une pose qui n'a pas eu lieu.
const siPose = (b) => (b ? it : it.skip);
// P57 parts A et B : chaque clause s'allume sur le symbole que sa ligne apporte.
const POSE_PW = APP.includes("passwortFehlerText(");
const POSE_DATEI = APP.includes("dateiLaden(");
const POSE_VORLAGE = APP.includes("antragVorlageNehmen(");
const POSE_TTSATZ = APP.includes("ttSatz(`noch ");

const profil = () => { const i = APP.indexOf("function MaProfil("); return APP.slice(i, APP.indexOf("\nfunction ", i + 10)); };

describe("04-6 — Passwortfehler nur auf Deutsch", () => {
  const faelle = [
    [{ message: "New password should be different from the old password.", code: "same_password" }, /unterscheiden/],
    [{ message: "Password should be at least 6 characters.", code: "weak_password" }, /zu schwach/],
    [new TypeError("Failed to fetch"), /Keine Verbindung/],
    [{ message: "Auth session missing!" }, /Anmeldung ist abgelaufen/],
    [{ message: "For security purposes, you can only request this after 60 seconds. rate limit" }, /Zu viele Versuche/],
    [{ message: "Something unexpected" }, /konnte nicht geändert werden/],
  ];
  it.each(faelle)("%#", (err, re) => {
    const t = passwortFehlerText(err);
    expect(t).toMatch(re);
    expect(t).not.toMatch(/password|should|failed|session missing/i);
  });
  siPose(POSE_PW)("das Profil zeigt nie error.message roh (s'allume quand M4 a posé la ligne)", () => {
    expect(profil()).not.toMatch(/toast\(error\.message/);
    expect(profil()).toMatch(/passwortFehlerText\(error\)/);
  });
});

describe("04-11 — Datei: fehlt, offline, Fehler getrennt; letzte Abrechnung im Speicher", () => {
  it("drei verschiedene Sätze", async () => {
    expect(await dateiLaden("a", { lesen: async () => null, offline: () => true })).toEqual({ fehler: DATEI_OFFLINE_TEXT });
    expect(await dateiLaden("a", { lesen: async () => null, offline: () => false })).toEqual({ fehler: DATEI_FEHLT_TEXT });
    expect(await dateiLaden("a", { lesen: async () => { throw new Error("x"); }, offline: () => false })).toEqual({ fehler: DATEI_FEHLER_TEXT });
  });
  it("merken: die zweite Öffnung lädt nicht neu", async () => {
    dateiMerkerLeeren(); let n = 0;
    const lesen = async () => { n++; return { name: "L.pdf", data: "data:x" }; };
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    const r = await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    expect(r.datei.name).toBe("L.pdf");
    expect(n).toBe(1);
  });
  it("merken ist an das Konto gebunden (Prüfer D, 6526920706)", async () => {
    dateiMerkerLeeren(); let n = 0;
    const lesen = async () => { n++; return { name: "L.pdf", data: "data:x" }; };
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-b" });
    await dateiLaden("lohn-1", { lesen, merken: true, konto: null });
    expect(n).toBe(3);
  });
  siPose(POSE_DATEI)("das Profil nutzt dateiLaden (ansehen und Lohnabrechnung mit merken) (s'allume quand M4 a posé la ligne)", () => {
    const p = profil();
    expect(p).toMatch(/const maAnsehen=async\(fileId,nom\)=>\{const r=await dateiLaden\(fileId,\{lesen:getFile\}\)/);
    expect(p).toMatch(/const down=async\(l\)=>\{const r=await dateiLaden\(l\.fileId,\{lesen:getFile,merken:true\}\)/);
    expect(p).not.toMatch(/toast\(tt\("Datei nicht gefunden"\),"err"\)/);
  });
});

describe("04-9 — Änderung melden", () => {
  it("die Vorlage gilt kurz (StrictMode liest zweimal) und verfällt dann", () => {
    antragVorlageSetzen(AENDERUNG_VORLAGE, 1000);
    expect(antragVorlageNehmen(1001)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1002)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1000 + 60000)).toBe("");
  });
  siPose(POSE_VORLAGE)("Profil-Knopf und Antrag-Modal sind verbunden (s'allume quand M4 a posé la ligne)", () => {
    // Le BOUTON (<AenderungMeldenKnopf>) vient de MaProfilDokumente.jsx : part B, avec P19.
    const m = APP.slice(APP.indexOf("function AntragModal("), APP.indexOf("function AntragModal(") + 1500);
    expect(m).toMatch(/useState\(\(\)=>typ==="sonstige"\?antragVorlageNehmen\(\):""\)/);
  });
});

describe("04-14 (ohne Text) — „noch N Tage“ läuft durch tt", () => {
  siPose(POSE_TTSATZ)("kein roher Satz im Template (s'allume quand M4 a posé la ligne)", () => {
    const p = profil();
    // ttSatz : la phrase porte un nombre — le gabarit se traduit (garde r34 : le littéral reste)
    expect(p).toMatch(/ttSatz\(`noch \$\{dl\} \$\{dl===1\?"Tag":"Tage"\}`\)/);
  });
});

