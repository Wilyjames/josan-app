// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04 « Profil und Meine
//  Dokumente » : 04-1, 04-4, 04-6 (Logik), 04-7, 04-9, 04-11, 04-14 (ohne Text).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { passwortFehlerText, dateiLaden, dateiMerkerLeeren, DATEI_OFFLINE_TEXT, DATEI_FEHLT_TEXT, DATEI_FEHLER_TEXT,
  AENDERUNG_VORLAGE, antragVorlageSetzen, antragVorlageNehmen } from "../../ma/profilHilfen.js";
import { meineDokumente, dokumenteAusVerwaltung, dokumenteAnzeigen, nachweiseMitDatei, ausReihe } from "../../modules/verwaltung/meineDokumente.js";

const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = lies("legacy/App.jsx");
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
  it("das Profil zeigt nie error.message roh", () => {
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
  it("das Profil nutzt dateiLaden (ansehen und Lohnabrechnung mit merken)", () => {
    const p = profil();
    expect(p).toMatch(/const maAnsehen=async\(fileId,nom\)=>\{const r=await dateiLaden\(fileId,\{lesen:getFile\}\)/);
    expect(p).toMatch(/const down=async\(l\)=>\{const r=await dateiLaden\(l\.fileId,\{lesen:getFile,merken:true\}\)/);
    expect(p).not.toMatch(/toast\(tt\("Datei nicht gefunden"\),"err"\)/);
  });
});

describe("04-1 — Meine Dokumente", () => {
  const V = {
    dokumentTypen: [{ id: "t-vertrag", name: "Arbeitsvertrag", kategorie: "vertrag" }, { id: "t-seh", name: "Sehtest", ausNachweis: true }],
    maDokumente: [
      { id: "d1", mitarbeiterId: "ma-1", typId: "t-vertrag", ausgestelltAm: "2026-01-01", dateiId: "f1", fname: "Vertrag.pdf" },
      { id: "d2", mitarbeiterId: "ma-1", typId: "t-seh", ablaufAm: "2027-03-01", dateiId: "f2" },
      { id: "d3", mitarbeiterId: "ma-2", typId: "t-vertrag", dateiId: "f3" },
      { id: "d4", mitarbeiterId: "ma-1", typId: "t-vertrag", deletedAt: "2026-02-01", dateiId: "f4" },
    ],
  };
  it("nur eigene, aktive Dokumente, mit Datei", () => {
    const l = dokumenteAusVerwaltung(V, "ma-1");
    expect(l.map((d) => d.id)).toEqual(["d1", "d2"]);
    expect(l[0]).toMatchObject({ name: "Arbeitsvertrag", fileId: "f1", fname: "Vertrag.pdf" });
  });
  it("der Server hat Vorrang, null fällt auf die Verwaltung zurück", () => {
    const srv = [ausReihe({ id: "s1", name: "X", datei_id: "fx" })];
    expect(dokumenteAnzeigen(srv, V, "ma-1")).toBe(srv);
    expect(dokumenteAnzeigen(null, V, "ma-1").map((d) => d.id)).toEqual(["d1", "d2"]);
  });
  it("ohne Server (Test, Demo) rendet meineDokumente null", async () => {
    expect(await meineDokumente()).toBeNull();
  });
  it("ein übernommener Nachweis bekommt sein „ansehen“ zurück", () => {
    const q = [{ id: "q1", name: "Sehtest", ausDokument: "d2" }, { id: "q2", name: "frei", fileId: "eigen" }];
    const r = nachweiseMitDatei(q, dokumenteAusVerwaltung(V, "ma-1"));
    expect(r[0].fileId).toBe("f2");
    expect(r[1].fileId).toBe("eigen");
    expect(nachweiseMitDatei(null, [])).toBeNull();
  });
  it("das Profil zeigt den Abschnitt und reicht die Dateien an die Nachweise", () => {
    const p = profil();
    expect(p).toMatch(/<MeineDokumente meId=\{me\.id\}/);
    expect(p).toMatch(/const meineQ=nachweiseMitDatei\(qualisVon\(qualis,me\.id\),meineDoks\)/);
    expect(APP).toMatch(/<MaProfil [^\n]*verwaltung=\{vwMaLage\}/);
  });
  it("die Migration liegt im Block 20261031123100–199 und ändert kein Recht", () => {
    const sql = lies("../supabase/migrations/20261031123100_k3_meine_dokumente.sql");
    expect(sql).toMatch(/create or replace function public\.meine_dokumente\(\)/);
    expect(sql).toMatch(/eigene_mitarbeiter_id\(\)/);
    expect(sql).not.toMatch(/insert into public\.(role_permissions|rechte_katalog|app_state_lesematrix)|create policy|alter policy|grant [a-z, ]+ on table/i);
    expect(sql).not.toMatch(/'notiz'|->>'notiz'/);
  });
});

describe("04-4 — Nachweis löschen mit Rückfrage, Tippfläche ≥ 44 px", () => {
  it("frage(...) vor setQualis(qualisOhne(...))", () => {
    const p = profil();
    const i = p.indexOf("setQualis(qualisOhne(qualis,q.id))");
    const vor = p.slice(p.lastIndexOf("<button", i), i);
    expect(vor).toMatch(/await frage\(\{titel:tt\("Nachweis entfernen\?"\)/);
    expect(vor).toMatch(/minWidth:44,minHeight:44/);
  });
});

describe("04-7 — Konto ohne Akte", () => {
  it("keine Sackgasse „Profil nicht gefunden.“", () => {
    const p = profil();
    expect(p).not.toMatch(/if\(!me\)return<Empty>\{tt\("Profil nicht gefunden\."\)\}<\/Empty>/);
    expect(p).toMatch(/if\(!me\)return<MaOhneAkte /);
  });
});

describe("04-9 — Änderung melden", () => {
  it("die Vorlage gilt kurz (StrictMode liest zweimal) und verfällt dann", () => {
    antragVorlageSetzen(AENDERUNG_VORLAGE, 1000);
    expect(antragVorlageNehmen(1001)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1002)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1000 + 60000)).toBe("");
  });
  it("Profil-Knopf und Antrag-Modal sind verbunden", () => {
    expect(profil()).toMatch(/<AenderungMeldenKnopf onOeffnen=\{onAenderungMelden\}/);
    expect(APP).toMatch(/onAenderungMelden=\{nurLesen\?null:\(\)=>setModal\("sonstige"\)\}/);
    const m = APP.slice(APP.indexOf("function AntragModal("), APP.indexOf("function AntragModal(") + 1500);
    expect(m).toMatch(/useState\(\(\)=>typ==="sonstige"\?antragVorlageNehmen\(\):""\)/);
  });
});

describe("04-14 (ohne Text) — „noch N Tage“ läuft durch tt", () => {
  it("kein roher Satz im Template", () => {
    const p = profil();
    // ttSatz : la phrase porte un nombre — le gabarit se traduit (garde r34 : le littéral reste)
    expect(p).toMatch(/ttSatz\(`noch \$\{dl\} \$\{dl===1\?"Tag":"Tage"\}`\)/);
  });
});

describe("Zeilen neutral", () => {
  it("App.jsx behält 22520 Zeilen", () => {
    expect(APP.split("\n").length - 1).toBe(22520);
  });
});
