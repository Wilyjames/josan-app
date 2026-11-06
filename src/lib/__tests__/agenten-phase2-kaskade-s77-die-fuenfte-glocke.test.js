// ============================================================
//  05.09.2026 · S77 — LA CINQUIEME CLOCHE, CELLE QUE LA CASCADE EFFACAIT.
//
//  CE QUE LE TABLEAU D'IMPACT DE S77 EXIGE, verbatim
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S77) :
//
//    | Notifications | 3 cloches d'annulation + 1 `lnb` + 1 `material` |
//      cloches | 5, aucune doublee |
//
//  et son recit : « 09 h 30 — Silke voit remonter les 3 sorties de materiel
//  en Rückgabe fällig, avec le radar 7 jours ».
//
//  CE QUI ETAIT MESURE, dans le code : `baustelleSidecarsLoeschen`
//  n'importait AUCUN repository de notifications — aucune cloche ne partait
//  de la cascade. Et le piege etait double : la cascade PURGE
//  `state:notifv2` dans son lot, a partir de la liste LUE AU DEBUT ; une
//  cloche posee avant ou pendant ce lot serait donc effacee par le geste
//  meme qui l'envoie. Il ne suffisait pas d'en ajouter une : il fallait la
//  poser APRES la purge. Le radar, lui, est une sentinelle — il attend qu'on
//  ouvre l'ecran ; la cloche va chercher la personne.
//
//  ① prouve le ROUGE du piege : une cloche qui nomme le chantier et qui est
//    posee AVANT la cascade est bel et bien effacee par la purge. C'est le
//    controle sans lequel ② ne prouverait rien.
//  ② prouve la reparation : la cloche `material` de la cascade, elle,
//    SURVIT — donc elle est partie apres la purge.
//  ③ « aucune doublee » : deux cascades sur le meme nom ne laissent qu'UNE
//    cloche, parce que l'id est deterministe.
//  ④ la cascade ne sonne pas pour rien : plus rien dehors, aucune cloche.
//  ⑤ un chantier = une cloche, avec SON compte.
//
//  Le magasin `state:notifv2` est ecrit ici par la MEME voie que le backend
//  KV de production (meme clef, meme remplacement par id) : `setDemo(true)`
//  ferait sinon partir l'emission vers le magasin de demonstration, c'est-a-
//  dire ailleurs que la ou la purge frappe — le banc ne mesurerait plus rien.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

let APPELE = [];
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  // HOTFIX 06.11.2026 : `{ ...echt }` FIGEAIT `DEMO` à false pour les modules qui l'importent —
  //  ce banc, qui dit `setDemo(true)`, jouait la cascade HORS démo, sans client et sans rôle, et ne
  //  passait que parce qu'un rôle inconnu valait un droit et que le verrou des mois clos et la sonde
  //  rendaient `[]` sans client. Les trois sont désormais fermés hors DEMO (incident staging, point 1 ;
  //  audit prod H1.1, H1.2) : le getter rend au banc le monde qu'il déclare.
  return { ...echt, get DEMO() { return echt.DEMO; }, sSet: async (key, val) => { APPELE.push(String(key)); return echt.sSet(key, val); } };
});

// La voie KV, en clair. `notificationsBackend()` rend « demo » sous
// setDemo(true) et n'ecrirait donc pas `state:notifv2` — or c'est exactement
// ce magasin que la cascade purge. On rejoue ici la seule chose que le banc
// mesure : meme clef, et le remplacement par id deterministe.
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const { sGet, sSet } = await import("../storage.js");
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => {
      const alt = await sGet("state:notifv2", []);
      const basis = (Array.isArray(alt) ? alt : []).filter((x) => !(n && n.id && x && x.id === n.id));
      const neu = { created_at: new Date().toISOString(), prioritaet: "info", ...n };
      await sSet("state:notifv2", [...basis, neu]);
      return neu;
    } } };
});

