// ============================================================
//  LAUF 4 · LE JOUEUR DU BANC JOUE UN JOUR (Wortlaut 540, concept §4.1).
//
//  Le joueur (scripts/v10/lauf4/banc/) bâtit le monde au J0 avec ce qui
//  existe (weltBauen, kalenderSpielen jusqu'au 25.11), joue chaque geste par
//  la porte de l'app sous le rôle de son acteur, horloge posée à `uhr`, joue
//  les contrôles du Gate Sweep que le geste déclare, relit `lesen` par les
//  lecteurs de l'app et, quand il sait le rendre, par le balisage de l'écran,
//  puis écrit BEWEIS-BANC-<jour>.jsonl et SCHNAPPSCHUSS-BANC-<jour>.json.
//
//  CE BANC LE PROUVE sur les gestes d'essai de src/__tests__/lauf4/fixtures/
//  (14 le 26.11, 4 le 27.11 ; l'Einsatzleitung pose, le Mitarbeiter confirme,
//  la Lohn saisit et relit, la GF contrôle (QCM B6) et accorde, trois refus attendus
//  sous un mauvais rôle), puis sur le Drehbuch RÉEL du 26.11
//  (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.v3.json).
//
//  CE QUE LE BANC TROUVE N'EST PAS EFFACÉ POUR QU'IL SOIT VERT. Les écarts de
//  l'app mesurés le 11.10.2026 sont nommés ci-dessous (BEFUNDE), geste par
//  geste et contrôle par contrôle : le banc exige qu'ils soient ENCORE là, et
//  rougit le jour où l'un disparaît (il faut alors le retirer de la liste et
//  le dire au compte rendu), comme le jour où un écart nouveau apparaît.
//
//  Les preuves s'écrivent dans un dossier temporaire ; avec
//  LAUF4_BANC_SCHREIBEN=1 elles s'écrivent sous docs/AUTOPILOT/VT2609/LAUF-4/
//  (les essais dans BANC-ESSAI/, le Drehbuch au dossier du lauf).
// ============================================================
import { berlinZurueck } from "./_berlin.js";   // rouge-t1 (13.12) : en premier, comme M9 (01.12) — le joueur exige Europe/Berlin (spieler.mjs:92) ; sous TZ=UTC le banc tombait sur ce refus (hier : aucun fuseau posé)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { istKomponentenTor } from "../../../scripts/v10/lauf4/banc/tore.mjs";
import { tagSpielen, gestenLaden, beweisDatei, schnappschussDatei, schnappschussLesen, schnappschussBauen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen, zustandNehmen, fussabdruck, unterschiede } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { liesDrehbuch, DREHBUCH_DIR, KONTROLLEN, FENSTER } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { vergleichLaufen, LAUF4_DIR } from "../../../scripts/v10/lauf4/vergleich.mjs";

const FIXTURES = fileURLToPath(new URL("./fixtures", import.meta.url));
const SCHREIBEN = process.env.LAUF4_BANC_SCHREIBEN === "1";
const TMP = mkdtempSync(join(tmpdir(), "lauf4-banc-"));
const AUS = SCHREIBEN ? join(LAUF4_DIR, "BANC-ESSAI") : join(TMP, "essai");
const AUS_DREHBUCH = SCHREIBEN ? LAUF4_DIR : join(TMP, "drehbuch");

/** Les écarts de l'app mesurés par ce banc le 11.10.2026 : geste → contrôles en échec. */
const BEFUNDE = {
  // La pose d'une Schicht n'écrit aucune ligne d'acte : la trace « schicht_zugewiesen »
  // est écrite par l'écran (src/legacy/App.jsx:9518), pas par la porte ; le Gate Sweep
  // dit AUDIT vert sur la foi de la trace de fusion (src/data/repositories/planung.js:917).
  //
  // 12.10.2026 — CE CONSTAT NE SE MESURAIT PLUS SUR LE BON GESTE. Depuis que
  // l'essai AUDIT se déclare injouable quand la porte n'a RIEN écrit
  // (pruefer.mjs, « un geste sans effet n'a rien à tracer »), les deux poses
  // de 13:00-19:00 sont sorties du constat : le plan du J0 porte DÉJÀ ces deux
  // Schichten à cette heure-là (le sol planifie jusqu'au 26.11), si bien que
  // la fusion réécrivait une semaine identique — rien n'était posé, donc rien
  // n'était à tracer, et le vert de `M01-B05` dit exactement cela.
  // Le constat lui-même n'a pas bougé d'un mot : il se mesure désormais sur
  // une pose RÉELLE (`M03-B01` à 20:00-23:00, une Schicht que le J0 ne porte
  // pas), et c'est elle qui montre le journal muet.
  // 05.11.2026 — CE CONSTAT QUITTE LA LISTE PAR REQUALIFICATION, pas par
  // fermeture d'un défaut. La ligne d'ACTE de la pose est écrite par l'écran
  // (`schicht_zugewiesen`, src/legacy/App.jsx:9773), jamais par la porte ; la
  // seule trace propre à la porte est celle de la FUSION
  // (`planung_zusammengefuehrt`, planung.js:968), qui n'existe que si le
  // serveur a bougé entre la base de la page et l'écriture. Le fait AUDIT de
  // writeWeekZusammengefuehrt le dit depuis c55093f63 (`audit.wenn`,
  // kontrollen.mjs) : sur une pose sans concurrence l'essai est injouable au
  // banc (NS), et la ligne d'acte se lit À L'ÉCRAN, par la recette
  // rz-el-schicht. Un écart nommé est un écart qui existe : celui-ci n'est
  // pas celui de la porte.
  // 06.11.2026 · hotfix Schicht c) — décision du coordinateur. Wortlaut 558 :
  // rien n'existe pour le MA avant « Plan senden » — la cloche « Schicht
  // erfasst » vers une Schicht jamais envoyée se tait (glockeFuerMaGesendet).
  // Le monde VT2609 n'envoie jamais le plan (state:wa vide) : la semaine du
  // 23.11 est en cours le 26.11 et non envoyée, donc aucun avis ne part. Le
  // monde n'est pas touché ce soir (il nourrit d'autres attentes).
  // 09.11.2026 (A tlca, audit fonctions) — CE CONSTAT QUITTE LA LISTE PAR REQUALIFICATION : le juge
  // évalue désormais la condition de la cloche « Schicht erfasst » (wennPlanGesendet : la règle de l'app,
  // glockeFuerMaGesendet, sur le monde d'avant) ; semaine non envoyée → aucun avis n'est DÛ, PASS mesuré.
  // Une semaine envoyée sans cloche reste rouge : banc lauf4/audit-0911-glocke-bedingung.
  // 16.10.2026 — CE CONSTAT EST FERMÉ (BUGS-947, L12), et il quitte la liste
  // par le haut, comme le précédent du 14.10 : « l'entrée est RETIRÉE de la
  // liste, pas mise à vide — un écart nommé est un écart qui existe, et
  // celui-ci n'existe plus. » Deux saisies du même Bürotag ne font plus deux
  // lignes payables : la porte porte sa garde de rejeu (clientRequestId quand
  // l'émetteur frappe une clef, égalité de contenu entière dans la minute
  // quand il n'en frappe aucune — buero.js, bloc « eintragen »), et les
  // témoins didem-13 et banc-doublon mesurent désormais la fermeture.
  // 14.10.2026 — CE CONSTAT EST FERMÉ (constat M4 ⑧), et il quitte donc la
  // liste par le haut : la confirmation rejouée renvoyait une seconde cloche à
  // l'Einsatzleitung parce que l'avis partait SANS id stable. Il en porte un
  // désormais (`zuweisungStatusId`, notifications/ereignisse.js), et la règle
  // que la maison tenait déjà — « réémettre à l'identique n'est pas émettre »,
  // mesurée en production le 08.08 — s'arme enfin pour lui. Les deux contrôles
  // de ce geste sont VERTS, donc il n'a plus d'écart à déclarer ici : c'est
  // exactement le « il faut alors le retirer de la liste et le dire au compte
  // rendu » de l'en-tête. Le banc qui porte la fermeture et ses témoins :
  // `befunde-08-die-glocke-der-antwort-ohne-identitaet`, et la relecture du
  // constat ② de `banc-doublon`.
  // (l'entrée est RETIRÉE de la liste, pas mise à vide : un écart nommé est un
  //  écart qui existe, et celui-ci n'existe plus.)
  // 16.10.2026 — CET ÉCART EST FERMÉ PAR L'INSTRUMENT (BUGS-947, L15 + L10) :
  // le registre disait M2 parce que le balayage ne voyait pas korrekturKontext
  // (la sœur du mois) ; monatSoeur la lui montre, la fiche porte le bloc monat
  // de L10 (motif absent AVEC rôle autorisé, la seule variante qui isole le
  // mois), et l'essai rend désormais le refus que la porte a toujours rendu.
  // L'entrée est RETIRÉE de la liste, pas mise à vide : un écart nommé est un
  // écart qui existe, et celui-ci n'existait que dans l'instrument.
};

let TAG1 = null; let TAG2 = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  // Sans état fourni : le joueur bâtit lui-même le J0 et en laisse l'instantané.
  TAG1 = await tagSpielen({ tag: "2026-11-26", dirs: [FIXTURES], aus: AUS });
  TAG2 = await tagSpielen({ tag: "2026-11-27", dirs: [FIXTURES], aus: AUS });
}, 300000);
afterAll(() => {
  vi.useRealTimers();
  berlinZurueck();   // rouge-t1 (13.12) : le fuseau d'avant le banc
  try { rmSync(TMP, { recursive: true, force: true }); } catch { /* le dossier temporaire part avec la machine */ }
});

const zeile = (r, id) => r.zeilen.find((z) => z.id === id);
const fehlKontrollen = (z) => (z.kontrollen || []).filter((k) => k.verdict === "FAIL").map((k) => k.kontrolle).sort();

// ------------------------------------------------------------
//  LES GESTES D'ESSAI, NOMMÉS UN PAR UN (13.10.2026)
// ------------------------------------------------------------
//  Écrits ici comme ENSEMBLE et non comptés : un « 14 » périme dès qu'un geste
//  d'essai s'ajoute, et son rouge ne dit pas lequel manque. Un ensemble ne
//  change que quand la chose change, et il nomme ce qui a bougé. C'est la
//  forme du banc de K1 (`liens.test.js`), reprise ici pour mes deux bancs.
const ESSAIS_26 = [
  "2026-11-26|einsatzleiter|durchfuehrung|M01",
  "2026-11-26|einsatzleiter|schicht-setzen|M01-B05",
  "2026-11-26|einsatzleiter|schicht-setzen|M02-B05",
  "2026-11-26|einsatzleiter|schicht-setzen|M03-B01",
  "2026-11-26|gf|buero-pruefen|M01",   // QCM B6 (30.10.2026) : quatre yeux, la GF valide ce que la Lohn a saisi
  "2026-11-26|gf|vorschuss-genehmigen|M01",
  "2026-11-26|lohn|buero-eintragen|M01",
  "2026-11-26|lohn|schicht-setzen-refus|M05-B02",
  "2026-11-26|lohn|stunden-relesen|M01",
  "2026-11-26|mitarbeiter|schicht-bestaetigen-essai|M01",
  "2026-11-26|mitarbeiter|schicht-bestaetigen-refus|M03-fuer-M01",
  "2026-11-26|mitarbeiter|schicht-bestaetigen|M02",
  "2026-11-26|mitarbeiter|vorschuss-beantragen|M01",
  "2026-11-26|statistiker|buero-eintragen-refus|M05",
];
const ESSAIS_27 = [
  "2026-11-27|einsatzleiter|bestaetigung-zuruecknehmen|M01",
  "2026-11-27|einsatzleiter|schicht-setzen|M01-B01",
  "2026-11-27|lohn|vortag-relesen|M01",
  "2026-11-27|mitarbeiter|schicht-bestaetigen|M01",
];

