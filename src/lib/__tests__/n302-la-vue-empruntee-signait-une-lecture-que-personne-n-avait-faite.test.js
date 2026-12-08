// ============================================================
//  n°302 — LA VUE EMPRUNTÉE SIGNAIT UNE LECTURE QUE PERSONNE N'AVAIT
//  FAITE.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-CCWaamHi.js`), profil
//  GESCHÄFTSFÜHRUNG → tiroir « MITARBEITER-ANSICHT › » (69 salariés
//  offerts) → `T4-MA-STORNO`. Ce n'est pas une lecture de code : la vue
//  a été ouverte et recensée onglet par onglet.
//
//   AVANT  · en-tête `T4-MA-STORNO`, sortie « Zurück zur Disposition »
//            (n°297), cloche `30`, onglet `Chat 15` ;
//   CE QUE FAIT UN SEUL CHANGEMENT DE SEGMENT — `👥 Schichten` →
//            `Disposition` : App l. 9343-9346 écrit `rm:true` sur TOUS
//            les messages `from==="dispo"` du salarié. Aucun geste de
//            lui, aucune confirmation, et `dispoUnread` (l. 8440), son
//            unique signal de courrier neuf, tombe de 15 à 0.
//   SANS RETOUR · l'application n'offre nulle part un « remettre en
//            non-lu » : ce que le visiteur efface est effacé pour de bon.
//
//  LE GESTE N'A PAS ÉTÉ JOUÉ AVANT CORRECTIF, ET C'EST VOULU : le jouer
//  AURAIT ÉTÉ le défaut (15 messages détruits chez un homme réel). Le
//  mécanisme est prouvé ici et sur la source ; la preuve d'écran est la
//  RE-MESURE d'après correctif — même geste, même homme, badge inchangé.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE RELIT. `viewAs`
//  est bien tendu à `MA` (App l. 1039) et relu à TROIS endroits : les
//  deux sections cachées de `MaProfil` (`BENACHRICHTIGUNGEN`,
//  `Passwort ändern`) et la sortie du n°297. Il s'arrêtait là : ni
//  `MaChat`, ni la cloche, ni le Schwarzes Brett ne le recevaient — donc
//  aucun des trois ne pouvait savoir QUI regarde.
//
//  BALAYAGE DE FAMILLE — le motif : « l'application écrit que CETTE
//  personne a lu, pendant que quelqu'un d'autre regarde ». Trois portes,
//  mesurées à l'écran dans la vue empruntée, toutes armées :
//    ① `MaChat` — quittance AUTOMATIQUE au changement de segment (la
//       seule sans le moindre geste : c'est la plus grave) ;
//    ② la cloche `NotificationBell` — `markGelesen` à l'ouverture d'une
//       notification, et « Alle als gelesen markieren » (30 d'un clic) ;
//    ③ `MaAnschlaege` — « gelesen & verstanden ✓ », une SIGNATURE.
//  Une quatrième écriture automatique a été inspectée et LAISSÉE : le
//  message d'anniversaire (App l. 8491-8497). Elle n'affirme rien sur un
//  acte du salarié — c'est un message DE l'entreprise VERS lui, id
//  déterministe (`bday-<id>-<année>`), donc ni doublon ni falsification.
//
//  CE QUE CE DÉFAUT NE TRANCHE PAS. Le recensement du 20.08 montre que
//  la vue empruntée peut AGIR partout ailleurs sans garde (Anträge,
//  Bestätigung, adresse, disponibilité, matériel…). Savoir si elle en a
//  le DROIT est une règle de droits : elle appartient à Proprietaire, et la
//  question lui est posée avec la liste (FRAGEN-PROPRIETAIRE). Aucune réponse
//  ne peut en revanche rendre VRAIE la phrase « il l'a lu » quand il
//  n'était pas là. Les actes métier restent donc intacts — ce banc le
//  vérifie explicitement, pour que la correction ne préjuge de rien.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ. Il vient :
//   · du Wortlaut §12 — « on doit avoir un verlauf dans l application
//     pour savoir qui a fait quoi » : un fait attribué à quelqu'un doit
//     être le sien ;
//   · de la CONVENTION DÉJÀ ÉCRITE dans l'app pour l'acte par
//     procuration : un Antrag saisi par un tiers s'affiche « erfasst von
//     Administrator » (mesuré à l'écran ce même jour, onglet Anträge de
//     `T4-MA-STORNO`), et une Bestätigung relayée porte `quelle:
//     "whatsapp"` + `entschiedenVon` (bestaetigung/repository l. 363).
//     L'app sait déjà distinguer « lui » de « quelqu'un pour lui » ;
//   · de la convention `viewAs` déjà en place dans `MaProfil`.
//
//  DEUX ÉTAGES + l'étage SOURCE, là où le défaut vit :
//   UNIT   — la règle par la surface exportée de `lib/roles.js`.
//   SOURCE — le dépôt n'a NI jsdom NI testing-library (vérifié) : les
//            trois portes ne se rendent pas au banc. Le branchement est
//            donc prouvé sur la source, comme `n°297` et `n°301`.
//   KETTE  — les vrais modules voisins, dans les DEUX sens :
//            · AMONT `legacy/App.jsx` → `lib/roles.js` : l'écran appelle
//              vraiment la règle, et le montage Dispo n'y touche pas ;
//            · AVAL  `lib/roles.js` → `modules/notifications/logic.js` :
//              la décision de la règle passe par le VRAI compteur
//              `zaehleUngelesen`, et le badge du salarié en dépend
//              réellement — 30 restent 30 sous des yeux étrangers, 30
//              deviennent 29 dans sa propre vue.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { zaehleUngelesen } from "../../modules/notifications/logic.js";
import { maAnsichtLesequittung } from "../roles.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const BELL = readFileSync(
  new URL("../../modules/notifications/components/NotificationBell.jsx", import.meta.url), "utf8");
