// ============================================================
//  LAUF 4 · GS-0 · D1 ② — LA PORTE DEMANDE LE DROIT À CHAQUE APPEL, ET
//  L'ADAPTATEUR DU BANC NE LE PASSE PAS : « refusé au BON acteur ».
//
//  CE QUE LA PREUVE DIT, ET POURQUOI ELLE SE CONTREDIT TOUTE SEULE.
//  `backup.backupWiederherstellen` · GOOD ACTOR, colonne CODE verte
//  (BEWEIS-BANC-2026-11-27.jsonl:250) :
//      « refusé au bon acteur (master) : Nur der Administrator (Master) darf das. »
//  L'acteur joué EST le master, et le refus dit « seul le master peut ». Les
//  deux ne peuvent pas être vrais en même temps — sauf si la porte n'a jamais
//  SU qui l'appelait.
//
//  CE QUE LA PORTE DEMANDE, ET DEPUIS QUAND. 17.10.2026 (BUGS-947 · train 4,
//  W1), `lib/backup.js:1031-1043` : « LE DROIT SE DEMANDE A LA PORTE. Les trois
//  pouvoirs d'admin de ce fichier … n'etaient gardes que par l'ECRAN … “Le
//  bouton peut se cacher, le magasin doit refuser” — la porte demande desormais
//  le role a CHAQUE appel … L'acteur (`wer`) reste la PERSONNE pour la trace
//  (n°159) ; `rolle` est le DROIT, et les deux ne se confondent pas. »
//  La signature le dit aussi : `backupWiederherstellen(obj, { schnappschuss,
//  wer, rolle = null })`, et `nurMaster(rolle)` est la PREMIÈRE ligne du corps.
//
//  CE QUE L'ADAPTATEUR PASSE (`banc/aufrufer.mjs:1752-1753`) :
//      "backup.backupWiederherstellen": registerTor("obj", ["schnappschuss", "wer"],
//        { sache: "Datensicherung", sitzung: { wer: "name" }, huelle: "optionen" })
//  Deux champs de second rang — `schnappschuss` et `wer` — et une seule source
//  de session, `wer: "name"`. **`rolle` n'est nulle part**, donc la porte reçoit
//  son défaut `null`, et `nurMaster(null)` refuse. Le refus est fabriqué par le
//  banc, et la mention « au bon acteur » dans le motif en est la preuve même :
//  le contrôle sait qui il joue, la porte ne le sait pas.
//
//  LE REMÈDE EST D'UNE LIGNE, ET L'ADAPTATEUR SAIT DÉJÀ LE FAIRE.
//  `registerTor` (l.594-618) traite une source de session nommée `"drole"` :
//      const dSession = source === "drole" ? (ctx.akteur && ctx.akteur.drole) : …
//  Il suffit d'ajouter `"rolle"` aux champs et `rolle: "drole"` à `sitzung` —
//  comme `projekteRepository.varianteAnnehmen` le fait trente lignes plus haut
//  (`drole: o.drole || e.drole || (ctx.akteur && ctx.akteur.drole)`).
//  PROPRIÉTAIRE : **K2**, `banc/aufrufer.mjs`. Classe C du §2.
//  **Aucune ligne de produit ne change ici**, et surtout pas `nurMaster` : son
//  refus devant un appel qui ne dit pas son rôle est exactement ce que le 17.10
//  a voulu. Remettre `rolle` à l'ambiant dans la porte referait le défaut que
//  ce commentaire-là a fermé : le magasin se remettrait à croire l'écran.
//
//  CE QUE CE BANC NE DIT PAS : si les deux portes sœurs du même fichier
//  (`dashboardsZuruecksetzen`, `adminProtokolleLoeschen`) souffrent du même
//  manque. Elles ne sont pas dans mes cellules et je ne les joue pas ; mais
//  elles portent le MÊME `nurMaster(rolle)`, et cela se vérifie sans rejouer.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { backupWiederherstellen } = await import("../../lib/backup.js");

const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const BACKUP = "src/lib/backup.js";
const REFUS_DROIT = "Nur der Administrator (Master) darf das.";
/** Une photo volontairement vide : la garde du droit parle AVANT elle
 *  (`nurMaster` est la première ligne du corps), donc ce banc n'a pas besoin
 *  d'une sauvegarde valide pour mesurer QUI refuse. */
const PHOTO = { quelle: "GS-0" };

const motif = async (opt) => {
  try { await backupWiederherstellen(PHOTO, opt); return null; }
  catch (e) { return e.message; }
};

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("LAUF 4 · GS-0 · D1 ② le droit se demande à la porte, et l'adaptateur ne le passe pas", () => {
  it("① LE CHEMIN DU BANC : sans `rolle`, la porte refuse — même avec la personne du master", async () => {
    expect(await motif({ schnappschuss: false, wer: "le propriétaire" })).toBe(REFUS_DROIT);
  });

  it("② AVEC `rolle: \"master\"`, la garde du droit se taît : c'est la garde SUIVANTE qui parle", async () => {
    const m = await motif({ schnappschuss: false, wer: "le propriétaire", rolle: "master" });
    expect(m).not.toBe(REFUS_DROIT);                 // le droit ne refuse plus
    expect(m).toBeTruthy();                          // la photo vide, elle, est refusée
    expect(m).not.toMatch(/Administrator/);
  });

  it("③ la garde n'est pas décorative : un autre profil est refusé, et c'est tout le sens du 17.10", async () => {
    expect(await motif({ schnappschuss: false, wer: "Sabine Krug", rolle: "lohn" })).toBe(REFUS_DROIT);
    expect(await motif({ schnappschuss: false, wer: "le propriétaire", rolle: null })).toBe(REFUS_DROIT);
    // et la maison distingue la personne du droit, à sa ligne
    expect(readFileSync(BACKUP, "utf8"))
      .toMatch(/L'acteur \(`wer`\) reste la PERSONNE pour la\s*\n\/\/\s*trace \(n°159\) ; `rolle` est le DROIT/);
  });

  // 05.11.2026 (banc, 18e08856d/0c639d356) — RÉPARÉ DANS L'ADAPTATEUR : il
  // passe désormais `rolle`, tiré de la session (`sitzung.rolle: "drole"`) par
  // la mécanique de `registerTor` qui existait déjà. La porte juge donc le
  // droit du compte qui joue, et non plus un rôle absent.
  it("④ RÉPARÉ : l'adaptateur porte `rolle`, fourni par la session au moyen de `registerTor`", () => {
    const src = readFileSync(AUFRUFER, "utf8");
    const i = src.indexOf('"backup.backupWiederherstellen": registerTor(');
    expect(i).toBeGreaterThan(-1);
    const ligne = src.slice(i, src.indexOf("\n", src.indexOf("huelle", i)) + 1);
    expect(ligne).toContain('["schnappschuss", "wer", "rolle"]');   // le droit y est
    expect(ligne).toContain('sitzung: { wer: "name", rolle: "drole" }'); // lu dans la session
    // la mécanique qui l'apporterait existe déjà dans `registerTor`
    expect(src).toContain('const dSession = source === "drole" ? (ctx.akteur && ctx.akteur.drole)');
    // et une autre porte s'en sert, trente lignes plus haut
    expect(src).toContain("drole: o.drole || e.drole || (ctx.akteur && ctx.akteur.drole) || null,");
  });
});
