// ============================================================
//  R25 · BATTERIE DU 03.09.2026 — A5 (les bords), A6 (la repetition),
//  A7 (la panne). Les trois bords nommes par le dossier : « entrer en demo
//  pendant une saisie reelle ; l'extinction pendant une visite ; deux
//  Masters » ; la repetition : « le double allumage ; l'entree-sortie-entree
//  rapide » ; la panne : « la coupure en pleine demo ; le retour qui ne mele
//  JAMAIS les mondes ».
//
//  COMMENT LA PANNE SE JOUE ICI, dit d'avance pour qu'on ne s'y trompe pas.
//  Le tunnel reseau lui-meme (un `sSet` qui jette) vit dans storage.js et se
//  jouerait en remplacant le module de stockage pour tout le fichier — un
//  monde qui n'existe pas. La panne QUI COMPTE pour ce territoire est celle
//  qu'elle laisse derriere elle : DEUX DRAPEAUX QUI NE DISENT PLUS LA MEME
//  CHOSE. Elle se fabrique exactement, sans truquage : le drapeau durable
//  reste leve (c'est ce que voient les autres), le drapeau local retombe
//  (c'est ce que croit cette page — un onglet rouvert, un ecran qui a rate
//  l'echo, une photographie interrompue). Tout ce fichier joue cet etat-la.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, istGlobalDemo } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus, GLOBAL_DEMO_KEY,
} from "../global.js";

const ADMIN = "Administrator";
const MASTER_A = "le propriétaire";
const MASTER_B = "Zweiter Master";

async function echteWelt() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("state:msgs", [{ id: "echt-1", text: "echte Nachricht" }]);
  await sSet("state:ist", { "03.08|0|0": { von: "07:00", bis: "17:00" } });
  await sSet("state:eventlog", []);
}
const log = () => (MEM["state:eventlog"] || []).map((e) => e.aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A5 — LES BORDS
// ============================================================
describe("R25 · A5 — les trois bords du dossier", () => {
  it("A5 · BORD 1 · entrer en demo PENDANT une saisie reelle : la moitie deja saisie reste au reel, la suite part en demo", async () => {
    await echteWelt();
    // Le travailleur a commence : sa premiere ligne est partie dans le reel.
    await sSet("state:ist", { "03.08|0|0": { von: "07:00", bis: "17:00" },
      "03.08|0|1": { von: "08:00", bis: "16:00" } });
    // Le master branche la demo au milieu de la saisie.
    await globalDemoAktivieren(ADMIN, "master");
    // La suite de la MEME saisie, sur la MEME page, part maintenant en demo.
    await sSet("state:ist", { "03.08|0|0": { von: "07:00", bis: "17:00" },
      "03.08|0|1": { von: "08:00", bis: "16:00" },
      "03.08|0|2": { von: "09:00", bis: "15:00" } });

    expect(Object.keys(MEM["state:ist"]).length,
      "① ce qui etait deja saisi dans le reel y est reste, entier").toBe(2);
    expect(Object.keys(MEM["demo:state:ist"]).length,
      "② et la suite est allee dans la copie").toBe(3);
    await globalDemoDeaktivieren(ADMIN, "master");
    expect(Object.keys(await sGet("state:ist", {})),
      "③ a la sortie, le travailleur retrouve ses deux lignes — ni plus, ni moins")
      .toEqual(["03.08|0|0", "03.08|0|1"]);
  });

  it("A5 · BORD 2 · l'extinction PENDANT une visite : ce qui a ete fait dans la demo n'est pas injecte dans le reel, et le monde demo n'est pas detruit", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "demo-mitten", text: "im Besuch geschrieben" }]);
    // Le master eteint pendant que le visiteur a l'ecran ouvert.
    await globalDemoDeaktivieren(ADMIN, "master");
    expect(await sGet("state:msgs", null), "① le visiteur retrouve le monde reel, sans son message de demo")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);
    expect(MEM["demo:state:msgs"].length,
      "② et le monde parallele n'est pas detruit : il attend le prochain branchement").toBe(2);
    // Le geste SUIVANT de ce visiteur est un vrai geste, dans le vrai monde :
    // c'est la decision du master, et elle doit porter tout de suite.
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "echt-2" }]);
    expect(MEM["state:msgs"].length, "③ ce qui suit l'extinction est reel, immediatement").toBe(2);
  });

  it("A5 · BORD 3 · DEUX Masters : le drapeau DURABLE arbitre, et le second allumage ne detruit pas la visite du premier", async () => {
    await echteWelt();
    await globalDemoAktivieren(MASTER_A, "master");
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "besucher-1" }]);
    // Le master B, qui n'a pas vu que A avait deja branche, clique aussi.
    const r = await globalDemoAktivieren(MASTER_B, "master");
    expect(r.schonAktiv, "① B apprend que la demo tournait deja").toBe(true);
    expect((await sGet("state:msgs", [])).length,
      "② et le travail des visiteurs de A n'a pas ete efface").toBe(2);
    expect(MEM[GLOBAL_DEMO_KEY].von, "③ le drapeau garde le nom de CELUI qui a branche").toBe(MASTER_A);
    expect(log(), "④ et une seule ligne au Verlauf reel").toEqual(["demo_global_an"]);

    // B eteint. A, qui n'a pas vu, eteint aussi.
    await globalDemoDeaktivieren(MASTER_B, "master");
    const r2 = await globalDemoDeaktivieren(MASTER_A, "master");
    expect(r2.schonAus, "⑤ A apprend que c'etait deja eteint").toBe(true);
    expect(MEM[GLOBAL_DEMO_KEY].von, "⑥ et le drapeau garde le nom de CELUI qui a eteint").toBe(MASTER_B);
  });
});