describe("LAUF 4 · banc · le 26.11 des gestes d'essai", () => {
  it("① les gestes d'essai respectent le schéma : l'ensemble des deux jours, quatre profils au moins", () => {
    const { gesten, fehler } = gestenLaden([FIXTURES]);
    expect(fehler).toEqual([]);
    // 13.10.2026 — L'ENSEMBLE DES IDS, ET NON LEUR NOMBRE. Un « 14 » périme
    // dès qu'un geste d'essai s'ajoute, et son rouge ne dit pas lequel ; un
    // ensemble ne change que quand la chose change, et il NOMME ce qui a
    // bougé. C'est la forme du banc de K1 (liens.test.js), reprise ici.
    expect(gesten.filter((g) => g.tag === "2026-11-26").map((g) => g.id).sort())
      .toEqual(ESSAIS_26.slice().sort());
    expect(gesten.filter((g) => g.tag === "2026-11-27").map((g) => g.id).sort())
      .toEqual(ESSAIS_27.slice().sort());
    const profile = new Set(gesten.map((g) => g.akteur.profil));
    for (const p of ["einsatzleiter", "mitarbeiter", "lohn", "gf", "statistiker"]) expect(profile.has(p), p).toBe(true);
  });

  it("② chaque geste a sa ligne de preuve, et chaque verdict est celui qui a été mesuré", () => {
    // Chaque geste d'essai du jour a SA ligne, nommée : l'ensemble, pas le compte.
    expect(TAG1.zeilen.map((z) => z.id).sort()).toEqual(ESSAIS_26.slice().sort());
    for (const z of TAG1.zeilen) {
      const bekannt = BEFUNDE[z.id];
      if (bekannt) {
        expect(z.verdict, `${z.id} : ${z.motif}`).toBe("FAIL");
        expect(fehlKontrollen(z), z.id).toEqual([...bekannt].sort());
      } else expect(z.verdict, `${z.id} : ${z.motif}`).toBe("PASS");
    }
    // 14.10.2026 : 10 → 11 PASS (la cloche de schicht-bestaetigen a reçu son
    // id stable). 16.10.2026 : 11 → 13 PASS, 3 → 1 FAIL — DEUX écarts fermés
    // par BUGS-947 : buero-eintragen (la garde de rejeu de L12) et
    // durchfuehrung|M01 (l'instrument voyait M2 là où la porte refusait ; le
    // monatSoeur de L15 et le bloc de L10 rendent l'essai juste). Le seul FAIL
    // restant est schicht-setzen|M03-B01, le journal muet de la pose (AUDIT).
    // 05.11.2026 : 13 → 14 PASS, 1 → 0 FAIL. schicht-setzen|M03-B01 quitte
    // BEFUNDE par requalification (la ligne d'acte de la pose est celle de
    // l'écran, l'AUDIT de la porte est conditionnel), et son lecteur lit enfin
    // la Schicht posée (20:00-23:00, la valeur 13:00-19:00 restait de l'ancien
    // geste du 12.10).
    // 06.11.2026 · hotfix Schicht c) : 13 → 12 PASS, 1 → 2 FAIL —
    // durchfuehrung|M01 NOTIFICATION, nommé dans BEFUNDE (Wortlaut 558 : rien
    // n'existe pour le MA avant « Plan senden » ; le monde n'envoie pas).
    // 06.11.2026 · train 23 — les deux mouvements ensemble : M03-B01 requalifié
    // (+1 PASS, 05.11) et durchfuehrung|M01 NOTIFICATION nommé (Wortlaut 558).
    // 09.11.2026 (A tlca) : 13 → 14 PASS, 1 → 0 FAIL — durchfuehrung|M01 requalifié (voir BEFUNDE).
    expect(TAG1.summe).toEqual({ PASS: 14 });
  });

  it("③ l'Einsatzleitung pose, le Mitarbeiter confirme, la Lohn relit : le même fait se lit chez les trois", () => {
    const pose = zeile(TAG1, "2026-11-26|einsatzleiter|schicht-setzen|M01-B05");
    expect(pose.ergebnis.erhalten).toBe("ok");
    // Depuis le monde du 12.10 (oracle K3), la semaine du 23.11 est semee au J0 :
    // la pose FUSIONNE dans la semaine existante au lieu de la creer.
    expect(pose.aufruf.objekt.neueWoche).toBe(false);
    expect(pose.lesen.map((l) => [l.schirm, l.gelesen.wert, l.gelesen.zustand])).toEqual([
      ["wochenplan", "13:00-19:00", "offen"], ["plan", "13:00-19:00", "offen"]]);
    const best = zeile(TAG1, "2026-11-26|mitarbeiter|schicht-bestaetigen-essai|M01");
    expect(best.lesen.map((l) => l.gelesen.zustand)).toEqual(["bestätigt", "bestätigt"]);
    const lohn = zeile(TAG1, "2026-11-26|lohn|stunden-relesen|M01");
    expect(lohn.verdict).toBe("PASS");
    // 4 h de Büro contrôlées, 5,5 h de chantier (13:00-19:00, pause comprise) ;
    // M03, dont la Schicht n'est pas confirmée, n'entre pas au Lohn-Monat (nurBestaetigt).
    expect(lohn.werte.map((w) => [w.was, w.wert])).toEqual([
      ["Bürostunden M01 2026-11 (geprüft)", 4], ["Einsatzstunden M01 2026-11 (Lohn-Monat)", 5.5]]);
    expect(lohn.lesen[2]).toMatchObject({ schirm: "lohn-monat", ok: true, gelesen: { zustand: "absent" } });
  });

  it("④ les trois refus attendus sous un mauvais rôle sont refusés, avec le motif attendu", () => {
    const refus = TAG1.zeilen.filter((z) => z.ergebnis && z.ergebnis.erwartet === "refus");
    expect(refus.map((z) => z.id).sort()).toEqual([
      "2026-11-26|lohn|schicht-setzen-refus|M05-B02",
      "2026-11-26|mitarbeiter|schicht-bestaetigen-refus|M03-fuer-M01",
      "2026-11-26|statistiker|buero-eintragen-refus|M05",
    ]);
    for (const z of refus) {
      expect(z.verdict, z.id).toBe("PASS");
      expect(z.ergebnis.erhalten).toBe("refus");
    }
    expect(zeile(TAG1, "2026-11-26|lohn|schicht-setzen-refus|M05-B02").ergebnis.motif).toMatch(/Keine Berechtigung.*Einsatztabelle/);
    expect(zeile(TAG1, "2026-11-26|mitarbeiter|schicht-bestaetigen-refus|M03-fuer-M01").ergebnis.motif).toMatch(/Nur die eigene Schicht/);
  });

  it("⑤ les onze contrôles du Gate Sweep sont joués, chacun par son exécuteur, et chacun rend un verdict", () => {
    const alle = TAG1.zeilen.flatMap((z) => z.kontrollen || []);
    const gespielt = new Set(alle.map((k) => k.kontrolle));
    expect([...gespielt].sort()).toEqual([...KONTROLLEN].sort());
    for (const k of alle) expect(["PASS", "FAIL", "NICHT_SPIELBAR"]).toContain(k.verdict);
    // Dix contrôles sur onze ont au moins un essai vert. 05.11.2026 : la version
    // périmée se joue sur le serveur à versions (banc/teamspeicher.mjs) et rend
    // un verdict mesuré, jamais plus « hors du banc ». 18.10.2026 : MISSING REASON n'a plus de vert
    // GARANTI sur ces gestes d'essai — le sol du J0 planifie jusqu'au 26.11,
    // la pose M01-B05 rejoue une semaine identique (rien d'écrit → non
    // statué, la règle « une écriture affirmée doit avoir été vue »), et
    // l'essai de bestaetigen ne porte aucun champ de motif. Le contrôle reste
    // JOUÉ et rend ses verdicts (les deux assertions du haut le tiennent) ;
    // son vert vit sur le Drehbuch réel, où les portes à motif existent.
    const gruen = new Set(alle.filter((k) => k.verdict === "PASS").map((k) => k.kontrolle));
    expect([...gruen].sort()).toEqual(KONTROLLEN.filter((k) => k !== "MISSING REASON").sort());
    const stale = alle.filter((k) => k.kontrolle === "STALE VERSION/CAS");
    expect(stale.some((k) => k.verdict === "PASS")).toBe(true);
    for (const k of stale) expect(k.motif).not.toMatch(/storage\.js:691/);
  });

  it("⑥ le mauvais acteur et le droit retiré sont REFUSÉS par l'app, et le monde n'a pas bougé", () => {
    const wa = TAG1.zeilen.flatMap((z) => (z.kontrollen || []).filter((k) => k.kontrolle === "WRONG ACTOR"));
    expect(wa.length).toBeGreaterThanOrEqual(7);
    for (const k of wa) {
      expect(k.verdict, k.motif).toBe("PASS");
      expect(k.mesure.ergebnis).toBe("refus");
      expect(k.mesure.geschrieben).toEqual([]);
    }
    const lr = TAG1.zeilen.flatMap((z) => (z.kontrollen || []).filter((k) => k.kontrolle === "LIVE RIGHT REMOVED"));
    // R34 · R1′ (28.10) : la pose M01-B05 rejoue une semaine IDENTIQUE (voir ⑤).
    // La porte du plan juge désormais le droit contre la semaine relue, APRÈS
    // la sortie « unveraendert » : un geste qui n'écrit rien ne se refuse plus
    // (il ne se refusait que parce qu'une différence VIDE valait refus). Le
    // contrôle est donc non statué ici, comme STALE VERSION/CAS ; les deux
    // autres portes au droit retiré refusent toujours, et rien n'est écrit.
    expect(lr.map((k) => k.verdict)).toEqual(["NICHT_SPIELBAR", "PASS", "PASS"]);
    expect(lr.every((k) => k.mesure.geschrieben.length === 0)).toBe(true);
  });

  it("⑦ le balisage de l'écran est rendu et lu par ancre là où le banc sait le rendre", () => {
    const lesen = TAG1.zeilen.flatMap((z) => z.lesen || []);
    const gerendert = lesen.filter((l) => l.balisage && l.balisage.gerendert);
    expect(new Set(gerendert.map((l) => l.balisage.komponente))).toEqual(new Set(["SchichtBestaetigung", "BueroTab", "MaSonstigeAntraege"]));
    for (const l of gerendert) expect(l.balisage.anker, `${l.schirm} ${l.anker}`).toBe(true);
    const best = zeile(TAG1, "2026-11-26|mitarbeiter|schicht-bestaetigen-essai|M01").lesen[0];
    expect(best.balisage.text).toMatch(/✓ bestätigt/);
    // Ce que le banc ne rend pas, il le dit au lieu de le colorer.
    const nicht = lesen.filter((l) => l.balisage && !l.balisage.gerendert);
    expect(new Set(nicht.map((l) => l.schirm))).toEqual(new Set(["wochenplan", "durchfuehrung", "lohn-monat"]));
    // Le Vorschuss se lit sur la liste du Mitarbeiter : 300,00 € et la puce de statut.
    const vor = zeile(TAG1, "2026-11-26|gf|vorschuss-genehmigen|M01").lesen[0];
    expect(vor.balisage).toMatchObject({ gerendert: true, komponente: "MaSonstigeAntraege", anker: true, ok: true });
    expect(vor.balisage.text).toMatch(/300,00/);
  });

  it("⑧ chaque ligne dit le chemin MESURÉ : en MEM, le plan suit l'objet KV et la cloche le backend démo", () => {
    for (const z of [...TAG1.zeilen, ...TAG2.zeilen]) {
      expect(z.welt).toBe("MEM");
      expect(z.pfad).toEqual({ planung: "kv", meldungen: "demo" });
    }
  });

  it("⑨ BEWEIS-BANC-2026-11-26.jsonl : une ligne par geste, avec id, verdict, valeurs lues, motif et durée", () => {
    const lignes = readFileSync(beweisDatei(AUS, "2026-11-26"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    expect(lignes.map((l) => l.id)).toEqual(TAG1.zeilen.map((z) => z.id));
    for (const l of lignes) {
      for (const k of ["id", "verdict", "motif", "dauer_ms", "lesen", "werte", "kontrollen"]) expect(l, `${l.id} · ${k}`).toHaveProperty(k);
      expect(Number.isInteger(l.dauer_ms)).toBe(true);
    }
  });
});

describe("LAUF 4 · banc · l'instantané et le jour suivant", () => {
  it("① le J0 et le 26.11 laissent chacun leur instantané, avec les clefs du monde", () => {
    const j0 = schnappschussLesen(schnappschussDatei(AUS, FENSTER.j0));
    expect(j0.tag).toBe("2026-11-25");
    expect(j0.schluessel).toContain("app:stammdaten");
    const s26 = schnappschussLesen(schnappschussDatei(AUS, "2026-11-26"));
    expect(s26.schluessel).toEqual(expect.arrayContaining(["plan:index", "state:conf2", "state:buero", "state:sonstige_antraege", "state:durchfuehrung"]));
    expect(s26.gesten).toBe(ESSAIS_26.length);
    expect(Object.keys(s26.fingerabdruck)).toEqual(s26.schluessel);
  });

  it("② le 27.11 se rejoue depuis l'instantané de la veille, et la veille se relit juste", () => {
    expect(TAG2.herkunft).toBe("SCHNAPPSCHUSS-BANC-2026-11-26.json");
    expect(TAG2.summe).toEqual({ PASS: 4 });
    const relu = TAG2.zeilen.find((z) => z.id === "2026-11-27|lohn|vortag-relesen|M01");
    expect(relu.lesen.map((l) => l.gelesen.zustand)).toEqual(["geprüft", "bestätigt", "genehmigt"]);
  });

  it("③ rejouer le 27.11 depuis l'instantané ou à la suite du 26.11 en mémoire rend le même monde", async () => {
    const suite = await tagSpielen({ tag: "2026-11-27", dirs: [FIXTURES], aus: join(TMP, "suite"), start: TAG1.ende, schreiben: false });
    expect(suite.zeilen.map((z) => [z.id, z.verdict, JSON.stringify(z.lesen.map((l) => l.gelesen))]))
      .toEqual(TAG2.zeilen.map((z) => [z.id, z.verdict, JSON.stringify(z.lesen.map((l) => l.gelesen))]));
    expect(unterschiede(fussabdruck(suite.ende), fussabdruck(TAG2.ende))).toEqual([]);
  }, 120000);

  it("④ témoin contraire : l'instantané rendu puis repris est le même monde, et un monde modifié ne l'est pas", async () => {
    const s = schnappschussBauen("x", TAG1.ende);
    await zustandSetzen(s.zustand);
    const relu = await zustandNehmen();
    expect(unterschiede(fussabdruck(relu), fussabdruck(TAG1.ende))).toEqual([]);
    const anders = { ...relu, mem: { ...relu.mem, "state:buero": [] } };
    expect(unterschiede(fussabdruck(anders), fussabdruck(TAG1.ende))).toEqual(["state:buero"]);
  });
});

describe("LAUF 4 · banc · le Drehbuch RÉEL du 26.11, joué depuis le J0", () => {
  // 12.10.2026 : la conversion du lot K5 a remplacé les deux gestes d'exemple
  // du 26.11 par le jour entier. Le cas qui mesurait ces deux gestes se taisait
  // donc en silence (`it.runIf`), et un cas muet finit par valoir un faux vert :
  // il est remplacé par la mesure du jour RÉEL, qui est ce que la phase C doit
  // savoir. Le jour se joue UNE fois, ici, et les cas le relisent.
  const dreh = liesDrehbuch(DREHBUCH_DIR);
  const eigene = dreh.gesten.filter((g) => g.tag === "2026-11-26");
  let R = null; let parVerdict = null;

  beforeAll(async () => {
    // Sans état fourni : le joueur part de l'instantané du J0 du dossier, ou le bâtit et l'y laisse.
    R = await tagSpielen({ tag: "2026-11-26", dirs: [DREHBUCH_DIR], aus: AUS_DREHBUCH });
    parVerdict = {};
    for (const z of R.zeilen) (parVerdict[z.verdict] = parVerdict[z.verdict] || []).push(z);
  }, 300000);

  it("① le Drehbuch du jour est lu sans faute, et chaque geste reçoit sa ligne de preuve", () => {
    expect(dreh.fehler).toEqual([]);
    expect(eigene.length).toBeGreaterThan(300);
    expect(existsSync(schnappschussDatei(AUS_DREHBUCH, FENSTER.j0))).toBe(true);
    expect(R.zeilen.map((z) => z.id).sort()).toEqual(eigene.map((g) => g.id).sort());
    for (const z of R.zeilen) {
      expect(["PASS", "FAIL", "MONDE", "NICHT_SPIELBAR", "FEHLER"], z.id).toContain(z.verdict);
      expect(z.motif, z.id).toBeTruthy();
      expect(Number.isInteger(z.dauer_ms)).toBe(true);
    }
  });

  it("② le joueur RESPECTE ce que le Drehbuch déclare injouable, et nomme à part les gestes d'ÉCRAN", () => {
    const deklariert = eigene.filter((g) => g.banc && g.banc.spielbar === false).map((g) => g.id).sort();
    expect(deklariert.length).toBeGreaterThan(0);
    const ns = parVerdict.NICHT_SPIELBAR || [];
    // ① Chaque geste déclaré injouable l'est resté, avec LE motif du Drehbuch.
    const parId = new Map(ns.map((z) => [z.id, z]));
    for (const id of deklariert) {
      const z = parId.get(id);
      expect(z, `${id} déclaré injouable et pourtant joué`).toBeTruthy();
      expect(z.motif, id).toBe(eigene.find((x) => x.id === id).banc.motif);
    }
    // ② Les AUTRES ne sont JAMAIS un rouge d'outil : chacun porte l'une des
    // TROIS causes que le joueur sait nommer, et aucune autre (12.10.2026) —
    //   · le `tor` est une fonction de COMPOSANT (PascalCase, crochet
    //     `useXxx`) : elle n'est pas appelable hors de l'app ;
    //   · la porte lit le NAVIGATEUR (`window`, `localStorage`) : elle ne vit
    //     pas dans le monde MEM ;
    //   · l'EINGABE ne dit pas ce que la porte exige (« km: nach Tacho » n'est
    //     pas un relevé) : le geste retourne au lot qui l'a écrit.
    const CAUSES = [
      { re: /fonction d'un composant de l'app.*se joue à l'écran/, tor: true },
      // Un nom que seul un `.jsx` définit : le fichier est nommé dans le motif.
      { re: /est définie dans un composant de l'app \(src\/.*\.jsx\)/, tor: false },
      // Depuis le 13.10 le joueur lit l'endroit que le Drehbuch DONNE
      // (`torOrt`) : quand il pointe un `.jsx`, la porte est nommée dans un
      // composant, et c'est l'écran qui joue le geste.
      { re: /est nommée dans un composant de l'app \(src\/.*\.jsx\)/, tor: false },
      { re: /ne vit que dans le navigateur/, tor: false },
      // 13.10.2026 — une entrée qui DÉCRIT sa donnée au lieu de la porter
      // (« <id de l'Aushang rendu par erstellen> ») se résout sur la liste que
      // la porte tient elle-même ; quand cette liste ne la rend pas, c'est au
      // GESTE que la donnée manque, et le motif porte la phrase pour que son
      // auteur la nomme.
      { re: /décrit sa donnée au lieu de la porter/, tor: false },
      // 15.10.2026 — UNE CAUSE NEUVE, et ce témoin l'a attrapée avant moi : un
      // geste qui NOMME une porte d'avis en portant l'eingabe d'une AUTRE
      // porte. Avant, il tombait en `objet` et l'app rangeait son formulaire
      // dans la boîte aux lettres sous un identifiant fabriqué — compté « ok »
      // alors que rien n'avait été mesuré. C'est la même cause que ses
      // voisines (l'eingabe ne dit pas ce que la porte exige), avec ses mots :
      // le banc ne fabrique pas une cloche à partir du formulaire d'une autre.
      { re: /nomme une porte d'avis mais ne porte pas d'avis/, tor: false },
      // 14.10.2026 — les adaptateurs de FAMILLE (le fil de chat, l'Ablage)
      // disent « le geste ne nomme aucun fil / aucun document ». C'est la même
      // cause que les voisines — l'eingabe ne dit pas ce que la porte exige —
      // avec ses mots à elle : un geste de couverture qui ne porte que son
      // essai de base ne nomme aucun objet, et c'est au geste que ça manque,
      // pas au monde.
      // 14.10.2026 (classes I et M) — « le geste ne DÉSIGNE aucun Mitarbeiter,
      // et la session n'en porte pas » rejoint la même cause. Elle rendait
      // MONDE jusqu'ici : 105 des 286 verdicts MONDE de porte, sur les 28
      // jours, disaient en clair que c'était le GESTE qui se taisait. Le
      // monde ne manquait de rien ; la classe M en était gonflée d'un tiers.
      { re: /ne nomme pas|ne nomme ni|ne nomme aucun|ne désigne aucun|n'invente pas|ne dit pas/, tor: false },
    ];
    const schirm = ns.filter((z) => !deklariert.includes(z.id));
    for (const z of schirm) {
      const c = CAUSES.find((x) => x.re.test(String(z.motif || "")));
      expect(c, `${z.id} · ${z.tor} · ${z.motif}`).toBeTruthy();
      if (c.tor) expect(istKomponentenTor(z.tor), `${z.id} · ${z.tor}`).toBe(true);
    }
    expect(schirm.length).toBeGreaterThan(0);
  });

  it("③ ce que le joueur ne sait pas encore jouer est NOMMÉ, geste par geste et par cause", () => {
    const fehler = parVerdict.FEHLER || [];
    // Un FEHLER est une faute d'OUTIL ou de conversion : il doit toujours dire laquelle.
    for (const z of fehler) expect(z.motif, z.id).toMatch(/porte|eingabe|lecteur|relire|fonction|exporte|introuvable|invalide/i);
    // Les causes, regroupées : c'est le chiffre que la phase C lit.
    const cause = (m) => /porte inconnue du Gate Sweep/.test(m) ? "porte hors du registre"
      : /n'exporte pas|n'est pas une fonction|fichier de porte introuvable/.test(m) ? "porte introuvable dans son fichier"
      : /l'eingabe ne se construit pas/.test(m) ? "eingabe non convertible en arguments"
      : /ne sait pas relire/.test(m) ? "lecteur absent pour un écran"
      : "autre";
    const parCause = {};
    for (const z of fehler) parCause[cause(z.motif)] = (parCause[cause(z.motif)] || 0) + 1;
    // L'ENSEMBLE des causes rencontrées, et non le compte de la fourre-tout :
    // quand un motif neuf apparaît, le rouge le NOMME au lieu de dire « 0
    // attendu, 3 obtenu », et c'est tout ce qu'on veut savoir ici.
    const inconnues = fehler.filter((z) => cause(z.motif) === "autre").map((z) => `${z.id} · ${z.motif}`);
    expect(inconnues).toEqual([]);
    const schirmTore = (parVerdict.NICHT_SPIELBAR || []).filter((z) => /se joue à l'écran/.test(z.motif)).length;
    console.log(`[LAUF 4 · banc · Drehbuch réel 26.11] ${R.zeilen.length} gestes en ${R.dauer.gesten_ms} ms · `
      + `gestes d'écran ${schirmTore} · `
      + Object.entries(parVerdict).map(([v, l]) => `${v} ${l.length}`).sort().join(" · ")
      + ` | causes des FEHLER : ${Object.entries(parCause).map(([c, n]) => `${c} ${n}`).join(" ; ")}`);
  });

  it("④ le comparateur classe le jour entier et écrit son VERGLEICH", () => {
    const { v, datei } = vergleichLaufen({ tag: "2026-11-26", drehbuch: DREHBUCH_DIR,
      banc: beweisDatei(AUS_DREHBUCH, "2026-11-26"), ecran: join(TMP, "pas-d-ecran.jsonl"), aus: AUS_DREHBUCH });
    expect(existsSync(datei)).toBe(true);
    expect(v.gesten).toHaveLength(eigene.length);
    // Aucun geste du jour n'échappe au classement, et la somme se tient.
    const somme = Object.values(v.summe).reduce((a, b) => a + b, 0);
    expect(somme).toBe(eigene.length);
    // Un geste que le banc n'a pas pu jouer n'est jamais un PASS du comparateur.
    expect(v.summe.PASS).toBeLessThanOrEqual((parVerdict.PASS || []).length);
  });
});

describe("LAUF 4 · banc · la durée", () => {
  it("un jour d'essai se joue en moins de 30 s au banc (mesure, pas promesse : le chiffre est au compte rendu)", () => {
    expect(TAG1.dauer.gesamt_ms).toBeLessThan(30000);
    const essais = TAG1.zeilen.reduce((s, z) => s + (z.kontrollen || []).length, 0);
    expect(essais).toBeGreaterThan(60);
    // Ce que le banc a mesuré, pour le compte rendu.
    console.log(`[LAUF 4 · banc] 26.11 : ${TAG1.zeilen.length} gestes, ${essais} essais, ${TAG1.dauer.gesten_ms} ms ; 27.11 : ${TAG2.zeilen.length} gestes, ${TAG2.dauer.gesamt_ms} ms`);
  });
});

// ------------------------------------------------------------
//  L'ARGENT SE COMPARE AU CENTIME (12.10.2026)
// ------------------------------------------------------------
//  Le Drehbuch écrit l'argent comme l'écran l'écrit (« 250,00 € », 213 valeurs
//  sur les 28 jours) et la maison le garde en nombre (`betrag: 250`). Le
//  lecteur découpait le soll sur la virgule et cherchait « 00 € » : la ligne
//  ne gagnait jamais, porte verte et montant écrit. Les deux dernières
//  différences de valeur des 28 jours naissaient là. Ces témoins tiennent la
//  règle dans les deux sens : un montant se rencontre quelle que soit la forme
//  de son écriture, et un nombre NU n'est pas un montant (le soll « 3 » d'un
//  compte de lignes ne doit pas se comparer au centime contre un prix).
describe("LAUF 4 · banc · l'argent, dans les deux formes de son écriture", () => {
  it("lit un montant écrit comme l'écran l'écrit, et seulement lui", async () => {
    const { alsGeld } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    expect(alsGeld("250,00 €")).toBe(250);
    expect(alsGeld("1.250,50 €")).toBe(1250.5);
    expect(alsGeld("250 €")).toBe(250);
    expect(alsGeld("-42,10 €")).toBe(-42.1);
    // Un nombre nu et un texte sans € ne sont pas des montants.
    expect(alsGeld(250)).toBe(null);
    expect(alsGeld("3")).toBe(null);
    expect(alsGeld("beantragt")).toBe(null);
    expect(alsGeld(null)).toBe(null);
  });

  it("le Vorschuss de 250 déposé se relit sous « 250,00 € »", async () => {
    const { leserVon } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    const { sonstigeAntraegeRepository } = await import("../../lib/../modules/antraege/repository.js");
    const { setGlobalDemo } = await import("../../lib/storage.js");
    setGlobalDemo(false);
    await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", name: "Témoin Argent", mitarbeiterId: "mGeld", betrag: 250, grund: "témoin du centime",
    });
    const leser = leserVon("ma-tab:antr");
    expect(typeof leser).toBe("function");
    const ctx = { akteur: { maId: "mGeld" }, geste: { akteur: { konto: "p-mGeld" } } };
    const r = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr", wert: "250,00 €", maId: "mGeld" }, ctx);
    expect(r.gefunden, r.motif || "").toBe(true);
    // Et un montant que personne ne porte dit lesquels il a vus.
    const faux = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr", wert: "999,00 €", maId: "mGeld" }, ctx);
    expect(faux.gefunden).toBe(false);
    expect(faux.motif).toMatch(/montants vus : .*250,00 €/);
  });
});

// ------------------------------------------------------------
//  UN NOM QUE LE GESTE DONNE N'EST PAS UN MOTIF (13.10.2026)
// ------------------------------------------------------------
//  Le banc de la maison (`src/__tests__/gate-sweep.test.js`) a rougi sur deux
//  de mes preuves, et il avait raison de les nommer : un geste de contrôle
//  nomme sa porte « logEreignis (src/lib/verlauf.js) », citation mal formée du
//  générateur, et mon outil n'a pas dit « ce n'est pas un nom de porte », il a
//  LEVÉ : découpée sur le point, cette citation donne la méthode « js) », dont
//  la parenthèse cassait l'expression régulière de ma recherche
//  (« Invalid regular expression: /export\s+…\s+js)\b/ »). Deux leçons, et la
//  seconde est la vraie : un nom qui entre dans une expression régulière
//  s'échappe, et un nom qui ne peut nommer aucune porte se REFUSE avec son
//  motif plutôt que de faire tomber l'outil.
//
//  LE CONTRÔLE NE PORTE QUE SUR LA MÉTHODE, et c'est mesuré : des quatre noms
//  du Drehbuch qui ne sont pas faits d'identifiants, « admin-accounts.invite »
//  a son trait d'union dans le PRÉFIXE, illégal pour un objet JavaScript mais
//  légal pour un fichier, et c'est un fichier que la convention cherche. Il
//  doit donc garder son motif « introuvable, voici les fichiers cherchés ».
describe("LAUF 4 · banc · un nom de porte qui n'en est pas", () => {
  it("la citation mal formée est REFUSÉE avec son motif, elle ne fait pas tomber l'outil", async () => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await expect(torAufloesen("logEreignis (src/lib/verlauf.js)")).rejects.toThrow(/n'est pas un nom de porte/);
    // Et surtout PAS l'ancienne chute, qui parlait d'expression régulière.
    await expect(torAufloesen("logEreignis (src/lib/verlauf.js)")).rejects.not.toThrow(/regular expression/);
  });

  it("un préfixe à trait d'union garde le motif « introuvable », pas celui du mauvais nom", async () => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await expect(torAufloesen("admin-accounts.invite")).rejects.toThrow(/introuvable \(cherché :/);
  });

  it("une vraie porte se résout toujours", async () => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    const t = await torAufloesen("sonstigeAntraegeRepository.antragStellen");
    expect(t.datei).toMatch(/antraege\/repository\.js$/);
    expect(typeof t.fn).toBe("function");
  });
});

// ------------------------------------------------------------
//  UNE PREUVE QUI SAIT DIRE SI ELLE EST PÉRIMÉE (13.10.2026)
// ------------------------------------------------------------
//  Cinq fenêtres attendaient une question que personne ne pouvait trancher en
//  LISANT les preuves : « combien de mes lignes de banc sont périmées par
//  rapport au Drehbuch d'aujourd'hui ? » J'ai pu mesurer la porte, l'acteur et
//  l'heure, parce que la ligne les portait ; je n'ai PAS pu mesurer l'`eingabe`,
//  qui est exactement ce que le remède de K4 change. La ligne porte donc
//  maintenant l'empreinte de ce qui a été JOUÉ, champ par champ, pour qu'on
//  voie LEQUEL a bougé et non seulement que quelque chose a bougé.
describe("LAUF 4 · banc · l'empreinte de ce qui a été joué", () => {
  const geste = () => ({
    id: "g1", tag: "2026-11-26", uhr: "2026-11-26T08:00", tor: "essaiRepository.schreiben",
    akteur: { profil: "lohn", konto: "p-rolle-lohn" }, eingabe: { maId: "m01", grund: "essai" },
  });

  it("① chaque champ joué a son empreinte, et l'ordre des clefs n'en change pas", async () => {
    const { gesteAbdruck } = await import("../../../scripts/v10/lauf4/banc/spieler.mjs");
    const a = gesteAbdruck(geste());
    expect(a.tor).toBe("essaiRepository.schreiben");
    expect(a.uhr).toBe("2026-11-26T08:00");
    expect(a.eingabe).toMatch(/^[0-9a-f]{12}$/);
    expect(a.akteur).toMatch(/^[0-9a-f]{12}$/);
    // Les mêmes champs dans un autre ORDRE donnent la même empreinte : sinon
    // un remaniement cosmétique du Drehbuch ferait croire à un changement.
    const autre = { ...geste(), eingabe: { grund: "essai", maId: "m01" } };
    expect(gesteAbdruck(autre).eingabe).toBe(a.eingabe);
  });

  it("② un changement d'eingabe SE VOIT, et lui seul", async () => {
    const { gesteAbdruck } = await import("../../../scripts/v10/lauf4/banc/spieler.mjs");
    const a = gesteAbdruck(geste());
    const b = gesteAbdruck({ ...geste(), eingabe: { maId: "m02", grund: "essai" } });
    expect(b.eingabe).not.toBe(a.eingabe);
    // Et les trois autres champs n'ont pas bougé : le relecteur sait OÙ regarder.
    expect(b.tor).toBe(a.tor);
    expect(b.akteur).toBe(a.akteur);
    expect(b.uhr).toBe(a.uhr);
  });

  it("③ un geste sans eingabe le DIT, au lieu de hacher du vide", async () => {
    const { gesteAbdruck } = await import("../../../scripts/v10/lauf4/banc/spieler.mjs");
    const g = geste(); delete g.eingabe;
    expect(gesteAbdruck(g).eingabe).toBeNull();
  });
});

// ------------------------------------------------------------
//  L'HOMME SOUS TOUTES SES ÉCRITURES (13.10.2026)
// ------------------------------------------------------------
//  Né d'une décomposition, et c'est la décomposition qui donne le sens. Sur les
//  1 114 valeurs attendues que le banc ne rapporte pas, 937 sont portées par un
//  geste que le banc n'a pas pu JOUER, et 329 de celles-là tombent sur un MONDE
//  dont le motif dit « aucun Mitarbeiter désigné ». Une valeur manque parce que
//  le geste n'a pas été joué, et le geste n'a pas été joué parce que mon
//  adaptateur ne reconnaissait pas l'homme sous l'écriture employée.
//  `maDes` ne lisait que `eingabe.maId` ; ces témoins tiennent les formes que
//  le Drehbuch emploie réellement, et le dernier tient la frontière.
describe("LAUF 4 · banc · l'homme que le geste désigne", () => {
  const ctx = () => ({ tag: "2026-11-26", akteur: { profil: "gf", konto: "p-rolle-gf", name: "VT2609 GF", drole: "chefin" } });

  const essai = async (eingabe) => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    return argumenteBauen("sonstigeAntraegeRepository.antragStellen", { typ: "vorschuss", betrag: 100, ...eingabe }, ctx());
  };

  it("① les écritures que le Drehbuch emploie sont toutes reconnues", async () => {
    // Le nom de champ de la maison, et non le mien.
    expect((await essai({ mitarbeiterId: "m02" })).monde).toBeUndefined();
    // Le code et le nom, ensemble ou séparés.
    expect((await essai({ mitarbeiter: "M10 Tobias Reim" })).monde).toBeUndefined();
    expect((await essai({ name: "Camille Perrin" })).monde).toBeUndefined();
    // Le COMPTE là où la porte attend la personne.
    expect((await essai({ maId: "p-vt2609-m03" })).monde).toBeUndefined();
    // Et l'homme incrusté dans l'identifiant de l'enregistrement visé.
    expect((await essai({ id: "vt2609-av-m01-vorschuss" })).monde).toBeUndefined();
  });

  it("② chaque écriture désigne LE BON homme, et pas n'importe lequel", async () => {
    const un = await essai({ mitarbeiterId: "m02" });
    const autre = await essai({ maId: "p-vt2609-m03" });
    expect(un.objekt.maId).toBe("m02");
    expect(autre.objekt.maId).toBe("m03");
    expect((await essai({ id: "vt2609-av-m01-vorschuss" })).objekt.maId).toBe("m01");
  });

  it("③ un geste qui ne désigne personne est INJOUABLE : l'acteur ne se substitue pas", async () => {
    // L'acteur de la session est la GF, qui n'est pas un Mitarbeiter : un geste
    // qui ne nomme personne ne doit pas se faire jouer « sur la GF » faute de
    // mieux. Inventer l'homme serait pire que refuser le geste. CELA N'A PAS
    // CHANGÉ — seule la CLASSE a changé, le 14.10.2026 : ce refus disait MONDE,
    // et c'était mettre au compte du monde ce qui est au compte de l'auteur du
    // geste. Le monde ne manque de rien quand personne n'a rien demandé.
    const r = await essai({ basis: { art: "rest", tabelle: "app_state" } });
    expect(r.monde).toBeUndefined();
    expect(r.unspielbar).toMatch(/ne désigne aucun Mitarbeiter/);
    expect(r.args).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  UN ÉCRAN QUI TIENT PLUSIEURS VUES SE LIT PAR SON ANCRE (13.10.2026)
// ------------------------------------------------------------
//  Trouvé en instruisant les 32 entrées nulles de mes preuves : la plus grosse
//  famille cherchait les HEURES D'UN BÜROTAG dans le registre des ABZÜGE. Le
//  geste disait pourtant où regarder — `schirm: "lohnauto"`,
//  `anker: "lohn-buero-eintragen"` — et ma réduction de nom gardait l'écran en
//  jetant l'ancre. 76 relectures emploient une ancre `lohn-buero-*` sur
//  `lohnauto`, et 35 de plus l'écrivent « lohnauto › Büro ».
describe("LAUF 4 · banc · l'ancre dit quelle vue d'un écran lire", () => {
  const ctx = { tag: "2026-11-26", akteur: { profil: "lohn", konto: "p-rolle-lohn" }, geste: { eingabe: {} } };

  it("① une ancre Büro mène au registre du Büro, pas à celui des Abzüge", async () => {
    const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    const r = await LESER.lohnauto({ profil: "lohn", schirm: "lohnauto",
      anker: "lohn-buero-eintragen", wert: "08:00-12:00", ref: { maId: "m01", datum: "2026-11-26" } }, ctx);
    // Le motif NOMME le registre consulté : c'est lui qui prouve le routage.
    expect(r.motif || "").not.toMatch(/registre des Abzüge/);
    if (!r.gefunden) expect(r.motif).toMatch(/Büro/);
  });

  it("② une ancre d'Abzüge lit bien les Abzüge", async () => {
    const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    const r = await LESER.lohnauto({ profil: "lohn", schirm: "lohnauto",
      anker: "lohn-abzuege-vorschuss", wert: "300,00 €", ref: { maId: "m01", monat: "2026-11" } }, ctx);
    if (!r.gefunden) expect(r.motif).toMatch(/registre des Abzüge/);
  });
});

// ------------------------------------------------------------
//  LA RÉPONSE DU BUREAU : TROIS ARGUMENTS, PAS UN OBJET (13.10.2026)
// ------------------------------------------------------------
//  Troisième défaut de mes instruments cette nuit, et l'app est innocente dans
//  les trois cas. `dispoSenden(konvId, msg, { drole, … })` prend TROIS
//  arguments et son troisième est DÉSTRUCTURÉ, donc ma lecture de signature
//  déclinait et le dernier repli passait un seul objet fusionné : `konvId`
//  devenait l'objet entier, `drole` restait undefined, et la porte tombait sur
//  la matrice du plan en rendant `keinRecht` — un refus qui ne parlait ni de la
//  Lohn ni de l'Abteilung.
//
//  Ces témoins suivent la chaîne que M7 a prouvée, avec des fonctions pures :
//  l'identifiant que l'adaptateur bâtit doit être RECONNU comme fil
//  d'Abteilung, et le droit doit s'y lire.
describe("LAUF 4 · banc · la réponse du bureau au Mitarbeiter", () => {
  const ctxLohn = () => ({ tag: "2026-12-16", geste: { id: "essai" },
    akteur: { profil: "lohn", konto: "p-rolle-lohn", name: "VT2609 Lohn · Sabine Krug", drole: "lohn" } });

  it("① l'adaptateur passe TROIS arguments, et le troisième porte le rôle", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("chatRepository.dispoSenden",
      { faden: "Abteilung Lohnbuchhaltung, fil de Jonas Weber (M01)", text: "Ja: 300,00 € verrechnet." }, ctxLohn());
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(3);
    expect(typeof r.args[0]).toBe("string");
    expect(r.args[2]).toMatchObject({ drole: "lohn" });
  });

  it("② l'identifiant bâti est RECONNU comme fil d'Abteilung, et le droit s'y lit", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { istAbteilungFaden, abteilungAusKonvId, darfAbteilungChat } = await import("../../modules/chat/logic.js");
    const r = await argumenteBauen("chatRepository.dispoSenden",
      { faden: "Abteilung Lohnbuchhaltung, fil de Jonas Weber (M01)", text: "essai" }, ctxLohn());
    const konvId = r.args[0];
    // LE POINT : un objet fusionné échouait ici, parce que ce sont des tests de
    // PRÉFIXE sur une chaîne.
    expect(istAbteilungFaden(konvId)).toBe(true);
    expect(abteilungAusKonvId(konvId)).toMatchObject({ abteilungId: "lohn" });
    // Et le droit que la porte lira est accordé : la règle du 12.09 tient.
    expect(darfAbteilungChat("lohn", "lohn")).toBe(true);
  });

  it("③ l'Abteilung vient du fil quand il la nomme, du rôle sinon", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const ctxEl = { ...ctxLohn(), akteur: { profil: "einsatzleiter", konto: "p-rolle-el", name: "VT2609 Einsatzleitung · Marek Wolf", drole: "einsatzleiter" } };
    // Le fil ne nomme que l'homme et le libellé « Einsatzleitung ».
    const r = await argumenteBauen("chatRepository.dispoSenden", { faden: "Tobias Reim · Einsatzleitung", text: "essai" }, ctxEl);
    expect(r.objekt.abteilung).toBe("einsatzleitung");
    expect(r.objekt.person).toMatch(/Tobias Reim/);
  });

  it("④ un fil qui ne nomme personne est injouable, et le DIT", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("chatRepository.dispoSenden", { faden: "un fil sans personne", text: "essai" }, ctxLohn());
    expect(r.unspielbar).toMatch(/ne nomme aucun homme connu/);
  });
});

// ------------------------------------------------------------
//  LA FAMILLE DU FIL DE CHAT, ET POURQUOI UNE FAMILLE (14.10.2026, K2 reprise)
// ------------------------------------------------------------
//  La fenêtre précédente avait posé l'entrée de `dispoSenden` et nommé d'avance
//  ce que sa passe ne mesurait PAS : ses sœurs restaient dans le repli par
//  objet. Mesuré ici en EXÉCUTANT `parameterNamen` sur les portes réelles :
//  les quatre portes de fil (`alsGelesen`, `archivieren`, `reaktivieren`,
//  `lesungZuruecknehmen`) sont des ENVELOPPES (`mitWache` rend `(...a) => …`),
//  donc la lecture de signature décline et le joueur passait UN SEUL OBJET
//  FUSIONNÉ.
//
//  CE QUE ÇA FABRIQUAIT, et c'est pire qu'un refus : `konvId` devenait l'OBJET
//  ENTIER. `archivieren` teste `if (!konvId)` — un objet est vrai — puis écrit
//  sous `CHAT_KONV_KEY(objet)`, c'est-à-dire la clef `chat:konv:[object
//  Object]`. La porte rend `{ archiviertAm }`, donc « ok », et le fil visé
//  n'est pas archivé. UN FAUX VERT, exactement la famille que ce lot passe ses
//  nuits à retirer.
//
//  POURQUOI UNE FAMILLE ET NON QUATRE ENTRÉES. Les quatre portes partagent une
//  seule règle — LE FIL EST EN PREMIÈRE POSITION — et ne diffèrent que par ce
//  qui suit. Vingt entrées identiques sont vingt occasions de divergence ; une
//  fabrique de famille n'en est qu'une. Et la phrase qui va avec : une famille
//  déclarée close se réouvre si sa règle n'est pas dans une garde — c'est
//  l'entrée de `dispoSenden` qui l'a prouvé en laissant trois sœurs dehors.
describe("LAUF 4 · banc · la famille du fil de chat, en première position", () => {
  const ctx = () => ({ tag: "2026-12-05", geste: { id: "essai-famille", uhr: "2026-12-05T09:00" },
    akteur: { profil: "lohn", konto: "p-rolle-lohn", name: "VT2609 Lohn · Sabine Krug", drole: "lohn" } });

  it("⓪ les quatre portes sont bien des ENVELOPPES : la signature ne se lit pas", async () => {
    const { parameterNamen, argumenteNachSignatur } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { chatRepository } = await import("../../modules/chat/repository.js");
    // C'est la CAUSE, mesurée et non supposée : sans elle la famille n'a pas
    // lieu d'être, et le jour où la maison rend ces signatures lisibles ce
    // témoin rougit pour le dire.
    for (const m of ["alsGelesen", "archivieren", "reaktivieren", "lesungZuruecknehmen"]) {
      expect(parameterNamen(chatRepository[m]), m).toBeNull();
      expect(argumenteNachSignatur(chatRepository[m], { konvId: "k1", michId: "m07" }, ctx()), m).toBeNull();
    }
  });

  it("① le fil part en PREMIÈRE position, et c'est une chaîne — jamais l'objet entier", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const [tor, eingabe] of [
      ["chatRepository.archivieren", { konvId: "a_lohn_jonas-weber", akteur: "Sabine Krug", drole: "lohn", grund: "affaire classée" }],
      ["chatRepository.reaktivieren", { konvId: "a_lohn_jonas-weber", akteur: "Sabine Krug", drole: "lohn" }],
      ["chatRepository.alsGelesen", { konvId: "b_23-11-29-11-26_b7", michId: "m07" }],
      ["chatRepository.lesungZuruecknehmen", { konvId: "b_23-11-29-11-26_b7", michId: "m07" }],
    ]) {
      const r = await argumenteBauen(tor, eingabe, ctx());
      expect(r.modus, tor).toBe("adaptateur");
      expect(typeof r.args[0], tor).toBe("string");
      expect(r.args[0], tor).toBe(eingabe.konvId);
      // La clef que la porte bâtira ne porte pas la trace d'un objet fusionné.
      expect(String(r.args[0]), tor).not.toMatch(/\[object Object\]/);
    }
  });

  it("② chaque porte reçoit CE QU'ELLE nomme après le fil, et rien d'autre", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const c = ctx();
    // archivieren(konvId, { akteur, drole, grund })
    const a = await argumenteBauen("chatRepository.archivieren",
      { konvId: "a_lohn_jonas-weber", akteur: "Sabine Krug", drole: "lohn", grund: "affaire classée" }, c);
    expect(a.args).toHaveLength(2);
    expect(a.args[1]).toMatchObject({ akteur: "Sabine Krug", drole: "lohn", grund: "affaire classée" });
    // reaktivieren(konvId, { akteur, drole, automatisch })
    const r = await argumenteBauen("chatRepository.reaktivieren",
      { konvId: "a_lohn_jonas-weber", akteur: "Sabine Krug", drole: "lohn" }, c);
    expect(r.args).toHaveLength(2);
    expect(r.args[1]).toMatchObject({ drole: "lohn" });
    expect(r.args[1].automatisch).toBe(false);
    // alsGelesen(konvId, michId, { kanal }) : le michId est une POSITION, pas un champ.
    const g = await argumenteBauen("chatRepository.alsGelesen",
      { konvId: "b_23-11-29-11-26_b7", michId: "m07" }, c);
    expect(g.args).toHaveLength(3);
    expect(g.args[1]).toBe("m07");
    // lesungZuruecknehmen(konvId, michId) : deux positions, pas d'objet d'options.
    const l = await argumenteBauen("chatRepository.lesungZuruecknehmen",
      { konvId: "b_23-11-29-11-26_b7", michId: "m07" }, c);
    expect(l.args).toHaveLength(2);
    expect(l.args[1]).toBe("m07");
  });

  it("③ la session ne remplace jamais ce que le geste écrit lui-même", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Le geste nomme Sabine Krug sous le rôle `mitarbeiter` (le témoin du
    // mauvais acteur) : l'adaptateur porte CE rôle à la porte, sinon le banc
    // fabriquerait lui-même le refus qu'il prétend mesurer.
    const r = await argumenteBauen("chatRepository.archivieren",
      { konvId: "a_lohn_jonas-weber", akteur: "Sabine Krug", drole: "mitarbeiter" }, ctx());
    expect(r.args[1]).toMatchObject({ drole: "mitarbeiter", akteur: "Sabine Krug" });
  });

  it("④ un geste qui ne nomme aucun fil est INJOUABLE, et le dit — jamais MONDE", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("chatRepository.archivieren", { akteur: "Sabine Krug", drole: "lohn" }, ctx());
    expect(r.unspielbar).toMatch(/ne nomme aucun fil/);
    expect(r.monde).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  LE CHECK-IN « ICH BIN VOR ORT » : SA CLEF, COMME L'ÉCRAN LA FRAPPE
// ------------------------------------------------------------
//  (14.10.2026, demandé par le POSEUR sur un constat de M4.)
//
//  CE QUE J'AI VÉRIFIÉ AVANT D'ÉCRIRE, parce que le constat tel qu'il m'est
//  arrivé disait « le banc ne lui donne JAMAIS sa clef » et que c'est FAUX :
//  exécuté, le repli par objet transmet `zuweisungRef` verbatim quand le geste
//  le porte. Le compte exact, au Drehbuch : sur 87 gestes `checkinBuchen`,
//  SIX le portent (les `#kontrolle`) et QUATRE-VINGT-UN ne le portent pas —
//  ils décrivent la Schicht en langue d'écran (`mitarbeiter`, `baustelle`,
//  `schicht`, `datum`). Le constat est donc juste sur le fond et faux sur le
//  mot : ce n'est pas « jamais », c'est « pour 81 gestes sur 87 ».
//
//  CE QUE ÇA FABRIQUE. La porte ne déstructure que
//  `{ zuweisungRef, mitarbeiterId, startIso, baustelle }` : les champs d'écran
//  tombent par terre, `zuweisungRef` vaut undefined, et la garde
//  `if (zuweisungRef && schonEingecheckt(...))` (antraege/repository.js:1443)
//  reste INERTE. Deux appels posent alors deux pointages — et la garde de
//  l'app est saine, elle n'a simplement jamais été interrogée.
//
//  LA CLEF SE FRAPPE COMME L'ÉCRAN LA FRAPPE, et pas autrement :
//  `${week.tag}:${e.block}:${e.tag}:${me.id}` (MaSonstigeAntraege.jsx:38), ce
//  qui est exactement la forme que les six gestes `#kontrolle` écrivent à la
//  main (« 23.11-29.11.26:0:3:m01 »). Aucun format inventé.
describe("LAUF 4 · banc · le check-in reçoit la clef que l'écran frappe", () => {
  // L'adaptateur interroge LE MONDE (il cherche la Schicht au plan) : ces
  // témoins repartent donc de l'instantané du 27.11, comme un jour repart de
  // la veille. Sans lui ils rendraient « aucune Schicht » et prouveraient
  // seulement que le monde est vide — ce que personne ne demande.
  beforeAll(async () => {
    await zustandSetzen(TAG2.ende);
    // On lit le plan PAR LA PORTE de l'app (`readWeek`), comme le banc le fait
    // lui-même : lire le magasin à la main, c'est relire la forme COMPRESSÉE
    // et conclure « absent » sur une semaine bien présente. Je m'y suis laissé
    // prendre une fois en instruisant ce correctif ; une fois suffit.
    const { weekEinsaetze } = await import("../../lib/woche.js");
    const { planungRepository } = await import("../../data/repositories/planung.js");
    const w = await planungRepository.readWeek("23.11-29.11.26");
    const e = weekEinsaetze(w).find((x) => x.name && x.baustelle && x.von && x.bis);
    if (!e) throw new Error("le monde de ce banc ne porte aucune Schicht : le témoin n'a rien à éprouver");
    const { isoDay, dayDate } = await import("../../lib/dates.js");
    REEL = { name: e.name, baustelle: e.baustelle, tag: e.tag, block: e.block,
      weekTag: "23.11-29.11.26", datum: isoDay(dayDate(w.monday, e.tag)) };
  }, 120000);

  // LE GESTE EST RÉEL, pris au Drehbuch : `2026-11-29|mitarbeiter|checkin-spaet|
  // B03-M10#stoerung`. C'est exactement l'un de ceux qui échouent aujourd'hui
  // (IDEMPOTENCE, « le geste rejoué change le monde »). Un témoin bâti sur un
  // geste inventé ne prouverait que mon imagination.
  // Le jour du ctx est celui de la Schicht tirée, et l'acteur est SON homme :
  // un check-in se joue sous le compte de celui qui pointe.
  const ctx = () => ({ tag: REEL.datum, geste: { id: "essai-checkin", uhr: `${REEL.datum}T07:40` },
    akteur: { profil: "mitarbeiter", konto: "p-essai", name: REEL.name, drole: "mitarbeiter", maId: null } });
  // LE GESTE EST BÂTI SUR UNE SCHICHT QUE LE MONDE PORTE VRAIMENT, tirée du
  // plan à l'exécution. Ce n'est pas circulaire : ce qu'on éprouve, c'est que
  // l'adaptateur frappe la clef DANS LA FORME DE L'ÉCRAN à partir de ce que le
  // monde donne. Écrire la Schicht en dur ferait d'un témoin d'adaptateur un
  // témoin de semis, et il rougirait le jour où le semis bouge.
  let REEL = null;
  const gesteReel = () => ({ mitarbeiter: REEL.name, baustelle: REEL.baustelle,
    datum: REEL.datum, geste: "📍 Ich bin vor Ort" });

  it("① un geste en langue d'écran reçoit QUAND MÊME sa clef, bâtie du monde", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen", gesteReel(), ctx());
    // Si l'adaptateur rend MONDE, le témoin le DIT au lieu de mourir sur un
    // `undefined[0]` illisible : un banc qui n'explique pas son rouge fait
    // perdre la demi-heure que j'ai perdue ici.
    if (r.monde || r.unspielbar) throw new Error(`l'adaptateur n'a pas bâti d'argument : ${JSON.stringify(r)}`);
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(1);
    const a = r.args[0];
    // La forme de l'écran : <semaine>:<bloc>:<jour>:<maId>, quatre morceaux.
    expect(a.zuweisungRef, "la clef doit être frappée").toBeTruthy();
    expect(String(a.zuweisungRef).split(":")).toHaveLength(4);
    // La clef finit par l'identifiant de l'homme, et l'objet le porte aussi.
    expect(String(a.zuweisungRef).split(":")[3]).toBe(a.mitarbeiterId);
    expect(a.mitarbeiterId).toBeTruthy();
    // Et elle commence par la SEMAINE, comme l'écran la frappe.
    expect(String(a.zuweisungRef)).toMatch(/^23\.11-29\.11\.26:/);
    expect(a.startIso).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(a.baustelle).toBeTruthy();
  });

  it("② le même geste rejoué frappe LA MÊME clef : c'est tout l'enjeu", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const un = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen", gesteReel(), ctx());
    const deux = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen", gesteReel(), ctx());
    // Une clef qui change au rejeu ne garderait rien : la garde de l'app
    // compare des `zuweisungRef`, pas des horodatages.
    expect(deux.args[0].zuweisungRef).toBe(un.args[0].zuweisungRef);
  });

  it("③ un geste qui PORTE déjà sa clef garde la SIENNE, jamais la mienne", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen",
      { zuweisungRef: "23.11-29.11.26:0:3:m01", mitarbeiterId: "m01",
        startIso: "2026-11-26T12:00:00.000Z", baustelle: "VT2609-B05 Darmstadt" },
      { ...ctx(), tag: "2026-11-26" });
    expect(r.args[0].zuweisungRef).toBe("23.11-29.11.26:0:3:m01");
    expect(r.args[0].startIso).toBe("2026-11-26T12:00:00.000Z");
  });

  it("④ l'objet passé à la porte ne porte QUE ses quatre champs", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen",
      { ...gesteReel(), basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } }, ctx());
    // `basis` est l'essai INTERDIT PAR LA BASE, pas une donnée de la porte :
    // le repli par objet le lui passait, et il n'avait rien à y faire.
    expect(Object.keys(r.args[0]).sort()).toEqual(["baustelle", "mitarbeiterId", "startIso", "zuweisungRef"]);
  });

  it("⑤ un geste dont le monde ne porte pas la Schicht est MONDE, et le dit", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen",
      { ...gesteReel(), baustelle: "VT2609-B99 Nulle part" }, ctx());
    expect(r.monde).toMatch(/aucune Schicht/);
  });

  // ⑥ LE TÉMOIN QUI MANQUAIT À ③ (relecture C.rel-k2, 07.11.2026, mutant M5) :
  // la clef de ③ est celle-là même que le monde frappe, donc un adaptateur qui
  // IGNORERAIT la clef du geste la rebâtirait identique et ③ resterait vert.
  // Ici, une clef qu'aucun monde ne frappe (bloc 9, homme inconnu), sur un geste
  // qui nomme aussi une Schicht réelle : seule la branche « le geste porte sa
  // clef » peut la rendre intacte.
  it("⑥ la clef du geste survit même quand le monde en frapperait une autre", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const sienne = `${REEL.weekTag}:9:${REEL.tag}:clef-du-geste`;
    const r = await argumenteBauen("sonstigeAntraegeRepository.checkinBuchen",
      { ...gesteReel(), zuweisungRef: sienne, startIso: "2026-11-26T12:00:00.000Z" }, ctx());
    expect(r.aufgeloest).toContainEqual(expect.objectContaining({ phrase: "le geste porte sa clef" }));
    expect(r.args[0].zuweisungRef).toBe(sienne);
    expect(r.objekt.zuweisungRef).toBe(sienne);
    expect(r.args[0].startIso).toBe("2026-11-26T12:00:00.000Z");
  });
});

