// ============================================================
//  R25 · BATTERIE DU 03.09.2026 — A1 (les droits du lieu), A4 (les
//  declencheurs), A12 (le temps) et A13 (la trace).
//
//  Le fil commun des quatre : le monde parallele est un mur, et un mur a
//  DEUX cotes qu'il ne faut pas confondre. Ce qui doit rester REEL quoi
//  qu'il arrive — le drapeau lui-meme, les droits, la trace du branchement.
//  Ce qui doit basculer sans exception — les gestes, les cloches, les
//  relances, la trace de ce qu'on fait DANS la demo.
//
//  Tout se joue par les portes reelles : `globalDemoAktivieren`,
//  `globalDemoDeaktivieren`, `globalDemoStatus`, `logEreignis` (le
//  declencheur de la trace), `lohnRepository.konfigSetzen` (un geste de
//  voisin), `demoData()` (les donnees servies au visiteur).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, istGlobalDemo } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus, GLOBAL_DEMO_KEY,
} from "../global.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { lohnRepository } from "../../lohn/repository.js";
import { demoData } from "../../../lib/demoData.js";
import { ansichtenVon, istAdmin, DISPO_ALLOW } from "../../../lib/roles.js";
import { today0, weekTagFor } from "../../../lib/dates.js";

const ADMIN = "Administrator";

async function echteWelt() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("state:msgs", [{ id: "echt-1" }]);
  await sSet("state:eventlog", []);
  await sSet("state:erinner", { "echt-1": { faellig: "2026-09-10" } });
  await sSet("state:notifv2", [{ id: "n-echt", an: "dispo:master" }]);
}
const log = () => MEM["state:eventlog"] || [];
const demoLog = () => MEM["demo:state:eventlog"] || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A1 — LES DROITS DU LIEU
// ============================================================
describe("R25 · A1 — le SEUL Master branche (42), et la demo ne change les droits de personne", () => {
  it("A1 · un refus ne photographie rien, ne trace rien, ne bascule rien — le monde reste exactement ou il etait", async () => {
    await echteWelt();
    for (const rolle of ["chefin", "teamleiter", "einsatzleiter", "lohn", "lnb", "mitarbeiter", "", null]) {
      await expect(globalDemoAktivieren("Wer auch immer", rolle), "refus pour " + rolle)
        .rejects.toThrow("Nur der Administrator (Master) darf das.");
    }
    expect(istGlobalDemo(), "① aucun refus n'a bascule la page").toBe(false);
    expect((await globalDemoStatus()).aktiv, "② ni le drapeau durable").toBe(false);
    expect(Object.keys(MEM).some((k) => k.startsWith("demo:")),
      "③ AUCUNE cle demo: n'a ete creee par les sept refus").toBe(false);
    expect(log().length, "④ et le journal reel ne porte pas un refus de plus").toBe(0);
  });

  it("A1 · le SEUL master ETEINT aussi : un non-master ne peut pas rendre le monde reel a la place des autres", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    for (const rolle of ["chefin", "teamleiter", "lohn"]) {
      await expect(globalDemoDeaktivieren("Wer auch immer", rolle))
        .rejects.toThrow("Nur der Administrator (Master) darf das.");
    }
    expect((await globalDemoStatus()).aktiv, "la demo tourne toujours").toBe(true);
    expect(istGlobalDemo(), "et la page est toujours du bon cote du mur").toBe(true);
  });

  it("A1 · dans le monde parallele, chaque profil garde SES droits reels (92 : la demo respecte tout, elle n'ouvre rien)", async () => {
    await echteWelt();
    const vorher = Object.fromEntries(Object.keys(DISPO_ALLOW)
      .map((d) => [d, JSON.stringify(ansichtenVon(d))]));
    await globalDemoAktivieren(ADMIN, "master");
    const nachher = Object.fromEntries(Object.keys(DISPO_ALLOW)
      .map((d) => [d, JSON.stringify(ansichtenVon(d))]));
    expect(nachher, "① les treize profils voient exactement les memes ecrans en demo").toEqual(vorher);
    expect(istAdmin("lohn"), "② et personne ne devient administrateur en demo").toBe(false);
    // Le compte et ses preferences restent REELS : sans cela, un visiteur ne
    // pourrait plus se reconnaitre a la sortie (storage.js:48).
    await sSet("app:ui", { theme: "dunkel" });
    expect(MEM["app:ui"], "③ les preferences d'interface restent hors du monde parallele")
      .toEqual({ theme: "dunkel" });
    expect(MEM["demo:app:ui"], "④ et n'ont pas de jumelle en demo").toBeUndefined();
  });
});

