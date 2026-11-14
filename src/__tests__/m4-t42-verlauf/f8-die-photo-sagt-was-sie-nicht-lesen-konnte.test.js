// ============================================================
//  M4 · TRAIN 42 · F8 — LA PHOTO D'AVANT CASCADE DIT CE QU'ELLE N'A PAS PU LIRE.
//
//  MESURÉ AVANT D'ÉCRIRE (candidat 42 v2) :
//   · baustelleCascade.js:3077 prend DÉJÀ une photo JUGÉE —
//     `sammleBackupSicher({}, "Löschen abgebrochen: Stand")` (R24-01, 11.11.2026).
//     Sur la ligne v1 du 42 (m4/train42-cand-1114) c'est encore `sammleBackup()`,
//     non jugée : ce banc suppose la ligne v2.
//   · `h3FotoSicher` (backup.js:2258-2268) se sert des notes H3 pour REFUSER,
//     puis les JETTE : `if (l.length) throw …` sinon `return filet;`.
//     La photo gardée ne porte donc aucune trace de ses conditions de lecture,
//     et le refus ne laisse RIEN dans le Verlauf.
//   · Conséquence : sur le chemin qui RÉUSSIT, `unsicher` est vide par
//     construction. L'information n'existe que sur le chemin du REFUS — c'est
//     là que F8 la met au Verlauf.
//
//  CE QUE CE BANC NE FAIT PAS : il ne retire pas le refus. Le geste refuse
//  avant la première écriture, comme R24-01 l'a posé ; F8 n'ajoute QUE la
//  ligne de Verlauf, derrière un interrupteur AUS.
//
//  Mode ÉQUIPE exprès (`setDemo(false)` + faux `window.storage`) : en mode
//  démo les lectures n'ont pas de version, `frischGelesen` ne peut pas être
//  faux, et le juge H3 ne mordrait jamais. Gabarit repris de
//  src/__tests__/h3-module/h3-backup-filet-juge-a-la-lecture.test.js.
//  Aucun serveur. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// Le garde des mois de paie (`kaskadeLohnmonateGesperrt`) INTERROGE LE SERVEUR et
// refuse s'il n'y en a pas : en mode équipe il partirait avant la photo. Faux
// serveur qui ne verrouille aucun mois — ce banc juge la photo, pas ce garde.
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: [], error: null }) } }));
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { verwaisteBaustellendatenBereinigen } from "../../lib/baustelleCascade.js";
import { AUTO_RESET_BACKUP_KEY } from "../../lib/backup.js";
// L'interrupteur de F8 — déclaré de façon à ce que la porte du rendu le VOIE
// (leçon du diagnostic ⑦ du 14.11 : un nom qui ne finit pas par `_SCHALTER`
// et un argument variable sont invisibles aux cinq motifs de porte-rendu.mjs).
import { KASKADE_FOTO_H3_SCHALTER, KASKADE_FOTO_H3_AKTION, kaskadeFotoH3Aktiv } from "../../lib/kaskadeFotoH3.js";
// L'interrupteur se pose par la CARTE (gabarit de mon banc F4 : `_readFromFuerBank`),
// pas par une main ajoutée à la porte : la signature de
// `verwaisteBaustellendatenBereinigen` ne bouge pas.
import { _readFromFuerBank } from "../../data/backendFlag.js";

const PERSONNE = { name: "VT2609 Administration · Testperson Vier", drole: "master", rolle: "master" };
const ORPHELIN = "P-BST-F8-VERLASSEN";
// L'ACTION du Verlauf. ORDRE DE POSE (k1676 ⑨) : le label n'entre dans
// src/modules/verlauf/aktionen.js qu'APRÈS que cet émetteur soit dans le
// candidat, sinon « les codes MORTS de la table » passe au rouge.
const AKTION = KASKADE_FOTO_H3_AKTION;

let LAGER, KAPUTT, GESCHRIEBEN, hatteWindow;

const semaine = (tag, titel) => ({ tag, blocks: [{ titles: [titel, "", "", "", "", "", ""], days: [], pers: [], mat: [] }] });

