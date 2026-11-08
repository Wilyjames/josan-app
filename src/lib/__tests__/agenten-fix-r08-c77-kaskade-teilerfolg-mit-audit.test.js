// ============================================================
//  R08 · REPARATION (03.09.2026, opus, couloir R08+R12) — SUCCESSEUR DE
//  `messung-r08-c77-cascade-partielle-sans-audit.test.js` (renomme, pas
//  duplique). Le banc de mesure prouvait le DEFAUT K-1690 / K-1691 ; celui-ci
//  prouve la REPARATION, sur le meme mecanisme, avec le meme montage.
//
//  CE QUI AVAIT ETE MESURE (a garder sous les yeux) : a l'ecran, en
//  production, cinq fois de suite, role einsatzleiter
//  (docs/AUTOPILOT/V10/R08-C77-KOLLISION-ODER-REFUS.json) — state:lohn ne
//  bougeait pas (version 32 -> 32, personne n'ecrivait), pendant que
//  state:material (235 -> 236) et state:eventlog (2214 -> 2215) etaient
//  REELLEMENT ecrits dans le MEME geste ; l'ecran ne montrait qu'un toast
//  brut « Kollision: state:lohn » et le disque, lui, ne gardait RIEN de
//  l'acte : la ligne d'audit vient APRES le `Promise.all`, jamais atteinte.
//
//  CE QUI A ETE REPARE dans `src/lib/baustelleCascade.js` (propriete du
//  couloir) : `lotSchreiben` remplace le `Promise.all` par un `allSettled`
//  suivi d'UNE reprise par clef tombee, serialisee par `sSeriell` (qui
//  oublie la version : une vraie collision se resout en relisant, un refus
//  de DROIT retombe et se NOMME) ; l'audit et la trace n158 sont ecrits
//  DANS TOUS LES CAS, en nommant les clefs manquantes ; l'acte incomplet
//  ne s'appelle plus `baustelle_geloescht` mais `baustelle_teilweise_
//  geloescht` ; et l'erreur qui remonte porte ses clefs sur elle
//  (`teilweise`, `gescheiterteKeys`, `ursachen`) au lieu de laisser un
//  message de base de donnees arriver tel quel sur un ecran d'exploitation.
//
//  Aucune valeur de state:lohn n'est lue ni ecrite par ce fichier : la panne
//  est simulee sur le nom de la clef, sans reseau et sans toucher a la paie.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Arme = la prochaine ecriture sur CETTE clef precise leve une erreur en
 *  forme de collision (e.kollision=true), exactement ce que renvoie
 *  supabase.js l.123 pour un UPDATE RLS qui touche zero ligne. */
let PANNE_SUR_CLEF = null;
let APPELE = [];
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  // HOTFIX 06.11.2026 : `{ ...echt }` FIGEAIT `DEMO` à false pour les modules qui l'importent —
  //  ce banc, qui dit `setDemo(true)`, jouait la cascade HORS démo, sans client et sans rôle, et ne
  //  passait que parce qu'un rôle inconnu valait un droit et que le verrou des mois clos et la sonde
  //  rendaient `[]` sans client. Les trois sont désormais fermés hors DEMO (incident staging, point 1 ;
  //  audit prod H1.1, H1.2) : le getter rend au banc le monde qu'il déclare.
  return { ...echt, get DEMO() { return echt.DEMO; }, sSet: async (key, val) => {
    APPELE.push(String(key));
    if (PANNE_SUR_CLEF && String(key) === PANNE_SUR_CLEF) {
      const e = new Error("Kollision: " + key); e.kollision = true; throw e;
    }
    return echt.sSet(key, val);
  } };
});