// ============================================================
//  A4 — LES DECLENCHEURS
// ============================================================
describe("R25 · A4 — le drapeau lu avant tout, et aucun declencheur reel ne tire en demo", () => {
  it("A4 · le drapeau se lit TOUJOURS dans le reel, meme depuis une page qui se croit deja en demo (la discipline du boot)", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    expect(istGlobalDemo(), "① la page est en demo").toBe(true);
    // La lecture du drapeau depuis CETTE page : si elle prenait le prefixe, la
    // page ne pourrait plus jamais apprendre que le master a eteint.
    expect(MEM["demo:" + GLOBAL_DEMO_KEY], "② le drapeau n'a pas de jumelle demo:").toBeUndefined();
    expect((await globalDemoStatus()).aktiv, "③ et il se lit depuis la demo").toBe(true);
    // Le master eteint depuis un AUTRE navigateur : la valeur durable change,
    // et notre page, qui se croit encore en demo, la lit quand meme.
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: "Ein anderer Master" });
    expect((await globalDemoStatus()).aktiv,
      "④ la page en demo apprend l'extinction decidee ailleurs — le boot a toujours une sortie").toBe(false);
  });

  it("A4 · les cloches et les relances sont MUETTES vers le reel : trois declencheurs tirent dans la copie", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    // L'etat du reel APRES le branchement : la ligne « demo_global_an » est la
    // seule que ce territoire ecrit VOLONTAIREMENT dans le reel (A13). Ce qui
    // est mesure ici, c'est ce que la VISITE ajoute apres elle : rien.
    const reelVorher = {
      erinner: JSON.stringify(MEM["state:erinner"]),
      notif: JSON.stringify(MEM["state:notifv2"]),
      log: JSON.stringify(MEM["state:eventlog"]),
    };
    // ① la cloche
    await sSet("state:notifv2", [{ id: "n-echt", an: "dispo:master" }, { id: "n-demo", an: "dispo:lohn" }]);
    // ② la relance / l'echeancier
    await sSet("state:erinner", { "echt-1": { faellig: "2026-09-10" }, "demo-1": { faellig: "2026-09-04" } });
    // ③ le journal (le declencheur de la trace, garde n158)
    await logEreignis({ domaene: "lohn", aktion: "in_der_demo_gemacht", akteur: "Besucher" });

    expect(MEM["demo:state:notifv2"].length, "① la cloche demo a bien sonne, dans la demo").toBe(2);
    expect(Object.keys(MEM["demo:state:erinner"]).length, "② la relance demo est posee, dans la demo").toBe(2);
    expect(demoLog().some((e) => e.aktion === "in_der_demo_gemacht"),
      "③ la trace du geste demo est dans le journal demo").toBe(true);

    expect(JSON.stringify(MEM["state:erinner"]), "④ le reel n'a pas une relance de plus").toBe(reelVorher.erinner);
    expect(JSON.stringify(MEM["state:notifv2"]), "⑤ ni une cloche de plus").toBe(reelVorher.notif);
    expect(JSON.stringify(MEM["state:eventlog"]), "⑥ ni une ligne de journal de plus").toBe(reelVorher.log);
  });
});