beforeEach(async () => {
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); KAPUTT = new Map(); GESCHRIEBEN = [];
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) {
      const panne = KAPUTT.has(key) ? KAPUTT.get(key) : null;
      if (panne != null) throw Object.assign(new Error("Bank: " + key), { status: panne });
      const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 };
    },
    async getPraefix(p) {
      return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p) && LAGER.get(k) != null)
        .sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false };
    },
    async set(key, json) { GESCHRIEBEN.push(key); LAGER.set(key, json == null || json === "null" ? null : json); return { version: 2 }; },
  };
  // le droit de la cascade est SEMÉ au serveur (20261031137000), pas dans roles.js
  setRechteZeilen([{ rolle: "master", permission: "sonder.baustelle_ueberall_loeschen" }]);
  setVerlaufAkteur(PERSONNE);
  _readFromFuerBank(null);                     // AUS par défaut, à chaque cas
  await sSet("plan:index", ["KW46"]);
  await sSet("plan:week:KW46", semaine("KW46", ORPHELIN));
  await sSet("state:material", { inventar: [], bewegungen: [{ id: "m1", baustelle: ORPHELIN }], rueckgaben: [], audit: [] });
  GESCHRIEBEN.length = 0;            // le semis ci-dessus n'est pas une écriture du geste
});

afterEach(() => { _readFromFuerBank(null); setRechteZeilen([]); setVerlaufAkteur(null); if (!hatteWindow) delete globalThis.window; });

const semaines = () => [semaine("KW46", ORPHELIN)];
const ligne = async () => ((await verlaufListe()) || []).find((e) => e.aktion === AKTION) || null;
async function cascadeQuiTombe() {
  KAPUTT.set("state:material", 503);          // une lecture de la photo tombe
  let jete = null;
  try { await verwaisteBaustellendatenBereinigen(semaines(), { wer: PERSONNE.name, drole: "master" }); }
  catch (e) { jete = e; }
  return jete;
}

