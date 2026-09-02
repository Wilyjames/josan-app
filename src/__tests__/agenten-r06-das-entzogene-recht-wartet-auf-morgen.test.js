// ============================================================
//  R06 · A12 — LE DROIT RETIRÉ N'EST RETIRÉ QUE DEMAIN, ET L'ÉCRAN LE
//  DIT LUI-MÊME.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R06 pose deux exigences qui se
//  répondent : A3, « ce que perd un homme rétrogradé, à l'instant où il
//  l'est (session vivante comprise) », et A12, « le droit retiré à effet
//  IMMÉDIAT, pas au prochain login ». Le panneau TEAM & ROLLEN de
//  src/legacy/App.jsx écrit l'inverse, en toutes lettres, sous le
//  tableau des comptes (l.8371) :
//
//      « Die Rolle wird sofort gespeichert. Die Person sieht die neue
//        Rolle beim nächsten Öffnen der App. »
//
//  Et `saveRollen` (l.8283-8297) le confirme par ce qu'il ne fait pas :
//  `callAdmin({action:"setDroles"})`, `logEreignis`, `toast`,
//  `loadKonten` — quatre gestes qui touchent la BASE et l'écran de
//  CELUI QUI RÈGLE, aucun qui touche la session de celui qu'on règle.
//
//  CE QUI EST MESURÉ — le texte réel de src/legacy/App.jsx : la phrase
//  affichée, et le corps entier de `saveRollen` découpé entre sa
//  déclaration et le `return(` du composant. Aucune session simulée,
//  aucun rendu supposé.
//
//  LE SCÉNARIO, concret. Mardi 11 h, la Geschäftsführung retire le
//  profil `lohn` à quelqu'un dont l'onglet est resté ouvert depuis 8 h.
//  La base est à jour ; son navigateur, lui, tient toujours `session`,
//  `drole="lohn"` et le menu construit une fois pour toutes à l'ouverture
//  (App.jsx l.1342). Jusqu'à ce qu'il ferme l'app, il garde `loehne`,
//  `lohnmonat`, `lohnauto` — et le domaine `abschluss` (roles.js l.542,
//  ["master","chefin","lohn"]) : il peut encore FERMER LE MOIS, l'acte
//  qui fige la photo de la paie. La trace de sa clôture portera son nom,
//  après le retrait de son droit.
//
//  CE QUI EST SAIN et qu'on épingle pour le protéger : le changement est
//  bien TRACÉ, avec l'avant et l'après (n°169), et le règlage ne permet
//  pas de se retirer à soi-même l'accès administrateur.
//
//  RÈGLE MÉTIER — oui. « Immédiat » suppose de couper la session vivante
//  de quelqu'un, ou de faire relire ses droits à chaque acte : c'est une
//  décision de maison (frontière R23, la session), pas un correctif de
//  banc. Wilfrid tranche ; ce banc mesure seulement que l'app promet
//  aujourd'hui le contraire de ce que le dossier demande.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SCHREIB_BEREICHE, darfSchreiben } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Le corps de `saveRollen`, du mot-clé jusqu'au `return(` du composant. */
const SAVE_ROLLEN = (() => {
  const a = APP.indexOf("const saveRollen=async()=>{");
  const b = APP.indexOf("return(<div>", a);
  return a >= 0 && b > a ? APP.slice(a, b) : "";
})();

describe("R06 · garde-fou du banc — on lit bien le vrai panneau des rôles", () => {
  it("le corps de `saveRollen` a été trouvé, et il écrit bien les rôles", () => {
    expect(SAVE_ROLLEN.length).toBeGreaterThan(200);
    expect(SAVE_ROLLEN).toContain('action:"setDroles"');
  });
  it("SAIN — le changement de rôle est tracé, avec l'avant et l'après", () => {
    expect(SAVE_ROLLEN).toContain('aktion:"rollen_geaendert"');
    expect(SAVE_ROLLEN).toContain("vorher:alt");
    expect(SAVE_ROLLEN).toContain("nachher:rollenSel.join");
  });
  it("SAIN — on ne se retire pas à soi-même l'accès administrateur", () => {
    expect(SAVE_ROLLEN).toContain('mine(rollenEdit)&&!rollenSel.some(r=>r==="master"||r==="chefin")');
  });
  it("SAIN — un compte doit garder au moins un profil", () => {
    expect(SAVE_ROLLEN).toContain("if(!rollenSel.length)");
  });
  it("SAIN — le profil `lohn` porte bien une porte d'argent : la clôture du mois", () => {
    expect(SCHREIB_BEREICHE.abschluss.standard).toContain("lohn");
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);
  });
});

describe("R06 · A12 — l'effet d'un retrait de droit", () => {
  it.fails("① l'écran ne promet pas que le retrait attend la prochaine ouverture", () => {
    expect(APP).not.toContain("Die Person sieht die neue Rolle beim nächsten Öffnen der App.");
  });

  it.fails("② retirer un rôle touche la session vivante de la personne visée", () => {
    // Un seul de ces mots suffirait : couper la session, la marquer périmée,
    // ou invalider ce que son navigateur tient. Aucun n'est là.
    expect(SAVE_ROLLEN).toMatch(/signOut|abmelden|revoke|sitzung|invalidate/i);
  });

  it.fails("③ le retrait est signalé à l'intéressé, il ne se découvre pas au hasard", () => {
    // La maison a une cloche (`meldungsDienst`) et elle sait viser un
    // profil ; le changement de droits ne l'emprunte pas.
    expect(SAVE_ROLLEN).toMatch(/meldungsDienst|notification|melde/i);
  });
});
