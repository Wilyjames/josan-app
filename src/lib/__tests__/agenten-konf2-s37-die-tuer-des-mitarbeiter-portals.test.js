// ============================================================
//  05.09.2026 · KONF2 · S37 — « LA PORTE DU PORTAIL DU MITARBEITER ».
//
//  POURQUOI CE BANC EXISTE. La confirmation KONF2 de S37 (voie2) est
//  revenue ROUGE sur ses CINQ lignes `repariert[]`, avec un seul et même
//  motif : « le portail d'ECRITURE du Mitarbeiter ne se rend que pour une
//  session dont le role REEL est mitarbeiter ; le clic sur « Mitarbeiter »
//  apres « Profil wechseln » garde le shell admin ». Le mesureur a bien
//  LU ce qu'il dit avoir lu (65 boutons de l'ecran de GESTION). Sa
//  conclusion, elle, nomme une porte qui n'existe pas — et passe a cote
//  de celle qui existe.
//
//  CE BANC NE JUGE PAS L'APP : il fixe la GEOGRAPHIE de la porte, une
//  fois, pour que la prochaine mesure ne repasse pas trois fois au meme
//  endroit. Il tient six faits, tous lus dans le source servi :
//
//   ① « Mitarbeiter » N'EST PAS un profil Dispo. `droleListe` ne rend que
//      des clefs de `DISPO_ALLOW` (sinon `[KEIN_PROFIL]`) : l'ecran
//      « Profil wahlen » ne peut PAS porter de tuile « Mitarbeiter ».
//      Le texte clique appartenait donc a un autre ecran — et c'est
//      exactement ce que le mesureur a vu.
//   ② Meme si la tuile existait : `chooseDrole` pose TOUJOURS
//      `{role:"dispo"}`. La porte des profils ne fabrique jamais de
//      session Mitarbeiter. Le mesureur avait raison sur le FAIT.
//   ③ LA PORTE QUI EXISTE, dans ce meme shell : le groupe de menu
//      « Mitarbeiter-Ansicht » (`MaViewSwitch`, offert a `istAdmin`) →
//      `<MA … viewAs>`. Le portail complet s'y rend, ses huit boutons
//      compris. Le mesureur a LU ce groupe au menu et ne l'a pas pousse.
//   ④ LE PIEGE D'INSTRUMENT qui l'explique : `naviZu` rend son verdict
//      sur `.side-grp-items button.on`, et les entrees de ce groupe-la
//      ne portent AUCUNE classe — un clic reussi y rend `ok:false`.
//      C'est un ROUGE D'INSTRUMENT, du meme sang que celui du 04.09 sur
//      les badges de compte (voir `_a9-navi.mjs`).
//   ⑤ CE QUE CETTE PORTE PERMET, ET CE QU'ELLE INTERDIT : la vue
//      empruntee est en lecture par LOI (`maAnsichtSchreibrecht`, n°303).
//      Elle confirme donc que le 8e bouton EXISTE et qu'il est VERROUILLE
//      — les deux faits de `repariert[0]` — et JAMAIS une ecriture.
//   ⑥ LA PORTE D'ECRITURE est un COMPTE, pas une bascule : `maStartZiel`
//      n'ouvre `screen:"ma"` que pour `profiles.role === "mitarbeiter"`.
//      Et le coffre du cadre SCHIRM ne porte qu'UN couple d'identifiants
//      (`anmeldenImFenster` n'accepte aucun compte) : aucune sonde de ce
//      depot ne peut s'authentifier sous `p-rolle-mitarbeiter`. Ce n'est
//      pas « temps insuffisant », c'est un mecanisme ABSENT, nomme ici.
//
//  13.10.2026 — LA GÉOGRAPHIE A UNE TROISIÈME PORTE. Proprietaire rapporte la
//  double casquette (Dimitri, Nya, Arthur : Disposition UND Mitarbeiter, un
//  seul compte parce qu'Auth refuse deux comptes sur un e-mail). Ce que ⑥
//  nommait « mécanisme ABSENT » existe désormais, et SEULEMENT sous cette
//  forme : un compte `role=disposition` RELIÉ à une fiche (`mitarbeiter_id`,
//  sinon e-mail — `eigeneAkte`, lib/profil-laden.js) reçoit sur « Profil
//  wählen » une tuile de plus, SA fiche (`EIGENE_AKTE` — un monde, pas un
//  métier : `istProfil` reste faux), qui pose une session RÉELLE
//  `{role:"ma",name}` — jamais `viewAs`. ① et ② restent vrais mot pour mot
//  (`droleListe` ne rend que des profils Dispo ; `chooseDrole` ne fabrique
//  jamais de session Mitarbeiter) : la porte neuve a son propre geste,
//  `chooseEigeneAkte`, et sa propre règle d'entrée, `profilEinstieg`.
//  `maStartZiel` (⑥) n'a pas bougé : pour un compte `mitarbeiter`, la porte
//  d'écriture reste le compte. Banc de la porte neuve :
//  agenten-szenario-doppelrolle-dispo-und-mitarbeiter.test.js.
//
//  Enfin ⑦ : les cinq lignes de `2026-09-05/37.fix.json` sont RELUES dans
//  le source d'aujourd'hui. Le ROUGE de KONF2 ne porte aucune valeur lue
//  differente d'un attendu — il porte une porte manquee.
//
//  LECTURE DU SOURCE — on n'efface que les deux formes SANS AMBIGUITE
//  (la ligne `//` et le commentaire JSX `{/* … */}`). Le `/* … */` nu se
//  confond avec les `*/` qui vivent dans les chaines d'App.jsx : un
//  balayage non apparie emporte des CENTAINES de lignes de vrai code et
//  le banc « passe » en ne regardant plus rien (avertissement du banc
//  S37, mesure faite ce jour-la).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { droleListe, maAnsichtSchreibrecht, MA_ANSICHT_SPERRWORT, KEIN_PROFIL } from "../roles.js";
import { maStartZiel } from "../profil-laden.js";
import { ABWESENHEIT_TYPEN } from "../../modules/abwesenheit/logic.js";

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const sansKommentar = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");

