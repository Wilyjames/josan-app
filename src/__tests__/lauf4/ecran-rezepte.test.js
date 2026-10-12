// ============================================================
//  LAUF 4 · K9 · LES GABARITS DE RECETTE, PAR FAMILLE (Wortlaut 540, Wortlaut 541).
//
//  Question de K7, le 12.10 : un geste à porte sans recette propre, est-ce que
//  le joueur trouve ses pas ailleurs ? Oui, par SA FAMILLE, et ce banc garde
//  les trois règles qui empêchent un gabarit de cliquer au hasard :
//  l'appariement est nommé (famille exacte, ou une porte qu'UN SEUL gabarit
//  déclare), le gabarit dit ce qu'il exige du geste, et la preuve porte le
//  gabarit qui a joué. Le geste garde le dernier mot : ses propres pas
//  passent avant le gabarit.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { katalogLesen, pruefeRezept, rezeptFuerGeste, fehlendeWerte, REZEPTE_DIR } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { schritteFuer, schritteAufloesen } from "../../../scripts/v10/lauf4/ecran/schritte.mjs";
import { pruefeGesteAmSchirm } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { Spieler } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { KontextPool } from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";
const GABARIT = {
  familie: "rz-ma-schicht", schirm: "ma/plan", braucht: ["antwort"], toren: ["bestaetigungRepository.antwort"],
  schritte: [{ warte: "bestaetigung.zeile" }, { klick: "$eingabe.antwortAnker" }],
  anmerkung: "ancres relevées dans src/modules/bestaetigung/components/SchichtBestaetigung.jsx:114 et :120",
};
const GESTE = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03", tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" }, tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "bestaetigt", antwortAnker: "bestaetigung.ja" }, erwartet: { ergebnis: "ok" },
  rezept: { familie: "rz-ma-schicht" }, lesen: [], deckt: ["tor:bestaetigungRepository.antwort"], text: "M03 confirme",
};

function katalogMit(...gabarits) {
  const dir = mkdtempSync(join(tmpdir(), "lauf4-rezepte-"));
  for (const g of gabarits) writeFileSync(join(dir, `${g.familie}.json`), JSON.stringify(g));
  const k = katalogLesen(dir);
  rmSync(dir, { recursive: true, force: true });
  return k;
}

