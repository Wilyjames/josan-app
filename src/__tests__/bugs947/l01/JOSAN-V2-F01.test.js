// ============================================================
//  BUGS-947 · L01 · JOSAN-V2-F01 — REPRENDRE LA SEMAINE D'UN HOMME
//  N'AVAIT NI DROIT D'ECRITURE, NI MOIS CLOS, NI TRY/CATCH.
//
//  `WhatsAppExport.rueckName` effaçait la confirmation de la SEMAINE
//  entière. Trois manques, tous mesurés sur le texte du fichier :
//    1. le bouton se gardait sur `darfConf`, une liste de rôles écrite en
//       dur dans l'écran, qui ignore la surcharge de la maison
//       (`stammdaten.schreibrechte`) — alors que le MEME écran calcule
//       déjà `darfBest=darfSchreiben("bestaetigung",…)` pour le retrait
//       d'UN SEUL jour, vingt lignes plus bas ;
//    2. aucune lecture du mois clos, alors que `tagRuecknahme`, le geste
//       d'un jour, la fait ;
//    3. aucun try/catch : une écriture refusée laissait le toast dire
//       « zurückgenommen » et la pastille repartir au vert.
//
//  POURQUOI CE BANC LIT DU TEXTE. App.jsx ne s'importe pas dans un banc
//  (src/supabase.js touche `window` dès le chargement) et `rueckName` vit
//  DANS un composant React. C'est la convention de la maison pour ce
//  fichier. La règle neuve, elle, est pure et se rejoue vraiment : elle
//  vit dans lib/bugs947/monatsgarde.js et a son propre banc.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("JOSAN-V2-F01 · la reprise d'une semaine passe les trois portes", () => {
  it("le bouton se garde sur darfBest, plus sur la liste de roles en dur", () => {
    // Le CODE seul : une copie laissée dans un commentaire ne compte ni pour ni contre.
    const code = APP.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
    // L'ancienne ligne n'existe plus, sous aucune forme : espaces autour des &&, de la
    // flèche ou des parenthèses, attributs avant ou après onClick (même porteurs d'un =>),
    // balise sur plusieurs lignes.
    expect(code).not.toMatch(/\{\s*darfConf\s*&&\s*curOk\s*&&\s*<button\b(?:[^>]|=>)*?onClick=\{\s*\(\)\s*=>\s*rueckName\(\s*cur\s*\)\s*\}/);
    // … et la nouvelle lit le droit de la maison, surcharge comprise.
    // 05.11.2026 — avec l'ancre data-anker="einsatzleiter-wa-rueckmeldung" que le train 17 (a8813351a) y a posée.
    expect(code).toContain('{darfBest&&curOk&&<button data-anker="einsatzleiter-wa-rueckmeldung" className="btn-ghost sm" onClick={()=>rueckName(cur)}>');
  });

  it("rueckName refuse sans droit d'ecriture, avec le mot de la maison", () => {
    const i = APP.indexOf("const rueckName=async(name)=>{");
    expect(i, "rueckName doit exister").toBeGreaterThan(-1);
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    expect(ligne).toContain("if(!darfBest){");
    expect(ligne).toContain('Für diesen Bereich hast du kein Schreibrecht.');
    expect(ligne).toContain('"warn");return;}');
  });

  it("rueckName demande LES DEUX mois d'une semaine a cheval", () => {
    const i = APP.indexOf("const rueckName=async(name)=>{");
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    // La semaine entière, pas le seul lundi : la règle est dans son module.
    expect(ligne).toContain("await gesperrterWochenMonat(week.monday,mk=>abschlussRepository.istGeschlossen(mk))");
    expect(ligne).toContain('Monat abgeschlossen: keine Änderung mehr möglich.');
    expect(ligne).toContain('"err");return;}');
  });

  it("l'ecriture est sous try/catch : un refus se DIT au lieu de se taire", () => {
    expect(APP).not.toContain("    await bestaetigungRepository.zuruecknehmen(week.tag,name,a.text.trim());");
    expect(APP).toContain("    try{await bestaetigungRepository.zuruecknehmen(week.tag,name,a.text.trim());");
    // 10.12 — bd391de374 (n°16, app:fix_tranche3_1208) : le toast AUS est inchangé, AN traduit, et le
    // catch AN relit le tri-état ; le refus se DIT toujours par schreibFehlerText.
    expect(APP).toContain('toast(ft3()?`${tt("Bestätigung zurückgenommen")} — ${name}`:`Bestätigung von ${name} zurückgenommen`);}catch(e){toast(schreibFehlerText(e),"err");if(ft3()){try{best.refresh();}catch{/* la relecture est un confort */}}}};');
  });
});
