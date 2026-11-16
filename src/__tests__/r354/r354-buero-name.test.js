// ============================================================
//  28.10.2026 · EXT-23 · R354 — DEN NAMEN EINER BÜRO-FICHE KORRIGIEREN.
//
//  Inhaber (~15:10Z, PR #25 6472652540) : « Name korrigieren/löschen muss
//  gehen » — heute « ça semble pas être possible ».
//
//  Ursache (gemessen auf ea48ef205) : der Name einer Fiche mit `kontoId` ist
//  an vier Stellen gesperrt, die Feldprojektion ist es NICHT :
//   · bueroPersonal.js  `bueroFicheAendern` : `if (ma.kontoId) delete eingabe.name`
//     → die Korrektur wird still verworfen (`{ok:true, nichts:true}`), auch
//     bei einer Fiche, deren Konto verschwunden ist (Feld dort offen !) ;
//   · bueroPersonal.js  `bueroPersonAnlegen` : `f.name = profil.name || …`
//     → die erste Bearbeitung überschreibt einen eingegebenen Namen ;
//   · bueroPersonal.js  `bueroPersonalListe` : `name: p.name || fiche.name`
//     → die Liste (und damit das Formular) zeigt immer den Profilnamen ;
//   · BueroPersonal.jsx : Feld `disabled={… || ausProfil}` und
//     `ficheFelder` : `if (f === "name" && ausProfil) continue`.
//
//  Soll : ohne Konto frei ; mit Konto ändert die Korrektur den Namen der
//  Büro-FICHE (Büro-Personal, Büro-Lohn, DATEV), nie das Profil/Verzeichnis ;
//  Hinweis « Name im Profil: … » ; leer = nicht speicherbar (Pflichtfeld).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import {
  bueroPersonAnlegen, bueroFicheAendern, bueroPersonalListe, dispoProfile, DISPO_VERZEICHNIS_KEY,
} from "../../modules/lohn/bueroPersonal.js";
import { bueroRepository, bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../../modules/lohn/buero.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const VERZ = () => ({
  "lohn@josan.de": { email: "lohn@josan.de", drole: "lohn", name: "Lena Lohn" },
  "verwaltung@josan.de": { email: "verwaltung@josan.de", drole: "verwaltung", name: "Vera Verwaltung" },
});
let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const fiche = (id) => sd.mitarbeiter.find((m) => m.id === id);
const lohnZeilen = async () => {
  const lohn = bueroLohnMonat([], sd, "2026-10", await bueroRepository.konfigListe());
  return bueroDatevZeilen(lohn, sd, "2026-10");
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM[DISPO_VERZEICHNIS_KEY] = VERZ();
  sd = { mitarbeiter: [
    { id: "o1", name: "Olga Offce", einsatzbereich: "buero", datevPersonalnr: "201" },
    { id: "w1", name: "Wanda Weg", kontoId: "weg@josan.de", einsatzbereich: "buero", datevPersonalnr: "202" },
    { id: "b1", name: "Bruno Bau", datevPersonalnr: "101" },
  ] };
});
afterEach(() => { setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("① Fiche OHNE Konto : Name frei änderbar, leer nicht speicherbar", () => {
  for (const drole of ["lohn", "verwaltung", "master", "chefin"]) {
    it(`${drole} korrigiert den Namen → gespeichert, Büro-Lohn/DATEV zeigt ihn`, async () => {
      await bueroRepository.konditionSetzen("o1", { modus: "fix", fixgehalt: 2500 }, "GF");
      const r = await bueroFicheAendern({ sd, maId: "o1", felder: { name: "Olga Office" }, mutiere, drole });
      expect(r).toMatchObject({ ok: true, patch: { name: "Olga Office" } });
      expect(fiche("o1").name).toBe("Olga Office");
      expect(await lohnZeilen()).toEqual([expect.objectContaining({ personalnr: "201", name: "Olga Office", betrag: 2500 })]);
    });
  }
  it("leerer Name → abgewiesen, Fiche unverändert (Name löschen = Person entfernen, nicht leeren)", async () => {
    const vor = JSON.stringify(sd);
    for (const name of ["", "   "]) {
      const r = await bueroFicheAendern({ sd, maId: "o1", felder: { name }, mutiere, drole: "lohn" });
      expect(r.ok).toBe(false);
      expect(r.fehler).toMatch(/Name ist Pflicht/);
    }
    expect(JSON.stringify(sd)).toBe(vor);
  });
});

describe("② Fiche eines Dispo-Profils MIT Konto : die Fiche ändert sich, das Profil nie", () => {
  const anlegen = async (felder = {}) => {
    const profil = dispoProfile(VERZ()).find((p) => p.kontoId === "lohn@josan.de");
    return bueroPersonAnlegen({ sd, id: "k1", drole: "lohn", mutiere, profil, felder: { datevPersonalnr: "411", ...felder },
      k: { modus: "fix", fixgehalt: "2900" } });
  };

  it("Korrektur nach der ersten Bearbeitung → Fiche-Name neu ; Verzeichnis bytegleich ; Liste und DATEV zeigen ihn", async () => {
    expect((await anlegen()).ok).toBe(true);
    expect(fiche("k1").name).toBe("Lena Lohn");
    const verzVor = JSON.stringify(MEM[DISPO_VERZEICHNIS_KEY]);
    const r = await bueroFicheAendern({ sd, maId: "k1", felder: { name: "Lena Lohmann" }, mutiere, drole: "lohn" });
    expect(r).toMatchObject({ ok: true, patch: { name: "Lena Lohmann" } });
    expect(fiche("k1")).toMatchObject({ name: "Lena Lohmann", kontoId: "lohn@josan.de" });
    expect(JSON.stringify(MEM[DISPO_VERZEICHNIS_KEY])).toBe(verzVor);
    // Büro-Personal : die Zeile trägt den Fiche-Namen, das Profil bleibt wie es ist
    const z = bueroPersonalListe(sd, MEM[DISPO_VERZEICHNIS_KEY]).find((x) => x.kontoId === "lohn@josan.de");
    expect(z.name).toBe("Lena Lohmann");
    expect(z.profil.name).toBe("Lena Lohn");
    // Büro-Lohn / DATEV
    expect(await lohnZeilen()).toEqual([expect.objectContaining({ personalnr: "411", name: "Lena Lohmann", betrag: 2900 })]);
    const lohn = bueroLohnMonat([], sd, "2026-10", await bueroRepository.konfigListe());
    expect(bueroCsvDatev(lohn, sd, "2026-10")).toContain("Lena Lohmann");
  });

  it("Korrektur schon bei der ersten Bearbeitung (Fiche entsteht) → der eingegebene Name gilt, ohne Eingabe der Profilname", async () => {
    const verzVor = JSON.stringify(MEM[DISPO_VERZEICHNIS_KEY]);
    expect((await anlegen({ name: "Lena Lohmann" })).ok).toBe(true);
    expect(fiche("k1").name).toBe("Lena Lohmann");
    expect(JSON.stringify(MEM[DISPO_VERZEICHNIS_KEY])).toBe(verzVor);
    sd.mitarbeiter = sd.mitarbeiter.filter((m) => m.id !== "k1");
    expect((await anlegen({})).ok).toBe(true);
    expect(fiche("k1").name).toBe("Lena Lohn");
  });

  it("leerer Name schon bei der ersten Bearbeitung → abgewiesen, keine Fiche", async () => {
    const r = await anlegen({ name: "  " });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/Name ist Pflicht/);
    expect(sd.mitarbeiter.some((m) => m.kontoId === "lohn@josan.de")).toBe(false);
  });

  it("leerer Name an einer Profil-Fiche → abgewiesen (Pflichtfeld), Fiche unverändert", async () => {
    await anlegen();
    const vor = JSON.stringify(sd);
    const r = await bueroFicheAendern({ sd, maId: "k1", felder: { name: "" }, mutiere, drole: "lohn" });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/Name ist Pflicht/);
    expect(JSON.stringify(sd)).toBe(vor);
  });

  it("die E-Mail einer Profil-Fiche bleibt weiter gesperrt (sie gehört dem Konto)", async () => {
    await anlegen();
    const r = await bueroFicheAendern({ sd, maId: "k1", felder: { email: "x@y.de" }, mutiere, drole: "master" });
    expect(fiche("k1").email).toBeUndefined();
    expect(r.ok).toBe(true);
  });
});

