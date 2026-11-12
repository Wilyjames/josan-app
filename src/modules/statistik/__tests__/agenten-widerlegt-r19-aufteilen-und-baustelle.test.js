// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  DEUX CAS REJOUES, tous deux REFUTES le 02.09 a la LECTURE :
//   ① « Le panneau regle "aufteilen", le moteur repartit "pro_kopf_tag" » —
//      la forme denoncee etait une position portant `aufteilung: […]` SANS
//      `verteilungsregel: "aufteilen"`, fabriquee A LA MAIN dans le banc.
//   ② « La Zuordnung manuelle part au serveur sans sa Baustelle
//      (p_baustelle: null) ».
//
//  PORTES ESSAYEES (les vraies, jamais un objet pose a la main) :
//    · statistikRepository.eigeneKostenSpeichern — la saisie du Statistiker ;
//    · statistikRepository.kostenmodellSetzen    — le PANNEAU (reglage par
//      categorie), la porte meme que le titre du cas accuse ;
//    · statistikRepository.uebersicht            — ce que le moteur relit ;
//    · verteileKostenPositionen                  — le moteur lui-meme ;
//    · statistikRepository.zuordnungSetzen sous `dualSchreiben()` — la RPC
//      `kosten_zuordnung_manuell`, capturee au vol.
//
//  RESULTAT MESURE :
//   ① l'etat denonce n'est pas produisible : la porte de saisie n'ecrit
//      `aufteilung` QUE sous `verteilungsregel: "aufteilen"` — les deux
//      champs voyagent ensemble ou pas du tout. Regle par CATEGORIE,
//      « aufteilen » n'a aucun pourcentage a appliquer : l'argent retombe
//      dans le pool des Einsatztage, et la trace le DIT (`schluessel:
//      "aufteilen"`), elle n'annonce plus « pro_kopf_tag ».
//   ② le defaut est REPARE en amont (02.09) : la RPC part avec la Baustelle
//      que le KV vient d'ecrire. Le rejeu capte l'appel reel et le prouve.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const rpcAufrufe = [];

// Le miroir serveur n'est arme que par `dualSchreiben()` (localStorage +
// window.storage, absents d'un banc node). On ne feint QUE cet interrupteur —
// tout le reste du repository est le vrai.
vi.mock("../../../lib/storage.js", async (echt) => {
  const m = await echt();
  return { ...m, dualSchreiben: () => true };
});
vi.mock("../../../supabase.js", () => ({
  supabase: { rpc: async (fn, args) => { rpcAufrufe.push({ fn, args }); return { error: null }; } },
}));

const { setDemo, MEM } = await import("../../../lib/storage.js");
const { statistikRepository } = await import("../repository.js");
const { verteileKostenPositionen, kostenmodell, wirkungFuer } = await import("../logic.js");

const ANKER = new Date("2026-07-15T00:00:00.000Z");
const zeile = (name, tage) => [name, {
  baustelle: name, kunde: "", anr: "",
  lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
  erloesCt: 0, anzahl: 1, tage, _tage: new Set(),
}];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  rpcAufrufe.length = 0;
});
afterEach(() => { setDemo(false); });

