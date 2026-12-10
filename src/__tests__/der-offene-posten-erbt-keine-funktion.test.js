// ============================================================
//  Q25 — LE POSTE OUVERT N'HÉRITE PLUS D'UNE FONCTION.
//  Décision de Proprietaire, 02.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE : K-0079 (R07, 28.08) avait vu paraître, en cliquant
//  « + Mitarbeiter » sur un Kasten du Wochenplan, un poste ouvert
//  « (offen) · 100 SI » — avant tout nom, avant tout choix. Le commentaire du
//  code qui gouvernait ce geste affirmait la ligne « inerte tant qu'aucun nom
//  n'est saisi ». Le tick de jugement du 29.08 n'a pas rejoué le geste : il a
//  LU le plan réel en production, semaine par semaine, sans rien écrire.
//  SEIZE lignes « (offen) » sur 51 lignes de personnel, réparties sur cinq
//  semaines ; QUATORZE portaient `100 SI`, le premier de la liste, et deux
//  `150 SA`. Une fonction que personne n'a choisie n'est donc pas inerte.
//
//  CE BANC LIT LE TEXTE DE LA SOURCE, et il tient les deux bouts : la ligne
//  naît sans fonction, ET l'écran sait montrer une ligne sans fonction (le
//  sélecteur porte son option vide, la carte du mosaïque affiche « — »).
//  Sans ce second bout, retirer le pré-choix laisserait un trou à l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit un FICHIER,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { leereZelle, leereZeile } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
// 08.12 (AUDIT PLANUNG #30) : addP a gagné en tête une garde auditFix1208An
// (mois clos, Zwilling) qui ne fait que RETOURNER tôt ; la ligne posée reste la
// même sur les deux chemins. La tranche va donc jusqu'à la fin de la fonction
// (« \n  };») au lieu de 200 caractères fixes.
const ADDP_DEBUT = APP.indexOf("const addP=");
const addP = APP.slice(ADDP_DEBUT, APP.indexOf("\n  };", ADDP_DEBUT) + 5);

describe("Q25 — le poste ouvert n'hérite plus d'une fonction", () => {
  it("① « + Mitarbeiter » pose une cellule VIDE, sans fonction pré-choisie", () => {
    expect(addP).toMatch(/row\.perDay\[d\]\s*=\s*leereZelle\(\)/);
    expect(addP).not.toMatch(/funktion\s*:/);
    expect(addP).not.toMatch(/FUNKTIONEN\[0\]/);
    // La garde AN ne pose rien : une seule écriture de cellule, après elle.
    expect(addP.match(/row\.perDay\[d\]\s*=/g)).toHaveLength(1);
    expect(addP.length).toBeLessThan(1200);
  });

  it("② nulle part ailleurs le CODE ne rattrape le pré-choix par la bande", () => {
    // On lit le code, pas les commentaires : celui qui raconte l'histoire du
    // pré-choix a le droit de le nommer, personne d'autre.
    const codeSeul = APP.split(/\r?\n/).filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(codeSeul).not.toMatch(/FUNKTIONEN\[0\]/);
  });

  it("③ la cellule vide est vraiment vide — la source de vérité le dit", () => {
    expect(leereZelle().funktion).toBe("");
    expect(leereZeile().perDay.every((z) => z.funktion === "")).toBe(true);
  });

  it("④ l'écran sait montrer une ligne sans fonction : le sélecteur porte son option vide", () => {
    expect(APP).toMatch(/<option value="">\{tt\("— Funktion —"\)\}<\/option>/);
  });

  it("⑤ et la carte du mosaïque affiche « — » plutôt qu'un vide muet", () => {
    // Wortlaut 411/412 : la carte raffinee retire le numero du sigle, et
    // garde « — » quand la fonction manque.
    expect(APP).toMatch(/\{t\.fn\|\|"—"\}|\{t\.fn\?t\.fn\.replace\([^)]*\):"—"\}/);
  });
});
