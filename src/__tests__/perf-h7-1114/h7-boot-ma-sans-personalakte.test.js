// ============================================================
//  H7 (train 42) · K3 audit 04-13 — LE DÉMARRAGE DU SALARIÉ DEMANDAIT LA
//  PERSONALAKTE QU'IL N'A PAS LE DROIT DE LIRE.
//
//  `kv.uebersicht()` (modules/verwaltung/repository.js) lit la Personalakte à
//  CHAQUE passage, en parallèle du reste. Pour un compte `mitarbeiter`, la base
//  ne rend rien (la politique la juge par `personal.akte_lesen` /
//  `personal.select`) : c'est une requête perdue à chaque démarrage.
//
//  LA PRUDENCE D'ABORD, et le banc la tient : on ne saute la lecture QUE quand
//  on SAIT que le droit manque — profil posé ET droits chargés ET aucun des deux
//  droits. Au démarrage, en démonstration, ou si les droits ne sont pas encore
//  arrivés, on lit comme hier. Un doute = on lit. Jamais une donnée perdue pour
//  gagner une requête.
//
//  `akteNoetig()` n'ÉCRIT aucun droit et n'en invente aucun : il interroge la
//  table vivante par `hatRecht`.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

const { ETAT } = vi.hoisted(() => ({
  // `rechte` : les droits que la table donne, PAR profil — c'est ainsi que
  // hatRecht(nom, drole) est interrogé, jamais hatRecht(nom) tout court.
  ETAT: { demo: false, akteur: { name: "Banc", drole: "mitarbeiter", droles: [] }, geladen: true, rechte: {}, wirft: false },
}));

vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, get DEMO() { return ETAT.demo; } };
});
vi.mock("../../lib/rechte.js", () => ({
  hatRecht: (n, drole) => {
    if (ETAT.wirft) throw new Error("table pas prête");
    if (drole === undefined) throw new Error("A2-droits-01 : hatRecht sans profil est toujours FAUX");
    return (ETAT.rechte[drole] || []).includes(n);
  },
  rechteGeladen: () => ETAT.geladen,
}));
vi.mock("../../lib/akteurKarte.js", () => ({ verlaufAkteur: () => ETAT.akteur }));

