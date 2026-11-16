// ============================================================
//  R08 · REPARATION K-1690 (03.09.2026, opus, couloir R08+R12).
//
//  LA CLEF, MOT POUR MOT : « kaskade-loeschen-scheitert-als-kollision-
//  obwohl-niemand-schrieb ». Mesure a l'ecran, en production, CINQ fois de
//  suite, role einsatzleiter (docs/AUTOPILOT/V10/R08-C77-KOLLISION-ODER-
//  REFUS.json) : la Baustelle P-K28-OK-WEG ne partait PAS, l'ecran disait
//  « Kollision: state:lohn » — et state:lohn restait a la MEME version
//  (32 -> 32) : personne n'avait ecrit. Le rejeu sur le build local du
//  03.09 au soir (docs/AUTOPILOT/V10/SCHIRM-MESSUNG-K1690-REJEU-LOCAL.json)
//  a releve, sans jamais ecrire, ce que la production ne montrait pas :
//      "state:lohn": { "da": true, "version": 33, "octets": 2 }
//  DEUX OCTETS. C'est `[]`. La paie ne nommait AUCUN chantier.
//
//  LE FAIT QUI RESTAIT (K-1769 ne l'avait pas ferme) : la cascade envoyait
//  quand meme `state:lohn` — le resultat de son filtre sur une liste vide,
//  soit `[]` par-dessus `[]`, octet pour octet identique. C'est CE non-geste
//  que le droit RLS de l'einsatzleiter refusait ; le refus emportait le lot,
//  la suppression restait partielle et le chantier restait debout. La cause
//  n'etait donc PAS le droit manquant : c'etait de demander au serveur la
//  permission d'ecrire ce qui etait deja ecrit.
//
//  REPARE dans src/lib/baustelleCascade.js (propriete du couloir) : un blob
//  que la cascade n'a pas modifie ne part plus ; il est nomme dans l'audit
//  (`unveraendert`), avec le compte reel des magasins partis (`geschrieben`).
//
//  Ce fichier ne lit ni n'ecrit aucune valeur de paie reelle : la panne est
//  simulee sur le NOM de la clef, en memoire (MEM/DEMO), sans reseau.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Le refus mesure : l'einsatzleiter n'a pas le droit d'ecrire cette clef.
 *  Forme exacte de supabase.js l.116-123 pour un UPDATE RLS a zero ligne. */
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
// 05.09.2026, S33 bord (2) — LE JOURNAL DE CASCADE REJOINT LA MEME FAMILLE que
// l'audit et l'eventlog : ce sont les ecritures de COMPTE RENDU, jamais celles
// du LOT. `geschrieben` compte les magasins metier partis sur le reseau ; le
// journal d'intention (une ecriture avant la premiere branche, une par branche,
// une a la fermeture) n'en est pas un. Le banc ne se desarme pas : il continue
// d'exiger l'egalite EXACTE, sur la meme definition qu'avant.
const { KASKADE_JOURNAL_KEY } = await import("../kaskade-journal.js");

const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const NOM = "P-K28-OK-WEG";
/** Le montage EXACT de la mesure : le chantier temoin, du materiel qui le
 *  nomme (state:material bougeait vraiment, 235 -> 236), et une paie VIDE. */
const montageDerMessung = async () => {
  const weeks = [{ tag: "KW1", blocks: [block("Nord"), block(NOM)] }];
  const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 1, baustelle: NOM });
  await sSet("state:material", { bewegungen: [{ id: "m1", baustelle: NOM }, { id: "m2", baustelle: "Nord" }] });
  await sSet("state:lohn", []);            // 2 octets, comme au rejeu local
  APPELE = [];
  return plan;
};