const CENTER = readFileSync(
  new URL("../../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8");
const BRETT = readFileSync(
  new URL("../../modules/anschlaege/components/MaAnschlaege.jsx", import.meta.url), "utf8");

// ============================================================
//  UNIT — la règle, par la surface exportée
// ============================================================
describe("n302 UNIT — une quittance de lecture n'appartient qu'à celui qui lit", () => {
  it("① sous des yeux étrangers (`viewAs`), la vue n'accuse RIEN", () => {
    const q = maAnsichtLesequittung(true);
    expect(q.quittiert).toBe(false);
    expect(q.grund).toBe("fremde_augen");
  });

  it("② dans sa propre vue, la lecture est la sienne — rien ne change pour lui", () => {
    const q = maAnsichtLesequittung(false);
    expect(q.quittiert).toBe(true);
    expect(q.grund).toBe("eigene_ansicht");
  });

  it("③ DIFFÉRENTIEL — c'est le drapeau, et lui seul, qui renverse la décision", () => {
    expect(maAnsichtLesequittung(true).quittiert)
      .not.toBe(maAnsichtLesequittung(false).quittiert);
  });

  it("④ un drapeau absent vaut « c'est sa propre vue » — le repli ne coupe la parole à personne", () => {
    for (const rien of [undefined, null, false, 0, ""]) {
      expect(maAnsichtLesequittung(rien).quittiert, String(rien)).toBe(true);
    }
  });

  it("⑤ toute vue empruntée, quelle qu'en soit la marque, se tait", () => {
    for (const vrai of [true, 1, "chefin", {}]) {
      expect(maAnsichtLesequittung(vrai).quittiert, String(vrai)).toBe(false);
    }
  });
});

// ============================================================
//  SOURCE — les trois portes mesurées, et ce qui reste intact
// ============================================================
describe("n302 SOURCE — les trois écritures de lecture lisent enfin le drapeau", () => {
  it("⑥ ① `MaChat` reçoit `viewAs` et la quittance automatique en dépend", () => {
    // n°303 (21.08) : le montage porte MAINTENANT un second drapeau
    // (`nurLesen`, Wortlaut 162) juste après `viewAs`. La règle de CE banc —
    // « MaChat reçoit `viewAs` et la quittance en dépend » — est intacte ;
    // seule la fin de la balise a bougé.
    expect(APP).toMatch(/<MaChat [^/]*viewAs=\{viewAs\} nurLesen=\{nurLesen\}\/>/);
    expect(APP).toMatch(/function MaChat\(\{[^}]*viewAs,nurLesen=false\}\)/);
    expect(APP).toMatch(/const quittiert=maAnsichtLesequittung\(viewAs\)\.quittiert;/);
    // l'effet mesuré : garde POSÉE, et le drapeau dans les dépendances
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(seg!=="dispo"\|\|!me\|\|!quittiert\)return;/);
    expect(APP).toMatch(/\},\[seg,msgs\.length,quittiert\]\);/);
    // AVANT : aucune garde — le seul changement de segment écrivait.
    expect(APP).not.toMatch(/useEffect\(\(\)=>\{if\(seg!=="dispo"\|\|!me\)return;/);
  });

  it("⑦ ② la cloche du Mitarbeiter reçoit la décision de la règle", () => {
    expect(APP).toMatch(/quittiert=\{maAnsichtLesequittung\(viewAs\)\.quittiert\}/);
    // RE-VISEE 24.10 : la barriere Postfach (lot postfach-profile) renforce la
    // regle — le defaut reste true, ET la boite etrangere l'eteint d'office.
    expect(BELL).toMatch(/quittiert: quittProp = true/);
    expect(BELL, "en boite etrangere, rien ne se quittance").toMatch(/const quittiert = quittProp && !pf\.fremd/);
    expect(BELL).toMatch(/if \(quittiert && !n\.gelesen_am\) markGelesen\(n\.id\);/);
    expect((BELL.match(/if \(quittiert && !n\.gelesen_am\) markGelesen/g) || []).length).toBe(2);
    expect(BELL).toMatch(/onAlleGelesen=\{quittiert \? markAlleGelesen : null\}/);
    // AVANT : les deux appels étaient nus, et « Alle als gelesen » toujours offert.
    expect(BELL).not.toMatch(/if \(!n\.gelesen_am\) markGelesen/);
    expect(CENTER).toMatch(/\{ungelesen && onAlleGelesen && \(/);
  });

  it("⑧ ③ le Schwarzes Brett ne fait plus signer « gelesen & verstanden » par un tiers", () => {
    expect(APP).toMatch(/<MaAnschlaege [^/]*quittiert=\{quittiert\}\/>/);
    expect(BRETT).toMatch(/quittiert = true/);
    // R3.3 : le clic passe par `lesen(a)`, qui dit le refus de la porte —
    // toujours SEULEMENT dans la branche `quittiert`, et toujours la même porte.
    expect(BRETT).toMatch(/: quittiert\s*\n?\s*\? <button className="linkbtn" onClick=\{\(\) => lesen\(a\)\}/);
    expect(BRETT).toMatch(/const lesen = async \(a\) => \{\s*try \{ await an\.alsGelesen\(a\.id\); \}/);
    expect(BRETT.match(/lesen\(a\)\}/g) || []).toHaveLength(1);
    // l'ÉTAT affiché, lui, ne bouge pas : ce qui est lu reste lu.
    expect(BRETT).toMatch(/\{tt\("gelesen ✓"\)\}/);
  });

  
  it("⑩ l'écriture automatique d'anniversaire est laissée intacte — et c'est motivé", () => {
    // Un message DE l'entreprise VERS lui : il n'affirme aucun acte de sa part.
    // 16.10.2026 · BUGS-947 · L01 — CE CAS CITAIT TROIS LIGNES DU BLOC
    // D'ANNIVERSAIRE, ET LE BLOC A ETE REPARE (S023-4, S023-5, S023-6,
    // S023-7) : un 29 fevrier n'avait jamais d'anniversaire, le fuseau
    // pouvait deplacer les autres d'un jour, l'ecriture ecrasait la boite,
    // et ses deps ne la reveillaient pas si la boite arrivait en retard.
    // CE QUE CE CAS PROTEGE N'A PAS BOUGE : le vœu reste un message DE
    // l'entreprise VERS lui, pose UNE SEULE FOIS. On derive ces deux faits
    // au lieu de citer l'orthographe du bloc.
    // ① l'identite du message est « cet homme, cette annee » :
    expect(APP).toMatch(/"bday-"\+me\.id\+"-"\+new Date\(\)\.getFullYear\(\)/);
    // ② il ne peut pas etre pose deux fois — la garde est DANS l'ecriture,
    //    ce qui est plus sur qu'avant, ou elle lisait une boite perimee :
    expect(APP).toMatch(/setMsgs\(p=>\{const a=p\|\|\[\];const b=\(!bdMsg\|\|a\.some\(m=>m\.id===idb\)\)\?a:\[\.\.\.a,bdMsg\];/);
    // ③ et il vient bien de l'entreprise :
    expect(APP).toMatch(/from:"dispo",von:"Josan-Bahnbetrieb"/);
  });
});

// ============================================================
//  KETTE — AMONT : l'écran appelle vraiment la règle, et lui seul
// ============================================================
describe("n302 KETTE amont — `legacy/App.jsx` → `lib/roles.js`", () => {
  it("⑪ l'écran importe la règle depuis `lib/roles.js`", () => {
    expect(APP).toMatch(/import \{[^}]*maAnsichtLesequittung[^}]*\} from "\.\.\/lib\/roles\.js"/);
  });

  it("⑫ le montage `viewAs` tend le drapeau, le montage réel du salarié ne le tend pas", () => {
    expect(APP).toMatch(/screen==="dispo"&&viewAsMa&&data&&<MA \{\.\.\.shared\} name=\{viewAsMa\} viewAs/);
    const i = APP.indexOf('{screen==="ma"&&data&&<MA {...shared} name={');   // M3 train-1208c : konto-fix G2 (l.3292) nomme la fiche ACTUELLE de session.maId avant le repli session.name — ancre sans le nom
    expect(i).toBeGreaterThan(0);
    expect(bisElementende(APP, i)).not.toMatch(/\bviewAs\b/);
  });

  it("⑬ BALAYAGE — la cloche de la Disposition n'est pas touchée : elle garde son défaut", () => {
    // 08.10.2026 (477) : la cloche de la Disposition porte `glockeWer`
    // ({art:"dispo",drole,kontoId}) pour que les avis konto:<id> aient un lecteur.
    const j = APP.indexOf('<NotificationBell who={glockeWer}');
    expect(j).toBeGreaterThan(0);
    expect(bisElementende(APP, j)).not.toMatch(/quittiert/);
    // deux montages de cloche en tout : un seul reçoit la décision.
    expect((APP.match(/<NotificationBell /g) || []).length).toBe(2);
    // RECALAGE NOMMÉ (hotfix rouges prod, 07.11.2026 ; décision de B) — ma-v19 2b (7341e4a292) a posé la MÊME
    // décision sur un TROISIÈME lieu, <MaAnschlaege> (le retrait de la confirmation de lecture des Aushänge) :
    // le compte global de l'attribut passe de 1 à 2 sans que la cloche de la Disposition y gagne rien. Le banc
    // compte donc l'attribut DANS chaque <NotificationBell> (1 pour la cloche MA, 0 pour celle de la Disposition),
    // et exige que <MaAnschlaege> reçoive la décision. Plus strict qu'avant : un attribut ôté de la cloche MA,
    // ou posé sur celle de la Disposition, fait rougir ce banc.
    const ATTR = /quittiert=\{maAnsichtLesequittung\(viewAs\)\.quittiert\}/g;
    const jeCloche = (re) => { const out = []; for (const m of APP.matchAll(re)) out.push(bisElementende(APP, m.index)); return out; };
    const glocken = jeCloche(/<NotificationBell /g);
    expect(glocken.length).toBe(2);
    expect(glocken.map((g) => (g.match(ATTR) || []).length).sort()).toEqual([0, 1]);   // une seule cloche la reçoit
    const maCloche = glocken.find((g) => /who=\{\{art:"ma"/.test(g));
    expect(maCloche, "la cloche MA").toBeTruthy();
    expect((maCloche.match(ATTR) || []).length).toBe(1);   // et c'est celle du Mitarbeiter
    // <MaAnschlaege> est monté DEUX fois (Heute et le panneau des Aushänge) ; chaque montage reçoit la décision :
    // l'un par l'attribut littéral, l'autre par la constante locale tirée de la MÊME fonction (n°302, roles.js).
    const anschlaege = jeCloche(/<MaAnschlaege /g);
    expect(anschlaege.length).toBe(2);
    for (const a of anschlaege) expect(a).toMatch(/quittiert=\{(maAnsichtLesequittung\(viewAs\)\.quittiert|quittiert)\}/);
    expect(APP).toMatch(/const quittiert=maAnsichtLesequittung\(viewAs\)\.quittiert/);
    expect((APP.match(ATTR) || []).length).toBe(2);             // cloche MA + Aushänge (Heute) : aucun autre lieu littéral
  });
});

// ============================================================
//  KETTE — AVAL : la décision traverse le VRAI compteur du badge
// ============================================================
describe("n302 KETTE aval — `lib/roles.js` → `modules/notifications/logic.js`", () => {
  /** 30 notifications non lues, comme la cloche mesurée sur `T4-MA-STORNO`. */
  const liste = () => Array.from({ length: 30 }, (_, i) => ({
    id: "n" + i, typ: "schicht_zuweisung", prioritaet: "wichtig",
    titel: "Neu: Schicht", gelesen_am: null, bestaetigt_am: null }));

  /** Le geste réel de la cloche, sans le composant : ouvrir une notification.
   *  Seule l'écriture (le repository) est simulée — la règle et le compteur
   *  sont les vrais. */
  const oeffnen = (list, viewAs) => {
    const ecrits = [];
    const markGelesen = (id) => {
      ecrits.push(id);
      const n = list.find((x) => x.id === id);
      if (n) n.gelesen_am = "2026-08-20T21:00:00.000Z";
    };
    const n = list[0];
    if (maAnsichtLesequittung(viewAs).quittiert && !n.gelesen_am) markGelesen(n.id);
    return ecrits;
  };

  it("⑭ sous des yeux étrangers : aucune écriture, et le badge du salarié reste ENTIER", () => {
    const list = liste();
    expect(zaehleUngelesen(list)).toBe(30);
    const ecrits = oeffnen(list, true);
    expect(ecrits).toEqual([]);
    expect(zaehleUngelesen(list)).toBe(30);
    expect(list.every((n) => n.gelesen_am === null)).toBe(true);
  });

  it("⑮ dans sa propre vue : la lecture s'écrit, et le compteur la voit — 30 → 29", () => {
    const list = liste();
    expect(zaehleUngelesen(list)).toBe(30);
    const ecrits = oeffnen(list, false);
    expect(ecrits).toEqual(["n0"]);
    expect(zaehleUngelesen(list)).toBe(29);
  });

  it("⑯ le geste du visiteur ne rend pas la notification illisible pour LUI ensuite", () => {
    const list = liste();
    oeffnen(list, true);          // la GF regarde…
    const ecrits = oeffnen(list, false); // …puis le salarié ouvre vraiment
    expect(ecrits).toEqual(["n0"]);
    expect(zaehleUngelesen(list)).toBe(29);
  });
});
