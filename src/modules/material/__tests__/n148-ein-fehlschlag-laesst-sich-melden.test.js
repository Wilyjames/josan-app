// ============================================================
//  14.08 · DÉFAUT n°148 — UNE AUSGABE ÉCHOUÉE NE POUVAIT NI SE
//  DÉCLARER, NI SE VOIR.
//
//  MESURÉ EN PRODUCTION, TEST 47. Terrain : 2 P-TEST40-Kegel déposés sur
//  T12-C au nom d'Alex Nguefack (uebergabeArt "depot"), jamais confirmés —
//  état serveur v52 : empfangBestaetigt —, annahme —, fehlgeschlagen —.
//  C'est exactement « eine Materialausgabe die nie an der Baustelle
//  ankommt ». Puis, balayage des QUATRE surfaces du module Material :
//
//      📊 Übersicht   ↩ Zurücknehmen / Details · ✕ Ausgabe stornieren
//                     · ⇄ Transferieren
//      ✅ Prüfung     —
//      🕓 Journal     ↩ Storno   (colonne 🔐 Administrator-Werkzeuge)
//      📋 Bericht     —
//
//  Aucun geste, nulle part, pour passer une Ausgabe en `fehlgeschlagen`.
//
//  FACE ① — LE DÉCLENCHEUR MANQUANT, famille (iii).
//  `fehlschlagVerbuchen` est complète et juste : motif obligatoire,
//  idempotente, elle REFUSE si la remise a déjà été répondue avec un message
//  qui nomme l'alternative (« Storno statt Fehlschlag nutzen »), rend le
//  matériel et garde l'Ausgabe marquée avec qui/quand/pourquoi. Elle est
//  testée dans trois suites — dont `szenario.27b-P09-material` qui la fait
//  appeler par un HUMAIN, avec un motif humain (« MA nicht erschienen »).
//  Et le seul appel de toute l'application était une veille automatique de
//  14 jours, signée « System (automatisch) ».
//
//  Balayage : sur les quinze actions du repository matériel, elle est LA
//  SEULE dont l'unique déclencheur soit automatique. Conséquence : un
//  Manager qui SAIT aujourd'hui que rien n'est arrivé devait attendre deux
//  semaines — ou détourner le Storno, qui affirme autre chose. Le domaine
//  distingue soigneusement les deux (deux fonctions, deux drapeaux, deux
//  actions d'audit, un message d'erreur qui aiguille de l'une vers l'autre)
//  et l'écran les réduisait à une seule.
//
//  FACE ② — UNE VALEUR QUE PERSONNE NE LIT, famille (ii).
//  `storniert`, `annahme` et `quelle` avaient chacun leur marqueur dans le
//  Journal. `fehlgeschlagen` n'en avait AUCUN. Même la veille automatique
//  laissait donc l'Ausgabe « visible » — visible comme une Ausgabe valide.
//
//  SOURCE DU SOLL : Wortlaut TEST 47 — « Crée une Materialausgabe qui
//  n'arrive jamais à la Baustelle. PASSE-LA EN `fehlgeschlagen`. Le matériel
//  doit retourner au Lager. L'Ausgabe doit RESTER VISIBLE. » Un impératif
//  adressé à un humain, et une exigence de visibilité qui n'a de sens que
//  si l'écran dit CE QUE la ligne est devenue.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = path.resolve(process.cwd(), "src");
const REPO = fs.readFileSync(path.join(SRC, "modules/material/repository.js"), "utf8");
const VERF = fs.readFileSync(path.join(SRC, "modules/material/components/MaterialVerfolgung.jsx"), "utf8");
const LOGIC = fs.readFileSync(path.join(SRC, "modules/material/logic.js"), "utf8");

function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return /__tests__/.test(e.name) ? [] : fichiersJsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}
const JSX = fichiersJsx(SRC).map((f) => ({
  nom: path.relative(SRC, f).replace(/\\/g, "/"), src: fs.readFileSync(f, "utf8"),
}));

