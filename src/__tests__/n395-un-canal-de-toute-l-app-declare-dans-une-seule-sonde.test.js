// ============================================================
//  28.08 · n°395 — UN FAIT QUI APPARTIENT À TOUTE L'APP ÉTAIT DÉCLARÉ
//  DANS UNE SEULE SONDE SUR TRENTE-QUATRE.
//
//  Origine : K-0071 (couloir A, 28.08 07h55) — « la sonde
//  lohn-wortlaut35-psa-code est ROUGE en production », et la seule
//  ligne fautive était celle-ci :
//
//    [realtime] app_state_rt : Kanal abgewiesen (CHANNEL_ERROR) —
//    Echtzeit tot, Daten laufen nur noch über das 15-s-Netz
//
//  Cette ligne ne dit RIEN du Wortlaut 35, qui est tout ce que cette
//  sonde mesure (les fiches PSA re-clées par code). Elle vient du
//  n°342, qui a fait ÉCRIRE au niveau error, PAR DÉCISION, le refus du
//  canal temps réel — précisément pour qu'un canal mort cesse de
//  ressembler à un canal vivant, et après avoir prouvé à l'écran que
//  le filet des 15 s ne perd rien (RETEST P2, 26.08).
//
//  LA MOITIÉ DU REMÈDE ÉTAIT POSÉE, ET C'EST LA MOITIÉ QUI FAIT DÉFAUT.
//  Une main précédente a déclaré la ligne — dans le fichier de CETTE
//  sonde-là. Or `app_state_rt` n'est pas un fait du Lohn : il est
//  souscrit UNE FOIS, globalement, par `src/supabase.js`, donc par
//  n'importe quel écran authentifié de n'importe quel module. Le refus
//  tombe dans la sonde qui passait par là. Ce matin c'était
//  wortlaut35 ; la prochaine fois ce sera l'une des VINGT-NEUF sondes
//  `braucht: "sitzung"`, dont AUCUNE ne le déclare — et elle rougira
//  pour une cause étrangère au code qu'elle juge.
//
//  C'est très exactement le n°384 (« la marche P7 rougit pour le cache,
//  pas pour le code ») sur une cause neuve, et la leçon du Wortlaut 176
//  déjà payée au Baujournal : UNE FRONTIÈRE SE TRAVERSE, ELLE NE SE
//  NOMME PAS. Un fait transversal déclaré chez un seul locataire est un
//  fait traité à moitié.
//
//  CE QUE LA RÉPARATION NE FAIT PAS. Elle ne desserre aucune garde : le
//  plafond du n°365 compte toujours, le dépassement rougit toujours
//  sous son propre nom (n°380), et une ligne jamais déclarée reste un
//  rouge sec. Elle ne touche pas non plus le n°342 : le canal continue
//  d'écrire son refus au niveau error, et le compte des lignes absorbées
//  reste AU RAPPORT (`console_absorbiert`) — si le temps réel se met à
//  refuser pour de bon, le nombre monte et la campagne le voit.
//
//  Elle fait une seule chose : la déclaration passe de la sonde au
//  CADRE, et une sonde peut porter la sienne EN PLUS, avec son propre
//  motif et son propre plafond, sans que les deux se mélangent.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { konsoleSortieren, RAHMEN_KONSOLE_ERWARTET } from "../../scripts/v10/gemeinsam.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PROBEN = join(RACINE, "scripts", "v10", "schirm", "proben");
const SRC = (p) => readFileSync(join(RACINE, p), "utf8");

// La ligne EXACTE relevée en production le 28.08 à 07h55 (K-0071), telle
// que le SCHIRM la range : texte tronqué à 200 caractères, puis « @ url ».
const CANAL = "[realtime] app_state_rt : Kanal abgewiesen (CHANNEL_ERROR) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz socket closed: 1000 @ https://josan-cockpit.de/assets/kanalstatus-DnI9P-sA.js";
const REFUS_401 = "Failed to load resource: the server responded with a status of 401 ()";
const INCONNU = "TypeError: undefined is not a function";

// Ce qu'une sonde déclare POUR ELLE-MÊME, et qui doit continuer de valoir.
const SONDE_ERWARTUNG = {
  muster: [/Failed to load resource.*status of 401/],
  warum: "cette sonde MESURE le refus : le 401 est sa preuve",
  hoechstens: 2,
};

