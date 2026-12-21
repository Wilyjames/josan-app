// ============================================================
//  13.08 · DÉFAUTS n°129 ET n°130 — LA SUPPRESSION NE DISAIT NI QUOI, NI QUI.
//
//  Mesurés au TEST 5 (« Schicht gelöscht »), sur `T5-BAU-DELETE` supprimée par
//  l'écran. Le dialogue avertit pourtant, avec raison :
//
//      « Diese Löschung betrifft die ganze Anwendung und kann nur über ein
//        Backup wiederhergestellt werden. »
//
//  Et l'entrée produite au Verlauf était :
//
//      baustelle geloescht · 👤 master · Administrator
//      💬 Baustelle im Einsatzplan gelöscht
//
//  DEUX MANQUES, sur l'acte le plus destructeur de l'application.
//
//  n°129 — QUOI. Le nom n'apparaissait pas. Il était pourtant dans la donnée :
//      details: { geloescht: ["T5-BAU-DELETE"], kaesten: 1, bereiche: 41, dateien: 0 }
//  L'émetteur (`baustelleCascade.js`) le range depuis toujours, et il explique
//  même pourquoi le champ s'appelle `geloescht` et non `baustelle` : une
//  cascade ultérieure d'un homonyme purgerait sinon ce protocole. Le défaut
//  était côté AFFICHEUR — troisième forme de ce projet : la donnée est là,
//  personne ne la lit. Trois suppressions donnaient trois lignes identiques.
//
//  n°130 — QUI. On passait `drole` : l'identifiant du PROFIL, pas la personne.
//  Or plusieurs personnes partagent `master`. Le même journal portait, quarante
//  minutes plus tôt, « ma-4@example.invalid · Administrator » pour un simple
//  changement de statut. L'ironie : supprimer TOUT le plan passait déjà
//  `account?.email` — c'était le geste le plus FRÉQUENT qui était le moins
//  traçable.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const CASCADE = readFileSync(new URL("../../../lib/baustelleCascade.js", import.meta.url), "utf8");

describe("n°129 · le journal nomme ce qui a été supprimé", () => {
  it("① l'afficheur lit enfin `details.geloescht`", () => {
    expect(VUE).toMatch(/function betroffenText\(details\)/);
    expect(VUE).toMatch(/details\.geloescht/);
  });

  it("② …et il est appelé dans le rendu d'une entrée", () => {
    expect(VUE).toMatch(/\{betroffenText\(e\.details\)\}/);
  });

  it("③ l'ampleur est dite aussi — Kästen, Bereiche, Dateien", () => {
    for (const champ of ["kaesten", "bereiche", "dateien"])
      expect(VUE, champ).toMatch(new RegExp("details\\." + champ));
  });

  it("④ l'émetteur rangeait déjà la donnée — le défaut était à la lecture", () => {
    expect(CASCADE).toMatch(/details: \{ geloescht:/);
  });

  it("⑤ INCASSABLE : la fonction ne lève jamais, quoi qu'elle lise", () => {
    // Le journal est append-only : il contiendra toujours ce que d'anciennes
    // versions y ont écrit. C'est la leçon du n°128, appliquée d'emblée ici.
    const bloc = VUE.slice(VUE.indexOf("function betroffenText"), VUE.indexOf("export default"));
    expect(bloc).toMatch(/try \{/);
    expect(bloc).toMatch(/catch \{ return null; \}/);
  });

  it("⑥ une entrée sans rien à dire n'ajoute pas de ligne vide", () => {
    const bloc = VUE.slice(VUE.indexOf("function betroffenText"), VUE.indexOf("export default"));
    expect(bloc).toMatch(/if \(!noms\.length && !masse\) return null/);
  });
});

describe("n°130 · le journal nomme QUI a supprimé", () => {
  it("⑦ la suppression d'une Baustelle ne passe plus le rôle", () => {
    expect(APP, "`drole` seul désignait un profil, pas une personne")
      .not.toMatch(/baustelleSidecarsLoeschen\(plan,\{wer:drole\|\|"Disposition"/);
  });

  it("⑧ elle passe le NOM de la session — même source que le n°128", () => {
    expect(APP).toMatch(/const werLoescht=verlaufAkteur\(\)\?\.name\|\|drole\|\|"Disposition"/);
    expect(APP).toMatch(/baustelleSidecarsLoeschen\(plan,\{wer:werLoescht/);
  });

  it("⑨ le repli reste sûr : jamais de champ vide au journal", () => {
    // Sans session lisible, on retombe sur le profil puis sur « Disposition » —
    // un acteur imprécis vaut mieux qu'une trace anonyme.
    const l = (APP.match(/const werLoescht=[^\n]+/) || [""])[0];
    expect(l).toContain("||drole");
    expect(l).toContain('||"Disposition"');
  });

  it("⑩ le NOM, jamais l'objet — la faute du n°128 ne revient pas", () => {
    expect(APP).toMatch(/verlaufAkteur\(\)\?\.name/);
    const l = (APP.match(/const werLoescht=[^\n]+/) || [""])[0];
    expect(l, "passer verlaufAkteur() nu casserait l'écran d'audit")
      .not.toMatch(/wer:\s*verlaufAkteur\(\)\s*[,}]/);
  });
});
