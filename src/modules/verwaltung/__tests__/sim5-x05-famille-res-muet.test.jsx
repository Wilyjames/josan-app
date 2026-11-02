// ============================================================
//  SIM5 · X05 MISSING REASON — LA FAMILLE DU RETOUR MUET
//  O4 (paie et administration), 22.10.2026.
//
//  Le lot precedent a ferme les refus que la GARDE prononce : ils arrivent
//  a l ecran avec leur texte exact, et aucune section n offre un geste
//  qu elle sait refuse. Ce banc ferme l autre moitie de la meme loi.
//
//  LE DEFAUT : une porte qui ne LEVE pas mais REND le faux (null, un objet
//  sans la piece attendue, une liste de rejets), et un ecran qui ne lit que
//  le cas heureux. La personne clique, la maison ne fait rien de ce qu elle
//  attendait, et le message qui remonte est rassurant. Ce n est pas un refus
//  de droit — ceux-la parlent deja. C est le NON-EFFET SILENCIEUX.
//
//  POURQUOI CE BANC EPROUVE DES FONCTIONS ET NON DES CLICS : la maison n a
//  ni jsdom ni testing-library, et aucune dependance ne peut etre ajoutee.
//  Les bancs qui « eprouvent » un handler lisent donc sa SOURCE
//  (agenten-bauD-frage-vor-dem-geld.test.jsx:104 cherche la graphie d un
//  onClick) : un rouge d intention, qui tombe des qu on reecrit la meme loi
//  autrement. L idiome de la maison pour ce qu on DIT a la personne existe
//  deja et il est testable pour de vrai : des fonctions pures exportees
//  (lohnSperrGrundText, lohnKlaerungFallText, vmaRechtText, fallNummerText).
//  Le correctif sort donc la decision « qu est-ce qu on lui dit » du corps
//  du handler et la nomme ; ces clauses l eprouvent sur ses trois cas.
// ============================================================
import { describe, it, expect } from "vitest";
import { medizinischZugriffMeldung } from "../meldungen.js";
import { vorschlagLaufMeldung } from "../../datencenter/meldungen.js";
import { getFile } from "../../../lib/files.js";
import { registerRepository } from "../../datencenter/registerRepository.js";

describe("SIM5 X05 · ce qui n a pas eu lieu se nomme — les faits qui rendent les deux cas ATTEIGNABLES", () => {
  // Sans ces deux faits, les clauses qui suivent seraient des rouges
  // d intention : on corrigerait un cas que la maison ne produit jamais.
  it("① un dateiId dont le binaire a disparu rend le faux, il ne leve pas", async () => {
    // lib/files.js:130 — getFile(id) = sGet("file:"+id, null). Et le depot
    // EFFACE le binaire quand un dateiId n est plus revendique par aucune
    // piece (verwaltung/repository.js:998, `dateiEntfernen`). Une fiche
    // medizinisch qui garde son dateiId apres cet effacement tombe donc ici.
    await expect(getFile("datei-die-nicht-mehr-da-ist")).resolves.toBeFalsy();
  });

  it("② zeigerSetzen REND son refus au lieu de le lever, sur une donnee ordinaire", async () => {
    const r = await registerRepository.zeigerSetzen(
      { wurzel: "wurzel-die-es-nicht-gibt", ziel: { art: "mitarbeiter", id: "x" }, rolle: "nachweis" },
      { von: "Banc SIM5" });
    expect(r, "la porte rend un objet, jamais null").toBeTruthy();
    expect(r.refus, "et ce refus voyage dans le retour").toBeTruthy();
  });
});

