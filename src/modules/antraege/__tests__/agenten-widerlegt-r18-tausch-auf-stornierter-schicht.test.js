// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  CAS REJOUE — R18 : « La porte de la Schicht n'est plus consultee apres le
//  depot — un Tausch s'ecrit sur une Schicht annulee » (repository.js
//  `tauschUmsetzen`, qui ne passe que par `tauschUmsetzbarFehler`, forme seule).
//  Verdict du 02.09 : REFUTE a la LECTURE (« le plan est faux et la paie le
//  lit » ne se produit pas). Ici on tente de PRODUIRE l'etat, bout a bout.
//
//  PORTES ESSAYEES (les vraies, dans l'ordre de la vie reelle) :
//    · planungRepository.writeWeek — le plan, ecrit comme l'ecran l'ecrit ;
//    · sonstigeAntraegeRepository.antragStellen — le depot, avec sa porte
//      n°245 (`schichtTorFehler`) ;
//    · …antragBearbeiten({status:"genehmigt"}) — l'accord ;
//    · l'annulation de la journee au plan (statut « Storniert ») ;
//    · …tauschUmsetzen({ id, anwenden }) — LE geste accuse, avec l'`anwenden`
//      que l'ecran du Wochenplan fournit (c'est lui qui ecrit la case) ;
//    · weekEinsaetze / geplanteSchicht / statusWirkung — ce que le plan et la
//      paie lisent VRAIMENT ensuite.
//
//  RESULTAT MESURE :
//   (a) la porte AMONT tient : deposer un Tausch sur une Schicht deja
//       annulee est refuse par le magasin, pas seulement par l'ecran ;
//   (b) le manque MECANIQUE est reel — `tauschUmsetzen` ne rejoue pas la
//       porte, l'echange s'ecrit ; mais
//   (c) la SORTIE FAUSSE annoncee ne se produit pas : la case ecrite ne met
//       personne au plan, ne compte ni heure, ni salaire, ni carburant.
//  Le banc reste comme garde-fou : si `statusWirkung`/`geplanteSchicht`
//  cessaient d'exclure le jour annule, (c) rougirait aussitot.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { schichtTorFehler, SCHICHT_FINDET_NICHT_STATT } from "../../../data/schichtTor.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { statusWirkung } from "../../../lib/lohn.js";

const TAG = "KW34";
const REF = { weekTag: TAG, block: 0, tag: 2, label: "Mi · Homburg" };

/** La semaine telle que l'ecran l'ecrit — mercredi 08:00-16:00, Anna dessus. */
const woche = (status) => ({
  tag: TAG, monday: "2026-08-17",
  blocks: [{
    titles: ["", "", "Homburg (Saar)", "", "", "", ""],
    days: [{}, {}, { uhrzeit: "08:00-16:00", kunde: "Kunde", status }, {}, {}, {}, {}],
    pers: [{ name: "Anna Muster", perDay: [{}, {}, {}, {}, {}, {}, {}] }],
  }],
});

async function schreibeWoche(status) { await planungRepository.writeWeek(TAG, woche(status)); }

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await schreibeWoche("");
});
afterEach(() => { setDemo(false); });

describe("R18 rejoue · un Tausch et une Schicht annulee", () => {
  it("SAIN — la porte AMONT (n°245) refuse le depot sur une Schicht deja annulee", async () => {
    await schreibeWoche("Storniert");
    expect(await schichtTorFehler(REF), "le magasin doit voir l'annulation").toBeTruthy();
    await expect(sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna Muster", typ: "tausch",
      schichtRef: REF, zielMitarbeiterId: "m2", grund: "Arzttermin",
    })).rejects.toThrow();
  });

  // 03.09.2026 — REPARE (vague de rejeu, R18/A10). Ce `it` epinglait le manque :
  // il mesurait que l'echange S'ECRIVAIT sur le jour annule. `tauschUmsetzen`
  // rejoue desormais la porte n°245 AVANT `anwenden` : le meme scenario, mot
  // pour mot, doit maintenant refuser avec son motif et ne rien ecrire.
  it("REPARE — le bout du circuit rejoue la porte : l'echange est REFUSE sur le jour annule", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna Muster", typ: "tausch",
      schichtRef: REF, zielMitarbeiterId: "m2", grund: "Arzttermin",
    });
    // Le collegue nomme donne d'abord SA parole (sans elle, pas d'accord).
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    // Entre l'accord et sa mise au plan, la journee est annulee.
    await schreibeWoche("Storniert");

    let geschrieben = false;
    await expect(sonstigeAntraegeRepository.tauschUmsetzen({
      id: a.id, umgesetztVon: "Einsatzleitung",
      // Exactement ce que l'ecran du Wochenplan fait : il ecrit la case.
      anwenden: async () => {
        const w = await planungRepository.readWeek(TAG);
        w.blocks[0].pers[0].perDay[2] = { gemeldet: "Ben Zweit" };
        await planungRepository.writeWeek(TAG, w);
        geschrieben = true;
      },
    }), "le refus porte son MOTIF, pas un echec muet")
      .rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    expect(geschrieben, "le refus tombe AVANT `anwenden` : le plan n'est pas touche").toBe(false);
    const nach = (await sonstigeAntraegeRepository.uebersicht()).antraege.find((x) => x.id === a.id);
    // 03.09.2026 (reparation R18 ①) — L'ANTRAG NE RESTE PLUS « genehmigt ».
    // Ce banc epinglait le comportement de la vague de rejeu : le refus
    // BLOQUAIT, et la demande dormait dans un etat qui reclamait encore un
    // geste. Le dossier disait « la demande se met a JOUR » : elle tombe
    // desormais en `entfallen`, avec son motif — et les deux cloches partent.
    expect(nach.status, "la demande TOMBE, elle ne dort plus").toBe("entfallen");
    expect(nach.entfallenGrund, "et elle porte son motif").toBeTruthy();
  });

  it("SAIN — ce qui est ecrit sur ce jour ne deplace NI le plan, NI un euro, NI un litre", async () => {
    await schreibeWoche("Storniert");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].pers[0].perDay[2] = { gemeldet: "Ben Zweit" };
    await planungRepository.writeWeek(TAG, w);

    const storno = weekEinsaetze(await planungRepository.readWeek(TAG))[0];
    expect(storno, "l'Einsatz doit exister pour que la mesure ait un sens").toBeTruthy();
    expect(storno.wirk.zaehlt, "il ne compte pas dans les heures").toBe(false);
    expect(storno.wirk.lohn, "il ne paie pas").toBe(false);
    expect(storno.wirk.fuel, "il n'ouvre pas de carburant").toBe(false);
    expect(geplanteSchicht(storno), "il n'est plus au plan").toBe(false);
    expect(statusWirkung("Storniert").zaehlt).toBe(false);

    // Et le controle : la MEME case, jour non annule, compte bien — la mesure
    // ci-dessus n'est pas un zero de complaisance.
    await schreibeWoche("");
    const w2 = await planungRepository.readWeek(TAG);
    w2.blocks[0].pers[0].perDay[2] = { gemeldet: "Ben Zweit" };
    await planungRepository.writeWeek(TAG, w2);
    const offen = weekEinsaetze(await planungRepository.readWeek(TAG))[0];
    expect(offen.wirk.zaehlt).toBe(true);
    expect(geplanteSchicht(offen)).toBe(true);
  });
});
