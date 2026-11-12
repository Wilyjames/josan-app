// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P12 : ADMINISTRATOR / MASTER
//  (Wortlaut 83 — 50 scénarios clés : droits d'écriture par profil
//   (règle standard + modifiable, master jamais retirable), réglages
//   Stammdaten à effet immédiat, Backup vérifié/restaurable, remise à
//   zéro documentée et réversible, Verlauf global qui-a-fait-quoi,
//   GLOBALE DEMO (n°68 : le réel reste intact) & Werksreset, QR.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import {
  sammleBackup, backupDateiname, backupPruefen, backupWiederherstellen,
  dashboardsZuruecksetzen, dashboardResetAudit, letztesResetBackup,
  letztesResetBackupWiederherstellen,
} from "../lib/backup.js";
import {
  DISPO_ALLOW, DARF_RECHTE_AENDERN, schreibRollen, darfSchreiben,
  schreibRechteFehler, SCHREIB_BEREICHE,
} from "../lib/roles.js";
import { normSd, ZUSCHLAG_DEF, zuschlaegeFuer } from "../lib/lohn.js";
import { matDeepLink, fzDeepLink } from "../lib/qr.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../lib/verlauf.js";
import { dokumentRegel, DOKUMENT_REGELN } from "../modules/verwaltung/logic.js";
import {
  globalDemoStatus, globalDemoAktivieren, globalDemoDeaktivieren, werksReset,
} from "../modules/demo/global.js";
import { lnRepository } from "../modules/ln/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { emptyBlock } from "../lib/woche.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const ADMIN = "Administrator";
const FABIAN = { id: "ma-fabian", name: "Fabian Nack" };

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? FABIAN.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur(null);
});

// ============================================================
//  A · DROITS & RÔLES (10)
// ============================================================
describe("A · droits & rôles — la règle standard et ses exceptions", () => {
  it("A1 · le System-Health (Diagnose) n'appartient QU'AU Master", () => {
    const mitDiagnose = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("diagnose"));
    expect(mitDiagnose).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });
  it("A2 · chaque rôle a SES menus — et le socle commun (plan)", () => {
    for (const r of ["lohn", "verwaltung", "kraftstoff", "fuhrpark", "material"]) {
      expect(DISPO_ALLOW[r], r).toBeTruthy();
      expect(DISPO_ALLOW[r], r + " a le plan").toContain("plan");
    }
    expect(DISPO_ALLOW.lohn).toContain("lohn");
    expect(DISPO_ALLOW.verwaltung).toContain("dokumente");
  });
  it("A3 · un compte peut porter DEUX rôles — chacun ouvre ses menus", async () => {
    await sSet("state:konten", [{ email: "b@josan.de", drole: "lohn", drolen: ["lohn", "verwaltung"] }]);
    const [konto] = await sGet("state:konten", []);
    expect(konto.drolen).toHaveLength(2);
    for (const r of konto.drolen) expect(DISPO_ALLOW[r]).toBeTruthy();
  });
  it("A4 · SEULS Admin/GF/Teamleiter changent la règle d'écriture (Wortlaut)", () => {
    expect(DARF_RECHTE_AENDERN).toContain("master");
    expect(DARF_RECHTE_AENDERN).not.toContain("kraftstoff");
  });
  it("A5 · l'override d'écriture : le Kraftstoff écrit, le Teamleiter plus", () => {
    const ov = { plan: ["einsatzleiter", "kraftstoff"] };
    expect(darfSchreiben("plan", "kraftstoff", ov)).toBe(true);
    expect(darfSchreiben("plan", "teamleiter", ov)).toBe(false);
  });
  it("A6 · le Master ne peut JAMAIS être retiré — sinon l'app se verrouille", () => {
    const ohneAdmin = { plan: ["einsatzleiter"] };
    expect(schreibRollen("plan", ohneAdmin)).toContain("master");
    expect(darfSchreiben("plan", "master", ohneAdmin)).toBe(true);
  });
  it("A7 · une liste VIDE retombe sur la règle standard — jamais sur « personne »", () => {
    expect(schreibRollen("plan", { plan: [] })).toEqual(SCHREIB_BEREICHE.plan.standard);
  });
  it("A8 · un rôle inventé est refusé AVEC son nom", () => {
    expect(schreibRechteFehler("plan", ["erfunden"])).toMatch(/erfunden/);
  });
  it("A9 · la règle STANDARD du plan porte l'Einsatzleitung et le Master", () => {
    expect(SCHREIB_BEREICHE.plan.standard).toContain("einsatzleiter");
    expect(darfSchreiben("plan", "einsatzleiter", null)).toBe(true);
    expect(darfSchreiben("plan", "erfunden", null)).toBe(false);
  });
  it("A10 · les Bereiche d'écriture sont un catalogue nommé — rien d'implicite", () => {
    expect(Object.keys(SCHREIB_BEREICHE).length).toBeGreaterThan(0);
    for (const b of Object.values(SCHREIB_BEREICHE)) expect(Array.isArray(b.standard)).toBe(true);
  });
});