describe("LAUF 4 · K9 · les gabarits de recette, par famille", () => {
  it("① un gabarit dit sa famille, ses pas, et d'où viennent ses ancres", () => {
    expect(pruefeRezept(GABARIT, "rz-ma-schicht.json")).toEqual([]);
    expect(pruefeRezept({ ...GABARIT, anmerkung: undefined }).join()).toMatch(/anmerkung absente/);
    expect(pruefeRezept({ ...GABARIT, schritte: [] }).join()).toMatch(/schritte est une liste non vide/);
    expect(pruefeRezept({ ...GABARIT, familie: "Pas Une Famille" }).join()).toMatch(/familie invalide/);
    expect(pruefeRezept({ ...GABARIT, braucht: "antwort" }).join()).toMatch(/braucht est une liste/);
    expect(pruefeRezept(null).join()).toMatch(/n'est pas un objet/);
  });

  it("② le catalogue refuse un fichier mal nommé, un JSON illisible, une famille en double", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-rezepte-"));
    try {
      writeFileSync(join(dir, "rz-ma-schicht.json"), JSON.stringify(GABARIT));
      writeFileSync(join(dir, "autre-nom.json"), JSON.stringify({ ...GABARIT, familie: "rz-el-schicht" }));
      writeFileSync(join(dir, "casse.json"), "{ pas du json");
      writeFileSync(join(dir, "LISEZ-MOI.md"), "# ignoré");
      const k = katalogLesen(dir);
      expect([...k.rezepte.keys()]).toEqual(["rz-el-schicht", "rz-ma-schicht"]);
      expect(k.fehler.join(" | ")).toMatch(/autre-nom\.json : le fichier porte le nom de sa famille/);
      expect(k.fehler.join(" | ")).toMatch(/casse\.json : JSON illisible/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
    expect(katalogLesen(join(tmpdir(), "nulle-part-lauf4"))).toMatchObject({ fehler: [] });
    // le vrai dossier du dépôt : vide ou juste, jamais fautif
    expect(katalogLesen(REZEPTE_DIR).fehler).toEqual([]);
  });

  it("③ l'appariement est nommé : la famille exacte, ou une porte qu'un seul gabarit déclare", () => {
    const { rezepte } = katalogMit(GABARIT);
    expect(rezeptFuerGeste(GESTE, rezepte)).toMatchObject({ quelle: "katalog:rz-ma-schicht", fehlt: [] });
    // sans famille, la porte suffit si UN SEUL gabarit la déclare
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined }, rezepte).quelle).toMatch(/par la porte bestaetigungRepository\.antwort/);
    const deux = katalogMit(GABARIT, { ...GABARIT, familie: "rz-el-schicht" }).rezepte;
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined }, deux)).toBe(null);          // deux gabarits : on ne choisit pas
    // une famille nommée et inconnue ne tombe jamais sur un autre gabarit
    expect(rezeptFuerGeste({ ...GESTE, rezept: { familie: "rz-inconnue" } }, rezepte)).toBe(null);
    expect(rezeptFuerGeste(GESTE, new Map())).toBe(null);
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined, tor: null }, rezepte)).toBe(null);
  });

  it("④ le gabarit dit ce qu'il exige, et une valeur qui manque refuse le geste au lieu de jouer à moitié", () => {
    const { rezepte } = katalogMit(GABARIT);
    expect(fehlendeWerte(GABARIT, GESTE)).toEqual([]);
    expect(fehlendeWerte(GABARIT, { eingabe: { antwort: "" } })).toEqual(["antwort"]);
    expect(rezeptFuerGeste({ ...GESTE, eingabe: {} }, rezepte).fehlt).toEqual(["antwort"]);
    expect(pruefeGesteAmSchirm({ ...GESTE, eingabe: {} }, { katalog: rezepte }).join())
      .toMatch(/katalog:rz-ma-schicht exige des valeurs que le geste ne porte pas : antwort/);
    // et avec ses valeurs, le juge le tient pour jouable pour de bon
    expect(pruefeGesteAmSchirm(GESTE, { katalog: rezepte })).toEqual([]);
    // sans catalogue : le geste redevient « sans recette » (il ne nomme même pas d'ancre)
    expect(pruefeGesteAmSchirm(GESTE).join()).toMatch(/aucune recette.*aucune ancre n'est nommée/);
    expect(pruefeGesteAmSchirm({ ...GESTE, rezept: { familie: "rz-ma-schicht", anker: ["bestaetigung.ja"] } }).join()).toMatch(/recette à écrire.*famille rz-ma-schicht/);
  });

  it("⑤ les pas du geste passent avant le gabarit, et « $eingabe.… » se lit dans l'ancre", () => {
    const { rezepte } = katalogMit(GABARIT);
    const eigene = { ...GESTE, rezept: { familie: "rz-ma-schicht", schritte: [{ klick: "bestaetigung.nein" }] } };
    expect(schritteFuer(eigene, rezepte, rezeptFuerGeste)).toMatchObject({ quelle: "geste", schritte: [{ klick: "bestaetigung.nein" }] });
    const vom = schritteFuer(GESTE, rezepte, rezeptFuerGeste);
    expect(vom).toMatchObject({ quelle: "katalog:rz-ma-schicht", schirm: "ma/plan" });
    expect(schritteAufloesen(vom.schritte, GESTE.eingabe)).toEqual([{ warte: "bestaetigung.zeile" }, { klick: "bestaetigung.ja" }]);
    expect(schritteFuer({ ...GESTE, rezept: { familie: "x" } }, rezepte, rezeptFuerGeste)).toBe(null);
  });

  it("⑥ le joueur joue les pas du gabarit, et la preuve dit lequel a joué", async () => {
    const { rezepte } = katalogMit(GABARIT);
    const szenen = {
      "p-vt2609-m03": neueSzene({
        haus: false, maApp: true,
        anker: {
          "bestaetigung.zeile": [{ text: "VT2609-B05 06:00", attrs: { "data-status": "offen" } }],
          "bestaetigung.ja": [{ text: "✓", onClick: (sz) => { sz.anker["bestaetigung.zeile"][0].attrs["data-status"] = "bestaetigt"; } }],
        },
      }),
    };
    const browser = new FakeBrowser({ szenen });
    const fs = fakeStateFs({ "p-vt2609-m03": fakeState("p-vt2609-m03") });
    const spieler = new Spieler({ browser, basis: BASIS, dir: "/tmp/s", timeoutMs: 250, haltenMs: 0, log: () => {}, katalog: rezepte });
    spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/s", einrichten: (c, k) => spieler.einrichten(c, k), fs });
    const r = await spieler.geste({ ...GESTE, lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "bestaetigung.zeile", zustand: "bestaetigt" }] });
    expect(r.grund).toBe("");
    expect(r.statut).toBe("PASS");
    expect(r.lu.rezept).toBe("katalog:rz-ma-schicht");
    expect(browser.journal.filter((j) => j.tat === "click").map((j) => j.anker)).toEqual(["bestaetigung.ja"]);
    await spieler.pool.alleSchliessen();
    // sans la valeur que le gabarit exige, rien n'est joué
    const b2 = new FakeBrowser({ szenen });
    const s2 = new Spieler({ browser: b2, basis: BASIS, dir: "/tmp/s", timeoutMs: 250, haltenMs: 0, log: () => {}, katalog: rezepte });
    s2.pool = new KontextPool({ browser: b2, basisUrl: BASIS, dir: "/tmp/s", einrichten: (c, k) => s2.einrichten(c, k), fs });
    const r2 = await s2.geste({ ...GESTE, eingabe: { antwortAnker: "bestaetigung.ja" } });
    expect([r2.statut, r2.ursache]).toEqual(["BLOCKED", "rezept"]);
    expect(r2.grund).toMatch(/exige des valeurs que le geste ne porte pas : antwort/);
    expect(b2.journal.map((j) => j.tat)).not.toContain("click");
    await s2.pool.alleSchliessen();
  });
});
