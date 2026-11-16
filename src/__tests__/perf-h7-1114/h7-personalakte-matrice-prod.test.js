// ============================================================
//  H7 (train 42) · 04-13 — LA MÊME QUESTION, POSÉE À LA VRAIE MATRICE.
//
//  Demandé par a2-droits (relecture du 14.11) : le banc voisin
//  (h7-boot-ma-sans-personalakte.test.js) double `hatRecht` avec une table
//  INVENTÉE. Il prouve la logique de `akteNoetig()`, pas l'effet réel sur les
//  profils de la maison. Celui-ci ne double rien du côté des droits : il charge
//  la matrice de PRODUCTION telle que le dépôt la porte
//  (src/__tests__/ln-ordre-1112/daten/rollenrechte-prod-1112.json — 1873 lignes
//  de public.role_permissions, lues en prod le 12.11) par le MÊME chemin que
//  l'app (`setRechteZeilen`), et pose la question pour sept profils.
//
//  Ce que la matrice de prod dit, et que ce banc tient :
//    personal.akte_lesen : administrator, geschaeftsfuehrung,
//                          qualitaetsmanagement, verwaltung
//    personal.select     : administrator, geschaeftsfuehrung, verwaltung
//  Donc la Personalakte se lit encore pour master, chefin, qm et verwaltung,
//  et ne part plus pour mitarbeiter, lohn et teamleiter.
//
//  POURQUOI CE BANC NE PEUT PAS ÊTRE ROUGE D'ABORD : il ne demande aucun
//  comportement neuf, il vérifie que le comportement livré est le bon pour de
//  vrais profils. Ses dents sont les TROIS cas négatifs : si la matrice n'était
//  pas chargée, ou si `akteNoetig` se trompait de sens, les trois tomberaient
//  (sans droits chargés, la prudence fait LIRE pour tout le monde). ⑤ le
//  vérifie explicitement.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const MATRICE = "src/__tests__/ln-ordre-1112/daten/rollenrechte-prod-1112.json";
const PROD = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), MATRICE), "utf8"));

const { ETAT } = vi.hoisted(() => ({ ETAT: { akteur: null } }));
// Le seul double : QUI pousse la porte. Les DROITS, eux, viennent de la prod.
vi.mock("../../lib/akteurKarte.js", () => ({ verlaufAkteur: () => ETAT.akteur }));

const LIT = ["master", "chefin", "verwaltung", "qm"];
const LIT_PAS = ["mitarbeiter", "lohn", "teamleiter"];

describe("H7 · la Personalakte et la VRAIE matrice de prod", () => {
  let akteNoetig, speicher, leser, an;
  beforeEach(async () => {
    vi.resetModules();
    an = true;
    speicher = await import("../../lib/rechteSpeicher.js");
    speicher.setRechteZeilen(PROD.zeilen.map(([rolle, permission]) => ({ rolle, permission })));
    ({ akteNoetig } = await import("../../modules/verwaltung/akteNoetig.js"));
    // EN DERNIER : sur le train 42 la ligne du bus est posée, donc backendFlag.js
    // pose le VRAI lecteur au chargement et écraserait le nôtre (voir le banc
    // h7-profil-garde-ses-deux-lectures, même leçon).
    leser = await import("../../lib/imLeerlauf.js");
    leser.perfStartLeserSetzen(() => an);
  });

  it("⓪ le lecteur du banc est bien celui qui parle", () => {
    expect(leser.perfSchalterAn("perf:akte_nur_mit_recht"),
      "un autre lecteur a été posé après le nôtre : ce fichier ne prouverait rien").toBe(true);
  });

  it("① la matrice de prod est bien celle du dépôt, et elle est CHARGÉE", () => {
    expect(PROD.quelle, "la source est écrite dans le fichier").toMatch(/role_permissions/);
    expect(PROD.zeilen.length, "1873 lignes lues en prod le 12.11").toBe(PROD.anzahl);
    expect(speicher.rechteGeladen(), "sans table chargée, ce banc ne prouverait rien").toBe(true);
  });

  it("② master, chefin, verwaltung, qm : la Personalakte est TOUJOURS lue", () => {
    for (const drole of LIT) {
      ETAT.akteur = { name: "Banc", drole, droles: [drole] };
      expect(akteNoetig(), `${drole} porte le droit : sa Personalakte doit être demandée`).toBe(true);
    }
  });

  it("③ mitarbeiter, lohn, teamleiter : elle n'est plus demandée", () => {
    for (const drole of LIT_PAS) {
      ETAT.akteur = { name: "Banc", drole, droles: [drole] };
      expect(akteNoetig(), `${drole} n'a ni personal.akte_lesen ni personal.select`).toBe(false);
    }
  });

  it("④ un compte mitarbeiter qui porte AUSSI verwaltung : elle est lue (UNION, A03)", () => {
    ETAT.akteur = { name: "Banc", drole: "mitarbeiter", droles: ["mitarbeiter", "verwaltung"] };
    expect(akteNoetig(), "le serveur juge sur l'union des rôles du compte").toBe(true);
  });

  it("⑤ les dents du banc : SANS la table, la prudence fait lire pour TOUT LE MONDE", async () => {
    // C'est ce qui rendrait ② vrai sans rien prouver. Il faut donc que ③ tombe
    // dans ce cas : si la table n'est pas chargée, les sept profils lisent.
    vi.resetModules();
    const leer = await import("../../lib/imLeerlauf.js");
    leer.perfStartLeserSetzen(() => true);
    const sp = await import("../../lib/rechteSpeicher.js");
    sp.setRechteZeilen(null);
    expect(sp.rechteGeladen()).toBe(false);
    const { akteNoetig: sansTable } = await import("../../modules/verwaltung/akteNoetig.js");
    for (const drole of [...LIT, ...LIT_PAS]) {
      ETAT.akteur = { name: "Banc", drole, droles: [drole] };
      expect(sansTable(), `${drole} : sans droits chargés, on lit comme hier`).toBe(true);
    }
  });

  it("⑥ AUS : la matrice ne change rien, on lit pour tout le monde", () => {
    an = false;
    for (const drole of [...LIT, ...LIT_PAS]) {
      ETAT.akteur = { name: "Banc", drole, droles: [drole] };
      expect(akteNoetig(), `${drole} : AUS = le comportement d'aujourd'hui`).toBe(true);
    }
  });

  it("⑦ et la matrice de prod dit bien ce que ce banc affirme", () => {
    const porteurs = (recht) => PROD.zeilen.filter(([, p]) => p === recht).map(([r]) => r).sort();
    expect(porteurs("personal.akte_lesen")).toEqual(
      ["administrator", "geschaeftsfuehrung", "qualitaetsmanagement", "verwaltung"]);
    expect(porteurs("personal.select")).toEqual(
      ["administrator", "geschaeftsfuehrung", "verwaltung"]);
  });
});