// ============================================================
//  A12 — LE TEMPS
// ============================================================
describe("R25 · A12 — le temps du monde parallele", () => {
  it("A12 · les donnees de la demo se recalent sur AUJOURD'HUI : la semaine du milieu est la semaine courante", () => {
    const d = demoData();
    const montag = (() => { const t = today0(); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t; })();
    const vorige = new Date(montag); vorige.setDate(montag.getDate() - 7);
    const naechste = new Date(montag); naechste.setDate(montag.getDate() + 7);
    expect(d.weeks.map((w) => w.tag), "trois semaines : la passee, la courante, la prochaine")
      .toEqual([weekTagFor(vorige), weekTagFor(montag), weekTagFor(naechste)]);
    // Une demo figee dans le passe montrerait un plan vide a l'ouverture :
    // c'est ce que le n°92 interdit (« aucun ecran vide faute de seed »).
    expect(Date.parse(d.weeks[1].monday) <= today0().getTime()
      && today0().getTime() < Date.parse(d.weeks[2].monday),
      "et aujourd'hui tombe DANS la semaine du milieu").toBe(true);
  });

  it("A12 · la visite qui DURE : rebrancher n'efface pas l'heure du branchement (Q2, 03.09)", async () => {
    await echteWelt();
    const r1 = await globalDemoAktivieren(ADMIN, "master");
    const seit = (await globalDemoStatus()).ts;
    expect(typeof seit, "① le branchement porte son heure").toBe("string");
    expect(r1.schonAktiv, "② premier clic : la photographie a bien eu lieu").toBeUndefined();

    // Le master reclique dix minutes plus tard, l'ecran n'ayant pas repondu.
    const r2 = await globalDemoAktivieren(ADMIN, "master");
    expect(r2.schonAktiv, "③ le second clic ne refait rien").toBe(true);
    expect(r2.seit, "④ et il rend l'heure du VRAI debut de la visite").toBe(seit);
    expect((await globalDemoStatus()).ts, "⑤ que le drapeau n'a pas perdue").toBe(seit);
  });

  it("A12 · l'extinction pose sa propre heure, et le drapeau garde QUI a eteint", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    const an = (await globalDemoStatus()).ts;
    await globalDemoDeaktivieren("le propriétaire", "master");
    const aus = MEM[GLOBAL_DEMO_KEY];
    expect(aus.aktiv, "① eteint").toBe(false);
    expect(aus.von, "② par qui").toBe("le propriétaire");
    expect(Date.parse(aus.ts) >= Date.parse(an), "③ apres le branchement").toBe(true);
  });
});

// ============================================================
//  A13 — LA TRACE
// ============================================================
describe("R25 · A13 — le branchement se trace dans le REEL, les gestes demo jamais", () => {
  it("A13 · une visite entiere ne laisse au Verlauf reel QUE deux lignes : allume, eteint", async () => {
    await echteWelt();
    await globalDemoAktivieren(ADMIN, "master");
    // Toute la visite : trois gestes de trois natures, tous traces par leur porte.
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }, "Besucher");
    await logEreignis({ domaene: "plan", aktion: "woche_gespeichert", akteur: "Besucher" });
    await logEreignis({ domaene: "material", aktion: "bewegung", akteur: "Besucher" });
    await globalDemoDeaktivieren(ADMIN, "master");

    const reel = log().map((e) => e.aktion);
    expect(reel, "① le Verlauf REEL ne porte que le branchement et le debranchement")
      .toEqual(["demo_global_an", "demo_global_aus"]);
    // ② mais la demo, elle, a bien tenu SON journal (n°92 : tout fonctionne).
    expect(demoLog().map((e) => e.aktion),
      "② et le journal du monde parallele porte les trois gestes")
      .toEqual(["lohn_konfig_geaendert", "woche_gespeichert", "bewegung"]);
  });

  it("A13 · la ligne du branchement dit QUI, QUAND et COMBIEN — un temoin qu'on peut croire (42)", async () => {
    await echteWelt();
    await globalDemoAktivieren("le propriétaire", "master");
    const ev = log()[0];
    expect(ev.aktion).toBe("demo_global_an");
    expect(ev.akteur, "① qui").toBe("le propriétaire");
    expect(Number.isFinite(Date.parse(ev.ts)), "② quand").toBe(true);
    expect(ev.details.kopiert > 0, "③ combien de magasins la photographie a emportes").toBe(true);
    expect(typeof ev.details.dateien, "④ et combien de pieces jointes").toBe("number");
    expect(ev.domaene, "⑤ range dans le domaine systeme").toBe("system");
  });

  it("A13 · la trace du branchement part du cote REEL meme quand la page se croyait deja en demo", async () => {
    await echteWelt();
    setGlobalDemo(true);            // la page est en demo, le drapeau durable non
    await globalDemoAktivieren(ADMIN, "master");
    expect(log().map((e) => e.aktion), "① le journal REEL porte le branchement")
      .toEqual(["demo_global_an"]);
    expect(demoLog().length, "② et le journal de la demo n'a rien vole").toBe(0);
  });
});