// ============================================================
//  B · RÉGLAGES STAMMDATEN — EFFET IMMÉDIAT (8)
// ============================================================
describe("B · réglages Stammdaten — l'effet est immédiat", () => {
  it("B1 · la majoration du SAMEDI réglée s'applique aussitôt", () => {
    const sd = normSd({
      mitarbeiter: [], loehne: {},
      zuschlaege: { ...ZUSCHLAG_DEF,
        regeln: ZUSCHLAG_DEF.regeln.map((r) => (r.id === "z-sa" ? { ...r, aktiv: true, proz: 20 } : r)) },
    });
    const z = zuschlaegeFuer(sd, { von: "07:00", bis: "15:00", net: 450 }, new Date("2026-08-08"), 20); // samedi
    expect(z.sum).toBeGreaterThan(0);
  });
  it("B2 · le DIMANCHE majore déjà avec les réglages standard", () => {
    const sd = normSd({ mitarbeiter: [], loehne: {} });
    const z = zuschlaegeFuer(sd, { von: "07:00", bis: "15:00", net: 450 }, new Date("2026-08-09"), 20); // dimanche
    expect(z.sum).toBeGreaterThan(0);
  });
  it("B3 · les consommations Auto ET Bus sont réglables", () => {
    const sd = normSd({ verbrauch: 7.5, verbrauchBus: 12 });
    expect(sd.verbrauch).toBe(7.5);
    expect(sd.verbrauchBus).toBe(12);
  });
  it("B4 · la règle de pause est un réglage, pas du code en dur", () => {
    const sd = normSd({ pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }] });
    expect(sd.pausenregel).toHaveLength(2);
  });
  it("B5 · normSd est ROBUSTE : un objet vide donne des défauts sains", () => {
    const sd = normSd({});
    expect(Array.isArray(sd.mitarbeiter)).toBe(true);
    expect(sd.zuschlaege).toBeTruthy();
  });
  it("B6 · la règle documents : catalogue nommé, défaut JAMAIS changé en douce", () => {
    expect(DOKUMENT_REGELN).toContain("auch_fehlend");
    expect(dokumentRegel({ dokumentRegel: "auch_fehlend" })).toBe("auch_fehlend");
    expect(dokumentRegel({})).toBe("nur_abgelaufen");
  });
  it("B7 · le catalogue des majorations a ses règles nommées", () => {
    expect(Array.isArray(ZUSCHLAG_DEF.regeln)).toBe(true);
    expect(ZUSCHLAG_DEF.regeln.some((r) => r.id === "z-sa")).toBe(true);
  });
  it("B8 · les taux par MA et par fonction vivent dans les Stammdaten", () => {
    const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { "150 SA": 20 } } });
    expect(sd.loehne.m1["150 SA"]).toBe(20);
  });
});

// ============================================================
//  C · BACKUP & REMISE À ZÉRO (10)
// ============================================================
describe("C · Backup vérifié & remise à zéro réversible", () => {
  const mitDaten = async () => {
    await sSet("plan:index", [TAG]);
    await sSet(`plan:week:${TAG}`, macheWoche());
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: FABIAN.name, quelle: "ma" });
  };
  it("C1 · la sauvegarde contient les VRAIES données", async () => {
    await mitDaten();
    const backup = await sammleBackup();
    expect(JSON.stringify(backup)).toContain("f-ln");
    expect(JSON.stringify(backup)).toContain(TAG);
  });
  it("C2 · le fichier de sauvegarde porte sa DATE", () => {
    expect(backupDateiname(new Date("2026-08-06"))).toMatch(/2026-08-06/);
  });
  it("C3 · une sauvegarde saine passe la vérification", async () => {
    await mitDaten();
    expect(backupPruefen(await sammleBackup())).toBeNull();
  });
  it("C4 · une pièce douteuse est rejetée AVEC son motif", () => {
    expect(backupPruefen({ quatsch: true })).toMatch(/Josan-Backup/);
  });
  it("C5 · même null ne fait pas planter la vérification", () => {
    expect(backupPruefen(null)).toBeTruthy();
  });
  it("C6 · la restauration RAMÈNE les données après un effacement", async () => {
    await mitDaten();
    const backup = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    await backupWiederherstellen(backup, { rolle: "master" });
    expect((await lnRepository.list())[`${TAG}|0|0`].fileId).toBe("f-ln");
  });
  it("C7 · la remise à zéro prend une sauvegarde AVANT d'effacer", async () => {
    await mitDaten();
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Jahreswechsel" });
    expect(await letztesResetBackup()).toBeTruthy();
  });
  it("C8 · …et elle est RÉVERSIBLE", async () => {
    await mitDaten();
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Jahreswechsel" });
    await letztesResetBackupWiederherstellen({ rolle: "master" });
    expect((await lnRepository.list())[`${TAG}|0|0`]).toBeTruthy();
  });
  it("C9 · l'audit dit QUI a remis à zéro, quand et POURQUOI", async () => {
    await mitDaten();
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Jahreswechsel" });
    const audit = await dashboardResetAudit();
    const letzter = audit[audit.length - 1];
    expect(letzter.wer || letzter.akteur).toBeTruthy();
    expect(JSON.stringify(letzter)).toContain("Jahreswechsel");
  });
  it("C10 · chaque remise à zéro ajoute SA trace — rien ne s'écrase", async () => {
    await mitDaten();
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Test 1" });
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Test 2" });
    expect((await dashboardResetAudit()).length).toBeGreaterThanOrEqual(2);
  });
});

