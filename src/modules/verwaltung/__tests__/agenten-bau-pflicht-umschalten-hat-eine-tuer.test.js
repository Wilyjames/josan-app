// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · « LE BOUTON QUI NE FAISAIT QU'UN TOAST
//  D'ERREUR ».
//
//  AUDIT SZENARIEN, table « fonctions sans écran », ligne
//  `verwaltungRepository.dokumentTypPflichtUmschalten` — verdict PARTIEL :
//  « bouton présent mais cassé ». `VerwaltungBereich.jsx` rend « ⚠ Pflicht » /
//  « · » sur chaque Dokumenttyp et appelle `vw.dokumentTypPflichtUmschalten` ;
//  `useVerwaltung()` exposait les 23 AUTRES actions et pas celle-là. La valeur
//  était donc `undefined`, le `TypeError` tombait dans le
//  `catch (e) { toast(tt(e.message)) }` de l'écran, et le clic ne produisait
//  qu'un toast d'erreur.
//
//  CE QUE ÇA COÛTAIT : le drapeau `pflicht` PILOTE le blocage `planbar`
//  J-30/J-7. La Verwaltung ne pouvait pas rendre un document obligatoire —
//  donc pas armer la garde qui empêche d'envoyer sur un chantier un homme
//  dont le Schein a expiré.
//
//  Le hook est joué POUR DE VRAI (rendu react-dom/server dans le
//  QueryClientProvider), pas lu dans le texte de la source.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { useVerwaltung } from "../hooks.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const typAus = (id) => ((MEM[VERWALTUNG_KEY] || {}).dokumentTypen || []).find((t) => t.id === id) || null;

/** Sonde : on rend un composant qui n'existe que pour tendre l'objet du hook. */
function hookOberflaeche() {
  let vu = null;
  function Sonde() { vu = useVerwaltung(); return null; }
  renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  return vu;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  queryClient.clear();
});

describe("le hook présente enfin la porte à l'écran qui l'appelle", () => {
  it("`dokumentTypPflichtUmschalten` est une FONCTION sur l'objet rendu par useVerwaltung()", () => {
    const vw = hookOberflaeche();
    expect(vw, "la sonde a bien reçu l'objet du hook").toBeTruthy();
    expect(typeof vw.dokumentTypPflichtUmschalten,
      "c'était `undefined` : le clic ne faisait qu'un toast d'erreur").toBe("function");
  });

  it("les voisines de l'onglet « Dokumente » sont toujours là — on n'a rien déplacé", () => {
    const vw = hookOberflaeche();
    for (const nom of ["dokumentTypSpeichern", "dokumentTypLoeschen", "dokumentSpeichern",
      "dokumentLoeschen", "dokumentPruefen"]) {
      expect(typeof vw[nom], `« ${nom} » a disparu du hook`).toBe("function");
    }
  });
});

describe("la porte elle-même — ce que le clic fait vraiment maintenant", () => {
  it("elle bascule, et deux gestes coup sur coup font DEUX bascules (n°402 / K-0151)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", kategorie: "medizinisch", pflicht: false, akteur: "Ida" });
    expect(typAus(t.id).pflicht).toBe(false);

    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida");
    expect(typAus(t.id).pflicht, "le drapeau qui arme le blocage planbar J-30/J-7").toBe(true);

    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida");
    expect(typAus(t.id).pflicht, "la cible se calcule sur le magasin, pas sur le rendu capturé").toBe(false);
  });

  it("chaque bascule laisse sa ligne de Verlauf, avec son avant → après (n°158)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "Führerschein", kategorie: "fuehrerschein", pflicht: false, akteur: "Ida" });
    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "Ida");
    const spuren = (await verlaufListe("verwaltung"))
      .filter((e) => e.ref === t.id && e.nachher === "Pflicht");
    expect(spuren.length, "la bascule doit se relire au journal").toBeGreaterThanOrEqual(1);
    expect(spuren[0].vorher).toBe("optional");
    expect(spuren[0].akteur).toBe("Ida");
  });

  it("un type inconnu est refusé par son nom, pas par un TypeError avalé", async () => {
    await expect(verwaltungRepository.dokumentTypPflichtUmschalten("gibt-es-nicht", "Ida"))
      .rejects.toThrow(/nicht gefunden/);
  });
});
