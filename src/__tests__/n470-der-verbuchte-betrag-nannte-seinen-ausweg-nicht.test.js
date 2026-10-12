// ============================================================
//  n°470 — LE MONTANT LIBÉRÉ À TORT NE NOMMAIT PAS SA SORTIE, ET LE GARDE
//  CENSÉ LE DIRE NE SE LISAIT JAMAIS.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°29 du 11.09.2026, jugé « partiel » : la réouverture de la Prüfung du
//  Beleg a bien été ajoutée le 04.09, mais le refus de la correction du
//  montant, lui, n'a pas changé).
//
//  CE QUI SE PASSAIT, mesuré sur la chaîne des états et non supposé :
//  une Anfrage passe de `angenommen` à `beleg_erhalten` dès que le Tankbeleg
//  arrive, puis à `abgeschlossen` quand il est contrôlé. `freigabeKorrigieren`
//  n'accepte que `angenommen` : dès le DÉPÔT du Beleg, elle refuse par
//
//      "Nur eine angenommene Anfrage wird korrigiert (Status abgeschlossen)"
//
//  et le garde du Beleg contrôlé, écrit juste en dessous, ne pouvait donc
//  JAMAIS parler — du code mort qui avait l'air d'être la réponse.
//
//  Ce que la phrase taisait : le montant se corrige encore, par la porte du
//  Beleg (rouvrir sa Prüfung avec un motif, puis le contrôler avec le bon
//  montant, l'écart partant au Lohnabzug comme toute différence de Tankbeleg).
//  Un refus sans sortie se lit comme une impasse : la personne corrige à côté
//  ou laisse l'erreur. C'est de l'argent, et toujours dans le même sens.
//
//  LE CORRECTIF ne touche à aucune règle d'argent : le verrou reste, la
//  correction passe toujours par le Beleg. Seul le refus parle, et le garde
//  mort est nommé pour ce qu'il est, une seconde barrière.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { kraftstoffRepository as K } from "../modules/kraftstoff/repository.js";

const R = { rolle: "kraftstoff", schreibRechte: null };

describe("n°470 · le refus de la correction nomme la porte du Beleg", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  /** La demande acceptée ; puis son Beleg déposé, et contrôlé si on le demande. */
  const welt = async ({ beleg = false, geprueft = false } = {}) => {
    const a = await K.einreichen({ maId: "m01", name: "M01", betragVorschlag: 300 });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 300, notiz: "Tankkarte frei", bearbeiter: "Kraftstoff", ...R });
    if (!beleg) return { a, b: null };
    const u = await K.uebersicht("m01");
    const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
    const { beleg: b } = await K.belegEinreichen({ maId: "m01", transaktionId: tx.id, dateiId: "f", belegBetrag: 300 });
    if (geprueft) await K.belegPruefen({ belegId: b.id, betragFinal: 300, bearbeiter: "Kraftstoff", ...R });
    return { a, b };
  };
  const statut = async (a) => (await K.uebersicht("m01")).anfragen.find((x) => x.id === a.id).status;
  const korrigiere = (a, betragNeu) => K.freigabeKorrigieren({
    anfrageId: a.id, betragNeu, grund: "Komma verrutscht", bearbeiter: "Kraftstoff", ...R });

  it("① avant le Beleg, le montant se corrige : c'est la fenêtre où la porte vit", async () => {
    const { a } = await welt();
    expect(await statut(a)).toBe("angenommen");
    const nach = await korrigiere(a, 40);
    expect(nach.betragAlt).toBe(300);
    expect(nach.betragNeu, "le montant libéré est corrigé").toBe(40);
  });

  it("② dès le dépôt du Beleg, le refus nomme la porte du Beleg et ce qu'elle exige", async () => {
    const { a } = await welt({ beleg: true });
    expect(await statut(a)).toBe("beleg_erhalten");
    let fehler = null;
    try { await korrigiere(a, 40); } catch (e) { fehler = e.message; }
    expect(fehler, "le refus tient").toMatch(/Nur eine angenommene Anfrage/);
    expect(fehler, "il dit l'état atteint").toMatch(/beleg_erhalten/);
    expect(fehler, "il nomme la sortie").toMatch(/über den Beleg korrigieren/);
    expect(fehler, "et son motif obligatoire").toMatch(/Prüfung wieder öffnen mit Grund/);
  });

  it("③ une fois le Beleg contrôlé, la même phrase, avec l'état atteint", async () => {
    const { a } = await welt({ beleg: true, geprueft: true });
    expect(await statut(a)).toBe("abgeschlossen");
    let fehler = null;
    try { await korrigiere(a, 40); } catch (e) { fehler = e.message; }
    expect(fehler).toMatch(/abgeschlossen/);
    expect(fehler).toMatch(/über den Beleg korrigieren/);
  });

  it("④ sans Beleg du tout, le refus ne promet pas une porte qui n'existe pas", async () => {
    // Une demande refusée d'entrée : jamais acceptée, donc jamais de Beleg.
    const a = await K.einreichen({ maId: "m02", name: "M02", betragVorschlag: 80 });
    await K.ablehnen({ anfrageId: a.id, grund: "doppelt", bearbeiter: "Kraftstoff", ...R });
    let fehler = null;
    try { await korrigiere(a, 40); } catch (e) { fehler = e.message; }
    expect(fehler).toMatch(/Nur eine angenommene Anfrage/);
    expect(fehler, "aucun Beleg, aucune porte promise").not.toMatch(/über den Beleg/);
  });

  it("⑤ la sortie nommée est la vraie : réouverte avec motif, le Beleg se contrôle au bon montant", async () => {
    const { b } = await welt({ beleg: true, geprueft: true });
    await K.pruefungWiederOeffnen({ belegId: b.id, grund: "Betrag war falsch freigegeben", bearbeiter: "Kraftstoff", ...R });
    const geprueft = await K.belegPruefen({ belegId: b.id, betragFinal: 40, bearbeiter: "Kraftstoff", ...R });
    expect(geprueft.betragFinal, "le bon montant est enfin au Beleg").toBe(40);
    expect(geprueft.differenz, "et l'écart part se régler, il ne disparaît pas").toBe(-260);
    await expect(K.pruefungWiederOeffnen({ belegId: b.id, grund: "", bearbeiter: "Kraftstoff", ...R }))
      .rejects.toThrow(/Grund/);
  });
});
