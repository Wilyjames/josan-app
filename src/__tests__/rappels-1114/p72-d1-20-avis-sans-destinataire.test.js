// ============================================================
//  LAUF 4 · D1 · LES AVIS SANS DESTINATAIRE : QUI LES ÉMET ?
//
//  LE FAIT, apporté par M4 le 15.10.2026 et confirmé par COORD : pendant un
//  seul geste du 26.11, la console crache 336 lignes
//  « [notif] ohne Empfänger: undefined ». Mon propre comptage sur la suite
//  lauf4 en trouve BIEN PLUS (9 022 dans un journal partiel), dont 3 609 pour
//  la seule journée du 26.11 rejouée depuis le J0.
//
//  LA GARDE QUI CRIE est `pruefeEmpfaenger`, notifications/repository.js:1344 :
//    if (!an) { console.warn("[notif] ohne Empfänger:", n && n.typ); return; }
//  et `undefined` à la place du `typ` dit que l'objet n'a NI destinataire NI
//  type — donc que ce n'est pas un avis du tout. L'audit du 24.07 a eu raison
//  de crier : « tout paraît fonctionner » est le pire cas. Mais un cri répété
//  des milliers de fois n'est plus un signal : il apprend à ne plus lire les
//  vrais (la maison l'a déjà écrit, deux lignes plus bas, pour `konto:`).
//
//  CE QUE CE BANC NE FAIT PAS : deviner l'émetteur. La leçon du 15.10 est que
//  la famille d'une porte ne se déduit pas d'un nom — elle se mesure. Il
//  attrape donc la PILE D'APPEL au moment du cri et nomme le site d'appel
//  réel, fichier et ligne. Et il ne lit RIEN d'autre que ce que la maison
//  joue elle-même : le joueur du banc, sur le Drehbuch réel.
//
//  ÉTAT : ROUGE tant qu'un seul avis part sans destinataire.
// ============================================================
import { berlinZurueck } from "../lauf4/_berlin.js";   // rouge-t2 (13.12) : en premier — le joueur exige Europe/Berlin (spieler.mjs:92 zeitzonePruefen, les gestes portent l'heure de Berlin) ; sous TZ=UTC le jour du 26.11 tombait sur ce refus avant toute mesure (même geste que M9 01.12)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { tmpdir } from "node:os";
import { tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandNehmen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const TMP = mkdtempSync(join(tmpdir(), "d1-ohne-empfaenger-"));
const AUS = join(TMP, "drehbuch");
/** Les piles entières. Le dossier temporaire part dans `afterAll`, donc un
 *  chemin donné par l'environnement SURVIT — sans ça le rapport s'efface
 *  avant d'avoir pu être lu, ce qui est arrivé au premier tour. */
const RAPPORT = process.env.D1_PILES || join(TMP, "piles.txt");

/** Le premier cadre de la pile qui soit du code de l'app ET ne soit PAS un
 *  RELAIS.
 *
 *  CE QUE LA PREMIÈRE VERSION A RENDU, ET POURQUOI C'ÉTAIT FAUX. Elle nommait
 *  un site unique pour les 3 612 avis du 26.11 : `src/lib/torwache.js:114`.
 *  Cette ligne est `return wert.apply(repo, a);` — **l'enveloppe générique qui
 *  emballe TOUTE porte gardée.** Ce n'est pas un émetteur, c'est de la
 *  plomberie, et ma propre table des avis sans identité l'écrit depuis le
 *  14.10 : « le RELAIS n'est pas un site d'émission : c'est la plomberie du
 *  module, son vrai site est l'appelant. » J'ai donc mesuré juste et conclu
 *  faux — le nom rendu était celui du tuyau, pas celui de la main.
 *
 *  Les deux enveloppes génériques de la maison, trouvées en les cherchant au
 *  lieu de les supposer (`grep "apply(repo"`) : `lib/torwache.js:114` et
 *  `lib/storage.js:1566/1569`. Elles rejoignent la liste. */
const RELAIS = ["notifications/repository.js", "lib/dienste.js", "lib/torwache.js",
  "lib/storage.js", "node:internal", "node_modules"];
function siteReel(pile) {
  for (const l of String(pile).split("\n").slice(1)) {
    const m = /\(?((?:\/|file:)[^):]+\.(?:js|jsx|mjs)):(\d+):\d+\)?/.exec(l);
    if (!m) continue;
    const f = m[1].replace(/^file:\/\//, "").replace(/^.*\/josan-app\//, "");
    if (RELAIS.some((r) => f.includes(r))) continue;
    // LE JOUEUR DU BANC EST UN SITE LÉGITIME À NOMMER : c'est l'appelant réel.
    //  Ma première version l'écartait avec `scripts/v10/`, et la clause ④ a
    //  donc interrogé une table qui ne pouvait PAS contenir les deux noms
    //  qu'elle exigeait — elle a rougi en disant « aucun site connu vu », ce
    //  qui est exactement ce que sa garde anti-clause-creuse devait attraper.
    //  Seul le fichier d'essai lui-même reste écarté.
    if (f.includes("/__tests__/")) continue;
    return `${f}:${m[2]}`;
  }
  return "(aucun cadre d'app dans la pile)";
}

/** Les trois premiers cadres d'app de la pile, du plus proche au plus loin. */
function chaineReelle(pile) {
  const aus = [];
  for (const l of String(pile).split("\n").slice(1)) {
    const m = /\(?((?:\/|file:)[^):]+\.(?:js|jsx|mjs)):(\d+):\d+\)?/.exec(l);
    if (!m) continue;
    const f = m[1].replace(/^file:\/\//, "").replace(/^.*\/josan-app\//, "");
    if (RELAIS.some((r) => f.includes(r))) continue;
    if (f.includes("/__tests__/")) continue;
    aus.push(`${f}:${m[2]}`);
    if (aus.length === 3) break;
  }
  return aus.length ? aus : ["(aucun cadre d'app)"];
}

describe("D1 · aucun avis ne part sans destinataire (le 26.11 réel)", () => {
  let cris = [];
  const appels = { sende: 0, sendeAlle: 0 };
  const refus = [];
  // 23.12 : le joueur n'a pas de navigateur ; un envoi qui a besoin du client Supabase (src/supabase.js, première ligne `window.storage`) y tombe avant
  // la porte. Ce n'est pas un refus d'avis : cette erreur-là seule, reconnue à son type, son message et son fichier, n'est pas comptée comme refus.
  const ohneBrowser = (e) => e instanceof ReferenceError && e.message === "window is not defined" && /\/src\/supabase\.js:/.test(String(e.stack));
  let parSite = null;
  let parChaine = null;
  let espion = null;

  beforeAll(async () => {
    // Dix cadres (le defaut de Node) ne suffisent pas : entre la garde qui crie
    // et l'emetteur reel il y a les relais generiques et des cadres async. Une
    // pile tronquee ferait dire « aucun cadre d'app » a une pile qui en avait.
    Error.stackTraceLimit = 60;
    const vrai = console.warn;
    espion = vi.spyOn(console, "warn").mockImplementation((...a) => {
      if (String(a[0] || "").includes("[notif] ohne Empfänger")) {
        cris.push({ typ: a[1], pile: new Error("pile").stack });
        return;                       // on ne réécrit pas les milliers de lignes
      }
      return vrai.apply(console, a);
    });
    // LE TÉMOIN DE L'INSTRUMENT, posé le 15.10 après le correctif du non-avis.
    //  Quand la mesure devient « ZÉRO », il faut prouver que la porte a bien
    //  été appelée — sinon un zéro né d'un chemin jamais pris passerait pour
    //  un zéro mérité. On compte donc les APPELS et les REFUS.
    const vraiSende = notificationsRepository.sende.bind(notificationsRepository);
    const vraiSendeAlle = notificationsRepository.sendeAlle.bind(notificationsRepository);
    notificationsRepository.sende = async (n) => {
      appels.sende += 1;
      try { return await vraiSende(n); } catch (e) { if (!ohneBrowser(e)) refus.push(String(e && e.message)); throw e; }
    };
    notificationsRepository.sendeAlle = async (l) => {
      appels.sendeAlle += 1;
      try { return await vraiSendeAlle(l); } catch (e) { if (!ohneBrowser(e)) refus.push(String(e && e.message)); throw e; }
    };
    // 23.12.2026 : depuis bc3e603810f, une cloche émise AVANT que app_config soit lue attend dans la file de l'appareil (il lui faut un
    //  compte et un navigateur). Le jour joué est celui d'une équipe dont les réglages sont lus : on pose la carte, vide (magasin « kv »).
    _readFromFuerBank({});
    await tagSpielen({ tag: "2026-11-26", dirs: [DREHBUCH_DIR], aus: AUS });
    notificationsRepository.sende = vraiSende;
    notificationsRepository.sendeAlle = vraiSendeAlle;
    espion.mockRestore();
    parSite = new Map();
    for (const c of cris) {
      const s = siteReel(c.pile);
      parSite.set(s, (parSite.get(s) || 0) + 1);
    }
    // La CHAÎNE des trois premiers cadres d'app, pas seulement le premier :
    //  un seul nom ne permet pas de voir qu'on regarde encore un relais, et
    //  c'est l'erreur que la première version de ce banc a commise.
    parChaine = new Map();
    for (const c of cris) {
      const k = chaineReelle(c.pile).join("  <-  ");
      parChaine.set(k, (parChaine.get(k) || 0) + 1);
    }
    // Les piles entières ne tiennent pas dans un message d'échec : elles vont
    // dans un fichier, et le message nomme les sites avec leur compte. Un
    // `console.log` d'un essai VERT est MUET sous le rapporteur (mesuré par K1
    // le 15.10) : l'échec ci-dessous est donc le seul endroit qui se lise.
    writeFileSync(RAPPORT, cris.map((c) => `--- typ=${c.typ}\n${c.pile}`).join("\n\n"));
  }, 600000);

  afterAll(() => {
    try { espion && espion.mockRestore(); } catch { /* déjà rendu */ }
    try { rmSync(TMP, { recursive: true, force: true }); } catch { /* part avec la machine */ }
    berlinZurueck();   // rouge-t2 (13.12) : le fuseau d'avant le banc
  });

  it("⓪ la FORME de ce que le semeur repose, parce qu'un nom d'appelant ne dit pas pourquoi", async () => {
    // Le cri dit « ohne Empfänger » et `typ` undefined. Les deux backends
    // rendent pourtant des entrées qui portent `an` et `typ` — donc la lecture
    // du code ne suffit pas, et je mesure la forme au lieu de la déduire.
    const z = await zustandNehmen();
    const liste = Array.isArray(z.meldungen) ? z.meldungen : [];
    const formes = new Map();
    for (const n of liste) {
      const k = n && typeof n === "object" ? Object.keys(n).sort().join(",") : String(typeof n);
      formes.set(k, (formes.get(k) || 0) + 1);
    }
    const sansAn = liste.filter((n) => !(n && n.an)).length;
    // La mesure est écrite dans le rapport, jamais dans un console.log d'un
    // essai vert : sous le rapporteur, un log d'un essai qui passe est MUET
    // (mesuré par K1 le 15.10).
    appendFileSync(RAPPORT, `\n=== FORME de z.meldungen : ${liste.length} entrées, `
      + `${sansAn} sans « an »\n`
      + [...formes].map(([k, c]) => `  ${c}x  ${k}`).join("\n") + "\n"
      // Les entrées fautives EN ENTIER : leur `id` est une empreinte, et un id
      //  se grep. Sans lui je resterais à deviner l'émetteur au lieu de le lire.
      + "=== LES ENTREES SANS « an », EN ENTIER :\n"
      + liste.filter((x) => !(x && x.an)).map((x) => "  " + JSON.stringify(x).slice(0, 600)).join("\n")
      + "\n");
    expect(Array.isArray(liste)).toBe(true);
  }, 300000);

  it("① le jour a bien été joué : sans ça, « 0 cri » ne voudrait rien dire", () => {
    // La règle de M4 : la file dit faux sur ce qu'elle conclut chaque fois que
    // la porte n'a pas été réellement interrogée. Un zéro né d'un jour non joué
    // n'est pas un zéro.
    expect(parSite).not.toBeNull();
  });

  it("② AUCUN CRI NE VIENT DU CODE DE L'APP — la seule chose que ce lot puisse tenir", () => {
    // CE QUE LA PREMIÈRE VERSION EXIGEAIT, ET POURQUOI C'ÉTAIT FAUX. Elle
    //  demandait ZÉRO cri. Mesure faite, les 3 612 cris du 26.11 viennent de
    //  DEUX sites, tous deux dans le joueur du banc, AUCUN dans `src/` :
    //    3602  scripts/v10/lauf4/banc/sandkasten.mjs:78   (via sendeAlle)
    //      10  scripts/v10/lauf4/banc/tore.mjs:209        (via sende)
    //  Exiger zéro, c'était donc exiger une correction dans le fichier d'un
    //  autre lot — ce que ce banc ne peut ni faire ni prouver. Il tient
    //  désormais la seule chose qui soit à D1 : que l'APP n'en émette aucun.
    const appCode = [...parChaine].filter(([k]) => k.startsWith("src/"));
    const n = appCode.reduce((a, [, c]) => a + c, 0);
    expect(n, `cris dont l'appelant est du code de l'app : ${n}\n`
      + appCode.map(([k, c]) => `${String(c).padStart(5)}  ${k}`).join("\n")
      + `\n(piles entières : ${RAPPORT})`).toBe(0);
  });

  it("③ IL N'Y A PLUS AUCUN CRI — et la porte a bien été appelée (sinon zéro ne voudrait rien dire)", () => {
    const sites = [...parSite].sort((a, b) => b[1] - a[1]);
    appendFileSync(RAPPORT, "\n=== SITES DES CRIS (aucun n'est du code de l'app) :\n"
      + sites.map(([s, c]) => `  ${String(c).padStart(5)}  ${s}`).join("\n") + "\n");
    // La CAUSE, mesurée le 15.10.2026 et écrite ici pour que personne ne la
    //  redécouvre : `aufrufer.mjs` n'a AUCUN adaptateur pour
    //  `notificationsRepository`, donc `argumenteBauen` passe l'enveloppe du
    //  geste — fusionnée avec le contexte d'acteur (`akteur`, `drole`, `rolle`,
    //  `schreibRechte`) — comme PREMIER ARGUMENT d'une porte POSITIONNELLE
    //  (`sende(n)`). L'avis véritable reste imbriqué sous `n`. C'est la règle
    //  de M4 : une porte positionnelle appelée en mode objet reçoit toute
    //  l'enveloppe dans son premier paramètre. Trois objets non-avis entraient
    //  ainsi dans la boîte, et `sandkasten.mjs:78` les reposait à CHAQUE geste —
    //  d'où des milliers de cris pour trois appels mal formés.
    //
    // ━━━ 15.10.2026 · CE QUE CETTE CLAUSE MESURAIT EST CORRIGÉ ━━━
    //  Commission COORD, arbitrage du boss : UN OBJET QUI N'EST PAS UN AVIS SE
    //  REFUSE AU LIEU DE S'ÉCRIRE (`notifications/repository.js`, garde
    //  `nichtAvisMotif` ; banc `d1-24`). L'enveloppe n'entre donc plus dans la
    //  boîte, rien n'est reposé, et LE COMPTE TOMBE À ZÉRO.
    //
    //  UN BANC QUI MESURAIT UN DÉFAUT CORRIGÉ NE SE SUPPRIME PAS ET NE SE
    //  DÉSARME PAS : IL DEVIENT LA GARDE QUI EMPÊCHE SON RETOUR. ET SA CLAUSE
    //  ANTI-CREUX DOIT ALORS VISER CE QUI EXISTE ENCORE — SINON C'EST ELLE QUI
    //  MENT. C'est son ancienne garde (`sites.length > 0`) qui m'a prévenu que
    //  le défaut avait disparu : elle a rougi « expected 0 to be greater
    //  than 0 », et elle avait raison des deux fois.
    appendFileSync(RAPPORT, `\n=== APPELS PENDANT LE JOUR : sende=${appels.sende}`
      + ` sendeAlle=${appels.sendeAlle} · refus=${refus.length}\n`
      + [...new Set(refus)].map((m) => "  " + m).join("\n") + "\n");
    // ANTI-CREUX : la porte a RÉELLEMENT été appelée pendant le jour joué.
    expect(appels.sende + appels.sendeAlle,
      "aucun appel à la porte : un zéro né d'un chemin jamais pris n'est pas un zéro")
      .toBeGreaterThan(0);
    expect(sites.map(([s, c]) => `${c}x ${s}`),
      `il reste des cris « ohne Empfänger » (piles entières : ${RAPPORT})`).toEqual([]);
  });

  it("④ aucun cri ne subsiste — ET la porte refuse bien un non-avis, présenté ici", async () => {
    // CE QUE CETTE CLAUSE A D'ABORD EXIGÉ, ET POURQUOI JE L'AI RETIRÉ.
    //  J'avais posé un plafond : `cris.length <= 4000`, choisi sur UNE mesure
    //  (3 612, ce fichier joué seul). Joué dans la suite, il rend 4 052 : le
    //  TOTAL dépend du nombre de gestes que la course sème, donc ce n'est pas
    //  une propriété du défaut — c'est un chiffre que j'ai choisi sans en
    //  mesurer la borne. La même faute que ma fenêtre de 30 avant de la
    //  mesurer, et que mon « une dizaine de lignes ».
    //
    //  ET JE NE LE RELÈVE PAS. La maison l'écrit : jamais un plafond relevé,
    //  une garde se respecte. Mais un plafond que je n'avais pas le droit de
    //  poser ne se relève pas non plus : IL SE RETIRE, et il laisse la place à
    //  ce que la mesure soutient vraiment.
    //
    //  L'INVARIANT, lui, ne dérive pas : tous les cris viennent des DEUX sites
    //  du joueur, et d'aucun autre. Si un troisième émetteur apparaît — dans
    //  le banc ou dans l'app — cette clause rougit, quel que soit le total.
    //  C'est plus fort qu'un plafond et ça ne se périme pas.
    //  ET LA CLAUSE NE DOIT PAS POUVOIR PASSER À VIDE : si aucun cri n'était
    //  capté, `inconnus` serait vide et elle rendrait vert sans rien avoir vu.
    //  C'est la clause creuse que M4 et moi passons la journée à attraper. On
    //  exige donc aussi qu'au moins un site CONNU soit présent.
    //
    // ━━━ 15.10.2026 · ET L'INVARIANT A CHANGÉ D'OBJET, PAS DE NATURE ━━━
    //  « Tous les cris viennent des deux sites du joueur » supposait qu'il y
    //  ait des cris. Depuis que la porte REFUSE le non-avis, il n'y en a plus
    //  aucun, et l'invariant devient plus fort : LE REFUS MORD PENDANT LE JOUR
    //  JOUÉ, ET AUCUN CRI NE SUBSISTE. Les deux moitiés sont indispensables :
    //  sans la première, un zéro pourrait venir d'un chemin jamais pris ;
    //  sans la seconde, le refus pourrait mordre et laisser quand même passer
    //  des non-avis par un autre chemin.
    // ━━━ 14.11.2026 · LA GARDE EST REPOINTÉE, PAS RELÂCHÉE ━━━
    //  CE QUE J'AVAIS ÉCRIT, ET POURQUOI C'ÉTAIT FAUX. J'exigeais ici que le
    //  refus MORDE pendant le jour joué (`refus.length > 0`). Mesuré le 14.11
    //  sur QUATRE têtes (gel 39 48b0970094, 40 84b3aef6dc, 41 2b204b130e,
    //  42 4e6bcdca6c) plus la prod 86cba9abef : rouge partout, le même message
    //  partout, et ce banc n'a JAMAIS été vert depuis sa naissance au 41.
    //  La cause n'est pas dans l'app : le défaut est corrigé DEUX fois, et la
    //  première est en AMONT de la porte. `scripts/v10/lauf4/banc/aufrufer.mjs`
    //  (l. 3516-3517) porte désormais un adaptateur pour
    //  `notificationsRepository.sende` et `.sendeAlle` — `avisTor` DÉBALLE
    //  l'enveloppe avant l'appel. Plus rien de mal formé n'arrive donc jusqu'à
    //  `nichtAvisMotif` (repository.js:2122), et la garde aval n'a plus rien à
    //  refuser. À raison. Ma clause surveillait un geste qui n'arrive plus :
    //  c'était ELLE qui mentait, comme son ancêtre `sites.length > 0` me
    //  l'avait déjà appris.
    //
    //  CE QU'ELLE EXIGE MAINTENANT. On ne DEMANDE plus au jour joué de produire
    //  un objet mal formé : on en PRÉSENTE un soi-même à la porte, et on exige
    //  qu'elle le refuse AVEC SON MOTIF. La garde contre le retour du défaut
    //  garde toute sa force — davantage, même : elle ne dépend plus de ce que
    //  le scénario sème — et elle ne peut plus passer à vide.
    const nonAvis = [
      ["un non-objet (null)", null],
      ["une chaîne", "nicht eine Meldung"],
      ["un tableau", []],
      ["un objet sans destinataire", { typ: "info", text: "Probe" }],
      ["L'ENVELOPPE D'APPEL elle-même — le défaut d'origine, mot pour mot",
        { n: { an: "dispo:teamleiter", typ: "info", text: "Probe" }, akteur: "probe", drole: "master" }],
    ];
    for (const [quoi, objet] of nonAvis)
      await expect(notificationsRepository.sende(objet), quoi)
        .rejects.toThrow(/ohne Empfänger|keine Meldung/);
    // Un LOT qui en contient un seul se refuse en entier : une cloche tue vaut
    // pire qu'un refus (QCM 30.10.2026), et repository.js:2177 le tient.
    await expect(notificationsRepository.sendeAlle([{ n: { an: "dispo:teamleiter" } }]))
      .rejects.toThrow(/ohne Empfänger|keine Meldung/);

    //  ET LA PORTE NE REFUSE PAS EN AVEUGLE — sans cette moitié, une porte qui
    //  refuserait TOUT avec un motif unique passerait cette clause. On exige
    //  donc qu'elle INSPECTE : les trois formes donnent trois motifs distincts.
    const motifDe = async (objet) => {
      try { await notificationsRepository.sende(objet); return null; }
      catch (e) { return String(e && e.message); }
    };
    const mNonObjet = await motifDe(null);
    const mSansAn = await motifDe({ typ: "info", text: "Probe" });
    const mUmschlag = await motifDe({ n: { an: "dispo:teamleiter" }, akteur: "probe" });
    expect(mNonObjet, "un non-objet est nommé comme tel").toMatch(/keine Meldung/);
    expect(mSansAn, "un objet sans destinataire n'est pas confondu avec un non-objet")
      .not.toMatch(/keine Meldung/);
    expect(mUmschlag, "l'enveloppe est NOMMÉE comme enveloppe, pas juste refusée")
      .toMatch(/Umschlag|verschachteltes/);
    expect(mSansAn, "et un objet sans `n` imbriqué ne reçoit PAS la phrase de l'enveloppe")
      .not.toMatch(/Umschlag|verschachteltes/);
    // Et chaque refus nomme ce qui cloche : un refus sans motif ne vaut rien.
    for (const m of refus) expect(m).toMatch(/ohne Empfänger|keine Meldung/);
    expect(cris.length, "des cris subsistent alors que la porte refuse").toBe(0);
    expect([...parSite].map(([s, c]) => `${c}x ${s}`)).toEqual([]);
  });
});
