// ============================================================
//  12.10.2026 — L'EINSATZLEITER QUI CONFIRME N'ATTEND PAS SA PROPRE DÉCISION.
//
//  Proprietaire, en urgence : « quand l'Einsatzleiter veut bestätigen manuellement
//  la Schicht, on lui demande d'attendre la décision de l'Einsatzleitung ».
//  `erfasse` posait le retour dans la file et répondait « Rückmeldung erfasst
//  — wartet auf Validierung durch die Einsatzleitung » ; le nom restait rouge.
//  Or saisir et valider exigent le MÊME domaine : celui qui saisit est
//  celui qui validerait. La saisie valide désormais dans la foulée.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/bestaetigung", rel), "utf8");
const UB = lies("components/UnbestaetigtBoard.jsx");
const BEFEHLE = lies("befehle.js");

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

describe("la saisie de l'Einsatzleitung s'applique tout de suite", () => {
  const k = korpus(UB, "const erfasse = async (name, umfang, antwort, schichtKey, maId) => {");

  it("erfasse saisit PUIS valide le même retour, sous le même nom", () => {
    expect(k, "erfasse introuvable").not.toBe("");
    const iErf = k.indexOf("rueckmeldungErfassen(");
    const iVal = k.indexOf("rueckmeldungValidieren(");
    expect(iErf).toBeGreaterThan(-1);
    expect(iVal).toBeGreaterThan(iErf);
    // 15.10.2026 (LAUF 4, D-IDEM) — LE REPÈRE SUIT LE SITE D'APPEL, ET IL
    // DEMANDE DÉSORMAIS PLUS QU'AVANT. Il pinglait `id: rueckmeldung.id`,
    // l'objet LOCAL. Depuis que `erfassen` dédoublonne l'envoi
    // (`bestaetigung/repository.js:517`, forme (a)), cet objet peut désigner
    // un retour qui n'a JAMAIS été rangé : sur un envoi rejoué la porte rend
    // le PREMIER retour, et valider l'id local viserait un introuvable. Ce
    // que ce banc doit tenir, c'est « le MÊME retour » — donc celui que la
    // porte a rangé, et c'est ce qu'on exige ici, repli compris.
    expect(k).toMatch(/const\s*\{\s*ergebnis:\s*erfasst\s*\}\s*=\s*await\s+rueckmeldungErfassen\(/);
    expect(k).toMatch(/id:\s*\(erfasst\s*&&\s*erfasst\.id\)\s*\|\|\s*rueckmeldung\.id/);
    expect(k).toMatch(/entschiedenVon:\s*wer/);
  });

  it("le vert est posé par les impacts de la commande", () => {
    expect(k).toMatch(/projiziere\(name,\s*auswirkungen\)/);
  });

  it("plus aucune phrase ne dit à l'Einsatzleitung d'attendre l'Einsatzleitung", () => {
    // les commentaires racontent l'ancienne phrase : seul ce qui s'affiche compte
    expect(UB).not.toMatch(/tt\("[^"]*wartet auf Validierung durch die Einsatzleitung/);
    expect(UB).not.toMatch(/tt\("wartet danach auf Validierung/);
  });

  it("saisir et valider demandent le même droit : la porte reste fermée à qui n'a pas le domaine", () => {
    const erf = korpus(BEFEHLE, "export const rueckmeldungErfassen = befehlDefinieren(\"rueckmeldungErfassen\", {");
    const val = korpus(BEFEHLE, "export const rueckmeldungValidieren = befehlDefinieren(\"rueckmeldungValidieren\", {");
    const regel = (s) => (s.match(/rechte: \(\{[^}]*\}, rechte\) => rechte\.fehler\("bestaetigung", drole, schreibRechte\)/) || [""])[0];
    expect(regel(erf)).not.toBe("");
    expect(regel(erf)).toBe(regel(val));
  });

  // 12.10.2026 — mesuré en production : six ✓ sur un mercredi déjà vert,
  // jeudi à samedi restés « offen », et l'écran ne montrait rien.
  it("le panneau dit l'état de chaque Schicht et n'offre ✓ que là où il reste à décider", () => {
    const i = UB.indexOf("{alleVon(z.name, z.maId).map((e) => {");
    expect(i).toBeGreaterThan(-1);
    const zeile = UB.slice(i, UB.indexOf("</div>);", i));
    expect(zeile).toMatch(/ub\.statusMap\.get\(e\.id\)/);
    expect(zeile).toMatch(/className=\{"bst-pill " \+ farbeFuer\(st\)\}/);
    expect(zeile).toMatch(/st !== "bestaetigt" && <>/);
  });

  it("sur une seule Schicht le panneau reste ouvert ; il se ferme sur « Ganze Woche »", () => {
    expect(k).toMatch(/if \(umfang === "woche"\) \{ setErfassenFuer\(null\); setGrund\(""\); \}/);
  });
});