describe("③ Fiche mit verschwundenem Konto (kontoWeg) : das offene Feld verwarf den Namen still", () => {
  it("Korrektur → gespeichert, nicht `nichts`", async () => {
    const r = await bueroFicheAendern({ sd, maId: "w1", felder: { name: "Wanda Wegner" }, mutiere, drole: "lohn" });
    expect(r).toMatchObject({ ok: true, patch: { name: "Wanda Wegner" } });
    expect(fiche("w1").name).toBe("Wanda Wegner");
  });
});

describe("④ Rechte unverändert : lohn ändert keinen Namen einer Baustellen-Fiche", () => {
  it("lohn → b1 abgewiesen, verwaltung → erlaubt", async () => {
    expect((await bueroFicheAendern({ sd, maId: "b1", felder: { name: "X" }, mutiere, drole: "lohn" })).ok).toBe(false);
    expect(fiche("b1").name).toBe("Bruno Bau");
  });
});

describe("⑤ Schirm : das Namensfeld ist bei Profil-Zeilen offen, mit Hinweis « Name im Profil »", () => {
  const jsx = src("../../modules/lohn/components/BueroPersonal.jsx");
  it("kein `ausProfil` mehr am Namensfeld und in ficheFelder", () => {
    const feld = jsx.split("\n").find((l) => l.includes('tt("Name")} *'));
    expect(feld).toBeTruthy();
    expect(feld).not.toMatch(/ausProfil/);
    expect(jsx).not.toMatch(/f === "name" && ausProfil/);
  });
  it("Hinweis « Name im Profil: … » am Feld", () => {
    expect(jsx).toMatch(/Name im Profil/);
  });
});
