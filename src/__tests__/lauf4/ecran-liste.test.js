// ============================================================
//  LAUF 4 · ÉCRAN · LA LISTE MINIMALE ET SON PASSAGE AU JOUEUR.
//
//  couverture-minimale.mjs choisit les gestes jouables à l'écran qui couvrent
//  chaque cellule du registre et chaque fonction au moins une fois, avec
//  leurs dépendances `nach` ; le joueur (spielen.mjs) prend cette liste par
//  `--liste <fichier>`. Ce banc garde : le choix (redondant écarté,
//  dépendance incluse, dépendance non jouable exclue et nommée), la lecture
//  des deux formes de liste, et le filtre du joueur.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { berechne, markdown } from "../../../scripts/v10/lauf4/ecran/couverture-minimale.mjs";
import { listeIds, gestenFilter } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { ankerTabelleAus, ankerImServi, ankerNamen, aktionsAnkerFehlend, codeServiLesen, codeServiRev } from "../../../scripts/v10/lauf4/ecran/code-servi.mjs";

const T = "2026-11-26";
const L = (id, uhr, extra = {}) => ({
  id: `${T}|${id}`, tag: T, uhr: `${T}T${uhr}`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null,
  lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "plan-woche" }],
  erwartet: { ergebnis: "ok" }, text: id, ...extra,
});

function mitDrehbuch(gesten, fn) {
  const d = mkdtempSync(join(tmpdir(), "ecran-liste-"));
  try {
    writeFileSync(join(d, `${T}.v3.json`), JSON.stringify({ tag: T, quelle: "v3", gesten }));
    return fn(d);
  } finally { rmSync(d, { recursive: true, force: true }); }
}

const gateSweep = { tore: [{ porte: "r.lesen", schreibend: false }, { porte: "r.zwei", schreibend: false }, { porte: "w.schreiben", schreibend: true }] };
const seiten = { zeilen: [{ anker: "f1" }, { anker: "f2" }, { anker: "f3" }, { anker: "f4" }] };

describe("LAUF 4 · écran · couverture minimale", () => {
  const r = mitDrehbuch([
    L("a", "08:00", { deckt: ["tor:r.lesen", "funktion:BE|x|f1"] }),
    L("b", "09:00", { deckt: ["tor:r.lesen"] }),                                    // redondant avec a
    L("c", "10:00", { deckt: ["funktion:BE|x|f2"], nach: [`${T}|a`] }),
    L("d", "11:00", { deckt: ["tor:r.zwei"], ecran: { spielbar: false, motif: "test" } }),
    L("e", "12:00", { deckt: ["funktion:BE|x|f3"], nach: [`${T}|d`] }),            // dépend d'un non jouable
  ], (d) => berechne({ drehbuch: d, gateSweep, seiten, katalog: new Map() }));

  it("① garde a (couvre et porte c), écarte b (redondant) et e (dépendance non jouable), dans l'ordre du jour", () => {
    expect(r.drehbuch).toMatchObject({ gesten: 5, schemaFehler: 0, jouables: 4, utiles: 3 });
    expect(r.jours).toEqual({ [T]: [`${T}|a`, `${T}|c`] });
    expect(r.total).toBe(2);
    expect(r.estimationMinutes).toBe(2);
  });

  it("② compte les cellules et les fonctions, et nomme la cause de chaque élément non couvrable", () => {
    expect(r.cellules).toMatchObject({ total: 33, couvrables: 11, couvertesParLaListe: 11 });
    expect(r.cellules.nonCouvrables.parCause).toEqual({
      "aucun geste jouable à l'écran (écarté par le Drehbuch, ecran.spielbar=false)": 11,
      "aucun geste du Drehbuch ne nomme ce contrôle de cette porte d'écriture": 11,
    });
    expect(r.fonctions).toMatchObject({ total: 4, couvrables: 2, couvertesParLaListe: 2 });
    const f3 = r.fonctions.nonCouvrables.liste.find((x) => x.anker === "f3");
    expect(f3.cause).toContain(`dépend le même jour de ${T}|d, non jouable`);
    expect(markdown(r)).toContain("**2 gestes**");
  });
});

