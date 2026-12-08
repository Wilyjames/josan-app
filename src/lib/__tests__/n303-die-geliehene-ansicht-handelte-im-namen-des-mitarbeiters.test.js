// ============================================================
//  n°303 — LA VUE EMPRUNTÉE AGISSAIT AU NOM DU SALARIÉ.
//
//  LA RÈGLE VIENT DE PROPRIETAIRE, PAS DE MOI. Wortlaut 162 (21.08.2026,
//  réponse à Q7 : « corrige le 3 ») : « la vue empruntée est une vue de
//  LECTURE. Aucun contrôle n'y écrit un fait au nom du salarié — pas de
//  Bestätigung/Ablehnen, pas d'Anwesenheit, pas d'Ist-Zeiten, pas de
//  position GPS, pas d'Antrag (Vorschuss, Kraftstoff…), pas de message
//  de chat en son nom, pas de « gelesen & verstanden », pas de scan
//  matériel, pas de photo ni suppression de photo, pas de modification
//  d'adresse, de téléphone, de langue, de disponibilités, de contact
//  d'urgence. » Aucun SOLL de ce banc n'est lu dans le code corrigé.
//
//  LA MESURE D'AVANT — recensement du 20.08 en production (chunk
//  `index-CCWaamHi.js`), profil GESCHÄFTSFÜHRUNG → « Mitarbeiter-Ansicht ›
//  » → `T4-MA-STORNO`, onglet par onglet : ~60 contrôles ARMÉS, aucun
//  `disabled`. TROIS gardes `viewAs` existaient — `🔔 BENACHRICHTIGUNGEN`
//  et `✱ Passwort ändern` absents du DOM, et la sortie « Zurück zur
//  Disposition » (n°297) — et toutes les trois protègent le VISITEUR de
//  lui-même : aucune ne protégeait le salarié. Le n°302 avait ôté la
//  QUITTANCE DE LECTURE ; restait la plume.
//
//  LA CAUSE — famille (ii), une valeur que personne ne relit : `viewAs`
//  arrivait bien à `MA` (App l. 1039) mais ne descendait que dans trois
//  branches. Ni le Plan, ni les Anträge, ni le Profil, ni le Material, ni
//  les panneaux Unterkunft/Fahrgemeinschaft/Fahrzeug ne pouvaient savoir
//  QUI regarde.
//
//  CE QUI NE CHANGE PAS, et le banc le vérifie explicitement :
//   ① la procuration NOMMÉE de la l.167 — l'Einsatzplanner confirme
//      depuis SON écran, sous SON nom ;
//   ② les actes de Master/GF/Verwaltung depuis LEURS écrans ;
//   ③ les trois gardes existantes et le n°302.
//
//  DEUX ÉTAGES + l'étage SOURCE, là où le défaut vit :
//   UNIT   — la règle par la surface exportée de `lib/roles.js`.
//   SOURCE — le dépôt n'a NI jsdom NI testing-library (vérifié) : les
//            ~60 contrôles ne se rendent pas au banc. Le branchement est
//            donc prouvé sur la source, comme n°297, n°301 et n°302.
//   KETTE  — les VRAIS modules voisins, dans les DEUX sens :
//            · AMONT `legacy/App.jsx` → `lib/roles.js` : l'écran appelle
//              vraiment la règle et en tire `nurLesen`, qui descend dans
//              chaque enfant qui écrit ;
//            · AVAL  `lib/roles.js` → `modules/bestaetigung/logic.js` et
//              `modules/material/logic.js` : la décision de la règle
//              traverse les VRAIS lecteurs des faits du salarié — son
//              statut de Schicht et ce qu'il détient — et ces faits
//              restent IDENTIQUES sous des yeux étrangers.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { statusFuer } from "../../modules/bestaetigung/logic.js";
import { meinMaterial } from "../../modules/material/logic.js";
import {
  MA_ANSICHT_SPERRWORT, maAnsichtLesequittung, maAnsichtSchreibrecht,
} from "../roles.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const CHATS = readFileSync(
  new URL("../../modules/chat/components/MaChatSchichten.jsx", import.meta.url), "utf8");
