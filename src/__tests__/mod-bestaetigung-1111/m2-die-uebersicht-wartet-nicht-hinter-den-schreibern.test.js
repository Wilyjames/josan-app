// ============================================================
//  AUDIT MODUL bestaetigung · 11.11.2026 · M2 — LA LECTURE DU BOARD FAISAIT
//  LA QUEUE DERRIÈRE LES ÉCRITURES.
//
//  `rueckRepository` déclarait `nurLesen: ["list"]` — une méthode qu'il n'a
//  pas (c'est celle de `bestaetigungRepository`). Sa seule lecture,
//  `uebersicht` (le board « Wer hat nicht bestätigt » ET le badge du header
//  Dispo), passait donc par la file sérialisée de `state:conf2` : elle
//  attendait chaque écriture en cours — dont `abwesenheitAbgleichen`, lancé à
//  l'ouverture du Wochenplan, qui tient la file jusqu'à 8 s (fenêtre de
//  chargement, lib/sentinelle.js) — et prenait le verrou inter-onglets.
//  Une lecture pure ne perd rien hors file (même règle que `list`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSeriell } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { rueckRepository, RUECK_KEY, CONF2_KEY } from "../../modules/bestaetigung/repository.js";

/** Un écrivain qui TIENT la file du magasin jusqu'à `los()` — rendu une fois réellement entré. */
async function haltendeSchreiber() {
  let los = null;
  const lauf = sSeriell(CONF2_KEY, () => new Promise((r) => { los = r; }));
  for (let i = 0; i < 200 && !los; i++) await new Promise((r) => setTimeout(r, 5));
  if (!los) throw new Error("l'écrivain n'est jamais entré dans la file");
  return { lauf, los: () => los() };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("M2 · uebersicht est une lecture : hors file", () => {
  it("une écriture longue sur le magasin ne retient pas la lecture du board", async () => {
    MEM[RUECK_KEY] = [{ id: "wr-1", tag: "KW-A", name: "Ada Beispiel", st: "offen" },
      { id: "wr-2", tag: "KW-B", name: "Ben Muster", st: "offen" }];
    const schreiber = await haltendeSchreiber();
    let schreiberFertig = false;
    schreiber.lauf.then(() => { schreiberFertig = true; });
    const gelesen = await Promise.race([
      rueckRepository.uebersicht("KW-A"),
      new Promise((r) => setTimeout(() => r("WARTET"), 300)),
    ]);
    schreiber.los();                                          // la file se libère quoi qu'il arrive (banc rouge compris)
    expect(gelesen).not.toBe("WARTET");
    expect(schreiberFertig).toBe(false);                     // la lecture est revenue PENDANT l'écriture
    expect(gelesen.rueck.map((r) => r.id)).toEqual(["wr-1"]);
    await schreiber.lauf;
  });

  it("GARDE · une écriture, elle, reste dans la file (elle attend son tour)", async () => {
    const schreiber = await haltendeSchreiber();
    const zweite = rueckRepository.erinnern("KW-A", ["Ada Beispiel"]);
    const stand = await Promise.race([zweite.then(() => "FERTIG"),
      new Promise((r) => setTimeout(() => r("WARTET"), 150))]);
    expect(stand).toBe("WARTET");
    schreiber.los();
    await schreiber.lauf;
    expect(await zweite).toBe(1);
  });
});