/** Le bloc <button …> du geste « Nicht angekommen ».
 *  Découpé par STRUCTURE, pas par distance en caractères : une première
 *  version de ce banc mesurait des fenêtres de 700 signes et est passée au
 *  rouge dès qu'on a commenté le code qu'elle protège. Un banc qui casse
 *  quand on explique le code pousse à ne plus l'expliquer. */
const BOUTON_FEHLSCHLAG = (() => {
  const i = VERF.indexOf('⚠ {tt("Nicht angekommen")}');
  return i < 0 ? "" : VERF.slice(VERF.lastIndexOf("<button", i), i);
})();

describe("n°148 · face ① — un échec peut enfin se déclarer", () => {
  it("① un geste HUMAIN appelle fehlschlagVerbuchen", () => {
    // Le critère : un onClick, pas un useEffect ; et l'acteur est `wer`
    // (l'utilisateur), pas « System (automatisch) ».
    expect(BOUTON_FEHLSCHLAG, "le bouton existe").not.toBe("");
    expect(BOUTON_FEHLSCHLAG).toMatch(/onClick=\{async\(\)=>/);
    expect(BOUTON_FEHLSCHLAG).toMatch(/mat\.fehlschlagVerbuchen\(b\.id, wer, a\.text\)/);
  });

  it("② la veille automatique des 14 jours demeure — elle n'est pas remplacée", () => {
    expect(VERF).toMatch(/fehlgeschlageneKandidaten\(bewegungen, new Date\(\), 14\)/);
    expect(VERF).toMatch(/mat\.fehlschlagVerbuchen\(b\.id, "System \(automatisch\)"/);
  });

  it("③ le geste vise UN mouvement — jamais une ligne agrégée", () => {
    // Leçon du n°147 : une ligne agrégée ne dit pas QUELLE Ausgabe on frappe.
    // Ici l'appel prend `b.id`, l'identifiant de la ligne de journal elle-même.
    const bloc = VERF.slice(VERF.indexOf("Nicht angekommen") - 2200, VERF.indexOf("Nicht angekommen") + 200);
    expect(bloc).toMatch(/mat\.fehlschlagVerbuchen\(b\.id,/);
    expect(bloc, "aucune boucle sur des candidats").not.toMatch(/for \(const .* of ziele\)/);
  });

  it("④ il ne s'offre que là où il est légal", () => {
    // Le repository refuse une remise déjà répondue ; le bouton ne doit pas
    // apparaître pour la proposer quand même.
    //
    // n°311 (21.08) — ADAPTÉ, PAS AFFAIBLI. Les cinq conditions vivaient en
    // toutes lettres DANS le gabarit ; elles ont une autorité depuis le
    // n°311 (`uebergabeUnbeantwortet`), et le bouton la lit. On n'épingle
    // donc plus le littéral au point d'appel — on épingle la RÈGLE là où
    // elle vit, et le fait que le bouton s'y adresse. Chacune des cinq
    // conditions du n°148 est ci-dessous, à la ligne près.
    expect(VERF).toMatch(/\{uebergabeNochUnterwegs\(b, bewegungen\) &&/);
    expect(LOGIC).toMatch(/export function uebergabeUnbeantwortet\(b\) \{\s*\n\s*return !!b && b\.typ === "ausgabe" && b\.uebergabeArt === "depot"\s*\n\s*&& !b\.empfangBestaetigt && !b\.annahme && !b\.storniert && !b\.fehlgeschlagen;/);
    // et la règle du bouton ne peut plus être PLUS LARGE que celle-ci.
    // n°312 : la garde a changé de MAISON, pas de force. `uebergabeNochUnterwegs`
    // est désormais la lecture booléenne d'une PART (un nombre), et c'est cette
    // part qui refuse d'abord toute remise déjà répondue. Le n°148 exige que le
    // bouton ne dépasse jamais `uebergabeUnbeantwortet` : on l'épingle au bout
    // de la chaîne — les deux maillons, pas un seul.
    expect(LOGIC).toMatch(/export function uebergabeUnterwegsMenge\([^)]*\) \{\s*\n\s*if \(!uebergabeUnbeantwortet\(bewegung\)\) return 0;/);
    expect(LOGIC).toMatch(/export function uebergabeNochUnterwegs\([^)]*\) \{\s*\n\s*return uebergabeUnterwegsMenge\(bewegung, bewegungen\) > 0;/);
    expect(REPO).toMatch(/if \(alt\.empfangBestaetigt \|\| alt\.annahme\)\s*\n\s*throw new Error\("Diese Übergabe wurde bereits beantwortet — Storno statt Fehlschlag nutzen"\)/);
  });

  it("④bis « depot » N'EST PAS DÉCORATIF — sans lui, le stock gonfle", () => {
    // Offrir le geste sur une sortie « direkt » déjà soldée rembourserait une
    // SECONDE fois. Mesuré avant correction : le bouton apparaissait sur 8
    // lignes du Journal, dont des Ausgaben dont le matériel était revenu depuis
    // longtemps. La borne « depot » est ce qui rend le geste sûr.
    // n°312 — CE QUE CE BANC CONSTATAIT EST DEVENU LE DÉFAUT SUIVANT : il
    // épinglait « le Fehlschlag ne plafonne PAS » comme une propriété du
    // module, là où `ausgabeStornieren` plafonnait depuis toujours. Un des
    // deux gestes rendait plus que ce qui était dehors. Le banc n'est pas
    // affaibli : il exige maintenant que les DEUX plafonnent, et que le
    // Fehlschlag lise l'autorité (`uebergabeUnterwegsMenge`) au lieu de la
    // quantité de l'écriture d'origine.
    expect(REPO, "le Storno plafonne").toMatch(/const m = Math\.min\(zahl\(alt\.menge\), draussen\)/);
    expect(REPO, "le Fehlschlag plafonne aussi (n°312)")
      .toMatch(/typ: "rueckgabe", menge: draussen,\s*\n\s*baustelle: alt\.baustelle, wer: clean\(wer\) \|\| "System"/);
    expect(REPO, "et il lit la part réellement dehors")
      .toMatch(/const draussen = uebergabeUnterwegsMenge\(alt, S\.bewegungen\);/);
    // Donc la cible du geste manuel = celle de la veille automatique.
    // n°311 : les deux lisent désormais la MÊME fonction, ce qui est une
    // preuve plus forte que deux littéraux jumeaux — et le « depot » y est.
    expect(LOGIC).toMatch(/b\.uebergabeArt === "depot" && !b\.empfangBestaetigt && !b\.annahme/);
    expect(LOGIC, "la veille lit l'autorité").toMatch(/fehlgeschlageneKandidaten[\s\S]{0,400}uebergabeUnbeantwortet\(b\)/);
    expect(VERF, "le bouton lit la même autorité").toMatch(/uebergabeNochUnterwegs\(b, bewegungen\)/);
    // n°311 — ET LA BORNE MANQUANTE : le plafond que ce test décrivait
    // (« rembourserait une SECONDE fois ») n'existait que dans le gabarit.
    // Il est désormais À LA PORTE : le repository refuse de rembourser une
    // remise dont la marchandise est déjà rentrée.
    // n°312 : la porte lit la PART et non plus sa réponse par oui ou par
    // non — elle refuse toujours quand rien n'est dehors (`> 0`), et elle
    // plafonne en plus ce qu'elle rembourse. Deux portes, une seule règle.
    expect(REPO, "la porte porte enfin le plafond")
      .toMatch(/if \(!\(draussen > 0\)\)\s*\n\s*throw new Error\("Das Material dieser Übergabe ist bereits zurück im Lager/);
  });

  it("⑤ le motif reste obligatoire, des deux côtés", () => {
    expect(BOUTON_FEHLSCHLAG).toMatch(/titel:tt\("Warum ist die Ausgabe nicht angekommen\?"\)/);
    expect(BOUTON_FEHLSCHLAG).toMatch(/pflicht:true/);
    expect(REPO).toMatch(/if \(!clean\(grund\)\) throw new Error\("Der Grund des Fehlschlags ist Pflicht"\)/);
  });

  it("⑤bis la boîte NOMME l'objet qu'elle engage", () => {
    // Mesuré à l'écran avant correction : « ? | Warum ist die Ausgabe nicht
    // angekommen? | · 2 · T12-C » — le nom de l'article manquait. `b.artikel`
    // n'existe pas sur un mouvement (c'est `artikelId`). Balayage : le bouton
    // Storno voisin portait le MÊME défaut depuis toujours ; les deux sont
    // corrigés. Une confirmation qui ne dit pas de quoi elle parle demande
    // un oui à l'aveugle.
    expect(VERF, "plus aucun b.artikel").not.toMatch(/b\.artikel\s*\|\|/);
    const nomme = VERF.match(/text:`\$\{\(artById\.get\(b\.artikelId\)\|\|\{\}\)\.name\|\|b\.artikelId\}/g) || [];
    expect(nomme.length, "les deux boîtes du Journal nomment leur article").toBe(2);
  });

  it("⑥ déclarer un échec n'est PAS un outil d'administration", () => {
    // Le Wortlaut adresse le geste au Material-Manager. Le laisser derrière
    // le gate 🔐 aurait répété le n°147 : la bonne fonction hors de portée
    // de la personne désignée.
    const i = VERF.indexOf('⚠ {tt("Nicht angekommen")}');
    expect(i, "le bouton existe").toBeGreaterThan(0);
    const cellule = VERF.slice(VERF.lastIndexOf("<td className=\"no-print\">", i), i);
    expect(cellule, "aucun gate admin entre la cellule et le bouton").not.toMatch(/\{admin\s*&&/);
    // Les gestes vraiment administratifs, eux, restent gated.
    // 04.09 (liste B) : le storno s ouvre a MATERIAL_SCHREIBT — (admin || darfStorno).
    expect(VERF).toMatch(/\{\(admin \|\| darfStorno\) && b\.typ === "ausgabe" && !b\.storniert &&/);
    expect(VERF).toMatch(/\{\(admin \|\| darfStorno\) && <>\{" "\}<button className="linkbtn del"/);
  });
});

describe("n°148 · face ② — un échec se voit", () => {
  it("⑦ l'Ausgabe échouée porte son marqueur, avec motif et auteur", () => {
    // 06.09.2026 (Wilfrid : « storniert ne se voit pas bien ») — le jeton a quitte la colonne
    // Dokumentation pour la colonne AKTION et porte son nom (`mv-storno` rouge plein, `mv-fehl`
    // ambre) ; le chip existe toujours — RESSERRE ici, jamais desarme.
    expect(VERF).toMatch(/\{b\.fehlgeschlagen && <span className="wchip amber mv-fehl"[\s\S]{0,160}tt\("fehlgeschlagen"\)/);
    expect(VERF).toMatch(/title=\{\(b\.fehlgeschlagenGrund\|\|""\)\+\(b\.fehlgeschlagenVon\?/);
  });

  it("⑧ le mouvement de retour dit d'où il vient", () => {
    expect(VERF).toMatch(/\{b\.quelle === "fehlschlag" && <span className="wchip amber"/);
    expect(REPO, "c'est bien ce que le repository écrit").toMatch(/quelle: "fehlschlag", fehlschlagVon: id/);
  });

  it("⑨ les quatre marqueurs d'issue coexistent — aucun n'a été perdu", () => {
    for (const attendu of [
      /\{b\.storniert && <span className="wchip red mv-storno"/,
      /\{b\.fehlgeschlagen && <span className="wchip amber mv-fehl"/,
      /\{b\.annahme === "teilweise" && <span className="wchip amber"/,
      /\{b\.annahme === "abgelehnt" && <span className="wchip red"/,
    ]) expect(VERF).toMatch(attendu);
  });
});

describe("n°148 · LA FAMILLE — une règle que personne ne peut déclencher", () => {
  const ACTIONS = [...new Set([...REPO.matchAll(/^\s{2}async (\w+)\(/gm)].map((m) => m[1]))];

  // 15.10.2026 · D3 — L'INSTRUMENT EST UNE FONCTION, pour qu'il se VÉRIFIE sur
  // un monde fabriqué (⑫) avant d'accuser le vrai (⑪). Troisième forme de
  // cette règle ; les deux premières ont accusé à faux, et la raison était
  // chaque fois la même : personne ne pouvait rejouer l'instrument à vide.
  //
  // CE QUE LA GARDE DU DOMAINE DISPENSE, et pourquoi ce n'est pas un
  // desserrement. La loi protège LE DROIT DE L'UTILISATEUR de constater un
  // fait. Une action que la garde du module déclare `ohneWache` est une action
  // dont AUCUN domaine ne nomme l'ayant droit — c'est le motif écrit de la
  // maison pour la migration des Anschläge (`anschlaege/repository.js`, bloc
  // au-dessus de sa `wache` : « aucun domaine ne dit qui a le droit de faire
  // passer l'ancien Brett dans le nouveau ») et pour le semis du catalogue
  // (`material/stammdaten.js`, § POURQUOI ELLE EST HORS WACHE : « personne ne
  // clique, et le profil présent au démarrage peut être en lecture seule »).
  //
  // Lui donner un bouton ne RESPECTERAIT pas la garde, cela la détruirait :
  // la dispense de Wache est mesurée SUR le fait que personne ne clique. Un
  // geste humain la rendrait fausse, et il faudrait alors soit laisser une
  // porte écrivante cliquable sans droit de domaine, soit remettre le semis
  // sous la Wache — et un magasin neuf resterait sans catalogue jusqu'à ce
  // qu'un profil écrivain ouvre l'app, c'est-à-dire le défaut qu'on répare,
  // déplacé d'un cran (`material/stammdaten.js`, § CE QUE LE REMÈDE NE
  // POUVAIT PAS ÊTRE).
  //
  // La dispense ne peut pas grandir en silence. Elle ne s'applique qu'à une
  // action DÉJÀ trouvée automatique-seulement : un geste humain porte son
  // appel humain, donc n'y arrive jamais (⑫②). Et ce que ⑪ laisse passer est
  // vérifié ligne par ligne contre le registre du domaine (⑫③) : si ⑪ devient
  // vert pour une autre raison qu'une dispense écrite dans le code de
  // production, ⑫ rougit.
  function dispensees(repoSrc) {
    const m = /ohneWache:\s*\[([^\]]*)\]/.exec(repoSrc);
    return new Set(m ? [...m[1].matchAll(/"(\w+)"/g)].map((x) => x[1]) : []);
  }

  function seulementAutomatiques(repoSrc, actions, jsx) {
    const dispense = dispensees(repoSrc);
    const fautives = [];
    for (const a of actions) {
      const porteurs = jsx.filter((u) => new RegExp(`\\.${a}\\(`).test(u.src));
      if (!porteurs.length) continue;              // pas d'écran : hors sujet ici
      // AUTOMATIQUE = l'appel est DANS le corps d'un useEffect, borné par
      // équilibrage de parenthèses. Tout le reste est joignable par un
      // humain — y compris via un handler nommé (`const journalLoeschen =
      // async …`) appelé depuis le JSX, cas très fréquent ici.
      //
      // Deux versions de cette règle ont été fausses avant celle-ci : une
      // fenêtre de 900 signes (cassée par un commentaire), puis « le onClick
      // le plus proche » — qui déclarait automatiques cinq actions
      // parfaitement manuelles. Un instrument se vérifie avant d'accuser.
      let manuel = false, auto = false;
      for (const u of porteurs) {
        const effets = [];
        for (let i = u.src.indexOf("useEffect("); i >= 0; i = u.src.indexOf("useEffect(", i + 1)) {
          let p = 0, fin = -1;
          for (let j = i + 9; j < u.src.length; j++) {
            if (u.src[j] === "(") p++;
            else if (u.src[j] === ")") { p--; if (p === 0) { fin = j; break; } }
          }
          if (fin > 0) effets.push([i, fin]);
        }
        const re = new RegExp(`\\.${a}\\(`, "g");
        let m;
        while ((m = re.exec(u.src))) {
          if (effets.some(([d, f]) => m.index > d && m.index < f)) auto = true; else manuel = true;
        }
      }
      if (auto && !manuel && !dispense.has(a)) fautives.push(`${a} — seulement ${porteurs.map((p) => p.nom).join(", ")}`);
    }
    return fautives;
  }

  it("⑩ l'instrument voit bien les actions du repository", () => {
    expect(ACTIONS.length).toBeGreaterThan(8);
    expect(ACTIONS).toContain("fehlschlagVerbuchen");
  });

  it("⑪ aucune action du domaine matériel n'est joignable UNIQUEMENT "
    + "par un automatisme", () => {
    // Le motif : une règle juste, testée, et qu'aucun humain ne peut appeler.
    // Une action peut être automatique — mais pas SEULEMENT, sauf à décider
    // pour l'utilisateur qu'il n'a pas le droit de constater un fait.
    expect(seulementAutomatiques(REPO, ACTIONS, JSX),
      "une action que seul un minuteur déclenche retire à l'utilisateur "
      + "le droit de constater ce qu'il voit")
      .toEqual([]);
  });

  it("⑫ l'instrument accuse encore, et le vert de ⑪ vient du registre du "
    + "domaine — pas d'un aveuglement", () => {
    // ① LE DÉFAUT DE 2026-11-26 SERAIT ENCORE PRIS. `fehlschlagVerbuchen`
    //    n'est pas dispensée par la garde, et dans un monde où son seul appel
    //    est une veille, l'instrument la nomme.
    expect(dispensees(REPO).has("fehlschlagVerbuchen")).toBe(false);
    const veille = [{ nom: "monde-gebaut.jsx",
      src: 'useEffect(()=>{ mat.fehlschlagVerbuchen(b.id, "System (automatisch)", t); }, [b]);' }];
    expect(seulementAutomatiques(REPO, ["fehlschlagVerbuchen"], veille))
      .toEqual(["fehlschlagVerbuchen — seulement monde-gebaut.jsx"]);
    // ② UNE DISPENSE NE PEUT PAS COUVRIR UN GESTE HUMAIN : il a son appel
    //    humain, donc il n'est jamais « automatique-seulement ». Joué sur une
    //    action QUI EST dispensée, dans un monde où un bouton l'appelle.
    const dispensee = [...dispensees(REPO)][0];
    expect(typeof dispensee, "la garde du module dispense au moins une action").toBe("string");
    const bouton = [{ nom: "monde-gebaut.jsx",
      src: `useEffect(()=>{ mat.${dispensee}(a); }, []);`
        + ` <button onClick={()=>mat.${dispensee}(b)}>Jetzt</button>` }];
    expect(seulementAutomatiques(REPO, [dispensee], bouton)).toEqual([]);
    // ③ CE QUE ⑪ LAISSE PASSER EST EXACTEMENT CE QUE LE CODE DE PRODUCTION
    //    DISPENSE. Mesuré en retirant la dispense du registre : ce qui
    //    apparaît alors doit être nommé par le registre, un par un. Aucun
    //    nom, aucun compte n'est épinglé ici — seule l'égalité des deux
    //    listes l'est, pour que le prochain qui touche ce domaine ne soit pas
    //    accusé d'un défaut qui n'est pas le sien.
    const aVide = seulementAutomatiques(
      REPO.replace(/ohneWache:\s*\[[^\]]*\]/, "ohneWache: []"), ACTIONS, JSX);
    expect(aVide.length, "sans la dispense, l'instrument accuse").toBeGreaterThan(0);
    for (const f of aVide) {
      expect(dispensees(REPO).has(f.split(" — ")[0]),
        `⑪ passe sur « ${f} » : le registre du domaine doit le dire`).toBe(true);
    }
  });
});
