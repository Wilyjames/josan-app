// ============================================================
//  W6-3 · « LE MOTIF EXIGÉ N'ÉTAIT PAS ÉCRIT » (05.11.2026)
//
//  fuhrparkRepository.fahrzeugDokumentLoeschen exige un motif depuis le
//  17.09 (« Grund ist Pflicht ») : effacer une pièce du Fahrzeugpostfach sans
//  dire pourquoi, c'est effacer la preuve. Le banc du LAUF 4 (sonde du
//  28.11, colonne AUDIT) l'a mesuré : la porte refuse sans motif, accepte le
//  motif… et ne l'écrit nulle part — la ligne du Verlauf nomme la pièce, pas
//  la raison. Ce banc rend la porte au magasin et lit le journal.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../lib/storage.js");
S.setDemo(true);
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../modules/fuhrpark/repository.js");
const { verlaufListe } = await import("../lib/verlauf.js");

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  await S.sSet(FUHRPARK_KEY, { fahrzeuge: [], dokumente: [
    { id: "fd-w63", fahrzeugId: "fz-w63", art: "fahrzeugschein", titel: "Fahrzeugschein AB-VT 2608", dateiId: "file-w63", dateiName: "fahrzeugschein.pdf" },
  ] });
});

describe("W6-3 · fahrzeugDokumentLoeschen écrit son motif au journal", () => {
  it("sans motif, la porte refuse (inchangé)", async () => {
    await expect(fuhrparkRepository.fahrzeugDokumentLoeschen({ id: "fd-w63", rolle: "fuhrpark" })).rejects.toThrow(/Grund/);
  });

  it("avec motif, la pièce part et la ligne du Verlauf porte le MOTIF", async () => {
    const r = await fuhrparkRepository.fahrzeugDokumentLoeschen({ id: "fd-w63", rolle: "fuhrpark", grund: "falsches Dokument hochgeladen" });
    expect(r).toEqual({ id: "fd-w63" });
    expect(((await S.sGet(FUHRPARK_KEY, null)).dokumente || []).length).toBe(0);
    const z = (await verlaufListe()).find((e) => e.aktion === "fahrzeug_dokument_geloescht" && e.ref === "fd-w63");
    expect(z, "la suppression est au journal").toBeTruthy();
    expect(z.grund).toBe("falsches Dokument hochgeladen");
  });
});
