// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°5 (QR) — LA SORTIE STORNÉE ÉTAIT ÉCARTÉE,
//  SA CONTRE-ÉCRITURE COMPTÉE : L'UNITÉ POUVAIT SORTIR DEUX FOIS.
//
//  LE SCÉNARIO : l'unité n° 3 d'un GMSR (QR par pièce) part chez Bertil ; la
//  sortie est stornée (« falsches Gerät gescannt »). `ausgabeStornieren` écrit
//  une contre-écriture qui GARDE l'`einheitNr` (repository, l. ~1726) — c'est
//  juste. Mais `einheitSaldo` écartait la sortie stornée (S175-1) et comptait
//  sa contre-écriture : solde −1. L'unité sort ensuite chez Chris (solde 0,
//  donc « im Lager » pour le juge) et peut sortir UNE SECONDE FOIS chez Dora,
//  sans un mot. Même forme pour un Fehlschlag (contre-écriture l. ~1425).
//
//  LA RÈGLE (n°295 ①, celle du rejeu des porteurs) : la contre-écriture d'une
//  sortie écartée s'écarte avec elle. Et les deux contrôles recopiés en ligne
//  dans `rueckgabeEntscheiden` / `rueckgabeNeuEntscheiden` lisent désormais LA
//  fonction, au lieu de leur propre somme.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { einheitSaldo, einheitDraussen } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-QR";
const RECHT = { rolle: "material" };
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

const gmsr = () => materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-GMSR",
  kategorie: "atws", einheit: "Stück", bestand: 6, mindest: 0, preis: 3200, qrAnzahl: 6 });
const aus = (artId, wem, extra = {}) => materialRepository.bewegungBuchen({ artikelId: artId,
  typ: "ausgabe", einheitNr: 3, baustelle: BS, wer: "Lager", empfaenger: wem,
  empfaengerId: "p-" + wem.toLowerCase(), ...extra });
const bew = async () => (await materialRepository.uebersicht()).bewegungen;

describe("Audit n°5 · QR — une unité stornée ou en Fehlschlag n'est ni dehors ni « deux fois rentrée »", () => {
  it("après le storno, le solde de l'unité vaut 0, pas −1", async () => {
    const art = await gmsr();
    const a = await aus(art.id, "Bertil");
    await materialRepository.ausgabeStornieren(a.id, "Nadja Lager", "falsches Gerät gescannt", RECHT);
    expect(einheitSaldo(art.id, 3, await bew())).toBe(0);
  });

  it("ressortie chez Chris, l'unité n° 3 est DEHORS : la sortir chez Dora est refusé", async () => {
    const art = await gmsr();
    const a = await aus(art.id, "Bertil");
    await materialRepository.ausgabeStornieren(a.id, "Nadja Lager", "falsches Gerät gescannt", RECHT);
    await aus(art.id, "Chris");
    expect(einheitDraussen(art.id, 3, await bew())).toBe(true);
    await expect(aus(art.id, "Dora")).rejects.toThrow("Diese QR-Einheit ist bereits ausgegeben");
  });

  it("même forme pour le Fehlschlag d'une remise d'unité", async () => {
    const art = await gmsr();
    const a = await aus(art.id, "Bertil", { uebergabeArt: "depot" });
    await materialRepository.fehlschlagVerbuchen(a.id, "System (automatisch)", "nicht angekommen");
    expect(einheitSaldo(art.id, 3, await bew())).toBe(0);
    await aus(art.id, "Chris");
    await expect(aus(art.id, "Dora")).rejects.toThrow("Diese QR-Einheit ist bereits ausgegeben");
  });

  it("les deux décisions de Rückgabe lisent LA fonction — plus de somme recopiée en ligne", () => {
    expect(REPO).not.toMatch(/Number\(b\.einheitNr\) === Number\(alt\.einheitNr\)\)\s*\n\s*\.reduce/);
    expect((REPO.match(/einheitSaldo\(alt\.artikelId, alt\.einheitNr, S\.bewegungen\)/g) || []).length).toBe(2);
  });
});
