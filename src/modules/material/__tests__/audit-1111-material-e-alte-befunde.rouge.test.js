// ============================================================
//  AUDIT 1111 · MATERIAL — banc ROUGE des ANCIENS constats encore présents
//  sur la prod 32i @c15b37dde7 (section « Anciens audits » de
//  docs/AUDIT-1111/material.md). Réf de chaque constat dans le titre du cas.
//  Pas de DOM de test dans le dépôt : un écran se prouve par sa source.
//  Données inventées. Ce banc ne corrige rien.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository as R, MATERIAL_KEY } from "../repository.js";
import { wiederverwendung, lageVon } from "../bestandslage.js";
import { _resetDemo } from "../../notifications/repository.js";

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const MA = quelle("../components/MaterialMaBereich.jsx");
const SCAN = quelle("../components/MaterialScan.jsx");
const VERF = quelle("../components/MaterialVerfolgung.jsx");
const APP = quelle("../../../legacy/App.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager Test", rolle: "Material", drole: "material" });
});
afterEach(() => vi.useRealTimers());

describe("ALT · L06 §10 reste (BUGS-947, RAPPORT-L06) — la date de création d'un article du catalogue est stable", () => {
  it("deux lectures à 8 mois d'écart rendent la même createdAt", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-01T08:00:00Z"));
    const a = (await R.uebersicht()).inventar[0];
    vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
    const b = (await R.uebersicht()).inventar.find((x) => x.id === a.id);
    expect(b.createdAt).toBe(a.createdAt);
  });
});

describe("ALT · VT2609 material-1 (+ A9) — inventarFeld exige le droit material", () => {
  it("une écriture de champ sans rôle ni droit est refusée", async () => {
    MEM[MATERIAL_KEY] = { inventar: [{ id: "aud-x", name: "Aud-X", einheit: "Stück", bestand: 5, kategorie: "sonstiges" }],
      bewegungen: [], rueckgaben: [], verbrauch: [], audit: [] };
    let err = null;
    try { await R.inventarFeld("aud-x", "bestand", 500); } catch (e) { err = e; }
    expect(err, `bestand écrit : ${JSON.stringify(MEM[MATERIAL_KEY].inventar[0].bestand)}`).not.toBeNull();
  });
});

describe("ALT · VT2609 mitarbeiter-1 — la Teilannahme sans motif ne part pas au magasin", () => {
  it("la branche « teilweise » garde le motif avant uebergabeBestaetigen", () => {
    const i = MA.indexOf('data-wert="teilweise"');
    const zweig = MA.slice(i, MA.indexOf("uebergabeBestaetigen", i));
    expect(zweig).toMatch(/clean\(d\.notiz\)|!d\.notiz|notizFehler/);
  });
});

describe("ALT · VT2609 mitarbeiter-2 — « Alles annehmen » fermé par la photo dit pourquoi", () => {
  it("le title du bouton nomme la photo à vérifier", () => {
    const i = MA.indexOf('data-wert="voll"');
    const kopf = MA.slice(i, MA.indexOf("onClick", i));
    expect(kopf).toMatch(/title=\{[^}]*fotoGeprueft/);
  });
});

describe("ALT · VT2609 material-4 — le bandeau « ANNULLIERT » de l'onglet Woche ne compte que la semaine affichée", () => {
  it("stornoMat est filtré par la semaine", () => {
    const zeile = APP.split("\n").find((l) => l.includes("const stornoMat=useMemo("));
    expect(zeile).toMatch(/wi|woche|week|monday|KW/i);
  });
});

describe("ALT · VT2609 material-6 — le volet Überbestand reçoit une consommation sur 30 jours", () => {
  it("un fichier source produit verbrauch30 (sinon App.jsx passe toujours undefined)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("verbrauch30:"));
    expect(zeile).toBeTruthy();
    expect(zeile, "App.jsx relit a.verbrauch30 d'une fiche du catalogue qui ne le porte jamais").not.toMatch(/verbrauch30:a\.verbrauch30/);
  });
});

describe("ALT · VT2609 material-7 — wiederverwendung atteint ses rangs depuis l'écran", () => {
  it("une position annulée et une position de l'équipe passent avant le reste", () => {
    // Ce que MaterialLage.jsx:78 transmet : seulement { ...p, lage } — ni team, ni storniert, ni benutzt.
    const positionen = [
      { artikelId: "aud-k", name: "Aud-K", menge: 2, baustelle: "B0", status: "Ausgeliefert", team: true },
      { artikelId: "aud-k", name: "Aud-K", menge: 2, baustelle: "B1", status: "Storniert", storniert: true },
    ];
    const r = wiederverwendung({ artikelId: "aud-k", name: "Aud-K", menge: 9999 },
      { vorhanden: positionen.map((p) => ({ ...p, lage: p.lage || lageVon(p.status) })) });
    expect(JSON.stringify(r)).toMatch(/bereits beim Team|Stornierung/);
    const lage = quelle("../components/MaterialLage.jsx");
    expect(lage.slice(lage.indexOf("wiederverwendung("), lage.indexOf("}, [suche"))).toMatch(/team|storniert|benutzt/);
  });
});

describe("ALT · VT2609 material-9 — l'anti-double-scan survit au démontage de MaterialScan", () => {
  it("la mémoire du dernier scan n'est pas un useRef local", () => {
    expect(SCAN).not.toMatch(/const letzterScan = useRef\(/);
  });
});

describe("ALT · VT2609 material-13 — le mois clos se dit AVANT les boîtes de correction", () => {
  it("mengeKorrigieren juge le mois avant zahlUndGrund", () => {
    const i = VERF.indexOf("const mengeKorrigieren = async");
    const vor = VERF.slice(i, VERF.indexOf("zahlUndGrund(", i));
    expect(vor).toMatch(/[Mm]onat|istGeschlossen|abschluss/);
  });
});