describe("R08 K-1690 — la suppression ne demande plus la permission d'ecrire ce qui est deja ecrit", () => {
  beforeEach(() => {
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
    PANNE_SUR_CLEF = null; APPELE = [];
  });

  it("① LE DEFAUT MESURE EST MORT : paie vide + refus RLS sur state:lohn, et la suppression PASSE", async () => {
    const plan = await montageDerMessung();
    PANNE_SUR_CLEF = "state:lohn";         // le droit manquant, inchange

    // Avant la reparation : rejet « Baustelle nur teilweise geloescht ».
    const eintrag = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim", grund: "K-1690" });

    expect(eintrag.vollstaendig, "la suppression est ENTIERE").toBe(true);
    expect(eintrag.unvollstaendig, "aucune clef en dette").toEqual([]);
    // Et le sol est vraiment rendu : le materiel du chantier est parti.
    expect((await sGet("state:material", {})).bewegungen.map((b) => b.id)).toEqual(["m2"]);
  });

  it("② LA CAUSE, NOMMEE : state:lohn n'a jamais ete envoye — il etait identique", async () => {
    const plan = await montageDerMessung();
    PANNE_SUR_CLEF = "state:lohn";
    const eintrag = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" });

    expect(APPELE, "la clef refusee n'est meme plus touchee").not.toContain("state:lohn");
    expect(eintrag.unveraendert, "elle est nommee, pas effacee du recit").toContain("state:lohn");
    expect(APPELE, "le magasin REELLEMENT change part, lui").toContain("state:material");
    expect(eintrag.geschrieben, "moins de magasins partis que traverses")
      .toBeLessThan(eintrag.bereiche);
    // 12.10.2026 · n°484 : le journal n'est plus UNE clef mais une famille (la
    // fenêtre vive s'écrit par tranches de jour avec son compteur). Ce que ce
    // cas compte est inchangé — les MAGASINS métier réellement partis — et la
    // trace n'en a jamais fait partie.
    expect(eintrag.geschrieben).toBe(APPELE.filter((k) => k !== BAUSTELLE_DELETE_AUDIT_KEY
      && !k.startsWith(EVENTLOG_KEY) && k !== KASKADE_JOURNAL_KEY && !k.startsWith("file:")).length);
  });

  it("③ le journal dit « geloescht », plus « teilweise » — garde n158 sur l'acte complet", async () => {
    const plan = await montageDerMessung();
    PANNE_SUR_CLEF = "state:lohn";
    await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim", grund: "K-1690" });

    const log = await sGet(EVENTLOG_KEY, []);
    const acte = log.filter((e) => String(e.aktion || "").startsWith("baustelle_"));
    expect(acte, "toute ecriture de decision trace (n158)").toHaveLength(1);
    expect(acte[0].aktion).toBe("baustelle_geloescht");
    expect(acte[0].details.geloescht).toContain(NOM);
  });

  it("④ NI TROP NI TROP PEU : une paie qui NOMME le chantier part toujours, et son refus reste honnete", async () => {
    const weeks = [{ tag: "KW1", blocks: [block("Nord"), block(NOM)] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 1, baustelle: NOM });
    await sSet("state:lohn", [{ id: "l1", name: "Max", baustelle: NOM, betrag: 120 }]);
    APPELE = [];
    PANNE_SUR_CLEF = "state:lohn";

    const e = await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" }).then(() => null, (err) => err);
    // La correction de paie nomme le chantier : l'ecriture est REELLE, le
    // droit manquant est un VRAI probleme, et il se dit sans mentir.
    expect(APPELE).toContain("state:lohn");
    expect(e && e.teilweise).toBe(true);
    expect(e.message).toBe("Baustelle nur teilweise gelöscht");
    expect(e.gescheiterteKeys).toEqual(["state:lohn"]);
    expect(e.kollision, "jamais le faux mot « Kollision » sur l'ecran").toBeUndefined();
  });

  it("⑤ un magasin absent ne se fait pas creer vide : zero blob neuf pour zero contenu", async () => {
    const plan = await montageDerMessung();
    // state:finanzen, state:verwaltung, state:statistik… n'existent pas ici.
    await baustelleSidecarsLoeschen(plan, { wer: "einsatzleiter-sim" });
    for (const k of ["state:finanzen", "state:verwaltung", "state:statistik", "state:fuhrpark", "state:notifstatus"]) {
      expect(APPELE, k + " : rien a ecrire, donc rien d'ecrit").not.toContain(k);
      expect(await sGet(k, "abwesend"), k + " reste absent").toBe("abwesend");
    }
  });

  it("⑥ une suppression qui change vraiment tout reste entiere — la reparation ne bride personne", async () => {
    const weeks = [{ tag: "KW1", blocks: [block("Nord"), block(NOM)] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 1, baustelle: NOM });
    await sSet("state:material", { bewegungen: [{ id: "m1", baustelle: NOM }] });
    await sSet("state:finanzen", { rechnungen: [{ id: "r1", baustelle: NOM }], ausgaben: [] });
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1" }], ereignisse: [{ id: "fe1", baustelle: NOM }], kfzKosten: [] });
    APPELE = [];

    const eintrag = await baustelleSidecarsLoeschen(plan, { wer: "Admin" });
    expect(eintrag.vollstaendig).toBe(true);
    expect((await sGet("state:finanzen", {})).rechnungen).toEqual([]);
    expect((await sGet("state:fuhrpark", {})).ereignisse).toEqual([]);
    expect(eintrag.unveraendert, "les trois magasins pleins sont bien partis")
      .not.toContain("state:finanzen");
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit[0].geschrieben).toBeGreaterThan(0);
  });
});