const { MEM, sGet, sSet, setDemo } = await import("../storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen, BAUSTELLE_DELETE_AUDIT_KEY } = await import("../baustelleCascade.js");
const { EVENTLOG_KEY } = await import("../verlauf.js");

const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const planFuer = (bi = 0, titel = "P-K28-OK-WEG", weeks = null) =>
  baustellenLoeschplan(weeks || [{ tag: "KW1", blocks: [block(titel)] }],
    { weekTag: "KW1", bi, baustelle: titel });

describe("R08 n439 — la cascade partielle se NOMME, se rejoue une fois et laisse sa trace (K-1690/K-1691, repare)", () => {
  beforeEach(() => {
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
    PANNE_SUR_CLEF = null; APPELE = [];
  });

  it("① le lot n'est toujours pas tout-ou-rien — mais il le DIT : l'erreur nomme la clef tombee", async () => {
    const weeks = [{ tag: "KW1", blocks: [block("Nord"), block("P-K28-OK-WEG")] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 1, baustelle: "P-K28-OK-WEG" });
    await sSet("state:material", { bewegungen: [{ id: "m1", baustelle: "P-K28-OK-WEG" }, { id: "m2", baustelle: "Nord" }] });
    await sSet("state:lohn", [{ id: "l1", name: "Max", baustelle: "P-K28-OK-WEG", betrag: 120 }]);

    PANNE_SUR_CLEF = "state:lohn"; // le refus RLS observe en production, simule ici
    const e = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim", grund: "Test n439" })
      .then(() => null, (err) => err);

    // Les effets de bord deja en vol restent (rien n'annule une promesse) :
    // c'est EXACTEMENT le « 235 -> 236 » mesure a l'ecran par K-1690.
    expect((await sGet("state:material", {})).bewegungen.map((b) => b.id)).toEqual(["m2"]);
    // MAIS l'acte ne se tait plus : il dit qu'il est partiel, et laquelle.
    expect(e).toBeTruthy();
    expect(e.teilweise, "l'erreur se declare partielle").toBe(true);
    expect(e.gescheiterteKeys).toEqual(["state:lohn"]);
    expect(e.message, "un seul texte visible, traduisible tel quel par tt()")
      .toBe("Baustelle nur teilweise gelöscht");
    // Le motif brut de la base reste disponible pour le journal — mais il n'est
    // plus le texte que l'exploitation lit a l'ecran.
    expect(e.ursachen[0]).toMatchObject({ key: "state:lohn", fehler: "Kollision: state:lohn", kollision: true });
  });

  it("② l'audit est ecrit MEME quand le lot tombe, et il nomme ce qui manque", async () => {
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);

    PANNE_SUR_CLEF = "state:lohn";
    await expect(baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" })).rejects.toThrow();

    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, null);
    expect(audit, "l'acte ne disparait plus du disque quand il echoue").not.toBeNull();
    expect(audit).toHaveLength(1);
    expect(audit[0].vollstaendig).toBe(false);
    expect(audit[0].unvollstaendig).toEqual(["state:lohn"]);
    expect(audit[0].wer).toBe("einsatzleiter-sim");
  });

  it("③ une suppression complete reste complete : l'audit la dit entiere, sans dette", async () => {
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);
    const eintrag = await baustelleSidecarsLoeschen(plan, { wer: "admin-sim" });
    expect(eintrag.vollstaendig).toBe(true);
    expect(eintrag.unvollstaendig).toEqual([]);
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, null);
    expect(audit[0].vollstaendig).toBe(true);
  });

  it("④ la reprise EXISTE : la clef tombee est rejouee, elle n'est plus abandonnee au premier essai", async () => {
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);
    APPELE = [];
    PANNE_SUR_CLEF = "state:lohn";
    await expect(baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" })).rejects.toThrow();
    const essais = APPELE.filter((k) => k === "state:lohn").length;
    // Le banc de MESURE comptait exactement 1 : un seul essai, aucune boucle.
    expect(essais, "la clef tombee est rejouee au moins une fois de plus").toBeGreaterThan(1);
  });

  it("⑤ une panne TRANSITOIRE guerit toute seule : la reprise ecrit, l'acte est complet et ne jette pas", async () => {
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);
    PANNE_SUR_CLEF = "state:lohn";
    // La panne ne dure que le PREMIER essai — le cas que K-1691 supposait et
    // que rien, avant cette reparation, ne pouvait rattraper.
    const desarmer = setTimeout(() => { PANNE_SUR_CLEF = null; }, 0);
    const eintrag = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" });
    clearTimeout(desarmer);
    expect(eintrag.vollstaendig, "la reprise a ecrit : plus rien a signaler").toBe(true);
    expect(eintrag.unvollstaendig).toEqual([]);
  });

  it("⑥ garde n158 — l'acte partiel trace, et il ne s'appelle PAS « geloescht »", async () => {
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);
    PANNE_SUR_CLEF = "state:lohn";
    await expect(baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" })).rejects.toThrow();

    const journal = await sGet(EVENTLOG_KEY, []);
    const spur = (Array.isArray(journal) ? journal : []).find((x) => x && /baustelle/.test(String(x.aktion || "")));
    expect(spur, "aucun acte muet : le journal recoit la suppression partielle").toBeTruthy();
    expect(spur.aktion).toBe("baustelle_teilweise_geloescht");
    expect(spur.akteur).toBe("einsatzleiter-sim");
    expect(spur.details.unvollstaendig).toEqual(["state:lohn"]);
  });

  it("⑦ la PORTE REELLE du toast (schreibFehlerText, App.jsx l.3422) rend la phrase, plus le nom de clef", async () => {
    const { schreibFehlerText, istKollision } = await import("../storage.js");
    const plan = planFuer();
    await sSet("state:lohn", [{ id: "l1", baustelle: "P-K28-OK-WEG" }]);
    PANNE_SUR_CLEF = "state:lohn";
    const e = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" }).then(() => null, (x) => x);

    // K-1690 : ce n'est PAS une collision — state:lohn n'avait pas bougé de
    // version, personne n'avait écrit contre nous. L'erreur ne doit donc pas
    // se faire passer pour telle, sinon schreibFehlerText rend le message de
    // collision et le faux nom revient à l'écran par une autre porte.
    expect(istKollision(e), "l'acte partiel ne se déguise plus en collision").toBe(false);
    expect(schreibFehlerText(e)).toBe("Baustelle nur teilweise gelöscht");
    expect(schreibFehlerText(e)).not.toMatch(/state:/);
  });
});
