// ============================================================
//  KONF2 · S62 — LA MOITIÉ « EXPIRE » DE repariert② , MESURÉE AU BANC.
//
//  CE QUE LA CONFIRMATION A RENDU (06.09, voie2, S62.confirm.json, ROUGE) :
//  cinq des six lignes `repariert[]` sont vraies à l'écran ; la ligne ②
//  (« qui est visé ») n'est confirmée qu'à moitié. La moitié « sakra » est
//  lue (aucune signature demandée à Nina) ; la moitié « expire » ne l'est
//  PAS — et le mesureur l'écrit lui-même : « l'édition du gueltigBis vers
//  une date passée n'a pas été sauvegardée dans ce budget (bouton
//  “Speichern” de la boîte d'édition introuvable) ; la carte relue restait
//  VALIDE et continuait, logiquement, à demander la signature — NON
//  CONCLUANT, pas la preuve d'un défaut ».
//
//  LE ROUGE EST UN FAUX ROUGE, ET IL EST D'INSTRUMENT — DEUX FOIS.
//   ① La sonde cherche le texte « Speichern ». Le bouton de la boîte ✎ porte
//     « Änderung speichern » (SchwarzesBrett.jsx l.362), avec un `s`
//     MINUSCULE ; `klickText` compare par `t.includes(txt)`, sans pli de
//     casse (scripts/v10/gemeinsam.mjs l.740) : « Änderung speichern »
//     .includes(« Speichern ») est FAUX. Le repère existait pourtant déjà,
//     juste : la sonde voisine des Kommunikation l'écrit en toutes lettres
//     (_s71-75-kommunikation-gemeinsam.mjs l.295, « Änderung speichern »
//     PUIS « Speichern » en repli).
//   ② Même trouvé, le bouton n'aurait rien fait : il est `disabled` tant que
//     le motif est vide (`disabled={!bearb.grund.trim()}`, l.360) — le motif
//     est Pflicht à la porte comme à l'écran. La sonde n'a jamais rempli le
//     champ « Grund (Pflicht) ». Un `el.click()` sur un bouton désactivé ne
//     déclenche AUCUN événement : `klickText` rend `true` (il a trouvé et
//     cliqué) et il ne s'est rien passé. Piège silencieux — la sonde voisine
//     y tombe aussi.
//
//  CE BANC JOUE DONC LE GESTE QUE LA SONDE N'A PAS PU JOUER, sur la VRAIE
//  porte (`anschlaegeRepository.aendern`) et sur le VRAI écran
//  (`SchwarzesBrett` rendu par react-dom/server), avec l'objet TEL QUE LA
//  PORTE L'A ÉCRIT — jamais une carte fabriquée à la main : publier, faire
//  expirer par ✎, relire la carte. Et il épingle les deux repères
//  d'instrument, pour que la prochaine sonde lise le bon.
//
//  Aucun des 66 Mitarbeiter réels n'entre ici : magasin en mémoire, objets
//  P-KETTE.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";
import { istGueltig, anschlaegeFuer, leserTokens, sichtbarFuer } from "../logic.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";

//  Une date de fin d'HIER, calculée sur l'horloge de la course : un banc qui
//  grave « 2020-01-01 » prouve qu'une carte vieille de six ans est périmée,
//  pas qu'une carte qui vient d'expirer l'est.
const tag = (n) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const GESTERN = tag(-1);
const IN_20_TAGEN = tag(20);

//  L'état du hook — MÊME forme que le banc S62 voisin (le hook ne se joue pas
//  au banc). Ce qu'on y pose n'est pas une carte inventée : c'est l'objet que
//  la porte vient d'écrire.
const stand = { liste: [], gelesen: new Set(), leserId: "d:nina" };
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: stand.liste,
    lesungen: {}, ungelesen: 0, leserId: stand.leserId,
    hatGelesen: (id) => stand.gelesen.has(id),
    bilanz: () => ({ gelesen: 0, gesamt: 88, dispo: 0, alle: 0, veraltet: 0 }),
    offeneLeser: () => [],
    anschlagVon: () => null,
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