// ------------------------------------------------------------
//  LA FAMILLE DE L'ABLAGE : ONZE PORTES, UNE SEULE RÈGLE (14.10.2026)
// ------------------------------------------------------------
//  Première famille des 47 portes exposées du relevé M7, prise dans l'ordre
//  qu'il a fixé : celle qui couvre le plus de gestes d'abord. Mesuré sur mes
//  propres preuves, `src/lib/dokument/ablage.js` en porte **85 lignes sur
//  11 portes** — la plus grande, et M7 la décrit « même forme partout ».
//
//  VÉRIFIÉ EN EXÉCUTANT, pas sur la foi du relevé : les onze signatures sont
//  `(id, { … } = {})` — deux positions dont la seconde est déstructurée, donc
//  `parameterNamen` décline et le joueur passait UN SEUL OBJET FUSIONNÉ. Le
//  premier argument devenait l'objet entier au lieu de l'identifiant du
//  document, et la porte cherchait une fiche nommée « [object Object] ».
//
//  UNE FABRIQUE, PAS ONZE ENTRÉES. La règle commune est « l'identifiant du
//  document est en première position » ; chaque porte ne déclare que les
//  champs de SON objet d'options, ceux que sa propre signature nomme. On ne
//  lui passe rien d'autre : `basis` est l'essai interdit par la base, pas une
//  donnée de la porte, et il n'a jamais eu à y entrer.
describe("LAUF 4 · banc · la famille de l'Ablage, l'identifiant en première position", () => {
  const ctx = () => ({ tag: "2026-12-03", geste: { id: "essai-ablage", uhr: "2026-12-03T09:00" },
    akteur: { profil: "einsatzleiter", konto: "p-rolle-el", name: "VT2609 Einsatzleitung · Marek Wolf",
      drole: "einsatzleiter", maId: null } });
  const PORTES = ["akzeptieren", "archivieren", "freigeben", "geoeffnet", "geteilt", "heruntergeladen",
    "korrekturAnfordern", "rueckgabe", "versionAnlegen", "zuordnen"];

  it("⓪ les onze portes sont bien exposées : leur signature ne se lit pas", async () => {
    const { parameterNamen, argumenteNachSignatur } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
    for (const m of [...PORTES, "speichern"]) {
      expect(typeof dokumentAblage[m], m).toBe("function");
      expect(parameterNamen(dokumentAblage[m]), m).toBeNull();
      expect(argumenteNachSignatur(dokumentAblage[m], { id: "d1" }, ctx()), m).toBeNull();
    }
  });

  it("① l'identifiant part en PREMIÈRE position, et c'est une chaîne", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const m of PORTES) {
      const r = await argumenteBauen(`dokumentAblage.${m}`,
        { id: "dok-vt2609-ln-b01-kw48", von: "Carla Ihde" }, ctx());
      expect(r.modus, m).toBe("adaptateur");
      expect(typeof r.args[0], m).toBe("string");
      expect(r.args[0], m).toBe("dok-vt2609-ln-b01-kw48");
      expect(String(r.args[0]), m).not.toMatch(/\[object Object\]/);
      expect(r.args, m).toHaveLength(2);
    }
  });

  it("② chaque porte ne reçoit QUE les champs que sa signature nomme", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const commun = { id: "d1", von: "Carla Ihde",
      basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } };
    // `archivieren(id, { grund, von })` : deux champs, et `basis` dehors.
    const a = await argumenteBauen("dokumentAblage.archivieren", { ...commun, grund: "classé" }, ctx());
    expect(Object.keys(a.args[1]).sort()).toEqual(["grund", "von"]);
    // `geoeffnet(id, { von, maId })`.
    const g = await argumenteBauen("dokumentAblage.geoeffnet", { ...commun, maId: "m01" }, ctx());
    expect(Object.keys(g.args[1]).sort()).toEqual(["maId", "von"]);
    // `heruntergeladen(id, { von })` : un seul champ.
    const h = await argumenteBauen("dokumentAblage.heruntergeladen", commun, ctx());
    expect(Object.keys(h.args[1])).toEqual(["von"]);
    // L'essai interdit par la base n'entre JAMAIS dans l'objet de la porte.
    for (const r of [a, g, h]) expect(r.args[1].basis).toBeUndefined();
  });

  it("③ `von` vient du geste quand il le nomme, de la session sinon", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const dit = await argumenteBauen("dokumentAblage.geteilt", { id: "d1", von: "Carla Ihde" }, ctx());
    expect(dit.args[1].von).toBe("Carla Ihde");
    const tait = await argumenteBauen("dokumentAblage.geteilt", { id: "d1" }, ctx());
    expect(tait.args[1].von).toBe("VT2609 Einsatzleitung · Marek Wolf");
  });

  it("④ un geste sans identifiant est INJOUABLE et le dit — jamais MONDE", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dokumentAblage.archivieren",
      { von: "Carla Ihde", basis: { art: "rest" } }, ctx());
    expect(r.unspielbar).toMatch(/ne nomme aucun document/);
    expect(r.monde).toBeUndefined();
  });

  it("⑤ `speichern` prend la FICHE, pas un identifiant : sa place est la même, sa nature non", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dokumentAblage.speichern",
      { dokument: { id: "d1", felder: { baustelle: "VT2609-B01" } }, von: "Carla Ihde" }, ctx());
    expect(r.modus).toBe("adaptateur");
    expect(r.args[0]).toMatchObject({ id: "d1" });
    expect(Object.keys(r.args[1])).toEqual(["von"]);
  });
});