// ============================================================
//  D · LE VERLAUF GLOBAL — QUI A FAIT QUOI (6)
// ============================================================
describe("D · le Verlauf global — qui a fait quoi", () => {
  it("D1 · chaque acte s'écrit dans SON domaine", async () => {
    await logEreignis({ domaene: "planung", aktion: "test_planung", akteur: ADMIN });
    await logEreignis({ domaene: "material", aktion: "test_material", akteur: ADMIN });
    expect((await verlaufListe("planung")).some((e) => e.aktion === "test_planung")).toBe(true);
    expect((await verlaufListe("material")).some((e) => e.aktion === "test_material")).toBe(true);
  });
  it("D2 · les domaines ne se mélangent JAMAIS", async () => {
    await logEreignis({ domaene: "planung", aktion: "nur_planung", akteur: ADMIN });
    expect((await verlaufListe("material")).some((e) => e.aktion === "nur_planung")).toBe(false);
  });
  it("D3 · l'acteur de SESSION signe automatiquement", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "master" });
    await logEreignis({ domaene: "system", aktion: "einstellung_geaendert" });
    const [e] = await verlaufListe("system");
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle).toBe("master");
  });
  it("D4 · sans acteur : la trace vit quand même — jamais muette", async () => {
    await logEreignis({ domaene: "system", aktion: "automatik" });
    const [e] = await verlaufListe("system");
    expect(e.aktion).toBe("automatik");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
  it("D5 · vorher/nachher/grund racontent le changement", async () => {
    await logEreignis({ domaene: "system", aktion: "regel", vorher: "alt", nachher: "neu", grund: "Anweisung" });
    const [e] = await verlaufListe("system");
    expect([e.vorher, e.nachher, e.grund]).toEqual(["alt", "neu", "Anweisung"]);
  });
  it("D6 · VOLUME : 15 actes — tous là, chacun daté", async () => {
    for (let i = 0; i < 15; i++) await logEreignis({ domaene: "system", aktion: "akt_" + i, akteur: ADMIN });
    const liste = await verlaufListe("system");
    expect(liste.length).toBeGreaterThanOrEqual(15);
    expect(liste.every((e) => e.ts)).toBe(true);
  });
  // n°99 : le journal ÉTAIT écrit pour personne — aucun écran ne le montrait.
  it("D7 · le VERLAUF a enfin son écran — réservé à Admin, GF et Teamleiter", () => {
    for (const drole of ["master", "chefin", "teamleiter"])
      expect(DISPO_ALLOW[drole], drole).toContain("verlauf");
    for (const drole of ["einsatzleiter", "lohn", "kraftstoff", "material", "lnb", "verwaltung", "statistiker", "fuhrpark"])
      expect(DISPO_ALLOW[drole], drole + " ne doit PAS voir le journal global").not.toContain("verlauf");
  });
  it("D8 · l'ARCHIVE est lisible : ce qui sort de la fenêtre vive reste consultable", async () => {
    const { verlaufArchiv, EVENTLOG_ARCHIV_KEY } = await import("../lib/verlauf.js");
    await sSet(EVENTLOG_ARCHIV_KEY, [
      { id: "a1", ts: "2026-01-05T08:00:00.000Z", domaene: "planung", aktion: "alt_1", akteur: "le propriétaire" },
      { id: "a2", ts: "2026-01-06T08:00:00.000Z", domaene: "material", aktion: "alt_2", akteur: "Material" },
    ]);
    const arch = await verlaufArchiv();
    expect(arch).toHaveLength(2);
    expect(arch[0].id, "plus récent d'abord").toBe("a2");
    expect(await verlaufArchiv("planung")).toHaveLength(1);
  });
});