const NINA = { istDispo: true, drole: "einsatzleiter", id: "d:nina", name: "Nina Brandt" };

const brett = (leser = NINA, darfVerwalten = true) => renderToStaticMarkup(
  <SchwarzesBrett leser={leser} darfVerwalten={darfVerwalten} gesamtMitarbeiter={88}
    empfaengerQuellen={{
      mitarbeiter: [{ id: "p-kette-ma-1", name: "P-KETTE Eins" }, { id: "p-kette-ma-2", name: "P-KETTE Zwei" }],
      droles: ["master", "einsatzleiter", "verwaltung"],
      istSakra: () => false,
    }} />);

const TITEL = "P-KETTE-S62-KONF2C-Expire";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Nina Brandt", rolle: "einsatzleiter" });
  stand.liste = [];
  stand.gelesen = new Set();
  stand.leserId = "d:nina";
});

/** Publie l'avis-témoin VALIDE que la sonde a publié (zielgruppe alle,
 *  gueltigBis +20 j) et rend l'objet tel que la porte l'a écrit. */
async function veroeffentlichen() {
  const r = await anschlaegeRepository.erstellen({
    titel: TITEL, text: "Zeuge der Messung — S62 KONF2.",
    zielgruppe: "alle", gueltigBis: IN_20_TAGEN,
    von: "Nina Brandt", vonRolle: "einsatzleiter",
  });
  return r.anschlag;
}

// ------------------------------------------------------------
//  ① LES DEUX REPÈRES D'INSTRUMENT — POURQUOI LE ROUGE EST FAUX
// ------------------------------------------------------------
describe("KONF2 S62 ① · la boîte ✎ n'a jamais eu de bouton « Speichern » tout court", () => {
  const quelle = readFileSync(new URL("../components/SchwarzesBrett.jsx", import.meta.url), "utf8");
  const panneau = quelle.slice(quelle.indexOf("an-form no-print an-bearb"),
    quelle.indexOf("Die Lesebestätigungen bleiben erhalten"));

  it("le bouton d'enregistrement de ✎ porte « Änderung speichern » — jamais « Speichern » seul", () => {
    expect(panneau, "le mot que la sonde aurait dû chercher").toContain("Änderung speichern");
    //  Le repère exact de la sonde (« Speichern », S majuscule) n'existe PAS
    //  dans la boîte : c'est là, et nulle part ailleurs, qu'elle a échoué.
    expect(panneau.includes(">Speichern<") || /tt\("Speichern"\)/.test(panneau),
      "aucun bouton ne s'appelle « Speichern » : le repère cherché est introuvable PAR CONSTRUCTION").toBe(false);
    //  Et `klickText` compare sans plier la casse : la démonstration tient en
    //  une ligne, à l'endroit même où la sonde a cru chercher.
    expect("Änderung speichern".includes("Speichern"),
      "`t.includes(txt)` de gemeinsam.mjs l.740 — la casse ne se plie pas").toBe(false);
  });

  it("…et il est DÉSACTIVÉ tant que le motif est vide : un clic n'aurait rien fait non plus", () => {
    expect(panneau, "le motif est Pflicht à l'écran comme à la porte").toContain("disabled={!bearb.grund.trim()}");
    expect(panneau, "le champ que la sonde n'a jamais rempli").toContain("Grund (Pflicht)");
  });

  it("LA PORTE dit la même chose que l'écran : sans motif, aucune modification", async () => {
    const a = await veroeffentlichen();
    await expect(anschlaegeRepository.aendern({ id: a.id, gueltigBis: GESTERN, grund: "   " }))
      .rejects.toThrow(/Begründung/);
    const store = await anschlaegeRepository.list();
    expect(store.items.find((x) => x.id === a.id).gueltigBis,
      "la date de fin n'a pas bougé d'un jour").toBe(IN_20_TAGEN);
  });
});

