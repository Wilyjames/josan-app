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
import { join } from "node:path";
import { DREHBUCH_DIR, RACINE, FENSTER, WINTERTAGE, KONTROLLEN, pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { erzeugeKontrollen, tagesDatei, QUELLE, TAGE, wacheMotif, bereichVon, drole, FAKTEN, DESTRUKTIV_ECRAN_FINAL_TAG, DESTRUKTIV_ECRAN_FINAL_REIHE, KOLLISION_QUELLE, KOLLISION_GABARIT, SWEEP_ECRITURE_PERIMEE } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { darfSchreiben, ALLE_PROFILE } from "../../lib/roles.js";

const SWEEP = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
// SWEEP_ECRITURE_PERIMEE (kontrollen.mjs, motif daté au ③ ci-dessous) : les
// portes que le Gate Sweep mesure encore schreibend par un trou de son
// propre découpeur, alors que la source les a déjà rendues lecture pure.
// Ce banc juge la sortie DU GÉNÉRATEUR : sa notion de « porte écrivante »
// doit rester celle que le générateur applique réellement, sinon ① un
// contrôle que le générateur a sciemment arrêté d'engendrer se lit ici
// comme « oublié », ② le plancher SCHREIB.length ment sur ce qui est
// vraiment compté.
const SCHREIB = SWEEP.tore.filter((t) => t.schreibend && !SWEEP_ECRITURE_PERIMEE.has(t.porte));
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
    const schreibPortes = new Set(SCHREIB.map((t) => t.porte));
    for (const p of schreibPortes) expect(p in FAKTEN, p).toBe(true);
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

  it("③ chacun des contrôles est couvert exactement une fois, aucun n'est inventé", () => {
    // plancher, jamais une égalité : le nombre de portes écrivantes ne recule
    // pas, il grandit quand l'app grandit (mesure du 12.10 soir : 513) — SAUF
    // sous la main de celle que l'essai gêne, et avec un motif daté : un
    // plancher ne baisse pas parce qu'il dérange, il baisse quand la mesure
    // d'avant était fausse.
    //
    // 15.10.2026 (mesure A2 à la source, confirmée ici indépendamment) — 513
    // COMPTAIT UNE PORTE DE LECTURE. `chatRepository` déclare depuis le
    // 23.09.2026 (bloc BE, tour 3, chat/repository.js) :
    //   nurLesen: ["nachrichten", "bilanz", "meineAbteilungsFaeden",
    //              "abteilungPosteingang"]
    // juste après l'accolade de seriellesRepository, mais un bloc de SEPT
    // lignes de commentaire sépare cette accolade du mot `nurLesen` — et le
    // découpeur statique qui lit cette déclaration pour construire
    // gate-sweep.json (repositoriesVon, scripts/v10/gardes/
    // g8-bildschirm-je-tuer.mjs, pas ce fichier) ne traverse pas un
    // commentaire : son regex matche `\{\s*nurLesen\s*:` avec seulement des
    // blancs entre l'accolade et le mot, jamais des `//`. Résultat vérifié
    // (node, 15.10) : `nurLesen` est un Set VIDE pour `chatRepository`.
    // `nachrichten`, `bilanz` et `meineAbteilungsFaeden` restent quand même
    // comptés LECTURE par un second mécanisme (un nom qui matche un motif de
    // lecture, LESE_NAMEN) — seul `abteilungPosteingang`, dont le nom ne
    // matche aucun de ces motifs, retombe sur la présomption d'écriture et
    // continue de mesurer schreibend:true dans gate-sweep.json.
    // Le plancher descend donc à 512 : pas parce que l'app a rétréci, parce
    // que 513 comptait une porte qui n'écrit plus depuis le 23.09 et que
    // l'instrument de comptage ne l'avait pas vu. Le jour où
    // g8-bildschirm-je-tuer.mjs lit `nurLesen` à travers un commentaire et
    // où gate-sweep.json est régénéré, le compte RÉEL descend à 512 (pas
    // l'inverse) : rien ne change ici ce jour-là, 512 reste le bon plancher.
    expect(SCHREIB.length).toBeGreaterThanOrEqual(512);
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
    //
    // 15.10.2026 — même motif daté qu'à SCHREIB ci-dessus : les 7 contrôles
    // gruen de `chatRepository.abteilungPosteingang` (GOOD ACTOR, WRONG
    // ACTOR, LIVE RIGHT REMOVED, STALE VERSION/CAS, DOUBLE CLICK,
    // IDEMPOTENCE, AUDIT) ne sont plus engendrés depuis que cette porte est
    // sortie de SCHREIB ; le plancher gruen descend de 7 (4086 → 4079), pas
    // parce que la couverture a reculé mais parce qu'elle ne compte plus une
    // porte qui n'écrit plus. Le plancher ohne (1546) garde sa marge malgré
    // les 4 contrôles ohne perdus de la même porte (CLOSED MONTH, MISSING
    // REASON, NOTIFICATION, RÜCKWEG) : ces 4 contrôles ohne manquent aussi,
    // 1546 → 1542.
    expect([...soll.keys()].filter((k) => !ist.has(k))).toEqual([]);
    expect(PRUEF.filter((p) => p.stand === "gruen").length).toBeGreaterThanOrEqual(4079);
    expect(PRUEF.filter((p) => p.stand === "ohne").length).toBeGreaterThanOrEqual(1542);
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
    // visaient un projet que rien ne semait). Un amont ne porte aucun contrôle PROPRE : il
    // ne prouve rien, il rend jouable ce qui le suit. S'il en portait un, il doublerait la
    // couverture du passage de sa propre porte — c'est pourquoi la liste reste NOMMÉE ici
    // plutôt qu'ouverte à tout geste sans contrôle.
    for (const g of GESTEN.filter((x) => !x.pruefungen.length))
      expect(g.id, g.id).toMatch(/\|master\|rechte-(entzug|rueckgabe)\||\|passage-ecran-final\||\|projekt-nachtraege-anlegen\|/);
  });

  it("⑤ le mauvais acteur n'a pas le droit selon la matrice ; le droit retiré l'était à un profil qui l'avait", () => {
    const wa = nachKontrolle("WRONG ACTOR").filter((p) => p.stand === "gruen");
    // plancher, jamais une égalité (mesure du 12.10 soir : 491, +1 dokumentAnfordern)
    // 15.10.2026 — même motif daté qu'à SCHREIB plus haut : le WRONG ACTOR
    // gruen de `chatRepository.abteilungPosteingang` n'est plus engendré
    // depuis que cette porte est sortie de SCHREIB (lecture pure depuis le
    // 23.09, vue tardivement par l'instrument de comptage). 491 → 490.
    expect(wa.length).toBeGreaterThanOrEqual(490);
    for (const p of wa) {
      const g = p.geste;
      expect(g.erwartet.ergebnis, g.id).toBe("refus");
      if (p.bereich && g.akteur.profil !== "mitarbeiter") {
        expect(darfSchreiben(p.bereich, drole(g.akteur.profil)), `${g.id} : ${g.akteur.profil} a le droit ${p.bereich}`).toBe(false);
        expect(g.erwartet.motif).toBe(wacheMotif(drole(g.akteur.profil), bereichVon(p.bereich).label));
      }
      if (g.akteur.profil === "mitarbeiter" && p.bereich) expect(g.banc.spielbar, g.id).toBe(false);
    }
    const lrr = nachKontrolle("LIVE RIGHT REMOVED").filter((p) => p.stand === "gruen");
    // plancher, jamais une égalité (mesure du 12.10 soir : 491, +1 dokumentAnfordern)
    // 15.10.2026 — même motif daté qu'à SCHREIB plus haut : le LIVE RIGHT
    // REMOVED gruen de `chatRepository.abteilungPosteingang` n'est plus
    // engendré depuis que cette porte est sortie de SCHREIB. 491 → 490.
    expect(lrr.length).toBeGreaterThanOrEqual(490);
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
      if (p.stand === "gruen") { expect(p.geste.tag >= TAGE.monatZu, p.geste.id).toBe(true); expect(p.geste.erwartet.ergebnis).toBe("refus"); }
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
      expect(t === pass || t === morgen.toISOString().slice(0, 10), `${p.geste.id} : passage de ${ref} le ${pass}`).toBe(true);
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
      const L = lies(m[1]);
      expect(L, `${wo} : fichier ${m[1]}`).toBeTruthy();
      const n = Number(m[2]);
      const fenster = norm(L.slice(Math.max(0, n - 4), n + 3).join("\n"));
      // un motif de la garde se lit sur son gabarit (src/lib/torwache.js:80-81) ;
      // la phrase de collision aussi (K7, RAPPORTS/K7-SPEC-KONTROLLEN-MOTIF.md) —
      // la clef mesurée (« Kollision: state:material ») est une valeur d'essai,
      // jamais littérale à src/supabase.js:314, qui n'écrit que « Kollision: " + k ».
      const teile = quelle === "src/lib/torwache.js:80" ? ["Keine Berechtigung: Rolle „", "darf im Bereich „", "nicht schreiben"]
        : quelle === KOLLISION_QUELLE ? KOLLISION_GABARIT.split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3)
        : motif.split(/\{[^}]*\}/).map(norm).filter((x) => x.length >= 3);
      for (const t of teile) expect(fenster.includes(t), `${wo} : « ${t} » absent de ${quelle}`).toBe(true);
    };
    let geprueft = 0;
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
});
