// ============================================================
//  LAUF 4 · LOT M4 · LA GARDE RAPIDE DU MONDE — elle rougit AVANT que le banc
//  lent ne raconte n'importe quoi
//
//  POURQUOI ELLE S'APPELLE `.banc.mjs` ET PAS `.test.mjs`. Parce qu'elle ne
//  doit PAS entrer dans la suite de tout le monde. Le monde bougera au
//  prochain train — c'est sa nature — et rougir la suite de tous les lots
//  pour un fait qui ne regarde que mes deux bancs serait indéfendable. Elle
//  est donc hors du motif par défaut et seules MES DEUX configurations la
//  collectent, à côté du banc qu'elle protège :
//      npm run test:m4-rejeu-des-presumes
//      npm run test:m4-avis-les-six
//  Vérifiable : `npx vitest list --filesOnly` ne la nomme pas.
//
//  CE QU'ELLE FAIT, ET CE QU'ELLE NE FAIT PAS. Elle ne rend aucun banc vert,
//  ne saute rien, ne quarantaine rien : un banc rouge reste rouge. Elle rend
//  son rouge LISIBLE — « le monde a bougé : <fichier> n'est plus <blob> » au
//  lieu de « contrôle IDEMPOTENCE absent », qui envoie chercher un défaut
//  d'application là où il n'y en a pas.
//
//  LA VOIE EST DE K12 : la garde LENTE pose, la garde RAPIDE vérifie la
//  provenance. Ici, 20 ms contre 470 s.
//
//  L'ORDRE N'EST PAS GARANTI, et je ne le promets donc pas : `vitest` ne
//  promet pas de jouer ce fichier avant le banc. Le message est dans le
//  rapport dans les deux cas — ce qui compte est qu'il soit LÀ, pas qu'il
//  soit premier.
// ============================================================
import { describe, it, expect } from "vitest";
import { verifie, POSE } from "./monde-du-banc.mjs";

describe("M4 — le monde des deux bancs est celui contre lequel leurs relevés ont été écrits", () => {
  it("aucun fichier de monde n'a bougé depuis la pose", () => {
    const r = verifie();
    expect(r.err, `${r.err} — POSER : node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/monde-du-banc.mjs --poser`).toBeUndefined();
    const dit = (r.derives || []).map((d) => {
      const q = d.bouges.slice(0, 6).map((b) => `${b.chemin} n'est plus ${String(b.etait).slice(0, 12)} (${String(b.est).slice(0, 12)})`);
      if (d.bouges.length > 6) q.push(`… et ${d.bouges.length - 6} autres`);
      return `${d.cause} — ${d.banc}\n     ${q.join("\n     ")}`;
    });
    expect(dit, [
      "LE MONDE A BOUGÉ. Les verdicts de ce banc ont été mesurés dans un AUTRE monde,",
      "donc son rouge n'est pas forcément un défaut de l'application — et son vert ne",
      "prouve pas non plus ce qu'il prouvait. APRÈS AVOIR DÉCIDÉ que le nouveau monde",
      "est le bon, et seulement après :",
      "  node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/monde-du-banc.mjs --poser",
      `pose lue : ${POSE}`,
    ].join("\n")).toEqual([]);
  });
});
