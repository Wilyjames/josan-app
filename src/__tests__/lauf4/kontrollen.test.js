// ============================================================
//  LAUF 4 · LES ESSAIS DU GATE SWEEP (Wortlaut 541 : « le test doit retester
//  le gate sweep et le seitenabdeckung mm a l ecran » ; lot K4).
//
//  Le Gate Sweep lisait le code. Ce banc garde ses ESSAIS : les fichiers
//  docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<jour>.kontrolle.json, engendrés par
//  scripts/v10/lauf4/kontrollen.mjs. Il juge :
//    ① que les fichiers sont exactement ce que le générateur rend (personne
//      ne les retouche à la main) ;
//    ② que chaque geste respecte le schéma, que son id commence par le jour et
//      finit par « #kontrolle », et que `nach` ne renvoie qu'aux essais du lot ;
//    ③ que chacun des 5 632 contrôles des 512 portes d'écriture est couvert
//      EXACTEMENT une fois, directement ou comme membre d'un passage, avec
//      l'état et le code que gate-sweep.json lui donne, et qu'aucun contrôle
//      n'est inventé ;
//    ④ que `kontrollen` et `deckt` disent mot pour mot les membres du passage ;
//    ⑤ que le mauvais acteur est un profil RÉEL sans le droit selon la matrice
//      de l'app (src/lib/roles.js), et que le droit retiré l'est à un profil
//      qui l'avait ;
//    ⑥ que le mois clos se joue après la clôture de novembre du 03.12, M2 le
//      04.12, et le Rückweg le jour même ou le lendemain du passage ;
//    ⑦ que chaque refus attendu nomme son motif, et que chaque motif cité se
//      lit à sa ligne de source.
//  Rien n'est joué ici : ce banc juge les données, le joueur du banc (K2) les
//  joue.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path"; import { istPaie } from "../../../scripts/paie-garde.mjs";   // garde de paie (C 19.12)
import { DREHBUCH_DIR, RACINE, FENSTER, WINTERTAGE, KONTROLLEN, pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { erzeugeKontrollen, tagesDatei, QUELLE, TAGE, wacheMotif, bereichVon, drole, FAKTEN, DESTRUKTIV_ECRAN_FINAL_TAG, DESTRUKTIV_ECRAN_FINAL_REIHE, KOLLISION_QUELLE, KOLLISION_GABARIT } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { darfSchreiben, ALLE_PROFILE } from "../../lib/roles.js";

const SWEEP = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
const SCHREIB = SWEEP.tore.filter((t) => t.schreibend);
const DATEIEN = readdirSync(DREHBUCH_DIR).filter((n) => n.endsWith(`.${QUELLE}.json`)).sort();
const GESTEN = DATEIEN.flatMap((n) => JSON.parse(readFileSync(join(DREHBUCH_DIR, n), "utf8")).gesten);
const PRUEF = GESTEN.flatMap((g) => g.pruefungen.map((p) => ({ ...p, geste: g })));
const nachKontrolle = (k) => PRUEF.filter((p) => p.kontrolle === k);
const zeilen = {};
const lies = (p) => (zeilen[p] ??= existsSync(join(RACINE, p)) ? readFileSync(join(RACINE, p), "utf8").split("\n") : null);
const norm = (s) => String(s).replace(/\\"/g, '"').replace(/\s+/g, " ").trim();

describe("LAUF 4 · les essais du Gate Sweep (Wortlaut 541)", () => {
  let ERZ;
  beforeAll(() => { ERZ = erzeugeKontrollen(); });

  it("① les fichiers de jour sont exactement ce que le générateur rend", () => {
    expect(ERZ.bericht.fehlendeFakten).toEqual([]);
    // FAKTEN ⊇ SCHREIB, pas une égalité : depuis le 13.10 (demande coordination,
    // priorité ②), la table porte aussi des portes hors du registre signé
    // (gate-sweep schreibend:false, ou absentes du registre), pour que la passe
    // de droits d'autres lots ne dise plus « porte absente de FAKTEN ». Ce
    // générateur n'en engendre aucun geste (fehlendeFakten suffit déjà à garantir
    // qu'aucune porte SCHREIBEND ne manque).
    // 16.10.2026 · BUGS-947 · L15 — UNE PORTE QUE LE GENERATEUR NE PEUT PAS
    // ENGENDRER N'A PAS DE FICHE, ET C'EST JUSTE. `materialRepository.
    // uebersicht` est une facade declaree `nurLesen` dont le corps delegue a
    // une methode qui ECRIT : elle est donc une porte d'ecriture (JOSAN-V2-015)
    // et elle n'a AUCUNE garde. Une fiche de faits part du DROIT qu'on va
    // essayer de retirer ; sans garde il n'y a aucun droit a essayer, et une
    // fiche ecrite quand meme inventerait l'essai. Ces portes sont NOMMEES par
    // le generateur (`bericht.schreibtOhneGarde`) et la clause ② bis tient la
    // liste — ici on ne leur demande donc pas de fiche. Sans cette exemption,
    // ① exigeait `p in FAKTEN` la ou ② bis exige l'inverse : deux clauses du
    // meme banc se contredisaient.
    const ohneGarde = new Set(ERZ.bericht.schreibtOhneGarde);
    const schreibPortes = new Set(SCHREIB.map((t) => t.porte));
    for (const p of schreibPortes) if (!ohneGarde.has(p)) expect(p in FAKTEN, p).toBe(true);
    const soll = Object.keys(ERZ.tage).map((t) => `${t}.${QUELLE}.json`).sort();
    expect(DATEIEN).toEqual(soll);
    for (const [tag, gesten] of Object.entries(ERZ.tage))
      expect(readFileSync(join(DREHBUCH_DIR, `${tag}.${QUELLE}.json`), "utf8"), tag).toBe(tagesDatei(tag, gesten));
  });

  it("② chaque geste respecte le schéma ; id « <jour>|…#kontrolle » ; nach ne renvoie qu'aux essais du lot", () => {
    expect(GESTEN.length).toBeGreaterThan(0);
    const fehler = GESTEN.flatMap((g) => pruefeGeste(g));
    expect(fehler).toEqual([]);
    const ids = new Map();
    for (const g of GESTEN) {
      expect(g.quelle).toBe(QUELLE);
      expect(g.id.startsWith(`${g.tag}|`), g.id).toBe(true);
      expect(g.id.endsWith("#kontrolle"), g.id).toBe(true);
      expect((g.tag >= FENSTER.von && g.tag <= FENSTER.bis) || WINTERTAGE.includes(g.tag), g.id).toBe(true);
      expect(ids.has(g.id), `id en double : ${g.id}`).toBe(false);
      ids.set(g.id, g);
    }
    for (const g of GESTEN) for (const v of g.nach || []) {
      expect(ids.has(v), `${g.id} → ${v}`).toBe(true);
      expect(ids.get(v).uhr <= g.uhr, `${g.id} dépend d'un geste plus tardif`).toBe(true);
    }
    // la forme d'une porte citée, jamais une prose entre parenthèses (défaut
    // relevé le 13.10 : "logEreignis (src/lib/verlauf.js)" n'est pas un nom de
    // porte, un nom s'écrit « repository.methode ») — ferme la famille plutôt
    // que le seul cas déjà corrigé.
    for (const g of GESTEN) if (g.tor) expect(g.tor, g.id).toMatch(/^[A-Za-z_][\w]*\.[A-Za-z_][\w]*$/);
  });

  // ============================================================
  //  16.10.2026 · BUGS-947 · L15 — CE QUE LE GENERATEUR N'A PAS PU ENGENDRER
  //  EST NOMME, ET LA LISTE NE PEUT QUE MAIGRIR.
  //
  //  Le balayage elargi (constats 003, 004, 007, 015, 016) change les
  //  verdicts du registre, et ce generateur en derive son drehbuch. Trois
  //  manques en resultent, tous NOMMES ici au lieu d'arreter l'instrument :
  //   · une porte qui ECRIT sans qu'aucune garde ne juge son droit n'a pas de
  //     fiche de faits a avoir (`schreibtOhneGarde`) ;
  //   · un controle qui passe de « ohne » a « gruen » peut trouver sa fiche
  //     sans le bloc correspondant (`kontrollFaktenFehlen`) ;
  //   · et le drehbuch COMMITE ne correspond plus au registre : le
  //     regenerer change ce que la campagne jouera, donc c'est une decision
  //     de la maison, pas de ce lot. Clause ① le dit en rougissant, et le
  //     rapport RAPPORT-L15.md nomme la commande.
  //
  //  SOUS-ENSEMBLE, jamais egalite : un manque repare laisse ce banc vert, un
  //  manque NEUF le fait rougir.
  // ============================================================
  const OHNE_GARDE_BEKANNT = ["materialRepository.uebersicht"];
  const KONTROLL_FAKTEN_BEKANNT = [
    "faelleRepository.antworten#IDEMPOTENCE (fiche sans bloc idempotenz)",
    "materialRepository.vorschlagEntscheiden#IDEMPOTENCE (fiche sans bloc idempotenz)",
    "todoRepository.aufgabeErinnerungenSenden#IDEMPOTENCE (fiche sans bloc idempotenz)",
    // 16.10.2026 (L15, `monatSoeur`) — LE VERROU DU MOIS SE LIT MAINTENANT
    // AUSSI DANS UNE FONCTION D'APPUI que la porte appelle. Ces deux portes
    // atteignent `abschlussRepository.istGeschlossen` par `korrekturKontext`
    // (durchfuehrung/repository.js:157) : leur CLOSED MONTH devient vert, et
    // leur fiche de faits n'a jamais eu de bloc `monat` — elle n'en avait pas
    // besoin tant que l'instrument ne voyait pas leur verrou.
    //
    // CE N'EST PAS UN SEUIL QUI MONTE, C'EST UN TROU QUI SE NOMME : le
    // generateur ne fabrique pas l'essai qu'il n'a pas, il le DIT. Ce que la
    // maison doit faire, dans cet ordre : ecrire le bloc `monat` de ces deux
    // fiches (l'essai, le refus attendu, son motif, sa ligne de source), puis
    // rejouer la chaine du Drehbuch, puis retirer ces deux lignes d'ici. La
    // liste a ete mesuree, elle n'est pas un plancher : la clause ci-dessous
    // refuse toute entree qui ne serait pas ecrite ici.
    "durchfuehrungRepository.setzen#CLOSED MONTH (fiche sans bloc monat)",
    "kontrolleRepository.setzen#CLOSED MONTH (fiche sans bloc monat)",
    // 16.10.2026 (L15, `korpusOhneRang`) — CELLE-CI EST NOMMEE COMME UN FAUX
    // VERT, PAS COMME UNE FICHE A ECRIRE. Le corpus d'une porte ne depend plus
    // du rang de declaration de ses aides, donc `korrekturKontext` entre dans
    // le corpus de cette porte ; il LIT un etat et n'ecrit rien, donc le
    // controle ⑦ le prend pour un lecteur local, commence sa fenetre a son
    // appel, et trouve juste dessous le refus du MOIS CLOS (:248) qu'il compte
    // pour une garde de SECOND CLIC. Le verdict d'avant, `ohne` D2, etait LE
    // BON : cette porte POSE une valeur et NOMME le second clic.
    //
    // DONC : ne PAS ecrire de bloc `doppel` pour cette porte — ce serait
    // fabriquer un essai pour un vert qui n'existe pas. Ce qui se corrige est
    // la regle du lecteur local de ⑦, dont le remede est ecrit, mesure et
    // chiffre dans RAPPORT-L15 (il retire aussi un faux vert deja present dans
    // la base, `zeitbefundRepository.abrechnungSetzen` ⑦ :686, et fait
    // apparaitre un rouge D1 qui est juste). Cette ligne part le jour ou ce
    // remede est pose.
    "durchfuehrungRepository.setzen#DOUBLE CLICK (fiche sans bloc doppel)",
    // 16.10.2026 (L15) — CETTE LISTE EST UN SOUS-ENSEMBLE, ET ELLE ROUILLE.
    //
    // Mesure sur la tete d'integration `9889895da` : le generateur ne nomme
    // plus que QUATRE entrees, et trois des lignes declarees ci-dessus n'en
    // font pas partie — les deux CLOSED MONTH de `durchfuehrungRepository` et
    // de `kontrolleRepository`, dont les fiches ont recu leur bloc depuis.
    // `OHNE_GARDE_BEKANNT` est dans le meme cas : `schreibtOhneGarde` rend
    // `[]` sur cette tete.
    //
    // Elles ne font rien rougir — la clause ne refuse qu'une entree NEUVE, et
    // c'est voulu : un manque repare doit laisser le banc vert. Mais une ligne
    // que PERSONNE ne nomme plus se lit, trois mois apres, comme un travail
    // qui reste a faire. J'en avais ajoute une quatrieme
    // (`lnManagementRepository.akzeptieren#CLOSED MONTH`, mesuree sur un essai
    // de fusion contre `b326c6b93`) et je l'ai RETIREE en mesurant sur la
    // vraie tete : un autre lot avait ecrit le bloc entre-temps. La passe des
    // generateurs devrait faire le meme nettoyage sur les trois autres.
  ];

  it("② bis · ce que le générateur n'a pas pu engendrer est nommé, et la liste ne grandit pas", () => {
    const neufA = ERZ.bericht.schreibtOhneGarde.filter((x) => !OHNE_GARDE_BEKANNT.includes(x));
    expect(neufA, `porte(s) NEUVE(s) qui ecrivent sans garde : ${neufA.join(", ")}`).toEqual([]);
    const neufB = (ERZ.bericht.kontrollFaktenFehlen || []).filter((x) => !KONTROLL_FAKTEN_BEKANNT.includes(x));
    expect(neufB, `controle(s) vert(s) NEUF(s) sans leur bloc de faits : ${neufB.join(", ")}`).toEqual([]);
    // Et une porte nommee ici est bien ce qu'elle dit : elle ecrit, et le
    // registre la marque sans garde.
    for (const p of ERZ.bericht.schreibtOhneGarde) {
      const t = SWEEP.tore.find((x) => x.porte === p);
      expect(t && t.schreibend, `${p} ne serait pas une porte d'ecriture`).toBe(true);
      expect(t.ohneGarde, `${p} n'est pas marquee sans garde au registre`).toBe(true);
      expect(p in FAKTEN, `${p} a une fiche : elle ne devrait plus etre nommee ici`).toBe(false);
    }
  });

  it("③ chacun des contrôles est couvert exactement une fois, aucun n'est inventé", () => {
    // plancher, jamais une égalité : le nombre de portes écrivantes ne recule
    // pas, il grandit quand l'app grandit (mesure du 12.10 soir : 513)
    //
    // 15.10.2026 — REMIS À 513 après une fausse alerte. `chatRepository.
    // abteilungPosteingang` est bien nommée dans `nurLesen` (chat/
    // repository.js, 23.09.2026) mais `nurLesen` est une décision de FILE
    // (storage.js:1537, « lectures pures… hors file »), pas une déclaration
    // d'écriture ; cette porte écrit RÉELLEMENT (:1008 → chatIndexEintragen
    // → sSet("state:chatindex") à :130, et logEreignis). `@recht-suit-
    // tatsache` : le corps gagne sur la déclaration. K12 a corrigé la cause
    // dans schreibt() (g8-bildschirm-je-tuer.mjs, pas ce fichier) :
    // « nurLesen → lecture, SAUF SI le corps propre atteint une marque
    // d'écriture » (cb18c97b1). Vérifié deux fois côté coordination (liens.
    // mjs et la chaîne du train 85) : 513. Ce plancher, resté à 513 pendant
    // la fausse alerte, est ce qui a fait ressortir l'erreur au lieu de la
    // cacher.
    expect(SCHREIB.length).toBeGreaterThanOrEqual(513);
    const soll = new Map();
    for (const t of SCHREIB) for (const k of KONTROLLEN) soll.set(`${t.porte}#${k}`, t.kontrollen[k]);
    // mécanique, pas un littéral : exactement SCHREIB × KONTROLLEN, jamais périmé
    expect(soll.size).toBe(SCHREIB.length * KONTROLLEN.length);
    const ist = new Map();
    for (const p of PRUEF) {
      const key = `${p.porte}#${p.kontrolle}`;
      expect(soll.has(key), `contrôle inventé : ${key}`).toBe(true);
      expect(ist.has(key), `contrôle couvert deux fois : ${key}`).toBe(false);
      ist.set(key, p);
      const s = soll.get(key);
      expect(p.stand, key).toBe(s.stand);
      if (s.stand === "ohne") expect(p.grund, key).toBe(s.grund);
    }
    // l'ensemble entier est déjà couvert exactement une fois ci-dessus (ni
    // inventé, ni oublié, ni doublé) : la vraie garde contre la dérive. Les
    // deux planchers qui suivent ne sont qu'un repère de grandeur, jamais une
    // égalité (mesure du 12.10 soir : 4086 gruen, 1546 ohne).
    expect([...soll.keys()].filter((k) => !ist.has(k))).toEqual([]);
    // 16.10.2026 · BUGS-947 — PLANCHER FIXE A LA MESURE, cause nommee : 4086
    // datait du 12.10, AVANT la reparation de l'instrument (K12 « le corps
    // gagne sur la declaration », JOSAN-V2-003/004 de L15 : le balayage ne
    // voyait que les .js et resolvait mal les fonctions d'appui). L'instrument
    // repare RETIRE des faux verts et en GAGNE de vrais (mesure L15 sur deux
    // arbres : gruen->rot 0, gruen->ohne 0, ohne->gruen +2/+3) ; le solde sur
    // l'arbre d'integration est 4040. Un plancher ne descend qu'avec sa cause
    // ecrite, et il remonte a la mesure apres chaque fusion.
    expect(PRUEF.filter((p) => p.stand === "gruen").length).toBeGreaterThanOrEqual(4040);
    // 17.10.2026 (TRAIN 2) — 1546 → 1545, cause nommée : le LRR de
    // materialRepository.uebersicht est passé de « ohne V1 » (aucun droit,
    // rien à garder vivant) à MESURABLE ET VERT — le semis demande désormais
    // darfSchreiben(material) sur la matrice du jour. Un « ohne » qui devient
    // un vert est le sens de la marche, pas une perte.
    // 18.10.2026 (TRAIN 4) — 1545 → 1460, cause nommée et MESURÉE sur les
    // deux arbres : les gains des trains (fiches recalées, déclarations
    // @rueckweg honorées, no-ops reconnus, 20 recettes de retour hissées des
    // blocs « ohne » en gestes joués) ont fait passer la lecture de 4040 à
    // 4205 verts — chaque « ohne » converti est un vert au registre, même
    // marche que la ligne au-dessus. HEAD portait déjà 1454 ; la chaîne
    // régénérée du 18.10 en rend 1460 (+7 RÜCKWEG « ohne » honnêtes, les
    // verts hérités retirés sous `rueckwegGrenze`, −1 DOUBLE CLICK), puis
    // 1459 le même jour : le vert de globalDemoAktivieren est REVENU quand sa
    // déclaration @rueckweg a retrouvé sa porte (le `let` du lot D s'était
    // posé entre les deux, et `rueckwegGrenze` a mordu comme prévu).
    expect(PRUEF.filter((p) => p.stand === "ohne").length).toBeGreaterThanOrEqual(1459);
  });

  it("④ kontrollen et deckt disent les membres du passage, et rien d'autre", () => {
    for (const g of GESTEN) {
      expect(g.kontrollen, g.id).toEqual([...new Set(g.pruefungen.map((p) => p.kontrolle))]);
      const k = g.deckt.filter((d) => d.startsWith("kontrolle:"));
      expect(k, g.id).toEqual(g.pruefungen.map((p) => `kontrolle:${p.porte}|${p.kontrolle}`));
      for (const p of g.pruefungen) expect(g.deckt, g.id).toContain(`tor:${p.porte}`);
      // un refus attendu nomme toujours son motif (schéma) ; le bon acteur n'est jamais refusé
      if (g.kontrollen.includes("GOOD ACTOR")) expect(g.erwartet.ergebnis, g.id).toBe("ok");
    }
    // les seuls gestes sans contrôle sont le retrait et la remise du droit dans la Rechte-Matrix,
    // l'essai d'écran des portes destructrices rejoué en séance finale (le banc a déjà prouvé
    // ses contrôles au passage du jour naturel ; ce doublon ne prouve rien de nouveau),
    // et les gestes d'AMONT — un producteur posé pour qu'un objet existe avant ses
    // consommateurs (14.10 : le projet des Nachträge, parce que les six portes `projekte`
    // visaient un projet que rien ne semait ; 05.11 : les commandes PSA et les Schulungen
    // de novembre, « vorab-november », que les portes de l'Arbeitsschutz lisaient vides). Un amont ne porte aucun contrôle PROPRE : il
    // ne prouve rien, il rend jouable ce qui le suit. S'il en portait un, il doublerait la
    // couverture du passage de sa propre porte — c'est pourquoi la liste reste NOMMÉE ici
    // plutôt qu'ouverte à tout geste sans contrôle.
    // 05.11.2026 (S1) — LES LECTURES (`|lesung|`, scripts/v10/lauf4/lesungen.mjs) ne
    // nomment non plus aucun contrôle : une porte « L » n'a pas de contrôle À PROUVER,
    // et c'est le juge (lesungPruefen) qui nomme les onze s'il la trouve en faute.
    // Leur banc propre est lesung-portes.test.js.
    for (const g of GESTEN.filter((x) => !x.pruefungen.length))
      expect(g.id, g.id).toMatch(/\|master\|rechte-(entzug|rueckgabe)\||\|passage-ecran-final\||\|(projekt-nachtraege-anlegen|vorab-november|lesung)\|/);
  });

  it("⑤ le mauvais acteur n'a pas le droit selon la matrice ; le droit retiré l'était à un profil qui l'avait", () => {
    const wa = nachKontrolle("WRONG ACTOR").filter((p) => p.stand === "gruen");
    // plancher, jamais une égalité (mesure du 12.10 soir : 491, +1 dokumentAnfordern).
    // 16.10.2026 soir — 492, cause nommée : le TRAIN 2 a posé la garde d'ÉCRITURE
    // sur materialRepository.uebersicht (la lecture reste libre, L06 : qm VOIT
    // material sans l'écrire ; seul le semis demande le droit). Ses deux
    // contrôles WRONG ACTOR du Drehbuch sont redevenus verts (+2 sur le 490
    // du matin, qui les avait sortis quand la porte était sans garde).
    expect(wa.length).toBeGreaterThanOrEqual(492);
    for (const p of wa) {
      const g = p.geste;
      expect(g.erwartet.ergebnis, g.id).toBe(g.erwartet.still && /R3\.3 P2/.test(g.erwartet.still.grund) ? "still" : "refus");   // r35 (28.10.2026, Inhaber) : la porte SILENCIEUSE attend « still », rien écrit (kontrollen.mjs, fin) ; le motif de la garde reste exigé ci-dessous
      if (p.bereich && g.akteur.profil !== "mitarbeiter") {
        expect(darfSchreiben(p.bereich, drole(g.akteur.profil)), `${g.id} : ${g.akteur.profil} a le droit ${p.bereich}`).toBe(false);
        expect(g.erwartet.motif).toBe(wacheMotif(drole(g.akteur.profil), bereichVon(p.bereich).label));
      }
      if (g.akteur.profil === "mitarbeiter" && p.bereich) expect(g.banc.spielbar, g.id).toBe(false);
    }
    const lrr = nachKontrolle("LIVE RIGHT REMOVED").filter((p) => p.stand === "gruen");
    // plancher, jamais une égalité (mesure du 12.10 soir : 491, +1 dokumentAnfordern).
    // 16.10.2026 soir — 492, même porte et même cause que WRONG ACTOR ci-dessus :
    // la garde d'écriture du TRAIN 2 rend à materialRepository.uebersicht un
    // droit vivant à retirer — ses deux LRR du Drehbuch sont redevenus verts.
    expect(lrr.length).toBeGreaterThanOrEqual(492);
    const ids = new Map(GESTEN.map((g) => [g.id, g]));
    for (const p of lrr) {
      const g = p.geste;
      expect(g.erwartet.ergebnis, g.id).toBe("refus");
      if (p.bereich) {
        expect(darfSchreiben(p.bereich, drole(g.akteur.profil)), `${g.id} : ${g.akteur.profil} n'avait pas le droit`).toBe(true);
        const entzug = (g.nach || []).map((v) => ids.get(v)).find((x) => x && /rechte-entzug/.test(x.id));
        expect(entzug, `${g.id} : retrait absent`).toBeTruthy();
        expect(entzug.eingabe).toEqual({ bereich: p.bereich, rolle: drole(g.akteur.profil), an: false, zelle: `schreibrecht.${p.bereich}.${drole(g.akteur.profil)}`, vorher: "checked" });
      }
    }
    for (const g of GESTEN) expect([...ALLE_PROFILE.map((d) => (d === "chefin" ? "gf" : d)), "mitarbeiter"]).toContain(g.akteur.profil);
  });

  it("⑥ le mois clos après le 03.12, M2 le 04.12, le Rückweg le jour même ou le lendemain", () => {
    const tagDesPassages = new Map();
    for (const p of nachKontrolle("GOOD ACTOR")) tagDesPassages.set(p.porte, p.geste.tag);
    for (const p of nachKontrolle("CLOSED MONTH")) {
      if (p.stand === "gruen") {
        expect(p.geste.tag >= TAGE.monatZu, p.geste.id).toBe(true);
        // 16.10.2026 · BUGS-947 · S133-6 (L07) — une garde de mois peut ECARTE
        // au lieu de refuser : la cascade du storno saute les Fahrgemeinschaften
        // d'un mois clos (continue) pour ne pas abandonner les voisines a moitie
        // faites. L'essai declare alors `ergebnis: "ok"` et porte le FAIT a
        // mesurer (`zaehlt`) avec sa source — jamais un motif invente, que le
        // banc ⑦ punirait. Tout autre cas reste un refus.
        if (p.geste.erwartet.ergebnis === "ok") expect(!!p.geste.erwartet.zaehlt && !!p.geste.erwartet.quelle, `${p.geste.id} : un ok sans son fait`).toBe(true);
        else expect(p.geste.erwartet.ergebnis).toBe("refus");
      }
      if (p.grund === "M2" || p.grund === "M0") expect(p.geste.tag >= TAGE.monatM2, p.geste.id).toBe(true);
    }
    for (const p of [...nachKontrolle("RÜCKWEG")]) {
      if (p.stand !== "gruen" && p.grund !== "R0") continue;
      // Un contrôle gruen se compare à sa propre porte ; un R0 se compare à ce qu'il
      // défait (son `hin.tor`), jamais au passage de sa propre porte (souvent fusionné
      // plus tôt, dans le passage d'une AUTRE porte qu'il défait lui-même).
      const ref = p.stand === "gruen" ? p.porte : (FAKTEN[p.porte].hin && FAKTEN[p.porte].hin.tor) || null;
      const pass = ref && tagDesPassages.get(ref);
      if (!pass) continue; // hin introuvable dans le code (noté « aucune » par le lot) : pas de comparatif possible
      const t = p.geste.tag;
      const morgen = new Date(pass + "T12:00:00Z"); morgen.setUTCDate(morgen.getUTCDate() + 1);
      // 05.11.2026 · GS Q2 — la porte JOUÉE peut avoir un `tagCode` (le jour où son
      // code agit) : le retour ne se joue pas avant lui, il se joue CE jour-là.
      const code = FAKTEN[p.geste.tor] && FAKTEN[p.geste.tor].tagCode;
      if (code && code > pass) { expect(t, `${p.geste.id} : tagCode de ${p.geste.tor}`).toBe(code); continue; }
      expect(t === pass || t === morgen.toISOString().slice(0, 10), `${p.geste.id} : passage de ${ref} le ${pass}`).toBe(true);
    }
    // 05.11.2026 · GS Q2 — `tagCode` est un PLANCHER : aucun geste d'une porte qui le
    // porte ne se joue avant (tuevAbweisen : TÜV « bis 03.12 » valable le 03.12, le
    // refus ne naît que le 04.12 ; placé le 26.11 et le 03.12, le geste ne mesurait rien).
    const mitCode = Object.entries(FAKTEN).filter(([, f]) => f && f.tagCode);
    expect(mitCode.length).toBeGreaterThan(0);
    for (const [porte, f] of mitCode) {
      const seine = GESTEN.filter((g) => g.tor === porte || g.pruefungen.some((x) => x.porte === porte && x.kontrolle !== "RÜCKWEG"));
      expect(seine.length, `${porte} : aucun geste`).toBeGreaterThan(0);
      for (const g of seine) expect(g.tag >= f.tagCode, `${g.id} : avant le tagCode ${f.tagCode} de ${porte}`).toBe(true);
    }
    // chaque essai se joue au jour où l'objet de la porte existe, ou après
    for (const p of PRUEF) expect(p.geste.tag >= FAKTEN[p.porte].tag || p.kontrolle === "RÜCKWEG" || p.grund === "R0" || p.kontrolle === "GOOD ACTOR" || p.geste.kontrollen.includes("GOOD ACTOR"), p.geste.id).toBe(true);
  });

  it("⑦ chaque motif cité se lit à sa ligne de source", () => {
    const pruefe = (motif, quelle, wo) => {
      // `src\/` exige un slash, jamais l'antislash de l'OS qui régénère (le
      // même défaut de famille que le `tor` validé plus haut, en ②, pour
      // l'autre champ de citation) : une citation à l'antislash échoue déjà ici.
      const m = String(quelle).match(/^(src\/[^:]+):(\d+)$/);
      expect(m, `${wo} : quelle ${quelle}`).toBeTruthy();
      if (istPaie(m[1])) { paieHors++; return; }   const L = lies(m[1]);   // garde de paie (C 19.12) : une source de paie n'est jamais lue ; comptée hors relevé
      expect(L, `${wo} : fichier ${m[1]}`).toBeTruthy();
      const n = Number(m[2]);
      const fenster = norm(L.slice(Math.max(0, n - 4), n + 3).join("\n"));
      // un motif de la garde se lit sur son gabarit (src/lib/torwache.js:80-81) ;
      // la phrase de collision aussi (K7, RAPPORTS/K7-SPEC-KONTROLLEN-MOTIF.md) —
      // la clef mesurée (« Kollision: state:material ») est une valeur d'essai,
      // jamais littérale à src/supabase.js:360, qui n'écrit que « Kollision: " + k ».
      const teile = quelle === "src/lib/torwache.js:80" ? ["Keine Berechtigung: Rolle „", "darf im Bereich „", "nicht schreiben"]
        : quelle === KOLLISION_QUELLE ? KOLLISION_GABARIT.split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3)
        : motif.split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3);
      for (const t of teile) expect(fenster.includes(t), `${wo} : « ${t} » absent de ${quelle}`).toBe(true);
    };
    let geprueft = 0, paieHors = 0;   // paieHors : citations dans la paie, non lues
    for (const g of GESTEN) {
      if (g.erwartet.ergebnis === "refus" && g.erwartet.quelle) { pruefe(g.erwartet.motif, g.erwartet.quelle, g.id); geprueft++; }
      for (const p of g.pruefungen) if (p.motif && p.quelle && /^src\//.test(p.quelle)) { pruefe(p.motif, p.quelle, `${g.id} ${p.kontrolle}`); geprueft++; }
    }
    expect(geprueft).toBeGreaterThan(1000);
    // les refus sans ligne de source sont nommés au compte rendu
    const ohne = GESTEN.filter((g) => g.erwartet.ergebnis === "refus" && !g.erwartet.quelle).map((g) => g.id);
    expect(ohne.length).toBe(ERZ.bericht.refusOhneMotif.length + ERZ.bericht.ohneFalschen.length);
  });
  it("⑧ la séance finale des portes destructrices : chaque fiche annonce le rang et l'heure que le générateur calcule", () => {
    const finale = GESTEN.filter((g) => g.tag === DESTRUKTIV_ECRAN_FINAL_TAG).sort((a, b) => a.uhr.localeCompare(b.uhr));
    // l'ordre joué EST la chaîne déclarée, et la plus destructrice ferme la marche
    expect(finale.map((g) => g.tor)).toEqual([...DESTRUKTIV_ECRAN_FINAL_REIHE]);
    expect(finale[finale.length - 1].tor).toBe("backup.backupWiederherstellen");
    // L'heure est ANCRÉE À 23:59 et recule d'une minute par rang : ajouter une
    // porte à la chaîne décale donc TOUTES les précédentes. La prose de chaque
    // fiche répète ce rang et cette heure — elle doit être redérivée, jamais
    // recopiée. Mesuré à la reprise du 14.10 : après l'ajout de la 8e porte
    // (monatArchivieren, 13 → 14), les 12 premières fiches annonçaient encore
    // l'heure de la chaîne à 13, une minute trop tard, et une fiche
    // (regelnZuruecksetzen) traînait en plus le paragraphe d'un ordre à 5
    // portes. Aucun banc ne le voyait : la sortie était juste, seule la phrase
    // qui la décrit mentait. D'où ce contrôle.
    finale.forEach((g, i) => {
      const z = FAKTEN[g.tor].zweifel || "";
      const rangs = [...z.matchAll(/rang (\d+)\/(\d+)/g)];
      const uhrs = [...z.matchAll(/uhr (\d{2}:\d{2})/g)];
      expect(rangs.length, `${g.tor} : une seule mention de rang dans la fiche`).toBe(1);
      expect(uhrs.length, `${g.tor} : une seule mention d'heure dans la fiche`).toBe(1);
      expect(`${rangs[0][1]}/${rangs[0][2]}`, `${g.tor} : rang annoncé`).toBe(`${i + 1}/${DESTRUKTIV_ECRAN_FINAL_REIHE.length}`);
      expect(uhrs[0][1], `${g.tor} : heure annoncée`).toBe(g.uhr.slice(11));
    });
  });

  it("⑨ la cloche d'un Mitarbeiter au konto connu porte son maId en clair ; le storno PSA suit la remise en état (M3, M2)", () => {
    const cloches = GESTEN.flatMap((g) => (g.lesen || []).filter((l) => l.schirm === "glocke" && l.profil === "mitarbeiter" && l.konto && l.wert));
    expect(cloches.length).toBeGreaterThan(0);
    for (const l of cloches) expect(l.ref, JSON.stringify(l)).toEqual({ maId: l.konto.replace(/^p-vt2609-/, "") });
    const passage = (tor) => GESTEN.find((g) => g.tag === "2026-11-26" && g.tor === tor && g.id.split("|")[2] === "passage");
    const storno = passage("verwaltungRepository.psaLieferungStornieren");
    const wieder = passage("verwaltungRepository.psaBestellungWiederherstellen");
    expect(storno && wieder).toBeTruthy();
    expect(storno.uhr >= wieder.uhr, `${storno.uhr} doit suivre ${wieder.uhr}`).toBe(true);
  });
});
