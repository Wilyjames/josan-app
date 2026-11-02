// ============================================================
//  F1 · 28.09.2026 — LE CHANTIER N'AVAIT PAS DE NUMÉRO DE DOSSIER.
//
//  Diagnostic, phrase cinq : « Le numéro AKTE n'existe nulle part. » Les 82
//  pages de D4 portent « AKTE 01 » à « 38 », posés à la main, sans rien dans
//  l'application qui les tienne. Décision 3 : « La maison, par son compteur, à
//  la première consolidation ; corrigeable tant que rien n'est sorti. »
//
//  DEUX ÉTAGES.
//    UNITÉ  — `lib/akte.js` : le compteur, la clé de grappe, la correction.
//    CHAÎNE — la grappe vient de `baustellenRegister` (modules/projekte),
//             depuis de VRAIES semaines : deux consolidations de la même
//             grappe donnent le même numéro, deux grappes du même Kunde n'en
//             partagent aucun.
//
//  LE COMPTEUR N'EST PAS INVENTÉ : c'est celui de la Dokumentation
//  (`modules/dokumentation/archiv.js`, `naechsteNummer`), dont le registre
//  `{ eintraege, zaehler }` survit à une sortie d'usine (clause 209). Le banc
//  vérifie que les deux mécaniques se comportent pareil.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  normAktenRegister, naechsteAkteNummer, akteSchluessel, akteKandidaten,
  akteKonsolidieren, akteFuerGruppe, akteNummerKorrigieren, akteAlsAusgegangen,
  AKTE_GESPERRT, AKTE_UNBEKANNT, AKTE_BELEGT,
} from "../akte.js";
import { naechsteNummer, normArchiv } from "../../modules/dokumentation/archiv.js";
import { baustellenRegister } from "../../modules/projekte/logic.js";
import { emptyBlock } from "../woche.js";

const JETZT = new Date("2026-09-28T09:00:00.000Z");

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Deux chantiers DU MÊME KUNDE, sans aucun numéro commun : ils ne doivent
 *  jamais fusionner (« jamais par Kunde seul », F1). */