describe("LAUF 4 · écran · --liste du joueur", () => {
  const datei = { jours: { [T]: [`${T}|a`, `${T}|c`], "2026-11-27": ["2026-11-27|x"] } };

  it("③ lit l'objet de couverture-minimale (jours) et un simple tableau d'ids, jour par jour", () => {
    expect([...listeIds(datei, T)]).toEqual([`${T}|a`, `${T}|c`]);
    expect(listeIds(datei, "2026-11-28").size).toBe(0);
    expect([...listeIds([`${T}|a`, "2026-11-27|x"], T)]).toEqual([`${T}|a`]);
    expect(() => listeIds({ autre: 1 }, T)).toThrow(/tableau d'ids/);
    expect(() => listeIds({ jours: { [T]: "x" } }, T)).toThrow(/n'est pas une liste/);
  });

  it("④ le filtre ne laisse passer que les ids de la liste, et se combine avec --nur et --profil", () => {
    const liste = listeIds(datei, T);
    const a = L("a", "08:00", { deckt: ["tor:r.lesen"] });
    const b = L("b", "09:00", { deckt: ["tor:r.lesen"] });
    expect(gestenFilter({ liste })(a)).toBe(true);
    expect(gestenFilter({ liste })(b)).toBe(false);
    expect(gestenFilter({ liste, nur: "|b" })(a)).toBe(false);
    expect(gestenFilter({ liste, profil: "lohn" })(a)).toBe(false);
    expect(gestenFilter({})(b)).toBe(true);
  });
});

describe("26.11 · la couverture minimale ne choisit que des gestes dont l'ancre d'action est dans le code SERVI", () => {
  const tabelle = { ...ankerTabelleAus(`
    <button data-anker="kondition.aktionen">x</button>
    <div data-anker={"ma-chat.fil." + f.konvId} />
    <i data-anker={\`material.verfolgung-tab-\${t}\`} />`), rev: "prod" };

  it("littéral, concaténation et template comptent ; un nom de la seule branche, non", () => {
    expect(ankerImServi("kondition.aktionen", tabelle)).toBe(true);
    expect(ankerImServi("ma-chat.fil.b_23-11-29-11-26_b7", tabelle)).toBe(true);
    expect(ankerImServi("material.verfolgung-tab-artikel", tabelle)).toBe(true);
    expect(ankerImServi("statistiker-remontees", tabelle)).toBe(false);
    expect(ankerNamen('.mcard:has-text("B02") [data-anker="bestaetigung.nein"]', {})).toEqual(["bestaetigung.nein"]);
    expect(ankerNamen(".bst-form button.bst-nein", {})).toEqual([]);
    expect(ankerNamen("glocke", { glocke: ["schale-glocke"] })).toEqual(["schale-glocke"]);
  });

  it("un geste dont l'action n'est pas servie est écarté, avec ses dépendants nach ; les autres restent", () => {
    const r = mitDrehbuch([
      L("a", "08:00", { tor: "w.schreiben", kontrollen: ["GOOD ACTOR"], deckt: ["funktion:BE|x|f1"], rezept: { schirm: "plan", schritte: [{ klick: "statistiker-remontees" }] } }),
      L("b", "09:00", { deckt: ["funktion:BE|x|f2"], nach: [`${T}|a`] }),
      L("c", "10:00", { tor: "w.schreiben", kontrollen: ["GOOD ACTOR"], deckt: ["funktion:BE|x|f3"], rezept: { schirm: "plan", schritte: [{ klick: "kondition.aktionen" }] } }),
    ], (d) => berechne({ drehbuch: d, gateSweep, seiten, katalog: new Map(), codeServi: tabelle }));
    expect(r.codeServi.rev).toBe("prod");
    expect(r.codeServi.ecartes.map((x) => x.id)).toEqual([`${T}|a`]);
    expect(r.codeServi.ecartes[0].motif).toMatch(/statistiker-remontees/);
    expect(r.jours[T]).toEqual([`${T}|c`]);
    expect(aktionsAnkerFehlend(L("z", "08:00", { rezept: { schritte: [{ klick: "kondition.aktionen" }] } }), tabelle)).toEqual([]);
  });

  it("la révision servie se lit dans CODE-SERVI.json (train 17 = 4fcff129a), et le code y est lu par git", () => {
    expect(codeServiRev()).toMatch(/^4fcff129a/);
    expect(codeServiRev("aus")).toBe(null);
    const t = codeServiLesen(codeServiRev());
    expect(t.da).toBe(true);
    expect(ankerImServi("fg.analyse", t)).toBe(true);                // FgVorschlaege.jsx:251
    expect(ankerImServi("statistiker-remontees", t)).toBe(false);    // posée seulement sur la branche
    expect(ankerImServi("chefin-fuel-ablehnen", t)).toBe(false);     // posée nulle part
  });
});
