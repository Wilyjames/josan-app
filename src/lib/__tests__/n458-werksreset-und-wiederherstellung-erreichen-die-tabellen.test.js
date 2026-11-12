// ============================================================
//  n°458 — LA SORTIE D'USINE ET LA RESTAURATION ATTEIGNENT LES TABLES,
//          ET LA PREUVE N'EXISTAIT NULLE PART.
//
//  D'OÙ VIENT CE BANC. Décision ⑩ de le propriétaire, 24.09.2026 : « corriger d'abord
//  (la sortie d'usine et la restauration doivent atteindre les tables), PUIS
//  lever la marque de divergence avec son motif ». La marque, posée par la
//  migration k2 le 12.09 avec le motif « la sortie d'usine et la restauration
//  n'atteignent aucune table », est ouverte depuis dans les deux mondes.
//
//  CE QUE LA MESURE A DONNÉ AVANT D'ÉCRIRE UNE LIGNE. Le serveur porte les
//  quatre fonctions du second étage — `sicherung_tabellen_schreiben`,
//  `werksreset_tabellen`, `wiederherstellung_tabellen`, `betriebsdaten_
//  zaehlen` — dans les DEUX mondes, exécutables par le compte connecté,
//  identiques octet pour octet retours chariot retirés (porte SQL, 24.09).
//  Et le code les appelle : `werksReset` photographie les tables puis les
//  vide, `backupWiederherstellen` les rend quand la photo porte leur
//  identifiant. La correction demandée par ⑩ EXISTE, depuis la migration k4b
//  du 12.09, « les gestes atteignent le navigateur ».
//
//  CE QUI MANQUAIT : AUCUN BANC NE CITAIT CES FONCTIONS. Pas par oubli, par
//  construction : tous les bancs de la sortie d'usine tournent en DÉMO
//  (`setDemo(true)`), et la branche des tables commence par « pas en démo ».
//  Elle n'était donc jamais exécutée par un banc. Une correction que rien ne
//  garde se défait sans bruit — c'est arrivé à ⑤ et ⑥ le matin même.
//
//  CE QUE CE BANC GARDE, hors démo, contre un faux serveur aussi avare que le
//  vrai (un thenable nu, n°447) :
//   ① l'ordre : la PHOTO des tables part AVANT le vidage, jamais l'inverse ;
//   ② si le vidage échoue, la maison POSE la marque de divergence, avec le
//     geste que la table accepte (« werksreset ») — elle ne se tait pas ;
//   ③ si la photo échoue, le vidage ne part PAS : détruire sans photo rendrait
//     le geste irréversible, et la carte de l'écran promet le contraire ;
//   ④ une restauration dont la photo porte l'identifiant des tables les REND ;
//   ⑤ une restauration d'une photo d'avant les tables pose la marque
//     (« wiederherstellung ») au lieu de se dire complète.
//
//  CE QUE CE BANC NE DIT PAS : que la marque du 12.09 peut être levée. Il dit
//  que sa CAUSE est corrigée et gardée. La lever reste la signature de
//  le propriétaire, avec son motif — après ce banc, jamais avant.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { werksReset } from "../../modules/demo/global.js";
import { sammleBackup, backupWiederherstellen } from "../backup.js";

globalThis.__n458 = { appels: [], panne: null };

/** Un thenable NU, comme `PostgrestFilterBuilder` : `then` et rien d'autre. */
const konstrukteur = (wert) => ({
  then: (aufloesen) => { aufloesen(wert); return Promise.resolve(wert); },
});
const antwort = (nom) => {
  if (globalThis.__n458.panne === nom) return { data: null, error: new Error(`refus simulé: ${nom}`) };
  switch (nom) {
    case "sicherung_ablegen": return { data: "sich-n458-0001", error: null };
    case "sicherung_tabellen_schreiben": return { data: { tabellen: 3, zeilen: 12 }, error: null };
    case "werksreset_tabellen": return { data: { vorher: { zeilen: 12 }, nachher: { zeilen: 0 } }, error: null };
    case "wiederherstellung_tabellen": return { data: { tabellen: 3, zeilen: 12 }, error: null };
    case "divergenz_setzen": return { data: "marke-n458", error: null };
    default: return { data: null, error: null };
  }
};
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => {
      globalThis.__n458.appels.push({ nom, args: args || {} });
      return konstrukteur(antwort(nom));
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const noms = () => globalThis.__n458.appels.map((a) => a.nom);
const appel = (nom) => globalThis.__n458.appels.find((a) => a.nom === nom) || null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  // HORS démo : c'est tout l'intérêt. En démo, la branche des tables se saute
  //  elle-même, et le banc ne mesurerait que le premier étage.
  setDemo(false); setGlobalDemo(false);
  globalThis.__n458 = { appels: [], panne: null };
});

describe("n°458 — le faux serveur est aussi avare que le vrai", () => {
  it("le constructeur n'a ni catch ni finally", () => {
    const k = konstrukteur({});
    expect(typeof k.then).toBe("function");
    expect(k.catch).toBeUndefined();
    expect(k.finally).toBeUndefined();
  });
});

