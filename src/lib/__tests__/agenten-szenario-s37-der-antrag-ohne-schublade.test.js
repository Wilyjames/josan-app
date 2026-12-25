// ============================================================
//  05.09.2026 · SCÉNARIO TERRAIN S37 — « Sonstiger Antrag : sechs Sprachen,
//  ein Funkloch, eine Antwort ».
//
//  CE QUE L'ÉCRAN A MONTRÉ (mesure du 05.09, vue empruntée d'Adem Kılıç,
//  onglet *Anträge*) : SEPT entrées — Kraftstoff, Urlaub, Krankmeldung,
//  Gespräch, Schicht-Tausch, Vorschuss, Check-in. AUCUNE ne s'appelle
//  « Sonstiger Antrag ». L'homme du scénario n'a ni congé, ni maladie, ni
//  entretien, ni avance à demander : il lui manque un pantalon de travail
//  taille 52 depuis deux semaines, et il a la photo du pantalon déchiré.
//  Aucun bouton ne portait cette demande.
//
//  LE DÉFAUT — famille « écran/bouton manquant », pas « calcul faux ». Le
//  CIRCUIT existait déjà tout entier dans cette famille d'Anträge : le dépôt
//  trace au Verlauf, la cloche part chez le destinataire, `antragAblehnen`
//  exige son motif (n°214, `pflicht:true`), le refus revient au demandeur
//  DANS SA LANGUE (`ttFor(m.sprache)`). Il manquait le TYPE — et sans lui, un
//  Mitarbeiter détournait « Gespräch », donc sa demande de pantalon arrivait
//  chez la Chefin déguisée en entretien d'évaluation.
//
//  LA RÉPARATION : `sonstige` entre dans `ANTRAG_META`, un huitième bouton
//  l'ouvre dans le portail du Mitarbeiter, le modal lui donne son texte
//  OBLIGATOIRE et sa pièce jointe, `ANTRAG_ZIELE` l'adresse au Teamleiter —
//  et à lui seul. Rien d'autre ne bouge : ce n'est pas une absence
//  (`ABWESENHEIT_TYPEN` l'ignore, donc zéro ligne au module Abwesenheit),
//  ce n'est pas un message de chat (une cloche `antrag_neu`, pas un
//  `setMsgs` au dépôt), et ce n'est pas un Nachtrag.
//
//  CE BANC NE JOUE PAS L'ÉCRAN : il tient la CHAÎNE qu'une sonde ne peut pas
//  tenir seule — que le type existe partout où le circuit le lit, et nulle
//  part où il ne doit PAS entrer.
// ============================================================
import { ohneGrundOk } from "../../modules/antraege/ohneGrund.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ABWESENHEIT_TYPEN, abwesenheitUeberschneidung } from "../../modules/abwesenheit/logic.js";
import { siehtAltAntrag } from "../../modules/antraege/logic.js";   // 29.10.2026 · Koordinator #36 6493013719

// Le texte de l'écran, commentaires ôtés — même lecture que le banc S26 :
// un commentaire qui NOMME une règle ne prouve pas qu'elle est branchée.
// On n'efface que les deux formes SANS AMBIGUÏTÉ : la ligne `//` et le
// commentaire JSX `{/* … */}`. Le `/* … */` nu, lui, se confond avec les
// `*/` qui vivent dans les chaînes de ce fichier : un balayage non apparié
// emporte des CENTAINES de lignes de vrai code, et le banc « passe » alors
// en ne regardant plus rien (mesuré ici même, première écriture de ce banc).
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");

