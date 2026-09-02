// ============================================================
//  SPUR · LE COEUR DU JOURNAL — ce que lib/verlauf.js promet en toutes
//  lettres, et ce qui reste en dessous.
//
//  CE QUI L'A FAIT NAITRE. Le dossier R08 rubrique A13 (« qui a pose, qui a
//  retire, qui a copie ; le Verlauf du plan ») et A14 (« le poids ») posent
//  la meme question au journal universel : il tient bon a 500 entrees, la
//  maison l'a mesure (lib/__tests__/verlauf.test.js, banc « le journal est
//  borne — MAIS rien n'est jete »). Personne n'avait pousse jusqu'au SECOND
//  seuil, celui des archives : ARCHIV_MAX = 4000, ligne 30 de verlauf.js.
//
//  CE QUI EST MESURE ICI, jamais suppose :
//   ① le debordement des ARCHIVES : la doyenne sort du fichier sans un mot,
//     alors que le commentaire de la ligne 30 promet « ce qui sort de la
//     fenetre vive part aux archives — rien n'est jete en douce ».
//   ② la rectification (n°160) dont l'entree d'origine a bascule aux
//     archives : la marque a l'ecran disparait, et l'ecran metier reaffiche
//     la valeur DEMENTIE, exactement comme avant le 15.08.
//   ③ l'acteur deja transforme en texte par l'appelant : la garde du n°159
//     regarde les objets et laisse passer « [object Object] » — la chaine
//     meme qui fut mesuree DEUX FOIS en production (en-tete de verlauf.js).
//
//  Ce banc n'ecrit rien en production : KV en memoire (setDemo), aucun reseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../lib/storage.js";
import {
  logEreignis, verlaufListe, verlaufArchiv, richtigstellungenZu, akteurPerson,
  setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY,
} from "../lib/verlauf.js";

const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

/** Une entree de journal deja formee, telle qu'elle vit dans le KV. */
const eintrag = (i, extra = {}) => ({
  id: "e" + i, ts: "2026-0" + (1 + (i % 9)) + "-01T08:00:00.000Z",
  domaene: "plan", aktion: "a" + i, akteur: "Wilfrid", rolle: "Administrator",
  ref: null, details: null, demo: false, ...extra,
});

// ------------------------------------------------------------
//  A14 · LE POIDS — le second seuil, celui que personne n'avait pousse.
// ------------------------------------------------------------
describe("SPUR · A14 — le journal sous son propre poids", () => {
  it("SAIN — le premier seuil tient : la fenetre vive reste a 500 et le trop-plein part aux archives", async () => {
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => eintrag(i)));
    await logEreignis({ domaene: "plan", aktion: "neu" });
    expect((await sGet(EVENTLOG_KEY, [])).length, "fenetre vive").toBe(500);
    const archiv = await sGet(EVENTLOG_ARCHIV_KEY, []);
    expect(archiv.length, "la doyenne est archivee, pas jetee").toBe(1);
    expect(archiv[0].aktion).toBe("a0");
  });

  // 02.09.2026 — decision de Wilfrid, les 245 : rien n'est jete en douce, au
  // second seuil comme au premier. Ce que cela remplace : le CHOIX documente
  // \`ARCHIV_MAX = 4000\` comme borne qui coupe par la tete — il devient un
  // SEUIL D'ALERTE, et le franchissement laisse sa propre entree.
  it("REPARE — a 4000 archives, la doyenne n'est plus jetee : « rien n'est jete en douce »", async () => {
    // ENTREES : archives deja pleines (4000, la plus vieille nommee arch-0),
    // fenetre vive pleine (500). Puis UN acte de plus — n'importe lequel.
    await sSet(EVENTLOG_ARCHIV_KEY,
      Array.from({ length: 4000 }, (_, i) => eintrag(i, { id: "arch-" + i, aktion: "arch_a" + i })));
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => eintrag(i, { id: "vive-" + i })));

    await logEreignis({ domaene: "plan", aktion: "eine_zelle_gesetzt", ref: "KW40|3" });

    // SORTIE FAUSSE : arch-0 n'existe plus nulle part — ni aux archives, ni
    // dans la fenetre vive, et AUCUNE entree ne dit qu'on a purge quoi que
    // ce soit. Un acte de l'entreprise a quitte la maison sans proces verbal.
    const archiv = await sGet(EVENTLOG_ARCHIV_KEY, []);
    const vive = await sGet(EVENTLOG_KEY, []);
    const doyenne = [...archiv, ...vive].find((e) => e.id === "arch-0");
    expect(doyenne, "arch-0 (la doyenne) a ete jetee sans un mot").toBeTruthy();
  });

  it("REPARE — le franchissement du seuil d'archives laisse sa trace au journal", async () => {
    await sSet(EVENTLOG_ARCHIV_KEY,
      Array.from({ length: 4000 }, (_, i) => eintrag(i, { id: "arch-" + i, aktion: "arch_a" + i })));
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => eintrag(i, { id: "vive-" + i })));
    await logEreignis({ domaene: "plan", aktion: "eine_zelle_gesetzt" });
    // Le cahier §1 : « chaque operation doit apparaitre dans un Verlauf clair ».
    // Purger 1 entree d'archive EST une operation de l'app.
    const alle = [...(await verlaufListe()), ...(await verlaufArchiv())];
    const purge = alle.find((e) => /archiv|purge|verworfen|geloescht/i.test(String(e.aktion)));
    expect(purge, "aucune entree ne nomme la purge des archives").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — la rectification du n°160 et la duree de sa vie.