// ============================================================
//  A6 — LA REPETITION
// ============================================================
describe("R25 · A6 — la repetition ne cree ni monde ni ligne de trop", () => {
  it("A6 · REPARE — eteindre DEUX fois n'ecrit qu'une seule ligne au Verlauf reel (l'allumage l'etait, l'extinction non)", async () => {
    // NAISSANCE DU FAIT (03.09, batterie R25). Q2 avait rendu l'ALLUMAGE
    // idempotent ; l'extinction ne l'etait pas. Le master reclique sur un ecran
    // qui n'a pas repondu : deux lignes `demo_global_aus` pour une extinction,
    // et le `von`/`ts` du drapeau passait au second clic. Le journal racontait
    // qu'on avait eteint une demo qui ne tournait plus.
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await globalDemoDeaktivieren(MASTER_A, "master");
    const nachErstem = MEM[GLOBAL_DEMO_KEY].ts;
    const r = await globalDemoDeaktivieren(MASTER_B, "master");
    expect(r.schonAus, "① le second clic le dit").toBe(true);
    expect(log(), "② et le Verlauf reel ne porte qu'un allumage et qu'une extinction")
      .toEqual(["demo_global_an", "demo_global_aus"]);
    expect(MEM[GLOBAL_DEMO_KEY].von, "③ le drapeau nomme toujours celui qui a VRAIMENT eteint").toBe(MASTER_A);
    expect(MEM[GLOBAL_DEMO_KEY].ts, "④ et garde l'heure de la vraie extinction").toBe(nachErstem);
  });

  it("A6 · REPARE — un second clic sur « eteindre » ramene quand meme la page au monde reel (le filet ne doit jamais sauter)", async () => {
    await echteWelt();
    // La page se croit en demo, le drapeau durable dit deja « eteint » : c'est
    // exactement l'etat que laisse un echo manque. La porte doit la ramener.
    setGlobalDemo(true);
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false });
    const r = await globalDemoDeaktivieren(ADMIN, "master");
    expect(r.schonAus, "① rien de durable a reecrire").toBe(true);
    expect(istGlobalDemo(), "② mais la page est bien revenue au monde reel").toBe(false);
    await sSet("state:msgs", [{ id: "echt-2" }]);
    expect(MEM["demo:state:msgs"], "③ et sa saisie suivante ne part plus dans la copie").toBeUndefined();
  });

  it("A6 · l'entree-sortie-entree RAPIDE : trois cycles, six lignes, un reel identique", async () => {
    await echteWelt();
    const reelVorher = JSON.stringify(MEM["state:msgs"]);
    for (let i = 0; i < 3; i++) {
      await globalDemoAktivieren(ADMIN, "master");
      await sSet("state:msgs", [{ id: "demo-" + i }]);
      await globalDemoDeaktivieren(ADMIN, "master");
    }
    expect(log(), "① trois allumages, trois extinctions, dans l'ordre").toEqual([
      "demo_global_an", "demo_global_aus", "demo_global_an", "demo_global_aus",
      "demo_global_an", "demo_global_aus"]);
    expect(JSON.stringify(MEM["state:msgs"]), "② et le reel n'a pas bouge d'un caractere").toBe(reelVorher);
  });
});

