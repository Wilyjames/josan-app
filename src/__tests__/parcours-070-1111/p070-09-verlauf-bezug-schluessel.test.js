// VERT (était rouge voulu) : le Verlauf montre la clé interne « uk-pruefung:linus tannreich|bü wiesloch|2026-07-18 » (nom de personne en minuscules) comme Bezug — verdi par la correction dans src/lib/konsequenzen.js:154 (TECHNISCHER_SCHLUESSEL)
// ============================================================
//  PARCOURS 070 (Geschäftsführung · Verlauf), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : Verlauf, ligne « Mitteilungen gesendet » (domaine
//  notifications), Bezug = `uk-pruefung:linus tannreich|bü wiesloch|2026-07-18`.
//  La ligne vient de notifications/repository.js:1005 (`ref:
//  geschrieben[0].id`) ; l'id de la cloche est `uk-pruefung:` +
//  `kandidatSchluessel` (unterkunft/pruefung.js:443, nom et Baustelle en
//  minuscules). `bezugText` sait remplacer une clé technique par ses
//  `details` (AUD-D19-G1-009) — mais son motif `[^\s·]+:[^\s·]+` refuse les
//  ESPACES, et un nom en a toujours un : la clé passe pour du texte libre et
//  s'affiche telle quelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { bezugText } from "../../lib/konsequenzen.js";
import { kandidatSchluessel } from "../../modules/unterkunft/pruefung.js";

const id = "uk-pruefung:" + kandidatSchluessel({ mitarbeiterName: "Linus Tannreich", baustelle: "BÜ Wiesloch", von: "2026-07-18" });
const eintrag = { domaene: "notifications", aktion: "notifications_gesendet", ref: id, vorher: "0", nachher: "1",
  details: { anzahl: 1, ids: [id], typen: ["unterkunft_pruefung_kandidat"], an: ["dispo:unterkunft"] } };

describe("P070-09 · une clé de cloche ne s'affiche pas comme Bezug", () => {
  it("la clé est bien celle vue à l'écran", () => {
    expect(id).toBe("uk-pruefung:linus tannreich|bü wiesloch|2026-07-18");
  });
  it("Bezug : les détails lisibles, pas la clé ni le nom en minuscules", () => {
    const t = bezugText(eintrag);
    expect(t).not.toContain("linus tannreich");
    expect(t).not.toContain("uk-pruefung:");
  });
  it("une clé technique sans espace reste traitée comme avant", () => {
    expect(bezugText({ ref: "uk-leer:abc:def", details: { anzahl: 2 } })).not.toContain("uk-leer:");
  });
});