describe("S37 · le type qui manquait", () => {
  it("① `sonstige` est un type d'Antrag de la maison, avec son nom et son icône", () => {
    expect(APP, "ANTRAG_META doit porter le type").toMatch(/sonstige:\{label:"Sonstiger Antrag"/);
  });

  it("② le portail du Mitarbeiter offre le bouton — et il porte le verrou de la vue empruntée", () => {
    const bouton = APP.match(/<button \{\.\.\.gesperrt\} onClick=\{\(\)=>setModal\("sonstige"\)\}[\s\S]{0,200}?<\/button>/);
    expect(bouton, "un bouton `{...gesperrt}` qui ouvre le modal `sonstige`").toBeTruthy();
    // `{...gesperrt}` EST le verrou : en vue empruntée il pose `disabled` et
    // le mot du n°303. Un bouton sans lui laisserait la vue signer au nom de
    // l'homme — c'est le bord n°4 du scénario.
    expect(bouton[0]).toMatch(/Sonstiger Antrag/);
  });

  it("③ le modal a son écran : un texte OBLIGATOIRE et une pièce jointe", () => {
    expect(APP, "la branche du modal").toMatch(/\{typ==="sonstige"&&<>/);
    expect(APP, "sans texte, rien ne part").toMatch(
      /if\(typ==="sonstige"&&!String\(detail\|\|""\)\.trim\(\)\)/);
    // La photo du pantalon passe par le MÊME `prepFile` que l'AU : une seule
    // façon de joindre un document dans la maison.
    expect(APP, "la pièce jointe est préparée comme celle de la Krankmeldung").toMatch(
      /if\(\(typ==="krank"\|\|typ==="urlaub"\|\|typ==="sonstige"\)&&f\)/);
  });

  it("④ la cloche part chez le TEAMLEITER, et chez lui seul", () => {
    const ziele = APP.match(/const ANTRAG_ZIELE=\{[\s\S]*?\};/);
    expect(ziele, "la table des destinataires").toBeTruthy();
    expect(ziele[0]).toMatch(/sonstige:\["dispo:teamleiter"\]/);
    // Pas de diffusion à quatre bureaux : la cloche qui sonne partout ne
    // sonne nulle part.
    const ligne = ziele[0].match(/sonstige:\[[^\]]*\]/)[0];
    expect(ligne.split(",").length, "un seul destinataire").toBe(1);
  });

  it("⑤ la cloche NOMME le type — pas « Antrag » tout court", () => {
    const wort = APP.match(/const ANTRAG_WORT=\{[\s\S]*?\};/);
    expect(wort[0]).toMatch(/sonstige:"Sonstiger Antrag"/);
  });

  it("⑥ le refus sans motif reste impossible — le bouton passe par `antragAblehnen`", () => {
    // n°214 : le champ est `pflicht`, donc le bouton du dialogue reste inactif
    // tant qu'il est vide. C'est la cellule « Anträge (refus) » du scénario.
    const ablehnen = APP.match(/const antragAblehnen=async\(a\)=>\{[\s\S]*?\n {2}\};/);
    expect(ablehnen, "la porte du refus").toBeTruthy();
    expect(ablehnen[0], "le motif est obligatoire").toMatch(/pflicht:!ohneGrundOk\(a\.typ\)/);   // A1 25.12 (COORD) : Urlaub et Krank sans motif ; « sonstige » le demande toujours
    expect(ohneGrundOk("sonstige")).toBe(false);
    // Et AUCUN bouton d'écran ne court-circuite ce dialogue en appelant
    // directement le statut refusé.
    expect(APP).not.toMatch(/setStatus\([^)]*"abgelehnt"\s*\)/);
  });

  it("⑦ la pièce jointe d'un « sonstiger » ne se présente PAS comme un certificat médical", () => {
    // 05.09.2026 (KONF2) — la forme a changé, l'étiquette PAS : le ternaire
    // est sorti de tt() et chaque branche appelle tt() sur sa propre clef,
    // pour que le garde des six langues (`i18n.coverage`, qui ne lit que
    // `tt(StringLiteral)`) VOIE la clef neuve. Rendu identique au signe près.
    expect(APP).toMatch(/a\.typ==="krank"\?tt\("📎 AU-Bescheinigung herunterladen"\):tt\("📎 Dokument herunterladen"\)/);
  });
});