const APP = sansKommentar(lire("../../legacy/App.jsx"));
const NAVI = lire("../../../scripts/v10/schirm/proben/_a9-navi.mjs");
const COFFRE = lire("../../../scripts/v10/oeil/anmeldung-im-fenster.mjs");
const KONTEN = lire("../../../scripts/v10/oeil/rollen-konten.mjs");
// ⑧ — le garde des six langues, lu comme SOURCE (on mesure sa regle de
// lecture, pas son verdict : il est rouge depuis avant ce passage, pour une
// clef etrangere a S37 — « Zuletzt eingetragen »).

describe("KONF2 · S37 ⓪ — le banc regarde vraiment quelque chose", () => {
  it("le source lu n'a pas ete mange par le nettoyage des commentaires", () => {
    // Le piege nomme par le banc S37 : un balayage de commentaires mal
    // apparie emporte des centaines de lignes, et TOUT passe au vert
    // parce qu'il ne reste rien a contredire. On borne donc les deux
    // lectures : la taille, et deux ancres de code eloignees.
    // Mesure du 05.09 : App.jsx pese 1 051 285 signes bruts et 644 261
    // une fois les DEUX formes sûres ôtées — 61,3 %. Ce fichier est
    // commente a ce point-la. Le plancher est donc 55 %, pas 70 % : il
    // reste largement au-dessus de ce qu'un balayage `/* … */` non
    // apparie laisserait debout, et il ne se declenche pas sur la
    // respiration normale du fichier.
    const brut = lire("../../legacy/App.jsx");
    // Mesure du 01.10 : 1 317 058 bruts, 723 823 nettoyés — 54,96 %. Les
    // fusions W5 et M1 ont ajouté des commentaires, pas du code ; le plancher
    // descend à 50 %, toujours loin de ce qu'un balayage non apparié laisserait.
    expect(APP.length).toBeGreaterThan(brut.length * 0.50);
    expect(APP.length).toBeGreaterThan(400000);
    expect(APP).toMatch(/const\[screen,setScreen\]=useState\("landing"\);/);      // haut du fichier
    expect(APP).toMatch(/function MaAntraege\(\{onTeam,antraege,name,setModal,/);        // bas du fichier ; B3 (08.11.2026, jeton de A) : + onTeam en tête (montage Tank)
    expect(NAVI.length).toBeGreaterThan(2000);
    expect(COFFRE.length).toBeGreaterThan(2000);
    expect(KONTEN.length).toBeGreaterThan(2000);
  });
});

describe("KONF2 · S37 ① — « Mitarbeiter » n'est pas un profil : la tuile cliquee n'existe pas", () => {
  it("`droleListe` ne rend que des profils Dispo — un compte Mitarbeiter retombe sur KEIN_PROFIL", () => {
    // Le compte p-rolle-mitarbeiter porte role:"mitarbeiter", drole:null,
    // droles:[] (rollen-konten.mjs). Meme en lui pretant le mot comme
    // `drole`, la porte des profils ne le connait pas.
    expect(droleListe({ role: "mitarbeiter", drole: "mitarbeiter", droles: ["mitarbeiter"] }))
      .toEqual([KEIN_PROFIL]);
    expect(droleListe({ role: "mitarbeiter", drole: null, droles: [] })).toEqual([KEIN_PROFIL]);
    // …alors qu'un vrai profil Dispo passe, lui.
    expect(droleListe({ drole: "master", droles: ["master", "teamleiter"] }))
      .toEqual(["master", "teamleiter"]);
  });

  it("l'ecran « Profil wahlen » rend `droleList` — et, depuis le 13.10, la fiche du compte, qui n'est pas un profil", () => {
    // 13.10.2026 : la tuile Mitarbeiter que le mesureur croyait avoir cliquee
    // n'existait pas ; elle existe desormais, mais elle ne vient PAS de
    // `droleList` (toujours des profils Dispo, KEIN_PROFIL ecarte) — elle
    // vient de la fiche reliee au compte, par sa propre porte.
    expect(APP).toMatch(/<ProfilWahl account=\{account\} droleList=\{droleList\.filter\(d=>d!==KEIN_PROFIL\)\}/);
    expect(APP).toContain("eigeneAkte={eigeneFiche} onPickAkte={chooseEigeneAkte}");
    // 23.12.2026 (7ce792859cb, rollen:vertretung_menue_1223, AUS) : la liste du compte s'appelle droleListEigen ; droleList y ajoute au plus les profils
    // que la personne remplace aujourd'hui. Clé AUS : la même liste. Une Vertretung ne porte jamais « mitarbeiter ».
    expect(APP).toMatch(/const droleListEigen=useMemo\(\(\)=>droleListe\(account\),\[account\]\);const vertretungHeute=useVertretungHeute\(account,droleListEigen\);const droleList=useMemo\(\(\)=>mitVertretung\(droleListEigen,vertretungHeute\),\[droleListEigen,vertretungHeute\]\);/);
  });
});

describe("KONF2 · S37 ② — la porte des profils ne fabrique jamais de session Mitarbeiter", () => {
  it("`chooseDrole` pose TOUJOURS {role:\"dispo\"} — le mesureur a raison sur le fait", () => {
    expect(APP).toMatch(/setViewAsMa\(null\);setSession\(\{role:"dispo",drole:d\}\);setScreen\("dispo"\);/);
  });

  it("les DEUX seuls montages du portail MA, et ce qui les separe", () => {
    // La vue empruntee : elle porte `viewAs`.
    expect(APP).toMatch(/screen==="dispo"&&viewAsMa&&data&&<MA \{\.\.\.shared\} name=\{viewAsMa\} viewAs/);
    // La vraie session Mitarbeiter : PAS de `viewAs`. 13.10.2026 : le montage
    // porte une prop de plus (`onProfilwahl`, le retour de la double
    // casquette vers « Profil wählen ») — la fenetre de lecture s'elargit,
    // le fait garde ne change pas.
    // 10.12 : 00452f902d (konto-fix 1208 G2) — `name=` lit le nom actuel de la fiche de session.maId (repli session.name) : la fenetre suit.
    const propre = APP.match(/screen==="ma"&&data&&<MA \{\.\.\.shared\} name=\{[^\n]*?\|\|session\.name\/\*[^*]*\*\/\}[\s\S]{0,360}?\/>\}/);
    expect(propre, "le montage `screen===\"ma\"` du portail").toBeTruthy();
    expect(propre[0]).not.toMatch(/\bviewAs\b/);
  });

  it("13.10.2026 — la troisieme porte pose une session REELLE, jamais la vue empruntee", () => {
    expect(APP).toContain('const chooseEigeneAkte=()=>{if(!eigeneFiche)return;');
    expect(APP).toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name,maId:eigeneFiche.id||null});setScreen("ma");');
    // et `chooseDrole`, lui, ne la fabrique toujours pas.
    expect(APP).toContain("const chooseDrole=(d)=>{if(!droleList.includes(d))return;");
  });
});

