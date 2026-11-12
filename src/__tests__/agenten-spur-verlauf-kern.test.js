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
//  CE QUI FUT MESURE ICI, jamais suppose — et ce qu'il en reste :
//   ① le debordement des ARCHIVES : la doyenne sortait du fichier sans un mot,
//     alors que le commentaire de la ligne 30 promet « ce qui sort de la
//     fenetre vive part aux archives — rien n'est jete en douce ».
//     REPARE le 02.09.2026 (lib/verlauf.js) : ARCHIV_MAX est devenu un SEUIL
//     D'ALERTE, et son franchissement laisse sa propre entree.
//   ② la rectification (n°160) dont l'entree d'origine a bascule aux
//     archives : la marque a l'ecran disparaissait, et l'ecran metier
//     reaffichait la valeur DEMENTIE, exactement comme avant le 15.08.
//     REPARE en DEUX temps — la jointure a pris sa 3e source le 02.09
//     (`richtigstellungenZu(log, bezug, auchArchiv)`), et l'ECRAN a ouvert
//     l'archive le 03.09.2026 (components/RichtigstellungMarke.jsx), seul
//     geste qui ferme le defaut : une jointure que personne n'appelle ne
//     remet aucune marque sur aucun Wochenplan.
//   ③ l'acteur deja transforme en texte par l'appelant : la garde du n°159
//     ne regardait que les objets et laissait passer « [object Object] » — la
//     chaine meme qui fut mesuree DEUX FOIS en production (en-tete de
//     verlauf.js) — ainsi qu'un identifiant brut (0c5fz6o).
//     REPARE le 02.09.2026 (`akteurPerson`, Q10 tranchee par le propriétaire).
//
//  Ce banc n'ecrit rien en production : KV en memoire (setDemo), aucun reseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../lib/storage.js";
import {
  logEreignis, verlaufListe, verlaufArchiv, richtigstellungenZu, akteurPerson,
  richtigstellungenMitArchiv, richtigstellungsArchiv,
  setVerlaufAkteur, EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY,
} from "../lib/verlauf.js";

const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** Une entree de journal deja formee, telle qu'elle vit dans le KV. */
const eintrag = (i, extra = {}) => ({
  id: "e" + i, ts: "2026-0" + (1 + (i % 9)) + "-01T08:00:00.000Z",
  domaene: "plan", aktion: "a" + i, akteur: "le propriétaire", rolle: "Administrator",
  ref: null, details: null, demo: false, ...extra,
});

