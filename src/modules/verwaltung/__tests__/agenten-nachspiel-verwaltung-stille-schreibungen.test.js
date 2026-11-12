// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — VERWALTUNG, LES 5 ÉCRITURES
//  MUETTES « DETTE DÉJÀ NOMMÉE AU 15.08 ».
//
//  Le cas avait été écarté d'un mot : « dette historique conservée telle
//  quelle ». Une dette CONSERVÉE n'est pas une dette JOUÉE. Rejoué ici par
//  les portes réelles du dépôt, sur un magasin en mémoire.
//
//  CE QUE LE REJEU A TROUVÉ — un DÉFAUT, réparé le même jour :
//  `einsatzFreigabeAnfordern` écrivait `urlaubFreigaben[antragId]` sans un
//  mot. Sa SŒUR, `einsatzFreigabeEntscheiden`, traçait. Le Verlauf montrait
//  donc la décision « einsatz_freigabe_freigegeben » SANS ANTÉCÉDENT :
//  personne ne pouvait relire quand la Verwaltung avait saisi
//  l'Einsatzleitung, ni combien de Schichten étaient en jeu à ce moment-là —
//  alors que cette saisine immobilise un congé DÉJÀ approuvé.
//  Réparation : src/modules/verwaltung/repository.js, une ligne
//  « einsatz_freigabe_angefordert » avec son avant → après.
//
//  LES AUTRES NOMS DE LA DETTE, mesurés ici aussi : `funktionenSetzen` et
//  `psaBestellungLoeschen` tracent (le détecteur de texte de la garde n°158
//  ne suit pas le helper `spure`) ; `standardTypenSicherstellen` est un SEMIS
//  technique — il ne décide rien, il ne se raconte pas, et on le prouve.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · verwaltung — la SAISINE de l'Einsatzleitung se dit", () => {
  it("DÉFAUT RÉPARÉ — demander la libération d'un congé approuvé écrit sa ligne", async () => {
    const { res, neu } = await gespielt(() => verwaltungRepository.einsatzFreigabeAnfordern(
      { antragId: "a-77", maId: "ma-1", maName: "Anna Bauer",
        von: "2026-09-14", bis: "2026-09-18", schichten: ["s1", "s2", "s3"] }));
    expect(res.status).toBe("offen");
    expect(neu.length, "la saisine est repassée en silence").toBe(1);
    const e = neu[0];
    expect(e.domaene).toBe("verwaltung");
    expect(e.aktion).toBe("einsatz_freigabe_angefordert");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur, "sans personne").toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
    expect(e.vorher, "un avant inventé").toBeNull();
    expect(e.nachher).toBe("offen");
    // le lecteur doit pouvoir refaire le chemin : qui, quelle période, combien
    // de Schichten étaient en jeu au moment de la saisine.
    expect(JSON.stringify(e.ref)).toContain("a-77");
    expect(JSON.stringify(e.ref)).toContain("Anna Bauer");
    expect(e.details.schichten).toBe(3);
  });

  it("la DÉCISION se relit désormais avec son antécédent — demande puis libération", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern(
      { antragId: "a-78", maId: "ma-2", maName: "Boris", von: "2026-10-01", bis: "2026-10-03", schichten: ["s9"] });
    await verwaltungRepository.einsatzFreigabeEntscheiden(
      { antragId: "a-78", status: "freigegeben", grund: "Baustelle hält", akteur: "Leitstand" });
    const log = (await verlaufListe("verwaltung")).filter((x) => String(x.aktion).startsWith("einsatz_freigabe_"));
    expect(log.map((x) => x.aktion), "l'histoire de la saisine est incomplète")
      .toEqual(["einsatz_freigabe_freigegeben", "einsatz_freigabe_angefordert"]);
  });

  it("A6 — re-saisir une demande ENCORE OUVERTE n'écrit pas une seconde ligne", async () => {
    const arg = { antragId: "a-79", maId: "ma-3", maName: "Clara", von: "2026-11-02", bis: "2026-11-04" };
    await verwaltungRepository.einsatzFreigabeAnfordern(arg);
    const { neu } = await gespielt(() => verwaltungRepository.einsatzFreigabeAnfordern(arg));
    expect(neu.length, "le même fait s'est raconté deux fois").toBe(0);
  });

  it("une demande SANS Antrag est refusée — ni magasin, ni journal", async () => {
    const vor = (await verlaufListe()).length;
    await expect(verwaltungRepository.einsatzFreigabeAnfordern({ maName: "Anna" })).rejects.toThrow();
    expect((await verlaufListe()).length).toBe(vor);
  });
});

describe("REJEU n°158 · verwaltung — les autres noms de la dette, mesurés", () => {
  it("funktionenSetzen et psaBestellungLoeschen tracent (le détecteur de texte se trompait)", async () => {
    // 12.10.2026 · n°473 — « fahrer » ne désigne aucune fonction du catalogue,
    // et la porte le refuse depuis que c'est ELLE qui garde le catalogue (la
    // liste part au miroir SQL, qui ne sait comparer que des codes). Le sujet
    // de ce cas ne change pas d'un pouce : une écriture de la Zuordnung laisse
    // une ligne au Verlauf. Elle se mesure donc sur une vraie fonction.
    const f = await gespielt(() => verwaltungRepository.funktionenSetzen("ma-1", ["150 SA"], "le propriétaire"));
    expect(f.neu.length, "verwaltung.funktionenSetzen a écrit sans rien dire").toBeGreaterThan(0);

    const b = await verwaltungRepository.psaBestellungSpeichern(
      { maId: "ma-1", maName: "Anna", artikelId: "p1", groesse: "L", menge: 1 });
    const d = await gespielt(() => verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" }));
    expect(d.neu.length, "verwaltung.psaBestellungLoeschen a écrit sans rien dire").toBeGreaterThan(0);
  });

  it("standardTypenSicherstellen est un SEMIS : il écrit, il ne décide pas, il ne trace pas", async () => {
    const { res, neu } = await gespielt(() => verwaltungRepository.standardTypenSicherstellen());
    expect(res.angelegt, "le semis n'a rien posé — le banc ne mesure rien").toBeGreaterThan(0);
    expect(neu.length, "un semis technique s'est raconté comme une décision").toBe(0);
    // Deuxième passage : idempotent, et toujours muet.
    const zwei = await gespielt(() => verwaltungRepository.standardTypenSicherstellen());
    expect(zwei.res.angelegt).toBe(0);
    expect(zwei.neu.length).toBe(0);
  });
});