describe("F8 · la photo d'avant cascade dit ce qu'elle n'a pas pu lire", () => {
  it("① AUS (défaut) : le refus de R24-01 part comme avant, et RIEN n'entre au Verlauf", async () => {
    expect(await kaskadeFotoH3Aktiv(), "l'interrupteur est AUS par défaut").toBe(false);
    const jete = await cascadeQuiTombe();
    expect(jete, "la photo illisible refuse le geste").toBeTruthy();
    // Le refus REPART INTACT et porte le nom des cles non sures (backup.js l.2266,
    // jeton M4). C est vrai AUSSI sous AUS : (A) ne pose rien dans la photo, il
    // n ajoute qu un champ sur l ERREUR, que seul l appelant du geste voit.
    expect(jete.h3Unsicher, "le refus nomme la cle illisible, AUS comme ALLUME").toContain("state:material");
    expect(String(jete.message)).toMatch(/nicht vollständig lesbar/);
    expect(GESCHRIEBEN, "rien n'est écrit : le refus part avant la première écriture").toEqual([]);
    expect(await sGet(AUTO_RESET_BACKUP_KEY, null), "aucune photo creuse posée").toBe(null);
    expect(await ligne(), "AUS : pas de ligne neuve au Verlauf").toBe(null);
  });

  it("② ALLUMÉ : même refus, rien d'écrit, et UNE ligne au Verlauf qui nomme la clé illisible", async () => {
    _readFromFuerBank({ [KASKADE_FOTO_H3_SCHALTER]: "an" });
    expect(await kaskadeFotoH3Aktiv(), "l'interrupteur est ALLUMÉ pour ce cas").toBe(true);
    const jete = await cascadeQuiTombe();
    expect(jete, "le refus reste : F8 n'ouvre pas la porte").toBeTruthy();
    // Les SEULES écritures permises sont celles du journal lui-même (la ligne que
    // F8 ajoute, plus son jalon `state:eventlog_stand`). Aucun magasin métier.
    expect(GESCHRIEBEN.filter((k) => !String(k).startsWith("state:eventlog")),
      "aucun magasin métier touché : le refus part avant la première écriture").toEqual([]);
    expect(GESCHRIEBEN.some((k) => String(k).startsWith("state:eventlog")),
      "le journal, lui, a bien écrit la ligne").toBe(true);
    const e = await ligne();
    expect(e, "ALLUMÉ : la ligne de Verlauf existe").toBeTruthy();
    expect(e.akteur, "l'acteur est la personne, pas un poste (F4)").toBe(PERSONNE.name);
    const dit = `${e.grund || ""} ${JSON.stringify(e.details || {})}`;
    expect(dit, "la clé illisible est nommée (en (B) par le texte du refus ; après (A) aussi dans details.unsicher)").toMatch(/state:material/);
    expect(Array.isArray((e.details || {}).unsicher), "le champ des clés non sûres existe dès (B), vide avant (A)").toBe(true);
  });

  it("③ ALLUMÉ, photo saine : la photo laisse passer et n'écrit aucune ligne", async () => {
    _readFromFuerBank({ [KASKADE_FOTO_H3_SCHALTER]: "an" });
    let jete = null;
    try { await verwaisteBaustellendatenBereinigen(semaines(), { wer: PERSONNE.name, drole: "master" }); }
    catch (e) { jete = e; }
    // Le geste va PLUS LOIN que la photo et tombe ensuite faute de dos de plan
    // dans ce banc (`plan_woche_schreiben`) : c'est précisément la preuve que la
    // photo l'a laissé passer. Ce qui compte ici : ce n'est pas le refus de la photo.
    expect(String((jete && jete.message) || ""), "aucune lecture tombée : la photo ne refuse pas")
      .not.toMatch(/nicht vollständig lesbar/);
    expect(await ligne(), "pas de ligne quand rien n'est illisible").toBe(null);
  });

  // ----- (A) : ce qui est DÉPOSÉ (backup.js l.2266/2267 au jeton M4) -----

  async function gesteBisZurAblage() {
    // Le geste va plus loin que la photo et tombe ensuite faute de dos de plan
    // dans ce banc ; la photo, elle, est DÉJÀ déposée (baustelleCascade.js:3078).
    try { await verwaisteBaustellendatenBereinigen(semaines(), { wer: PERSONNE.name, drole: "master" }); } catch { /* attendu */ }
    return await sGet(AUTO_RESET_BACKUP_KEY, null);
  }

  it("⑤ AUS : le stand déposé est identique à celui d'avant F8 — aucun champ en plus", async () => {
    const foto = await gesteBisZurAblage();
    expect(foto, "la photo est bien déposée").toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(foto, "h3"), "AUS : pas de champ h3 dans le stand déposé").toBe(false);
    expect(foto.keys && typeof foto.keys, "le stand garde sa forme").toBe("object");
    expect(foto.version, "BACKUP_VERSION n'est pas touché par F8").toBeDefined();
  });

  it("⑥ ALLUMÉ : le stand déposé dit qu'il a été JUGÉ, et rien n'est incertain", async () => {
    _readFromFuerBank({ [KASKADE_FOTO_H3_SCHALTER]: "an" });
    const foto = await gesteBisZurAblage();
    expect(foto && foto.h3, "ALLUMÉ : le stand porte ses notes").toBeTruthy();
    expect(foto.h3.gejudged, "ce stand est passé par le juge de R24-01").toBe(true);
    expect(foto.h3.unsicher, "rien d'incertain : sinon le geste aurait refusé avant ce dépôt").toEqual([]);
    expect(foto.h3.fotografiert, "le compte se lit sur la photo elle-même").toBeGreaterThan(0);
    expect(Object.keys(foto.h3).sort(), "le champ ne dit QUE cela").toEqual(["fotografiert", "gejudged", "unsicher"]);
    expect(foto.keys && typeof foto.keys, "le stand garde sa forme").toBe("object");
  });

  it("⑦ ALLUMÉ + refus : la ligne NOMME la clé illisible dans details.unsicher", async () => {
    _readFromFuerBank({ [KASKADE_FOTO_H3_SCHALTER]: "an" });
    await cascadeQuiTombe();
    const e = await ligne();
    expect(e, "la ligne existe").toBeTruthy();
    expect((e.details || {}).unsicher, "les clés non sûres sont nommées, pas recopiées d'un texte").toContain("state:material");
  });

  it("⑧ le refus est LE MÊME, AUS et ALLUMÉ : même classe, même message, et rien de plus que h3Unsicher", async () => {
    // Condition de la relecture tierce (DIAG, 14.11.2026) : sans elle, remplacer
    // l'`Object.assign` de backup.js l.2266 par une erreur neuve laisserait ce
    // banc vert alors que l'écran, le hotfix de cascade et les bancs r26 — qui
    // lisent ce refus — verraient passer autre chose. Mutant qui doit la tuer :
    // `throw new Error("Stand nicht lesbar")` à la place de la l.2266.
    const nehmen = async () => { const j = await cascadeQuiTombe(); return { nom: j.constructor.name, msg: String(j.message), eigene: Object.keys(j) }; };
    _readFromFuerBank(null);
    const aus = await nehmen();
    _readFromFuerBank({ [KASKADE_FOTO_H3_SCHALTER]: "an" });
    const an = await nehmen();
    expect(an, "la ligne de Verlauf est la SEULE différence entre AUS et ALLUMÉ").toEqual(aus);
    expect(aus.nom, "le refus de R24-01 reste une Error nue").toBe("Error");
    expect(aus.msg, "le texte de R24-01, mot pour mot").toBe("Löschen abgebrochen: Stand nicht vollständig lesbar (state:material)");
    expect(aus.eigene, "(A) n'ajoute QUE h3Unsicher sur l'erreur : pas de verweigert, rien d'autre").toEqual(["h3Unsicher"]);
  });

  it("④ la clé de l'interrupteur est celle de la fiche", () => {
    expect(KASKADE_FOTO_H3_SCHALTER).toBe("planung:kaskade_foto_h3");
  });
});