// ------------------------------------------------------------
describe("SPUR · A13 — la rectification et l'age du journal", () => {
  it("SAIN — tant que l'origine est dans la fenetre vive, la marque trouve sa rectification", async () => {
    const bezug = { weekTag: "KW33", bi: 0, tag: 1 };
    const quelle = eintrag(1, { id: "q1", aktion: "status_gesetzt", ref: { ...bezug, baustelle: "P-Bank" },
      vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt" });
    const richtig = eintrag(2, { id: "r1", aktion: "eintrag_richtiggestellt",
      ref: { korrigiert: "q1" }, grund: "die Schicht war NICHT ausgefallen" });
    const treffer = richtigstellungenZu([quelle, richtig], bezug);
    expect(treffer.length, "la marque a un motif a montrer").toBe(1);
    expect(treffer[0].grund).toBe("die Schicht war NICHT ausgefallen");
    expect(treffer[0].nachher).toBe("Ausfallschicht unbezahlt");
  });

  it.fails("DEFAUT — l'origine passee aux ARCHIVES, la rectification redevient invisible et l'ecran reaffiche la valeur dementie", async () => {
    const bezug = { weekTag: "KW33", bi: 0, tag: 1 };
    const quelle = eintrag(1, { id: "q1", aktion: "status_gesetzt", ref: { ...bezug, baustelle: "P-Bank" },
      vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt" });
    const richtig = eintrag(2, { id: "r1", aktion: "eintrag_richtiggestellt",
      ref: { korrigiert: "q1" }, grund: "die Schicht war NICHT ausgefallen" });
    // 500 entrees plus tard, l'origine est sortie de la fenetre vive : elle
    // vit aux archives. La rectification, plus recente, y est encore.
    await sSet(EVENTLOG_ARCHIV_KEY, [quelle]);
    await sSet(EVENTLOG_KEY, [richtig]);
    // RichtigstellungMarke.jsx lit EXACTEMENT ceci — verlaufListe(), rien d'autre.
    const log = await verlaufListe();
    const treffer = richtigstellungenZu(log, bezug);
    // SORTIE FAUSSE : 0. Le Wochenplan reaffiche AUSFALL · UNBEZAHLT sans un
    // mot — le defaut n°160 revient de lui-meme avec l'age du journal.
    expect(treffer.length, "la rectification a disparu de l'ecran metier").toBe(1);
  });

  it.fails("DEFAUT (KETTE) — la marque de rectification ne lit jamais les archives", () => {
    const SRC = NETT("../components/RichtigstellungMarke.jsx");
    expect(SRC, "RichtigstellungMarke lit verlaufListe seule").toContain("verlaufListe");
    expect(SRC, "elle n'interroge jamais verlaufArchiv — la memoire longue lui est fermee")
      .toContain("verlaufArchiv");
  });

  it("SAIN — l'ecran du Verlauf, lui, sait deplier ses archives", () => {
    const SRC = NETT("../modules/verlauf/components/VerlaufView.jsx");
    expect(SRC).toContain("verlaufArchiv");
    expect(SRC).toContain("Archiv einblenden");
  });
});

// ------------------------------------------------------------
//  A13 · QUI — la garde du n°159 et le trou qu'elle laisse.
// ------------------------------------------------------------
describe("SPUR · A13 — qui a agi, et ce qui se fait passer pour quelqu'un", () => {
  it("SAIN — un role reste un role, un objet rend sa personne", () => {
    expect(akteurPerson("Administrator")).toBeNull();
    expect(akteurPerson({ name: "Anna", rolle: "master" })).toBe("Anna");
    expect(akteurPerson("")).toBeNull();
    expect(akteurPerson(null)).toBeNull();
  });

  it("DEFAUT — « [object Object] » deja transforme en texte franchit la garde et s'inscrit comme une personne", async () => {
    // ENTREE : un appelant qui interpole (`${akteur}`) au lieu de passer
    // l'objet. C'est la chaine mesuree DEUX FOIS en production, citee dans
    // l'en-tete de verlauf.js. La garde akteurPerson ne regarde que les
    // objets VIVANTS : le cadavre textuel passe.
    setVerlaufAkteur(null);
    const ev = await logEreignis({ domaene: "plan", aktion: "zelle_gesetzt",
      akteur: String({ name: "Anna" }) });
    // SORTIE FAUSSE : akteur = "[object Object]" au journal, et l'ecran
    // affiche « 👤 [object Object] ».
    expect(ev.akteur, "un objet mort passe pour quelqu'un").toBe("System");
  });

  it("DEFAUT — un identifiant brut passe pour une personne (0c5fz6o, mesure au n°159)", async () => {
    setVerlaufAkteur(null);
    const ev = await logEreignis({ domaene: "plan", aktion: "zelle_gesetzt", akteur: "0c5fz6o" });
    // Le n°159 nomme cet identifiant parmi ce qui n'est PAS une personne.
    // La garde ne le voit pas : il n'est pas dans la liste des roles.
    expect(ev.akteur, "un identifiant brut occupe la case QUI").toBe("System");
  });

  it("SAIN — sans session ni acteur, le journal dit System et n'invente pas de role", async () => {
    setVerlaufAkteur(null);
    const ev = await logEreignis({ domaene: "plan", aktion: "ohne_niemanden" });
    expect(ev.akteur).toBe("System");
    expect(ev.rolle).toBeNull();
    expect(ev.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