describe("KONF2 · S37 ③④ — la porte qui existe, et le piege qui la fait rendre faux", () => {
  it("le groupe de menu « Mitarbeiter-Ansicht » est un groupe de nav ordinaire, offert a l'Administrator", () => {
    expect(APP).toMatch(/onViewAsMa&&istAdmin\(drole\)&&\(data\?\.stammdaten\?\.mitarbeiter\?\.length>0\)/);
    expect(APP).toMatch(/<MaViewSwitch list=\{data\.stammdaten\.mitarbeiter\} onPick=\{\(name\)=>\{onViewAsMa\(name\);/);
    // 05.11.2026 — le train 17 (a8813351a) a posé l'ancre data-anker="chefin-ma-ansicht" sur cette balise :
    // le gabarit, toujours au caractère près, l'inclut (une ancre est un contrat avec le tutoriel et gate-sweep).
    expect(APP).toMatch(/<button data-anker="chefin-ma-ansicht" className="side-grp-h" onClick=\{\(\)=>setOpen\(o=>!o\)\}><span>\{tt\("Mitarbeiter-Ansicht"\)\}<\/span>/);
  });

  it("ses entrees sont des `.side-grp-items > button` portant le NOM du Mitarbeiter", () => {
    const liste = APP.match(/\{list\.map\(m=><button key=\{m\.id\} onClick=\{\(\)=>onPick\(m\.name\)\}[\s\S]{0,140}?<\/button>\)\}/);
    expect(liste, "une entree par Mitarbeiter dans `.side-grp-items`").toBeTruthy();
    expect(liste[0]).toMatch(/<span>\{m\.name\}<\/span>/);
    // LE PIEGE : aucune classe sur ces boutons.
    expect(liste[0]).not.toMatch(/className=/);
  });

  it("PIEGE D'INSTRUMENT : `naviZu` juge sur `.side-grp-items button.on` — ce groupe n'en pose jamais", () => {
    expect(NAVI).toMatch(/document\.querySelector\("\.side-grp-items button\.on"\)/);
    // Le verdict de naviZu est une EGALITE de libelle sur l'entree `.on`.
    // 14.09.2026 — CE BANC EPINGLAIT UNE LIGNE, PAS UNE PROPRIETE.
    // Il exigeait le texte exact `return { ok: sansBadge(aktiv) === ... };`.
    // Le 13.09 au soir, naviZu a cesse de lire l'entree active UNE fois apres
    // un delai fixe de 2 500 ms — un pari, perdu des que la machine peine :
    // trois profils ont rendu « aucune entree n'est active », et le MEME ecran
    // du MEME profil avait REUSSI trois heures plus tot. Il attend desormais le
    // FAIT, en relisant jusqu'a vingt secondes.
    // Ce que ce banc garde vraiment est INTACT : le verdict se lit sur `.on` et
    // se compare badge retire. On epingle donc les DEUX FAITS, plus l'attente
    // neuve — une propriete se garde par ce qu'elle affirme, jamais par
    // l'orthographe d'une ligne.
    expect(NAVI).toContain("sansBadge(aktiv) === sansBadge(eintrag)");
    expect(NAVI, "le verdict se lit sur l entree active du menu")
      .toContain('document.querySelector(".side-grp-items button.on")');
    expect(NAVI, "on attend le FAIT, jamais un delai devine")
      .toMatch(/finAktiv|for \(;;\) \{[\s\S]{0,400}lireAktiv\(\)/);
    // Consequence mecanique, ecrite pour le prochain mesureur : sur le
    // groupe « Mitarbeiter-Ansicht », un clic REUSSI rend `ok:false` et
    // `aktiv:null` — la barre laterale disparait avec le shell. On lit
    // donc le verdict SUR L'ECRAN QUI S'OUVRE (la tabbar du portail),
    // jamais sur `.on`.
    expect(APP).toMatch(/const gesperrt=nurLesen\?\{disabled:true,title:tt\(MA_ANSICHT_SPERRWORT\)\}:\{\};/);
  });

  it("SECOND PIEGE : l'egalite stricte sur `innerText` rate toute entree SANS PHOTO", () => {
    // `naviZu` compare le libelle voulu au texte du bouton, A L'EGAL.
    // 08.10.2026, chaine 15 : le LAUF 3 (fde022a2e) ajoute une SECONDE branche
    // apres l egalite stricte, pour l entree dont la parenthese est devenue
    // infobulle (menue.js#ohneKlammer). L egalite stricte reste la PREMIERE
    // branche, inchangee : c est elle que ce piege decrit.
    expect(NAVI).toMatch(/\.filter\(\(x\) => nu\(x\.innerText\) === nu\(e\)(\)|\s*\|\|)/);
    // Or l'entree porte un Avatar AVANT le nom. Sans portrait, cet avatar
    // rend les INITIALES — du texte rendu, donc du `innerText`.
    const avatar = APP.slice(APP.indexOf("function Avatar({id,name,size=44})"),
      APP.indexOf("function LogoChip"));
    expect(avatar).toMatch(/\{initials\(name\|\|"\?"\)\}/);
    // S07 (KONF2) a pose `aria-hidden` sur cette moitie — ce qui repare le
    // NOM ACCESSIBLE et les lecteurs d'ecran. `innerText`, lui, est rendu
    // par la MISE EN PAGE : `aria-hidden` ne l'en retire pas. Le bouton
    // d'un salarie sans portrait se lit donc toujours « XY Nom Prenom ».
    expect(avatar).toMatch(/<div className="av" aria-hidden="true"/);
    // CONSEQUENCE, ecrite pour le prochain mesureur : on clique ce groupe
    // par SOUS-CHAINE du nom (ou par le nom accessible), jamais par
    // egalite stricte — et les nine temoins P-R01-* / P-KETTE n'ont pas
    // de portrait.
  });
});

describe("KONF2 · S37 ⑤ — ce que la vue empruntee confirme, et ce qu'elle ne pourra jamais confirmer", () => {
  it("la vue empruntee est en lecture PAR LOI", () => {
    expect(maAnsichtSchreibrecht(true)).toEqual({ darfSchreiben: false, grund: "fremde_ansicht" });
    expect(maAnsichtSchreibrecht(false)).toEqual({ darfSchreiben: true, grund: "eigene_ansicht" });
    expect(APP).toMatch(/const nurLesen=!maAnsichtSchreibrecht\(viewAs\)\.darfSchreiben;/);
    expect(MA_ANSICHT_SPERRWORT).toMatch(/Nur-Ansicht/);
  });

  it("le 8e bouton S37 s'y REND et s'y LIT — existant, nomme, et verrouille", () => {
    const bouton = APP.match(/<button \{\.\.\.gesperrt\} onClick=\{\(\)=>setModal\("sonstige"\)\} data-testid="antrag-sonstige">[\s\S]{0,120}?<\/button>/);
    expect(bouton, "le bouton du portail MA, avec son repere stable").toBeTruthy();
    expect(bouton[0]).toMatch(/Sonstiger Antrag/);
    // Il vit dans la meme grille que ses sept voisins — donc il se rend
    // partout ou `MaAntraege` se rend, vue empruntee comprise.
    expect(APP).toMatch(/<div className="antr-btns four antr-separated">/);
    // 07.11 T2-a v20 (recalage nommé) : le même montage sert l'onglet Tank (nur="kraftstoff").
    // APRÈS-A 09.11 (parité 2, jeton de A) : onTeam={zuTeam}, qui mène toujours à Team (setTab("chat")) — la vue empruntée (nurLesen) reste passée.
    expect(APP).toMatch(/const zuTeam=\(a\)=>\{setTeamZiel\(teamAbteilungZiel\(a\)\);setTab\("chat"\);\};/);
    expect(APP).toMatch(/\(tab==="antr"\|\|tab==="tank"\)&&<MaAntraege onTeam=\{zuTeam\} key=\{tab\} nur=\{tab==="tank"\?"kraftstoff":null\} antraege=\{antraege\}[\s\S]{0,260}?nurLesen=\{nurLesen\}/);
  });

  it("…mais l'ECRITURE y est fermee : la moitie « depot » de S37 ne peut pas s'y mesurer", () => {
    // `gesperrt` = {disabled:true, title:MA_ANSICHT_SPERRWORT} des que viewAs.
    // Donc : bouton lisible, clic impossible. Toute sonde qui attend un
    // depot depuis cette porte attendra pour toujours.
    expect(APP).toMatch(/\{nurLesen&&<div className="ma-nurlesen no-print" role="status">/);
  });
});

describe("KONF2 · S37 ⑥ — la porte d'ecriture est un COMPTE, et le coffre n'en porte qu'un", () => {
  it("`maStartZiel` n'ouvre le portail que pour `profiles.role === \"mitarbeiter\"`", () => {
    const mitarbeiter = [{ id: "w3a8s42", name: "P-R01-VOLLZEIT", email: "p-rolle-mitarbeiter@josan-test.invalid" }];
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42", mitarbeiter }))
      .toEqual({ ziel: "ma", name: "P-R01-VOLLZEIT" });
    // Une session Dispo — celle du couloir — n'y entre par aucun chemin.
    expect(maStartZiel({ role: "disposition", mitarbeiterId: "w3a8s42", mitarbeiter }))
      .toEqual({ ziel: "rolle_unbekannt", name: null });
    // 10.12 : 00452f902d (konto-fix 1208 G1) — la maId est celle de la fiche TROUVEE par eigeneAkte (id du compte, sinon e-mail).
    expect(APP).toContain('setSession({role:"ma",name:ziel.name,maId:(eigeneAkte({mitarbeiterId:account.mitarbeiter_id,email:account.email,mitarbeiter:data?(data.stammdaten?.mitarbeiter||[]):null})||{}).id||null});setScreen("ma");routedRef.current=true;');
  });

  it("le compte existe et pointe le temoin — mais le coffre DPAPI ne choisit aucun compte", () => {
    expect(KONTEN).toMatch(/mail: "p-rolle-mitarbeiter@josan-test\.invalid", mitarbeiterId: "w3a8s42"/);
    // Le geste de connexion colle DEUX champs fixes du coffre. Aucun
    // parametre de compte n'existe : `anmeldenImFenster(page, opts)` ne
    // lit ni mail, ni e-mail, ni konto dans `opts`.
    expect(COFFRE).toMatch(/colleEtVide\(page, "form input\[type=email\]", "Username"\)/);
    expect(COFFRE).not.toMatch(/opts\.(mail|email|konto|benutzer)/);
    // => aucune sonde de ce depot ne peut ouvrir une session sous
    //    p-rolle-mitarbeiter. Mecanisme ABSENT, pas mesure manquee.
  });
});

describe("KONF2 · S37 ⑦ — les cinq lignes du fix, relues dans le source servi", () => {
  it("[0] le TYPE existe : ANTRAG_META, le mot, la cible, et rien dans les absences", () => {
    expect(APP).toMatch(/sonstige:\{label:"Sonstiger Antrag",ic:"📝"/);
    // 15.11.2026 (gel 41, M4 18lt, au 42) : d9c0e7cda9 (T05) ajoute nachmeldung et reklamation APRÈS sonstige ; la cible de sonstige ne bouge pas.
    expect(APP).toMatch(/sonstige:\["dispo:teamleiter"\],nachmeldung:\["dispo:einsatzleiter"\],reklamation:\["dispo:lohn"\]\};/);
    expect(APP).toMatch(/sonstige:"Sonstiger Antrag",gespraech:"Mitarbeitergespräch",nachmeldung:"Tag-Nachmeldung",reklamation:"Stunden-Reklamation"\};/);   // 15.11.2026 : d9c0e7cda9 (T05) ajoute les deux mots après le Gespräch   // 11.11.2026 (lot C, P005-02) : le Gespräch a son mot aussi
    expect(ABWESENHEIT_TYPEN).not.toContain("sonstige");
  });

  it("[1] l'identite naît du BROUILLON, pas de l'horloge — et un id deja depose n'ecrit rien", () => {
    expect(APP).toMatch(/const entwurfRef=useRef\("a"\+Date\.now\(\)\+"-"\+Math\.random\(\)/);
    expect(APP).toMatch(/const sendetRef=useRef\(false\);/);
    expect(APP).toMatch(/const antragId=payload\.entwurfId\|\|\("a"\+Date\.now\(\)\);/);
    // 10.12 : f62359f0df (ma-audit-fix-1208 B1/G1) — submit rend un verdict ; le doublon sort toujours sans rien ecrire.
    expect(APP).toMatch(/if\(antraege\.some\(x=>x&&x\.id===antragId\)\)\{setModal\(null\);return\{ok:true,doppelt:true\};\}/);
  });

  it("[2] l'heure naît du GESTE — et `...payload` ne peut pas la rendre indefinie", () => {
    expect(APP).toMatch(/const erstelltIso=payload\.erstellt\|\|new Date\(\)\.toISOString\(\);/);
    expect(APP).toMatch(/delete payload\.entwurfId;delete payload\.erstellt;/);
    const ligne = APP.match(/const neu=(?:antragMitMaId\()?\{id:antragId,typ,name,status:"eingereicht",erstellt:erstelltIso,\.\.\.payload\}(?:,me\))?;/);   // 23.11 : HF 22.11 (d9e14eee70) emballe l'objet dans antragMitMaId(…,me) — l'étalement reste après erstellt
    expect(ligne, "les deux champs de transport sortent AVANT l'etalement").toBeTruthy();
    // Cote modal : l'instant est pris avant le verrou d'envoi et avant le fichier.
    const ok = APP.match(/const erstellt=new Date\(\)\.toISOString\(\);[\s\S]{0,200}?sendetRef\.current=true;setBusy\(true\);/);
    expect(ok, "l'heure du geste est prise AVANT l'envoi").toBeTruthy();
  });

  it("[3] l'etiquette de la piece jointe nomme ce qu'on ouvre", () => {
    // La FORME a change au second passage KONF2 (voir ⑧) : le ternaire est
    // sorti de tt(), chaque branche appelle tt() sur sa propre clef. Le
    // rendu est identique au signe pres ; c'est le garde des six langues
    // qui gagne la vue.
    expect(APP).toMatch(/a\.typ==="krank"\?tt\("📎 AU-Bescheinigung herunterladen"\):tt\("📎 Dokument herunterladen"\)/);
  });

  it("[4] le texte est OBLIGATOIRE, et le refus garde son motif", () => {
    expect(APP).toMatch(/if\(typ==="sonstige"&&!String\(detail\|\|""\)\.trim\(\)\)/);
    expect(APP).toMatch(/return setFehler\(tt\("Bitte dein Anliegen beschreiben\."\)\);/);
  });
});

// ============================================================
//  KONF2 · S37 ⑧ — « SECHS SPRACHEN » : LE DEFAUT QUE LE ROUGE CACHAIT.
//
//  Le titre du scenario dit « sechs Sprachen ». Personne ne l'avait mesure :
//  la confirmation s'est arretee a la porte du portail, et le fix du matin a
//  RENDU ses sept chaines dans les six langues (`i18n_manquant`) sans que
//  quiconque verifie ce que le CATALOGUE porte deja.
//
//  MESURE DU 05.09 (grep sur src/i18n.auto.js, 5 langues fr/en/tr/pl/ro) :
//    · « 📎 AU-Bescheinigung herunterladen »  → 5/5  (l.2980, 9435, 15869, 22323, 28745)
//    · « 📎 Dokument herunterladen »          → 0/5  ← la clef que S37 a creee
//    · « Mitarbeitergespräch »                → 0/5  ← le SEUL des six labels
//                                                      d'ANTRAG_META sans traduction
//    · « Krankmeldung gesendet — gute Besserung! » → 0/5
//  Les cinq autres labels d'ANTRAG_META (Urlaub / Abwesenheit · Krankmeldung
//  (AU) · Vorschuss · Schicht-Tausch · Sonstiger Antrag) ont leurs 5/5.
//
//  POURQUOI LE GARDE NE LES VOYAIT PAS — trois formes, une seule cause.
//  `src/__tests__/i18n.coverage.test.js` ne retient une clef que sur
//  `tt(StringLiteral)`. Or ces trois chaines arrivent a l'ecran autrement :
//    (a) TERNAIRE PASSE A tt()   — `tt(a.typ==="krank"?"A":"B")` : l'argument
//        est une ConditionalExpression. C'est le seul des trois qu'un
//        CORRECTEUR peut reparer sans toucher au catalogue, et il l'est :
//        le ternaire sort de tt(), chaque branche porte son appel litteral.
//    (b) VALEUR DE TABLE        — `tt(M.label)` sur ANTRAG_META : la clef est
//        une MemberExpression. Elle reste invisible au garde ; elle est
//        NOMMEE ici et rendue dans `i18n_manquant`.
//    (c) ARGUMENT DE `toast()`  — traduit au point de rendu unique
//        (`toastText`, App.jsx l.1993), jamais par un `tt("…")` litteral.
//
//  CE BANC NE MESURE PAS LE CATALOGUE (il se remplira, et un banc qui
//  rougit quand la dette est payee est un piege). Il tient la CHAINE
//  CAUSALE, qui elle ne bouge pas : le mecanisme de repli de tt/ttFor, la
//  regle de lecture du garde, et la forme reparee du site (a).
// ============================================================
describe("KONF2 · S37 ⑧ — la porte des six langues", () => {
  
  
  it("(a) REPARE — l'etiquette de la piece jointe presente DEUX clefs litterales au garde", () => {
    expect(APP).toMatch(/a\.typ==="krank"\?tt\("📎 AU-Bescheinigung herunterladen"\):tt\("📎 Dokument herunterladen"\)/);
    // …et plus AUCUN ternaire n'est passe a tt() sur ce site.
    expect(APP).not.toMatch(/tt\(a\.typ==="krank"\?/);
  });

  it("(b) NOMME — les six labels d'ANTRAG_META n'atteignent l'ecran que par `tt(M.label)`", () => {
    // Les deux sites de rendu : la liste du decideur et celle du Mitarbeiter.
    expect(APP).toMatch(/<b>\{a\.name\}<\/b> · \{tt\(M\.label\)\}/);
    expect(APP).toMatch(/const M=ANTRAG_META\[a\.typ\]\|\|ANTRAG_META\.urlaub;/);
    // La clef est une valeur de table — jamais un litteral au site d'appel.
    for (const lbl of ["Urlaub / Abwesenheit", "Krankmeldung (AU)", "Mitarbeitergespräch",
      "Vorschuss", "Schicht-Tausch", "Sonstiger Antrag"])
      expect(APP, lbl).toMatch(new RegExp('label:"' + lbl.replace(/[/()]/g, "\\$&") + '"'));
  });

  it("(c) NOMME — un toast n'est traduit qu'au point de rendu unique", () => {
    expect(APP).toMatch(/export const toastText=\(msg\)=>typeof msg==="string"\?tt\(fehlerKlartext\(msg\)\):msg;/);
    // 10.12 : 463fb86661 (ui:toast_ohne_doppel_1210) — l'ajout passe par toastHinzu ; la traduction reste au seul point toastText.
    expect(APP).toMatch(/setToasts\(t=>toastHinzu\(t,\{id,msg:toastText\(msg\),type\}\)\);/);
    // Le toast du depot d'Antrag passe deux chaines NUES a cette porte.
    // 10.12 : 6528f3dd26 (app:fix_tranche4_1208, constat 36) — sous FIX4 les deux chaines passent aussi par tt ; AUS : NUES comme avant.
    expect(APP).toMatch(/toast\(wartetInSchlange\("state:antraege"\)\?WARTET_TEXT:\(FIX4\(\)\?tt\(typ==="krank"\?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet"\):\(typ==="krank"\?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet"\)\)\);/);   // hotfix 33a BA01-APP-3 : transposé (WARTET_TEXT hors ligne) ; les chaînes restent NUES
  });
});