const { MEM, sGet, sSet, setDemo } = await import("../storage.js");
const { textAusTeilen } = await import("../../modules/notifications/ereignisse.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen,
  baustelleMaterialDraussenNotif, BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX } = await import("../baustelleCascade.js");

const ZIEL = "P-4102";            // Offenbach Süd, annulé par le client
const NACHBAR = "P-4101";
const ART = { id: "art-helm", name: "P-ART-HELM", kategorie: "psa", einheit: "Stück",
  bestand: 12, mindest: 4, preis: 24 };
const AUSGABE_TS = "2026-09-11T08:00:00.000Z";
const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const weeks = () => [{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }];
const plan = () => baustellenLoeschplan(weeks(), { weekTag: "KW38", bi: 1, baustelle: ZIEL });
const bew = (o) => ({ id: o.id, artikelId: o.artikelId || ART.id, typ: o.typ, menge: o.menge,
  baustelle: o.baustelle, empfaenger: o.empfaenger || null, wer: "Lager", ts: AUSGABE_TS });

const sol = async (bewegungen) => sSet("state:material", { inventar: [ART], bewegungen,
  rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
const glocken = async () => (await sGet("state:notifv2", []))
  .filter((n) => n && n.typ === "material_baustelle_entfallen");

describe("S77 · la cinquieme cloche part APRES la purge, et une seule fois", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); APPELE = []; });

  it("① LE ROUGE — une cloche qui nomme le chantier et qui arrive AVANT la cascade est effacee par la purge", async () => {
    await sol([bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" })]);
    // Mot pour mot le texte que la branche emettra — mais pose trop tot.
    const zuFrueh = { ...baustelleMaterialDraussenNotif({ baustelle: ZIEL, positionen: 3 }),
      id: "vorher-zu-frueh" };
    await sSet("state:notifv2", [zuFrueh]);

    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });

    const liste = await sGet("state:notifv2", []);
    expect(liste.map((n) => n.id), "la cloche posee trop tot n'a pas survecu au geste qui l'envoie")
      .not.toContain("vorher-zu-frueh");
  });

  it("② LA REPARATION — la cloche `material` de la cascade, elle, SURVIT : elle part apres la purge", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" }),
      bew({ id: "m2", typ: "ausgabe", menge: 2, baustelle: NACHBAR, empfaenger: "Nina Brandt" }),
    ]);
    // Deux cloches d'avant, pour que la purge ait REELLEMENT a ecrire (une
    // liste qui ne change pas ne part pas sur le reseau — K-1690) : celle du
    // chantier supprime doit tomber, celle du voisin doit rester.
    await sSet("state:notifv2", [
      { id: "alt-ziel", typ: "schicht_storniert", an: "dispo:einsatzleiter",
        titel: "Einsatz storniert", text: `${ZIEL} — 12.09.` },
      { id: "alt-nachbar", typ: "schicht_storniert", an: "dispo:einsatzleiter",
        titel: "Einsatz storniert", text: `${NACHBAR} — 12.09.` },
    ]);
    APPELE = [];   // on ne compte que les ecritures DE LA CASCADE
    const eintrag = await baustelleSidecarsLoeschen(plan(),
      { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });

    const liste = await sGet("state:notifv2", []);
    expect(liste.map((n) => n.id), "la purge a bien frappe, et n'a pas emporte le voisin")
      .toEqual(expect.arrayContaining(["alt-nachbar"]));
    expect(liste.map((n) => n.id)).not.toContain("alt-ziel");
    const g = await glocken();
    expect(g, "une cloche materiel, celle du tableau d'impact").toHaveLength(1);
    expect(g[0].an, "l'equipe qui tient le Lager, jamais un homme nomme").toBe("dispo:material");
    expect(g[0].id, "id deterministe, par chantier")
      .toBe(BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX + "p-4102");
    expect(g[0].titel).toBe("Baustelle entfallen — Material ist noch draußen");
    expect(g[0].text, "le chantier et le compte, et ce que la maison N'A PAS fait")
      .toContain("P-4102: 1 Position(en) sind noch draußen");
    expect(g[0].ziel, "elle mene la ou l'on tranche").toEqual({ view: "matverfolgung" });
    // L'ORDRE, mesure sur les ecritures : la purge d'abord, la cloche ensuite.
    expect(APPELE.filter((k) => k === "state:notifv2").length,
      "deux ecritures : la purge du lot, puis la cloche").toBe(2);
    expect(eintrag.glocken, "l'audit compte ce qui est parti").toBe(1);
    // Et le voisin ne recoit rien : sa position n'a pas disparu de plan.
    expect(g[0].text).not.toContain(NACHBAR);
  });

  it("③ « aucune doublee » — deux cascades sur le meme nom ne laissent qu'UNE cloche", async () => {
    await sol([bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" })]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });

    const g = await glocken();
    expect(g, "l'id deterministe REMPLACE, il n'empile pas").toHaveLength(1);
    expect(g[0].id).toBe(BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX + "p-4102");
  });

  it("④ la cascade ne sonne pas pour rien : plus rien dehors, aucune cloche", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL }),
      bew({ id: "m2", typ: "rueckgabe", menge: 3, baustelle: ZIEL }),
    ]);
    const eintrag = await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });
    expect(await glocken(), "position soldee : rien a reclamer, donc rien a dire").toHaveLength(0);
    expect(eintrag.glocken).toBe(0);
  });

  it("⑥ elle se lit dans la langue de Silke : le nom et le nombre se recopient, le reste se traduit", () => {
    const n = baustelleMaterialDraussenNotif({ baustelle: ZIEL, positionen: 3 });
    // La fausse traduction prouve que chaque morceau EST passe par la porte.
    const gelesen = textAusTeilen(n.textTeile, (s) => `[xx]${s}`);
    expect(gelesen).toBe("P-4102: 3 [xx]Position(en) sind noch draußen "
      + "[xx]Nichts wurde automatisch zurückgebucht — bitte Rückgabe klären.");
    // Sans traducteur, la phrase reste lisible telle quelle.
    expect(textAusTeilen(n.textTeile), "l'allemand plat reste le repli")
      .toBe("P-4102: 3 Position(en) sind noch draußen "
        + "Nichts wurde automatisch zurückgebucht — bitte Rückgabe klären.");
    // Le nom du chantier et le compte ne sont JAMAIS des clefs de traduction.
    expect(n.textTeile.filter((p) => p.t).map((p) => p.t))
      .toEqual(["Position(en) sind noch draußen",
        "Nichts wurde automatisch zurückgebucht — bitte Rückgabe klären."]);
  });

  it("⑤ deux chantiers supprimes ensemble : une cloche chacun, avec SON compte", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL }),
      bew({ id: "m2", artikelId: "art-weste", typ: "ausgabe", menge: 1, baustelle: ZIEL }),
      bew({ id: "m3", typ: "ausgabe", menge: 2, baustelle: NACHBAR }),
    ]);
    const p = baustellenLoeschplan(weeks(), { baustellen: [ZIEL, NACHBAR] });
    const eintrag = await baustelleSidecarsLoeschen(p, { wer: "Nina Brandt", grund: "storniert" });

    const g = (await glocken()).sort((a, b) => a.id.localeCompare(b.id));
    expect(g.map((n) => n.id))
      .toEqual([BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX + "p-4101", BAUSTELLE_MATERIAL_GLOCKE_PRAEFIX + "p-4102"]);
    expect(g[0].text, "le voisin porte SON compte").toContain("P-4101: 1 Position(en)");
    expect(g[1].text, "deux articles distincts encore dehors").toContain("P-4102: 2 Position(en)");
    expect(eintrag.glocken).toBe(2);
  });
});
