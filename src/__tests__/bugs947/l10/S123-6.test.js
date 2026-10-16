// ============================================================
//  BUGS-947 / L10 · S123-6 — VINGT TRAJETS SORTAIENT DE LA LISTE AVANT
//  D'ETRE ECRITS, ET UNE PANNE D'ECRITURE LES PERDAIT.
//
//  Le fait : `await schreiben(m, geschriebene.splice(0, geschriebene.length))`
//  — le `splice` s'evalue AVANT l'attente. Si le depot levait, ces vingt
//  trajets avaient deja quitte `geschriebene`, et le `catch` ne reecrivait
//  que le reste : vingt courses au service public (Nominatim/OSRM) perdues
//  sans un mot. Et le `schreiben` du `catch` pouvait lever a son tour : une
//  exception partie d'un `catch` n'a plus personne pour la rattraper, et
//  l'appelant recevait une promesse rejetee a la place du message d'erreur.
//
//  Le geste vit dans la boucle d'un composant qu'aucun rendu statique
//  n'atteint (ce depot n'a ni jsdom ni testing-library). Ce banc mesure donc
//  ① la semantique des deux ordres, sur un harnais fidele, et ② le TEXTE de
//  l'ecran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const GEO_SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/GeoLauf.jsx", import.meta.url), "utf8");

// Le harnais : une liste qui se remplit, une ecriture qui tombe au deuxieme
// paquet, et le rattrapage du `catch` — c'est exactement la forme de `lauf()`.
async function lauf({ kopieVorAblage }) {
  const geschriebene = [];
  const abgelegt = [];
  let tour = 0;
  const schreiben = async (strecken) => {
    tour++;
    if (tour === 2) throw new Error("Netz weg");
    abgelegt.push(...strecken);
  };
  try {
    for (let i = 1; i <= 40; i++) {
      geschriebene.push("S-" + i);
      if (geschriebene.length >= 20) {
        if (kopieVorAblage) {
          const paket = geschriebene.slice();
          await schreiben(paket);
          geschriebene.splice(0, paket.length);
        } else {
          await schreiben(geschriebene.splice(0, geschriebene.length));
        }
      }
    }
    await schreiben(geschriebene);
  } catch {
    try { await schreiben(geschriebene); } catch { /* le motif d'origine compte */ }
  }
  return abgelegt;
}

describe("S123-6 · un paquet ne quitte la liste qu'une fois ecrit", () => {
  it("l'ancien ordre perdait les vingt trajets du paquet qui a echoue", async () => {
    const abgelegt = await lauf({ kopieVorAblage: false });
    expect(abgelegt).toHaveLength(20);
    expect(abgelegt).toContain("S-1");
    // S-21 a S-40 ont ete retires de la liste avant l'echec : ils ne sont ni
    // au depot, ni dans le rattrapage.
    expect(abgelegt).not.toContain("S-21");
    expect(abgelegt).not.toContain("S-40");
  });

  it("le nouvel ordre les rend au rattrapage : aucun trajet perdu", async () => {
    const abgelegt = await lauf({ kopieVorAblage: true });
    expect(abgelegt).toHaveLength(40);
    for (let i = 1; i <= 40; i++) expect(abgelegt).toContain("S-" + i);
  });

  it("l'ecran copie, ecrit, puis retire", () => {
    expect(GEO_SRC).toContain("const paket = geschriebene.slice();");
    expect(GEO_SRC).toContain("await schreiben(m, paket);");
    expect(GEO_SRC).toContain("geschriebene.splice(0, paket.length);");
    expect(GEO_SRC).not.toContain("geschriebene.splice(0, geschriebene.length)");
  });

  it("et l'ecriture du rattrapage ne peut plus s'echapper du `catch`", () => {
    expect(GEO_SRC).toContain(
      "try { await schreiben(m, geschriebene); } catch { /* le motif d'origine compte */ }");
    expect(GEO_SRC).toContain('toast(`${tt("Geo-Lauf abgebrochen")}: ${e && e.message}`, "err");');
  });
});
