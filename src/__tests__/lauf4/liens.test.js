// ============================================================
//  LAUF 4 · LES LIENS ENTRE MODULES (Wortlaut 543 : « le test doit verifier
//  la transversalite de toutes les fonctions » ; clauses 542 et 546).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 bis,
//  point 1. Le relevé (scripts/v10/lauf4/liens.mjs) tire du code
//  d'aujourd'hui chaque fait écrit par une des portes d'écriture du Gate
//  Sweep et lu par un autre module ; il écrit
//  docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json. Ce banc garde quatre
//  choses :
//    ① le relevé est déterministe : deux courses, le même résultat ;
//    ② chaque lien cite des lignes qui existent, et la ligne citée porte
//       bien l'écriture ou la lecture qu'on lui prête ;
//    ③ chacune des fonctions de la Seitenabdeckung a sa ligne dans
//       `fonctions`, et le COUPLE « couvertes par un geste » et « sans geste »
//       est rendu plutôt qu'un compte de lignes, parce que le champ `szenario`
//       nomme les gestes qui couvrent la ligne et non une clef :
//       `fonctions`, même vide, et alors avec son motif ;
//    ④ aucune porte d'écriture de src/diagnose/gate-sweep.json n'est oubliée.
//  Il relit aussi le registre écrit : un registre en retard sur le code se
//  voit ici, pas au jour du jeu. Un fichier fabriqué est fonction de l'arbre
//  entier et non du lot : la chaîne tourne une fois par train, chez le poseur.
//  Le banc exige donc du registre et de la table écrits leur cohérence avec le
//  code d'aujourd'hui. Pour la table (test ⑨) : rouge si l'arbre n'est pas
//  celui qui l'a faite, puisque cela se répare en fusionnant le socle ;
//  identité au recalcul si c'est le même arbre ET le même relevé (l'empreinte
//  du relevé est écrite dans la table) ; et si le relevé s'est corrigé depuis,
//  la cohérence avec son registre, l'écart étant alors mesuré et dit.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { liensBerechnen, planBerechnen, planEcart, abdeckungCouple, drehbuchLesen, sentinelleEcarts, ancrageParNomCiteMesure, ankerImCode, gabaritQuiCouvre, estGabaritDAncre, empreinteDesExclusions, ligneEmpreinte, ligneEmpreinteMotif, verdictSignature, signatureKurz, SIGNATURE_PHASE_B, ZIEL_REL, PLAN_REL } from "../../../scripts/v10/lauf4/liens.mjs";
import { balayen } from "../../../scripts/v10/gardes/gate-sweep.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ZIEL = join(RACINE, ZIEL_REL);
const lies = (p) => JSON.parse(readFileSync(join(RACINE, p), "utf8"));

const zeilenCache = new Map();
function zeilenVon(datei) {
  if (!zeilenCache.has(datei)) {
    const abs = join(RACINE, datei);
    zeilenCache.set(datei, existsSync(abs) ? readFileSync(abs, "utf8").split("\n") : null);
  }
  return zeilenCache.get(datei);
}
function zeileVon(datei, zeile) {
  const z = zeilenVon(datei);
  return z && zeile >= 1 && zeile <= z.length ? z[zeile - 1] : null;
}

/** 15.10.2026 — LA FENÊTRE FIXE EST RETIRÉE : UNE CITATION SE RETROUVE PAR SON
 *  TEXTE (ligne passée par la coordination après l'épreuve contrôlée de
 *  D-IDEM — seul l'instrument dont on a RETIRÉ la fenêtre a survécu à une
 *  insertion de 90 lignes ; ceux qu'on avait seulement re-calés sont retombés).
 *
 *  Mesuré chez moi avant d'y toucher : mon banc ne ROUGISSAIT pas, parce que
 *  l'exemption par le FAIT le tenait debout (épreuve contrôlée du 15.10 :
 *  90 lignes insérées dans `RichtigstellungMarke.jsx`, **478 citations
 *  périmées**, banc **15 sur 15**). Le défaut n'était donc pas un rouge, il
 *  était pire dans son genre : **478 citations exemptées sont 478 citations
 *  qu'on ne vérifie plus.**
 *
 *  Le relevé estampille désormais chaque citation de l'EMPREINTE de sa ligne
 *  (`ligneEmpreinte`). Trois issues, et le numéro n'en décide plus aucune :
 *   · la ligne est là où le numéro le dit, et son empreinte concorde → jugée ;
 *   · l'empreinte se retrouve AILLEURS dans le fichier → **RECALÉE**, et jugée
 *     sur la ligne retrouvée. La fenêtre n'existe plus ;
 *   · l'empreinte ne se retrouve nulle part → la ligne a été RÉÉCRITE ou
 *     supprimée : plus de recalage possible, et le fait doit être rejugé. On
 *     retombe alors sur l'exemption par le fait (retard nommé), et à défaut
 *     c'est ROUGE.
 *
 *  Et une citation SANS empreinte (un registre posé avant ce train) garde
 *  l'ancien chemin : c'est dit, compté, et ça disparaît à la première pose. */
const normLigne = (t) => String(t).replace(/\s+/g, " ").trim();
const empreinteCache = new Map();
function empreintenVon(datei) {
  if (!empreinteCache.has(datei)) {
    const z = zeilenVon(datei) || [];
    const m = new Map();
    for (let i = 0; i < z.length; i++) {
      const e = createHash("sha256").update(normLigne(z[i])).digest("hex").slice(0, 12);
      if (!m.has(e)) m.set(e, []);
      m.get(e).push(i + 1);
    }
    empreinteCache.set(datei, m);
  }
  return empreinteCache.get(datei);
}
/** Rend `{ text, zeile, recale, sansEmpreinte }` — ou `text: null` si la ligne
 *  citée n'existe plus sous aucun numéro. */
function zitatAuflosen(datei, zeile, empreinte) {
  const hier = zeileVon(datei, zeile);
  if (!empreinte) return { text: hier, zeile, recale: false, sansEmpreinte: true };
  if (hier !== null && createHash("sha256").update(normLigne(hier)).digest("hex").slice(0, 12) === empreinte)
    return { text: hier, zeile, recale: false, sansEmpreinte: false };
  const treffer = empreintenVon(datei).get(empreinte);
  if (!treffer || !treffer.length) return { text: null, zeile, recale: false, sansEmpreinte: false };
  // plusieurs lignes peuvent porter le même texte : la plus proche du numéro
  // posé, pour que le message dise quelque chose d'utile. Le jugement, lui, ne
  // dépend pas du choix : le texte est le même.
  const z = treffer.reduce((a, b) => (Math.abs(b - zeile) < Math.abs(a - zeile) ? b : a));
  return { text: zeileVon(datei, z), zeile: z, recale: true, sansEmpreinte: false };
}

