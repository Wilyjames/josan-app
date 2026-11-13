// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 523 ① : LE DOSSIER KRAFTSTOFF
//  PAR MITARBEITER, ARCHIVÉ PAR SEMAINE AVEC SON ESTIMATION ; chaque semaine
//  passée est FIGÉE, la semaine en cours vit. Données fictives (MA-A, MA-B).
//  Rouge avant (module et porte absents), vert après. Interrupteur AUS
//  read_from["kraftstoff:wochen_archiv"].
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";

const W45 = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
const W46 = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const W47 = { tag: "16.11-22.11.26", monday: "2026-11-16", blocks: [] };
const zeile = (maId, name, eur, ausgezahlt) => ({ maId, name,
  verbrauch: { l100: 7.5, quelle: "fahrzeug", fahrzeug: "Fz 1" },
  schaetzung: { fahrten: 2, offen: 0, vollstaendig: true, km: 120, liter: 9, eur, grund: "" },
  ausgezahlt, ohneAuto: 0, rest: 1.5, restOhneBeleg: [], restSchaetzung: eur - ausgezahlt,
  abweichungPz: 10, ueberSchwelle: false, ohnePlan: false,
  ausserhalb: { materialabholung: 5, werkstatt: 0, buero: 0, sonstiges: 0, summe: 5 } });
const live = (week, zeilen) => ({ weekTag: week.tag, tage: [], schwelle: 20, zeilen });

const mod = () => import("../../modules/kraftstoff/wochenArchiv.js");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("523 ① · la règle pure (wochenArchiv.js)", () => {
  it("① une semaine passée se fige telle que calculée (estimation, décaissé, reste, écart, hors plan par motif)", async () => {
    const { archivEintraege } = await mod();
    const [e] = archivEintraege(live(W45, [zeile("ma-a", "MA-A", 30, 25)]), { week: W45, von: "Profil K", am: "2026-11-10T08:00:00Z" });
    expect(e).toMatchObject({ weekTag: W45.tag, ersterTag: "2026-11-02", maId: "ma-a", ausgezahlt: 25, rest: 1.5, restSchaetzung: 5,
      abweichungPz: 10, eingefrorenVon: "Profil K", eingefrorenAm: "2026-11-10T08:00:00Z" });
    expect(e.schaetzung).toMatchObject({ eur: 30, km: 120, liter: 9, vollstaendig: true });
    expect(e.ausserhalb).toMatchObject({ materialabholung: 5, summe: 5 });
  });
  it("② la porte refuse : interrupteur AUS, semaine qui court, semaine déjà archivée", async () => {
    const { archivierenFehler, ARCHIV_FEHLER } = await mod();
    const w = live(W45, []);
    expect(archivierenFehler({ an: false, week: W45, woche: w, heuteIso: "2026-11-12" })).toBe(ARCHIV_FEHLER.aus);
    expect(archivierenFehler({ an: true, week: W46, woche: live(W46, []), heuteIso: "2026-11-12" })).toBe(ARCHIV_FEHLER.laeuft);
    expect(archivierenFehler({ an: true, week: W45, woche: w, heuteIso: "2026-11-12", archiv: [{ weekTag: W45.tag }] })).toBe(ARCHIV_FEHLER.schonArchiviert);
    expect(archivierenFehler({ an: true, week: W45, woche: w, heuteIso: "2026-11-12" })).toBeNull();
  });
  it("③ le dossier : archivée lue dans l'archive (jamais recalculée), en cours vivante, passée non figée dite comme telle", async () => {
    const { archivEintraege, dossierDesMitarbeiters, ARCHIV_STAND } = await mod();
    const archiv = archivEintraege(live(W45, [zeile("ma-a", "MA-A", 30, 25)]), { week: W45, am: "2026-11-10T08:00:00Z" });
    // le plan de KW45 a changé depuis : le calcul du jour dirait 99 €, l'archive garde 30 €
    const d = dossierDesMitarbeiters({ maId: "ma-a", weeks: [W45, W46, W47], heuteIso: "2026-11-17", archiv,
      live: [live(W45, [zeile("ma-a", "MA-A", 99, 25)]), live(W46, [zeile("ma-a", "MA-A", 40, 10)]), live(W47, [zeile("ma-a", "MA-A", 50, 0)])] });
    expect(d.map((r) => [r.weekTag, r.stand])).toEqual([
      [W47.tag, ARCHIV_STAND.LAUFEND], [W46.tag, ARCHIV_STAND.OFFEN], [W45.tag, ARCHIV_STAND.ARCHIVIERT]]);
    expect(d[2].zeile.schaetzung.eur).toBe(30);
  });
  it("④ un MA ne voit que ses lignes ; une semaine archivée sans plan chargé reste lisible", async () => {
    const { archivEintraege, dossierDesMitarbeiters } = await mod();
    const archiv = archivEintraege(live(W45, [zeile("ma-a", "MA-A", 30, 25), zeile("ma-b", "MA-B", 12, 12)]), { week: W45 });
    const d = dossierDesMitarbeiters({ maId: "ma-b", archiv });
    expect(d).toHaveLength(1);
    expect(d[0].zeile.maId).toBe("ma-b");
  });
  it("⑤ à archiver : les semaines passées sans archive seulement", async () => {
    const { zuArchivieren } = await mod();
    expect(zuArchivieren([W45, W46, W47], [{ weekTag: W45.tag }], "2026-11-17").map((w) => w.tag)).toEqual([W46.tag]);
  });
});