// ------------------------------------------------------------
//  LA FAMILLE DU REGISTRE DE DOCUMENTS : NEUF PORTES (14.10.2026)
// ------------------------------------------------------------
//  Famille 2/14 du relevé M7, 54 lignes de preuve sur 9 portes. Toutes de la
//  forme `(premier, { von, jetzt, grund } = {})` — vérifié en exécutant.
//
//  CE QUI REND CETTE FAMILLE PLUS SÛRE QUE LES AUTRES, et c'est mesuré : CHAQUE
//  geste nomme son premier argument SOUS LE NOM MÊME DU PARAMÈTRE de la porte
//  (`fiche`, `fichen`, `wurzel`, `id`, `eingabe`, `liste`). Il n'y a donc rien
//  à deviner et rien à résoudre dans le monde : la fabrique n'a qu'à lire le
//  champ que la signature nomme. Quand le geste se tait, il est INJOUABLE et
//  le dit — on n'invente pas une fiche de registre.
describe("LAUF 4 · banc · la famille du registre de documents", () => {
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-reg", uhr: "2026-11-28T09:30" },
    akteur: { profil: "master", konto: "p-rolle-master", name: "Proprietaire", drole: "master", maId: null } });
  // (tor, nom du premier argument) — tel que la signature le nomme.
  const PORTES = [
    ["dokumentregisterRepository.ablegen", "fiche"],
    ["dokumentregisterRepository.ablegenViele", "fichen"],
    ["dokumentregisterRepository.ficheZuruecknehmen", "wurzel"],
    ["dokumentregisterZeigerRepository.zeigerSetzen", "eingabe"],
    ["dokumentregisterZeigerRepository.zeigerSetzenViele", "liste"],
    ["dokumentregisterZeigerRepository.zeigerSchliessen", "id"],
    ["dokumentregisterZeigerRepository.zeigerWiederOeffnen", "id"],
    ["dokumentregisterZeigerRepository.vorschlagBestaetigen", "id"],
    ["dokumentregisterZeigerRepository.vorschlagVerwerfen", "id"],
  ];
  const valeur = (nom) => (nom === "fichen" || nom === "liste"
    ? [{ wurzel: "dr:q:re:RE-1" }]
    : nom === "fiche" || nom === "eingabe" ? { wurzel: "dr:q:re:RE-1" } : "dr:q:re:RE-1");

  it("⓪ les neuf portes sont exposées : leur signature ne se lit pas", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const reg = await import("../../modules/datencenter/registerRepository.js");
    const objets = { dokumentregisterRepository: reg.dokumentregisterRepository,
      dokumentregisterZeigerRepository: reg.dokumentregisterZeigerRepository };
    for (const [tor] of PORTES) {
      const [o, m] = tor.split(".");
      expect(typeof objets[o][m], tor).toBe("function");
      expect(parameterNamen(objets[o][m]), tor).toBeNull();
    }
  });

  it("① le premier argument part SEUL en première position, dans sa nature", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const [tor, nom] of PORTES) {
      const v = valeur(nom);
      const r = await argumenteBauen(tor, { [nom]: v, von: "Proprietaire",
        basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } }, ctx());
      expect(r.modus, tor).toBe("adaptateur");
      expect(r.args, tor).toHaveLength(2);
      expect(r.args[0], tor).toEqual(v);
      // L'essai interdit par la base n'entre jamais dans l'objet de la porte.
      expect(r.args[1].basis, tor).toBeUndefined();
    }
  });

  it("② l'objet d'options ne porte que ce que la signature nomme", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // `vorschlagBestaetigen(id, { von, jetzt })` : pas de `grund`, même si le
    // geste en écrit un — la porte ne le nomme pas.
    const b = await argumenteBauen("dokumentregisterZeigerRepository.vorschlagBestaetigen",
      { id: "z1", von: "Proprietaire", jetzt: "2026-12-04T09:00:00.000Z", grund: "ignoré" }, ctx());
    expect(Object.keys(b.args[1]).sort()).toEqual(["jetzt", "von"]);
    // `vorschlagVerwerfen(id, { von, jetzt, grund })` : les trois.
    const v = await argumenteBauen("dokumentregisterZeigerRepository.vorschlagVerwerfen",
      { id: "z1", von: "Carla Ihde", jetzt: "2026-12-04T09:05:00.000Z", grund: "fausse" }, ctx());
    expect(Object.keys(v.args[1]).sort()).toEqual(["grund", "jetzt", "von"]);
    expect(v.args[1].grund).toBe("fausse");
  });

  it("③ `jetzt` n'est PAS inventé : il ne part que si le geste le nomme", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Sans `jetzt`, la porte garde SON défaut, qui lit l'horloge posée par le
    // joueur à l'heure du geste. Lui fabriquer un horodatage, ce serait le
    // banc qui daterait l'acte à la place de la maison.
    const r = await argumenteBauen("dokumentregisterZeigerRepository.zeigerSchliessen",
      { id: "z1", von: "Proprietaire" }, ctx());
    expect("jetzt" in r.args[1]).toBe(false);
    expect(r.args[1].von).toBe("Proprietaire");
  });

  it("④ `von` vient du geste, ou de la session quand il se tait", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dokumentregisterZeigerRepository.zeigerSchliessen", { id: "z1" }, ctx());
    expect(r.args[1].von).toBe("Proprietaire");
  });

  it("⑤ un geste qui ne porte pas son premier argument est INJOUABLE, et le NOMME", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dokumentregisterRepository.ablegen", { von: "Proprietaire" }, ctx());
    expect(r.unspielbar).toMatch(/ne nomme aucun/);
    expect(r.unspielbar).toMatch(/fiche/);
    expect(r.monde).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  LE COVOITURAGE : UN MODULE, TROIS FAMILLES (14.10.2026)
// ------------------------------------------------------------
//  Famille 3/14 du relevé M7 — et c'est elle qui met ma propre règle à
//  l'épreuve : « une famille se déclare par sa RÈGLE, jamais par son module ».
//  `fahrgemeinschaft/repository.js` porte SEPT portes exposées et TROIS formes
//  distinctes, vérifiées en lisant les signatures :
//
//    A · `({ … données }, akteur)` — speichern, stornoKaskade,
//        aktualitaetPruefen. Les données en un objet, l'acteur en SECOND.
//    B · `(id, { … } = {}, grund, akteur)` — empfangZurueckziehen,
//        mitfahrtAbsagen, fahrerWechseln. QUATRE positions.
//    C · `({ … }, akteur, { still } = {})` — melden. TROIS positions, dont
//        deux déstructurées.
//
//  Les traiter en UNE famille parce qu'elles partagent un fichier, ce serait
//  refaire la faute que je viens de corriger sur l'ordre des familles : le
//  module n'est pas la règle. Trois fabriques, donc, et chacune porte la
//  sienne.
//
//  ET UNE CHOSE QUI SE FAIT TOUTE SEULE, qu'il ne faut pas refaire ici : les
//  identifiants que ces gestes DÉCRIVENT en prose (« {id de la
//  Fahrgemeinschaft … } ») sont déjà résolus par `beschreibungenAufloesen`
//  AVANT que l'adaptateur les voie. L'adaptateur reçoit un identifiant réel,
//  ou le geste est injouable avant lui.
describe("LAUF 4 · banc · le covoiturage, un module et trois règles", () => {
  const ctx = () => ({ tag: "2026-11-27", geste: { id: "essai-fg", uhr: "2026-11-27T09:00" },
    akteur: { profil: "mitarbeiter", konto: "p-vt2609-m07", name: "Kamil Nowak",
      drole: "mitarbeiter", maId: "m07" } });

  it("⓪ les sept portes sont exposées : leur signature ne se lit pas", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const m = await import("../../modules/fahrgemeinschaft/repository.js");
    const paires = [
      [m.fahrgemeinschaftenRepository, ["aktualitaetPruefen", "empfangZurueckziehen", "fahrerWechseln",
        "mitfahrtAbsagen", "stornoKaskade"]],
      [m.fgProblemRepository, ["melden"]],
      [m.fgVorschlagRepository, ["speichern"]],
    ];
    for (const [o, ms] of paires) for (const n of ms) {
      expect(typeof o[n], n).toBe("function");
      expect(parameterNamen(o[n]), n).toBeNull();
    }
  });

  it("A① les données en UN objet, l'acteur en SECOND", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("fgVorschlagRepository.speichern",
      { datum: "2026-11-26", baustelle: "VT2609-B01 Frankfurt", vorschlaege: [{ uhrzeit: "13:00" }],
        akteur: "Camille Perrin", basis: { art: "rest" } }, ctx());
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(2);
    expect(Object.keys(r.args[0]).sort()).toEqual(["baustelle", "datum", "vorschlaege"]);
    // 05.11.2026 (banc 0c639d356) — L'ACTEUR EST CELUI DE LA SESSION D'ABORD :
    // à l'écran, c'est le compte connecté qui écrit ; le nom du geste n'est
    // plus qu'un repli quand la session n'en a pas.
    expect(r.args[1]).toBe("Kamil Nowak");
    const sansSession = await argumenteBauen("fgVorschlagRepository.speichern",
      { datum: "2026-11-26", baustelle: "VT2609-B01 Frankfurt", vorschlaege: [{ uhrzeit: "13:00" }],
        akteur: "Camille Perrin" }, { ...ctx(), akteur: null });
    expect(sansSession.args[1]).toBe("Camille Perrin");
    // `basis` n'entre pas dans l'objet de données.
    expect(r.args[0].basis).toBeUndefined();
  });

  it("A② `aktualitaetPruefen` reçoit son objet, que le geste emballe dans `daten`", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const daten = { datum: "2026-11-26", eintraege: [{ name: "Andrei Popescu" }], fahrzeuge: [] };
    const r = await argumenteBauen("fahrgemeinschaftenRepository.aktualitaetPruefen",
      { daten, akteur: "Marek Wolf" }, ctx());
    expect(r.args[0]).toMatchObject({ datum: "2026-11-26" });
    expect(r.args[0].eintraege).toHaveLength(1);
    expect(r.args[1]).toBe("Kamil Nowak");             // la session d'abord (05.11.2026)
  });

  it("B① l'identifiant, la personne, le motif, l'acteur — QUATRE positions", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const tor of ["fahrgemeinschaftenRepository.empfangZurueckziehen",
      "fahrgemeinschaftenRepository.mitfahrtAbsagen"]) {
      const r = await argumenteBauen(tor, { id: "fg-1", person: { maId: "m07", name: "Kamil Nowak" },
        grund: "empêché", akteur: "Kamil Nowak" }, ctx());
      expect(r.args, tor).toHaveLength(4);
      expect(r.args[0], tor).toBe("fg-1");
      expect(r.args[1], tor).toEqual({ maId: "m07", name: "Kamil Nowak" });
      expect(r.args[2], tor).toBe("empêché");
      expect(r.args[3], tor).toBe("Kamil Nowak");
    }
  });

  it("B② la personne vient du geste, ou de la SESSION quand il se tait", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("fahrgemeinschaftenRepository.mitfahrtAbsagen",
      { id: "fg-1", grund: "" }, ctx());
    // À l'écran, c'est l'homme connecté qui annule SA mitfahrt.
    expect(r.args[1]).toMatchObject({ maId: "m07" });
    expect(r.args[3]).toBe("Kamil Nowak");
  });

  it("C① `melden` : les données, l'acteur, puis SES options", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("fgProblemRepository.melden",
      { fgId: "fg-1", typ: "sonstiges", text: "Treffpunkt introuvable", akteur: "Burak Şahin" }, ctx());
    expect(r.args).toHaveLength(3);
    expect(Object.keys(r.args[0]).sort()).toEqual(["fgId", "text", "typ"]);
    expect(r.args[1]).toBe("Burak Şahin");
    expect(r.args[2]).toEqual({ still: false });
  });

  it("⑤ un geste sans son identifiant est INJOUABLE et le NOMME", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("fahrgemeinschaftenRepository.mitfahrtAbsagen",
      { grund: "", akteur: "Kamil Nowak" }, ctx());
    expect(r.unspielbar).toMatch(/ne nomme aucun/);
    expect(r.monde).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  LE LOGEMENT : UN MODULE, DEUX RÈGLES (14.10.2026)
// ------------------------------------------------------------
//  Famille 4/14 du relevé M7, classée PAR MESURE et non par impression :
//  3 portes, 20 lignes de preuve en `modus: "objet"` sur les 28 jours
//  (`objet-exposition.mjs`, l'instrument de K8, croisé au relevé par
//  FICHIER). Deux règles, lues à la signature :
//
//    D · `(id, { … }, akteur)` — belegen (repository.js:253),
//        zahlungErfassen (:478). La maison, la chose, l'acteur.
//    A · `({ … }, akteur)`     — tagSetzen (:428). La forme de la maison,
//        déjà outillée par `datenTor` chez le covoiturage.
//
//  CE QUE CETTE FAMILLE APPREND, ET QUI VAUT POUR LES DIX QUI SUIVENT : le
//  Drehbuch écrit CHAQUE porte sous DEUX formes selon le corpus. Le corpus de
//  contrôle porte les arguments de la porte (`id`, `belegung: {…}`) ; la
//  recette d'écran décrit l'acte en mots de métier (`unterkunft` par son NOM,
//  `mitarbeiter: "M05"`), parce qu'à l'écran personne ne tape un identifiant.
//  Servir une seule des deux formes laisse l'autre au repli « objet fusionné ».
//
//  ET LE POINT QUI COMPTE POUR LA MESURE : cinq gestes deviennent INJOUABLES.
//  Trois recettes d'écran de `belegen` et deux de `zahlungErfassen` ne nomment
//  ni le début du séjour (`von`) ni le montant (`betrag`). Elles tombaient en
//  « refus » — la porte jetait « Beginn (von) ist Pflicht. » — contre un « ok »
//  attendu : un FAIL que le banc fabriquait lui-même. L'app n'a pas changé ;
//  le banc a cessé de mentir, et le motif nomme désormais le champ qui manque.
describe("LAUF 4 · banc · le logement, un module et deux règles", () => {
  const HAEUSER = [
    { id: "vt2609-uk-01", name: "VT2609-U01 Mannheim", plaetze: 6, kostenMonat: 900 },
    { id: "vt2609-uk-02", name: "VT2609-U02 Karlsruhe", plaetze: 4, kostenMonat: 600 },
    { id: "vt2609-uk-03", name: "VT2609-U03 Saarbrücken", plaetze: 4, kostenMonat: 700 },
  ];
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-uk", uhr: "2026-11-28T10:00" },
    akteur: { profil: "unterkunft", konto: "p-rolle-unterkunft", name: "Rita Falk",
      drole: "unterkunft", maId: null } });

  beforeAll(async () => {
    const z = await zustandNehmen();
    await zustandSetzen({ ...z, mem: { ...z.mem, "state:unterkunft": { unterkuenfte: HAEUSER } } });
  });

  it("⓪ les trois portes sont exposées : leur signature ne se lit pas", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const m = await import("../../modules/unterkunft/repository.js");
    for (const n of ["belegen", "tagSetzen", "zahlungErfassen"]) {
      expect(typeof m.unterkunftRepository[n], n).toBe("function");
      expect(parameterNamen(m.unterkunftRepository[n]), n).toBeNull();
    }
  });

  it("D① la maison, la chose SOUS SON ENVELOPPE, l'acteur — la forme du contrôle", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunftRepository.belegen",
      { id: "vt2609-uk-02", belegung: { maId: "m05", name: "Lukas Brandt", von: "2026-11-30",
        bis: "2026-12-04", bett: "B7" }, akteur: "Rita Falk",
        basis: { art: "rest", tabelle: "app_state", methode: "PATCH" } }, ctx());
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(3);
    expect(r.args[0]).toBe("vt2609-uk-02");
    // 18.10.2026 · lot D — la chose porte AUSSI la clef du formulaire
    // (`mitRuf`, règle 19) : l'écran la frappe toujours, le banc la frappe
    // comme lui, par le geste. Sans elle, le rejeu doublait la Belegung.
    expect(r.args[1]).toEqual({ maId: "m05", name: "Lukas Brandt", von: "2026-11-30",
      bis: "2026-12-04", bett: "B7", clientRequestId: "lauf4:essai-uk" });
    expect(r.args[2]).toBe("Rita Falk");
    // L'essai interdit par la base n'entre jamais dans l'objet de la porte.
    expect(r.args[1].basis).toBeUndefined();
  });

  it("D② la maison par son NOM et l'homme par son code — la forme de l'écran", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunftRepository.belegen",
      { unterkunft: "VT2609-U01 Mannheim", bett: "M16", mitarbeiter: "M10 Tobias Reim",
        von: "2026-12-14", bis: "2026-12-18" }, ctx());
    expect(r.args[0]).toBe("vt2609-uk-01");
    expect(r.args[1]).toMatchObject({ maId: "m10", bett: "M16", von: "2026-12-14", bis: "2026-12-18" });
    // L'inférence est ÉCRITE dans la preuve : un relecteur doit savoir sur
    // quelle phrase le banc a choisi cette maison. Elle était ÉCRASÉE par la
    // résolution des phrases (argumenteBauen) ; les deux traces cohabitent.
    expect(r.aufgeloest.map((x) => x.phrase).join(" ")).toMatch(/VT2609-U01 Mannheim/);
    expect(r.aufgeloest.at(-1).gewaehlt).toBe("vt2609-uk-01");
  });

  it("D③ un geste qui ne nomme pas `von` est INJOUABLE, et le motif NOMME le champ", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunftRepository.belegen",
      { datum: "2026-11-26", unterkunft: "VT2609-U01 Mannheim", mitarbeiter: "M01",
        monat: "2026-11", text: "VT2609 · Unterkünfte › Loger quelqu'un" }, ctx());
    expect(r.unspielbar).toMatch(/von/);
    expect(r.monde).toBeUndefined();
    expect(r.args).toBeUndefined();
    // Le banc n'invente PAS le début du séjour à partir de `datum` : ce serait
    // lui, et non la maison, qui daterait l'entrée dans le logement.
    expect(r.unspielbar).not.toMatch(/2026-11-26/);
  });

  it("D④ `zahlungErfassen` : son enveloppe, et le montant qu'on n'invente pas", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const ok = await argumenteBauen("unterkunftRepository.zahlungErfassen",
      { unterkunft: "VT2609-U03 Saarbrücken", monat: "2026-12", betrag: 700,
        bezahltAm: "2026-12-11", notiz: "Miete Dezember 2026" }, ctx());
    expect(ok.args[0]).toBe("vt2609-uk-03");
    // la clef du formulaire voyage aussi ici (lot D, `mitRuf`) : le rejeu du
    // banc ne doit plus encaisser deux fois ce qu'aucun doigt n'a payé deux fois
    expect(ok.args[1]).toEqual({ monat: "2026-12", betrag: 700, bezahltAm: "2026-12-11",
      notiz: "Miete Dezember 2026", clientRequestId: "lauf4:essai-uk" });
    const muet = await argumenteBauen("unterkunftRepository.zahlungErfassen",
      { datum: "2026-11-26", unterkunft: "VT2609-U01 Mannheim", mitarbeiter: "M01",
        monat: "2026-11", text: "VT2609 · Unterkünfte › Zahlung erfassen" }, ctx());
    expect(muet.unspielbar).toMatch(/betrag/);
    // Zéro EST un message, pas une absence : la porte doit le juger elle-même.
    const zero = await argumenteBauen("unterkunftRepository.zahlungErfassen",
      { id: "vt2609-uk-01", zahlung: { monat: "2026-11", betrag: 0 } }, ctx());
    expect(zero.args[1].betrag).toBe(0);
  });

  it("A① `tagSetzen` prend son objet en PREMIER, l'acteur en SECOND", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunftRepository.tagSetzen",
      { maId: null, name: "Tobias Reim", datum: "2026-11-27", unterkunftId: "vt2609-uk-02",
        akteur: "Einsatzleitung", basis: { art: "rest" } }, ctx());
    expect(r.args).toHaveLength(2);
    expect(Object.keys(r.args[0]).sort()).toEqual(["datum", "maId", "name", "unterkunftId"]);
    expect(r.args[0].unterkunftId).toBe("vt2609-uk-02");
    expect(r.args[1]).toBe("Einsatzleitung");
    // `unterkunftId: null` est le RETRAIT du jour, pas une donnée manquante.
    const retrait = await argumenteBauen("unterkunftRepository.tagSetzen",
      { maId: "m07", name: "Kamil Nowak", datum: "2026-12-02", unterkunftId: null }, ctx());
    expect(retrait.args[0].unterkunftId).toBeNull();
    expect(retrait.args[1]).toBe("Rita Falk");
  });

  it("⑤ nommer une maison que le parc ne porte pas est un MONDE, se taire est un INJOUABLE", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const inconnue = await argumenteBauen("unterkunftRepository.zahlungErfassen",
      { unterkunft: "VT2609-U09 Trier", monat: "2026-12", betrag: 100 }, ctx());
    expect(inconnue.monde).toMatch(/VT2609-U09 Trier/);
    expect(inconnue.unspielbar).toBeUndefined();
    const muette = await argumenteBauen("unterkunftRepository.zahlungErfassen",
      { monat: "2026-12", betrag: 100 }, ctx());
    expect(muette.unspielbar).toMatch(/ne nomme pas le logement/);
    expect(muette.monde).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  LE DÉPÔT D'UN EXPORT DE PAIE : UNE PORTE, TROIS FORMES (14.10.2026)
// ------------------------------------------------------------
//  Famille 5/14 du relevé M7, et la porte la plus exposée de tout le
//  périmètre restant : `lohnExportRepository.hinterlegen`, 18 lignes de preuve
//  en repli « objet fusionné » sur les 28 jours.
//
//  CE QUE LA SOURCE DIT, ET QUI CHANGE TOUT : cette porte NE LÈVE JAMAIS.
//  Sans `eintrag.typ` elle rend `null` et n'écrit rien (lohnexport.js:345).
//  Le repli lui passait l'eingabe entière comme pièce ; `typ` était absent,
//  donc la porte se taisait — et le banc, ne voyant aucune exception, écrivait
//  « ok ». SIX VERTS DU CORPUS DE CONTRÔLE ÉTAIENT DES VERTS OÙ RIEN N'AVAIT
//  ÉTÉ DÉPOSÉ. Pas un rouge faux : un VERT faux, le pire des deux.
//
//  Les neuf épreuves de droit du corpus `deckung` ne nomment aucune donnée, et
//  ce n'est pas un manque : « Einsatzleitung essaie la porte : refusé » est un
//  SONDAGE, muet par dessein. Les déclarer injouables perdrait neuf épreuves
//  qui passent, et pour rien : la garde juge le rôle avant le corps.
describe("LAUF 4 · banc · le dépôt d'un export de paie", () => {
  const ctx = (drole = "lohn") => ({ tag: "2026-12-04",
    geste: { id: "essai-lohnexport", uhr: "2026-12-04T11:00" },
    akteur: { profil: drole, konto: `p-rolle-${drole}`, name: "Nadia Keller", drole, maId: null } });

  it("⓪ la porte est exposée, et elle ne lève jamais : sans `typ` elle se tait", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const m = await import("../../modules/dateien/lohnexport.js");
    expect(typeof m.lohnExportRepository.hinterlegen).toBe("function");
    expect(parameterNamen(m.lohnExportRepository.hinterlegen)).toBeNull();
    // Le fait qui rendait le repli silencieux, vérifié EN L'EXÉCUTANT.
    await expect(m.lohnExportRepository.hinterlegen({ monat: "2026-11" },
      { akteur: "Nadia Keller", drole: "lohn" })).resolves.toBeNull();
  });

  it("① le geste qui PORTE sa pièce la passe telle quelle, l'acteur et le rôle à côté", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const eintrag = { monat: "2026-10", typ: "DATEV", art: "datev", modul: "Lohn-Monat",
      datei: "DATEV_Lohn_monat_2026-10.csv", personen: 15 };
    const r = await argumenteBauen("lohnExportRepository.hinterlegen",
      { eintrag, akteur: "Nadia Keller", drole: "lohn",
        basis: { art: "rest", tabelle: "app_state" } }, ctx());
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(2);
    expect(r.args[0]).toEqual(eintrag);
    expect(r.args[1]).toEqual({ akteur: "Nadia Keller", drole: "lohn" });
  });

  it("② le geste qui NOMME l'export fait bâtir sa pièce par la fabrique de l'app", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { lohnExportEintrag } = await import("../../modules/dateien/lohnexport.js");
    const r = await argumenteBauen("lohnExportRepository.hinterlegen",
      { format: "DATEV", monat: "2026-11" }, ctx());
    // Le banc ne compose RIEN : la pièce est celle que la maison fabrique.
    expect(r.args[0]).toEqual(lohnExportEintrag("datev", { modul: "", monat: "2026-11",
      mitarbeiter: "", datei: "" }, null));
    expect(r.args[0].typ).toBe("DATEV");
    expect(r.args[1]).toEqual({ akteur: "Nadia Keller", drole: "lohn" });
    expect(r.aufgeloest.at(-1).phrase).toMatch(/lohnExportEintrag/);
  });

  it("③ le format et le module se lisent dans le chemin d'écran que la recette décrit", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("lohnExportRepository.hinterlegen",
      { datum: "2026-11-26", monat: "2026-11", mitarbeiter: "M01",
        baustelle: "VT2609-B05 Darmstadt",
        text: "VT2609 · Lohn-Monat › Export PDF (Premium)" }, ctx());
    expect(r.args[0].typ).toBe("PDF");
    expect(r.args[0].modul).toBe("Lohn-Monat");
    expect(r.args[0].monat).toBe("2026-11");
    // Le bouton d'un écran de semaine 3 se lit de la même façon.
    const w3 = await argumenteBauen("lohnExportRepository.hinterlegen",
      { knopf: "Export DATEV", schirm: "Lohn-Monat Dezember 2026", monat: "2026-12",
        umfang: "décembre partiel" }, ctx());
    expect(w3.args[0].typ).toBe("DATEV");
    expect(w3.args[0].modul).toBe("Lohn-Monat");
  });

  it("④ un geste qui nomme PLUSIEURS formats est injouable : un geste, un bouton", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("lohnExportRepository.hinterlegen",
      { monat: "2026-11", mitarbeiter: "M07",
        text: "VT2609 · Lohn-Monat › Export (CSV / DATEV / PDF / Excel)" }, ctx());
    expect(r.unspielbar).toMatch(/formats à la fois/);
    expect(r.args).toBeUndefined();
    // Le banc ne choisit PAS laquelle des quatre pièces l'auteur voulait.
    for (const f of ["csv", "datev", "pdf", "excel"]) expect(r.unspielbar).toContain(f);
  });

  it("⑤ le SONDAGE DE DROIT est muet par dessein, et l'adaptateur ne l'avale pas", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("lohnExportRepository.hinterlegen",
      { basis: { art: "rest", tabelle: "app_state", filter: { key: "eq.state:lohnexporte" } } },
      ctx("einsatzleiter"));
    expect(r.unspielbar).toBeUndefined();
    expect(r.modus).toBe("sondage");
    // Et la garde prononce bien le refus de droit, pièce ou pas : vérifié en
    // l'exécutant, parce que c'est de cela que dépendent neuf épreuves.
    const { lohnExportRepository } = await import("../../modules/dateien/lohnexport.js");
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    try {
      // La garde lit la SESSION (torwache.js:68), pas le second argument :
      // c'est pour cela qu'une pièce nulle ne lui enlève rien.
      setVerlaufAkteur({ name: "Rita Falk", drole: "einsatzleiter" });
      await expect(lohnExportRepository.hinterlegen(null,
        { akteur: "Rita Falk", drole: "einsatzleiter" })).rejects.toThrow(/Keine Berechtigung/);
    } finally { setVerlaufAkteur(null); }
  });

  it("⑥ un mois sans format est injouable, et le motif NOMME les formats connus", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("lohnExportRepository.hinterlegen", { monat: "2026-11" }, ctx());
    expect(r.unspielbar).toMatch(/datev/);
    expect(r.unspielbar).toMatch(/aucun format/);
  });
});