describe("H7 · le boot du salarié et la Personalakte", () => {
  let akteNoetig, schalter, an;
  beforeEach(async () => {
    vi.resetModules();
    ETAT.demo = false; ETAT.akteur = { name: "Banc", drole: "mitarbeiter", droles: [] }; ETAT.geladen = true; ETAT.rechte = {}; ETAT.wirft = false;
    an = false;
    ({ akteNoetig } = await import("../../modules/verwaltung/akteNoetig.js"));
    // EN DERNIER : voir la leçon dans h7-profil-garde-ses-deux-lectures — sur le
    // train 42, backendFlag.js pose le VRAI lecteur au chargement.
    schalter = await import("../../lib/imLeerlauf.js");
    schalter.perfStartLeserSetzen(() => an);
  });

  it("① AUS : on lit la Personalakte, exactement comme aujourd'hui", () => {
    expect(akteNoetig(), "AUS ne change rien").toBe(true);
  });

  it("② AN, et on SAIT que les deux droits manquent : on ne la demande plus", () => {
    an = true;
    expect(akteNoetig()).toBe(false);
  });

  it("③ AN mais le droit est là : on lit (les deux noms comptent)", () => {
    an = true;
    ETAT.rechte = { mitarbeiter: ["personal.akte_lesen"] };
    expect(akteNoetig()).toBe(true);
    ETAT.rechte = { mitarbeiter: ["personal.select"] };
    expect(akteNoetig()).toBe(true);
  });

  it("③bis AN et le droit vient d'un AUTRE rôle du compte : on lit (le serveur juge sur l'UNION, A03)", () => {
    an = true;
    ETAT.akteur = { name: "Banc", drole: "mitarbeiter", droles: ["mitarbeiter", "verwaltung"] };
    ETAT.rechte = { verwaltung: ["personal.select"] };
    expect(akteNoetig(), "un compte à deux rôles ne doit pas perdre sa Personalakte").toBe(true);
  });

  it("④ AN mais les droits ne sont PAS encore chargés : on lit", () => {
    an = true; ETAT.geladen = false;
    expect(akteNoetig(), "au démarrage, le doute fait lire").toBe(true);
  });

  it("⑤ AN mais aucun acteur de session : la garde se tait, donc on lit", () => {
    an = true; ETAT.akteur = null;
    expect(akteNoetig()).toBe(true);
    ETAT.akteur = { name: "Sans profil", drole: "", droles: [] };
    expect(akteNoetig(), "un acteur sans drole ne se juge pas").toBe(true);
  });

  it("⑤bis jamais hatRecht(nom) sans profil — la règle A2-droits-01", () => {
    an = true;
    // Le double jette si on l'appelle sans profil : si akteNoetig le faisait, ce
    // cas tomberait dans son catch et rendrait true, mais le banc ⑦ ci-dessous
    // ne distinguerait rien. Ici on vérifie le TEXTE, qui est sans ambiguïté.
    const S = lire("src/modules/verwaltung/akteNoetig.js");
    expect(S, "hatRecht est toujours appelé avec un profil").not.toMatch(/hatRecht\("[^"]+"\)/);
    expect(S).toMatch(/hatRecht\("personal\.akte_lesen", d\)/);
  });

  it("⑥ AN en démonstration : on lit (la vérité y est locale)", () => {
    an = true; ETAT.demo = true;
    expect(akteNoetig()).toBe(true);
  });

  it("⑦ AN et la table des droits se fâche : on lit", () => {
    an = true; ETAT.wirft = true;
    expect(akteNoetig(), "une exception ne doit jamais faire perdre une donnée").toBe(true);
  });

  it("⑧ akteNoetig n'écrit aucun droit et n'en invente aucun", () => {
    const S = lire("src/modules/verwaltung/akteNoetig.js");
    expect(S, "aucune écriture de droit").not.toMatch(/rechteSetzen|schreibListeSetzen|setRechteProfil/);
    expect(S, "c'est la table vivante qui répond").toMatch(/hatRecht/);
    expect(S, "aucun droit inventé : rien n'est posé").not.toMatch(/setRechteProfil|rechteSetzen/);
    expect(S, "les deux noms de droit sont ceux de la base").toMatch(/personal\.akte_lesen/);
    expect(S).toMatch(/personal\.select/);
  });

  it("⑨ le crochet dans repository.js : DEUX états valides, jamais un entre-deux", () => {
    // Ce fichier a un écrivain au train 41 (P43) : je ne l'écris pas, ma ligne est
    // déposée au bus (travail/M4/lignes/T42/H7.txt) et l'assembleuse l'applique (E54,
    // condition 3 du OUI de M4 du 14.11 12:39Z). Le témoin doit donc tenir AVANT et
    // APRÈS son passage — c'est ce qu'ASM-41-42 a fait basculer, à juste titre.
    // Ce qu'il interdit dans les deux cas : une ligne à moitié posée.
    const S = lire("src/modules/verwaltung/repository.js");
    // VW-17 (nuit 21.11, n°10) : la lecture prend un 3e argument « aus » (tombée sans miroir) ; le crochet reste exigé entier.
    const ancienne = /sGet\(VERWALTUNG_KEY, null(?:, aus)?\), akteLesen\(\)\]\)/;
    const posee = /sGet\(VERWALTUNG_KEY, null(?:, aus)?\), akteNoetig\(\) \? akteLesen\(\) : null\]\)/;
    if (S.includes("akteNoetig")) {
      // État APRÈS l'assembleuse : le crochet est là, entier, et il est importé.
      expect(S, "la ligne de uebersicht() porte le crochet, au Wortlaut de la fiche").toMatch(posee);
      expect(S, "et le module est importé par son chemin voisin").toMatch(
        /import \{ akteNoetig \} from "\.\/akteNoetig\.js"/);
      expect(S, "l'ANCIENNE forme ne doit plus traîner à côté").not.toMatch(ancienne);
    } else {
      // État AVANT : rien n'est écrit, et la ligne ANCIENNE est intacte pour que
      // l'assembleuse puisse la remplacer.
      expect(S, "la ligne ANCIENNE que l'assembleuse remplacera doit être intacte").toMatch(ancienne);
    }
    expect(fs.existsSync(path.resolve(process.cwd(), "src/modules/verwaltung/akteNoetig.js")),
      "le module vit à côté : « ./akteNoetig.js » depuis repository.js").toBe(true);
    const fiche = lire("docs/schalter/perf-akte-nur-mit-recht.md");
    expect(fiche, "la ligne à poser est écrite au Wortlaut dans la fiche, pour les quatre yeux").toMatch(
      /akteNoetig\(\) \? akteLesen\(\) : null/);
  });

  it("⑩ la clé est une clé CLIENT, AUS, avec sa fiche", () => {
    const f = "docs/schalter/perf-akte-nur-mit-recht.md";
    expect(fs.existsSync(path.resolve(process.cwd(), f)), f + " manque").toBe(true);
    const t = lire(f);
    expect(t).toMatch(/perf:akte_nur_mit_recht/);
    expect(t, "AUS = le comportement d'aujourd'hui").toMatch(/AUS/);
  });
});
