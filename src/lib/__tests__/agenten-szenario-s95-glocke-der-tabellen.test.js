// ============================================================
//  S95 — « Der Knopf »Tabellen«: was er nimmt, was er niemals nimmt ».
//
//  05.09.2026. Le mesureur a joué la PORTE de `dashboardsZuruecksetzen` à
//  l'écran (motif vide, motif de blancs, mot « ZURÜCKSETZEN » manquant :
//  trois refus réels, 9/9 VERT) ; l'EXÉCUTION elle-même est un geste global
//  interdit sur la base d'exploitation, donc les cellules d'APRÈS le geste
//  sont restées non jouées à l'écran. Elles se jouent ici, en machine, sur
//  le magasin en mémoire (MEM + `setDemo(false)` : le chemin KV, celui de la
//  production).
//
//  CE QUE CE BANC GARDE — la ligne « Notifications » du tableau d'impact de
//  S95 : « messages partis, cloche de reset chez chefin · 1 cloche ».
//  Elle manquait : `dashboardsZuruecksetzen` écrivait son audit
//  (`DiagnoseView`, écran EXCLUSIF du master) et, depuis la ronde 7, sa ligne
//  de Verlauf — mais ne sonnait chez personne, alors que ses deux gestes
//  voisins sonnent déjà chez la chefin (le Werksreset et le simple
//  téléchargement d'une photo).
//
//  Les autres cellules du tableau (droit à congé, papiers, mois clos,
//  barèmes, Stammdaten) sont déjà tenues par le banc R26
//  (`agenten-axe-r26-a1a15-die-batterie-des-reviers`) : on ne les redouble
//  pas — sauf celle du Verlauf, qui est la SŒUR de la cloche et doit rester
//  à côté d'elle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../storage.js";
import { dashboardsZuruecksetzen, dashboardResetAudit } from "../backup.js";
import { _kvBackend, _resetDemo, KV_NOTIF_V2_KEY } from "../../modules/notifications/repository.js";
import { EVENTLOG_KEY } from "../verlauf.js";

const CHEFIN = { art: "dispo", drole: "chefin" };
const MATERIAL = { art: "dispo", drole: "material" };

/** L'entreprise la veille du geste : des saisies à effacer, et une cloche
 *  d'exploitation qui, elle, doit partir avec le reste. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("state:wa", { "KW38|0|0": { gemeldet: "Anna" } });
  await sSet("state:antraege", [{ id: "a1", maId: "m1", tage: 3 }]);
  await sSet(EVENTLOG_KEY, []);
  await _kvBackend.sende({ id: "alt-1", an: "dispo:chefin", typ: "schicht_zuweisung",
    titel: "Schicht Speyer", prioritaet: "wichtig", ziel: { view: "plan" } });
}

const resetGlocken = (liste) => liste.filter((n) => n && n.typ === "dashboards_zurueckgesetzt");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);            // le chemin KV : celui qui tourne en production
  setGlobalDemo(false);
  _resetDemo && _resetDemo();
  await remplir();
});
afterEach(() => { setGlobalDemo(false); });

describe("S95 · la cloche de la remise à zéro des tableaux", () => {
  it("① la chefin apprend le geste : UNE cloche, avec l'auteur et le motif", async () => {
    const avant = resetGlocken(await _kvBackend.list(CHEFIN));
    expect(avant, "rien ne sonne avant le geste").toHaveLength(0);

    const eintrag = await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Testlauf V10 S95" });

    const glocken = resetGlocken(await _kvBackend.list(CHEFIN));
    expect(glocken, "1 cloche « Zurücksetzen » chez la chefin").toHaveLength(1);
    const g = glocken[0];
    expect(g.titel, "le titre nomme le geste").toMatch(/zurückgesetzt/i);
    expect(g.text, "l'auteur est nommé — jamais un rôle seul").toContain("le propriétaire");
    expect(g.text, "et le motif exigé à la porte voyage avec la cloche").toContain("Testlauf V10 S95");
    expect(g.ziel && g.ziel.view, "elle mène au journal, pas à un écran mort").toBe("verlauf");
    expect(g.id, "son identité est dérivée de l'entrée d'audit").toBe("reset:" + eintrag.id);
  });

  it("② la cloche SURVIT au vidage — les messages d'exploitation, eux, partent", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Testlauf V10 S95" });

    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste.map((n) => n.id), "la cloche d'avant est partie avec les tableaux")
      .not.toContain("alt-1");
    expect(resetGlocken(liste), "celle du reset est écrite APRÈS le vidage").toHaveLength(1);
  });

  it("③ elle est adressée à la chefin — elle ne sonne pas chez le magasinier", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Testlauf V10 S95" });
    expect(resetGlocken(await _kvBackend.list(MATERIAL)), "pas de diffusion générale").toHaveLength(0);
    expect(resetGlocken(await _kvBackend.list(CHEFIN))).toHaveLength(1);
  });

  it("④ un geste REFUSÉ ne sonne nulle part et ne laisse aucune trace", async () => {
    for (const grund of [undefined, "", "   ", null]) {
      await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund })).rejects.toThrow(/Grund ist Pflicht/);
    }
    expect(resetGlocken(await _kvBackend.list(CHEFIN)), "aucune cloche pour un acte qui n'a pas eu lieu").toHaveLength(0);
    expect(await dashboardResetAudit(), "ni audit").toEqual([]);
    expect(await sGet("state:wa", null), "et la maison n'a pas bougé")
      .toEqual({ "KW38|0|0": { gemeldet: "Anna" } });
  });

  it("⑤ la cloche et la ligne du Verlauf disent la même chose que l'audit", async () => {
    const eintrag = await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Testlauf V10 S95" });

    const audit = await dashboardResetAudit();
    expect(audit, "l'audit garde sa trace").toHaveLength(1);
    expect(audit[0].grund).toBe("Testlauf V10 S95");

    const journal = await sGet(EVENTLOG_KEY, []);
    const ligne = journal.find((e) => e && e.aktion === "dashboards_zurueckgesetzt");
    expect(ligne, "la ligne de reset est SUR l'écran du journal, pas seulement dans l'audit").toBeTruthy();
    expect(ligne.grund, "le même motif").toBe("Testlauf V10 S95");

    const g = resetGlocken(await _kvBackend.list(CHEFIN))[0];
    expect(g.text).toContain(eintrag.grund);
  });
});