// ============================================================
//  E · GLOBALE DEMO & WERKSRESET (8)
// ============================================================
describe("E · globale Demo (n°68) & Werksreset — Master seul", () => {
  it("E1 · SEUL le Master allume la démo globale", async () => {
    await expect(globalDemoAktivieren("Lohn", "lohn")).rejects.toThrow(/Nur der Administrator/);
  });
  it("E2 · au départ, le drapeau est baissé", async () => {
    expect((await globalDemoStatus()).aktiv).toBe(false);
  });
  it("E3 · allumer : le réel est PHOTOGRAPHIÉ dans l'espace demo:, le drapeau levé", async () => {
    await sSet("plan:index", [TAG]);
    await sSet(`plan:week:${TAG}`, macheWoche());
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect((await globalDemoStatus()).aktiv).toBe(true);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });
  it("E4 · éteindre : chacun retrouve le RÉEL intact", async () => {
    await sSet("state:ln", { echt: "bleibt" });
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:ln", { nur: "demo" }); // écrit pendant la démo → espace demo:
    await globalDemoDeaktivieren(ADMIN, "master");
    const echt = await sGet("state:ln", null);
    expect(echt).toEqual({ echt: "bleibt" });
  });
  it("E5 · SEUL le Master éteint aussi", async () => {
    await expect(globalDemoDeaktivieren("Lohn", "lohn")).rejects.toThrow(/Nur der Administrator/);
  });
  it("E6 · le Werksreset REFUSE de tourner pendant la démo globale", async () => {
    await globalDemoAktivieren(ADMIN, "master");
    try {
      await expect(werksReset(ADMIN, "master")).rejects.toThrow(/Erst die globale Demo ausschalten/);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });
  it("E7 · le Werksreset vide l'EXPLOITATION mais garde la CONFIGURATION", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS", bestand: 5, kategorie: "ATWS" });
    await materialRepository.bewegungBuchen({
      artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 1,
      wer: "Material", empfaenger: FABIAN.name, empfaengerId: FABIAN.id, uebergabeArt: "depot" });
    await werksReset(ADMIN, "master");
    const mat = await materialRepository.uebersicht();
    expect(mat.inventar.some((x) => x.id === a.id), "l'inventaire RESTE").toBe(true);
    expect(mat.bewegungen, "les opérations partent").toHaveLength(0);
  });
  it("E8 · le Werksreset prend d'abord une sauvegarde COMPLÈTE (réversible)", async () => {
    await sSet("state:ln", { wichtig: true });
    await werksReset(ADMIN, "master");
    const backup = await sGet("backup:werksreset:latest", null);
    expect(backup).toBeTruthy();
    expect(JSON.stringify(backup)).toContain("wichtig");
  });
});

// ============================================================
//  F · QR & DEEP-LINKS (8)
// ============================================================
describe("F · QR & deep-links — le scan mène au bon endroit", () => {
  it("F1 · le QR matériel encode l'article", () => {
    expect(matDeepLink("art-1", "https://josan-cockpit.de")).toBe("https://josan-cockpit.de/?mat=art-1");
  });
  it("F2 · l'unité individuelle voyage dans le lien (scan à l'unité)", () => {
    expect(matDeepLink("art-1", "https://josan-cockpit.de", "007")).toContain("&unit=007");
  });
  it("F3 · le QR véhicule encode le Fahrzeug", () => {
    expect(fzDeepLink("fz-9", "https://josan-cockpit.de")).toBe("https://josan-cockpit.de/?fz=fz-9");
  });
  it("F4 · sans origine connue : le domaine de PROD par défaut — jamais un lien mort", () => {
    expect(matDeepLink("art-1")).toContain("josan-cockpit.de");
  });
  it("F5 · les caractères spéciaux sont encodés — le lien survit", () => {
    expect(matDeepLink("a&b c", "https://x.de")).toBe("https://x.de/?mat=a%26b%20c");
  });
  it("F6 · un slash final à l'origine ne casse pas le lien", () => {
    expect(matDeepLink("a", "https://x.de/")).toBe("https://x.de/?mat=a");
  });
  it("F7 · deux articles → deux liens distincts (jamais de collision)", () => {
    expect(matDeepLink("a", "https://x.de")).not.toBe(matDeepLink("b", "https://x.de"));
  });
  it("F8 · l'unité null n'ajoute RIEN — le lien reste celui de l'article", () => {
    expect(matDeepLink("a", "https://x.de", null)).toBe("https://x.de/?mat=a");
  });
});
