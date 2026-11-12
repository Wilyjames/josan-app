// ============================================================
//  LE STATUT AFFICHÉ EST LE STATUT RÉEL — n°116, et la question de le propriétaire
//  du 06.08 : « je ne sais pas d'où sort le statut geplant ? ».
//
//  Défaut trouvé AU NAVIGATEUR le 06.08, sur l'app en marche : le Wochenplan
//  tenait sa propre table de libellés indexée sur la CLASSE CSS de la carte
//  ({g,b,a,r,x}) et non sur le statut. Il affichait donc trois mots qui ne
//  sont pas des statuts — « Geplant », « Offen », « Kritisch ». Et surtout :
//
//      Storniert → classe "x" → libellé « Offen »
//
//  Un chantier ANNULÉ s'affichait « Offen », impossible à distinguer d'un
//  chantier sans statut. Constaté sur « Homburg (Saar) », annulé dans les
//  données de démo depuis toujours et affiché « Offen » à l'écran.
//
//  C'est exactement le trou du n°116 : « pourquoi voit on encore les einsatz
//  dans le wochenübersicht alors que le schicht est storniert ? ». Les
//  compteurs, eux, excluaient bien le storno — c'est l'AFFICHAGE qui mentait,
//  et un affichage qui contredit son compteur est pire qu'un compteur faux :
//  on ne le soupçonne pas.
//
//  Ces tests gardent la règle : le libellé vient du catalogue, et de lui seul.
// ============================================================
import { describe, it, expect } from "vitest";
import { STATUS, STATUS_LABEL, statusLabel } from "../lib/woche.js";

describe("le libellé d'un statut vient du catalogue, jamais d'une classe", () => {
  it("chaque statut du catalogue porte un libellé", () => {
    for (const s of STATUS.filter(Boolean))
      expect(statusLabel(s), `statut « ${s} » sans libellé`).toBeTruthy();
  });

  it("Storniert s'affiche « Storniert » — jamais « Offen »", () => {
    expect(statusLabel("Storniert")).toBe("Storniert");
    expect(statusLabel("Storniert")).not.toBe("Offen");
  });

  it("les deux Ausfallschichten se distinguent l'une de l'autre", () => {
    const bez = statusLabel("Ausfallschicht bezahlt");
    const unbez = statusLabel("Ausfallschicht unbezahlt");
    expect(bez).toBeTruthy();
    expect(unbez).toBeTruthy();
    expect(bez, "payé et non payé ne doivent pas porter le même mot").not.toBe(unbez);
  });

  it("aucun libellé n'invente un statut absent du catalogue", () => {
    // Les trois mots qui s'affichaient sans exister nulle part.
    const inventes = ["Geplant", "Offen", "Kritisch"];
    for (const mot of Object.values(STATUS_LABEL))
      expect(inventes, `« ${mot} » n'est pas un statut`).not.toContain(mot);
  });

  it("un statut vide n'a PAS de libellé : aucune pastille à afficher", () => {
    expect(statusLabel("")).toBe("");
    expect(statusLabel(null)).toBe("");
    expect(statusLabel(undefined)).toBe("");
  });

  it("un statut inconnu ne retombe pas sur un libellé d'emprunt", () => {
    // L'ancien code faisait `WM_LABEL[cls] || "Offen"` : tout ce qui n'était
    // pas reconnu devenait « Offen ». Un statut inconnu ne doit RIEN afficher.
    expect(statusLabel("Irgendwas")).toBe("");
  });

  it("les espaces parasites d'une donnée ancienne ne cassent pas le libellé", () => {
    expect(statusLabel("  Storniert  ")).toBe("Storniert");
  });
});
