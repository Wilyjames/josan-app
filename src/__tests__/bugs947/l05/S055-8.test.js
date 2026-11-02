//  S055-8 / S056-1 (MEDIUM) — une v2 fusionnee n'est jamais devenue la version
//  courante.
//
//  `normRegisterDokument` REMPLIT `aktuelleVersionId` des qu'il y a des
//  versions (la plus haute). Donc, dans `ficheVereinen`, l'expression
//  `a.aktuelleVersionId || n.aktuelleVersionId` gardait TOUJOURS la valeur de
//  l'ancienne fiche : une v2 entrait bien dans `versionen` et le pointeur de
//  version courante restait sur la v1. L'ecran continuait d'ouvrir la v1 d'une
//  piece dont la v2 etait au registre.
import { describe, it, expect } from "vitest";
import { ficheVereinen, normRegisterDokument } from "../../../lib/dokument/register.js";

const version = (n) => ({ versionId: `v${n}`, version: n, dateien: [], eingangAm: `2026-10-0${n}T08:00:00Z` });
const fiche = (versionen, extra = {}) => ({
  wurzel: "akte-1", kategorie: "ln", typ: "ln", name: "LN KW40",
  richtung: "eingang", versionen, herkunft: { quelleIds: ["q1"] },
  zustand: { bearbeitung: "offen" }, geaendertAm: "2026-10-02T08:00:00Z", ...extra,
});

describe("S055-8 / S056-1 — la version courante suit la plus haute", () => {
  it("une v2 fusionnee devient la version courante", () => {
    const r = ficheVereinen(fiche([version(1)]), fiche([version(2)]));
    expect(r.fiche.versionen.map((v) => v.versionId)).toEqual(["v1", "v2"]);
    expect(r.fiche.aktuelleVersionId).toBe("v2");
    expect(r.geaendert).toBe(true);
  });

  it("une v1 fusionnee APRES la v2 ne fait pas reculer le pointeur", () => {
    const r = ficheVereinen(fiche([version(2)]), fiche([version(1)]));
    expect(r.fiche.aktuelleVersionId).toBe("v2");
  });

  it("un rejeu a l'identique ne change rien et ne se dit pas change", () => {
    const r = ficheVereinen(fiche([version(1)]), fiche([version(1)]));
    expect(r.fiche.aktuelleVersionId).toBe("v1");
    expect(r.geaendert).toBe(false);
  });

  it("et la lecture seule derivait deja la plus haute", () => {
    expect(normRegisterDokument(fiche([version(1), version(2)])).aktuelleVersionId).toBe("v2");
  });
});