describe("523 ① · la porte du magasin (state:fuelreq, file sérialisée)", () => {
  const repo = async () => (await import("../../modules/kraftstoff/repository.js")).kraftstoffRepository;
  it("⑥ le Kraftstoff-Manager archive une semaine passée ; elle est relue figée ; la seconde fois rend la semaine figée sans rien écrire", async () => {   // ÉPINGLE RÉÉCRITE ET DÉCLARÉE (36, IDEMPOTENCE I1 → vert) : le rejeu ne refuse plus, il rend la pièce déjà écrite
    const r = await repo();
    expect(await r.wochenArchiv()).toEqual([]);
    const woche = live(W45, [zeile("ma-a", "MA-A", 30, 25)]);
    await r.wocheArchivieren({ week: W45, woche, heuteIso: "2026-11-12", akteur: "Profil K", rolle: "kraftstoff", an: true });
    const a = await r.wochenArchiv();
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ weekTag: W45.tag, maId: "ma-a", ausgezahlt: 25, eingefrorenVon: "Profil K" });
    const zweite = await r.wocheArchivieren({ week: W45, woche: live(W45, [zeile("ma-a", "MA-A", 99, 25)]), heuteIso: "2026-11-12", rolle: "kraftstoff", an: true });
    expect(zweite).toEqual(a);                                   // la pièce déjà écrite, relue au magasin
    expect(await r.wochenArchiv()).toHaveLength(1);             // aucun second ajout
    expect((await r.wochenArchiv())[0].schaetzung.eur).toBe(30);
  });
  it("⑦ refus : interrupteur AUS (rien n'est écrit), semaine en cours, profil sans droit Kraftstoff", async () => {
    const r = await repo();
    const woche = live(W45, [zeile("ma-a", "MA-A", 30, 25)]);
    await expect(r.wocheArchivieren({ week: W45, woche, heuteIso: "2026-11-12", rolle: "kraftstoff", an: false })).rejects.toThrow(/nicht eingeschaltet/);
    await expect(r.wocheArchivieren({ week: W46, woche: live(W46, []), heuteIso: "2026-11-12", rolle: "kraftstoff", an: true })).rejects.toThrow(/läuft noch/);
    await expect(r.wocheArchivieren({ week: W45, woche, heuteIso: "2026-11-12", rolle: "material", an: true })).rejects.toThrow(/Schreibrecht/);
    expect(await r.wochenArchiv()).toEqual([]);
  });
  it("⑧ l'interrupteur se lit sur read_from (AUS par défaut)", async () => {
    const { wochenArchivAn, WOCHEN_ARCHIV_SCHALTER } = await mod();
    expect(WOCHEN_ARCHIV_SCHALTER).toBe("kraftstoff:wochen_archiv");
    expect(wochenArchivAn({})).toBe(false);
    expect(wochenArchivAn({ "kraftstoff:wochen_archiv": "ein" })).toBe(false);
    expect(wochenArchivAn({ "kraftstoff:wochen_archiv": "an" })).toBe(true);
  });
});

describe("523 ① · les écrans (Leitung et Mitarbeiter), éteints par défaut", () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("⑨ le Leitstand monte le dossier dans l'onglet Verbrauch ; le MA (profil et téléphone) monte ses semaines", () => {
    expect(src("../../modules/kraftstoff/components/KraftstoffLeitstand.jsx")).toMatch(/seg === "verbrauch" && <KraftstoffDossier /);
    expect(src("../../modules/kraftstoff/components/VerbrauchMeineWoche.jsx")).toMatch(/<MeineKraftstoffWochen me=\{me\}/);
    expect(src("../../modules/maB3/TankMa.jsx")).toMatch(/\{woche\}\{wochenArchiv\}/);
  });
  it("⑩ AUS : les deux pièces rendent null", async () => {
    const K = await import("../../modules/kraftstoff/components/KraftstoffDossier.jsx");
    expect(K.default({ an: false })).toBeNull();
    expect(K.MeineKraftstoffWochen({ an: false })).toBeNull();
  });
});
