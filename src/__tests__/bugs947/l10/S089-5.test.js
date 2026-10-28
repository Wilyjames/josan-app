// ============================================================
//  BUGS-947 / L10 · S089-5 — UNE RELANCE QUI N'EST PAS PARTIE ETAIT TENUE
//  POUR ENVOYEE.
//
//  Le fait : les identifiants entraient dans le cache de session
//  (`gesendet`) AU MOMENT DU TRI, donc avant que `sendeAlle` ait tenu. Un
//  envoi qui rate — reseau, collision, refus — laissait la relance marquee
//  « deja envoyee » pour toute la session : la reclamation de l'AU
//  disparaissait jusqu'au rechargement de la page. C'est le defaut n°112 qui
//  revient par la fenetre : l'argent part (le Krank est paye des
//  l'approbation), le papier n'arrive pas, et plus personne ne le demande.
//
//  Le garde de la liste vide est intentionnel et documente — il n'est pas
//  touche. Ce composant ne peut pas etre monte (ce depot n'a ni jsdom ni
//  testing-library, le fichier le dit lui-meme) : ce banc mesure donc ①
//  la semantique des deux ordres, sur un harnais fidele, et ② le TEXTE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/abwesenheit/components/AbwesenheitWaechter.jsx", import.meta.url), "utf8");

// Le harnais : la forme EXACTE de l'effet, avec un envoi qui tombe une fois.
async function waechter({ vorMerken }) {
  const gesendet = new Set();
  const abgelegt = [];
  let versuch = 0;
  const sendeAlle = async (lot) => {
    versuch++;
    if (versuch === 1) throw new Error("Netz weg");
    abgelegt.push(...lot.map((m) => m.id));
  };
  const lauf = async (meldungen) => {
    const lot = vorMerken
      ? meldungen.filter((m) => {
        if (gesendet.has(m.id)) return false;
        gesendet.add(m.id);
        return true;
      })
      : meldungen.filter((m) => !gesendet.has(m.id));
    try {
      if (lot.length) {
        await sendeAlle(lot);
        if (!vorMerken) for (const m of lot) gesendet.add(m.id);
      }
    } catch { /* comme l'ecran : le `catch` de l'effet */ }
    return lot.map((m) => m.id);
  };
  return { lauf, abgelegt, gesendet };
}

const MELDUNGEN = [{ id: "au-fehlt:AN-1:14" }, { id: "au-fehlt:AN-2:7" }];

describe("S089-5 · on n'inscrit que ce qui est parti", () => {
  it("l'ancien ordre perdait la relance pour toute la session", async () => {
    const w = await waechter({ vorMerken: true });
    await w.lauf(MELDUNGEN);          // l'envoi echoue
    const zweite = await w.lauf(MELDUNGEN);  // le second passage de l'effet
    expect(zweite).toEqual([]);              // plus rien a envoyer
    expect(w.abgelegt).toEqual([]);          // et rien n'est jamais parti
  });

  it("le nouvel ordre retente au passage suivant, et la relance part", async () => {
    const w = await waechter({ vorMerken: false });
    await w.lauf(MELDUNGEN);
    const zweite = await w.lauf(MELDUNGEN);
    expect(zweite).toEqual(["au-fehlt:AN-1:14", "au-fehlt:AN-2:7"]);
    expect(w.abgelegt).toEqual(["au-fehlt:AN-1:14", "au-fehlt:AN-2:7"]);
  });

  it("et une relance PARTIE ne repart pas une seconde fois", async () => {
    const w = await waechter({ vorMerken: false });
    await w.lauf(MELDUNGEN);
    await w.lauf(MELDUNGEN);
    expect(await w.lauf(MELDUNGEN)).toEqual([]);
    expect(w.abgelegt).toHaveLength(2);
  });

  it("la sentinelle inscrit apres l'envoi, et son garde de liste vide est intact", () => {
    expect(SRC).toContain("const lot = meldungen.filter((m) => !gesendet.current.has(m.id));");
    expect(SRC).toContain("for (const m of lot) gesendet.current.add(m.id);");
    const iSende = SRC.indexOf("await notificationsRepository.sendeAlle(lot, { nurNeue: true });");   // R3.4 : nurNeue
    const iMerke = SRC.indexOf("for (const m of lot) gesendet.current.add(m.id);");
    expect(iSende).toBeGreaterThan(-1);
    expect(iMerke).toBeGreaterThan(iSende);
    // Le garde documente de la liste vide (n°266) n'a pas bouge.
    expect(SRC).toContain("if (!aktiv || !antraege.length || !(mitarbeiter || []).length) return;");
  });
});
