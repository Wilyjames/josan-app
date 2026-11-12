// ============================================================
//  07.10.2026 · Wortlaut 413 — PLUSIEURS STATUTS PAR MATÉRIEL, LE MÊME JOUR,
//  ET ILS RESSORTENT DANS LA LEISTUNGSNACHWEIS-VORBEREITUNG.
//
//  « pour les leistungsnachweis dans schicht detail on doit pouvoir mettre
//  plusieurs  statut par material ( vorhalten , usw...) et ca doit ressortir
//  dans les leistungsnachweisvorbereitung » (le propriétaire, 07.10.2026).
//
//  Ce que ce banc défend : la forme ne change pas (une chaîne par jour, les
//  statuts séparés par « · »), donc une semaine d'avant se relit telle quelle ;
//  la puce se pose et se retire ; « ohne Status » reste exclusif ; la remarque
//  du Nachweis écrit les statuts du matériel l'un après l'autre, et la règle
//  de la clause 314 (deux matériels aux statuts différents : chacun après sa
//  quantité) tient toujours. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  statusVon, statusTeile, statusUmschalten, statusVerbinden, STATUS_TRENNER, OHNE_STATUS,
  MATERIAL_STATUS, materialStatusAmTag, bemerkungBefund, statusProTagLesen,
} from "../lnwMaterial.js";
import { materialStatusSetzen, nachweisNormalisieren } from "../nachweis.js";
import * as NACHWEIS from "../nachweis.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

describe("① la forme : une chaîne, des statuts séparés par le signe de la maison", () => {
  it("un seul statut rend exactement ce qu'il rendait avant", () => {
    expect(statusVon("aufbau")).toBe("Aufbau");
    expect(statusVon("Vorhalten")).toBe("Vorhalten");
    expect(statusTeile("Vorhaltung")).toEqual(["Vorhaltung"]);
  });
  it("deux statuts : chacun normalisé, sans doublon, dans l'ordre posé", () => {
    expect(statusVon("aufbau · Vorhalten")).toBe(`Aufbau${STATUS_TRENNER}Vorhalten`);
    expect(statusTeile("Aufbau · aufbau · Lager")).toEqual(["Aufbau", "Lager"]);
    expect(statusVerbinden(["Vorhaltung", "Aufbau"])).toBe(`Vorhaltung${STATUS_TRENNER}Aufbau`);
  });
  it("« ohne Status » est exclusif : avec lui, rien d'autre", () => {
    expect(statusTeile(`Aufbau · ${OHNE_STATUS}`)).toEqual([OHNE_STATUS]);
  });
  it("« Nutzung » est un statut de la maison (Wortlaut 419) : écriture fixée, proposé à l'écran", () => {
    expect(statusVon("nutzung")).toBe("Nutzung");
    expect(statusTeile("Nutzung · vorhaltung")).toEqual(["Nutzung", "Vorhaltung"]);
  });
  it("le signe n'est pas « und » : « Aufbau und Abbau » reste un seul statut", () => {
    expect(statusTeile("Aufbau und Abbau")).toEqual([MATERIAL_STATUS.AUFBAU_UND_ABBAU]);
  });
});

describe("② la puce se pose et se retire", () => {
  it("poser, poser un second, retirer le premier", () => {
    let s = statusUmschalten("", "Aufbau");
    expect(s).toBe("Aufbau");
    s = statusUmschalten(s, "Vorhaltung");
    expect(s).toBe(`Aufbau${STATUS_TRENNER}Vorhaltung`);
    s = statusUmschalten(s, "Aufbau");
    expect(s).toBe("Vorhaltung");
    expect(statusUmschalten(s, "Vorhaltung")).toBe("");
  });
  it("« ohne Status » efface les autres, et un statut l'efface", () => {
    expect(statusUmschalten("Aufbau · Lager", OHNE_STATUS)).toBe(OHNE_STATUS);
    expect(statusUmschalten(OHNE_STATUS, OHNE_STATUS)).toBe("");
    expect(statusUmschalten(OHNE_STATUS, "Abbau")).toBe("Abbau");
  });
});

describe("③ le magasin et le document", () => {
  const n0 = nachweisNormalisieren({
    material: [{ artikel: "sh2", menge: 2, von: "2026-10-05", bis: "2026-10-09", modus: "aufenthalt" }],
  });
  it("la porte du Nachweis garde la chaîne à plusieurs statuts", () => {
    const n = materialStatusSetzen(n0, 0, "2026-10-06", `Aufbau${STATUS_TRENNER}Vorhaltung`);
    expect(n.material[0].statusProTag).toEqual({ "2026-10-06": `Aufbau${STATUS_TRENNER}Vorhaltung` });
    expect(statusProTagLesen(n.material[0].statusProTag)).toEqual({ "2026-10-06": `Aufbau${STATUS_TRENNER}Vorhaltung` });
    expect(materialStatusAmTag(n.material[0], "2026-10-06")).toBe(`Aufbau${STATUS_TRENNER}Vorhaltung`);
    // Un jour sans statut posé : la déduction des manuels garde la main.
    expect(materialStatusAmTag(n.material[0], "2026-10-07")).toBe(MATERIAL_STATUS.VORHALTUNG);
  });
  it("la remarque de la Vorbereitung écrit les statuts du matériel l'un après l'autre", () => {
    const n = materialStatusSetzen(n0, 0, "2026-10-06", `Aufbau${STATUS_TRENNER}Vorhaltung`);
    const r = bemerkungBefund({ vorlage: "infrago", material: n.material, tag: "2026-10-06" });
    expect(r.text).toBe(`2 x Sh2, Aufbau${STATUS_TRENNER}Vorhaltung`);
  });
  it("deux matériels, deux chaînes différentes : chacune juste après sa quantité (clause 314)", () => {
    const n = nachweisNormalisieren({
      material: [
        { artikel: "sh2", menge: 2, von: "2026-10-05", bis: "2026-10-09", modus: "aufenthalt", statusProTag: { "2026-10-06": `Aufbau${STATUS_TRENNER}Vorhaltung` } },
        { artikel: "eg", menge: 1, von: "2026-10-05", bis: "2026-10-09", modus: "aufenthalt", statusProTag: { "2026-10-06": "Lager" } },
      ],
    });
    const r = bemerkungBefund({ vorlage: "infrago", material: n.material, tag: "2026-10-06" });
    expect(r.text).toBe(`2 x Sh2 Aufbau${STATUS_TRENNER}Vorhaltung, 1 x EG Lager`);
  });
});

describe("④ la porte que l'écran lit : chaque nom importé par le Schicht-Detail existe dans nachweis.js", () => {
  // Les bancs lisent lnwMaterial.js en direct ; l'écran lit nachweis.js. Un
  // export manquant ne rougit donc qu'au navigateur (vu le 07.10 à 21 h :
  // « does not provide an export named 'statusTeile' »). Ce cas le voit ici.
  it("NachweisPanel.jsx n'importe de nachweis.js que des noms exportés", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../../modules/einsatzsteuerung/components/NachweisPanel.jsx", import.meta.url)), "utf8");
    const m = /import\s*\{([^}]*)\}\s*from\s*["']\.\.\/\.\.\/\.\.\/lib\/nachweis\.js["']/.exec(quelle);
    expect(m, "l'import de nachweis.js existe").toBeTruthy();
    const namen = m[1].split(",").map((x) => x.trim()).filter(Boolean).map((x) => x.split(/\s+as\s+/)[0]);
    const fehlen = namen.filter((n) => !(n in NACHWEIS));
    expect(fehlen, "noms importés sans export").toEqual([]);
  });
});