const MATERIAL = readFileSync(
  new URL("../../modules/material/components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const KRAFTSTOFF = readFileSync(
  new URL("../../modules/kraftstoff/components/KraftstoffBereich.jsx", import.meta.url), "utf8");
const SONSTIGE = readFileSync(
  new URL("../../modules/antraege/components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
const LN = readFileSync(
  new URL("../../modules/ln/components/SakraLnBereich.jsx", import.meta.url), "utf8");

/** Le montage JSX d'un composant, lu tel qu'il est écrit — `[^>]*` ne suffit
 *  pas ici : les props portent des flèches (`()=>`), donc des `>`. */
function montage(quelle, nom) {
  const i = quelle.indexOf(`<${nom} `);
  if (i < 0) return "";
  // r363.7 : une prop peut porter un ELEMENT JSX (`lnZeile={<MaGrosseWarnung …/>}`) —
  // son `/>` n est pas la fin du montage. On ne cherche donc la borne
  // (`bisElementende`) qu en dehors des accolades, chaines sautees.
  let tiefe = 0;
  let saite = "";
  for (let p = i; p < quelle.length; p++) {
    const c = quelle[p];
    if (saite) {
      if (c === "\\") { p++; continue; }
      if (c === saite) saite = "";
      continue;
    }
    if (tiefe > 0 && (c === "'" || c === '"' || c === "`")) { saite = c; continue; }
    if (c === "{") tiefe++;
    else if (c === "}") tiefe--;
    else if (tiefe === 0 && (quelle.startsWith("/>", p) || quelle.startsWith("</", p)))
      return quelle.slice(i, p);
  }
  return bisElementende(quelle, i);
}

// ============================================================
//  UNIT — la règle, par la surface exportée
// ============================================================
describe("n303 UNIT — un fait sur quelqu'un ne naît que de lui", () => {
  it("① sous des yeux étrangers (`viewAs`), la vue n'ÉCRIT rien", () => {
    const s = maAnsichtSchreibrecht(true);
    expect(s.darfSchreiben).toBe(false);
    expect(s.grund).toBe("fremde_ansicht");
  });

  it("② dans sa propre vue, il agit pour lui-même — rien ne lui est retiré", () => {
    const s = maAnsichtSchreibrecht(false);
    expect(s.darfSchreiben).toBe(true);
    expect(s.grund).toBe("eigene_ansicht");
  });

  it("③ DIFFÉRENTIEL — c'est le drapeau, et lui seul, qui renverse la décision", () => {
    expect(maAnsichtSchreibrecht(true).darfSchreiben)
      .not.toBe(maAnsichtSchreibrecht(false).darfSchreiben);
  });

  it("④ un drapeau absent vaut « c'est sa propre vue » — le repli ne désarme personne", () => {
    for (const rien of [undefined, null, false, 0, ""]) {
      expect(maAnsichtSchreibrecht(rien).darfSchreiben, String(rien)).toBe(true);
    }
  });

  it("⑤ toute vue empruntée, quelle qu'en soit la marque, se tait", () => {
    for (const vrai of [true, 1, "chefin", {}]) {
      expect(maAnsichtSchreibrecht(vrai).darfSchreiben, String(vrai)).toBe(false);
    }
  });

  it("⑥ LE MOT QUI DIT POURQUOI existe, il est unique et il nomme le motif", () => {
    expect(typeof MA_ANSICHT_SPERRWORT).toBe("string");
    expect(MA_ANSICHT_SPERRWORT.length).toBeGreaterThan(20);
    expect(MA_ANSICHT_SPERRWORT).toMatch(/Mitarbeiter/);
  });

  it("⑦ LES DEUX ÉTAGES DE LA MÊME RÈGLE S'ACCORDENT (n°302 + n°303)", () => {
    // Une vue qui ne peut pas signer une LECTURE ne peut pas signer un ACTE :
    // les deux décisions naissent du même drapeau et ne divergent jamais.
    for (const v of [true, false, undefined, null, 1, "chefin"]) {
      expect(maAnsichtSchreibrecht(v).darfSchreiben, String(v))
        .toBe(maAnsichtLesequittung(v).quittiert);
    }
  });
});

// ============================================================
//  SOURCE — les portes recensées le 20.08, une par une
// ============================================================
describe("n303 SOURCE — les contrôles armés lisent enfin le drapeau", () => {
  it("⑧ `MA` tire `nurLesen` de la règle, et de rien d'autre", () => {
    expect(APP).toMatch(/const nurLesen=!maAnsichtSchreibrecht\(viewAs\)\.darfSchreiben;/);
    expect(APP).toMatch(/const sperrHinweis=\(\)=>toast\(tt\(MA_ANSICHT_SPERRWORT\),"warn"\);/);
    // AVANT : `viewAs` ne descendait nulle part ailleurs que dans les 3 gardes.
    expect(APP).toMatch(/import \{[^}]*maAnsichtSchreibrecht[^}]*\} from "\.\.\/lib\/roles\.js"/);
  });

  it("⑨ LE MOT EST À L'ÉCRAN — un bandeau, pas seulement un `title`", () => {
    expect(APP).toMatch(/\{nurLesen&&<div className="ma-nurlesen no-print" role="status">/);
    expect(APP).toMatch(/tt\("👁 Nur-Ansicht"\)/);
  });

  it("⑩ PLAN — Bestätigung, Anwesenheit, Ist-Zeiten, LN, PSA, GPS", () => {
    // ============================================================
    //  29.09.2026 · Z4 — ON ÉPINGLE LE FAIT, PLUS LA PLACE DANS LA LISTE.
    //
    //  Cette assertion demandait `nurLesen=false}` : le drapeau devait être le
    //  DERNIER paramètre de `MaPlan`, collé à l'accolade. Ce n'est pas ce que
    //  le n°303 protège — il protège que la vue empruntée arrive avec son
    //  drapeau, et que son défaut soit `false`. Épingler la place interdisait
    //  d'ajouter un paramètre : Z4 en a ajouté trois (les magasins que la vue
    //  `sakra` de la Zeiterfassung recompose), et le banc a rougi sur un code
    //  juste.
    //
    //  LA SIGNATURE EST DÉCOUPÉE, PAS DEVINÉE. Un `[^}]*` s'arrête au premier
    //  `}` et un `[^)]*` au premier `)` — or la signature porte maintenant un
    //  commentaire qui contient « (clause 226) ». On prend donc le texte entre
    //  `function MaPlan({` et le `}){` qui le ferme, et on refuse si on ne le
    //  trouve pas : une borne manquante rendrait une fenêtre fausse, donc un
    //  vert qui ne mesure rien.
    // ============================================================
    const SIG_VON = APP.indexOf("function MaPlan({");
    const SIG_BIS = APP.indexOf("}){", SIG_VON);
    expect(SIG_VON, "`MaPlan` n'existe plus sous ce nom").toBeGreaterThan(-1);
    expect(SIG_BIS, "la signature de `MaPlan` ne se referme pas").toBeGreaterThan(SIG_VON);
    const SIG = APP.slice(SIG_VON, SIG_BIS);
    expect(SIG, "`MaPlan` ne reçoit plus `nurLesen`, ou son défaut a changé")
      .toMatch(/[,{]\s*(\/\/[^\n]*\n\s*)*nurLesen=false\s*[,}]?/);
    //  24.10.2026 — CETTE LIGNE ÉPINGLAIT LA CHAÎNE EXACTE DES PROPS, et une
    //  garde VOISINE l'a fait rougir sans toucher à ce qu'elle protège : la
    //  Bestätigung porte désormais AUSSI `!wocheFreigegeben` (décision de
    //  Proprietaire du 24.10 : le Mitarbeiter navigue dans sa semaine à venir,
    //  mais il ne la confirme qu'une fois le plan envoyé). Ce que le n°303
    //  défend — la vue EMPRUNTÉE est inerte — est intact : `nurLesen` est
    //  toujours dans le `busy`, et la clause l'exige toujours. On mesure donc
    //  LE VERROU, pas la longueur de la ligne ; une garde de plus ne doit pas
    //  faire rougir une garde qui tient.
    expect(APP, "n°303 : `nurLesen` ferme la Bestätigung — d'autres gardes peuvent s'y ajouter")
      .toMatch(/<SchichtBestaetigung e=\{e\} status=\{bst\} busy=\{bstBusy\|\|nurLesen[^}]*\} onAntwort=\{antworte\}\/>/);
    expect(APP).toMatch(/const antworte=async\(e2,status,grund\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\);/);
    expect(APP).toMatch(/const wocheOk=async\(\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\);/);
    // 04.09 (ronde 7) : saveIst est async (il consulte istGeschlossen) — la premiere ligne reste la serrure.
    expect(APP).toMatch(/const saveIst=async\(e,dd,von,bis\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
    // 30.10.2026 (W1-g, 01-B2) : sendProblem est async (il attend la cloche) — la premiere ligne reste la serrure.
    expect(APP).toMatch(/const sendProblem=(async)?\(\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
    expect(APP).toMatch(/const askNotif=async\(\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
    expect(APP).toMatch(/if\(nurLesen\)return sperrHinweis\(\);\s*\n?\s*if\(!navigator\.geolocation\)/);
    // AVANT : le tri-état n'avait que `busy={bstBusy}` et le GPS partait nu.
    expect(APP).not.toMatch(/<SchichtBestaetigung e=\{e\} status=\{bst\} busy=\{bstBusy\} onAntwort/);
  });

  it("⑪ ANTRÄGE — les huit entrées, dont les DEUX qui touchent de l'argent", () => {
    expect(APP).toMatch(/function MaAntraege\(\{[^}]*nurLesen=false\}\)/);
    // le dépôt lui-même : garde AVANT le fichier, le journal et la notification
    // 05.09.2026 (verificateur) — BANC ADAPTE SUR SON MOTIF, JAMAIS SUR SA
    // REGLE, ET LA REGLE EST MESUREE PLUS DUREMENT QU'AVANT. Le motif exigeait
    // que la serrure soit COLLEE au `try{` ; le scenario S25 a pose entre les
    // deux la garde du chevauchement (« un jour ne compte jamais deux fois »),
    // qui refuse elle aussi AVANT le fichier et le journal. La regle de n°303
    // n'est pas « rien entre la serrure et le try », c'est « la serrure est la
    // PREMIERE chose que fait le depot, et elle est AVANT le try ». On mesure
    // desormais exactement cela, par les positions.
    {
      const dep = APP.slice(APP.indexOf("const submit=async(typ,payload)=>{"));
      // ma-audit-fix-1208 (revue, réserve 5) : la serrure rend maintenant un verdict (`sperrHinweis(),{ok:false}`) ; même place, même règle.
      const iSerrure = dep.indexOf("if(nurLesen)return sperrHinweis(),{ok:false};");
      const iTry = dep.indexOf("try{");
      expect(iSerrure, "la serrure du depot a disparu").toBeGreaterThan(0);
      expect(iSerrure, "la serrure passe APRES le try : le fichier, le journal et la cloche seraient deja partis")
        .toBeLessThan(iTry);
      // rien d'EXECUTABLE avant elle : ce qui precede n'est que du commentaire.
      expect(dep.slice(0, iSerrure).replace(/\/\/.*$/gm, "").replace(/\s+/g, ""))
        .toBe("constsubmit=async(typ,payload)=>{");
    }
    for (const t of ["urlaub", "krank", "gespraech"]) {
      expect(APP, t).toMatch(new RegExp(`<button \\{\\.\\.\\.gesperrt\\} onClick=\\{\\(\\)=>setModal\\("${t}"\\)\\}`));
    }
    // Vorschuss / Kraftstoff : l'argent passe par les modules, qui reçoivent le drapeau
    // B3 (08.11.2026, jeton de A) : le montage passe par KraftstoffEinstieg (qui rend TankMa ou l'ancien écran, même nurLesen).
    expect(montage(APP, "KraftstoffEinstieg")).toMatch(/nurLesen=\{nurLesen\}/);
    expect(montage(APP, "MaSonstigeAntraege")).toMatch(/nurLesen=\{nurLesen\}/);
    // 05.09.2026 (verificateur) — motif elargi, regle inchangee : la vue
    // pretee ferme toujours ce bouton (`nurLesen` reste dans la condition, a sa
    // place), et le scenario S37 a ajoute derriere elle le verrou du double
    // envoi (`|| sendet`). Un verrou de plus n'ouvre rien.
    expect(SONSTIGE).toMatch(/disabled=\{!!fehler \|\| nurLesen(?: \|\| \w+)*\}/);
    expect(SONSTIGE).toMatch(/function CheckinBlock\(\{ me, week, sa, toast, nurLesen = false \}\)/);
    expect(KRAFTSTOFF).toMatch(/nurLesen = false/);
  });

  
  it("⑬ CHAT — la plume, l'édition, la suppression… et UNE QUITTANCE QUE LE n°302 N'AVAIT PAS VUE", () => {
    expect(APP).toMatch(/function MaChat\(\{[^}]*nurLesen=false\}\)/);
    expect(APP).toMatch(/const sendDispo=\(\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
    expect(APP).toMatch(/\{frisch&&edD!==m\.id&&!nurLesen&&<span className="msg-editbar">/);
    // BALAYAGE DE FAMILLE du n°302 : ouvrir un fil de Schicht signait « lu ».
    expect(CHATS).toMatch(/useEffect\(\(\) => \{ if \(nurLesen\) return; chatRepository\.alsGelesen\(/);
    expect(CHATS).not.toMatch(/useEffect\(\(\) => \{ chatRepository\.alsGelesen\(/);
    // pire : ouvrir un fil PRIVÉ le CRÉAIT.
    expect(CHATS).toMatch(/const oeffneDirekt = useCallback\(async \(s, partnerName\) => \{\s*\n\s*if \(nurLesen\) return;/);
    expect(CHATS).toMatch(/if \(nurLesen \|\| \(!t && !anhang\) \|\| archiviert \|\| busy\) return;/);
  });

  it("⑭ MATERIAL — le scan, les trois issues d'une remise, le retour au Lager", () => {
    // B3 (08.11.2026, jeton de A) : le montage passe par MaterialMaEinstieg (MaterialMa ou l'ancien écran, même nurLesen).
    expect(montage(APP, "MaterialMaEinstieg")).toMatch(/nurLesen=\{nurLesen\}/);
    expect(MATERIAL).toMatch(/nurLesen = false \}\) \{/);
    expect(MATERIAL).toMatch(/<button className="ma-mat-scan no-print" disabled=\{nurLesen\}/);
    expect(MATERIAL).toMatch(/const buchen = async \(typ\) => \{\s*\n\s*if \(nurLesen\) return toast/);
    expect(MATERIAL).toMatch(/disabled=\{nurLesen\|\|\(!!b\.fotoId&&!uebergabeDetails\[b\.id\]\?\.fotoGeprueft\)\}/);
    // AVANT : le refus d'une remise (n°291/n°145, TEST 62) partait sans garde.
    expect(MATERIAL).not.toMatch(/<button className="ma-mat-scan no-print" onClick=\{\(\) => setScan\(true\)\}/);
  });

  it("⑮ LES TROIS PANNEAUX du profil — Unterkunft, Fahrgemeinschaft, Fahrzeug", () => {
    expect(APP).toMatch(/function MaUnterkunftPanel\(\{me,name,toast,nurLesen=false\}\)/);
    // EXT-02 · 28.10.2026 (PR #11) — le panneau reçoit aussi `weeks=null` (le hint
    // « Plan geändert, Fahrt wird geprüft », lecture seule). Ce qui est gardé ici
    // ne change pas : `nurLesen` reste là, faux par défaut ; une prop de plus,
    // défaut `null`, peut le suivre.
    expect(APP).toMatch(/function MaFahrgemeinschaftPanel\(\{me,name,toast,nurLesen=false(,[A-Za-z]+=null)*\}\)/);
    expect(APP).toMatch(/function MaFahrzeugPanel\(\{me,toast,sichtbar,fzDeepId,onFzConsumed,nurLesen=false\}\)/);
    // le protocole de véhicule se SIGNE : il ne s'ouvre plus par le lien QR non plus
    expect(APP).toMatch(/if\(!fzDeepId\|\|fp\.laedt\|\|nurLesen\)return;/);
  });

  it("⑯ LES ÉCRITURES SANS GESTE — l'anniversaire et la projection de semaine", () => {
    // Ouvrir la vue un jour d'anniversaire déposait un message dans sa boîte…
    // 16.10.2026 · BUGS-947 · L01 — L'ANCRE NOMMAIT LA CONDITION `bd`, et la
    // reparation du bloc d'anniversaire (S023-4/5/6/7) l'a remplacee par
    // `bdNeu` : « c'est son anniversaire ET le vœu n'est pas deja dans sa
    // boite ». LE FAIT GARDE EST LE MEME, ET C'EST LE SEUL QUI COMPTE ICI :
    // la vue EMPRUNTEE n'ecrit pas a sa place, donc `nurLesen` ferme l'effet.
    // On le derive sans nommer la condition d'anniversaire.
    // R3.4 (27.10.2026) : il n'y a plus d'effet — le vœu s'affiche et naît au
    // premier geste. La vue empruntée ne le montre ni ne l'écrit : `nurLesen`
    // ferme son identité même.
    expect(APP).not.toMatch(/useEffect\(\(\)=>\{if\(!bdNeu/);
    expect(APP, "la vue empruntee ecrirait de nouveau a sa place")
      .toMatch(/const idb=\(bdNeu&&me&&!nurLesen\)\?bdId:null;/);
    // …et le seul affichage d'une semaine verte écrivait `state:conf`.
    expect(APP).toMatch(/onLegacy:\(alleGruen(?:,zelle)?\)=>\{[\s\S]{0,400}?if\(nurLesen\)return;/);   // D5 (39) : les deux formes (OUI M4, tour 20:30Z n°7) — zelle sous mae:client seulement
    // l'assistant de premier démarrage n'est plus consommé à sa place
    expect(APP).toMatch(/\{me&&!me\.setupOk&&!nurLesen&&<FirstLogin/);
  });

  it("⑰ CE QUI N'EST PAS TOUCHÉ — la procuration nommée et les gardes existantes", () => {
    // ① l.167 : la Bestätigung par procuration vit dans le montage Dispo, PAS ici.
    //  24.10.2026 — CE REPÈRE ÉPINGLAIT LA LISTE DES PARAMÈTRES, et il a rougi
    //  sans que rien de ce que la clause protège ne bouge : le portail reçoit
    //  désormais `{data: weltRoh, ...}` (renommage de déstructuration, posé
    //  par le lot du portail Mitarbeiter) au lieu de `{data, ...}`. La clause
    //  ne mesure RIEN sur la signature — elle s'en sert seulement pour
    //  DÉLIMITER la vue MA avant d'y vérifier ses gardes. On repère donc la
    //  fonction par son nom, qui est ce qu'on voulait dire, et la délimitation
    //  reste vérifiée juste en dessous (i > 0, j > i).
    const i = APP.search(/function MA\(\{\s*data/);
    const j = APP.indexOf("// ---------- V13: Erst-Login");
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    const vueMa = APP.slice(i, j);
    expect(vueMa).not.toMatch(/quelle:"whatsapp"/);
    expect(APP).toMatch(/await bestaetigungRepository\.antwort\(\{/);
    // ② les trois gardes du n°297 / n°302 sont intactes
    expect(APP).toMatch(/\{!viewAs&&<Sec n="🔔" t=\{tt\("BENACHRICHTIGUNGEN"\)\}/);
    expect(APP).toMatch(/\{!viewAs&&<Sec n="✱" t=\{tt\("Passwort ändern"\)\}/);
    expect(APP).toMatch(/const a=maAnsichtAustritt\(viewAs\);/);
    expect(APP).toMatch(/quittiert=\{maAnsichtLesequittung\(viewAs\)\.quittiert\}/);
    // ③ le Schwarzes Brett garde SA garde — une seule règle pour un seul fait
    expect(APP).toMatch(/<MaAnschlaege me=\{me\} istSakra=\{\(sakraAushangMaIdAn\(\)\?istSakraRolle\(data,name,me&&me\.id\):istSakra\(data,name\)\)\} toast=\{toast\} quittiert=\{quittiert\}\/>/);   // n°1051 (A) : n°1038 (098c4583f2) juge le Sakra au maId sous ma:sakra_aushang_maid_1122 ; AUS = istSakra(data,name), la garde d'avant ; quittiert reste celui de la vue (maAnsichtLesequittung)
    // ④ le LN du Sakra reste OUVRABLE en lecture : l'affichage ne se ferme pas.
    //
    //  23.10.2026 — CE POINT ÉPINGLAIT UNE SIGNATURE, PAS LA RÈGLE. Il exigeait
    //  `const oeffnen = async (eintrag) => {`. Depuis le Wortlaut du 23.10
    //  (« tout ce qui est upload dans l app doit pouvoir etre visible
    //  etreouvrable..lorsquon clik dessus »), ce clic ne télécharge plus : il
    //  passe l'identifiant à l'autorité d'ouverture de la maison et n'a plus
    //  besoin d'être `async` lui-même. La signature a changé ; ce que le n°303
    //  défend, lui, n'a pas bougé — et c'est cela qui est tenu ici :
    //   · le geste d'ouverture EXISTE toujours sur cet écran ;
    //   · il n'est PAS derrière `nurLesen` : la vue empruntée LIT le Nachweis
    //     déjà déposé, même si elle ne peut pas en déposer, en remplacer ni en
    //     retirer un (c'est toute la ligne de partage du n°303) ;
    //   · et le bouton qui le déclenche ne porte aucun `disabled`.
    expect(LN).toMatch(/nurLesen = false(?:, \w+ = [^,}]+)* \}\) \{/);   // AUD-E5 4b (05.11) : « antraege = null » suit le drapeau, il n'ouvre rien
    const geste = LN.slice(LN.indexOf("const oeffnen = "), LN.indexOf("// =====", LN.indexOf("const oeffnen = ")));
    expect(LN.indexOf("const oeffnen = "), "le geste d'ouverture existe toujours").toBeGreaterThan(0);
    expect(geste, "n°303 : ouvrir un Nachweis déjà déposé n'est PAS derrière `nurLesen`")
      .not.toMatch(/nurLesen/);
    const knopf = LN.slice(LN.indexOf('onClick={() => oeffnen(d)}') - 220, LN.indexOf('onClick={() => oeffnen(d)}'));
    expect(knopf, "n°303 : et son bouton n'est pas désarmé en lecture").not.toMatch(/disabled=/);
  });

  it("⑱ LE MONTAGE — seul le montage `viewAs` porte le drapeau", () => {
    expect(APP).toMatch(/screen==="dispo"&&viewAsMa&&data&&<MA \{\.\.\.shared\} name=\{viewAsMa\} viewAs/);
    const k = APP.indexOf('{screen==="ma"&&data&&<MA {...shared} name={');   // M3 train-1208c : konto-fix G2 (l.3292) nomme la fiche ACTUELLE de session.maId avant le repli session.name — ancre sans le nom
    expect(k).toBeGreaterThan(0);
    expect(bisElementende(APP, k)).not.toMatch(/\bviewAs\b/);
  });
});

// ============================================================
//  KETTE — AMONT : l'écran appelle vraiment la règle, et la propage
// ============================================================
describe("n303 KETTE amont — `legacy/App.jsx` → `lib/roles.js`", () => {
  /** Les enfants de `MA` qui portent au moins un contrôle recensé le 20.08. */
  const ENFANTS = ["MaPlan", "MaChat", "MaAntraege", "MaterialMaEinstieg", "MaProfil",
    "MaFahrzeugPanel", "MaUnterkunftPanel", "MaFahrgemeinschaftPanel"];

  it("⑲ CHAQUE enfant qui écrit reçoit le drapeau — aucun n'est oublié", () => {
    for (const c of ENFANTS) {
      const m = montage(APP, c);
      expect(m, c).not.toBe("");
      expect(m, c).toMatch(/nurLesen=\{nurLesen\}/);
    }
  });

  it("⑳ `MaStunden` — le SEUL onglet déjà en lecture — n'a rien reçu, et c'est juste", () => {
    const m = APP.match(/<MaStunden[^>]*?\/>/s);
    expect(m).toBeTruthy();
    expect(m[0]).not.toMatch(/nurLesen/);
    // 22.10.2026, ORDRE DE PROPRIETAIRE (15 h 05, volet 3 du chantier ISTZEITEN) :
    // le miroir — l'onglet reçoit EN PLUS la carte des Befunds (`befund`),
    // pour que ses heures soient celles que la paie retient. L'INTENTION DE
    // LA CLAUSE NE BOUGE PAS : l'onglet reste en LECTURE SEULE. La carte est
    // la porte de LECTURE de Z3 (leser.js — « les ÉCRITURES ne passent
    // jamais par ici ») ; on le prouve sur la source, comme le reste du
    // banc : le montage ne passe QUE data/name/befund — aucun setter, aucune
    // poignée d'écriture, aucun mutiere* n'atteint cet onglet.
    // Audit 30.10.2026 · 03-K3 : la ligne du jour ouvre la Schicht au Plan —
    // une porte de NAVIGATION nommée (`zuSchichtImPlan`), qui ne touche que
    // l'onglet, la semaine et la cible ; aucune écriture n'est tendue.
    expect(APP).toMatch(/function MaStunden\(\{data,name,befund,onZuSchicht\}\)\{/);
    expect(m[0]).toMatch(/<MaStunden data=\{data\} name=\{name\} befund=\{befund\} onZuSchicht=\{zuSchichtImPlan\}\/>/);
    const tuer = APP.match(/const zuSchichtImPlan=\(z\)=>\{(.*?)\};/);
    expect(tuer).toBeTruthy();
    expect(tuer[1].replace(/set(Tab|Wi|SchichtZiel)\(/g, "")).not.toMatch(/set[A-Z]|schreib|mutiere|Repository|sSet/);
    expect(m[0]).not.toMatch(/set[A-Z]|schreib|mutiere|Repository/);
    // et dans le corps de l'onglet, `befund` n'est consommé que par le
    // reflet pur (`spiegelFuer`) — jamais tendu à une porte d'écriture.
    const corps = APP.slice(APP.indexOf("function MaStunden"), APP.indexOf("function MaChat"));
    expect(corps).toMatch(/spiegelFuer\(e,befund\)/);
    expect(corps).not.toMatch(/Repository\.|sSet\(/);
  });
});

// ============================================================
//  KETTE — AVAL : la décision traverse les VRAIS lecteurs de ses faits
// ============================================================
describe("n303 KETTE aval — `lib/roles.js` → `bestaetigung/logic.js` + `material/logic.js`", () => {
  // --- le fait n° 1 : le statut d'une Schicht (invariant STATUS) ---
  const MONDAY = "2026-08-17";
  const schicht = { id: "b0:t0:p0", block: 0, tag: 0, pi: 0, name: "T4-MA-STORNO",
    baustelle: "P-TEST48-ZUSCHLAG", von: "07:00", bis: "15:00", funktion: "Sakra" };

  /** Le geste réel du tri-état, sans React : la garde d'abord, l'écriture
   *  ensuite. Seule l'écriture (le repository) est simulée — la RÈGLE et le
   *  LECTEUR de statut sont les vrais. */
  const bestaetigen = (viewAs) => {
    let eintrag = null;
    const antworte = () => {
      if (!maAnsichtSchreibrecht(viewAs).darfSchreiben) return "gesperrt";
      eintrag = { st: "bestaetigt", ts: "2026-08-21T09:00:00.000Z", v: null, snap: null };
      return "geschrieben";
    };
    const ergebnis = antworte();
    return { ergebnis, status: statusFuer(schicht, MONDAY, null, eintrag, false) };
  };

  it("㉑ sous des yeux étrangers : rien n'est écrit, et SON statut reste `offen`", () => {
    const r = bestaetigen(true);
    expect(r.ergebnis).toBe("gesperrt");
    expect(r.status.st).toBe("offen");
    expect(r.status.ts).toBe(null);
  });

  it("㉒ dans sa propre vue : il confirme, et le VRAI lecteur voit `bestaetigt`", () => {
    const r = bestaetigen(false);
    expect(r.ergebnis).toBe("geschrieben");
    expect(r.status.st).toBe("bestaetigt");
    expect(r.status.ts).toBe("2026-08-21T09:00:00.000Z");
  });

  it("㉓ la visite ne lui coupe pas la parole : après elle, SA confirmation passe", () => {
    expect(bestaetigen(true).status.st).toBe("offen");
    expect(bestaetigen(false).status.st).toBe("bestaetigt");
  });

  // --- le fait n° 2 : ce qu'il détient (invariant MATERIAL) ---
  const inventar = [{ id: "kegel", name: "P-TEST40-Kegel", kategorie: "sicherung" }];
  /** État mesuré le 21.08 au TEST 62 : 4 pièces chez Pezun Kufof sur T12-C. */
  const sol = () => ([{ id: "m1", typ: "ausgabe", artikelId: "kegel", baustelle: "T12-C",
    empfaenger: "Pezun Kufof", menge: 4, ts: "2026-08-20T08:24:00.000Z" }]);

  /** Le geste réel du scan QR : la garde d'abord, le mouvement ensuite. */
  const mitnehmen = (viewAs) => {
    const bew = sol();
    if (maAnsichtSchreibrecht(viewAs).darfSchreiben) {
      bew.push({ id: "m2", typ: "ausgabe", artikelId: "kegel", baustelle: "T12-C",
        empfaenger: "Pezun Kufof", menge: 3, ts: "2026-08-21T10:00:00.000Z" });
    }
    return meinMaterial(inventar, bew, "Pezun Kufof");
  };

  it("㉔ MATERIAL — un scan sous des yeux étrangers ne charge PERSONNE : 4 restent 4", () => {
    const mein = mitnehmen(true);
    expect(mein.length).toBe(1);
    expect(mein[0].menge).toBe(4);
    expect(mein[0].baustelle).toBe("T12-C");
  });

  it("㉕ MATERIAL — dans sa propre vue le mouvement compte : 4 → 7", () => {
    const mein = mitnehmen(false);
    expect(mein.length).toBe(1);
    expect(mein[0].menge).toBe(7);
  });

  it("㉖ DIFFÉRENTIEL CROISÉ — le même drapeau gouverne les DEUX faits, dans le même sens", () => {
    expect(bestaetigen(true).status.st).toBe("offen");
    expect(mitnehmen(true)[0].menge).toBe(4);
    expect(bestaetigen(false).status.st).toBe("bestaetigt");
    expect(mitnehmen(false)[0].menge).toBe(7);
  });
});