// ------------------------------------------------------------
//  LE SONDAGE : UN GESTE QUI NE NOMME RIEN (14.10.2026)
// ------------------------------------------------------------
//  UNE PERTE SÈCHE QUE MES PROPRES ADAPTATEURS CREUSAIENT, et que ce banc
//  empêche de revenir. 405 gestes du Drehbuch ne portent QUE leur `basis` :
//  386 du corpus `deckung` (« Einsatzleitung essaie telle porte : refusé »,
//  tous attendant un refus) et 19 portes de migration qui ne prennent aucun
//  argument. L'absence de donnée n'y est pas un manque : c'est le geste.
//
//  Un adaptateur, lui, cherche son premier argument, ne le trouve pas, et
//  déclare le geste INJOUABLE — ou va le chercher dans le monde et rend
//  MONDE. Mesuré avant correction : 66 sondages de droit perdus sur 28 portes
//  déjà adaptées. Plus une porte recevait un adaptateur, plus la couverture
//  des droits se vidait : LE PROGRÈS DÉTRUISAIT LA MESURE.
//
//  La garde n'a besoin d'aucun argument : elle lit la SESSION (torwache.js:68)
//  et refuse avant le corps. Le banc passe donc ce que le geste porte — rien.
describe("LAUF 4 · banc · le sondage de droit d'un geste muet", () => {
  const ctx = () => ({ tag: "2026-12-04", geste: { id: "sondage", uhr: "2026-12-04T09:00" },
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter", name: "Rita Falk",
      drole: "einsatzleiter", maId: null } });
  // Une porte par famille déjà posée, plus celles d'autres lots : le sondage
  // ne doit dépendre d'aucune d'elles.
  const PORTES = ["dokumentAblage.archivieren", "dokumentregisterZeigerRepository.vorschlagBestaetigen",
    "fahrgemeinschaftenRepository.empfangZurueckziehen", "fgProblemRepository.melden",
    "lohnExportRepository.hinterlegen", "unterkunftRepository.belegen",
    "lohnKlaerungRepository.anlegen", "bestaetigungRepository.antwort",
    "planungRepository.writeWeek", "materialRepository.bewegungBuchen"];

  it("① un geste qui ne porte que sa `basis` reste JOUABLE sur toute porte adaptée", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const tor of PORTES) {
      const r = await argumenteBauen(tor, { basis: { art: "rest", tabelle: "app_state" } }, ctx());
      expect(r.unspielbar, tor).toBeUndefined();
      expect(r.monde, tor).toBeUndefined();
      expect(r.modus, tor).toBe("sondage");
      expect(Array.isArray(r.args), tor).toBe(true);
    }
  });

  it("② le mode le DIT : un sondage muet n'est pas un appel « objet fusionné »", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const muet = await argumenteBauen("verwaltungRepository.standardTypenSicherstellen",
      { basis: { art: "rest" } }, ctx());
    expect(muet.modus).toBe("sondage");
    // Témoin contraire : dès que le geste NOMME quelque chose, il reprend son
    // chemin ordinaire — le sondage ne doit rien avaler d'autre.
    const parle = await argumenteBauen("unterkunftRepository.belegen",
      { id: "vt2609-uk-02", belegung: { von: "2026-11-30" } }, ctx());
    expect(parle.modus).toBe("adaptateur");
  });

  it("③ témoin de non-régression : AUCUN geste muet du Drehbuch n'est perdu", async () => {
    const { AUFRUFER, argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { readdirSync } = await import("node:fs");
    const perdus = [];
    let vus = 0;
    for (const f of readdirSync(DREHBUCH_DIR)) {
      if (!f.endsWith(".json")) continue;
      const j = JSON.parse(readFileSync(join(DREHBUCH_DIR, f), "utf8"));
      for (const g of (j.gesten || [])) {
        const tor = g.tor || g.gate;
        if (!tor || !AUFRUFER[tor]) continue;
        if (Object.keys(g.eingabe || {}).some((k) => k !== "basis")) continue;
        vus++;
        const r = await argumenteBauen(tor, g.eingabe || {}, ctx());
        if (r.unspielbar || r.monde) perdus.push(`${f} ${tor}`);
      }
    }
    expect(vus).toBeGreaterThan(50);
    expect(perdus).toEqual([]);
  }, 120000);
});

// ------------------------------------------------------------
//  LES FICHIERS D'UN CHANTIER : LA RÈGLE FAIT LA FAMILLE (14.10.2026)
// ------------------------------------------------------------
//  Famille 6/14 du relevé M7 : 2 portes, 18 lignes.
//  `baustelleArchivieren(stuecke, {wer,grund,drole,am})` et
//  `statusEntfernen(dateiIds, {wer,grund,drole})` portent EXACTEMENT la règle
//  du registre de documents — le premier argument sous son propre nom, puis
//  un objet d'options que la signature nomme. Même fabrique, donc, et c'est
//  la preuve de ma propre règle : c'est la RÈGLE qui fait la famille, pas le
//  module — ces deux portes vivent à trois modules de `registerRepository`.
//
//  ET `drole` N'EST PAS UN ORNEMENT ICI. `baustelleArchivieren` est HORS
//  GARDE par décision de la maison (dateien/repository.js:662 : la cascade de
//  fermeture d'un chantier). Son seul verrou est `darfDateien(drole)`, lu
//  dans le SECOND argument. Un banc qui passe `drole: ""` n'éprouve aucun
//  droit sur elle ; il le passe désormais, depuis la session, comme l'écran.
describe("LAUF 4 · banc · les fichiers d'un chantier", () => {
  const ctx = (drole = "verwaltung", name = "Petra Sommer") => ({ tag: "2026-11-29",
    geste: { id: "essai-dateien", uhr: "2026-11-29T14:00" },
    akteur: { profil: drole, konto: `p-rolle-${drole}`, name, drole, maId: null } });

  it("⓪ les deux portes sont exposées, et l'une est HORS GARDE par décision", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { dateienRepository } = await import("../../modules/dateien/repository.js");
    for (const n of ["baustelleArchivieren", "statusEntfernen"]) {
      expect(typeof dateienRepository[n], n).toBe("function");
      expect(parameterNamen(dateienRepository[n]), n).toBeNull();
    }
    // Le fait qui donne son sens à `drole`, lu dans la source et vérifié ici :
    // la cascade est hors garde, donc aucun refus de domaine ne viendra d'elle.
    const src = readFileSync("src/modules/dateien/repository.js", "utf8");
    expect(src).toMatch(/ohneWache:\s*\["statusSetzen",\s*"baustelleArchivieren"\]/);
  });

  it("① le premier argument sous SON nom, les options que la signature nomme", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const stuecke = [{ id: "foto:foto-1", dateiId: "foto-1", name: "Absperrung.jpg",
      kategorie: "foto", bezug: "VT2609-B03 Karlsruhe" }];
    const r = await argumenteBauen("dateienRepository.baustelleArchivieren",
      { stuecke, wer: "Marek Wolf", grund: "chantier fermé", drole: "verwaltung",
        am: "2026-11-28T18:00:00.000Z", basis: { art: "rest" } }, ctx());
    expect(r.modus).toBe("adaptateur");
    expect(r.args).toHaveLength(2);
    expect(r.args[0]).toEqual(stuecke);
    expect(r.args[1]).toEqual({ wer: "Marek Wolf", grund: "chantier fermé",
      drole: "verwaltung", am: "2026-11-28T18:00:00.000Z" });
    expect(r.args[1].basis).toBeUndefined();
  });

  it("② `wer` et `drole` viennent de la SESSION quand le geste se tait", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dateienRepository.statusEntfernen",
      { dateiIds: ["foto:f1", "f1"], grund: "" }, ctx("verwaltung", "Petra Sommer"));
    expect(r.args[0]).toEqual(["foto:f1", "f1"]);
    expect(r.args[1].wer).toBe("Petra Sommer");
    expect(r.args[1].drole).toBe("verwaltung");
    // `am` n'est PAS dans la signature de `statusEntfernen` : il n'y entre pas.
    expect(r.args[1].am).toBeUndefined();
  });

  it("③ la même fabrique sert le registre de documents sans changer d'un mot", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Témoin : la généralisation de la fabrique n'a pas déplacé `von`.
    const r = await argumenteBauen("dokumentregisterRepository.ablegen",
      { fiche: { wurzel: "dr:q:re:RE-1" } }, ctx("master", "Proprietaire"));
    expect(r.args[1].von).toBe("Proprietaire");
    expect(r.args[1].drole).toBeUndefined();
  });

  it("④ un geste sans son premier argument est INJOUABLE et le NOMME", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("dateienRepository.baustelleArchivieren",
      { wer: "Marek Wolf", grund: "chantier fermé" }, ctx());
    expect(r.unspielbar).toMatch(/stuecke/);
    expect(r.unspielbar).toMatch(/^Dateien :/);
  });
});

// ------------------------------------------------------------
//  LA CONDUITE DES CHANTIERS (famille 7/14, 14.10.2026)
// ------------------------------------------------------------
//  2 portes, 10 lignes, et AUCUNE fabrique neuve — la deuxième famille de
//  suite dans ce cas, ce qui dit que le fond du travail est fait :
//    A  · `adresseGeaendert({ alt, neu }, akteur)` — la règle du covoiturage.
//    D' · `antworten(fall, { bereich, wer, text, am }, akteur)` — la règle du
//         registre, avec une TROISIÈME position pour l'acteur.
describe("LAUF 4 · banc · la conduite des chantiers", () => {
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-es", uhr: "2026-11-28T09:00" },
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter", name: "Rita Falk",
      drole: "einsatzleiter", maId: null } });

  it("⓪ les deux portes sont exposées : leur signature ne se lit pas", async () => {
    const { parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const m = await import("../../modules/einsatzsteuerung/repository.js");
    expect(parameterNamen(m.distanzRepository.adresseGeaendert)).toBeNull();
    expect(parameterNamen(m.faelleRepository.antworten)).toBeNull();
  });

  it("A① l'ancienne et la nouvelle adresse en UN objet, l'acteur en second", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("distanzRepository.adresseGeaendert",
      { alt: "Im Hauptbahnhof, 60329 Frankfurt", neu: "Hauptbahnhof Süd, 60329 Frankfurt",
        akteur: "stammdaten", basis: { art: "rest" } }, ctx());
    expect(r.args).toHaveLength(2);
    expect(Object.keys(r.args[0]).sort()).toEqual(["alt", "neu"]);
    // 05.11.2026 (banc 0c639d356) — L'ACTEUR EST CELUI DE LA SESSION D'ABORD :
    // à l'écran, c'est le compte connecté qui écrit ; le nom du geste n'est
    // plus qu'un repli quand la session n'en a pas.
    // « stammdaten » est un rôle, pas une personne : la session le remplace.
    expect(r.args[1]).toBe("Rita Falk");
  });

  it("D'① le cas, ses options, PUIS l'acteur — trois positions", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const fall = { schluessel: "fall:unterkunft:vt2609-b05:2026-11-26",
      baustelle: "VT2609-B05 Darmstadt", datum: "2026-11-26", zielBereich: "unterkunft",
      status: "offen", antwort: [] };
    const r = await argumenteBauen("faelleRepository.antworten",
      { fall, bereich: "unterkunft", wer: "Rita Falk", text: "Zimmer frei ab Montag",
        am: "2026-11-26T18:00:00.000Z", akteur: "Rita Falk" }, ctx());
    expect(r.args).toHaveLength(3);
    expect(r.args[0]).toEqual(fall);
    expect(r.args[1]).toEqual({ bereich: "unterkunft", wer: "Rita Falk",
      text: "Zimmer frei ab Montag", am: "2026-11-26T18:00:00.000Z" });
    expect(r.args[2]).toBe("Rita Falk");
  });

  it("D'② `wer` vient de la session, mais ni `am` ni `bereich` ne s'inventent", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("faelleRepository.antworten",
      { fall: { schluessel: "fall:x" }, text: "ok" }, ctx());
    expect(r.args[1].wer).toBe("Rita Falk");
    // L'un date la réponse, l'autre dit À QUI elle s'adresse : le banc n'a
    // rien à dire sur ni l'un ni l'autre.
    expect(r.args[1].am).toBeUndefined();
    expect(r.args[1].bereich).toBeUndefined();
    expect(r.args[2]).toBe("Rita Falk");
  });

  it("③ un geste sans son cas est INJOUABLE et le NOMME", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("faelleRepository.antworten", { text: "ok" }, ctx());
    expect(r.unspielbar).toMatch(/fall/);
    expect(r.unspielbar).toMatch(/^Einsatzsteuerung :/);
  });
});

// ------------------------------------------------------------
//  LES HUIT DERNIÈRES FAMILLES DU RELEVÉ M7 (8 à 14/14, 14.10.2026)
// ------------------------------------------------------------
//  11 portes, 64 lignes, et PAS UNE RÈGLE NEUVE à deux exceptions près
//  (`konsolidieren` et `varianteAnnehmen`, seules de leur espèce dans tout le
//  relevé). Les cinq règles trouvées aux familles 1 à 7 couvrent le reste.
//
//  Ce que j'ai dû ajouter n'est pas une règle mais une VARIANTE D'ÉCRITURE du
//  Drehbuch : il emballe parfois l'objet d'options déjà tout fait (`optionen`,
//  `felder`) — d'où `huelle`, et la porte n'en sait rien.
describe("LAUF 4 · banc · les huit dernières familles du relevé", () => {
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-m7", uhr: "2026-11-28T10:00" },
    akteur: { profil: "master", konto: "p-rolle-master", name: "Proprietaire",
      drole: "master", maId: null } });

  it("⓪ les onze portes ont leur entrée, et plus aucune porte MESURÉE du relevé n'en manque", async () => {
    const { AUFRUFER } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const PORTES = ["aktenRepository.setzen", "aktenRepository.konsolidieren",
      "rueckRepository.erfassen", "datencenterRepository.unterlageAnfordern",
      "verwaltung.dokumentRegelSetzen", "baremRepository.wechseln", "klaerungRepository.fragen",
      "backup.backupWiederherstellen", "dokumentkatalogRepository.katalogBeobachten",
      "projekteRepository.nachtragErfassen", "projekteRepository.varianteSpeichern",
      "projekteRepository.varianteAnnehmen", "unterkunft.problemMelden"];
    for (const t of PORTES) expect(typeof AUFRUFER[t], t).toBe("function");
  });

  it("① l'objet d'options emballé (`optionen`, `felder`) arrive à plat chez la porte", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("aktenRepository.setzen",
      { register: { eintraege: [] }, optionen: { drole: "master", grund: "consolidation" } }, ctx());
    expect(r.args).toEqual([{ eintraege: [] },
      { drole: "master", schreibRechte: undefined, akteur: "Proprietaire", grund: "consolidation" }]);
    const v = await argumenteBauen("projekteRepository.varianteSpeichern",
      { projektId: "p1", felder: { option: "plan", grund: "", ergebnis: "machbar" },
        akteur: "Anne Vogel" }, ctx());
    expect(v.args).toEqual(["p1", { option: "plan", grund: "", ergebnis: "machbar" }, "Anne Vogel"]);
  });

  it("② `konsolidieren` : DEUX objets déstructurés, aucun nom simple", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const gruppe = { baustelle: "VT2609-B01 Frankfurt", namen: ["VT2609-B01 Frankfurt"] };
    const r = await argumenteBauen("aktenRepository.konsolidieren",
      { gruppe, kunde: "DB InfraGO · RB Mitte", jetzt: "2026-11-28T10:00:00.000Z",
        optionen: { drole: "master" } }, ctx());
    expect(r.args).toHaveLength(2);
    expect(r.args[0]).toEqual({ gruppe, kunde: "DB InfraGO · RB Mitte",
      jetzt: "2026-11-28T10:00:00.000Z" });
    expect(r.args[1].drole).toBe("master");
    expect(r.args[1].akteur).toBe("Proprietaire");
  });

  it("③ `varianteAnnehmen` : CINQ positions, deux déstructurées — la plus chargée du relevé", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("projekteRepository.varianteAnnehmen",
      { projektId: "p1", varianteId: "v1", felder: { bedingungen: ["200 ARB"], grund: "Kunde wartet" },
        optionen: { drole: "projektmanager" }, akteur: "Anne Vogel" }, ctx());
    expect(r.args).toHaveLength(5);
    expect(r.args.slice(0, 2)).toEqual(["p1", "v1"]);
    expect(r.args[2]).toEqual({ bedingungen: ["200 ARB"], grund: "Kunde wartet" });
    expect(r.args[3]).toBe("Anne Vogel");
    expect(r.args[4].drole).toBe("projektmanager");
    // Sans la seconde position, le geste est injouable et le motif la NOMME.
    const sans = await argumenteBauen("projekteRepository.varianteAnnehmen", { projektId: "p1" }, ctx());
    expect(sans.unspielbar).toMatch(/varianteId/);
  });

  it("④ `jetzt` ne se fabrique JAMAIS : sans lui la porte garde son horloge", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const [tor, e, champ] of [
      ["dokumentkatalogRepository.katalogBeobachten", { katalog: { version: "K2" } }, "jetzt"],
      ["verwaltung.dokumentRegelSetzen", { regel: "auch_fehlend" }, "jetzt"],
    ]) {
      const r = await argumenteBauen(tor, e, ctx());
      expect(r.args[1][champ], tor).toBeUndefined();
    }
    // Témoin : quand le geste le NOMME, il part.
    const r = await argumenteBauen("dokumentkatalogRepository.katalogBeobachten",
      { katalog: { version: "K2" }, jetzt: "2026-11-30T10:00:00.000Z" }, ctx());
    expect(r.args[1].jetzt).toBe("2026-11-30T10:00:00.000Z");
  });

  it("⑤ la 51ᵉ porte, celle que la mesure ne voyait pas, reçoit enfin son ACTEUR", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunft.problemMelden",
      { unterkunftId: "vt2609-uk-01", text: "Die Heizung fällt nachts aus.",
        akteur: "Camille Perrin", mitarbeiter: "M03" }, ctx());
    expect(r.args).toEqual([{ unterkunftId: "vt2609-uk-01", text: "Die Heizung fällt nachts aus." },
      "Camille Perrin"]);
    // Une maison NULLE est légitime : un homme sans logement attribué signale
    // quand même, et la porte l'accepte (unterkunft/repository.js:2042).
    const sansMaison = await argumenteBauen("unterkunft.problemMelden",
      { text: "Kein Schlüssel für die Haustür." }, ctx());
    expect(sansMaison.args[0].unterkunftId).toBeNull();
    expect(sansMaison.args[1]).toBe("Proprietaire");
    // Mais un signalement SANS TEXTE n'est pas un signalement : c'est le seul
    // champ que la porte exige (repository.js:2041).
    const muet = await argumenteBauen("unterkunft.problemMelden", { unterkunftId: "vt2609-uk-01" }, ctx());
    expect(muet.unspielbar).toMatch(/texte/);
  });

  it("⑥ témoin de couverture : plus une seule porte MESURÉE du relevé M7 sans entrée", async () => {
    const { AUFRUFER } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Les 51 portes nommées par RAPPORTS/CONSTAT-AUFRUFER-PORTES-EXPOSEES.md,
    // moins les deux que la mesure ne connaît pas (0 ligne jouée) :
    // `planungRepository.readWeek`, une LECTURE, et rien d'autre.
    const SANS_MESURE = ["planungRepository.readWeek"];
    const M7 = ["chatRepository.archivieren", "chatRepository.reaktivieren", "chatRepository.dispoSenden",
      "rueckRepository.erfassen", "dateienRepository.baustelleArchivieren",
      "dateienRepository.statusEntfernen", "lohnExportRepository.hinterlegen",
      "datencenterRepository.unterlageAnfordern", "dokumentkatalogRepository.katalogBeobachten",
      "dokumentregisterRepository.ablegen", "dokumentregisterRepository.ablegenViele",
      "dokumentregisterRepository.ficheZuruecknehmen",
      "dokumentregisterZeigerRepository.vorschlagBestaetigen",
      "dokumentregisterZeigerRepository.vorschlagVerwerfen",
      "dokumentregisterZeigerRepository.zeigerSchliessen",
      "dokumentregisterZeigerRepository.zeigerSetzen",
      "dokumentregisterZeigerRepository.zeigerSetzenViele",
      "dokumentregisterZeigerRepository.zeigerWiederOeffnen",
      "baremRepository.wechseln", "distanzRepository.adresseGeaendert", "faelleRepository.antworten",
      "fahrgemeinschaftenRepository.aktualitaetPruefen",
      "fahrgemeinschaftenRepository.empfangZurueckziehen",
      "fahrgemeinschaftenRepository.fahrerWechseln", "fahrgemeinschaftenRepository.mitfahrtAbsagen",
      "fahrgemeinschaftenRepository.stornoKaskade", "fgProblemRepository.melden",
      "fgVorschlagRepository.speichern", "backup.backupWiederherstellen",
      "dokumentAblage.akzeptieren", "dokumentAblage.archivieren", "dokumentAblage.freigeben",
      "dokumentAblage.geoeffnet", "dokumentAblage.geteilt", "dokumentAblage.heruntergeladen",
      "dokumentAblage.korrekturAnfordern", "dokumentAblage.rueckgabe", "dokumentAblage.speichern",
      "dokumentAblage.versionAnlegen", "dokumentAblage.zuordnen", "klaerungRepository.fragen",
      "aktenRepository.konsolidieren", "aktenRepository.setzen",
      "projekteRepository.nachtragErfassen", "projekteRepository.varianteAnnehmen",
      "projekteRepository.varianteSpeichern", "unterkunft.problemMelden",
      "unterkunftRepository.belegen", "unterkunftRepository.tagSetzen",
      "unterkunftRepository.zahlungErfassen", "verwaltung.dokumentRegelSetzen",
      "planungRepository.readWeek"];
    const manquantes = M7.filter((t) => !AUFRUFER[t] && !SANS_MESURE.includes(t));
    expect(manquantes).toEqual([]);
    expect(M7).toHaveLength(52);
  });
});