describe("R19 rejoue · ① le panneau, les pourcentages et le moteur", () => {
  it("SAIN — la porte de saisie n'ecrit JAMAIS des pourcentages sans leur regle", async () => {
    // Le geste denonce : des pourcentages poses sous une AUTRE regle.
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Gerueste", betrag: 1000, datum: "2026-07-10",
      baustelle: "BAU-A", verteilungsregel: "direkt",
      aufteilung: [{ baustelle: "BAU-A", prozent: 70 }, { baustelle: "BAU-B", prozent: 30 }],
      akteur: "Statistiker",
    });
    expect(k.aufteilung, "sans « aufteilen », la porte refuse d'ecrire des parts").toBe(null);
    // …et le moteur, relisant CE que le magasin porte, ne ventile rien.
    const { eigeneKosten } = await statistikRepository.uebersicht();
    const bs = new Map([zeile("BAU-A", 10), zeile("BAU-B", 10)]);
    const res = verteileKostenPositionen({ bs, kostenPositionen: eigeneKosten,
      decisions: {}, periode: "jahr", ankerIso: ANKER });
    expect(bs.get("BAU-A").materialCt).toBe(100000); // direct, en entier
    expect(bs.get("BAU-B").materialCt).toBe(0);
    expect(res.pauschalCt).toBe(0);
  });

  it("SAIN — regle « aufteilen », les deux champs voyagent ensemble et les 70/30 arrivent au centime", async () => {
    await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "Gutachten", bezeichnung: "Statik", betrag: 1000,
      datum: "2026-07-10", verteilungsregel: "aufteilen",
      aufteilung: [{ baustelle: "BAU-A", prozent: 70 }, { baustelle: "BAU-B", prozent: 30 }],
      akteur: "Statistiker",
    });
    const { eigeneKosten } = await statistikRepository.uebersicht();
    expect(eigeneKosten[0].verteilungsregel).toBe("aufteilen");
    expect(eigeneKosten[0].aufteilung).toHaveLength(2);
    const bs = new Map([zeile("BAU-A", 10), zeile("BAU-B", 10)]);
    const res = verteileKostenPositionen({ bs, kostenPositionen: eigeneKosten,
      decisions: {}, periode: "jahr", ankerIso: ANKER });
    expect(bs.get("BAU-A").sonstigeCt).toBe(70000);
    expect(bs.get("BAU-B").sonstigeCt).toBe(30000);
    expect(res.pauschalCt).toBe(0);
    expect(res.offenCt).toBe(0);
  });

  it("SAIN — le PANNEAU regle « aufteilen » : la porte REFUSE une position sans ventilation", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "steuern", wirkung: "aufteilen", akteur: "Vera Klein" });
    const { einstellungen } = await statistikRepository.uebersicht();
    expect(kostenmodell(einstellungen).steuern, "le panneau a bien ecrit son reglage").toBe("aufteilen");
    // La porte juge sur la regle EFFECTIVE (panneau compris) : sans parts,
    // la position ne peut pas naitre — l'etat denonce n'a pas de producteur.
    await expect(statistikRepository.eigeneKostenSpeichern({
      kategorie: "steuern", bezeichnung: "Kfz-Steuer", betrag: 500, datum: "2026-07-10",
      akteur: "Vera Klein",
    })).rejects.toThrow(/Aufteilung/);
  });

  it("SAIN — reglee par le PANNEAU, la ventilation est gardee et le moteur l'applique (350/150)", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "steuern", wirkung: "aufteilen", akteur: "Vera Klein" });
    // La saisie ne redit PAS la regle : elle vient du panneau. C'est le cas
    // exact que le titre du defaut decrivait.
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "steuern", bezeichnung: "Kfz-Steuer", betrag: 500, datum: "2026-07-10",
      aufteilung: [{ baustelle: "BAU-A", prozent: 70 }, { baustelle: "BAU-B", prozent: 30 }],
      akteur: "Vera Klein",
    });
    expect(k.aufteilung, "les parts saisies ne doivent plus etre jetees").toHaveLength(2);
    const { eigeneKosten, einstellungen } = await statistikRepository.uebersicht();
    expect(wirkungFuer(eigeneKosten[0], kostenmodell(einstellungen))).toBe("aufteilen");
    const bs = new Map([zeile("BAU-A", 10), zeile("BAU-B", 10)]);
    const res = verteileKostenPositionen({ bs, kostenPositionen: eigeneKosten,
      decisions: {}, periode: "jahr", ankerIso: ANKER, einstellungen });
    expect(bs.get("BAU-A").sonstigeCt).toBe(35000);
    expect(bs.get("BAU-B").sonstigeCt).toBe(15000);
    expect(res.pauschalTageCt, "plus rien ne retombe dans le pool des Einsatztage").toBe(0);
  });

  it("SAIN — une position DERIVEE (sans regle propre) retombe au pool, mais la trace nomme le reglage", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "steuern", wirkung: "aufteilen", akteur: "Vera Klein" });
    const { einstellungen } = await statistikRepository.uebersicht();
    // Les positions derivees (Fuhrpark/Material/Kraftstoff, via hooks
    // `ausVerwaltung`) ne portent aucun `verteilungsregel` propre : c'est la
    // seule forme qui peut arriver au moteur sans parts sous ce reglage.
    const res = verteileKostenPositionen({
      bs: new Map([zeile("BAU-A", 10)]),
      kostenPositionen: [{ id: "kp-fp", kategorie: "steuern", betrag: 500,
        datum: "2026-07-10", abgeleitet: true, quelle: "Fuhrpark" }],
      decisions: {}, periode: "jahr", ankerIso: ANKER, einstellungen,
    });
    expect(res.pauschalTageCt).toBe(50000);
    expect(res.pauschalItems[0].schluessel,
      "le lecteur relit SON reglage, plus « pro_kopf_tag »").toBe("aufteilen");
  });
});

describe("R19 rejoue · ② la Zuordnung manuelle et son chantier", () => {
  it("SAIN — la RPC `kosten_zuordnung_manuell` part AVEC la Baustelle choisie", async () => {
    await statistikRepository.zuordnungSetzen({
      kostenId: "kp-1", status: "manuell", baustelle: "  Karlsruhe Gbf  ", akteur: "Statistiker" });
    const ruf = rpcAufrufe.find((r) => r.fn === "kosten_zuordnung_manuell");
    expect(ruf, "sous dualSchreiben, la decision doit atteindre le serveur").toBeTruthy();
    expect(ruf.args.p_zuordnung).toBe("kp-1");
    expect(ruf.args.p_baustelle,
      "le serveur refuse le null : sans ce champ, la Zuordnung n'atteignait jamais le serveur")
      .toBe("Karlsruhe Gbf");
  });

  it("SAIN — un refus et une confirmation remontent aussi, chacun par SA porte", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-2", status: "bestaetigt", akteur: "S" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-3", status: "abgelehnt", akteur: "S" });
    expect(rpcAufrufe.map((r) => r.fn)).toEqual(
      expect.arrayContaining(["kosten_zuordnung_bestaetigen", "kosten_zuordnung_ablehnen"]));
  });
});
