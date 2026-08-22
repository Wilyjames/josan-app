// ============================================================
//  22.08 · DÉFAUT n°329 — « LETZTE WARTUNGEN » METTAIT EN TÊTE UN ENTRETIEN
//  QUI N'AVAIT PAS ENCORE EU LIEU.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-CyWAOw5y.js`,
//  profil 🚐 Fuhrpark, 22.08.2026) en jouant le TEST 70, clause « TÜV &
//  Wartung : échéances, alertes, entretien planifié et réalisé ».
//
//  Deux Wartungen posées sur le même véhicule P-TEST70-FZ :
//    · 10.08.26 · 120,00 € · « P-TEST70 Wartung DURCHGEFUEHRT (Vergangenheit) »
//    · 15.10.26 ·     —    · « P-TEST70 Wartung GEPLANT (Zukunft, noch nicht
//      erledigt) »
//
//  La boîte, relue au DOM, mot pour mot :
//
//      LETZTE WARTUNGEN & TÜV-EREIGNISSE (2)
//      🔧 Wartung · P-TEST70-FZ · 📅 15.10.26 · P-TEST70 Wartung GEPLANT …
//      🔧 Wartung · P-TEST70-FZ · 📅 10.08.26 · 120,00 € · P-TEST70 Wartung …
//
//  « LETZTE » annonce ce qui est FAIT. En tête de cette liste-là siégeait un
//  entretien daté de 54 jours plus tard, avec la MÊME icône, le MÊME libellé,
//  la MÊME carte que celui qui a réellement eu lieu : rien, à l'écran, ne
//  séparait le prévu du réalisé — et le tri par date décroissante hissait
//  justement le non-fait au-dessus du fait.
//
//  POURQUOI. `e.datum` est écrit, affiché, et sert même de clé de tri
//  (`ereignisseAngereichert`) — mais AUCUN consommateur ne le compare à
//  aujourd'hui. Dix lignes plus haut, sur le MÊME écran, `tuevWartungInfo`
//  fait exactement cette comparaison et sait dire « in 20 Tagen » ou
//  « abgelaufen · 202 Tage überfällig ».
//
//  FAMILLE (ii) — une valeur que personne ne lit : la date existe, elle est
//  même montrée ; sa POSITION par rapport à aujourd'hui n'est lue par aucun
//  lecteur de la liste.
//
//  BALAYAGE, même commit — les deux lecteurs aveugles de `e.datum` :
//    · `WartungTab`   (« LETZTE WARTUNGEN & TÜV-EREIGNISSE ») → corrigé,
//      titre rendu vrai + chip « ⏳ geplant · in N Tagen » ;
//    · `EreignisseTab` (liste EREIGNISSE)                     → corrigé,
//      même chip, même racine.
//  NON touchés, et pourquoi : `kostenAusEreignissen` (statistik) et les
//  Kfz-Kosten datent des MONTANTS, pas des actes — leur période est décidée
//  par l'écran qui les agrège, pas par cette liste.
//
//  ATTENDUS : dérivés de la convention de jour DÉJÀ tenue par `tuevInfo` et
//  `tuevWartungInfo` sur le même écran (vert/orange/rouge au jour près,
//  re-calculée à la main ce tick : 01.02.26 → 202 jours, 01.08.26 → 21 jours,
//  11.09.26 → 20 jours) — jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { ereignisZeitlage, ereignisseAngereichert, tuevWartungInfo } from "../logic.js";
// KETTE amont — le VRAI dépôt Fuhrpark : c'est lui qui accepte (ou non) une
// Wartung datée du futur, et c'est ce qu'il persiste que la liste relit.
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
// KETTE aval — le VRAI collecteur du Statistiker : la même Wartung y entre
// comme un coût. On prouve que les deux bouts parlent du MÊME objet.
import { kostenAusEreignissen } from "../../statistik/sammler.js";