describe("n°458 ① — la sortie d'usine photographie les tables AVANT de les vider", () => {
  it("les trois appels partent, dans cet ordre, et aucune marque n'est posée", async () => {
    await werksReset("Banc n458", "master", "n458 — preuve de ⑩");
    const n = noms();
    const iPhoto = n.indexOf("sicherung_tabellen_schreiben");
    const iLeeren = n.indexOf("werksreset_tabellen");
    expect(n, "la photo du second étage n'est jamais demandée").toContain("sicherung_ablegen");
    expect(iPhoto, "les tables ne sont pas photographiées").toBeGreaterThanOrEqual(0);
    expect(iLeeren, "les tables ne sont pas vidées : la sortie d'usine s'arrête au magasin").toBeGreaterThanOrEqual(0);
    expect(iPhoto, "détruire avant de photographier ne photographierait rien").toBeLessThan(iLeeren);
    expect(n, "rien n'a échoué : aucune marque de divergence ne doit naître").not.toContain("divergenz_setzen");
    expect(appel("werksreset_tabellen").args.p_trocken, "pas d'essai à blanc en vrai").toBe(false);
  });
});

describe("n°458 ② — si le vidage échoue, la maison pose la marque au lieu de se taire", () => {
  it("divergenz_setzen part avec le geste que la table accepte", async () => {
    globalThis.__n458.panne = "werksreset_tabellen";
    await werksReset("Banc n458", "master", "n458 — vidage refusé");
    const m = appel("divergenz_setzen");
    expect(m, "un échec avalé ici referait exactement le mensonge du 12.09").toBeTruthy();
    expect(m.args.p_geste).toBe("werksreset");
    expect(String(m.args.p_grund || "")).toMatch(/tables|Tabellen/i);
  });
});

describe("n°458 ③ — si la photo échoue, le vidage ne part PAS", () => {
  it("détruire sans photo rendrait le geste irréversible", async () => {
    globalThis.__n458.panne = "sicherung_tabellen_schreiben";
    await werksReset("Banc n458", "master", "n458 — photo refusée");
    expect(noms(), "le vidage est parti sans photo : le geste n'est plus réversible").not.toContain("werksreset_tabellen");
  });
});

describe("n°458 ④ et ⑤ — la restauration rend les tables, ou dit qu'elle ne le peut pas", () => {
  it("④ une photo qui porte l'identifiant des tables les fait rendre, sans marque", async () => {
    const foto = await sammleBackup();
    foto.tabellenSicherungId = "sich-n458-0001";
    const r = await backupWiederherstellen(foto, { rolle: "master",  schnappschuss: false, wer: "Banc n458" });
    const w = appel("wiederherstellung_tabellen");
    expect(w, "la restauration s'est arrêtée au magasin").toBeTruthy();
    expect(w.args.p_sicherung_id).toBe("sich-n458-0001");
    expect(noms()).not.toContain("divergenz_setzen");
    expect(r && r.tabellen && r.tabellen.zeilen, "le retour doit dire ce qui a été rendu").toBe(12);
  });

  it("⑤ une photo d'AVANT les tables ne se dit pas complète : elle pose la marque", async () => {
    const foto = await sammleBackup();
    delete foto.tabellenSicherungId;
    const r = await backupWiederherstellen(foto, { rolle: "master",  schnappschuss: false, wer: "Banc n458" });
    expect(noms()).not.toContain("wiederherstellung_tabellen");
    const m = appel("divergenz_setzen");
    expect(m, "une restauration partielle qui se tait est le défaut même du 12.09").toBeTruthy();
    expect(m.args.p_geste).toBe("wiederherstellung");
    expect(r && r.tabellen && r.tabellen.uebersprungen, "le retour doit dire que les tables ont été sautées").toBeTruthy();
  });

  // F12c (l-f12, 11.11.2026) — LE MOTIF DE LA MARQUE SE LIT À L'ÉCRAN DE LA
  // DIAGNOSE (« Divergenz … offen — <motif> ») : il s'écrit en allemand, comme
  // celui de la cascade depuis le 04.11 (AUD-D19-G1-003/005).
  const FRANZ = /restauration|photographie|n a pas atteint|magasin|instant/i;
  it("⑤b F12c — le motif d'une photo sans tables est allemand", async () => {
    const foto = await sammleBackup();
    delete foto.tabellenSicherungId;
    await backupWiederherstellen(foto, { rolle: "master",  schnappschuss: false, wer: "Banc n458" });
    const g = String(appel("divergenz_setzen").args.p_grund || "");
    expect(g).toMatch(/^Die Sicherung enthielt keine Tabellen: /);
    expect(g).not.toMatch(FRANZ);
  });
  it("⑥ F12c — tables refusées par le serveur : la marque part, motif allemand suivi de la cause", async () => {
    const foto = await sammleBackup();
    foto.tabellenSicherungId = "sich-n458-0001";
    globalThis.__n458.panne = "wiederherstellung_tabellen";
    const r = await backupWiederherstellen(foto, { rolle: "master",  schnappschuss: false, wer: "Banc n458" });
    expect(r.tabellen.fehler).toBe("refus simulé: wiederherstellung_tabellen");
    const m = appel("divergenz_setzen");
    expect(m, "la marque est posée").toBeTruthy();
    expect(m.args.p_geste).toBe("wiederherstellung");
    expect(m.args.p_grund).toBe("Die Wiederherstellung hat die Tabellen nicht erreicht: refus simulé: wiederherstellung_tabellen");
  });
});