describe("SIM5 X05 · A — l acces medizinisch dit ce qu il n a pas pu ouvrir", () => {
  // VerwaltungBereich.jsx:2497-2505, `oeffnen` de MedizinischTab. La porte
  // `medizinischOeffnen` (verwaltung/repository.js:1728) ECRIT toujours : elle
  // range l acces au journal DSGVO et pose sa ligne de Verlauf. Elle rend
  // ensuite { dateiId, fname }. Trois cas, et trois seulement.

  it("③ aucune piece au dossier : le dit, comme avant", () => {
    const m = medizinischZugriffMeldung({ dateiId: null, dateiDa: false });
    expect(m.text).toContain("Zugriff protokolliert");
    expect(m.text).toMatch(/keine Datei hinterlegt/);
  });

  it("④ la piece est la : l acces se dit, et rien n alarme", () => {
    const m = medizinischZugriffMeldung({ dateiId: "d1", dateiDa: true });
    expect(m.text).toContain("Zugriff protokolliert");
    expect(m.text, "aucun nachsatz quand tout a eu lieu").not.toMatch(/·/);
    expect(m.ton || "", "le succes n alarme pas").not.toBe("warn");
  });

  it("⑤ LE DEFAUT — une piece est revendiquee mais le binaire a disparu : ca se NOMME", () => {
    const m = medizinischZugriffMeldung({ dateiId: "d1", dateiDa: false });
    // L acces a bien eu lieu et il est trace : on ne le cache pas.
    expect(m.text, "la trace DSGVO reste dite : elle a vraiment eu lieu").toContain("Zugriff protokolliert");
    // Mais le fichier n est pas descendu, et c est CA que la personne attendait.
    expect(m.text, "le manque est nomme en toutes lettres").toMatch(/Datei nicht gefunden/);
    // Et ce n est pas « keine Datei hinterlegt » : le dossier en revendique une.
    expect(m.text, "ne pas confondre « pas de piece » et « piece introuvable »")
      .not.toMatch(/keine Datei hinterlegt/);
  });

  it("⑥ LE DEFAUT, son autre face — ce cas ne se lit pas comme un succes", () => {
    const perdu = medizinischZugriffMeldung({ dateiId: "d1", dateiDa: false });
    const bon = medizinischZugriffMeldung({ dateiId: "d1", dateiDa: true });
    expect(perdu.text, "les deux cas ne peuvent pas dire la meme chose").not.toBe(bon.text);
    expect(perdu.ton, "et le ton le marque").toBe("warn");
  });
});

describe("SIM5 X05 · B — la recherche de propositions dit ce qui a ete rejete", () => {
  // DatencenterSituationen.jsx:74-76, `suchen`. Le moteur vorschlagLauf.js:75
  // COMPTE deja les rejets (`abgelehnt`, un par refus rendu par zeigerSetzen)
  // et les range meme dans les details du Verlauf (vorschlagLauf.js:82) —
  // l ecran etait le seul a ne pas les dire.
  const lauf = (o) => ({ aus: false, geprueft: 0, gesetzt: 0, schon: 0, abgelehnt: [], ...o });

  it("⑦ les propositions sont coupees : le dit", () => {
    expect(vorschlagLaufMeldung(lauf({ aus: true })).text).toMatch(/ausgeschaltet/);
  });

  it("⑧ rien n a ete rejete : le compte-rendu ne s alourdit pas", () => {
    const m = vorschlagLaufMeldung(lauf({ geprueft: 12, gesetzt: 3 }));
    expect(m.text).toMatch(/3/);
    expect(m.text).toMatch(/12/);
    expect(m.text, "aucun rejet a dire").not.toMatch(/abgelehnt/);
    expect(m.ton).toBe("ok");
  });

  it("⑨ LE DEFAUT — des propositions ont ete rejetees : le compte se dit", () => {
    const m = vorschlagLaufMeldung(lauf({
      geprueft: 12, gesetzt: 3,
      abgelehnt: [{ refus: "ohne_wurzel" }, { refus: "ziel_art_unbekannt" }],
    }));
    expect(m.text, "les rejets sont nommes").toMatch(/abgelehnt/);
    expect(m.text, "et comptes").toMatch(/2/);
  });

  it("⑩ LE DEFAUT, son cas le plus net — tout a ete rejete, rien n a ete pose", () => {
    // Le pire silence : « Neue Vorschläge: 0 » sur un ton neutre, alors que
    // douze portes ont dit non. Un zero par rejet n est pas un zero par calme.
    const tout = vorschlagLaufMeldung(lauf({
      geprueft: 12, gesetzt: 0,
      abgelehnt: Array.from({ length: 12 }, () => ({ refus: "ohne_wurzel" })),
    }));
    const calme = vorschlagLaufMeldung(lauf({ geprueft: 12, gesetzt: 0 }));
    expect(tout.text, "les deux zeros ne peuvent pas dire la meme chose").not.toBe(calme.text);
    expect(tout.text).toMatch(/abgelehnt/);
    expect(tout.ton, "douze refus ne se disent pas sur le ton d une info").toBe("warn");
  });
});