const AUJ = new Date("2026-08-22T09:00:00");

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°329 · UNIT — un entretien daté de demain n'a pas eu lieu", () => {
  it("① l'entretien du 15.10 est À VENIR, et de 54 jours exactement", () => {
    const z = ereignisZeitlage("2026-10-15", AUJ);
    expect(z.kuenftig, "le 15.10 est après le 22.08").toBe(true);
    // 22.08 → 01.09 = 10 j ; 01.09 → 01.10 = 30 j ; 01.10 → 15.10 = 14 j
    expect(z.tage).toBe(54);
  });

  it("② l'entretien du 10.08 a eu lieu — et il a douze jours", () => {
    const z = ereignisZeitlage("2026-08-10", AUJ);
    expect(z.kuenftig).toBe(false);
    expect(z.tage).toBe(-12);
  });

  it("③ le jour même n'est pas « à venir » : il est fait", () => {
    const z = ereignisZeitlage("2026-08-22", AUJ);
    expect(z.kuenftig, "aujourd'hui n'est pas demain").toBe(false);
    expect(z.tage).toBe(0);
  });

  it("④ demain bascule, et d'un seul jour", () => {
    const z = ereignisZeitlage("2026-08-23", AUJ);
    expect(z.kuenftig).toBe(true);
    expect(z.tage).toBe(1);
  });

  it("⑤ sans date lisible, on ne prétend rien", () => {
    expect(ereignisZeitlage(null, AUJ)).toBeNull();
    expect(ereignisZeitlage("", AUJ)).toBeNull();
    expect(ereignisZeitlage("pas-une-date", AUJ)).toBeNull();
  });

  it("⑥ MÊME convention de jour que la TÜV-Ampel du même écran", () => {
    // Le panneau au-dessus dit « TÜV in 20 Tagen » pour le 11.09.26 ;
    // la boîte du dessous doit compter les jours de la même façon.
    expect(tuevWartungInfo("2026-09-11", AUJ).tage).toBe(20);
    expect(ereignisZeitlage("2026-09-11", AUJ).tage).toBe(20);
    // et « abgelaufen · 21 Tage überfällig » pour le 01.08.26
    expect(tuevWartungInfo("2026-08-01", AUJ).tage).toBe(-21);
    expect(ereignisZeitlage("2026-08-01", AUJ).tage).toBe(-21);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les VRAIS modules voisins, dans les deux sens.
//    amont  : dépôt Fuhrpark  → règle
//    aval   : règle           → collecteur du Statistiker
// ════════════════════════════════════════════════════════════
describe("n°329 · KETTE — du dépôt à la boîte, puis à l'argent", () => {
  const poseLesDeux = async () => {
    const fz = await fuhrparkRepository.speichern(
      { kennzeichen: "P-TEST70-FZ", name: "P-TEST70 Kampagnenwagen v2", typ: "auto",
        status: "werkstatt", tuevBis: "2026-09-11" });
    await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: fz.id, typ: "wartung",
      datum: "2026-08-10", kosten: 120, beschreibung: "P-TEST70 Wartung DURCHGEFUEHRT (Vergangenheit)" });
    await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: fz.id, typ: "wartung",
      datum: "2026-10-15", beschreibung: "P-TEST70 Wartung GEPLANT (Zukunft, noch nicht erledigt)" });
    return fz;
  };

  it("⑦ AMONT — le dépôt accepte une Wartung du futur, et la rend en tête", async () => {
    const fz = await poseLesDeux();
    const S = await fuhrparkRepository.uebersicht();
    const liste = ereignisseAngereichert(S.ereignisse, S.fahrzeuge, fz.id);
    expect(liste).toHaveLength(2);
    // le tri par date décroissante hisse bien le NON-FAIT au-dessus du FAIT :
    // c'est exactement ce que l'écran montrait.
    expect(liste[0].datum).toBe("2026-10-15");
    expect(liste[1].datum).toBe("2026-08-10");
    // et le Kennzeichen a bien traversé le module (enrichissement)
    expect(liste[0].kennzeichen).toBe("P-TEST70-FZ");
  });

  it("⑧ AMONT → RÈGLE — la boîte peut enfin séparer le prévu du réalisé", async () => {
    const fz = await poseLesDeux();
    const S = await fuhrparkRepository.uebersicht();
    const liste = ereignisseAngereichert(S.ereignisse, S.fahrzeuge, fz.id);
    const marques = liste.map((e) => ({
      datum: e.datum, kuenftig: ereignisZeitlage(e.datum, AUJ).kuenftig }));
    expect(marques).toEqual([
      { datum: "2026-10-15", kuenftig: true },
      { datum: "2026-08-10", kuenftig: false },
    ]);
    // AVANT le correctif, les deux lignes étaient indiscernables : c'est cette
    // égalité-là qui était le défaut.
    expect(marques[0].kuenftig).not.toBe(marques[1].kuenftig);
  });

  it("⑨ AVAL — le collecteur du Statistiker voit le MÊME objet, au centime", async () => {
    const fz = await poseLesDeux();
    const S = await fuhrparkRepository.uebersicht();
    const kosten = kostenAusEreignissen(S);
    // seule la Wartung faite porte un montant : une seule ligne d'argent
    expect(kosten).toHaveLength(1);
    expect(kosten[0].betrag).toBe(120);
    expect(kosten[0].datum).toBe("2026-08-10");
    expect(kosten[0].fahrzeugId).toBe(fz.id);
    expect(kosten[0].bezeichnung).toContain("P-TEST70-FZ");
    // la Wartung PRÉVUE n'invente aucun euro
    expect(kosten.reduce((s, k) => s + k.betrag, 0)).toBe(120);
  });

  it("⑩ AVAL — la ligne d'argent que le Statistiker reçoit est bien datée du passé", async () => {
    await poseLesDeux();
    const S = await fuhrparkRepository.uebersicht();
    for (const k of kostenAusEreignissen(S))
      expect(ereignisZeitlage(k.datum, AUJ).kuenftig,
        "aucun euro déjà dépensé ne peut porter une date à venir").toBe(false);
  });
});