// ------------------------------------------------------------
//  ② LA PORTE — ✎ FAIT VRAIMENT EXPIRER, ET LE DIT AU VERLAUF
// ------------------------------------------------------------
describe("KONF2 S62 ② · le geste que la sonde n'a pas pu poser aboutit à la porte", () => {
  it("✎ avec un gueltigBis d'HIER et un motif : la date est écrite, l'avis n'est plus en vigueur", async () => {
    const a = await veroeffentlichen();
    expect(istGueltig(a), "avant : l'avis est en vigueur").toBe(true);

    const r = await anschlaegeRepository.aendern({
      id: a.id, gueltigBis: GESTERN, grund: "Zeuge der Messung: verfallen lassen",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    expect(r.anschlag.gueltigBis, "la date passée est écrite telle quelle").toBe(GESTERN);
    expect(istGueltig(r.anschlag), "après : l'avis est périmé").toBe(false);
    //  Elle est bien dans le MAGASIN, pas seulement dans la valeur rendue.
    const store = await anschlaegeRepository.list();
    expect(store.items.find((x) => x.id === a.id).gueltigBis).toBe(GESTERN);
  });

  it("faire expirer n'est PAS toucher au fond : aucune signature n'est entamée (S72)", async () => {
    const a = await veroeffentlichen();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "d:nina" });
    const r = await anschlaegeRepository.aendern({
      id: a.id, gueltigBis: GESTERN, grund: "verfallen lassen",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    expect(r.inhaltGeaendert, "le titre et le texte n'ont pas bougé").toBe(false);
    expect(r.anschlag.inhaltGeaendertAm, "…donc aucune signature ne devient caduque").toBe(null);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[a.id] || {}), "la preuve reste : elle date un fait").toEqual(["d:nina"]);
  });

  it("le Verlauf nomme les DEUX dates — on relit l'expiration sans ouvrir l'écran", async () => {
    const a = await veroeffentlichen();
    await anschlaegeRepository.aendern({
      id: a.id, gueltigBis: GESTERN, grund: "verfallen lassen",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    const e = (await verlaufListe("anschlaege")).find((x) => x.aktion === "anschlag_geaendert");
    expect(e, "la ligne de Verlauf existe").toBeTruthy();
    expect(e.details.gueltigBisVorher).toBe(IN_20_TAGEN);
    expect(e.details.gueltigBisNachher).toBe(GESTERN);
    expect(e.grund).toBe("verfallen lassen");
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN — CE QUE LA SONDE SERAIT ALLÉE LIRE APRÈS LE RELOAD
// ------------------------------------------------------------
describe("KONF2 S62 ③ · la carte périmée reste visible pour la gestion et ne redemande RIEN", () => {
  it("AVANT : la carte valide demande bien sa signature à Nina (le point de départ du mesureur)", async () => {
    stand.liste = [await veroeffentlichen()];
    const html = brett();
    expect(html).toContain(TITEL);
    expect(html, "l'avis « alle » vise aussi la Disposition").toContain("gelesen &amp; verstanden");
    const m = html.match(/>(\d+) neu</);
    expect(m && m[1], "le badge « N neu » la compte").toBe("1");
  });

  it("APRÈS ✎ : la MÊME carte, écrite par la porte, ne demande PLUS aucune signature", async () => {
    const a = await veroeffentlichen();
    const r = await anschlaegeRepository.aendern({
      id: a.id, gueltigBis: GESTERN, grund: "verfallen lassen",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    // ------------------------------------------------------------
    //  LE TÉMOIN DE CE BANC. Un vert qui ne peut pas rougir ne prouve rien.
    //  Le cas « AVANT » ci-dessus rend la MÊME carte, dans le MÊME harnais,
    //  avec le MÊME lecteur, et il y LIT le bouton. La seule chose qui change
    //  ici est la date de fin — on le vérifie champ par champ plutôt que de
    //  l'affirmer. Le bouton qui disparaît ne peut donc avoir qu'une cause :
    //  `istGueltig` dans `angesprochenVon`. Retirer ce terme (la moitié
    //  « expire » de repariert②) fait rougir l'assertion qui suit.
    // ------------------------------------------------------------
    const bewegt = Object.keys({ ...a, ...r.anschlag })
      .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(r.anschlag[k]));
    expect(bewegt.sort(), "une seule variable de FOND bouge : la date de fin (le reste est la marque de ✎)")
      // AUD-D07-G2-008 (04.11.2026) : `geaendertVonRolle` rejoint la marque de ✎ (le profil de qui a modifié) ; le FOND reste la seule date de fin.
      .toEqual(["geaendertAm", "geaendertGrund", "geaendertVon", "geaendertVonRolle", "gueltigBis", "inhaltGeaendertAm"].sort());
    //  `inhaltGeaendertAm` figure dans cette liste pour une raison de FORME et
    //  non de fond : `erstellen` laisse le champ ABSENT, `aendern` l'écrit
    //  `null`. Les deux sont faux, `lesungGueltig` les traite pareil — aucune
    //  signature n'est entamée. On le dit ici plutôt que de le masquer.
    expect(a.inhaltGeaendertAm ?? null, "avant : jamais de changement de fond").toBe(null);
    expect(r.anschlag.inhaltGeaendertAm, "après : toujours pas — seule la date a bougé").toBe(null);
    expect(a.id).toBe(r.anschlag.id);
    expect(a.zielgruppe, "la cible n'a pas bougé — ce n'est pas elle qui retire le bouton").toBe("alle");

    //  L'objet posé sous l'écran est celui que la porte vient d'écrire — la
    //  carte que la sonde aurait relue après son `page.reload()`.
    stand.liste = [r.anschlag];
    const html = brett();
    expect(html, "elle reste visible en vue gestion (vue non filtrée)").toContain(TITEL);
    expect(html, "AUCUN bouton de signature — la lecture que la sonde n'a pas pu faire")
      .not.toContain("gelesen &amp; verstanden");
    expect(html, "ni le chip vert d'une signature donnée").not.toContain("gelesen ✓");
    expect(html, "et le badge « N neu » retombe : elle ne peut plus rien ramener à zéro")
      .not.toMatch(/>\d+ neu</);
    //  Et la marque ✎ est là — l'écran DIT que la carte a été corrigée.
    expect(html).toContain("Geändert am");
  });

  it("la moitié « sakra » de la même ligne, sur la MÊME mécanique : deux sous-cas, une règle", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: "P-KETTE-S62-KONF2C-Sakra", text: "Nur Sakras.", zielgruppe: ["sakra"],
      gueltigBis: IN_20_TAGEN, von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    stand.liste = [r.anschlag];
    const html = brett();
    expect(html, "elle le voit (vue gestion)").toContain("P-KETTE-S62-KONF2C-Sakra");
    expect(html, "…mais il ne la vise pas").not.toContain("gelesen &amp; verstanden");
    //  UNE SEULE RÈGLE pour les deux sous-cas : `istGueltig` ET `sichtbarFuer`
    //  — celle qui filtre déjà la vue lecteur et décide de la cloche.
    expect(sichtbarFuer(r.anschlag, leserTokens({ istDispo: true, drole: "einsatzleiter" }))).toBe(false);
    expect(istGueltig(r.anschlag), "…et celui-là, lui, est bien en vigueur").toBe(true);
  });
});

// ------------------------------------------------------------
//  ④ AUCUNE RÉGRESSION — L'AVIS PÉRIMÉ QUITTE LA VUE DU LECTEUR
// ------------------------------------------------------------
describe("KONF2 S62 ④ · côté ouvrier, la carte périmée disparaît (elle ne devient pas muette)", () => {
  it("un lecteur sans droit de gestion ne voit plus l'avis expiré du tout", async () => {
    const a = await veroeffentlichen();
    await anschlaegeRepository.aendern({
      id: a.id, gueltigBis: GESTERN, grund: "verfallen lassen",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    const store = await anschlaegeRepository.list();
    const sichtbar = anschlaegeFuer(store, leserTokens({ istDispo: false }));
    expect(sichtbar.map((x) => x.titel), "la vue lecteur est filtrée par la MÊME règle").toEqual([]);
  });
});