// ------------------------------------------------------------
//  A14 · LE POIDS — le second seuil, celui que personne n'avait pousse.
// ------------------------------------------------------------
describe("SPUR · A14 — le journal sous son propre poids", () => {
  it("SAIN — le premier seuil tient : la fenetre vive reste a 500 et le trop-plein part aux archives", async () => {
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => eintrag(i)));
    await logEreignis({ domaene: "plan", aktion: "neu" });
    // 12.10.2026 · n°484 — ON LE DEMANDE AU LECTEUR, PLUS A LA CLEF, et c'est
    // le MEME deplacement que la clause 480 a fait pour l'archive trois lignes
    // plus bas. La fenetre vive s'ecrit desormais par tranches de jour :
    // `state:eventlog` est la tranche du JOUR EN COURS, et c'est tout le
    // correctif (250 Ko qui ne partent plus au serveur a chaque acte). Ce que
    // ce banc garde est la BORNE et la CONSERVATION, pas un nom de clef.
    // La fenetre se vide par PAQUETS de cinquante et ne depasse jamais sa
    // borne : elle flotte entre 450 et 500. C'est le prix nomme du correctif
    // (la tranche la plus ancienne n'est plus reecrite a chaque acte, mais une
    // fois par paquet) ; ce que ce banc garde est la borne, pas un chiffre.
    const fenster = await verlaufListe();
    expect(fenster.length, "fenetre vive : jamais plus de 500").toBeLessThanOrEqual(500);
    expect(fenster.length, "et jamais moins que la borne moins un paquet").toBeGreaterThan(440);
    // 08.10.2026 · clause 480 — ON LE DEMANDE AU LECTEUR, PLUS A LA CLEF.
    // L'archive ne tient plus dans `state:eventlog_archiv` : elle s'ecrit par
    // tranches de jour, et cette clef est devenue celle des temps anciens, que
    // plus rien ne reecrit (c'est tout le correctif : 1,46 Mo que la base ne
    // recoit plus a chaque acte). Ce que ce banc garde est la CONSERVATION,
    // pas un nom de clef : `verlaufArchiv()` est ce que les ecrans appellent.
    const archiv = await verlaufArchiv();
    // n°484 : un paquet est sorti, pas une seule entree — et la DOYENNE en
    // fait partie, ce qui est ce que ce cas garde.
    expect(archiv.length, "la doyenne est archivee, pas jetee").toBe(500 + 1 - fenster.length);
    expect(archiv.some((e) => e.aktion === "a0"), "la doyenne (a0) est dedans").toBe(true);
    expect((await sGet(EVENTLOG_ARCHIV_KEY, [])).length,
      "et l'ancienne clef unique n'a pas ete reecrite").toBe(0);
  });

  // 02.09.2026 — decision de le propriétaire, les 245 : rien n'est jete en douce, au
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

  // 03.09.2026 — REPARE. Ce que cela remplace : `RichtigstellungMarke.jsx`
  // n'ouvrait QUE la fenetre vive (`LOG_CACHE = verlaufListe()`), alors que
  // lib/verlauf.js portait deja les deux sources depuis le 02.09
  // (`richtigstellungenZu(log, bezug, auchArchiv)`). L'ecran charge desormais
  // l'archive aussi — une lecture partagee par tous les panneaux du jour.
  it("REPARE — l'origine passee aux ARCHIVES, la rectification reste visible et l'ecran ne reaffiche plus la valeur dementie", async () => {
    const bezug = { weekTag: "KW33", bi: 0, tag: 1 };
    const quelle = eintrag(1, { id: "q1", aktion: "status_gesetzt", ref: { ...bezug, baustelle: "P-Bank" },
      vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt" });
    const richtig = eintrag(2, { id: "r1", aktion: "eintrag_richtiggestellt",
      ref: { korrigiert: "q1" }, grund: "die Schicht war NICHT ausgefallen" });
    // 500 entrees plus tard, l'origine est sortie de la fenetre vive : elle
    // vit aux archives. La rectification, plus recente, y est encore.
    await sSet(EVENTLOG_ARCHIV_KEY, [quelle]);
    await sSet(EVENTLOG_KEY, [richtig]);
    // La fenetre vive SEULE ne peut pas refaire la paire : c'est l'etat
    // mesure, et il n'a pas bouge — la reparation n'est pas la, elle est dans
    // ce que l'ecran va CHERCHER.
    expect(richtigstellungenZu(await verlaufListe(), bezug).length,
      "la fenetre vive seule ne porte plus l'origine").toBe(0);
    // RichtigstellungMarke.jsx lit EXACTEMENT ceci depuis le 03.09.2026 :
    // les deux sources, jointes par le meme helper pur.
    const log = await verlaufListe();
    const archiv = await verlaufArchiv();
    const treffer = richtigstellungenZu(log, bezug, archiv);
    expect(treffer.length, "la rectification a disparu de l'ecran metier").toBe(1);
    expect(treffer[0].grund).toBe("die Schicht war NICHT ausgefallen");
    expect(treffer[0].nachher, "l'ecart dementi est nomme").toBe("Ausfallschicht unbezahlt");
    // et le raccourci de lib/verlauf.js dit la meme chose.
    expect((await richtigstellungenMitArchiv(bezug)).length).toBe(1);
  });

  it("REPARE (KETTE) — la marque de rectification ouvre AUSSI les archives", () => {
    const SRC = NETT("../components/RichtigstellungMarke.jsx");
    // On lit le CODE, pas les commentaires : l'import nomme les deux sources…
    // 26.10.2026 · W2 P16 : l'archive se lit CIBLÉE (`richtigstellungsArchivGezielt`,
    // la même réduction que `richtigstellungsArchiv(verlaufArchiv())`, banc w2-p16).
    expect(SRC, "RichtigstellungMarke n'importe pas les deux sources")
      .toMatch(/import\s*\{[^}]*\bverlaufListe\b[^}]*\b(?:verlaufArchiv|richtigstellungsArchivGezielt)\b[^}]*\}\s*from\s*"\.\.\/lib\/verlauf\.js"/);
    // …l'archive est bien lue…
    expect(SRC, "verlaufArchiv() n'est jamais appele").toMatch(/verlaufArchiv\(\)|richtigstellungsArchivGezielt\(logHolen\(\)\)/);
    // …et elle arrive jusqu'a la jointure, en 3e argument.
    expect(SRC, "l'archive n'atteint pas richtigstellungenZu")
      .toMatch(/richtigstellungenZu\(log,[^;]*archiv\)/);
    // La marque ne devient pas une requete par panneau pour autant : une
    // lecture partagee, jetee a la premiere ecriture (bus aufSchreiben).
    expect(SRC).toMatch(/ARCHIV_CACHE\s*=\s*(?:Promise\.all\(|richtigstellungsArchivGezielt\()/);
    // 26.10.2026 · PERF WP3 : jetée à la première écriture DU JOURNAL (et non plus de n'importe
    // quelle clé — présence, sentinelles et cloche écrivent sans cesse au repos).
    expect(SRC).toMatch(/aufSchreiben\(\(key\)\s*=>\s*\{\s*if\s*\(journalSchluessel\(key\)\)\s*ARCHIV_CACHE\s*=\s*null;?\s*\}\)/);
    // …et la regle de reduction reste PURE, au module, eprouvee ci-dessous.
    // (W2 P16 : la réduction ciblée l'applique au module, `richtigstellungsArchivGezielt`.)
    expect(SRC).toMatch(/richtigstellungsArchiv\(arch, log\)|richtigstellungsArchivGezielt\(logHolen\(\)\)/);
  });

  // 03.09.2026 — la reduction que l'ecran applique a l'archive avant la
  // jointure. Elle existe pour le POIDS (A14 : plus de borne aux archives) ;
  // elle ne vaut que si elle ne perd JAMAIS une paire.
  it("REPARE — l'archive reduite garde la paire, quel que soit le cote ou dort l'origine", () => {
    const q = eintrag(1, { id: "q1", aktion: "status_gesetzt" });
    const r = eintrag(2, { id: "r1", aktion: "eintrag_richtiggestellt", ref: { korrigiert: "q1" } });
    const bruit = Array.from({ length: 300 }, (_, i) => eintrag(i, { id: "x" + i, aktion: "zelle_gesetzt" }));
    // ① origine ET rectification aux archives
    expect(richtigstellungsArchiv([...bruit, q, r], []).map((e) => e.id).sort())
      .toEqual(["q1", "r1"]);
    // ② origine aux archives, rectification encore vive (le cas mesure)
    expect(richtigstellungsArchiv([...bruit, q], [r]).map((e) => e.id)).toEqual(["q1"]);
    // ③ rectification aux archives, origine encore vive
    expect(richtigstellungsArchiv([...bruit, r], [q]).map((e) => e.id)).toEqual(["r1"]);
    // ④ rien a rectifier : les 300 ecritures mortes ne franchissent pas le seuil
    expect(richtigstellungsArchiv(bruit, [])).toEqual([]);
    // ⑤ l'appelant qui n'a rien (KV vide, hors ligne) n'obtient pas une levee
    expect(richtigstellungsArchiv(null)).toEqual([]);
    expect(richtigstellungsArchiv(undefined, null)).toEqual([]);
  });

  it("REPARE — reduite ou entiere, la jointure rend exactement la meme marque", async () => {
    const bezug = { weekTag: "KW33", bi: 0, tag: 1 };
    const q = eintrag(1, { id: "q1", aktion: "status_gesetzt", ref: { ...bezug, baustelle: "P-Bank" },
      vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt" });
    const r = eintrag(2, { id: "r1", aktion: "eintrag_richtiggestellt",
      ref: { korrigiert: "q1" }, grund: "die Schicht war NICHT ausgefallen" });
    const bruit = Array.from({ length: 300 }, (_, i) => eintrag(i, { id: "x" + i }));
    const vive = [r];
    const archiv = [...bruit, q];
    expect(richtigstellungenZu(vive, bezug, richtigstellungsArchiv(archiv, vive)))
      .toEqual(richtigstellungenZu(vive, bezug, archiv));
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

  // 02.09.2026 — REPARE dans lib/verlauf.js (garde `akteurPerson`, regle
  // `/^\[object [A-Za-z]+\]$/`). Le titre disait encore « DEFAUT » alors que
  // la preuve etait deja retournee : mis a jour le 03.09.
  it("REPARE — « [object Object] » deja transforme en texte ne passe plus pour une personne", async () => {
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

  // 02.09.2026 — REPARE dans lib/verlauf.js (Q10, tranchee par le propriétaire :
  // « bug franc »). Titre mis a jour le 03.09, la preuve etait deja retournee.
  it("REPARE — un identifiant brut ne passe plus pour une personne (0c5fz6o, mesure au n°159)", async () => {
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