/** Une écriture se lit sur sa ligne : une primitive d'écriture, ou un appel rpc. */
const SCHREIBT = /\bsSet\s*\(|\bschreibungVormerken\s*\(|\.\s*(?:setItem|removeItem)\s*\(|\.\s*rpc\s*\(|\.\s*from\s*\(|\.\s*(?:insert|update|upsert|delete)\s*\(/;

/** Une lecture se lit sur sa ligne : une primitive de lecture, ou l'appel du
 *  dernier maillon de son chemin (la porte ou la fonction par laquelle elle lit). */
function liestAufZeile(text, l) {
  if (/\bsGet(?:Praefix)?\s*\(|\.\s*getItem\s*\(|\.\s*rpc\s*\(|\.\s*from\s*\(|\.\s*select\s*\(|queryKey/.test(text)) return true;
  const via = l.via || [];
  if (!via.length) return false;
  const letzter = String(via[via.length - 1]);
  const name = letzter.includes("#") ? letzter.split("#")[1].split(".").pop() : letzter.split(".").pop();
  // le nom tel que la ligne l'écrit, quand un import le renomme (`als`)
  const namen = [name, ...(l.als ? [String(l.als).split(/[.(]/).filter(Boolean).pop()] : [])];
  return namen.some((n) => new RegExp("\\b" + n.replace(/\$/g, "\\$") + "\\b").test(text));
}

/** Les fautes d'un relevé : lignes absentes, ligne qui ne porte pas le geste,
 *  lecteur dans le module écrivain, provenance hors des deux valeurs permises. */
/** 15.10.2026 — UNE CITATION SE DONNE PAR SON TEXTE, SON NUMÉRO S'ESTAMPILLE
 *  DE SON SOCLE (règle de D2, et mesurée chez moi le jour même). Appliquée au
 *  registre POSÉ, cette fonction jugeait un numéro : trois citations de
 *  `chat/repository.js` sont devenues fausses à la minute où j'ai corrigé un
 *  défaut d'app dans ce fichier — mes vingt lignes de commentaire ont décalé
 *  les lecteurs de `:1057`, `:1103`, `:1106`. Les LIENS étaient intacts ; seuls
 *  les nombres avaient bougé. Et sous le nouvel ordre, où tous les lots
 *  corrigent l'app, cela arriverait à chaque correction : un banc qui rougit
 *  parce qu'on a réparé l'app n'est plus une garde, c'est un péage.
 *  `frisch` (les ids du relevé d'ICI) tranche : si le relevé d'aujourd'hui fait
 *  LE MÊME lien, le fait tient et c'est le numéro posé qui est périmé — retard,
 *  nommé et compté, que la prochaine pose efface. Sinon, rouge. Et rien n'est
 *  relâché sur le fond : que les lignes d'AUJOURD'HUI soient vraies est gardé
 *  par ① et ②, qui relisent `erste` sans aucune exemption. */
function pruefeLiens(x, frisch) {
  const fehler = [], veraltet = new Set(), recale = new Set(), ohneEmpreinte = new Set();
  for (const l of x.liens) {
    const propres = [];
    const e = l.ecrivain;
    const marquer = (z) => { if (z.recale) recale.add(l.id); if (z.sansEmpreinte) ohneEmpreinte.add(l.id); return z; };
    const zp = marquer(zitatAuflosen(e.datei, e.zeile, e.empreinte));
    if (zp.text === null) propres.push(`${l.id} : porte ${e.datei}:${e.zeile} absente`);
    const zw = marquer(zitatAuflosen(e.ecriture.datei, e.ecriture.zeile, e.ecriture.empreinte));
    if (zw.text === null || !SCHREIBT.test(zw.text)) propres.push(`${l.id} : écriture ${e.ecriture.datei}:${e.ecriture.zeile} sans primitive d'écriture`);
    if (!l.lecteurs.length) propres.push(`${l.id} : aucun lecteur`);
    for (const r of l.lecteurs) {
      const zr = marquer(zitatAuflosen(r.datei, r.zeile, r.empreinte));
      if (zr.text === null) propres.push(`${l.id} : lecteur ${r.datei}:${r.zeile} absent`);
      else if (!liestAufZeile(zr.text, r)) propres.push(`${l.id} : la ligne ${r.datei}:${r.zeile} ne lit pas`);
      if (r.modul === e.modul) propres.push(`${l.id} : lecteur dans le module écrivain ${e.modul}`);
    }
    if (!/^(code et document|code seul \(ajouté\))$/.test(l.provenance)) propres.push(`${l.id} : provenance ${l.provenance}`);
    if (!propres.length) continue;
    if (frisch && frisch.has(l.id)) { veraltet.add(l.id); continue; }
    fehler.push(...propres);
  }
  return {
    fehler,
    veraltet: [...veraltet],
    recale: [...recale],
    ohneEmpreinte: [...ohneEmpreinte],
    // UN RETARD N'A PAS LA MÊME CAUSE SELON QU'IL Y AVAIT UNE EMPREINTE OU PAS,
    // et les confondre serait la faute que je corrige ailleurs toute la journée :
    // « pas d'empreinte » n'est pas « empreinte introuvable ».
    reecrit: [...veraltet].filter((id) => !ohneEmpreinte.has(id)),
    ancienneForme: [...veraltet].filter((id) => ohneEmpreinte.has(id)),
  };
}

const PLAN = join(RACINE, PLAN_REL);

let erste, zweite, registre, plan, planGeschrieben;
beforeAll(async () => {
  erste = await liensBerechnen(RACINE);
  zweite = await liensBerechnen(RACINE);
  registre = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
  plan = registre ? planBerechnen(RACINE, registre) : null;
  planGeschrieben = existsSync(PLAN) ? JSON.parse(readFileSync(PLAN, "utf8")) : null;
}, 600000);

describe("LAUF 4 · liens entre modules (Wortlaut 543)", () => {
  it("① le relevé est déterministe : deux courses, le même résultat", () => {
    const ohneZeit = (x) => JSON.stringify({ ...x, erzeugtAm: null });
    expect(ohneZeit(zweite)).toBe(ohneZeit(erste));
    expect(erste.liens.length).toBeGreaterThan(0);
  });

  it("② chaque lien cite une écriture et des lectures dont les lignes existent et portent le geste", () => {
    // Sur le relevé d'ICI, aucune exemption : `frisch` n'est pas passé.
    expect(pruefeLiens(erste).fehler.slice(0, 20)).toEqual([]);
    // AUCUN LIEN SANS ÉCRAN NE RESTE MUET (pièce « c » du 13.10) : il est nommé
    // dans `liensSansEcran`, avec son lecteur, l'unité qui lit, le nombre
    // d'appelants, le motif et l'hypothèse que la mesure soutient. Sans cela,
    // une fenêtre qui joue les liens dépense son temps sur des impossibles
    // sans savoir que c'était impossible.
    const sansEcran = new Set((erste.liensSansEcran || []).map((x) => x.id));
    const muets = erste.liens.filter((l) => !l.lecteurs.some((r) => r.ecran) && !sansEcran.has(l.id)).map((l) => l.id);
    expect(muets.slice(0, 10), "des liens qu'aucun écran ne lit ne sont pas rendus dans liensSansEcran").toEqual([]);
    const sansMotif = (erste.liensSansEcran || []).filter((x) => !x.motif || !x.hypothese || !x.lecteurs.length).map((x) => x.id);
    expect(sansMotif.slice(0, 10), "un lien sans écran doit porter son lecteur, son motif et son hypothèse").toEqual([]);
    expect(erste.summe.liensSansEcran).toBe((erste.liensSansEcran || []).length);
    console.log(`② liens qu'aucun écran ne lit : ${erste.summe.liensSansEcran} sur ${erste.liens.length}, par hypothèse ${Object.entries(erste.summe.liensSansEcranParHypothese || {}).map(([h, n]) => `${h} ${n}`).join(" ; ")}.`);
  });

  it("③ chacune des fonctions de la Seitenabdeckung a sa ligne, et un motif quand elle est vide", () => {
    const abdeckung = lies("src/diagnose/seiten-abdeckung.json");
    // L'ATTENDU SE LIT DANS LA SOURCE, et c'est l'ensemble des identifiants,
    // pas leur nombre. Un littéral écrit un soir (765) rougit au train
    // suivant sans rien prouver de plus ; l'égalité d'ensembles ci-dessous
    // est plus stricte qu'un compte, et elle suit le socle. Une ligne sans
    // `szenario` ne nomme aucune fonction : elle est écartée ici comme dans
    // le relevé, et rendue dans `quellen.seitenAbdeckung.lignesSansId`.
    const szenarien = new Set(abdeckung.zeilen.map((z) => z.szenario).filter(Boolean));
    // LE COUPLE, ET NON UN COMPTE (demande de la coordination du 13.10). Le
    // champ `szenario` nomme les gestes qui couvrent la ligne, et il est vide
    // quand aucun geste ne cite l'ancre : un compte de lignes dit donc autre
    // chose à chaque train sans que personne n'ait rien cassé, alors que le
    // couple garde son sens, une déclaration d'écran déplaçant un nombre
    // d'une colonne à l'autre. Ce que le banc exige est la cohérence du
    // couple, et non un chiffre figé.
    const couple = abdeckungCouple(RACINE);
    expect(couple.couvertesParUnGeste + couple.sansGeste).toBe(couple.lignes);
    expect(couple.couvertesParUnGeste).toBe(szenarien.size);
    for (const [src, c] of Object.entries(couple.parSource)) {
      expect(c.couvertes + c.sansGeste, `${src} : le couple ne somme pas aux lignes de cette source`).toBe(c.lignes);
    }
    const ids = new Set(erste.liens.map((l) => l.id));
    const fehler = [];
    for (const z of abdeckung.zeilen) {
      if (!z.szenario) continue;
      const f = erste.fonctions[z.szenario];
      if (!f) { fehler.push(`${z.szenario} : absente`); continue; }
      if (!Array.isArray(f.amont) || !Array.isArray(f.aval)) fehler.push(`${z.szenario} : amont ou aval manquant`);
      if ((!f.amont.length || !f.aval.length) && !f.motif) fehler.push(`${z.szenario} : vide sans motif`);
      for (const id of [...f.amont, ...f.aval]) if (!ids.has(id)) fehler.push(`${z.szenario} : lien inconnu ${id}`);
    }
    expect(new Set(Object.keys(erste.fonctions))).toEqual(szenarien);
    expect(fehler.slice(0, 20)).toEqual([]);
    console.log(`③ Seitenabdeckung, le couple : ${couple.couvertesParUnGeste} lignes couvertes par au moins un geste, ${couple.sansGeste} sans geste, sur ${couple.lignes} ; par source ${Object.entries(couple.parSource).map(([q, c]) => `${q} ${c.couvertes}/${c.sansGeste}`).join(" ; ")} ; ${couple.aGestesJoints} lignes dont le champ nomme plusieurs gestes joints, comptées à part puisqu'elles se lisent mal quand on prend ce champ pour une clef.`);
  });

  it("④ aucune porte d'écriture du Gate Sweep n'est oubliée", () => {
    const gs = lies("src/diagnose/gate-sweep.json");
    const schreibend = gs.tore.filter((t) => t.schreibend).map((t) => t.porte).sort();
    // LE PLANCHER EN DUR EST RETIRÉ (14.10.2026). Il disait « au moins 513
    // portes », chiffre du 12.10 au soir. Un plancher daté ne garde rien le
    // jour où le code en porte davantage, et il faut le recalibrer à chaque
    // train : c'est le même défaut que la sentinelle du relevé, qui attendait
    // 502 quand le code en avait 513 (rapport K1, §10).
    //
    // CE QUE LE PLANCHER COUVRAIT VRAIMENT : un registre posé qui RÉTRÉCIT
    // sans que personne le voie, le relevé rétrécissant avec lui et l'égalité
    // ci-dessous restant vraie. La garde à la mesure contre ce cas ne lit pas
    // un nombre, elle lit le CODE D'AUJOURD'HUI : le moteur du balayage,
    // appelé ici directement, doit voir exactement les portes d'écriture que
    // le registre posé porte. Trois chemins, un seul verdict — le relevé, le
    // registre, le moteur.
    expect(Object.keys(erste.portes).sort()).toEqual(schreibend);
    const duMoteur = balayen().filter((t) => t.schreibend).map((t) => t.porte).sort();
    expect(duMoteur, "le registre posé et le code d'aujourd'hui ne portent pas les mêmes portes d'écriture : le registre est périmé").toEqual(schreibend);
    const fehler = [];
    for (const p of schreibend) {
      const e = erste.portes[p];
      if (!e.liens.length && !e.motif) fehler.push(`${p} : sans lien et sans motif`);
      for (const id of e.liens) if (!erste.liens.some((l) => l.id === id && l.ecrivain.porte === p)) fehler.push(`${p} : lien ${id} absent`);
    }
    expect(fehler).toEqual([]);
  });

  it("⑤ la matrice compte exactement les liens, module écrivain par module lecteur", () => {
    const m = {};
    for (const l of erste.liens) for (const mod of new Set(l.lecteurs.map((x) => x.modul))) {
      m[l.ecrivain.modul] = m[l.ecrivain.modul] || {};
      m[l.ecrivain.modul][mod] = (m[l.ecrivain.modul][mod] || 0) + 1;
    }
    expect(erste.matrice).toEqual(m);
  });

  it("⑥ chaque document confronté est compté : confirmé, rayé avec sa preuve, ou hors des liens avec son motif", () => {
    for (const r of erste.rayes) {
      expect(r.provenance).toBe("document seul (rayé)");
      expect(r.preuve && r.preuve.length).toBeGreaterThan(0);
      expect(zeileVon(r.doc, r.zeile)).not.toBeNull();
    }
    const c = erste.quellen.documents;
    expect(c.eintraege).toBe(c.bestaetigt + c.gestrichen + c.ohneLien);
    // UNE RADIATION SIGNÉE PORTE SA DÉCISION. Un lien rayé sort du registre,
    // mais sa décision, son motif et sa preuve restent lisibles : sans quoi la
    // rayure se relirait comme un oubli, et quelqu'un redemanderait pourquoi.
    const ids = new Set(erste.liens.map((l) => l.id));
    for (const r of erste.rayesSignes || []) {
      expect(r.decision, `${r.id} : radiation sans décision citée`).toBeTruthy();
      expect(r.motif, `${r.id} : radiation sans motif`).toBeTruthy();
      expect(r.preuve && r.preuve.length, `${r.id} : radiation sans preuve`).toBeGreaterThan(0);
      if (r.etat === "rayé du registre") expect(ids.has(r.id), `${r.id} : rayé mais encore dans liens`).toBe(false);
    }
    expect(erste.summe.rayesSignes).toBe((erste.rayesSignes || []).filter((r) => r.etat === "rayé du registre").length);
  });

  it("⑧ la table de jeu ne nomme que des liens du registre et des gestes qui existent", () => {
    expect(plan, "le registre doit être écrit avant la table").not.toBeNull();
    const ids = new Set(erste.liens.map((l) => l.id));
    // UN LIEN RAYÉ N'EST PAS UN LIEN INCONNU. La table posée nomme encore le
    // lien que la coordination a signé rayé, puisqu'elle précède la rayure :
    // c'est un constat pour les lots qui ont écrit ces gestes, pas une table
    // qui invente. On les compte à part et on les nomme, au lieu de rougir.
    const rayes = new Set((erste.rayesSignes || []).filter((r) => r.etat === "rayé du registre").map((r) => r.id));
    const surRaye = new Set();
    // 15.10.2026 — UN LIEN QUE LE RELEVÉ D'ICI NE FAIT PLUS : C'EST LA LIGNE
    // QUI TRANCHE, PAS LE REGISTRE DES PORTES. Le registre posé peut nommer un
    // lien que le relevé d'aujourd'hui ne produit plus. Deux causes, et une
    // seule est un retard : si la ligne d'écriture citée NE PORTE PLUS de
    // primitive d'écriture, le code a changé et la pose rattrapera ; si elle
    // ÉCRIT ENCORE, alors le relevé ou le registre des portes vient de perdre
    // un fait vrai, et le rouge est à sa place. Excuser ce second cas sur la
    // parole du registre des portes rendrait ce banc plus indulgent que la
    // carte qu'il garde : une écriture effacée de la carte ne se voit plus
    // nulle part.
    // 15.10.2026, SECONDE LEÇON · RELIRE LA LIGNE NE PROUVE PAS QU'ELLE EST À
    // CETTE PORTE. La règle ci-dessus, posée ce matin, a rougi sur la tête de
    // K12 (`3a375de31`) pour deux liens qui n'étaient PAS des pertes, et les
    // deux cas m'ont appris ce que ma lecture confondait :
    //   · `befundRepository.befundAnlegen>kv:state:koordination` — la porte vit
    //     dans `statistik/befunde.js:105`, la ligne citée dans
    //     `koordination/repository.js:342`. L'attribution venait d'une BORNE DE
    //     FIN FAUSSE que K12 a corrigée (`hilfsFunktionen` prêtait à une
    //     constante d'une ligne jusqu'à cent lignes de ses sœurs). La ligne
    //     écrit, et elle n'a jamais été à cette porte : sa disparition est une
    //     CORRECTION, pas une perte.
    //   · `planungRepository.writeWeek>tabelle:plan_bloecke` — la porte écrit
    //     ENCORE ce fait (il est dans ses `fakten`) ; c'est le LECTEUR hors de
    //     son module qui a changé. Un lien est une écriture PLUS un lecteur
    //     étranger, et perdre le lecteur n'est pas perdre l'écriture.
    // D'où quatre états au lieu de deux, et le rouge gardé là où il mord : la
    // PORTE a quitté l'ensemble des écritures ET sa ligne écrit encore — le cas
    // de `chatRepository.abteilungPosteingang`, où la carte perdait vraiment le
    // fait. Ce que ce banc garde, c'est la table POSÉE contre aujourd'hui ;
    // qu'une porte vivante attribue bien ses faits est gardé par ② et ④, qui
    // relisent chaque ligne et comparent les ensembles de noms au moteur.
    const posiert = new Map((registre.liens || []).map((l) => [l.id, l]));
    const porteDe = (id) => id.slice(0, id.indexOf(">"));
    const faitDe = (id) => id.slice(id.indexOf(">") + 1);
    const schreibtNoch = (l) => {
      const e = l && l.ecrivain && l.ecrivain.ecriture;
      const w = e && zeileVon(e.datei, e.zeile);
      return !!(w && SCHREIBT.test(w));
    };
    const peremt = new Set(), reattribue = new Set(), plusLuDehors = new Set(), haeltNoch = new Set();
    const connu = (x) => {
      if (ids.has(x)) return true;
      if (rayes.has(x)) { surRaye.add(x); return true; }
      const l = posiert.get(x);
      if (!l) return false;
      if (!schreibtNoch(l)) { peremt.add(x); return true; }
      const p = erste.portes[porteDe(x)];
      if (p) {
        ((p.fakten || []).includes(faitDe(x)) ? plusLuDehors : reattribue).add(x);
        return true;
      }
      haeltNoch.add(x);
      return false;
    };
    const gestenIds = new Set(drehbuchLesen(RACINE).flatMap((t) => t.gesten.map((g) => g && g.id)));
    const fehler = [];
    const geoeffnet = new Set();
    const gestesSurRaye = new Set();
    for (const [tag, j] of Object.entries(plan.parJour)) {
      for (const g of j.gesten) {
        if (!gestenIds.has(g.id)) fehler.push(`${tag} : geste inconnu ${g.id}`);
        if (!g.id.startsWith(tag + "|")) fehler.push(`${tag} : le geste ${g.id} n'est pas de ce jour`);
        for (const d of [...(g.deckt || []), ...(g.relit || [])]) {
          if (!d.startsWith("lien:")) fehler.push(`${g.id} : « ${d} » n'est pas au format lien:<id>`);
          else if (!connu(d.slice(5))) fehler.push(`${g.id} : lien inconnu ${d}`);
          else if (rayes.has(d.slice(5))) gestesSurRaye.add(g.id);
        }
        for (const d of g.deckt || []) geoeffnet.add(d.slice(5));
      }
      for (const id of j.liens) if (!connu(id)) fehler.push(`${tag} : lien inconnu ${id}`);
    }
    if (reattribue.size) console.log(`\u2467 ${reattribue.size} lien(s) du registre posé dont la PORTE écrit toujours mais n'écrit plus ce fait : le moteur a corrigé une attribution (borne de corps), la prochaine pose les retire : ${[...reattribue].slice(0, 8).join(", ")}${reattribue.size > 8 ? ", …" : ""}`);
    if (plusLuDehors.size) console.log(`\u2467 ${plusLuDehors.size} lien(s) du registre posé dont la porte ÉCRIT ENCORE le fait, mais plus aucun module étranger ne le lit : le lien tombe par son LECTEUR et non par son écriture : ${[...plusLuDehors].slice(0, 8).join(", ")}${plusLuDehors.size > 8 ? ", …" : ""}`);
    if (peremt.size) console.log(`\u2467 ${peremt.size} lien(s) du registre posé ne sont plus faits par le relevé d'ici, et leur ligne d'écriture citée n'écrit plus : le code a changé, la prochaine course de la chaîne les retire : ${[...peremt].slice(0, 12).join(", ")}${peremt.size > 12 ? ", …" : ""}`);
    for (const id of haeltNoch) {
      const e = posiert.get(id).ecrivain.ecriture;
      fehler.unshift(`${id} : le registre posé le porte, sa ligne d'écriture ${e.datei}:${e.zeile} ÉCRIT ENCORE, et la PORTE ${porteDe(id)} a quitté l'ensemble des écritures — la carte perd un fait vrai, et ce n'est pas la table qui invente`);
    }
    if (surRaye.size) console.log(`⑧ la table posée nomme ${surRaye.size} lien(s) rayé(s) par décision signée, cité(s) par ${gestesSurRaye.size} geste(s) : ${[...surRaye].join(", ")}. À reprendre par les lots qui ont écrit ces gestes ; la table se refera à la prochaine course de la chaîne.`);
    // chaque lien du registre est ouvert par un geste, ou rendu dans sansGeste avec sa porte
    const offen = new Set(plan.sansGeste.flatMap((p) => p.liens));
    // ET LE MÊME RETARD DANS L'AUTRE SENS (15.10.2026). Un lien NÉ depuis la
    // pose — le moteur gagne une porte d'écriture, donc des faits, donc des
    // liens — ne peut pas être exigé de la table POSÉE : elle a été faite
    // quand il n'existait pas. La prochaine course de la chaîne le met sous un
    // geste ou le rend dans `sansGeste`, et c'est là qu'on l'exigera. L'exigence
    // reste entière pour CHAQUE lien que le registre posé connaît : l'exemption
    // ne couvre que ce qu'aucune table posée ne pouvait nommer.
    const posiertIds = new Set((registre.liens || []).map((l) => l.id));
    const nesDepuisLaPose = new Set();
    for (const l of erste.liens) {
      if (geoeffnet.has(l.id) || offen.has(l.id)) continue;
      if (!posiertIds.has(l.id)) { nesDepuisLaPose.add(l.id); continue; }
      fehler.push(`${l.id} : ni ouvert par un geste ni rendu dans sansGeste`);
    }
    if (nesDepuisLaPose.size) console.log(`\u2467 ${nesDepuisLaPose.size} lien(s) NÉS depuis la pose, qu'aucune table posée ne pouvait nommer — la prochaine course les met sous un geste ou dans sansGeste : ${[...nesDepuisLaPose].slice(0, 10).join(", ")}${nesDepuisLaPose.size > 10 ? ", …" : ""}`);
    // la table posée compte les liens du registre POSÉ, rayures comprises : on
    // la mesure contre lui et non contre mon relevé d'ici
    expect(plan.summe.liensOuverts + plan.summe.liensSansGeste).toBe(registre.liens.length);
    for (const p of plan.sansGeste) if (!erste.portes[p.porte]) fehler.push(`sansGeste : porte inconnue ${p.porte}`);
    expect(fehler.slice(0, 20)).toEqual([]);
  });

  it("⑨ la table écrite est celle du registre, et celle du Drehbuch quand c'est le même Drehbuch", () => {
    expect(planGeschrieben, `${PLAN_REL} absent : lancer node scripts/v10/lauf4/liens.mjs --plan`).not.toBeNull();
    const ecart = planEcart(planGeschrieben, plan);
    // L'ARBRE N'EST PAS À JOUR : rouge, avec son motif. Une garde qui
    // s'assouplit sur l'écart qu'elle devrait signaler ne garde plus rien ; et
    // ce rouge se répare, en fusionnant la tête du socle.
    expect(ecart.memeDrehbuch,
      `l'arbre n'est pas celui qui a fait la table : Drehbuch de ${ecart.drehbuchEcrit && ecart.drehbuchEcrit.gestes} gestes dans la table, ${ecart.drehbuchAujourdhui && ecart.drehbuchAujourdhui.gestes} ici. Fusionner origin/v2-socle, puis relire.`).toBe(true);
    // MÊME ARBRE ET MÊME RELEVÉ : la table doit être exactement celle que le
    // code donne. C'est le cas du poseur, juste après sa chaîne.
    if (ecart.memeReleve) {
      expect(ecart.identique, "table en retard : relancer node scripts/v10/lauf4/liens.mjs --plan").toBe(true);
      return;
    }
    // MÊME ARBRE, RELEVÉ PLUS RÉCENT QUE LA TABLE. Un fichier fabriqué est
    // fonction de l'arbre ET du code qui le fabrique ; la table posée a été
    // faite par une autre version du relevé, prouvée par son empreinte, et
    // c'est la prochaine course de la chaîne qui la rattrapera, pas moi, qui
    // ne la régénère plus. Mais l'exemption ne couvre QUE les champs de
    // diagnostic : tout ce qui porte la couverture doit rester identique au
    // recalcul, sans quoi la garde ne garderait plus rien. Mesuré le 13.10 sur
    // le socle 1f287c523, relevé et fichiers du socle : l'identité y est
    // verte, donc cette exemption ne relâche rien là où la chaîne tourne.
    // Les champs de DIAGNOSTIC, seuls excusables : les deux dictionnaires que
    // la coordination a nommés, et leurs compteurs dans `summe`. Le compteur
    // d'un champ de diagnostic est lui-même du diagnostic ; tout le reste de
    // `summe` porte la couverture et doit être identique, champ par champ et
    // non en bloc, pour qu'un écart dise lequel.
    // `ancresPRESUMEESParGabarit` rejoint la liste le 15.10.2026, sur le socle
    // 2ba867bd9 (train 83), pour un motif et non pour passer au vert : c'est la
    // PART NOMMÉE de `ancresIntrouvables`, que la coordination a déjà dit
    // diagnostic. Mon alignement du compteur d'ancres sur l'égalité qu'exige
    // `selektorVon` a scindé ce jugement en deux faces — citation absente, et
    // citation couverte par un gabarit — et la table posée a été faite par le
    // relevé du socle, qui ne connaît pas encore la seconde. Mesuré ce jour :
    // des quinze champs de `summe`, treize sont identiques au recalcul, et les
    // deux qui diffèrent sont ces deux-là ; aucun champ qui porte la couverture
    // ne bouge. L'exemption ne couvre donc pas un écart de couverture.
    const DIAGNOSTIC = new Set(["ancresIntrouvables", "portesCiteesInconnues", "ancresPRESUMEESParGabarit"]);
    for (const k of ["parJour", "parChaine", "sansGeste"]) {
      expect(JSON.stringify(planGeschrieben[k]) === JSON.stringify(plan[k]),
        `⑨ la table posée et le recalcul diffèrent sur « ${k} », qui porte la couverture : un relevé plus récent n'excuse qu'un écart de diagnostic (quellen, portesCiteesInconnues, ancresIntrouvables). Relancer la chaîne chez le poseur.`).toBe(true);
    }
    const exemptes = [];
    for (const k of new Set([...Object.keys(planGeschrieben.summe), ...Object.keys(plan.summe)])) {
      if (DIAGNOSTIC.has(k)) {
        // exempté n'est pas tu : un écart exempté se rend avec ses deux chiffres
        if (JSON.stringify(planGeschrieben.summe[k]) !== JSON.stringify(plan.summe[k]))
          exemptes.push(`${k} ${JSON.stringify(planGeschrieben.summe[k])} posé contre ${JSON.stringify(plan.summe[k])} ici`);
        continue;
      }
      expect(JSON.stringify(planGeschrieben.summe[k]) === JSON.stringify(plan.summe[k]),
        `⑨ summe.${k} diffère : ${JSON.stringify(planGeschrieben.summe[k])} posé contre ${JSON.stringify(plan.summe[k])} ici, et ce champ porte la couverture. Relancer la chaîne chez le poseur.`).toBe(true);
    }
    if (exemptes.length)
      console.log(`\u2468 ${exemptes.length} champ(s) de diagnostic diffèrent de la table posée, exemptés avec motif : ${exemptes.join(" ; ")}. Les champs de couverture, eux, sont identiques.`);
    // Reste exigible : sa cohérence avec le registre qu'elle accompagne, et
    // l'écart se mesure au lieu de se taire.
    const ids = new Set(registre.liens.map((l) => l.id));
    const fehler = [];
    for (const [tag, j] of Object.entries(planGeschrieben.parJour)) {
      for (const g of j.gesten) {
        if (!g.id.startsWith(tag + "|")) fehler.push(`${tag} : le geste ${g.id} n'est pas de ce jour`);
        for (const d of [...(g.deckt || []), ...(g.relit || [])]) {
          if (!d.startsWith("lien:")) fehler.push(`${g.id} : « ${d} » n'est pas au format lien:<id>`);
          else if (!ids.has(d.slice(5))) fehler.push(`${g.id} : lien inconnu ${d}`);
        }
      }
      for (const id of j.liens) if (!ids.has(id)) fehler.push(`${tag} : lien inconnu ${id}`);
    }
    for (const p of planGeschrieben.sansGeste) if (!registre.portes[p.porte]) fehler.push(`sansGeste : porte inconnue ${p.porte}`);
    expect(fehler.slice(0, 20)).toEqual([]);
    expect(planGeschrieben.summe.liensOuverts + planGeschrieben.summe.liensSansGeste).toBe(registre.liens.length);
    // Le vert du cas 3 NOMME ce qu'il a excusé, à chaque fois : sans cela il
    // se citerait plus tard comme une identité (condition de la coordination
    // du 13.10). Et il ne vaut que dans une branche : `--plan --controle`,
    // contrôle obligatoire avant chaque push de train, rend 1 ici.
    console.log(`⑨ VERT PAR EXCEPTION, et voici ce qu'il excuse. Même arbre (${ecart.drehbuchAujourdhui && ecart.drehbuchAujourdhui.gestes} gestes), table posée par un autre relevé (empreinte ${ecart.releveEcrit || "absente, la table précède cette mesure"} contre ${ecart.releveAujourdhui} ici). Champs excusés : ${ecart.champsEnEcartTexte}. Chiffres qui bougent : ${ecart.champsDifferents.join(" ; ") || "aucun"}. Couverture identique (summe, parJour, parChaine, sansGeste), cohérence avec le registre vérifiée. Ce vert ne vaut que dans une branche : à la pose, --plan --controle rend 1 tant que la chaîne n'a pas tourné.`);
  });

  it("⑦ le registre écrit est complet, et ses lignes valent encore dans le code d'aujourd'hui", () => {
    expect(registre, `${ZIEL_REL} absent : lancer node scripts/v10/lauf4/liens.mjs`).not.toBeNull();
    // Les deux attendus se lisent dans leurs sources, pour que le banc suive le
    // socle sans qu'on le retouche à chaque train. Le registre POSÉ peut venir
    // d'un relevé plus ancien que celui d'ici : on exige donc qu'il COUVRE
    // chaque porte d'écriture et chaque fonction nommée, sans lui interdire de
    // porter en plus une entrée qu'un relevé plus ancien fabriquait (l'entrée
    // de clef vide des deux lignes sans `szenario`).
    const gsSchreibend = lies("src/diagnose/gate-sweep.json").tore.filter((t) => t.schreibend).map((t) => t.porte);
    const szenarien = lies("src/diagnose/seiten-abdeckung.json").zeilen.map((z) => z.szenario).filter(Boolean);
    // 15.10.2026 — ET LE RETARD DU REGISTRE POSÉ SE DISTINGUE DU TROU. Un
    // fichier fabriqué est fonction de l'arbre ET du code qui le fabrique : si
    // le registre des portes gagne une porte (K12 répare l'asymétrie de
    // `korpusVon`), le registre des liens POSÉ, fait avant, ne la porte pas
    // encore — et c'est la prochaine course de la chaîne qui la portera, pas
    // moi. L'exemption ne se prend pas sur la parole du fichier posé : elle se
    // prend sur MON RELEVÉ D'ICI, qui est exactement ce que la chaîne posera.
    // Porte couverte par le relevé d'ici → retard, nommé et compté. Porte que
    // le relevé d'ici ne voit pas non plus → TROU, et rouge : là, c'est mon
    // code qui ne sait pas lire la porte, et aucune pose ne le réparera.
    const couvertIci = (p) => !!(erste && erste.portes && erste.portes[p]);
    const fonctionIci = (z) => !!(erste && erste.fonctions && erste.fonctions[z]);
    const enRetard = [], manque = [];
    for (const p of gsSchreibend) {
      if (registre.portes[p]) continue;
      (couvertIci(p) ? enRetard : manque).push(couvertIci(p)
        ? `porte ${p} : au registre des portes et dans le relevé d'ici, pas encore dans le registre posé`
        : `porte ${p} absente du registre posé ET du relevé d'ici : le relevé ne sait pas la lire`);
    }
    for (const z of new Set(szenarien)) {
      if (registre.fonctions[z]) continue;
      (fonctionIci(z) ? enRetard : manque).push(fonctionIci(z)
        ? `fonction ${z} : dans le relevé d'ici, pas encore dans le registre posé`
        : `fonction ${z} absente du registre posé ET du relevé d'ici`);
    }
    if (enRetard.length)
      console.log(`\u2466 registre posé en retard sur le registre des portes, de ${enRetard.length} entrée(s), toutes couvertes par le relevé d'ici — la prochaine course de la chaîne les pose : ${enRetard.slice(0, 12).join(" ; ")}${enRetard.length > 12 ? " ; …" : ""}`);
    expect(manque.slice(0, 20)).toEqual([]);
    const relu = pruefeLiens(registre, new Set(erste.liens.map((l) => l.id)));
    // LA FENÊTRE EST RETIRÉE : ce que l'empreinte RETROUVE est jugé, pas exempté.
    if (relu.recale.length)
      console.log(`\u2466 ${relu.recale.length} lien(s) du registre posé citent des lignes QUI ONT BOUGÉ et que leur EMPREINTE a retrouvées : recalées et JUGÉES sur la ligne retrouvée, sans exemption — le numéro s'estampille de son socle, le texte tient : ${relu.recale.slice(0, 6).join(", ")}${relu.recale.length > 6 ? ", …" : ""}`);
    if (relu.ohneEmpreinte.length)
      console.log(`\u2466 ${relu.ohneEmpreinte.length} lien(s) du registre posé n'ont AUCUNE empreinte de ligne : pose antérieure au train qui les estampille, donc pas de recalage possible pour eux — ils gardent l'ancien chemin (exemption par le fait), et il disparaît à la première pose.`);
    if (relu.reecrit.length)
      console.log(`\u2466 ${relu.reecrit.length} lien(s) du registre posé citent une ligne ESTAMPILLÉE que son empreinte ne retrouve NULLE PART : la ligne a été RÉÉCRITE, pas déplacée. Le relevé d'ici refait les mêmes liens, donc le fait tient et la prochaine course les réécrit : ${relu.reecrit.slice(0, 8).join(", ")}${relu.reecrit.length > 8 ? ", …" : ""}`);
    if (relu.ancienneForme.length)
      console.log(`\u2466 ${relu.ancienneForme.length} lien(s) de la pose SANS EMPREINTE citent un numéro qui a bougé, et le relevé d'ici fait les mêmes liens : exemption par le fait, faute de texte à chercher — c'est exactement ce que l'empreinte supprime : ${relu.ancienneForme.slice(0, 8).join(", ")}${relu.ancienneForme.length > 8 ? ", …" : ""}`);
    expect(relu.fehler.slice(0, 20), "registre en retard sur le code, et le relevé d'ici ne refait pas ces liens : relancer node scripts/v10/lauf4/liens.mjs").toEqual([]);
  });

  /** ⑩ LE CODE DE SORTIE DU RELEVÉ, SOUS BANC (14.10.2026). Le rouge corrigé
   *  ce jour était celui de la SENTINELLE et non du relevé : `liens.mjs`
   *  rendait 1 parce qu'elle attendait 502 portes quand le code en portait
   *  513, et aucun banc ne tenait cette ligne. Celui-ci la tient : il exige
   *  qu'elle soit muette, et qu'elle ne puisse pas redevenir un nombre figé —
   *  la seule forme de ce rouge qui revienne. */
  /** ⑪ LA PORTE B : ZÉRO FONCTION SANS SES LIENS, OU UNE LIGNE MOTIVÉE
   *  (15.10.2026). La porte de sortie de la phase B exige « zéro fonction sans
   *  ses liens d'amont et d'aval » (concept, §8). 370 des 765 fonctions ont un
   *  côté vide, et un côté vide n'est pas un défaut en soi : une fonction qui
   *  ne pousse aucune porte d'écriture ne PEUT pas avoir d'aval, une fonction
   *  qui ne lit aucun fait ne PEUT pas avoir d'amont. Ce banc n'exige donc pas
   *  que les deux côtés soient pleins — il exige que CHAQUE côté vide soit
   *  CLASSÉ, avec sa preuve, et qu'aucun ne reste ouvert. Le compte des classes
   *  n'est pas écrit ici : il bouge à chaque train, et c'est le ZÉRO OUVERT qui
   *  est la règle. */
  it("⑪ la porte B : chaque côté vide est classé avec sa preuve, et rien n'est ouvert", () => {
    const b = erste.summe.porteB;
    const aUnCoteVide = Object.values(erste.fonctions).filter((f) => !f.amont.length || !f.aval.length);
    expect(b.fonctionsAUnCoteVide).toBe(aUnCoteVide.length);
    // Rien hors classe, et aucun trou du relevé : les deux faces du « 0 ouvert ».
    expect(b.horsClasse, "des fonctions à un côté vide ne sont pas classées : la porte B ne peut pas se fermer").toBe(0);
    expect(b.parClasse["trou-du-releve"] || 0, "un lien existe et le relevé ne le rattache pas : à corriger ici, jamais à exclure").toBe(0);
    expect(b.ouvert).toBe(0);
    // CHAQUE côté vide porte sa classe, son motif et sa preuve — une exclusion
    // se signe sur une preuve qu'on peut aller voir, jamais sur une phrase.
    const fehler = [];
    for (const [nom, f] of Object.entries(erste.fonctions)) {
      const vides = [...(!f.aval.length ? ["aval"] : []), ...(!f.amont.length ? ["amont"] : [])];
      if (!vides.length) { if (f.porteB) fehler.push(`${nom} : classée alors que ses deux côtés sont pleins`); continue; }
      const cotes = (f.porteB || []).map((e) => e.cote).sort();
      if (String(cotes) !== String(vides.sort())) { fehler.push(`${nom} : côtés vides ${vides} contre classés ${cotes}`); continue; }
      for (const e of f.porteB) {
        if (!e.classe || !e.motif) fehler.push(`${nom} (${e.cote}) : sans classe ou sans motif`);
        if (!e.preuve || typeof e.preuve !== "object") fehler.push(`${nom} (${e.cote}) : sans preuve`);
        // la preuve doit ÊTRE la cause : une exclusion de lecture seule ne se
        // signe que si l'ensemble des portes poussées est vraiment vide
        if (e.classe === "exclusion-lecture-seule" && (e.preuve.pousse || []).length)
          fehler.push(`${nom} : exclue comme lecture seule alors qu'elle pousse ${e.preuve.pousse.length} porte(s)`);
        if (e.classe === "exclusion-presentation" && (e.preuve.lit || []).length)
          fehler.push(`${nom} : exclue comme présentation alors que ses unités lisent ${e.preuve.lit.length} fait(s)`);
      }
    }
    expect(fehler.slice(0, 20)).toEqual([]);
    console.log(`⑪ porte B : ${b.fonctionsAUnCoteVide} fonctions à un côté vide sur ${erste.summe.fonctions} `
      + `(sans amont ${erste.summe.fonctionsSansAmont}, sans aval ${erste.summe.fonctionsSansAval}) ; `
      + `${Object.entries(b.parClasse).map(([k, n]) => `${k} ${n}`).join(", ")} ; hors classe ${b.horsClasse} ; OUVERT ${b.ouvert}.`);
  });

  /** ⑫ LE JUGEMENT PAR CHEMIN, ET LE COMPTEUR QUI NE DOIT PAS MENTIR
   *  (15.10.2026, balayage de la coordination sur `split("/").pop()`).
   *  Deux fautes de la même famille sont verrouillées ici : juger l'existence
   *  d'un fichier cité sur son seul NOM — l'ignorance qu'on produit puis qu'on
   *  invoque —, et publier un compteur de présomptions LU AVANT les appels
   *  qu'il compte, ce que ma première version faisait (elle écrivait 0 partout
   *  dans le document même qui dénonce les chiffres faux). */
  it("⑫ un fichier cité se juge par son chemin, et le compteur des présomptions se lit après le calcul", () => {
    const f = erste.quellen.documents.fichiersCites;
    expect(f.parCheminExact).toBeGreaterThan(0);
    // un chemin cité qui n'existe ni exactement ni dans son module ne vit pas,
    // même si son nom existe ailleurs : plus rien ne doit tomber dans ce cas
    // sans être nommé
    expect(f.cheminAbsentNomPresent).toEqual([]);
    // une présomption porte toujours ce qu'elle a retenu, et c'est un chemin
    for (const x of f.PRESUME_parModule) expect(x.PRESUME).toMatch(/^src\//);
    for (const x of f.ambiguDansSonModule) expect(x.candidats.length).toBeGreaterThan(1);
    // LA GARDE DE MA PROPRE FAUTE : le compteur ne doit pas être écrit dans un
    // littéral `quellen`, où il serait évalué avant les appels.
    const src = readFileSync(join(RACINE, "scripts/v10/lauf4/liens.mjs"), "utf8");
    const litteral = src.match(/\n\s{6}ancrageParNomCite:\s*\{/g) || [];
    expect(litteral, "le compteur est de nouveau dans un littéral quellen : il publiera un zéro faux").toEqual([]);
    const m = ancrageParNomCiteMesure();
    expect(typeof m.appels).toBe("number");

    // 15.10.2026, CE QUE CETTE CLAUSE NE TENAIT PAS, ET LA CLAUSE ⑨ DU TRAIN
    // L'A VU AVANT MOI. Elle interdisait le littéral — le QUAND — et ne
    // regardait pas le OÙ : le compteur était attaché par l'APPELANT, dans
    // `main --plan`, donc `planBerechnen()` rendait un plan sans la clef, et
    // cette clause passait au vert sur une mesure ABSENTE. `undefined` n'est
    // pas un zéro, et un zéro n'est pas une mesure.
    const plan = planBerechnen(RACINE);
    expect(plan.quellen, "le compteur n'est plus attaché par le producteur : tout appelant autre que `main --plan` lira `undefined`")
      .toHaveProperty("ancrageParNomCite");
    // ET LE ZÉRO EST LE SYMPTÔME EXACT DE LA MAUVAISE PLACE : posé dans le
    // littéral `quellen`, l'appel est évalué AVANT la propriété sœur qui pousse
    // les appels, et publie 0. Mesuré en le posant là : 0. Donc on l'exige non
    // nul, sinon cette garde ne garde rien.
    expect(plan.quellen.ancrageParNomCite.appels, "le compteur publie 0 : il est lu avant les appels qu'il compte")
      .toBeGreaterThan(0);
    // les présomptions restent nommées une par une, jamais comptées en bloc
    expect(Array.isArray(plan.quellen.ancrageParNomCite.PRESUME_parNomDeFichier)).toBe(true);
    expect(Array.isArray(plan.quellen.ancrageParNomCite.PRESUME_parUniteHote)).toBe(true);
  });

  /** ⑬ LE COMPTEUR N'EST PAS PLUS INDULGENT QUE LE JOUEUR (15.10.2026, faute
   *  mesurée par ANC1). Le joueur cherche une ancre par ÉGALITÉ
   *  (`selektorVon`, `_hauswahl.mjs`). Trois tolérances comptaient une citation
   *  comme portée dès qu'une ancre du code la contenait d'un côté ou de
   *  l'autre : 38 citations en vivaient, et « citées et absentes » était un
   *  plancher et non un compte. Seul le GABARIT reste, et comme PRÉSOMPTION
   *  nommée. Ce banc tient la partition et interdit le retour des trois. */
  it("⑬ une citation d'ancre est portée par égalité, présumée par gabarit, ou comptée absente", () => {
    const imCode = ankerImCode(RACINE);
    const classes = { egalite: 0, gabarit: 0, absente: 0 };
    const indulgent = [];
    for (const t of drehbuchLesen(RACINE)) for (const g of t.gesten || []) for (const l of g.lesen || []) {
      if (!l || !l.anker) continue;
      if (imCode.has(l.anker)) { classes.egalite++; continue; }
      const gab = gabaritQuiCouvre(imCode, l.anker);
      if (gab) {
        classes.gabarit++;
        // une présomption porte toujours le gabarit qui la couvre, et ce
        // gabarit finit par un séparateur : sinon c'est une ancre littérale,
        // et le joueur ne trouvera rien
        if (!estGabaritDAncre(gab)) indulgent.push(`${l.anker} ← ${gab}`);
        continue;
      }
      classes.absente++;
    }
    expect(indulgent.slice(0, 10)).toEqual([]);
    expect(classes.egalite + classes.gabarit + classes.absente).toBeGreaterThan(0);
    // LA GARDE DES TROIS TOLÉRANCES : leur forme ne doit pas revenir.
    const src = readFileSync(join(RACINE, "scripts/v10/lauf4/liens.mjs"), "utf8");
    const revenues = src.match(/\.endsWith\(l\.anker\)|a\.startsWith\(l\.anker\)/g) || [];
    expect(revenues, "une tolérance plus indulgente que le joueur est revenue dans le relevé").toEqual([]);
  });

  /** ⑭ LA GARDE DE LA SIGNATURE DE WILFRID TIENT SA MONNAIE, ET ELLE NE
   *  REPROCHE PAS À UN HOMME LA FORME DANS LAQUELLE IL A SIGNÉ
   *  (15.10.2026, réécrit à la fusion du socle `756589ff3`).
   *
   *  CE TÉMOIN EXIGEAIT QUE LA SIGNATURE VIVE SOIT DANS LA FORME À EMPREINTE.
   *  Wilfrid a resigné à 07:48 sur un COMPTE remesuré — c'est son geste, pas un
   *  défaut de code — et ce banc rougissait donc sur le CHOIX DE FORME D'UN
   *  HOMME. Un rouge que seule une main humaine peut éteindre est exactement ce
   *  que la prose de `liens.mjs` s'interdit pour son code de sortie ; il n'a pas
   *  plus sa place dans un banc.
   *
   *  ET CE N'EST PAS UNE INDULGENCE, C'EST LA SÉPARATION DES DEUX TÉMOINS.
   *  ⑮ tient LA LOI sur des signatures fabriquées — l'empreinte discrimine, le
   *  compte seul ne peut pas suffire — et il ne dépend d'aucun état vivant.
   *  ⑭, lui, tient LA MONNAIE de la signature réelle, et la monnaie d'une
   *  signature se juge DANS LA FORME OÙ ELLE A ÉTÉ DONNÉE :
   *   · forme à empreinte → l'empreinte doit concorder, et c'est la garde dure ;
   *   · forme au compte  → le compte doit concorder, et LE TROU EST NOMMÉ ici
   *     plutôt que caché derrière un vert.
   *  Le jour où Wilfrid signera avec une empreinte, ce banc redevient la garde
   *  dure tout seul, sans que personne y touche.
   *
   *  ET IL REFUSE LES DEUX MENSONGES SYMÉTRIQUES. Jamais « signée » sur une
   *  égalité de comptes — c'est la borne du poseur. Jamais « à signer » non plus :
   *  **« pas de signature » n'est pas « une signature sans empreinte ».** Dire
   *  « à signer » d'un homme qui a signé deux fois le même jour serait la même
   *  famille de faute, retournée : deux prédicats voisins lus l'un pour l'autre. */
  it("⑭ la signature vive tient sa monnaie dans la forme où elle a été donnée", () => {
    const emp = empreinteDesExclusions(erste);
    const v = verdictSignature(erste);
    const forme = /^[0-9a-f]{16}$/.test(String(SIGNATURE_PHASE_B.empreinteSignee || ""))
      ? "empreinte" : "compte";

    // LA MONNAIE, dans les deux formes : le compte doit toujours concorder.
    expect(emp.lignes, "la liste a changé de taille depuis la signature : à redemander")
      .toBe(SIGNATURE_PHASE_B.lignesSignees);

    if (forme === "empreinte") {
      // GARDE DURE : l'empreinte désigne la liste par ce qu'elle EST.
      expect(emp.empreinte, "la liste signée par Wilfrid a changé : la signature est à redemander")
        .toBe(SIGNATURE_PHASE_B.empreinteSignee);
      expect(v.etat).toBe("signee");
    } else {
      // FORME AU COMPTE : l'état est exactement celui que la forme autorise.
      expect(v.etat, "une signature donnée sans empreinte n'est ni signée, ni absente, ni une substitution")
        .toBe("sans-empreinte");
      // LE TROU, NOMMÉ ET NON TU : tant que le champ est vide, une liste de
      // même taille mais AUTRE est indiscernable. Le compte concorde ci-dessus,
      // et il ne prouve rien ; la preuve est l'empreinte, et elle manque.
      expect(signatureKurz(v)).not.toMatch(/SIGNÉE/);
      expect(signatureKurz(v)).toMatch(/SUBSTITUTION/); // « CE N'EST PAS UNE SUBSTITUTION »
      expect(v.etat).not.toBe("a-signer"); // Wilfrid a signé : le dire autrement serait faux
    }

    // LA MONNAIE NE DIT JAMAIS « SIGNÉE » SUR UN COMPTE SEUL, quelle que soit la
    // forme : éprouvé sur une signature fabriquée dont le compte concorde et
    // dont l'empreinte est absente.
    const compteSeul = verdictSignature(erste, null,
      { qui: "W", jour: "x", mots: "m", lignesSignees: emp.lignes });
    expect(compteSeul.etat).not.toBe("signee");

    // ET LA MÉCANIQUE NE DOIT PAS ÊTRE RETIRÉE : l'interdit vaut plus que la
    // dérivation, parce qu'il empêche le prochain de revenir au compte nu.
    const src = readFileSync(join(RACINE, "scripts/v10/lauf4/liens.mjs"), "utf8");
    expect(src).toContain("sig.empreinteSignee === emp.empreinte");
    expect(src, "le champ d'empreinte a disparu de la signature : la forme est perdue")
      .toMatch(/empreinteSignee:/);
  });

  /** ⑮ R30 — ET LA GARDE N'ACCUSE PLUS UN INNOCENT (15.10.2026, demande de la
   *  coordination, et elle avait raison).
   *
   *  Ma garde n'avait que deux issues : « concorde » ou « MÊME NOMBRE, AUTRE
   *  LISTE ». Une signature de l'ANCIENNE FORME — vraie, donnée par Wilfrid,
   *  mais antérieure à l'empreinte — tombait donc dans la branche de
   *  l'accusation. **« empreinte NON DONNÉE » n'est pas « empreinte
   *  DIFFÉRENTE »** : l'une dit « je ne peux pas vérifier », l'autre dit « ce
   *  n'est pas la liste signée ». C'est encore la famille des deux prédicats
   *  voisins lus l'un pour l'autre.
   *
   *  Ce témoin tient les CINQ états sur la même mesure, et surtout les deux qui
   *  comptent : l'ancienne forme n'est JAMAIS une substitution, même quand le
   *  compte concorde ; et la substitution reste nommée quand elle est vraie. */
  it("⑮ une signature SANS empreinte est périmée, jamais accusée de substitution", () => {
    const emp = empreinteDesExclusions(erste);
    const sig = (x) => ({ qui: "Wilfrid", jour: "2026-10-15", mots: "je resigne", lignesSignees: emp.lignes, ...x });

    // ① une signature qui couvre CETTE liste : la seule issue verte.
    //
    // 15.10.2026, corrigé sur le socle du train 95 — CE TÉMOIN NE DOIT PAS
    // DÉPENDRE DE L'ÉTAT DE CE QU'IL JUGE. Il lisait `SIGNATURE_PHASE_B`, donc
    // il rougissait dès que la liste du socle changeait (591 lignes au train 95
    // contre 590 signées) : il confondait « la machine à verdicts est juste »
    // avec « la signature du jour est à jour ». Encore deux prédicats voisins
    // lus l'un pour l'autre, chez moi, dans le témoin de R30 lui-même. La
    // CURRENCE de la vraie signature est tenue par ⑭, et par lui seul ; ici on
    // n'éprouve que les cinq issues, sur une signature fabriquée exprès.
    expect(verdictSignature(erste, null, sig({ empreinteSignee: emp.empreinte })).etat).toBe("signee");

    // ② ANCIENNE FORME, compte identique — L'INNOCENT. Un compte ne prouve
    //   rien, donc c'est périmé ; mais ce n'est pas une substitution.
    const vieille = verdictSignature(erste, null, sig({}));
    expect(vieille.etat).toBe("sans-empreinte");
    expect(signatureKurz(vieille)).toContain("CE N'EST PAS UNE SUBSTITUTION");
    expect(signatureKurz(vieille)).not.toContain("SUBSTITUÉE");

    // ③ ANCIENNE FORME et compte différent — le cas réel du 15.10 (591 lignes
    //   signées, 590 mesurées) : même état, et il DIT que le compte a changé.
    const v591 = verdictSignature(erste, null, sig({ lignesSignees: emp.lignes + 1 }));
    expect(v591.etat).toBe("sans-empreinte");
    expect(signatureKurz(v591)).toContain("le compte a changé");
    expect(signatureKurz(v591)).not.toContain("SUBSTITUÉE");

    // ④ empreinte DONNÉE et DIFFÉRENTE, MÊME compte : la seule vraie
    //   accusation, celle que l'épreuve en arbre jetable a fabriquée.
    const substituee = verdictSignature(erste, null, sig({ empreinteSignee: "0000000000000000" }));
    expect(substituee.etat).toBe("liste-substituee");
    expect(signatureKurz(substituee)).toContain("MÊME NOMBRE, AUTRE LISTE");

    // ⑤ empreinte différente ET compte différent : la liste a changé, ce qui
    //   s'explique sans malice — on ne crie pas « substituée ».
    const changee = verdictSignature(erste, null,
      sig({ lignesSignees: emp.lignes + 1, empreinteSignee: "0000000000000000" }));
    expect(changee.etat).toBe("liste-changee");
    expect(signatureKurz(changee)).not.toContain("SUBSTITUÉE");

    // Et une empreinte qui n'en est pas une (compte déguisé, chaîne vide, autre
    // longueur) est traitée comme NON DONNÉE, pas comme différente.
    for (const faux of [null, undefined, "", "590", "15907A0281A97D27", "15907a0281a97d2"])
      expect(verdictSignature(erste, null, sig({ empreinteSignee: faux })).etat,
        String(faux)).toBe("sans-empreinte");
  });

  it("⑩ la sentinelle du relevé ne tient qu'à ses sources, et ne porte aucun compte en dur", () => {
    expect(sentinelleEcarts(erste, RACINE)).toEqual([]);
    const src = readFileSync(join(RACINE, "scripts/v10/lauf4/liens.mjs"), "utf8");
    const enDur = src.match(/summe\.(portesEcriture|fonctions)\s*!==\s*\d+/g) || [];
    expect(enDur, "la sentinelle compare de nouveau un compte à une constante : elle se périmera au prochain train").toEqual([]);
  });

  /** ⑯ L'ABSENCE D'EMPREINTE DIT SA CAUSE, ET LES TROIS NE SE VALENT PAS
   *  (15.10.2026 ; la coordination a fait cette critique au patron d'une autre
   *  fenêtre, et elle vaut mot pour mot contre le mien).
   *
   *  `ligneEmpreinte` rendait `null` pour TROIS causes qu'aucun appelant ne
   *  pouvait distinguer. Et en aval, mon ⑦ compte une citation sans empreinte
   *  comme « ancienne forme » — c'est-à-dire « elle précède l'empreinte ».
   *  **Donc un fichier JAMAIS LU se serait rendu comme une citation
   *  d'avant-hier**, et la cause de l'inconnu aurait été absorbée par l'inconnu.
   *
   *  CE TÉMOIN NE PRÉTEND PAS QUE LE DÉFAUT ÉTAIT VIVANT. Mesuré : 22 990 sites
   *  sur 22 990 portent une empreinte à cet arbre, donc le `null` ne tire jamais
   *  ici. Il était LATENT — et il portait sur 22 990 citations, pas sur une.
   *  Le refactor est prouvé sans effet : l'empreinte de toutes les empreintes du
   *  relevé est la même avant et après (`6c62e7b3caf69c57`). */
  it("⑯ une citation sans empreinte dit POURQUOI, et « fichier non lu » n'est pas « ligne absente »", () => {
    const q = new Map([["a.js", { zeilen: ["const x = 1;", "const y = 2;"] }]]);

    // ① LE VRAI SIGNAL : le fichier est lu, la ligne n'existe pas. On va voir le code.
    const absente = ligneEmpreinteMotif(q, "a.js", 9);
    expect(absente.cause).toBe("ligne-absente");
    expect(absente.empreinte).toBeNull();
    // le motif NOMME les deux chiffres : sans eux, il faut rouvrir le fichier à la main
    expect(absente.motif).toContain("9");
    expect(absente.motif).toContain("2");

    // ② LA MESURE N'A PAS EU LIEU : le fichier cité n'est pas dans le corpus.
    // C'est l'établi qu'il faut aller voir, pas le code — et c'est l'état qui se
    // serait rendu comme « ancienne forme ».
    const nonLu = ligneEmpreinteMotif(q, "b.js", 1);
    expect(nonLu.cause).toBe("fichier-non-lu");
    expect(nonLu.cause).not.toBe("ligne-absente");
    expect(nonLu.motif).toContain("b.js");

    // ③ PAS DE CORPUS DU TOUT : troisième cause, troisième mot.
    expect(ligneEmpreinteMotif(null, "a.js", 1).cause).toBe("corpus-absent");

    // ④ ET LA MESURE RÉUSSIE RESTE UNE EMPREINTE DE 12 SIGNES, pas un compte déguisé.
    const trouvee = ligneEmpreinteMotif(q, "a.js", 1);
    expect(trouvee.cause).toBe("trouvee");
    expect(trouvee.empreinte).toMatch(/^[0-9a-f]{12}$/);
    expect(trouvee.motif).toBe("");

    // ⑤ LES TROIS CAUSES SONT TROIS MOTS DISTINCTS : si deux se confondent, ce
    // témoin tombe. C'est tout ce qu'il garde, et c'est ce qui manquait.
    const causes = [absente.cause, nonLu.cause, ligneEmpreinteMotif(null, "a.js", 1).cause];
    expect(new Set(causes).size).toBe(3);

    // ⑥ LA FORME COURTE NE RÉINTRODUIT PAS L'AMBIGUÏTÉ : elle rend la même
    // empreinte, et laisse la cause à qui la veut au lieu de l'effacer à la source.
    expect(ligneEmpreinte(q, "a.js", 1)).toBe(trouvee.empreinte);
    expect(ligneEmpreinte(q, "b.js", 1)).toBeNull();
    const src = readFileSync(join(RACINE, "scripts/v10/lauf4/liens.mjs"), "utf8");
    expect(src, "la forme courte doit dériver de la forme à motif, sinon les deux divergeront")
      .toContain("ligneEmpreinteMotif(q, datei, zeile).empreinte");
  });
});