describe("S37 · ce qui ne doit PAS bouger — et c'est la preuve", () => {
  it("⑧ une demande de pantalon n'est pas une absence : zéro ligne au module Abwesenheit", () => {
    expect(ABWESENHEIT_TYPEN, "le catalogue des absences ignore `sonstige`")
      .not.toContain("sonstige");
    // Et la garde du chevauchement ne s'y applique donc jamais : un
    // « sonstiger Antrag » ne peut ni bloquer ni être bloqué par un congé.
    expect(abwesenheitUeberschneidung(
      [{ id: "a1", typ: "urlaub", name: "P-KETTE-S37", von: "2026-09-15", bis: "2026-09-20", status: "genehmigt" }],
      { typ: "sonstige", name: "P-KETTE-S37", von: "2026-09-15", bis: "2026-09-15" })).toBeNull();
  });

  it("⑨ le dépôt sonne une CLOCHE, il n'écrit pas un message de chat", () => {
    // `sendAntrag` n'appelle que `notificationsRepository.sende` avec
    // `typ:"antrag_neu"` — le chat reste à 0 nouveau message (cellule
    // « Chat/Anschläge » du scénario).
    const bloc = APP.match(/for\(const an of new Set\(\[\.\.\.antragGlockenEmpfaenger\(typ\)\.map\(d=>"dispo:"\+d\),\.\.\.\(ANTRAG_ZIELE\[typ\][\s\S]*?ziel:\{view:"antr"\}\}\)/);   // 11.11.2026 (lot C, P005-02) : la boucle suit la règle de la maison, sans retirer un destinataire d avant
    expect(bloc, "la boucle des cloches").toBeTruthy();
    expect(bloc[0]).toMatch(/typ:"antrag_neu"/);
    expect(bloc[0], "aucun message de chat au dépôt").not.toMatch(/setMsgs/);
  });

  it("⑩ l'Einsatzleiter ne voit toujours que Urlaub et Krank — le « sonstige » est au Teamleiter", () => {
    // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ geht vor) : seesAntrag und sees rufen beide siehtAltAntrag (antraege/logic.js), abgeleitet aus sonder.antrag_urlaub/_krank/_sonstige ; Standard wie vorher.
    // 15.11.2026 (gel 41, M4 18lt, au 42) : d9c0e7cda9 (T05) fait passer Nachmeldung et Reklamation par
    // darfZeitMeldungEntscheiden ; pour les autres types, dont « sonstige », c est toujours siehtAltAntrag.
    expect(APP).toContain("return istZeitMeldung(a.typ)?darfZeitMeldungEntscheiden(drole,a.typ):siehtAltAntrag(drole,a.typ);");
    expect(siehtAltAntrag("einsatzleiter", "sonstige")).toBe(false);
    expect(siehtAltAntrag("einsatzleiter", "urlaub")).toBe(true);
    expect(siehtAltAntrag("einsatzleiter", "krank")).toBe(true);
    expect(siehtAltAntrag("teamleiter", "sonstige")).toBe(true);
  });
});

// ------------------------------------------------------------
//  LE FUNKLOCH — « une seule demande, horodatée 06:05, pas 08:12 ».
//  Deux serrures, la doctrine S10 portée dans le modal legacy.
// ------------------------------------------------------------
describe("S37 · le trou de réseau ne fabrique ni deux demandes ni une fausse heure", () => {
  it("⑪ l'identité vient du BROUILLON, pas de l'horloge — et le dépôt rejoué ne réécrit rien", () => {
    expect(APP, "le brouillon porte son id dès sa naissance").toMatch(/const entwurfRef=useRef\("a"\+Date\.now\(\)/);
    expect(APP, "l'écran l'envoie").toMatch(/await onSubmit\(typ,\{entwurfId:entwurfRef\.current,erstellt,/);
    expect(APP, "le dépôt le REPREND au lieu d'en forger un neuf").toMatch(
      /const antragId=payload\.entwurfId\|\|\("a"\+Date\.now\(\)\);/);
    expect(APP, "et un id déjà déposé n'écrit pas de seconde ligne").toMatch(
      /if\(antraege\.some\(x=>x&&x\.id===antragId\)\)\{setModal\(null\);return\{ok:true,doppelt:true\};\}/);   // ma-audit-fix-1208 (B1/G1) : la porte rend un verdict ; le rejeu reste un succès sans seconde ligne
  });

  it("⑫ l'heure est celle du GESTE, pas celle de l'écriture", () => {
    // `erstellt` est pris AVANT `prepFile` et avant l'aller-retour : sur le
    // quai à 06:05, pas au retour de la 4G à 08:12.
    expect(APP).toMatch(/const erstellt=new Date\(\)\.toISOString\(\);\s*\n\s*if\(sendetRef\.current\)return;/);
    expect(APP).toMatch(/const erstelltIso=payload\.erstellt\|\|new Date\(\)\.toISOString\(\);/);
    // `...payload` ne doit PAS réécrire `erstellt` avec un `undefined` :
    // les deux champs de transport sortent du payload avant l'étalement.
    expect(APP).toMatch(/delete payload\.entwurfId;delete payload\.erstellt;/);
    // 05.09.2026 · S36, TROISIÈME OUVERTURE — LA LIGNE A CHANGÉ DE MAIN, PAS
    // DE SENS. Le bilan des cent (5.4, point 7) a fait descendre la garde du
    // chevauchement de l'ÉCRAN dans une PORTE (`abwesenheitTor`, module
    // abwesenheit) : le dépôt ne pose plus la liste lui-même, il construit
    // l'objet et le passe à la porte, qui relit le magasin avant d'écrire.
    // Ce que ⑫ mesure — `erstellt` vient du GESTE, et `...payload` ne le
    // réécrit pas avec un `undefined` — est inchangé. La borne suit le code ;
    // elle ne se desserre pas d'un cran, et elle nomme sa nouvelle sortie.
    expect(APP).toMatch(/erstellt:erstelltIso,\.\.\.payload\}(?:,me\))?;/);   // 23.11 : HF 22.11 (d9e14eee70) emballe l'objet dans antragMitMaId(…,me)
    expect(APP, "et c'est CET objet-là qui part à la porte")
      .toMatch(/const tor=await abwesenheitTor\.erfassen\(\{neu,schreibe:setAntraege\}\);/);
  });

  it("⑬ le second clic ne passe pas — et le verrou se ROUVRE si le dépôt est refusé", () => {
    expect(APP).toMatch(/const sendetRef=useRef\(false\);/);
    expect(APP).toMatch(/if\(sendetRef\.current\)return;\s*\n\s*sendetRef\.current=true;setBusy\(true\);/);
    // un verrou qui ne se rouvre jamais est une seconde panne : après le
    // refus S25 (chevauchement) l'homme doit pouvoir corriger et renvoyer.
    expect(APP).toMatch(/sendetRef\.current=false;setBusy\(false\);\};/);
  });
});