describe("v10 · n°395 UNIT — le refus du canal temps réel est un fait du CADRE, pas d'une sonde", () => {
  it("① le cadre porte la déclaration, et elle est COMPLÈTE (sans quoi elle n'absorberait rien)", () => {
    expect(Array.isArray(RAHMEN_KONSOLE_ERWARTET), "le cadre déclare une LISTE").toBe(true);
    expect(RAHMEN_KONSOLE_ERWARTET.length, "au moins le canal temps réel").toBeGreaterThan(0);
    for (const e of RAHMEN_KONSOLE_ERWARTET) {
      expect(e.muster.length, "un motif nommé").toBeGreaterThan(0);
      expect(e.warum.trim().length, "un motif écrit en clair, il ira au rapport").toBeGreaterThan(0);
      expect(e.hoechstens, "un plafond — jamais de renonciation muette").toBeGreaterThan(0);
    }
  });

  it("② une sonde qui ne déclare RIEN ne rougit plus pour le canal — c'est le cœur du n°395", () => {
    const t = konsoleSortieren([CANAL], RAHMEN_KONSOLE_ERWARTET);
    expect(t.erreurs, "la ligne du canal n'accuse plus le code qu'elle traverse").toEqual([]);
    expect(t.absorbiert, "elle est absorbée, et son motif part au rapport").toHaveLength(1);
    expect(t.absorbiert[0].warum).toMatch(/n°342/);
  });

  it("③ la garde ne se desserre pas d'un pouce : le bruit jamais déclaré rougit toujours", () => {
    const t = konsoleSortieren([CANAL, INCONNU], RAHMEN_KONSOLE_ERWARTET);
    expect(t.erreurs, "un mur qui tombe reste un mur qui tombe").toEqual([INCONNU]);
  });

  it("④ un canal qui refuse SANS ARRÊT franchit le plafond et rougit — sous son nom (n°380)", () => {
    const trop = Array.from({ length: RAHMEN_KONSOLE_ERWARTET[0].hoechstens + 1 }, () => CANAL);
    const t = konsoleSortieren(trop, RAHMEN_KONSOLE_ERWARTET);
    expect(t.ueberzaehlig, "le refus de trop est compté à part").toHaveLength(1);
    expect(t.erreurs, "et jamais confondu avec le bruit inconnu").toEqual([]);
  });

  it("⑤ la déclaration de la SONDE et celle du CADRE cohabitent sans se mélanger", () => {
    const t = konsoleSortieren([CANAL, REFUS_401], [SONDE_ERWARTUNG, ...RAHMEN_KONSOLE_ERWARTET]);
    expect(t.erreurs).toEqual([]);
    expect(t.absorbiert).toHaveLength(2);
    const parLigne = Object.fromEntries(t.absorbiert.map((a) => [a.zeile, a.warum]));
    expect(parLigne[REFUS_401], "chaque ligne garde SON motif, jamais un motif fondu").toMatch(/MESURE le refus/);
    expect(parLigne[CANAL]).toMatch(/n°342/);
  });

  it("⑥ le plafond d'une sonde ne se laisse pas relever par celui du cadre", () => {
    const t = konsoleSortieren([REFUS_401, REFUS_401, REFUS_401], [SONDE_ERWARTUNG, ...RAHMEN_KONSOLE_ERWARTET]);
    expect(t.absorbiert, "deux, son plafond à elle").toHaveLength(2);
    expect(t.ueberzaehlig, "la troisième dépasse, et le cadre ne la rattrape pas").toHaveLength(1);
    expect(t.ueberzaehlig[0].plafond).toBe(2);
  });

  it("⑦ ANCIENNE LOI INTACTE : une déclaration seule, en objet, se comporte exactement comme avant", () => {
    const t = konsoleSortieren([REFUS_401, REFUS_401, INCONNU], SONDE_ERWARTUNG);
    expect(t.absorbiert).toHaveLength(2);
    expect(t.erreurs).toEqual([INCONNU]);
    expect(konsoleSortieren([REFUS_401], null).erreurs, "sans déclaration, tout rougit").toEqual([REFUS_401]);
  });
});

describe("v10 · n°395 CÂBLAGE — le cadre l'applique à TOUTES les sondes, et plus une seule ne le porte seule", () => {
  it("⑧ le SCHIRM joint la déclaration du cadre à celle de chaque sonde", () => {
    const s = SRC("scripts/v10/schirm/schirm.mjs");
    expect(s, "le cadre est importé").toMatch(/RAHMEN_KONSOLE_ERWARTET/);
    expect(s, "et il est passé au tri, avec celle de la sonde").toMatch(
      /konsoleSortieren\([^)]*RAHMEN_KONSOLE_ERWARTET/s
    );
  });

  it("⑨ AUCUNE sonde ne déclare plus le canal temps réel pour son propre compte", () => {
    const coupables = readdirSync(PROBEN)
      .filter((f) => f.endsWith(".schirm.mjs"))
      .filter((f) => /Kanal abgewiesen/.test(readFileSync(join(PROBEN, f), "utf8").replace(/\/\/[^\n]*/g, "")));
    expect(coupables, "un fait de toute l'app ne se déclare pas chez un locataire").toEqual([]);
  });

  it("⑩ le n°342 n'est pas touché : le canal écrit toujours son refus au niveau error", () => {
    const k = SRC("src/lib/kanalstatus.js");
    expect(k, "la ligne existe toujours").toMatch(/Kanal abgewiesen/);
    expect(k, "et elle part toujours au niveau error").toMatch(/sagen\("fehler", `\$\{name\} : Kanal abgewiesen/);
  });
});
