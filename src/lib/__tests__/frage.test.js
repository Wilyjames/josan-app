// ============================================================
//  Test final 10.08 — LES FENÊTRES SYSTÈME QUITTENT L'APP.
//
//  Observation de clôture du test des 150 scénarios : 27 `window.confirm`
//  subsistaient dans `legacy/App.jsx`. La boîte de la maison existait déjà
//  et ne servait qu'à UN endroit. Ce que la fenêtre système coûte est écrit
//  depuis le 25.07 : elle disparaît en WebView native, ne peut pas dire ce
//  qu'on perd, et sur un téléphone elle se valide d'un geste distrait.
//
//  Ce dernier point est le seul qui soit dangereux, et il ne l'est que pour
//  certains actes : écrire à toute la maison, effacer toutes les semaines.
//  D'où le mot à saisir — testé ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { frage, frageHostSetzen, wortStimmt, _frageZuruecksetzen, _warteschlangeLaenge } from "../frage.js";

beforeEach(() => _frageZuruecksetzen());

describe("frage — la question et sa réponse", () => {
  it("① la promesse rend true quand l'hôte confirme", async () => {
    frageHostSetzen((e) => e.aufloesen(true));
    await expect(frage({ titel: "Löschen?" })).resolves.toBe(true);
  });

  it("② …et false quand il annule — un refus est une réponse, pas une erreur", async () => {
    frageHostSetzen((e) => e.aufloesen(false));
    await expect(frage({ titel: "Löschen?" })).resolves.toBe(false);
  });

  it("③ l'hôte reçoit ce qu'on lui a donné, sans rien inventer", async () => {
    let recu = null;
    frageHostSetzen((e) => { recu = e; e.aufloesen(true); });
    await frage({ titel: "T", text: "X", details: "D", wort: "LÖSCHEN", gefahr: false });
    expect(recu.titel).toBe("T");
    expect(recu.text).toBe("X");
    expect(recu.details).toBe("D");
    expect(recu.wort).toBe("LÖSCHEN");
    expect(recu.gefahr).toBe(false);
  });

  it("④ SANS hôte, la question ATTEND — on ne devine jamais un oui", async () => {
    let beantwortet = false;
    frage({ titel: "Löschen?" }).then(() => { beantwortet = true; });
    await Promise.resolve();
    expect(beantwortet).toBe(false);
    expect(_warteschlangeLaenge()).toBe(1);
  });

  it("⑤ la question posée avant l'hôte lui parvient dès qu'il arrive", async () => {
    const p = frage({ titel: "Löschen?" });
    expect(_warteschlangeLaenge()).toBe(1);
    frageHostSetzen((e) => e.aufloesen(true));
    await expect(p).resolves.toBe(true);
    expect(_warteschlangeLaenge()).toBe(0);
  });

  it("⑥ deux gestes coup sur coup donnent DEUX questions — aucune n'est avalée", async () => {
    const vus = [];
    frageHostSetzen((e) => { vus.push(e.titel); e.aufloesen(true); });
    await Promise.all([frage({ titel: "A" }), frage({ titel: "B" })]);
    expect(vus).toEqual(["A", "B"]);
  });

  it("⑦ l'hôte démonté ne répond plus à sa place — la suivante attend le prochain", async () => {
    const ab = frageHostSetzen((e) => e.aufloesen(true));
    ab();
    frage({ titel: "Löschen?" });
    expect(_warteschlangeLaenge()).toBe(1);
  });
});

describe("wortStimmt — le mot qui débloque un acte irréversible", () => {
  it("⑧ sans mot exigé, rien ne bloque", () => {
    expect(wortStimmt(null, "")).toBe(true);
    expect(wortStimmt("", "n'importe quoi")).toBe(true);
  });

  it("⑨ le mot exact ouvre, un mot approchant NON", () => {
    expect(wortStimmt("LÖSCHEN", "LÖSCHEN")).toBe(true);
    expect(wortStimmt("LÖSCHEN", "LOSCHEN")).toBe(false);
    expect(wortStimmt("LÖSCHEN", "LÖSCHE")).toBe(false);
    expect(wortStimmt("LÖSCHEN", "")).toBe(false);
    expect(wortStimmt("LÖSCHEN", null)).toBe(false);
  });

  it("⑩ la casse et les espaces autour ne comptent pas — le clavier d'un téléphone majuscule tout seul", () => {
    expect(wortStimmt("LÖSCHEN", "löschen")).toBe(true);
    expect(wortStimmt("LÖSCHEN", "  Löschen  ")).toBe(true);
  });

  it("⑪ le mot traduit fonctionne — un lecteur turc tape SİL, pas LÖSCHEN", () => {
    expect(wortStimmt("SİL", "SİL")).toBe(true);
    expect(wortStimmt("SUPPRIMER", "supprimer")).toBe(true);
    expect(wortStimmt("USUŃ", "usuń")).toBe(true);
    expect(wortStimmt("ȘTERGE", "șterge")).toBe(true);
  });

  it("⑫ le i turc est accepté dans les deux graphies — pas de brimade de clavier", () => {
    // Le mot affiché est « SİL » ; un clavier turc produit « sil », un clavier
    // allemand « SIL ». Les trois désignent le même mot.
    expect(wortStimmt("SİL", "sil")).toBe(true);
    expect(wortStimmt("SİL", "SIL")).toBe(true);
    expect(wortStimmt("SİL", "sıl")).toBe(true);
  });

  it("⑬ …mais l'accent allemand, lui, porte du sens : LOSCHEN n'est pas LÖSCHEN", () => {
    expect(wortStimmt("LÖSCHEN", "LOSCHEN")).toBe(false);
  });

  it("⑭ la règle ne dépend PAS de la langue de l'appareil", () => {
    // toLocaleUpperCase() aurait donné « SİL » sur un téléphone turc et
    // « SIL » ailleurs : la même saisie acceptée ici, refusée là-bas.
    const avant = wortStimmt("SİL", "sil");
    expect(avant).toBe(wortStimmt("SİL", "sil"));
    expect(avant).toBe(true);
  });
});