// ============================================================
//  A7 — LA PANNE
// ============================================================
describe("R25 · A7 — la coupure en pleine demo, et le retour qui ne mele jamais les mondes", () => {
  it("A7 · la page tombe pendant la visite : le drapeau DURABLE tient bon, le monde parallele l'attend", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "vor-dem-absturz" }]);
    // LA COUPURE : l'onglet meurt. Rien n'a ete debranche — le drapeau local
    // disparait avec la page, le drapeau durable, lui, reste.
    setGlobalDemo(false);
    expect((await globalDemoStatus()).aktiv, "① le drapeau durable dit toujours : demo").toBe(true);
    expect(MEM["demo:state:msgs"].length, "② et le monde parallele est intact").toBe(2);
    expect(MEM["state:msgs"], "③ le reel n'a rien recu de la visite interrompue")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);
  });

  it("A7 · LE RETOUR : la page rouverte lit le drapeau, se remet du bon cote, et retrouve la visite la ou elle etait", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "vor-dem-absturz" }]);
    setGlobalDemo(false);                          // la coupure

    // LE BOOT (la discipline du n°42 : le drapeau lu AVANT tout).
    const flag = await globalDemoStatus();
    setGlobalDemo(!!flag.aktiv);
    expect(istGlobalDemo(), "① la page rouverte se remet en demo").toBe(true);
    expect(await sGet("state:msgs", null), "② et retrouve la visite exactement ou elle etait")
      .toEqual([{ id: "echt-1" }, { id: "vor-dem-absturz" }]);
    // ③ et rien du reel n'a fuit dans la demo pendant l'absence, ni l'inverse.
    await globalDemoDeaktivieren(ADMIN, "master");
    expect(await sGet("state:msgs", null), "③ le monde reel est intact au caractere pres")
      .toEqual([{ id: "echt-1", text: "echte Nachricht" }]);
  });

  it("A7 · UN MASTER QUI RECLIQUE APRES LA COUPURE ne rase pas la visite des autres", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    await sSet("state:msgs", [{ id: "echt-1" }, { id: "andere-besucher" }]);
    setGlobalDemo(false);                          // sa page a saute
    // Il rouvre l'app, l'ecran met du temps, il reclique sur « einschalten ».
    const r = await globalDemoAktivieren(ADMIN, "master");
    expect(r.schonAktiv, "① la porte reconnait la demo en cours").toBe(true);
    expect(MEM["demo:state:msgs"].length,
      "② et le travail des autres visiteurs est toujours la").toBe(2);
    expect(log(), "③ une seule ligne au journal reel").toEqual(["demo_global_an"]);
  });

  it("A7 · le drapeau ne prend JAMAIS le prefixe : meme du fond de la demo, la sortie est lisible", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    expect(Object.keys(MEM).filter((k) => k.endsWith(GLOBAL_DEMO_KEY)),
      "une seule cle porte le drapeau, et elle est reelle").toEqual([GLOBAL_DEMO_KEY]);
  });
});
