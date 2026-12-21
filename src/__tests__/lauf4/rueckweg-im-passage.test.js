// ============================================================
//  LAUF 4 · banc · LE RETOUR JOUÉ DANS LE PASSAGE (05.11.2026, Gate Sweep).
//
//  `materialRepository.rueckgabeEntscheiden` est vert au RÜCKWEG, son inverse
//  est `rueckgabeNeuEntscheiden`. Le générateur posait un geste de retour
//  SÉPARÉ (famille « rueckweg »), joué le 30.11 APRÈS le passage de
//  `rueckgabeNeuEntscheiden` — qui décide déjà abgelehnt sur la MÊME Rückgabe.
//  Le retour trouvait donc la Rückgabe abgelehnt, la porte la rendait telle
//  quelle (idempotent, material/repository.js:1998) : rien d'écrit, et la
//  relecture cherchait au journal du suivi QR la PROSE « l'état d'avant le
//  passage », qu'aucune ligne ne peut porter — FAIL de la course.
//
//  La fiche déclare maintenant `rueckweg.imPassage` : le retour se joue dans
//  le passage de l'aller, par le juge RÜCKWEG (banc/pruefer.mjs), sur l'état
//  d'après, relu par les lecteurs du geste sur l'état d'avant et l'état remis,
//  puis l'état d'après est rendu.
// ============================================================
import { berlinZurueck } from "./_berlin.js";   // M9 (01.12) : en premier — le joueur exige Europe/Berlin (spieler.mjs:92) ; sous TZ=UTC le passage tombait sur ce refus (hier : aucun fuseau posé)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { join } from "node:path";
import { erzeugeKontrollen, FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";

const TOR = "materialRepository.rueckgabeEntscheiden";
const INV = "materialRepository.rueckgabeNeuEntscheiden";
const TAG = "2026-11-30";
const PASSAGE = `${TAG}|material|passage|${TOR}#kontrolle`;

let ERZ;
beforeAll(() => { ERZ = erzeugeKontrollen(); });
afterAll(berlinZurueck);   // M9 (01.12) : le fuseau d'avant le banc
const gestenDes = (tag) => ERZ.tage[tag] || [];

describe("LAUF 4 · un retour déclaré « imPassage » se joue dans le passage de l'aller", () => {
  it("la fiche de rueckgabeEntscheiden déclare son retour dans le passage, avec sa raison", () => {
    const rw = FAKTEN[TOR].rueckweg;
    expect(rw.tor).toBe(INV);
    expect(rw.imPassage).toBe(true);
    expect(String(rw.imPassageGrund || "").length).toBeGreaterThan(20);
  });

  it("le passage porte le contrôle RÜCKWEG et sa recette ; aucun geste de retour séparé", () => {
    const g = gestenDes(TAG);
    const pass = g.find((x) => x.id === PASSAGE);
    expect(pass, "passage du 30.11").toBeTruthy();
    expect(pass.kontrollen).toContain("RÜCKWEG");
    expect(pass.pruefungen.find((p) => p.kontrolle === "RÜCKWEG")).toMatchObject({ porte: TOR, ueber: INV });
    expect(pass.kontrollParameter.RÜCKWEG.tor).toBe(INV);
    expect(pass.kontrollParameter.RÜCKWEG.eingabe).toMatchObject({ status: "abgelehnt" });
    // plus de geste de retour séparé pour cette porte, et nulle part une prose en guise d'état
    const tous = Object.values(ERZ.tage).flat();
    expect(tous.filter((x) => x.id.includes(`|rueckweg|${TOR}#`))).toEqual([]);
  });

  it("toute fiche « imPassage » a l'inverse joué le même jour par son propre passage (sinon le geste séparé suffit)", () => {
    const tous = Object.values(ERZ.tage).flat();
    for (const [porte, f] of Object.entries(FAKTEN)) {
      if (!f || !f.rueckweg || !f.rueckweg.imPassage) continue;
      const pass = tous.find((x) => x.id.endsWith(`|passage|${porte}#kontrolle`));
      expect(pass, porte).toBeTruthy();
      const inv = tous.find((x) => x.tag === pass.tag && x.id.endsWith(`|passage|${f.rueckweg.tor}#kontrolle`));
      expect(inv, `${porte} : passage de ${f.rueckweg.tor} le ${pass.tag}`).toBeTruthy();
    }
  });

  it("au banc, le 30.11 : le retour écrit vraiment, et l'écran relit l'état d'avant", async () => {
    const pass = gestenDes(TAG).find((x) => x.id === PASSAGE);
    const r = await tagSpielen({ tag: TAG, aus: join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4"), schreiben: false, gesten: [pass] });
    const z = r.zeilen.find((x) => x.id === PASSAGE);
    expect(z.verdict, z.motif).toBe("PASS");
    const k = z.kontrollen.find((x) => x.kontrolle === "RÜCKWEG");
    expect(k.verdict, k.motif).toBe("PASS");
    expect(k.mesure.tor).toBe(INV);
    expect(k.mesure.ergebnis).toBe("ok");
    // le retour a ÉCRIT : la Rückgabe acceptée par le passage est maintenant refusée
    expect(k.mesure.details.some((d) => /rueckgaben\[\d+\]\.status : "pruefung" → "abgelehnt"/.test(d)), k.mesure.details.join("\n")).toBe(true);
    // et le journal du suivi QR relit ce qu'il montrait avant le passage
    expect(k.mesure.relu.vorher.length).toBeGreaterThan(0);
    expect(k.mesure.relu.nachher).toEqual(k.mesure.relu.vorher);
  }, 600000);
});
