// ============================================================
//  STAMM-NEUE-FICHE-ZWEIMAL — 25.10.2026, hotfix de production (Proprietaire) :
//  « on ne peut pas ajouter de nouveaux Mitarbeiter … et quand on ajoute et
//  on recharge, ça donne le mauvais ».
//
//  DEUX DEFAUTS DU GESTE « + Mitarbeiter », tous deux dans l'écran :
//
//  ① LA MEME FICHE DEUX FOIS, SOUS LE MEME ID. L'écriture passe par la file
//     CAS de `app:stammdaten` ; `sSeriell` enveloppe le rappel ENTIER dans
//     `mitWiederholung` (storage.js, KOLLISION_VERSUCHE = 10). Le rappel
//     relit le magasin frais, PUIS rejoue la mutation. Celle de `add`
//     faisait `[...(frisch.mitarbeiter||[]), m]` avec un `m` FIXE : si un
//     essai a posé la fiche et s'est fait refuser plus loin, la relecture la
//     rapporte et l'essai suivant l'AJOUTE DE NOUVEAU. Deux entrées, le même
//     `id` — donc deux cartes, la même clé React, et `upd(m.id, …)` qui écrit
//     dans les deux à la fois : « le mauvais Mitarbeiter », exactement.
//     C'est la forme que la maison a déjà payée au Verlauf
//     (VERLAUF-DOPPELZAEHLUNG-ARCHIV-01, 25.10) : un rappel non idempotent
//     sous un rejeu. La mutation est donc idempotente : une fiche déjà là ne
//     se repose pas.
//
//  ② LA CARTE NEUVE NAISSAIT HORS DE L'ECRAN. Le bouton était SEUL, sous la
//     table ; la fiche neuve reste EN BAS (`mitarbeiterAlphabetisch`,
//     10.09) ; et si une recherche était en cours, `maPasst` la cachait
//     purement et simplement — « Neuer Mitarbeiter » ne correspond à aucun
//     filtre. Sur un téléphone, 87 fiches en cartes : le geste réussissait
//     et ne se voyait pas. Un geste qu'on ne voit pas est un geste qui « ne
//     marche pas ». Le bouton est aussi EN HAUT, la recherche se vide, et la
//     carte neuve vient sous les yeux avec le curseur dans son Name.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitarbeiterAlphabetisch, NEUER_MITARBEITER_NAME } from "../lib/stammdaten.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const PORTEE = APP.slice(APP.indexOf("function Stammdaten({data,setStammdaten,"));
const korps = (nom, bis) => {
  const i = PORTEE.search(new RegExp("const " + nom + "\\s*=\\s*(?:async\\s*)?\\("));
  const j = PORTEE.search(new RegExp("const " + bis + "\\s*=\\s*(?:async\\s*)?\\("));
  return i < 0 ? "" : PORTEE.slice(i, j > i ? j : i + 3000);
};
const ADD = korps("add", "del");

describe("① la mutation de `add` est IDEMPOTENTE — le rejeu de la file ne double pas la fiche", () => {
  it("le garde-fou du banc : on lit bien le corps de `add`", () => {
    expect(ADD).toContain(NEUER_MITARBEITER_NAME);
    expect(ADD).toContain("mitarbeiterSchreiben");
  });
  it("une fiche déjà posée ne se repose pas — l'ajout aveugle a disparu", () => {
    expect(ADD, "la garde par id").toMatch(/\(frisch\.mitarbeiter\|\|\[\]\)\.some\(x=>x&&x\.id===m\.id\)/);
    expect(ADD, "l'ancien ajout inconditionnel n'est plus seul")
      .not.toMatch(/mitarbeiter:\[\.\.\.\(frisch\.mitarbeiter\|\|\[\]\),m\]\}\)\)/);
  });
  it("la mutation, jouée deux fois comme la file la joue, ne rend qu'UNE fiche", () => {
    // La mutation, mot pour mot, hors de React : c'est elle que `mitWiederholung` rejoue.
    const m = { id: "x9", name: NEUER_MITARBEITER_NAME, start: "", tel: "", email: "" };
    const mutation = (frisch) => ({ ...frisch,
      mitarbeiter: (frisch.mitarbeiter || []).some((x) => x && x.id === m.id)
        ? (frisch.mitarbeiter || []) : [...(frisch.mitarbeiter || []), m] });
    const un = mutation({ mitarbeiter: [{ id: "a1", name: "Anna Muster" }] });
    const deux = mutation(un);                       // le rejeu repart de ce que le magasin porte
    expect(deux.mitarbeiter.filter((x) => x.id === "x9")).toHaveLength(1);
    expect(deux.mitarbeiter.map((x) => x.id)).toEqual(["a1", "x9"]);
  });
  it("et la fiche neuve reste EN BAS de la liste classée (règle du 10.09, inchangée)", () => {
    const l = [{ id: "n1", name: NEUER_MITARBEITER_NAME }, { id: "a", name: "Anna Adler" }];
    expect(mitarbeiterAlphabetisch(l).map((x) => x.id)).toEqual(["a", "n1"]);
  });
});

describe("② le geste se VOIT : le bouton en haut, la recherche vidée, le curseur dans la carte neuve", () => {
  it("« + Mitarbeiter » existe DEUX fois : dans la barre de recherche et sous la table", () => {
    expect(PORTEE.match(/onClick=\{add\}>\{tt\("\+ Mitarbeiter"\)\}/g) || []).toHaveLength(2);
    expect(PORTEE, "celui du haut suit le champ de recherche, dans la même barre")
      .toMatch(/style=\{\{flex:"1 1 auto"\}\}\/><button type="button" className="btn-addp"[^\n]*onClick=\{add\}/);
    // Et sa ligne ne porte AUCUNE garde : c'est ce que mesure le banc S21 ⑨
    // (« le bouton de création est rendu, sans garde de rôle »).
    const i = PORTEE.indexOf('onClick={add}>{tt("+ Mitarbeiter")}');
    expect(PORTEE.slice(PORTEE.lastIndexOf("\n", i) + 1, i)).not.toMatch(/&&/);
  });
  it("`add` vide la recherche : un filtre en cours cacherait « Neuer Mitarbeiter »", () => {
    expect(ADD).toContain('setMaSuche("")');
  });
  it("la ligne est DESIGNABLE par l'id, et la carte neuve vient sous les yeux, curseur dans le Name", () => {
    expect(PORTEE, "l'ancre de ligne").toContain('data-ma-id={m.id||""}');
    expect(ADD).toContain("neueFicheZeigen(m.id)");
    expect(ADD).toMatch(/tr\[data-ma-id="'\+id\+'"\]/);
    expect(ADD, "scroll puis focus").toMatch(/scrollIntoView[\s\S]{0,80}el\.focus\(\)/);
  });
  it("le focus est POSE : la garde « écriture programmée » de `StammTextFeld` ne part donc pas seule", () => {
    expect(APP, "la garde existe toujours").toContain("document.activeElement===el))return;");
  });
});
