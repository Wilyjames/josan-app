// ============================================================
//  Q30 — UNE REMISE QUI ÉCHOUE PRÉVIENT L'ÉQUIPE, JAMAIS UN HOMME.
//  Décision de le propriétaire, 02.09.2026.
//
//  MESURÉ LE 22.08 (RETEST-QUEUE.md l.220) : un Fehlschlag ne prévenait
//  personne et la cloche du profil ne bougeait pas. Le geste faisait pourtant
//  tout son travail — le stock rentrait, l'écriture restait marquée
//  fehlgeschlagen avec qui/quand/pourquoi, le Verlauf notait. Il manquait
//  seulement que quelqu'un l'APPRENNE.
//
//  CE BANC TIENT LES DEUX MOITIÉS DE LA DÉCISION, et la seconde est la plus
//  facile à perdre : l'équipe est prévenue (③), et AUCUN Mitarbeiter n'est
//  nommé (④). Le Wortlaut 163 l'interdit — « un automate n'accuse pas un homme
//  sur une heuristique » — et c'est bien un automate qui déclenche le plus
//  souvent ce geste : la veille des 14 jours, signée « System (automatisch) ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit un FICHIER,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { materialUebergabeFehlgeschlagenNotif, UEBERGABE_FEHL_PRAEFIX } from "../../notifications/ereignisse.js";

const REPO = readFileSync(join(process.cwd(), "src", "modules", "material", "repository.js"), "utf8");
const FALL = {
  bewegungId: "bw-77", artikel: "Kabeltrommel", menge: 3,
  baustelle: "P-R11-BAUSTELLE", grund: "Übergabe seit 14 Tagen nicht bestätigt",
};

describe("Q30 — le Fehlschlag réveille l'équipe et n'accuse personne", () => {
  it("① la notification part vers l'équipe qui tient le Lager", () => {
    expect(materialUebergabeFehlgeschlagenNotif(FALL).an).toBe("dispo:material");
  });

  it("② elle dit ce qu'il faut pour agir : l'article, la quantité, le chantier, le motif", () => {
    const n = materialUebergabeFehlgeschlagenNotif(FALL);
    expect(n.text).toContain("Kabeltrommel");
    expect(n.text).toContain("3");
    expect(n.text).toContain("P-R11-BAUSTELLE");
    expect(n.text).toContain("14 Tagen");
    expect(n.ziel).toEqual({ view: "matverfolgung" });
  });

  it("③ le geste comptable la déclenche vraiment — et ne se laisse jamais casser par elle", () => {
    // le corps de la méthode : de sa signature jusqu'à la méthode suivante
    const debut = REPO.indexOf("async fehlschlagVerbuchen");
    const bloc = REPO.slice(debut, REPO.indexOf("\n  /**", debut));
    expect(bloc).toMatch(/materialMelden\(materialUebergabeFehlgeschlagenNotif\(/);
    // materialMelden avale l'échec : une cloche muette ne casse pas le stock
    expect(REPO).toMatch(/const materialMelden = \(n\) => notificationsRepository\.sende\(n\)\s*\r?\n?\s*\.catch\(/);
  });

  it("④ AUCUN NOM : ni l'auteur, ni le destinataire de la remise n'entrent dans le texte", () => {
    const n = materialUebergabeFehlgeschlagenNotif({ ...FALL, wer: "Alain Pierre", empfaenger: "Alex N." });
    expect(n.text).not.toMatch(/Alain|Alex/);
    // et le constructeur n'accepte même pas un porteur de nom
    expect(JSON.stringify(n)).not.toMatch(/wer|empfaenger|akteur/);
  });

  it("⑤ une remise = UNE notification : la veille des 14 jours repasse sans empiler", () => {
    const a = materialUebergabeFehlgeschlagenNotif(FALL);
    const b = materialUebergabeFehlgeschlagenNotif({ ...FALL, grund: "autre motif" });
    expect(a.id).toBe(UEBERGABE_FEHL_PRAEFIX + "bw-77");
    expect(b.id).toBe(a.id);
    expect(materialUebergabeFehlgeschlagenNotif({ ...FALL, bewegungId: "bw-78" }).id).not.toBe(a.id);
  });
});