function zweiBaustellenEinKunde() {
  const b0 = emptyBlock();
  b0.titles[0] = "Köln Süd";
  b0.days[0] = { ...b0.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-4103" };
  b0.pers = [mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  const b1 = emptyBlock();
  b1.titles[1] = "Bonn West";
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00 - 15:00", kunde: "DB InfraGO", anr: "A-4104" };
  b1.pers = [mkPers()];
  b1.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Eva Beispiel", abgerechnet: "", auto: "" };
  return [{ tag: "14.09-20.09.26", monday: new Date(2026, 8, 14).toISOString(), blocks: [b0, b1] }];
}

describe("UNITÉ · le compteur est CELUI DE LA MAISON", () => {
  it("① même mécanique que la Dokumentation : registre, zaehlerKey, n", () => {
    const leer = normAktenRegister(null);
    expect(leer).toEqual({ eintraege: [], zaehler: {} });
    const a = naechsteAkteNummer(leer, "2026");
    expect(a).toEqual({ nummer: "AKTE-2026-0001", zaehlerKey: "akte|2026", n: 1 });
    // La forme rendue est LA MÊME que `naechsteNummer` de la Dokumentation —
    // c'est elle qu'on réutilise, pas une seconde arithmétique.
    const d = naechsteNummer(normArchiv(null), "lohn", "2026");
    expect(Object.keys(d).sort()).toEqual(Object.keys(a).sort());
    expect(d.nummer).toBe("DOK-2026-LO-0001");
  });

  it("② le compteur avance et ne réémet jamais un numéro sorti", () => {
    const r1 = akteKonsolidieren(null, { gruppe: { baustelle: "A", anrs: ["A-1"] }, jetzt: JETZT }).register;
    const r2 = akteKonsolidieren(r1, { gruppe: { baustelle: "B", anrs: ["A-2"] }, jetzt: JETZT }).register;
    expect(r2.eintraege.map((e) => e.nummer)).toEqual(["AKTE-2026-0001", "AKTE-2026-0002"]);
    expect(r2.zaehler).toEqual({ "akte|2026": 2 });
  });

  it("③ la clé de grappe est celle du registre — nom, A-Nr, Projekt-Nr, JAMAIS le Kunde", () => {
    const k = akteSchluessel({ baustelle: "Köln Süd", namen: ["Köln Süd", "KÖLN SÜD "],
      anrs: ["A-4103"], pnrs: ["P-9"], kunde: "DB InfraGO" });
    expect(k).toEqual(["a:a-4103", "n:köln süd", "p:p-9"]);
    expect(k.some((x) => x.includes("infrago")), "le Kunde n'identifie rien").toBe(false);
    // Un nom vide ou le tiret cadratin du registre n'entrent pas.
    expect(akteSchluessel({ baustelle: "—", namen: ["—", ""], anrs: [], pnrs: [] })).toEqual([]);
  });

  it("④ une grappe sans aucune clé n'ouvre AUCUN dossier", () => {
    const r = akteKonsolidieren(null, { gruppe: { baustelle: "—", namen: ["—"] }, jetzt: JETZT });
    expect(r.eintrag).toBeNull();
    expect(r.neu).toBe(false);
    expect(r.register.eintraege).toEqual([]);
  });
});

describe("UNITÉ · deux consolidations, un seul dossier", () => {
  const gruppe = { baustelle: "Köln Süd", namen: ["Köln Süd"], anrs: ["A-4103"], pnrs: [] };

  it("⑤ la deuxième consolidation retrouve le dossier, le compteur ne bouge pas", () => {
    const eins = akteKonsolidieren(null, { gruppe, kunde: "DB InfraGO", jetzt: JETZT });
    expect(eins.neu).toBe(true);
    const zwei = akteKonsolidieren(eins.register, { gruppe, kunde: "DB InfraGO", jetzt: JETZT });
    expect(zwei.neu).toBe(false);
    expect(zwei.eintrag.nummer).toBe(eins.eintrag.nummer);
    expect(zwei.register.zaehler).toEqual({ "akte|2026": 1 });
    expect(zwei.register.eintraege).toHaveLength(1);
  });

  it("⑥ une grappe qui GRANDIT reste le même dossier et garde ses clés", () => {
    const eins = akteKonsolidieren(null, { gruppe, jetzt: JETZT });
    const gewachsen = { ...gruppe, anrs: ["A-4103", "A-4199"], pnrs: ["P-77"] };
    const zwei = akteKonsolidieren(eins.register, { gruppe: gewachsen, jetzt: JETZT });
    expect(zwei.neu).toBe(false);
    expect(zwei.eintrag.nummer).toBe("AKTE-2026-0001");
    expect(zwei.eintrag.schluessel).toEqual(["a:a-4103", "a:a-4199", "n:köln süd", "p:p-77"]);
    expect(zwei.register.eintraege).toHaveLength(1);
  });

  it("⑦ DEUX dossiers touchés = rapprochement AMBIGU, rien n'est fusionné", () => {
    let r = akteKonsolidieren(null, { gruppe: { baustelle: "Köln Süd", anrs: ["A-1"] }, jetzt: JETZT }).register;
    r = akteKonsolidieren(r, { gruppe: { baustelle: "Bonn West", anrs: ["A-2"] }, jetzt: JETZT }).register;
    const beide = akteKonsolidieren(r, { gruppe: { baustelle: "Neu", anrs: ["A-1", "A-2"] }, jetzt: JETZT });
    expect(beide.mehrdeutig).toEqual(["AKTE-2026-0001", "AKTE-2026-0002"]);
    expect(beide.eintrag).toBeNull();
    expect(beide.register.eintraege).toHaveLength(2);
    expect(beide.register.zaehler).toEqual({ "akte|2026": 2 });
  });

  it("⑧ akteKandidaten et akteFuerGruppe lisent sans rien écrire", () => {
    const r = akteKonsolidieren(null, { gruppe, jetzt: JETZT }).register;
    expect(akteKandidaten(r, akteSchluessel(gruppe))).toHaveLength(1);
    expect(akteFuerGruppe(r, gruppe).nummer).toBe("AKTE-2026-0001");
    expect(akteFuerGruppe(r, { baustelle: "Inconnu", anrs: ["A-999"] })).toBeNull();
  });
});

describe("UNITÉ · corrigeable tant que rien n'est sorti", () => {
  const gruppe = { baustelle: "Köln Süd", anrs: ["A-4103"] };

  it("⑨ avant toute sortie, le numéro se corrige", () => {
    const r = akteKonsolidieren(null, { gruppe, jetzt: JETZT }).register;
    const k = akteNummerKorrigieren(r, "AKTE-2026-0001", "AKTE-2026-0042");
    expect(k.ok).toBe(true);
    expect(k.register.eintraege[0].nummer).toBe("AKTE-2026-0042");
    // Le compteur ne recule pas : le numéro abandonné ne se réémet jamais.
    expect(k.register.zaehler).toEqual({ "akte|2026": 1 });
  });

  it("⑩ une pièce sortie verrouille le numéro, et le refus DIT SON MOTIF", () => {
    let r = akteKonsolidieren(null, { gruppe, jetzt: JETZT }).register;
    r = akteAlsAusgegangen(r, "AKTE-2026-0001", JETZT);
    expect(r.eintraege[0].ausgegangen).toBe(true);
    const k = akteNummerKorrigieren(r, "AKTE-2026-0001", "AKTE-2026-0042");
    expect(k.ok).toBe(false);
    expect(k.grund).toBe(AKTE_GESPERRT);
    expect(k.register.eintraege[0].nummer).toBe("AKTE-2026-0001");
    // La sortie est idempotente : elle ne réécrit pas l'heure du premier envoi.
    const nochmal = akteAlsAusgegangen(r, "AKTE-2026-0001", new Date("2026-10-01T00:00:00.000Z"));
    expect(nochmal.eintraege[0].ausgegangenAm).toBe(r.eintraege[0].ausgegangenAm);
  });

  it("⑪ un numéro inconnu et un numéro déjà pris sont refusés, chacun avec son motif", () => {
    let r = akteKonsolidieren(null, { gruppe, jetzt: JETZT }).register;
    r = akteKonsolidieren(r, { gruppe: { baustelle: "Bonn", anrs: ["A-2"] }, jetzt: JETZT }).register;
    expect(akteNummerKorrigieren(r, "AKTE-2026-9999", "AKTE-2026-0003").grund).toBe(AKTE_UNBEKANNT);
    expect(akteNummerKorrigieren(r, "AKTE-2026-0001", "").grund).toBe(AKTE_UNBEKANNT);
    expect(akteNummerKorrigieren(r, "AKTE-2026-0001", "AKTE-2026-0002").grund).toBe(AKTE_BELEGT);
  });
});

describe("CHAÎNE · depuis de vraies semaines, par le registre des chantiers", () => {
  it("⑫ deux chantiers du MÊME Kunde reçoivent DEUX dossiers distincts", () => {
    const reg = baustellenRegister({ weeks: zweiBaustellenEinKunde() });
    const gruppen = reg.flatMap((g) => g.eintraege);
    expect(gruppen).toHaveLength(2);
    let r = null; const nummern = [];
    for (const g of gruppen) {
      const k = akteKonsolidieren(r, { gruppe: g, kunde: "DB InfraGO", jetzt: JETZT });
      expect(k.mehrdeutig).toEqual([]);
      r = k.register; nummern.push(k.eintrag.nummer);
    }
    expect(new Set(nummern).size, "jamais par Kunde seul").toBe(2);
  });

  it("⑬ rejouer la consolidation de TOUTES les grappes ne crée aucun doublon", () => {
    const gruppen = baustellenRegister({ weeks: zweiBaustellenEinKunde() }).flatMap((g) => g.eintraege);
    let r = null;
    for (const tour of [1, 2, 3]) {
      for (const g of gruppen) r = akteKonsolidieren(r, { gruppe: g, jetzt: JETZT }).register;
      expect(r.eintraege, `tour ${tour}`).toHaveLength(2);
      expect(r.zaehler, `tour ${tour}`).toEqual({ "akte|2026": 2 });
    }
  });
});

// ------------------------------------------------------------
//  29.09.2026 — LE COMPTEUR VIT DANS LE CARNET DES DOCUMENTATIONS.
//  Les gardes de la sortie d'usine (wache2) exigent qu'un champ qui SURVIT au
//  premier étage ait une maison au second. Un magasin mixte `state:akten`
//  n'en avait pas ; le carnet `state:dokumentationen` en a une
//  (`dokumentation_nummernkreise`, référence). Le compteur des AKTE y entre
//  sous « akte|<année> », et `state:akten` ne porte plus que des entrées.
// ------------------------------------------------------------
describe("⑥ la couture entre state:akten (entrées) et state:dokumentationen (compteur)", () => {
  it("lecture : les entrées viennent d'un magasin, les compteurs « akte|… » de l'autre, rien d'autre", async () => {
    const { aktenRegisterAus, aktenRegisterZurueck, akteKonsolidieren } = await import("../akte.js");
    const dok = { eintraege: [{ id: "DOK-2026-VW-0001-v1" }], zaehler: { "verwaltung|2026": 1, "akte|2026": 3 } };
    const akten = { eintraege: [{ nummer: "AKTE-2026-0003", schluessel: ["n:x"] }], zaehler: { "akte|2026": 99 } };
    const r = aktenRegisterAus(akten, dok);
    expect(r).toEqual({ eintraege: [{ nummer: "AKTE-2026-0003", schluessel: ["n:x"] }], zaehler: { "akte|2026": 3 } });
    // Le compteur de l'autre magasin (99) n'est PAS lu : la vérité est au carnet.
    const k = akteKonsolidieren(r, { gruppe: { baustelle: "Neu", namen: [], anrs: ["A1"], pnrs: [] }, jetzt: new Date("2026-09-29T00:00:00.000Z") });
    expect(k.eintrag.nummer).toBe("AKTE-2026-0004");
    const z = aktenRegisterZurueck(k.register, dok);
    expect(z.akten).toEqual({ eintraege: k.register.eintraege });
    expect(z.dok.zaehler).toEqual({ "verwaltung|2026": 1, "akte|2026": 4 });
    expect(z.dok.eintraege).toEqual(dok.eintraege);   // les documentations ne bougent pas
  });
});