// ------------------------------------------------------------
//  DEUX CAUSES QUE L'OUTIL CONFONDAIT SOUS « MONDE » (classes I et M)
// ------------------------------------------------------------
//  « le geste ne désigne personne » et « le monde ne porte pas celui qu'il
//  désigne » sont DEUX causes, deux propriétaires et deux corrections. La
//  première revient à l'auteur du geste, la seconde au monde. Les ranger
//  toutes deux sous MONDE met au compte du monde ce qui est au compte du
//  Drehbuch — et c'est ce que mon propre outil faisait.
//
//  MESURÉ SUR LES 28 JOURS : des 286 verdicts MONDE prononcés par une porte,
//  105 disaient en clair « le geste ne nomme pas » (40 pour la pose d'une
//  Schicht, 29 pour une position de coûts, 18 pour un véhicule, 18 pour un
//  Mitarbeiter). LA CLASSE M EN ÉTAIT GONFLÉE D'UN TIERS, et K3 aurait
//  cherché dans le monde des objets que personne n'avait demandés.
describe("LAUF 4 · banc · le geste muet n'est pas un monde qui manque", () => {
  const sansHomme = () => ({ tag: "2026-11-27", geste: { id: "essai-cause", uhr: "2026-11-27T09:00" },
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter", name: "Rita Falk",
      drole: "einsatzleiter", maId: null } });

  it("① le geste qui ne désigne personne est INJOUABLE, pas un monde qui manque", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    for (const tor of ["planungRepository.writeWeek", "bueroRepository.eintragen",
      "abwesenheitTor.erfassen"]) {
      const r = await argumenteBauen(tor, { datum: "2026-11-27", von: "06:00" }, sansHomme());
      expect(r.monde, tor).toBeUndefined();
      expect(r.unspielbar, tor).toMatch(/ne désigne aucun Mitarbeiter/);
    }
  });

  it("② le geste qui désigne QUELQU'UN que le monde ne porte pas reste un MONDE", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("planungRepository.writeWeek",
      { maId: "m99", datum: "2026-11-27", baustelle: "VT2609-B01 Frankfurt" }, sansHomme());
    expect(r.unspielbar).toBeUndefined();
    expect(r.monde).toMatch(/m99/);
    expect(r.monde).toMatch(/dans le monde/);
  });

  it("③ le véhicule, la position de coûts et l'Aufgabe suivent la même règle", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const sansCout = await argumenteBauen("statistikRepository.zuordnungSetzen",
      { art: "manuell" }, sansHomme());
    expect(sansCout.unspielbar).toMatch(/ni id ni désignation/);
    expect(sansCout.monde).toBeUndefined();
    const sansAufgabe = await argumenteBauen("koordinationRepository.todoStatus",
      { status: "erledigt" }, sansHomme());
    expect(sansAufgabe.unspielbar).toMatch(/ni id ni titre/);
    expect(sansAufgabe.monde).toBeUndefined();
  });

  it("④ témoin : plus aucun motif de MONDE ne dit « le geste ne nomme pas »", async () => {
    const src = readFileSync("scripts/v10/lauf4/banc/aufrufer.mjs", "utf8");
    // On ne lit que les RETOURS, pas les commentaires qui racontent l'histoire.
    const retours = src.split("\n").filter((l) => /return\s*\{?\s*(monde|.*monde):/.test(l)
      && /monde:\s*[`"]/.test(l));
    const fautifs = retours.filter((l) => /ne nomme (pas|ni|aucun)|désigné"|absent du geste/.test(l));
    expect(fautifs).toEqual([]);
    expect(retours.length).toBeGreaterThan(10);
  });
});

// ------------------------------------------------------------
//  LA CLEF DU CAHIER N'EST PAS UN IDENTIFIANT DU MONDE (14.10.2026, suite)
// ------------------------------------------------------------
//  LES TÉMOINS DE LA FAMILLE 4 CI-DESSUS MONTENT UN MONDE FABRIQUÉ, où les
//  maisons portent les clefs du cahier (`vt2609-uk-01`). Le monde du BANC ne
//  les porte pas : il fait naître ses maisons PAR LA PORTE (`welt.js:260`),
//  qui frappe son propre identifiant. Les quatre maisons ont donc des uuid, et
//  les 58 citations du domaine qui nomment la clef tombaient en MONDE sur des
//  maisons bien présentes — un rouge de classe M que le banc fabriquait.
//
//  CES TÉMOINS JOUENT SUR LE MONDE RÉEL, celui de l'instantané du 27.11, et
//  c'est tout leur objet : un monde fabriqué ne peut pas montrer ce défaut.
//
//  ILS COUVRENT AUSSI LA QUATRIÈME PORTE DU RELEVÉ M7,
//  `unterkunftProblemMelden`, dont les 8 gestes ne mouraient pas dans le repli
//  « objet fusionné » : ils mouraient AVANT, à la résolution de la porte.
describe("LAUF 4 · banc · le logement sur le monde RÉEL, et sa quatrième porte", () => {
  let PARC = null;
  const hausNomme = (nom) => {
    const u = PARC.find((h) => h.name === nom);
    if (!u) throw new Error(`le parc du banc ne porte pas « ${nom} »`);
    return u;
  };
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-uk-reel", uhr: "2026-11-28T10:00" },
    akteur: { profil: "unterkunft", konto: "p-rolle-unterkunft", name: "Rita Falk",
      drole: "unterkunft", maId: null } });

  beforeAll(async () => {
    await zustandSetzen(TAG2.ende);
    const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
    PARC = await unterkunftRepository.liste();
    if (!PARC.length) throw new Error("le monde de ce banc ne porte aucun logement : le témoin n'a rien à éprouver");
  }, 120000);

  it("① la clef du cahier n'existe PAS au monde, et le monde déclare lui-même la paire", async () => {
    expect(PARC.some((h) => h.id === "vt2609-uk-01")).toBe(false);
    const { DATENSATZ } = await import("../vt2609/welt/welt.js");
    expect(DATENSATZ.unterkuenfte.find((u) => u.id === "vt2609-uk-01").name)
      .toBe("VT2609-U01 Mannheim");
    expect(PARC.some((h) => h.name === "VT2609-U01 Mannheim")).toBe(true);
  });

  it("② la clef se résout sur la maison VIVANTE, et la déduction s'écrit dans la preuve", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const belegung = { maId: "m05", name: "Lukas Brandt", von: "2026-11-30", bis: "2026-12-04", bett: "B7" };
    const r = await argumenteBauen("unterkunftRepository.belegen",
      { id: "vt2609-uk-02", belegung, akteur: "Rita Falk" }, ctx());
    expect(r.monde).toBeUndefined();
    expect(r.args[0]).toBe(hausNomme("VT2609-U02 Karlsruhe").id);
    expect(r.args[0]).not.toBe("vt2609-uk-02");
    // La trace de l'adaptateur vit dans `aufgeloest` à côté de celle des
    // phrases (une liste de { feld, phrase, gewaehlt }), et elle dit sur quoi
    // la maison a été choisie.
    const trace = r.aufgeloest.map((x) => x.phrase).join(" · ");
    expect(trace).toMatch(/vt2609-uk-02/);
    expect(trace).toMatch(/VT2609-U02 Karlsruhe/);
  });

  it("③ `tagSetzen` est la porte où l'erreur coûtait le plus cher", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Elle retire la journée de TOUTES les maisons sauf `unterkunftId`
    // (repository.js:443). Avec une clef qui ne désigne rien, elle sortait
    // l'homme de partout, vers rien, et sans lever.
    const r = await argumenteBauen("unterkunftRepository.tagSetzen",
      { maId: null, name: "Tobias Reim", datum: "2026-11-27", unterkunftId: "vt2609-uk-02",
        akteur: "Einsatzleitung" }, ctx());
    expect(r.args[0].unterkunftId).toBe(hausNomme("VT2609-U02 Karlsruhe").id);
    // Et `null` reste `null` : le retrait du jour n'est pas une maison à chercher.
    const retrait = await argumenteBauen("unterkunftRepository.tagSetzen",
      { maId: "m07", name: "Kamil Nowak", datum: "2026-12-02", unterkunftId: null }, ctx());
    expect(retrait.args[0].unterkunftId).toBeNull();
  });

  it("④ la quatrième porte du relevé M7 se TROUVE, préfixe fondu dans son nom", async () => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    const t = await torAufloesen("unterkunft.problemMelden");
    expect(t.datei).toBe("src/modules/unterkunft/repository.js");
    expect(t.methode).toBe("unterkunftProblemMelden");
    expect(typeof t.fn).toBe("function");
    expect(t.verschmolzen).toMatch(/unterkunftProblemMelden/);
  });

  it("⑤ la maison DÉCRITE en prose se résout sur son nom, et la phrase ne part jamais", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunft.problemMelden",
      { unterkunftId: "l'id de VT2609-U01 Mannheim, résolu par l'écran (uh.unterkunft.id, App.jsx:19637)",
        text: "Camille Perrin: Die Heizung in Zimmer 2 fällt nachts aus.",
        akteur: "Camille Perrin", mitarbeiter: "M03", monat: "2026-11" }, ctx());
    expect(r.unspielbar).toBeUndefined();
    expect(r.args).toHaveLength(2);
    expect(r.args[0].unterkunftId).toBe(hausNomme("VT2609-U01 Mannheim").id);
    expect(r.args[0].unterkunftId).not.toMatch(/résolu par l'écran/);
    expect(r.args[0].text).toMatch(/Heizung/);
    expect(r.args[1]).toBe("Camille Perrin");
    expect(r.aufgeloest.map((x) => x.phrase).join(" · ")).toMatch(/VT2609-U01 Mannheim/);
  });

  it("⑥ le geste du profil ne nomme pas sa maison : c'est CELLE OÙ L'HOMME DORT", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Le geste réel : 2026-12-01|mitarbeiter|unterkunft-problem|M09#v3, joué
    // sous p-vt2609-m09. À l'écran c'est « Profil › Meine Unterkunft » : la
    // maison vient de SON logement, et le monde la porte (welt.js:291).
    const sien = { tag: "2026-12-01", geste: { id: "essai-uk-profil", uhr: "2026-12-01T19:00" },
      akteur: { profil: "mitarbeiter", konto: "p-vt2609-m09", name: "Jonas Keller",
        drole: "mitarbeiter", maId: "m09" } };
    const r = await argumenteBauen("unterkunft.problemMelden",
      { text: "VT2609 · Heizung im Zimmer" }, sien);
    expect(r.monde).toBeUndefined();
    expect(r.args[0].unterkunftId).toBe(hausNomme("VT2609-U01 Mannheim").id);
    expect(r.aufgeloest.map((x) => x.phrase).join(" · ")).toMatch(/dort/);
  });

  it("⑦ sans texte c'est injouable ; sans logement la maison part à NULL, comme à l'écran", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const sansTexte = await argumenteBauen("unterkunft.problemMelden",
      { unterkunft: "VT2609-U01 Mannheim" }, ctx());
    expect(sansTexte.unspielbar).toMatch(/texte/);
    // Sous un compte de RÔLE, personne ne dort nulle part : l'écran passe
    // `null` (App.jsx:20039, `uh ? uh.unterkunft.id : null`) et la porte
    // l'accepte. Le banc fait DONC la même chose — ni MONDE, ni injouable.
    const sansLogement = await argumenteBauen("unterkunft.problemMelden",
      { text: "VT2609 · Heizung im Zimmer" }, ctx());
    expect(sansLogement.monde).toBeUndefined();
    expect(sansLogement.args[0].unterkunftId).toBeNull();
    expect(sansLogement.args[0].text).toMatch(/Heizung/);
  });

  it("⑧ et la phrase qui DÉCRIT la maison n'entre jamais au journal comme référence", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // C'était le vrai danger de cette porte : la porte n'exige que le texte
    // (repository.js:2041), donc elle AVALE n'importe quel `unterkunftId` et
    // l'écrit au Verlauf (`ref`). Une phrase de 90 signes y passait pour une
    // référence de maison, et le geste restait « ok ».
    const r = await argumenteBauen("unterkunft.problemMelden",
      { unterkunftId: "l'id de VT2609-U01 Mannheim, résolu par l'écran (uh.unterkunft.id, App.jsx:19637)",
        text: "essai", akteur: "Camille Perrin" }, ctx());
    expect(String(r.args[0].unterkunftId)).not.toMatch(/résolu|écran|App\.jsx/);
    expect(r.args[0].unterkunftId).toBe(hausNomme("VT2609-U01 Mannheim").id);
  });

  it("LA MESURE · les 30 gestes réels des quatre portes, sur le monde réel", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const PORTES = ["unterkunftRepository.belegen", "unterkunftRepository.tagSetzen",
      "unterkunftRepository.zahlungErfassen", "unterkunft.problemMelden"];
    const dreh = liesDrehbuch(DREHBUCH_DIR);
    const miens = dreh.gesten.filter((g) => PORTES.includes(g.tor)
      && !(g.banc && g.banc.spielbar === false) && !Array.isArray((g.eingabe || {}).aufruf));
    // 17.10.2026 (train 4, W1) : problemMelden a recu sa garde de vue
    // (maAnsichtSchreibrecht, le droit suit le FAIT viewAs). Le Drehbuch
    // porte son essai falscher-akteur (fait bascule, jouable au banc) et
    // declare son recht-entzogen INJOUABLE (la garde ne lit pas la
    // matrice, rien a retirer) : le compte des jouables etait alors 28.
    //
    //  ----------------------------------------------------------------
    //  RE-VISEE DU 24.10.2026 — 28 -> 30, PAR UN GAIN DE COUVERTURE.
    //  Ce nombre est une GARDE DE FORME : il ne mesure pas un
    //  comportement, il epingle un COMPTE, et un compte epingle se perime
    //  des que le generateur produit plus. Le lot GS③ de d2 corrige
    //  `kontrollen.mjs` sur deux points mesures : `ohne.RÜCKWEG.tor` est
    //  l'INVERSE et non le geste, et l'annotation `@rueckweg` de la source
    //  (`f.rueckweg`) est desormais LUE en plus de `ohne.RÜCKWEG` — elle ne
    //  l'etait pas, donc les portes qui ne portent QUE l'annotation ne
    //  recevaient AUCUN controle de retour.
    //
    //  DEUX de ces quatre portes etaient dans ce cas, et le Drehbuch porte
    //  maintenant leur controle de retour (mesure, pas suppose) :
    //    2026-11-28|unterkunft|ohne-r2|unterkunftRepository.belegen#kontrolle
    //    2026-11-28|unterkunft|ohne-r2|unterkunftRepository.zahlungErfassen#kontrolle
    //  Ce sont DEUX GESTES DE PLUS A JOUER, pas deux gestes de perdus : ces
    //  deux portes n'avaient pas de retour verifie, elles en ont un. Baisser
    //  ce nombre, ou le laisser rougir, rendrait la garde muette sur un
    //  gain. Le reste de la clause — adaptateur, objet, injouables, monde —
    //  n'est pas touche et juge les trente comme il jugeait les vingt-huit.
    //
    //  MESURE : 28 sur la base seule, 30 avec le lot GS③, les deux listes
    //  comparees nom par nom ; l'ecart est exactement ces deux ids.
    //  ----------------------------------------------------------------
    //  15.11.2026 · gel 41 (M6.DIAG, OUI M4 gtu2) — 30 → 29, SUIVI 1 POUR 1.
    //  La régénération des jours du gel (d940b27728) aligne le Drehbuch sur
    //  le registre : unterkunft.problemMelden perd ses gestes « ohne-s3 » et
    //  « ohne-r2 » (STALE VERSION/CAS gruen, RÜCKWEG jugé au passage) et gagne
    //  « veraltet ». Aucune des trois autres portes ne bouge.
    expect(miens).toHaveLength(29);
    const compte = { adaptateur: 0, objet: 0, injouable: [], monde: [] };
    for (const g of miens) {
      const c = { tag: g.tag || "2026-11-28", geste: g,
        akteur: { profil: "unterkunft", konto: "p-rolle-unterkunft", name: "Rita Falk",
          drole: "unterkunft", maId: null, ...(g.akteur || {}) } };
      const m = /^p-vt2609-(m\d+)$/.exec(c.akteur.konto || "");
      if (m) c.akteur.maId = m[1];
      const r = await argumenteBauen(g.tor, g.eingabe || {}, c);
      if (r.modus === "objet") compte.objet++; else compte.adaptateur++;
      if (r.unspielbar) compte.injouable.push(g.id);
      if (r.monde) compte.monde.push(`${g.id} · ${r.monde}`);
    }
    // Aucun ne tombe plus dans le repli qui passe tout en un seul argument,
    // et AUCUN ne manque plus au monde : les maisons sont toutes là.
    expect(compte.objet).toBe(0);
    //  RE-VISEE DU 24.10.2026, MEME CAUSE : 28 -> 30, les deux controles de
    //  retour que le lot GS③ fait naitre. Et c'est la MEILLEURE issue qu'on
    //  pouvait lire ici : les deux neufs passent par l'ADAPTATEUR (aucun ne
    //  tombe dans le repli a un seul argument, `compte.objet` reste 0) et
    //  aucun ne manque au monde (`compte.monde` reste vide). Deux gestes de
    //  plus, et pas un seul de plus a la peine.
    expect(compte.adaptateur).toBe(29);   // gel 41 (OUI M4 gtu2) : 30 → 29, même cause que la longueur ci-dessus
    expect(compte.monde).toEqual([]);
    // Les injouables sont ceux dont l'auteur n'a nommé ni la date ni le
    // montant : ce n'est pas au banc de les inventer. Toute autre valeur ici
    // veut dire que quelque chose a changé et doit être relu, pas remonté.
    expect(compte.injouable.sort()).toEqual([
      "2026-12-01|einsatzleiter|bett-doppelt|U01#v3",
      "2026-12-02|einsatzleiter|bett-konflikt|U03#v3",
    ]);
  }, 60000);
});

// ------------------------------------------------------------
//  LA CLEF DU CAHIER, PARTOUT OÙ ELLE PASSE (14.10.2026)
// ------------------------------------------------------------
//  La trouvaille est de la SECONDE fenêtre K2, et elle est juste : les gestes
//  nomment les maisons « vt2609-uk-01…04 » et aucune n'existe au monde —
//  `welt.js:260` les fait naître par la porte, qui frappe son propre `rid()`.
//  Elle a corrigé ses quatre adaptateurs. Ce banc-ci tient le RESTE : 138
//  gestes portent une clef de maison sur 24 portes, et VINGT n'ont aucun
//  adaptateur — le repli leur passait la clef morte, et elles levaient.
//
//  CE BANC MONTE LE MONDE RÉEL, PAS UN MONDE FABRIQUÉ. C'est la leçon de
//  l'épisode : mes témoins de la famille 4 semaient `state:unterkunft` avec
//  des ids ÉGAUX aux clefs du cahier, et c'est précisément pour cela qu'ils
//  ne pouvaient pas voir le défaut. Un témoin qui bâtit son monde ne prouve
//  que son propre monde. Celui-ci part de l'instantané du J0.
describe("LAUF 4 · banc · la clef du cahier n'est pas un identifiant du monde", () => {
  const J0 = join(LAUF4_DIR, "SCHNAPPSCHUSS-BANC-2026-11-25.json");
  const ctx = () => ({ tag: "2026-11-28", geste: { id: "essai-clef", uhr: "2026-11-28T10:00" },
    akteur: { profil: "unterkunft", konto: "p-rolle-unterkunft", name: "Rita Falk",
      drole: "unterkunft", maId: null } });
  let maisons = [];

  beforeAll(async () => {
    await zustandSetzen(schnappschussLesen(J0).zustand);
    const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
    maisons = await unterkunftRepository.liste();
  });

  it("⓪ la cause, lue dans le MONDE et non dans le code : aucune clef du cahier n'y est", () => {
    expect(maisons.length).toBeGreaterThanOrEqual(4);
    for (const u of maisons) expect(u.id, u.name).not.toMatch(/^vt2609-uk-\d+$/);
    // Et le témoin contraire, qui borne la correction : les véhicules et les
    // articles, eux, GARDENT la clef du cahier (`id: x.id || uid()`). Les
    // traduire serait casser ce qui marche.
    expect(maisons.some((u) => /^VT2609-U0\d /.test(String(u.name || "")))).toBe(true);
  });

  it("① une porte SANS adaptateur reçoit l'identifiant du monde, plus la clef morte", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // `unterkunftRepository.aendern(id, patch, akteur)` n'a pas d'adaptateur :
    // le repli lui passait « vt2609-uk-02 » et elle levait « Unterkunft nicht
    // gefunden » — un refus que le BANC fabriquait, contre un « ok » attendu.
    const r = await argumenteBauen("unterkunftRepository.aendern",
      { id: "vt2609-uk-02", patch: { kostenMonat: 650 }, akteur: "Rita Falk" }, ctx());
    const passe = JSON.stringify(r.args);
    expect(passe).not.toMatch(/vt2609-uk-02/);
    const vraie = maisons.find((u) => /VT2609-U02/.test(String(u.name || "")));
    expect(passe).toContain(vraie.id);
    expect(r.aufgeloest.some((x) => /clef du cahier/.test(x.phrase))).toBe(true);
  });

  it("② la traduction atteint une clef IMBRIQUÉE, pas seulement la racine", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("unterkunftZuordnungRepository.anlegen",
      { daten: { unterkunftId: "vt2609-uk-03", baustelle: "VT2609-B03 Karlsruhe" } }, ctx());
    const vraie = maisons.find((u) => /VT2609-U03/.test(String(u.name || "")));
    expect(JSON.stringify(r.args)).toContain(vraie.id);
    expect(JSON.stringify(r.args)).not.toMatch(/vt2609-uk-03/);
  });

  it("③ on ne traduit QUE la valeur entière : une phrase reste une phrase", async () => {
    const { hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const texte = "la maison vt2609-uk-01 du cahier, citée dans une phrase";
    const r = await hausSchluesselAufloesen({ text: texte, id: "vt2609-uk-01" });
    expect(r.eingabe.text).toBe(texte);
    expect(r.eingabe.id).not.toBe("vt2609-uk-01");
    expect(r.aufgeloest).toHaveLength(1);
    expect(r.aufgeloest[0].feld).toBe("id");
  });

  it("④ un geste sans clef de maison n'est pas touché, et ne coûte aucune lecture", async () => {
    const { hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const e = { id: "wr-1", monat: "2026-11" };
    const r = await hausSchluesselAufloesen(e);
    expect(r.eingabe).toBe(e);
    expect(r.aufgeloest).toEqual([]);
  });

  it("⑤ les VINGT portes sans adaptateur sont servies, mesuré sur le Drehbuch", async () => {
    const { AUFRUFER, hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { readdirSync } = await import("node:fs");
    const portes = new Set(); let gestes = 0; const restes = [];
    for (const f of readdirSync(DREHBUCH_DIR)) {
      if (!f.endsWith(".json")) continue;
      const j = JSON.parse(readFileSync(join(DREHBUCH_DIR, f), "utf8"));
      for (const g of (j.gesten || [])) {
        if (!/vt2609-uk-\d/.test(JSON.stringify(g.eingabe || {}))) continue;
        gestes++; portes.add(g.tor || g.gate);
        const r = await hausSchluesselAufloesen(g.eingabe);
        // Ce qui doit disparaître : la clef passée comme IDENTIFIANT, seule
        // dans son champ. Ce qui doit rester : la clef citée DANS une phrase
        // (« <id d'une Belegung fällig dans vt2609-uk-01> »), qui n'est pas
        // un identifiant mais une description, et dont la résolution
        // appartient à `beschreibungenAufloesen`.
        const entiere = (v) => {
          if (typeof v === "string") return /^vt2609-uk-\d+$/.test(v.trim());
          if (Array.isArray(v)) return v.some(entiere);
          if (v && typeof v === "object") return Object.values(v).some(entiere);
          return false;
        };
        if (entiere(r.eingabe)) restes.push(`${f} ${g.tor}`);
      }
    }
    expect(gestes).toBeGreaterThan(100);
    expect(portes.size).toBeGreaterThan(15);
    // Pas une clef morte ne doit survivre à la traduction.
    expect(restes).toEqual([]);
    // Et la plupart de ces portes n'ont PAS d'adaptateur : c'est pour elles
    // que la traduction vit dans `argumenteBauen` et non dans une entrée.
    expect([...portes].filter((t) => !AUFRUFER[t]).length).toBeGreaterThan(15);
  }, 120000);

  // La prudence demandée par la seconde fenêtre : on ne traduit une clef que
  // si le MONDE porte la maison qu'elle nomme. Traduire une clef que le parc
  // ne porte pas, ce serait fabriquer un identifiant — et un geste qui
  // éprouve justement un refus (« la maison n'existe pas ») verdirait à tort.
  it("⑥ une clef que le parc ne porte PAS reste telle quelle", async () => {
    const { hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
    const parc = await unterkunftRepository.liste();
    // Une clef qui a la FORME d'une clef du cahier sans y être déclarée :
    // le parc ne la porte sous aucun nom, donc rien ne la remplace.
    const absente = "vt2609-uk-99";
    expect(parc.some((u) => u.id === absente)).toBe(false);
    const r = await hausSchluesselAufloesen({ id: absente });
    expect(r.eingabe.id).toBe(absente);
    expect(r.aufgeloest).toEqual([]);
  });

  it("⑦ parc vide : on ne traduit RIEN plutôt que de traduire à faux", async () => {
    const { hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { MEM } = await import("../../lib/storage.js");
    const garde = MEM["state:unterkunft"];
    try {
      MEM["state:unterkunft"] = { unterkuenfte: [] };
      const r = await hausSchluesselAufloesen({ id: "vt2609-uk-01" });
      expect(r.eingabe.id).toBe("vt2609-uk-01");
      expect(r.aufgeloest).toEqual([]);
    } finally {
      MEM["state:unterkunft"] = garde;
    }
  });

  it("⑧ le monde retiré d'UNE maison ne touche pas la traduction des autres", async () => {
    const { hausSchluesselAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { MEM } = await import("../../lib/storage.js");
    const garde = MEM["state:unterkunft"];
    try {
      MEM["state:unterkunft"] = { unterkuenfte: maisons.filter((u) => !/VT2609-U02/.test(String(u.name || ""))) };
      const retiree = await hausSchluesselAufloesen({ id: "vt2609-uk-02" });
      expect(retiree.eingabe.id).toBe("vt2609-uk-02");
      const voisine = await hausSchluesselAufloesen({ id: "vt2609-uk-03" });
      const vraie = maisons.find((u) => /VT2609-U03/.test(String(u.name || "")));
      expect(voisine.eingabe.id).toBe(vraie.id);
    } finally {
      MEM["state:unterkunft"] = garde;
    }
  });
});

// ------------------------------------------------------------
//  QUATRE OCTETS QUI RENDAIENT DEUX FILTRES MUETS (15.10.2026)
// ------------------------------------------------------------
//  Trouvé par la SECONDE fenêtre K2, reproduit avant d'être cru. Les deux
//  motifs de `hinweise` ne portaient pas `\b` mais l'OCTET 0x08, un vrai
//  RECUL (`cat -v` l'affiche `^H`). Aucun des 86 fichiers du Drehbuch ne
//  porte cet octet : rien ne pouvait jamais correspondre, et le filtre par
//  homme — LE SEUL que `passt` utilise — n'a jamais fonctionné.
//
//  Les deux octets venaient du SOCLE (identiques sur origin/v2-socle et sur
//  4f70dd84c), pas des deux fenêtres.
describe("LAUF 4 · banc · la limite de mot, et non l'octet de recul", () => {
  const SRC = "scripts/v10/lauf4/banc/aufrufer.mjs";

  it("① le fichier ne porte plus un seul octet de contrôle", () => {
    const brut = readFileSync(SRC, "utf8");
    const controle = [...brut].filter((c) => {
      const n = c.charCodeAt(0);
      return n < 32 && n !== 9 && n !== 10 && n !== 13;
    });
    expect(controle).toEqual([]);
  });

  it("② les deux motifs mordent sur les phrases réelles du Drehbuch", async () => {
    const { beschreibungVon } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // La phrase est réelle : elle vient du corpus de contrôle.
    const phrase = "<id de la Belegung de M10 dans vt2609-uk-01>";
    expect(beschreibungVon(phrase)).toBeTruthy();
    expect(/\bM(\d\d)\b/i.test(phrase)).toBe(true);
    // Et le témoin de la cause : l'octet 0x08 n'y mord pas, lui.
    // Le contrôle no-control-regex a raison en général ; ici l'octet EST le sujet mesuré.
    // eslint-disable-next-line no-control-regex
    expect(new RegExp("\u0008M(\\d\\d)\u0008", "i").test(phrase)).toBe(false);
  });

  it("③ mesuré sur le Drehbuch : le nombre de choix À L'AVEUGLE a chuté", async () => {
    const { readdirSync } = await import("node:fs");
    const B = /^\s*[<{][^>}]{3,}[>}]\s*$/;
    const idF = (k) => /(^|[a-z])Id$|^id$/.test(String(k));
    const indices = [/\bM(\d\d)\b/i, /\bB(\d\d)\b/, /(\d[\d.,]*)\s*€/, /[«"]([^»"]{3,40})[»"]/];
    let total = 0, aveugle = 0;
    for (const f of readdirSync(DREHBUCH_DIR)) {
      if (!f.endsWith(".json")) continue;
      const j = JSON.parse(readFileSync(join(DREHBUCH_DIR, f), "utf8"));
      for (const g of (j.gesten || [])) {
        if (g.banc && g.banc.spielbar === false) continue;
        for (const [k, v] of Object.entries(g.eingabe || {})) {
          if (!idF(k) || typeof v !== "string" || !B.test(v)) continue;
          total++;
          if (!indices.some((re) => re.test(v))) aveugle++;
        }
      }
    }
    expect(total).toBeGreaterThan(800);
    // 859 avant la réparation, 507 après : le témoin garde le progrès et
    // dira si quelqu'un remet un octet de recul dans les motifs.
    expect(aveugle).toBeLessThanOrEqual(507);
  });
});

// ------------------------------------------------------------
//  LA CAUSE RACINE DU REPLI « OBJET » (15.10.2026, après le rejeu)
// ------------------------------------------------------------
//  `argumenteNachSignatur` lit les noms des paramètres sur la fonction
//  D'EXÉCUTION. Pour une porte gardée, cette fonction est l'enveloppe que
//  `mitWache` rend — `(...a) => …` — donc `parameterNamen` rend null et
//  l'appel positionnel est abandonné, même quand le geste porte EXACTEMENT
//  les noms que la porte déclare. Mesuré sur le rejeu des 28 jours : 428
//  gestes sur 78 portes sont dans ce cas, 282 rouges et 146 verts, tous non
//  mesurés. La déclaration, elle, vit dans le fichier, et `torAufloesen`
//  donne déjà son chemin.
// ------------------------------------------------------------
describe("LAUF 4 · banc · l'enveloppe cache la déclaration, et l'appelant doit aller la lire", () => {
  // Le coureur résout la porte AVANT d'appeler `argumenteBauen` et la pose
  // dans `ctx.tor` : un témoin qui ne le fait pas ne mesure pas le vrai
  // chemin. (Trouvé en écrivant ce témoin : il passait pour les mauvaises
  // raisons.)
  const ctx = async (torName) => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    return { tag: "2026-11-27", geste: { id: "essai-racine", uhr: "2026-11-27T09:00" },
      tor: await torAufloesen(torName),
      akteur: { profil: "projektmanager", konto: "p-rolle-projektmanager", name: "Ruben Alt",
        drole: "projektmanager", maId: null } };
  };

  it("⓪ la cause, lue sur la porte elle-même et non dans le code du banc", async () => {
    const { projekteRepository } = await import("../../modules/projekte/repository.js");
    const fn = projekteRepository.katalogSetzen;
    // Ce que l'appelant TIENT : l'enveloppe, qui ne dit pas son arité.
    expect(String(fn)).toMatch(/^\(\.\.\./);
    expect(fn.length).toBe(0);
    // Ce que le FICHIER déclare : quatre paramètres à noms simples.
    const src = readFileSync("src/modules/projekte/repository.js", "utf8");
    expect(src).toMatch(/async katalogSetzen\(kunde, code, preis, akteur\)/);
  });

  it("① une porte gardée à quatre paramètres reçoit ses arguments, pas l'enveloppe", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const r = await argumenteBauen("projekteRepository.katalogSetzen",
      { kunde: "AVG Karlsruhe", code: "250", preis: 62.5, akteur: "Ruben Alt" },
      await ctx("projekteRepository.katalogSetzen"));
    expect(r.modus).toBe("signature");
    expect(r.args).toHaveLength(4);
    expect(r.args[0]).toBe("AVG Karlsruhe");
    expect(r.args[1]).toBe("250");
    expect(r.args[2]).toBe(62.5);
  });

  it("② la clef de MESURE du banc n'entre pas dans les arguments de l'app", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // `basis` et `_zweitesOnglet` sont posées par le banc pour se mesurer
    // lui-même (kontrollen.mjs:784) ; `_outils/fakten-manque.mjs:73` les
    // déclare techniques depuis longtemps. Elles ont fini dans le journal
    // d'audit de la maison : 57 enregistrements au 09.12 du rejeu.
    const r = await argumenteBauen("projekteRepository.katalogSetzen",
      { kunde: "AVG Karlsruhe", code: "250", preis: 62.5, akteur: "Ruben Alt",
        basis: { art: "rest", tabelle: "app_state" }, _zweitesOnglet: { gelesenVor: "x" } },
      await ctx("projekteRepository.katalogSetzen"));
    const passe = JSON.stringify(r.args);
    expect(passe).not.toMatch(/_zweitesOnglet/);
    expect(passe).not.toMatch(/"art":"rest"/);
  });

  it("③ la garde « Kunde angeben » retrouve sa voix, et le journal ne reçoit plus [object Object]", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // clean() est String(x ?? "").trim() : sur une enveloppe il rend
    // « [object Object] », qui est VRAI, donc la garde ne partait jamais et
    // le catalogue s'écrivait sous cette clef. 182 fois dans le monde rejoué.
    const r = await argumenteBauen("projekteRepository.katalogSetzen",
      { kunde: "AVG Karlsruhe", code: "250", preis: 62.5, akteur: "Ruben Alt" },
      await ctx("projekteRepository.katalogSetzen"));
    expect(typeof r.args[0]).toBe("string");
    expect(String(r.args[0])).not.toBe("[object Object]");
  });

  it("④ une porte dont les noms ne sont PAS lisibles garde son repli : on ne casse pas ce qui marche", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // `abschlussRepository.oeffnen({ … })` prend UN objet destructuré : le
    // repli y est JUSTE, et le rendre positionnel le casserait. 222 portes
    // sont dans ce cas sur le rejeu, contre 148 à corriger.
    const r = await argumenteBauen("abschlussRepository.oeffnen",
      { monat: "2026-11", grund: "essai" }, await ctx("abschlussRepository.oeffnen"));
    expect(r.modus).toBe("objet");
    expect(r.args).toHaveLength(1);
    expect(r.args[0]).toMatchObject({ monat: "2026-11" });
  });
});

// ============================================================
//  LE MÊME CORRECTIF, TROUVÉ DEUX FOIS · ce que la seconde fenêtre ajoute
//  (15.10.2026)
// ============================================================
//  Les deux fenêtres ont écrit ce correctif en parallèle, chacune de son côté.
//  J'AI RETIRÉ LE MIEN : la lecture du fichier ENTIER avec refus en cas de
//  désaccord (`namenAusDeklaration`) est plus robuste que la mienne, qui
//  s'ancrait à la ligne annoncée par le registre — un registre peut avoir
//  bougé, le fichier non. Deux implémentations d'une même règle, c'est la
//  divergence que ce fichier passe ses commentaires à éviter.
//
//  Ne restent ici que les DEUX témoins que son bloc ne porte pas, et qui
//  tiennent la prudence la plus coûteuse à reperdre : le refus de DEVINER.
describe("LAUF 4 · banc · la déclaration lue au fichier refuse de deviner", () => {
  const ctx = async (torName) => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    return { tag: "2026-11-27", geste: { id: "essai-devine", uhr: "2026-11-27T09:00" },
      tor: await torAufloesen(torName),
      akteur: { profil: "master", konto: "p-rolle-master", name: "Proprietaire",
        drole: "master", maId: null } };
  };

  it("⑤ DEUX DÉCLARATIONS QUI NE S'ACCORDENT PAS ⇒ null (sauf préfixe), et le repli par objet reste", async () => {
    const { namenAusDeklaration } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Les deux cas sont RÉELS, et ce sont les deux sortes de désaccord.
    // Un nombre de places différent : `senden(konvId, msg)` et
    // `senden(konvId, msg, optionen)` cohabitent dans le même fichier.
    // 05.11.2026 : l'une est PRÉFIXE de l'autre, la plus longue sert les deux (un
    // argument de plus est ignoré par la plus courte, aucun ne change de place) ;
    // si le geste ne nomme pas `optionen`, le repli par objet reste (clause ⑥).
    expect(namenAusDeklaration("src/modules/chat/repository.js", "senden")).toEqual(["konvId", "msg", "optionen"]);
    // Des NOMS différents : `mitarbeiterEntfernt(mitarbeiterId, akteur)` et
    // `(maId, akteur)`. Deviner, c'est chercher dans le geste une clef que la
    // porte retenue ne porte pas — et donc remplir la place avec autre chose.
    expect(namenAusDeklaration("src/modules/fuhrpark/repository.js", "mitarbeiterEntfernt")).toBeNull();
    // Et quand les déclarations S'ACCORDENT, elle répond : trois fois `(ids)`
    // dans les notifications (demo, kv, façade) donnent bien un seul nom.
    expect(namenAusDeklaration("src/modules/notifications/repository.js", "zurueckziehenAlle"))
      .toEqual(["ids"]);
    // Rien à lire : on décline au lieu de lever.
    expect(namenAusDeklaration("src/modules/projekte/nexistepas.js", "katalogSetzen")).toBeNull();
    expect(namenAusDeklaration("src/modules/projekte/repository.js", "methodeQuiNexistePas")).toBeNull();
    expect(namenAusDeklaration(null, "katalogSetzen")).toBeNull();
    expect(namenAusDeklaration("src/modules/projekte/repository.js", null)).toBeNull();
  });

  it("⑥ RIEN NE S'INVENTE : une place que le geste ne nomme pas laisse le passage par objet", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const c = await ctx("projekteRepository.katalogSetzen");
    // `code` manque. La porte déclare quatre places ; le banc n'en fabrique
    // aucune, et il ne passe pas trois arguments à une porte qui en veut
    // quatre : il garde le repli, qui au moins se VOIT dans la preuve.
    const r = await argumenteBauen("projekteRepository.katalogSetzen",
      { kunde: "AVG Karlsruhe", preis: 62.5 }, c);
    expect(r.modus).toBe("objet");
    // Témoin de contraste : avec les trois noms du geste (l'acteur venant de
    // la SESSION), la voie de la signature s'ouvre.
    const ok = await argumenteBauen("projekteRepository.katalogSetzen",
      { kunde: "AVG Karlsruhe", code: "250", preis: 62.5 }, c);
    expect(ok.modus).toBe("signature");
    expect(ok.args).toEqual(["AVG Karlsruhe", "250", 62.5, "Proprietaire"]);
  });
});

// ============================================================
//  LA CARTE « je » DIT LE DOMAINE DE LA PORTE, PAS LE FICHIER
//  (15.10.2026 · classe C de M4, routée vers K2 — `tore.mjs`)
// ============================================================
//  `M4-LIVE-RIGHT-REMOVED.md` : 14 cas où le contrôle retire un droit que la
//  porte ne juge pas. `torBereich` lit le PREMIER `torWache("…")` du fichier et
//  ignore la carte `je`, qui nomme le domaine PORTE PAR PORTE :
//
//    wache: torWache("anschlaege", {
//      je: { alsGelesen: "lesequittung", lesungZuruecknehmen: "lesequittung" },
//
//  Le contrôle retirait donc « anschlaege » à l'acteur et concluait que la
//  garde n'avait pas tenu — alors qu'elle n'avait jamais été INTERROGÉE : la
//  porte juge « lesequittung ». D'où la phrase de la coordination, « ZÉRO
//  VERROU FRANCHI », qui TIENT, et dont on sait maintenant pourquoi.
//
//  LE SENS VOYAGE AVEC LE CHIFFRE : ces 14 cas tomberont SANS que l'app ait
//  changé d'une ligne. C'est une correction d'instrument, à ne jamais citer
//  comme un progrès de l'app — même lecture que les 157 de `checkinBuchen`.
describe("LAUF 4 · banc · la carte « je » dit le domaine, porte par porte", () => {
  it("① le domaine d'une porte vient de sa carte « je » quand elle en a une", async () => {
    const { torBereich } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    // Déclaré dans src/modules/anschlaege/repository.js:403.
    expect(torBereich("anschlaegeRepository.alsGelesen")).toBe("lesequittung");
    expect(torBereich("anschlaegeRepository.lesungZuruecknehmen")).toBe("lesequittung");
    // Une SŒUR du même fichier, hors de la carte : elle garde le domaine global.
    expect(torBereich("anschlaegeRepository.erstellen")).toBe("anschlaege");
  });

  it("② les quatre autres cartes « je » de la maison sont lues aussi", async () => {
    const { torBereich } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    const register = new Set(JSON.parse(readFileSync("src/diagnose/gate-sweep.json", "utf8"))
      .tore.map((z) => z.porte));
    // M4 nomme quatre autres déclarations : on vérifie que CHACUNE est lue, et
    // on lit le domaine attendu dans la source plutôt que de le recopier ici —
    // un attendu recopié ne prouve que la recopie.
    for (const [datei, porte] of [
      ["src/modules/ln/anfrageRepository.js", "lnAnfrageRepository"],
      ["src/modules/ln/managementRepository.js", "lnManagementRepository"],
      ["src/modules/ln/rechnungRepository.js", "lnRechnungRepository"],
      ["src/modules/verwaltung/repository.js", "verwaltungRepository"],
    ]) {
      const txt = readFileSync(datei, "utf8");
      const je = /je:\s*\{([^}]*)\}/.exec(txt);
      expect(je, datei).not.toBeNull();
      for (const m of je[1].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*["']([^"']+)["']/g)) {
        const nom = `${porte}.${m[1]}`;
        // LA LIMITE, NOMMÉE PLUTÔT QUE CONTOURNÉE : la carte se lit au
        // FICHIER, et `torBereich` tient le fichier du REGISTRE. Une porte
        // que le registre ne connaît pas n'a donc pas de fichier ici, et son
        // domaine reste null — injouable, jamais approché. Deux portes sont
        // dans ce cas (`lnRechnungRepository.zeitraumZuordnen` et
        // `aufheben`), et c'est un trou du registre que M4 route vers K4,
        // pas un trou de cette fonction.
        if (!register.has(nom)) { expect(torBereich(nom), nom).toBeNull(); continue; }
        expect(torBereich(nom), nom).toBe(m[2]);
      }
    }
  });

  it("③ UN DOMAINE INCONNU NE SE DEVINE PAS : il reste null, et l'essai devient injouable", async () => {
    const { torBereich } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    // Une porte dont le fichier ne porte aucune garde : null, et les deux
    // contrôles qui s'en servent rendent alors NICHT_SPIELBAR avec leur
    // phrase (« domaine de la garde inconnu »), jamais un essai joué sur un
    // domaine approché.
    expect(torBereich("porteQuiNexistePasRepository.rien")).toBeNull();
  });
});

// ------------------------------------------------------------
//  UNE RÈGLE, UNE MAISON (15.10.2026 — correctif ④)
// ------------------------------------------------------------
//  En écrivant le correctif ① j'ai recopié dans `aufrufer.mjs` les quatre
//  formes de déclaration que `objet-exposition.mjs` portait déjà — c'est-à-dire
//  que j'ai créé, le soir même, la dette que ce fichier passe ses commentaires
//  à dénoncer. Elles n'ont plus qu'une maison, et ce témoin empêche la
//  troisième de naître. L'épreuve de l'instrument voisin est inchangée après
//  déduplication : 23 portes nues, 22 exactes, 0 fausse, et les 23 CAS
//  identiques un à un.
// ------------------------------------------------------------
describe("LAUF 4 · banc · une règle n'a qu'une maison", () => {
  it("les quatre formes de déclaration ne sont écrites qu'une fois dans tout le banc", async () => {
    const { readdirSync } = await import("node:fs");
    const DIR = "scripts/v10/lauf4/banc";
    // Le repère : le début de la PREMIÈRE des quatre formes, tel qu'il est
    // écrit dans le code. Un fichier qui le porte définit les formes.
    const REPERE = "new RegExp(`(?:export";
    const porteurs = readdirSync(DIR).filter((f) => f.endsWith(".mjs"))
      .filter((f) => readFileSync(join(DIR, f), "utf8").includes(REPERE));
    expect(porteurs, `les formes sont écrites dans ${porteurs.length} fichiers`).toEqual(["aufrufer.mjs"]);
  });
});

// ============================================================
//  L'ENVELOPPE SAIT-ELLE PESER UN OCTET ? (15.10.2026, question de D1)
//
//  « Sans WebCrypto, l'empreinte est `null`, et `null` ne se compare à rien :
//  la porte dépose comme avant » — c'est la maison qui l'écrit
//  (src/lib/dokument/ablage.js:1310), et c'est la forme exacte de ce que ce
//  lot poursuit depuis hier : UNE GARDE DÉSARMÉE PASSE AUSSI BIEN QU'UNE
//  GARDE QUI TIENT. Là mon enveloppe désarmait une garde par sa FORME (le
//  repli objet qui fusionnait les arguments) ; ici l'environnement la
//  désarmerait par son ABSENCE, et le relevé serait vert des deux façons.
//
//  MESURÉ LE 15.10 : l'enveloppe du banc porte `crypto.subtle` (node 22,
//  environnement vitest `node` — aucun `environment` déclaré, aucun
//  `vitest-environment` dans le lot, aucun `stubGlobal` du banc), et
//  `sha256VonDatenUrl` rend un vrai SHA-256. Les gardes d'empreinte du LAUF 4
//  ont donc été mesurées ARMÉES, et le rejeu des 28 jours tient.
//
//  CES DEUX TÉMOINS SONT LÀ POUR LE JOUR OÙ CE NE SERAIT PLUS VRAI : le
//  premier mesure l'enveloppe, le second exige que le coureur des jours
//  refuse de partir sans elle.
// ============================================================
describe("l'enveloppe du banc et l'empreinte des octets", () => {
  it("porte crypto.subtle et rend un vrai SHA-256 : les gardes d'empreinte sont armées", async () => {
    const c = globalThis.crypto;
    expect(c && typeof c.subtle, "crypto.subtle dans l'enveloppe du banc").toBe("object");
    expect(typeof c.subtle.digest).toBe("function");
    const { sha256VonDatenUrl } = await import("../../lib/dokument/empreinte.js");
    const emp = await sha256VonDatenUrl("data:application/pdf;base64,JVBERi0xLjQK");
    // L'empreinte des octets du scan que le Drehbuch dépose le 28.11.
    expect(emp).toMatch(/^[0-9a-f]{64}$/);
    // Et elle PÈSE : deux octets différents ne donnent pas la même valeur.
    const autre = await sha256VonDatenUrl("data:application/pdf;base64,JVBERi0xLjUK");
    expect(autre).not.toBe(emp);
  });

  it("le coureur des jours refuse de partir sans elle", async () => {
    const { readFileSync } = await import("node:fs");
    const txt = readFileSync("src/__tests__/lauf4/banc-jourjeu.test.js", "utf8");
    expect(txt).toContain("async function enveloppePruefen()");
    // Le témoin est pris AVANT le verrou : une enveloppe aveugle ne prend même
    // pas la place du coureur.
    const temoin = txt.indexOf("await enveloppePruefen();");
    const verrou = txt.indexOf("\n    verrouNehmen(JOUR);");
    expect(temoin, "le témoin est appelé").toBeGreaterThan(0);
    expect(verrou, "le verrou est pris").toBeGreaterThan(0);
    expect(temoin).toBeLessThan(verrou);
  });
});

// ============================================================
//  CORRECTIF ⑥ — LA PORTE À UN SEUL PARAMÈTRE, ET LE GESTE QUI LE NOMME.
//
//  LE FAIT QUI L'A TROUVÉ : neuf avis de mon propre monde rejoué n'ont AUCUN
//  destinataire, et leur contenu dit pourquoi — ils portent
//  `{ "n": { an: "ma:m03", … } }`. `sende(n)` déclare un paramètre nommé `n`,
//  le geste écrit `{ n: { … } }`, et mon repli `objet` passait l'enveloppe.
//  C'est l'objet fusionné du correctif ①, à l'arité 1, que ① laissait passer.
//
//  ET C'EST LA RACINE DU FAUX VERT QUE ③ FAIT ABSTENIR :
//  `zurueckziehenAlle(ids)` recevait `{ ids: [...] }`, `Array.isArray` était
//  faux, la porte rendait `{ entfernt: 0 }` sans lever. ③ empêche le contrôle
//  de conclure ; ⑥ supprime la cause.
//
//  MESURÉ SUR LA TABLE ENTIÈRE : neuf portes touchées sur 515, toutes
//  vérifiées à la source comme paramètre POSITIONNEL unique (sende(n),
//  zurueckziehen(id), zurueckziehenAlle(ids), markAlleGelesen(who),
//  sendeAlle(liste), writeIndex(tags), praesenzVerlassen(tag),
//  psaBestellungLiefern(id), regelnZuruecksetzen(grund)).
// ============================================================
describe("correctif ⑥ — un seul paramètre déclaré, et le geste le nomme", () => {
  const ctxDe = async (nom) => {
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    return { tor: await torAufloesen(nom) };
  };

  it("l'enveloppe est ouverte : la porte reçoit la valeur, pas le sac", async () => {
    const { einzelArgument } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const ctx = await ctxDe("notificationsRepository.zurueckziehenAlle");
    const roh = ctx.tor.objekt[ctx.tor.methode];
    // CE QUE CELA REMPLACE : args = [{ ids: [...] }], Array.isArray faux,
    // la porte rend { entfernt: 0 } sans rien retirer.
    const r = einzelArgument(roh, { ids: ["n1", "n2"] }, ctx);
    expect(r).not.toBeNull();
    expect(r.name).toBe("ids");
    expect(r.wert).toEqual(["n1", "n2"]);
  });

  // 15.10.2026 — CE TÉMOIN VISAIT `sende`, QUI A MAINTENANT SON ADAPTATEUR.
  // Il rendait donc « adaptateur » et non « einzig » : il ne mesurait plus ⑥
  // du tout, il mesurait l'adaptateur. Un témoin qui change de sujet sans le
  // dire est pire qu'un témoin absent. Il vise désormais `zurueckziehen`, qui
  // dépend ENCORE de ⑥ — vérifié : aucune entrée AUFRUFER ne la nomme.
  it("et le constructeur d'arguments le pose vraiment ainsi", async () => {
    const { argumenteBauen, AUFRUFER } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const TOR = "notificationsRepository.zurueckziehen";
    expect(AUFRUFER[TOR], "la porte du témoin ne doit PAS avoir d'adaptateur").toBeUndefined();
    const ctx = await ctxDe(TOR);
    const { args, modus } = await argumenteBauen(TOR, { id: "schicht-zuweisung:m03:23.11-29.11.26:2:3" }, ctx);
    expect(modus).toBe("einzig");
    expect(args).toHaveLength(1);
    // La valeur elle-même, et SANS clef de session ajoutée : ce qui part dans
    // le monde est ce que le geste a écrit, rien de plus.
    expect(args[0]).toBe("schicht-zuweisung:m03:23.11-29.11.26:2:3");
  });

  it("LE BORD : plusieurs clefs métier, et le sac repart entier", async () => {
    const { einzelArgument } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const ctx = await ctxDe("notificationsRepository.sende");
    const roh = ctx.tor.objekt[ctx.tor.methode];
    expect(einzelArgument(roh, { n: { an: "ma:m03" }, autre: 1 }, ctx)).toBeNull();
  });

  it("LE BORD : une porte qui DÉSTRUCTURE son objet n'entre jamais ici", async () => {
    const { einzelArgument, parameterNamen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const ctx = await ctxDe("lnPostfachRepository.erwartungZuruecknehmen");
    const roh = ctx.tor.objekt[ctx.tor.methode];
    // `erwartungZuruecknehmen({ sid, von, grund })` : la déstructuration rend
    // `null` dans parameterNamen (le test de l'identifiant), des deux côtés.
    expect(parameterNamen(roh)).toBeNull();
    expect(einzelArgument(roh, { sid: "s1" }, ctx)).toBeNull();
  });
});

// ============================================================
//  `alleAnker` — LE VOCABULAIRE DE LA TABLE `--banc-anker` EST CELUI QUI LA LIT.
//
//  `ankerGegenBanc` (ecran/schritte.mjs:374) compare les ancres d'un geste au
//  tableau que le banc rend, PAR ÉGALITÉ DE CHAÎNE. Si le banc écrivait
//  « kf-item » là où le Drehbuch écrit « .kf-item », chaque ancre de classe
//  serait déclarée ABSENTE alors qu'elle est là. Ces témoins tiennent les
//  trois formes dans l'écriture exacte que `ankerFinden` cherche déjà.
// ============================================================
describe("alleAnker — les trois formes d'ancre, dans l'écriture qui les cherche", () => {
  it("rend data-anker, la classe avec son point et l'id avec son dièse", async () => {
    const { alleAnker, ankerFinden } = await import("../../../scripts/v10/lauf4/banc/schirme.mjs");
    const html = '<div data-anker="bestaetigung.zeile" class="kf-item gross" id="zeile-1">'
      + '<button data-anker="bestaetigung.ja">Ja</button></div>';
    const a = alleAnker(html);
    expect(a).toContain("bestaetigung.zeile");
    expect(a).toContain("bestaetigung.ja");
    expect(a).toContain(".kf-item");
    expect(a).toContain(".gross");
    expect(a).toContain("#zeile-1");
    // LE CONTRAT : tout ce que `alleAnker` nomme, `ankerFinden` le retrouve.
    for (const x of a) expect(ankerFinden(html, x).length, x).toBeGreaterThan(0);
  });

  it("ne rend rien d'un balisage vide, et ne double pas une ancre répétée", async () => {
    const { alleAnker } = await import("../../../scripts/v10/lauf4/banc/schirme.mjs");
    expect(alleAnker("")).toEqual([]);
    expect(alleAnker(null)).toEqual([]);
    const deux = '<i data-anker="a.b"></i><i data-anker="a.b"></i>';
    expect(alleAnker(deux)).toEqual(["a.b"]);
  });
});

// ------------------------------------------------------------
//  CHANTIER ③ · `dokumentAblaufMelden` — L'EFFECTIF, PAS « QUI »
//  (15.10.2026)
// ------------------------------------------------------------
//  Quatre gestes mouraient sur `(mitarbeiter || []).map is not a function`,
//  dont un compté FAIL contre l'app. Ces témoins gardent les DEUX moitiés de
//  la réparation : qu'elle existe, et qu'elle ne soit pas la réparation
//  évidente — envelopper la chaîne dans une liste — qui aurait rendu un vert
//  ne prouvant rien, l'id juste et l'id faux et le vide faisant le même
//  travail à l'intérieur de la porte.
describe("③ · l'adaptateur de dokumentAblaufMelden", () => {
  const TOR = "verwaltungRepository.dokumentAblaufMelden";
  const PROSE = "{les quinze Mitarbeiter des Stammdaten, m01 à m15}";
  const monde = () => JSON.parse(readFileSync(
    join(LAUF4_DIR, "SCHNAPPSCHUSS-BANC-2026-11-30.json"), "utf8")).zustand;

  const bauen = async (eingabe) => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await zustandSetzen(JSON.parse(JSON.stringify(monde())));
    const tor = await torAufloesen(TOR, {});
    const akteur = { name: "Petra Sommer", drole: "Verwaltung", maId: null };
    return argumenteBauen(TOR, eingabe, { tag: "2026-11-30", akteur, tor,
      geste: { tor: TOR, eingabe, uhr: "2026-12-01T08:00:00+01:00" } });
  };

  it("passe à la porte des FICHES, jamais la chaîne que le geste écrit", async () => {
    const b = await bauen({ mitarbeiter: "M06", dokument: "le document qui expire le 02.12" });
    expect(b.modus).toBe("adaptateur");
    const m = b.args[0].mitarbeiter;
    expect(Array.isArray(m)).toBe(true);
    expect(m.length).toBeGreaterThan(0);
    // CE QUE LE TÉMOIN GARDE VRAIMENT : des fiches, pas des identifiants. Une
    // liste de chaînes passe `Array.isArray` et fait pourtant, à l'intérieur
    // de la porte, exactement ce que fait une liste vide.
    for (const f of m) expect(typeof f, JSON.stringify(f)).toBe("object");
    for (const f of m) expect(typeof f.id).toBe("string");
  });

  it("dit dans sa trace ce qu'il a passé ET ce qu'il a laissé tomber", async () => {
    const b = await bauen({ mitarbeiter: PROSE, now: "2026-11-26T08:00:00+01:00" });
    const tr = (b.aufgeloest || []).filter((x) => x && x.feld === TOR)[0];
    expect(tr, "l'adaptateur doit tracer son choix").toBeTruthy();
    expect(tr.phrase).toContain("stammdatenLesen");
    // La prose du geste n'est pas lue — et le relevé le DIT, au lieu de la
    // faire disparaître. Un champ qu'on ignore en silence est un champ que
    // personne ne corrigera jamais.
    expect(tr.phrase).toContain(PROSE);
    expect(tr.phrase).toContain("ne le lit pas");
  });

  it("laisse sa voix au geste qui porte déjà ses fiches", async () => {
    const fiches = [{ id: "m06", name: "Andrei Popescu" }, { id: "m12", name: "X" }];
    const b = await bauen({ mitarbeiter: fiches, now: "2026-12-01T08:00:00+01:00" });
    expect(b.args[0].mitarbeiter).toEqual(fiches);
    const tr = (b.aufgeloest || []).filter((x) => x && x.feld === TOR)[0];
    expect(tr.phrase).toContain("telles quelles");
  });

  it("rend l'horloge du geste à la porte, et non celle du jour où l'on relit", async () => {
    const b = await bauen({ mitarbeiter: PROSE, now: "2026-12-04T08:00:00+01:00" });
    expect(b.args[0].now instanceof Date).toBe(true);
    expect(b.args[0].now.toISOString()).toBe("2026-12-04T07:00:00.000Z");
  });

  it("les quatre gestes qui mouraient atteignent la porte et la font répondre", async () => {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    const quatre = [
      { mitarbeiter: PROSE, now: "2026-11-26T08:00:00+01:00" },
      { mitarbeiter: PROSE, now: "2026-11-26T08:00:00+01:00" },
      { mitarbeiter: PROSE, now: "2026-12-04T08:00:00+01:00" },
      { mitarbeiter: "M06", dokument: "le document qui expire le 02.12" },
    ];
    for (const e of quatre) {
      const b = await bauen(e);
      const avant = fussabdruck(await zustandNehmen());
      const r = await verwaltungRepository.dokumentAblaufMelden(...b.args);
      expect(r.geprueft).toBeGreaterThan(0);
      // Le monde BOUGE — OU IL DIT POURQUOI IL N'A PAS À BOUGER (18.10.2026).
      // La clause d'origine exigeait un mouvement, contre le risque qu'un
      // « geprueft > 0 » se contente d'une lecture. Or l'instantané du 30.11
      // se régénère avec chaque course, et celui de la course 2 porte DÉJÀ
      // les cloches dok-ablauf émises pendant les 28 jours : la porte,
      // idempotente comme sa doctrine l'exige (« un palier ne sonne qu'UNE
      // fois »), trouve ses paliers posés et n'émet rien. Ce silence-là est
      // la règle qui tient, pas une lecture — et il se PROUVE : les cloches
      // déjà posées sont dans le monde. Un instantané de banc committé
      // appartient au monde qui l'a bâti et se régénère avec lui.
      const bewegt = unterschiede(avant, fussabdruck(await zustandNehmen())).length > 0;
      if (!bewegt) {
        const z = await zustandNehmen();
        const schon = (z.meldungen || []).filter((m) => String(m.id || "").startsWith("dok-ablauf:"));
        expect(schon.length,
          "le monde ne bouge pas ET aucune cloche dok-ablauf n'existe : la porte n'aurait fait que lire").toBeGreaterThan(0);
      }
    }
  });

  it("un monde sans effectif est un MONDE, pas une porte qui rend zéro", async () => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    const nu = JSON.parse(JSON.stringify(monde()));
    nu.mem["app:stammdaten"] = { ...nu.mem["app:stammdaten"], mitarbeiter: [] };
    await zustandSetzen(nu);
    const tor = await torAufloesen(TOR, {});
    const b = await argumenteBauen(TOR, { mitarbeiter: PROSE }, {
      tag: "2026-11-30", akteur: { name: "Petra Sommer", drole: "Verwaltung", maId: null },
      tor, geste: { tor: TOR, eingabe: {}, uhr: "2026-12-01T08:00:00+01:00" } });
    expect(b.monde).toBeTruthy();
    expect(b.args).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  LES PORTES D'AVIS : L'ENVELOPPE N'EST PAS LA CLOCHE (15.10.2026)
// ------------------------------------------------------------
//  La coordination proposait UNE LIGNE — `(e) => [e.n]`. Mesuré d'abord : les
//  gestes bien formés passaient DÉJÀ en `einzig` depuis le correctif ⑥, et la
//  ligne aurait passé `undefined` au seul geste qui tombait encore en `objet`.
//  Ces témoins gardent les deux faits : l'avis nu pour qui en porte un, un
//  INJOUABLE NOMMÉ pour qui n'en porte pas — jamais une cloche fabriquée.
describe("les portes d'avis · l'enveloppe n'est pas la cloche", () => {
  const monde = () => JSON.parse(readFileSync(
    join(LAUF4_DIR, "SCHNAPPSCHUSS-BANC-2026-11-25.json"), "utf8")).zustand;
  const bauen = async (tor, eingabe) => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await zustandSetzen(JSON.parse(JSON.stringify(monde())));
    return argumenteBauen(tor, eingabe, { tag: "2026-11-26",
      akteur: { name: "T", drole: "einsatzleiter", maId: null },
      tor: await torAufloesen(tor, {}), geste: { tor, eingabe } });
  };
  const AVIS = { id: "schicht-zuweisung:m03:23.11-29.11.26:2:3", an: "ma:m03",
    typ: "schicht_zuweisung", titel: "T", text: "t" };

  it("passe l'avis NU, jamais l'enveloppe qui le contient", async () => {
    const b = await bauen("notificationsRepository.sende", { n: AVIS, basis: { art: "rest" } });
    expect(b.args[0]).toEqual(AVIS);
    // LE CŒUR DU TÉMOIN : pas de `n` imbriqué, pas de champ de session collé
    // à côté. C'est ce mélange que l'app rangeait sous un id fabriqué.
    expect("n" in b.args[0]).toBe(false);
    for (const k of ["akteur", "drole", "rolle", "schreibRechte"]) expect(k in b.args[0]).toBe(false);
    expect(b.args[0].an).toBe("ma:m03");
  });

  it("passe la liste telle quelle à sendeAlle", async () => {
    const b = await bauen("notificationsRepository.sendeAlle", { liste: [AVIS, AVIS] });
    expect(Array.isArray(b.args[0])).toBe(true);
    expect(b.args[0]).toHaveLength(2);
  });

  it("rend INJOUABLE NOMMÉ le geste qui nomme la porte d'avis sans porter d'avis", async () => {
    // L'eingabe d'une AUTRE porte (le contrôle `ohne-s3` de dokumentAblaufMelden).
    const b = await bauen("notificationsRepository.sende", { mitarbeiter: "{les quinze…}", now: "2026-11-26T08:00:00+01:00" });
    expect(b.unspielbar).toBeTruthy();
    expect(b.args).toBeUndefined();
    // Le motif NOMME les champs : sans eux, l'auteur du geste ne sait pas quoi
    // corriger, et c'est la différence entre un injouable et un haussement
    // d'épaules.
    expect(b.unspielbar).toContain("mitarbeiter");
    expect(b.unspielbar).toContain("now");
  });

  // MESURÉ EN ÉCRIVANT CE TÉMOIN, et gardé parce que c'est une vraie limite :
  // un geste qui ne porte QUE `basis` n'atteint JAMAIS l'adaptateur. Le
  // constructeur le coupe avant, en `sondage` (aufrufer.mjs, « un sondage muet
  // ne se compte plus comme un appel objet fusionné »). C'est juste, et mon
  // premier témoin le disait faux : il attendait un injouable.
  it("laisse au sondage muet son chemin : la clef de mesure seule n'atteint pas l'adaptateur", async () => {
    const b = await bauen("notificationsRepository.sende", { basis: { art: "rest" } });
    expect(b.modus).toBe("sondage");
    expect(b.unspielbar).toBeUndefined();
  });

  it("aucun geste de sende/sendeAlle ne dépose plus un objet sans destinataire", async () => {
    await import("../../modules/verwaltung/repository.js"); // chargé pour ses portes, le banc résout par torAufloesen
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    const { readdirSync } = await import("node:fs");
    const gs = [];
    for (const f of readdirSync(DREHBUCH_DIR).filter((x) => x.endsWith(".json"))) {
      const j = JSON.parse(readFileSync(join(DREHBUCH_DIR, f), "utf8"));
      for (const g of [].concat(j.gesten || [], j.kontrollen || []))
        if (/^notificationsRepository\.(sende|sendeAlle)$/.test(g.tor || "")) gs.push(g);
    }
    expect(gs.length).toBeGreaterThan(15);
    const tors = {};
    const deposes = [];
    for (const g of gs) {
      if (!tors[g.tor]) tors[g.tor] = await torAufloesen(g.tor, {});
      await zustandSetzen(JSON.parse(JSON.stringify(monde())));
      const avant = new Set(((await zustandNehmen()).meldungen || []).map((n) => n && n.id));
      const b = await argumenteBauen(g.tor, g.eingabe || {}, { tag: g.tag || "2026-11-26",
        akteur: { name: "T", drole: "Verwaltung", maId: null }, tor: tors[g.tor], geste: g });
      if (!b.args) continue;
      try { await tors[g.tor].objekt[tors[g.tor].methode](...b.args); } catch { /* la porte parle */ }
      for (const n of (await zustandNehmen()).meldungen || [])
        // Le GESTE, pas l'identifiant fabriqué : `nx-<temps>-<hasard>` est
        // justement ce que ce témoin dénonce, et l'épingler le rendrait rouge
        // à chaque passage pour la mauvaise raison. Mesuré en l'écrivant.
        if (n && !avant.has(n.id) && !n.an) deposes.push(g.id);
    }
    // LA LISTE ET PAS LE COMPTE : un compteur qui tombe ne dit pas QUI tombe.
    //
    // CINQ DEVIENNENT UN, ET LE DERNIER N'EST PAS À MOI. Le geste qui reste
    // ne porte QUE `basis`, donc le constructeur le coupe en `sondage` AVANT
    // tout adaptateur — « le banc passe ce que le geste porte, rien, et laisse
    // la porte parler ». Ici la porte « parle » en rangeant l'enveloppe sous un
    // identifiant fabriqué. Je ne tords pas la règle du sondage, qui est
    // partagée par toutes les portes, pour une seule : ce geste de couverture
    // ATTEND un refus (`…refus-profil…`), et le correctif d'app de D1 — un
    // objet qui n'est pas un avis se refuse au lieu de s'écrire — le lui donne.
    // Mon adaptateur en ferme quatre, le sien ferme le cinquième, et NI L'UN NI
    // L'AUTRE SEUL NE LES FERME TOUS. Le jour où son correctif est au socle,
    // cette liste tombe à vide et le témoin le dira.
    //
    // 14.11.2026 · CE JOUR EST ARRIVÉ, ET C'EST MESURÉ, PAS DÉDUIT (DIAG, sur
    // ordre de M4 ; candidat 41 @08d738bcb1). La liste est VIDE : le correctif
    // D1 est au 41, et le cinquième geste — celui qui ne porte que `basis`,
    // donc coupé en `sondage` avant tout adaptateur — reçoit enfin le refus
    // qu'il ATTEND au lieu de voir son enveloppe rangée sous un identifiant
    // fabriqué.
    //
    // ET CE VIDE N'EST PAS UN BANC QUI S'EST TU, ce qui est le seul vrai
    // danger d'un témoin vide. Mesuré au même endroit, par un compteur
    // jetable posé puis retiré : 21 gestes de sende/sendeAlle trouvés au
    // Drehbuch, 11 jouables (10 sans args, inchangé), et ces 11 écrivent
    // SEIZE avis NEUFS — tous avec destinataire — contre ZÉRO sans. La porte
    // tourne donc toujours et écrit toujours ; ce qui a disparu, et seul, est
    // le dépôt sans destinataire. La garde de non-vacuité d'au-dessus
    // (`gs.length > 15`) tient l'autre moitié de cette preuve.
    //
    // CE QUE LE TÉMOIN DIT MAINTENANT, et il dit PLUS qu'avant : aucun geste
    // de sende/sendeAlle ne dépose un objet sans destinataire. Si l'un
    // revient, ce tableau le NOMMERA (la liste, pas le compte).
    expect(deposes).toEqual([]);
  });
});

// ------------------------------------------------------------
//  LES QUATORZE REFUS D'OUTIL, RELEVÉS EN CLASSANT LES BLOCKED (15.10.2026)
// ------------------------------------------------------------
//  Sur 1 963 cellules « le geste a été refusé », 1 949 portaient un motif de la
//  maison et QUATORZE une erreur JS. Un refus causé par mon outil n'est pas un
//  refus de l'app. Ces témoins gardent les trois formes.
describe("les refus d'OUTIL · trois formes, trois réponses", () => {
  const bauen = async (tor, eingabe) => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await zustandSetzen(JSON.parse(JSON.stringify(JSON.parse(readFileSync(
      join(LAUF4_DIR, "SCHNAPPSCHUSS-BANC-2026-11-28.json"), "utf8")).zustand)));
    return argumenteBauen(tor, eingabe, { tag: "2026-11-29",
      akteur: { name: "Marek Wolf", drole: "einsatzleiter", maId: null },
      tor: await torAufloesen(tor, {}), geste: { tor, eingabe } });
  };

  it("UN INSTANT ISO DEVIENT UNE DATE : `jetzt` cesse de tuer rueckRepository.erinnern", async () => {
    const b = await bauen("rueckRepository.erinnern",
      { tag: "30.11-06.12.26", namen: ["Emre Kaya"], jetzt: "2026-11-29T09:00:00.000Z" });
    expect(b.modus).toBe("signature");
    const jetzt = b.args.find((a) => a instanceof Date);
    expect(jetzt, "un paramètre `jetzt` doit arriver en Date").toBeTruthy();
    expect(jetzt.toISOString()).toBe("2026-11-29T09:00:00.000Z");
  });

  it("LE BORD : une date SANS heure reste une chaîne, parce que c'est une chaîne qu'on attend", async () => {
    const { argumenteNachSignatur } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // La règle ne doit mordre que sur un horodatage complet. Sans ce bord, tout
    // `datum: "2026-11-29"` de la maison deviendrait une Date et casserait
    // ailleurs — la panne que ce correctif est censé réparer, déplacée.
    const fn = (datum, jetzt) => [datum, jetzt];
    const r = argumenteNachSignatur(fn, { datum: "2026-11-29", jetzt: "2026-11-29" }, { akteur: {} });
    expect(typeof r[0]).toBe("string");
    expect(typeof r[1]).toBe("string");
  });

  it("une PROSE là où un tableau va rend un injouable qui NOMME, et ne balaye rien", async () => {
    const b = await bauen("baustelleCascade.verwaisteBaustellendatenBereinigen",
      { weeks: "props.data?.weeks — les semaines ACTUELLEMENT CHARGÉES par l'écran", wer: "Proprietaire" });
    expect(b.unspielbar).toBeTruthy();
    expect(b.args).toBeUndefined();
    // Le motif doit rappeler POURQUOI le banc ne choisit pas : ce geste efface.
    expect(b.unspielbar).toContain("EFFACE");
  });

  it("et il JOUE quand le geste porte vraiment ses semaines", async () => {
    const b = await bauen("baustelleCascade.verwaisteBaustellendatenBereinigen", { weeks: [] });
    expect(b.unspielbar).toBeUndefined();
    expect(b.args[0]).toEqual([]);
    expect(b.args[1].drole).toBe("einsatzleiter");
  });

  it("une saisie d'écran décrite en champs rend un injouable qui renvoie à l'écran", async () => {
    const b = await bauen("lohnsaetze.stammdatenSchreiben",
      { mitarbeiter: "M13 Piotr Zieliński", feld: "Telefon", neu: "0151 2604 1313" });
    expect(b.unspielbar).toBeTruthy();
    expect(b.unspielbar).toContain("recette d'écran");
    expect(b.unspielbar).toContain("mitarbeiter");
  });
});

// ------------------------------------------------------------
//  UN PARAMÈTRE DÉSTRUCTURÉ EST UN PARAMÈTRE, PAS UN MUR (15.10.2026)
// ------------------------------------------------------------
//  163 gestes finissaient en FAIL sur « Grund ist Pflicht » — EN PORTANT LEUR
//  MOTIF. La maison expose ses portes deux fois : le contrat
//  `(id, { grund, akteur } = {})` et l'enveloppe `(id, opts)`. Le joueur ne
//  lisait que l'enveloppe, cherchait un champ « opts » qu'aucun geste ne
//  porte, et retombait en `objet` : la porte recevait l'eingabe ENTIÈRE comme
//  premier argument. Le banc accusait l'app de réclamer un motif déjà écrit.
describe("la signature déstructurée · le contrat plutôt que l'enveloppe", () => {
  const bauen = async (tor, eingabe) => {
    const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");
    await zustandSetzen(JSON.parse(JSON.stringify(JSON.parse(readFileSync(
      join(LAUF4_DIR, "SCHNAPPSCHUSS-BANC-2026-11-25.json"), "utf8")).zustand)));
    return argumenteBauen(tor, eingabe, { tag: "2026-11-26",
      akteur: { name: "Petra Sommer", drole: "Verwaltung", maId: null },
      tor: await torAufloesen(tor, {}), geste: { tor, eingabe } });
  };

  it("remballe l'objet d'options au lieu de tout empiler en premier argument", async () => {
    const b = await bauen("verwaltungRepository.psaBestellungLoeschen",
      { id: "vt2609-psa-best-01", grund: "Bestellung irrtümlich erfasst", akteur: "Petra Sommer" });
    expect(b.modus).toBe("signature");
    expect(b.args).toHaveLength(2);
    expect(b.args[0]).toBe("vt2609-psa-best-01");
    // LE CŒUR : `grund` arrive DANS l'objet d'options, là où la porte le lit.
    expect(b.args[1].grund).toBe("Bestellung irrtümlich erfasst");
  });

  it("place l'objet d'options à SA position, même en troisième", async () => {
    const b = await bauen("fuhrparkRepository.loeschen", { id: "f-01", akteur: "Petra Sommer", grund: "motif" });
    expect(b.modus).toBe("signature");
    expect(b.args).toHaveLength(3);
    expect(b.args[0]).toBe("f-01");
    expect(b.args[2].grund).toBe("motif");
    // La session l'emporte sur l'eingabe pour ses champs, ici dans l'objet.
    expect(b.args[2].rolle).toBe("Verwaltung");
  });

  it("LE BORD : un objet d'options que le geste ne remplit PAS fait décliner", async () => {
    const { parameterFormen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const { argumenteNachSignatur } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    const fn = (id, { grund, notiz } = {}) => [id, grund, notiz];
    expect(parameterFormen(fn)).toEqual([{ name: "id" }, { felder: ["grund", "notiz"] }]);
    // Sans ce bord, une porte recevrait `{}` au lieu de son eingabe, et la
    // panne se déplacerait au lieu de se réparer.
    expect(argumenteNachSignatur(fn, { id: "x" }, { akteur: {} })).toBeNull();
  });

  it("LE BORD : un reste `...args` n'est pas une forme remplissable", async () => {
    const { parameterFormen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    expect(parameterFormen((a, ...r) => [a, r])).toBeNull();
  });

  it("DES ARITÉS QUI SE CONTREDISENT NE SE TRANCHENT PAS", async () => {
    const { formenAusDeklaration } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Même prudence que `namenAusDeklaration`, mot pour mot : deviner y serait
    // pire que se replier. Le fichier n'existe pas → null, pas une invention.
    expect(formenAusDeklaration("src/ce-fichier-nexiste-pas.js", "x")).toBeNull();
    expect(formenAusDeklaration(null, "x")).toBeNull();
  });

  it("le contrat du FICHIER l'emporte sur l'enveloppe qui le transmet", async () => {
    const { formenAusDeklaration } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    // Le fichier déclare psaBestellungLoeschen DEUX fois : le corps
    // `(id, { grund, akteur } = {})` et l'enveloppe `(id, opts)`. Même arité,
    // et l'une NOMME ce que l'autre transmet en bloc : on prend celle qui nomme.
    const f = formenAusDeklaration("src/modules/verwaltung/repository.js", "psaBestellungLoeschen");
    expect(f).toHaveLength(2);
    expect(f[0]).toEqual({ name: "id" });
    expect(f[1].felder).toContain("grund");
  });
});