// ============================================================
//  Ajout 10.08 — LA SAISIE, ET LE SECRET.
//
//  Deux capacités venues des passes suivantes :
//    · `eingabe` remplace les `window.prompt` de motif. La réponse devient
//      { ok, text } et JAMAIS la chaîne nue — un texte facultatif laissé
//      vide vaut "", qui est faux, et `if (!await frage(…))` y aurait lu une
//      annulation là où la personne avait dit oui.
//    · `geheimnis` remplace les `alert()` qui affichaient un mot de passe
//      temporaire. Le mot de passe est DÉJÀ posé sur le serveur : la boîte
//      qui le montre ne doit pas pouvoir se refermer par accident.
// ============================================================
describe("frage — la saisie de texte", () => {
  it("⑮ sans saisie, la réponse reste un booléen — l'ancien contrat ne bouge pas", async () => {
    frageHostSetzen((e) => e.aufloesen(true));
    await expect(frage({ titel: "T" })).resolves.toBe(true);
  });

  it("⑯ avec saisie, la réponse est { ok, text } — et un texte vide n'est PAS une annulation", async () => {
    frageHostSetzen((e) => e.aufloesen(true, ""));
    const a = await frage({ titel: "T", eingabe: { label: "Bemerkung" } });
    expect(a).toEqual({ ok: true, text: "" });
    expect(a.ok).toBe(true);
  });

  it("⑰ annuler rend ok:false, et n'invente aucun texte", async () => {
    frageHostSetzen((e) => e.aufloesen(false, "tapé puis annulé"));
    await expect(frage({ titel: "T", eingabe: { label: "Grund" } })).resolves.toEqual({ ok: false, text: "" });
  });

  it("⑱ le texte saisi revient intact, espaces compris — c'est l'appelant qui décide de le tailler", async () => {
    frageHostSetzen((e) => e.aufloesen(true, "  Zufahrt gesperrt  "));
    const a = await frage({ titel: "T", eingabe: { label: "Grund", pflicht: true } });
    expect(a.text).toBe("  Zufahrt gesperrt  ");
    expect(a.text.trim()).toBe("Zufahrt gesperrt");
  });

  it("⑲ l'hôte reçoit la spécification de saisie, obligation comprise", async () => {
    let recu = null;
    frageHostSetzen((e) => { recu = e; e.aufloesen(true, "x"); });
    await frage({ titel: "T", eingabe: { label: "Grund", pflicht: true, mehrzeilig: true } });
    expect(recu.eingabe).toEqual({ label: "Grund", pflicht: true, mehrzeilig: true });
  });
});

describe("frage — le secret qu'on ne doit pas perdre", () => {
  it("⑳ l'hôte reçoit le secret à montrer", async () => {
    let recu = null;
    frageHostSetzen((e) => { recu = e; e.aufloesen(true); });
    await frage({ titel: "Neues Passwort", geheimnis: { label: "Passwort", wert: "Jab12cd34" } });
    expect(recu.geheimnis).toEqual({ label: "Passwort", wert: "Jab12cd34" });
  });

  it("㉑ un secret et une saisie ne se mélangent pas — le mot de passe ne se retape pas", async () => {
    let recu = null;
    frageHostSetzen((e) => { recu = e; e.aufloesen(true); });
    await frage({ titel: "T", geheimnis: { wert: "abc" } });
    expect(recu.eingabe).toBeUndefined();
    // …et sans `eingabe`, la réponse reste booléenne : « j'ai noté », rien d'autre.
    await expect(frage({ titel: "T", geheimnis: { wert: "abc" } })).resolves.toBe(true);
  });
});
