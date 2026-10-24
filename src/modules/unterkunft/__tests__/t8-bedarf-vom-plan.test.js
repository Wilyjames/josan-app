// ============================================================
//  TRAIN 8 · lot bedarf-vom-plan — LE PLAN DEMANDE LE LOGEMENT, LE MANAGER LE CHERCHE.
//
//  ORDRES DE WILFRID, mot pour mot :
//  · 22.10.2026, 21 h 00 (déjà au dossier, planFreigabe.js en tête) :
//    « le unterkunft doit etre decider egalement ds le wochenplannung… et
//    quand c est fait le unterkunft manager voit qu il doit chercher le
//    logement »
//  · 24.10.2026 : « est ce que quand le einsatzleiter coche le unterkunft
//    dans le planning est ce que le unterkunft manager le voit dans la
//    console et cherche le logement etc..? » puis « il doit y avoir la
//    détection automatique des candidats à l'unterkunft et l'affectation
//    manuelle de l'unterkunft dans le wochenplan »
//
//  CE QUE LA MESURE A TROUVÉ (lecture seule, train-7-fonte f180ee04c).
//  La détection automatique existe (UnterkunftWaechter, Prüfung, console du
//  responsable, cloches « Unterkunft-Bedarf offen ») et l'affectation
//  manuelle aussi (la liste 🏠 du Kasten → `tagSetzen`). Ce qui MANQUAIT :
//  un PRODUCTEUR côté plan. Le panneau « Unterkunft suchen » du responsable
//  (SucheAufgabenTafel) ne s'alimente que de dossiers `wahl:"unterkunft"` au
//  pas `bedarf_bestaetigt`, et le seul appelant de `entscheidungFesthalten`
//  était l'onglet Entscheidung. L'Einsatzleiter qui voyait « Unterkunft
//  fehlt » dans son Kasten n'avait AUCUN geste pour dire « cherchez-lui un
//  lit » : le manager ne voyait rien venir du plan.
//
//  CE QUE CE BANC JUGE : ① le producteur existe et la cellule 🏠 l'appelle ;
//  ② son dossier a la forme A15 et allume la tâche du manager ; ③ pas de
//  doublon ; ④ pas de geste en lecture seule ni hors « fehlt » ; ⑤ les mots
//  neufs dans les cinq blocs ; ⑥ la tâche s'éteint sur « gebucht ».
//  Pas de jsdom ni de testing-library : lecture par regex d'App.jsx (le
//  motif de t7-unterkunft-sichtbar-am-plan) et la vraie porte du dépôt sur
//  le magasin mémoire (le motif de sim5-a15-le-plan-decide-le-manager-cherche).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { UNTERKUNFT_SCHRITTE, entscheidungFehler } from "../entscheidung.js";
import { PLAN_FREIGABE_SCHRITT, sucheOffen, planFreigaben } from "../planFreigabe.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { ttFor } from "../../../i18n.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const APP = lire("legacy/App.jsx");
const I18N_AUTO = lire("i18n.auto.js");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const NEUE_WORTE = ["Unterkunft suchen lassen", "Unterkunft-Suche beauftragt ✓", "Unterkunft wird bereits gesucht"];

/** La cellule 🏠 du Kasten, de son commentaire à la puce n°149 (les bornes de
 *  t7, sans le numéro d'entrée : ce banc ne revendique pas cette entrée). */
const ZELLE = (() => {
  const a = APP.indexOf("LA COLONNE UNTERKUNFT");
  const b = APP.indexOf("⚠ {uh2.unterkunft.baustelle}", a);
  return a > -1 && b > a ? APP.slice(a, b) : "";
})();

/** Le producteur, chargé À LA DEMANDE : tant qu'il n'existe pas, la clause le
 *  dit en un mot au lieu de faire tomber tout le fichier au chargement. */
const modul = async () => {
  try { return await import("../planBedarf.js"); } catch { return null; }
};

/** La forme A15, recopiée du banc qui la fixe (sim5-a15-la-tache-du-manager…). */
const A15_FORME = ["baustelle", "mitarbeiterId", "mitarbeiterName", "wahl", "von", "bis", "schritt", "entschiedenVon"];

/** Un Kasten : Tobias Kern sur VT2609-B03 du lundi 02.11 au vendredi 06.11. */
const kasten = ({ tage = [0, 1, 2, 3, 4], name = "Tobias Kern", maId = "m10", titel = "VT2609-B03" } = {}) => ({
  titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? titel : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: "07:00-16:00" })),
  addr: "Hauptstraße 1, 67346 Speyer",
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, maId } : {})) }],
});
const MONTAG = "2026-11-02";

const dossierAus = (m, { block = kasten(), tag = "2026-11-04", akteur = "Einsatzleitung" } = {}) =>
  m.bedarfDossierVomPlan({ maId: "m10", name: "Tobias Kern", baustelle: "VT2609-B03", tag, akteur,
    ...m.bedarfTageImKasten({ block, monday: MONTAG, name: "Tobias Kern", baustelle: "VT2609-B03" }) });

describe("T8 · le plan demande le logement, le manager le cherche (Wilfrid, 22.10 et 24.10)", () => {
  it("① le producteur existe et la cellule 🏠 du Kasten l'appelle", async () => {
    const m = await modul();
    expect(m, "src/modules/unterkunft/planBedarf.js manque : aucun producteur côté plan").not.toBe(null);
    for (const f of ["bedarfDossierVomPlan", "bedarfDejaOffen", "bedarfTageImKasten", "bedarfKnopfZeigen", "bedarfMelden"])
      expect(typeof m[f], f).toBe("function");
    expect(ZELLE, "cellule 🏠 introuvable").not.toBe("");
    expect(APP).toMatch(/import \{ bedarfKnopfZeigen, bedarfTageImKasten, bedarfDossierVomPlan, bedarfMelden \} from "\.\.\/modules\/unterkunft\/planBedarf\.js";/);
    expect(APP).toMatch(/import \{[^}]*\bunterkunftEntscheidungRepository\b[^}]*\} from "\.\.\/modules\/unterkunft\/repository\.js";/);
    expect(ZELLE, "la cellule n'appelle pas le producteur").toMatch(/bedarfMelden\(\{repo:unterkunftEntscheidungRepository,/);
    expect(ZELLE).toMatch(/dossier:bedarfDossierVomPlan\(\{maId,name:nmw,baustelle:title,tag:isoDay\(dd\),akteur,\.\.\.bedarfTageImKasten\(\{block:b,monday:week\.monday,name:nmw,baustelle:title\}\)\}\)/);
    // AUCUNE CLOCHE NEUVE : la porte `entscheidungFesthalten` émet déjà la
    // sienne, le panneau et l'avis au MA se déduisent du dossier (A15).
    const quelle = lire("modules/unterkunft/planBedarf.js");
    expect(quelle, "le producteur n'émet pas de cloche lui-même").not.toMatch(/\bmelde\s*\(|glocke/i);
    expect(ZELLE).not.toMatch(/\bmelde\s*\(/);
  });

  it("② le dossier a la forme A15, passe la porte et allume la tâche du manager", async () => {
    const m = await modul();
    expect(m, "planBedarf.js manque").not.toBe(null);
    const d = dossierAus(m);
    for (const k of A15_FORME) expect(d, "champ A15 « " + k + " »").toHaveProperty(k);
    expect(d.wahl).toBe("unterkunft");
    expect(d.schritt).toBe(PLAN_FREIGABE_SCHRITT);
    expect(d.schritt).toBe(UNTERKUNFT_SCHRITTE[0]);
    expect(d.mitarbeiterId).toBe("m10");
    expect(d.mitarbeiterName).toBe("Tobias Kern");
    expect(d.baustelle).toBe("VT2609-B03");
    expect([d.von, d.bis], "la suite de jours qui contient le jour cliqué").toEqual(["2026-11-02", "2026-11-06"]);
    expect(d.entschiedenVon).toBe("Einsatzleitung");
    expect(d.angebotName == null || d.angebotName === "", "le plan ne choisit aucune offre").toBe(true);
    expect(entscheidungFehler(d)).toBe(null);
    expect(sucheOffen(d)).toBe(true);
    // Sans acteur nommé, le plan signe comme l'affectation manuelle (tagSetzen).
    expect(dossierAus(m, { akteur: "" }).entschiedenVon).toBe("Einsatzplanung");
    // Un trou dans la semaine coupe la suite : le jeudi cliqué donne jeudi–vendredi.
    const luecke = dossierAus(m, { block: kasten({ tage: [0, 1, 3, 4] }), tag: "2026-11-05" });
    expect([luecke.von, luecke.bis]).toEqual(["2026-11-05", "2026-11-06"]);
    // Rien à demander sans homme ni jour.
    expect(m.bedarfDossierVomPlan({ name: "", baustelle: "VT2609-B03", tag: "2026-11-04" })).toBe(null);
    expect(m.bedarfDossierVomPlan({ name: "Tobias Kern", baustelle: "VT2609-B03", tag: "" })).toBe(null);

    const r = await m.bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: d, akteur: "Einsatzleitung" });
    expect(r.status).toBe("angelegt");
    expect(r.eintrag.schritt).toBe("bedarf_bestaetigt");
    expect(r.eintrag.gebucht).toBe(null);
    const alle = await unterkunftEntscheidungRepository.liste();
    const { aufgaben } = planFreigaben({ entscheidungen: alle });
    expect(aufgaben.length, "le panneau SUCHEN du manager reçoit la tâche").toBe(1);
    expect(aufgaben[0].wer).toBe("Tobias Kern");
    expect(aufgaben[0].ort).toContain("VT2609-B03");
    expect(aufgaben[0].naechte, "du 02 au 06 : quatre nuits").toBe(4);
  });

  it("③ pas de doublon : un dossier vivant pour le même homme et le même chantier suffit", async () => {
    const m = await modul();
    expect(m, "planBedarf.js manque").not.toBe(null);
    const lebend = { id: "e1", wahl: "unterkunft", schritt: "bedarf_bestaetigt", mitarbeiterId: "m10",
      mitarbeiterName: "Tobias Kern", baustelle: "VT2609-B03", von: "2026-11-02", bis: "2026-11-06" };
    expect(m.bedarfDejaOffen([lebend], { maId: "m10", name: "Tobias Kern" }, "VT2609-B03")).toBeTruthy();
    expect(m.bedarfDejaOffen([lebend], "m10", "vt2609-b03 "), "le chantier se compare comme partout (gleicherName)").toBeTruthy();
    expect(m.bedarfDejaOffen([{ ...lebend, mitarbeiterId: null }], { name: " tobias  kern" }, "VT2609-B03"),
      "sans identifiant, le nom suffit").toBeTruthy();
    expect(m.bedarfDejaOffen([{ ...lebend, zurueckgenommen: true }], "m10", "VT2609-B03"), "repris : mort").toBeFalsy();
    expect(m.bedarfDejaOffen([{ ...lebend, gebucht: true, schritt: "gebucht" }], "m10", "VT2609-B03"), "réservé : fini").toBeFalsy();
    expect(m.bedarfDejaOffen([lebend], "m10", "VT2609-B04"), "autre chantier").toBeFalsy();
    expect(m.bedarfDejaOffen([lebend], { maId: "m11", name: "Jan Ober" }, "VT2609-B03"), "autre homme").toBeFalsy();
    expect(m.bedarfDejaOffen(null, "m10", "VT2609-B03")).toBeFalsy();

    // Par la vraie porte : le second clic — même un autre jour de la semaine — n'écrit rien.
    const eins = await m.bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossierAus(m), akteur: "Einsatzleitung" });
    expect(eins.status).toBe("angelegt");
    const zwei = await m.bedarfMelden({ repo: unterkunftEntscheidungRepository,
      dossier: dossierAus(m, { block: kasten({ tage: [0, 1, 3, 4] }), tag: "2026-11-05" }), akteur: "Einsatzleitung" });
    expect(zwei.status, "déjà en recherche").toBe("laeuft");
    expect(zwei.eintrag.id).toBe(eins.eintrag.id);
    expect((await unterkunftEntscheidungRepository.liste()).length).toBe(1);
    expect((await m.bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: null })).status).toBe("leer");
  });

  it("④ le geste n'existe ni en lecture seule ni hors « Unterkunft fehlt »", async () => {
    const m = await modul();
    expect(m, "planBedarf.js manque").not.toBe(null);
    const tag = new Date("2026-11-04T12:00:00");
    const ja = { stufe: "fehlt", uh: null, nurLesen: false, name: "Tobias Kern", tag };
    expect(m.bedarfKnopfZeigen(ja)).toBe(true);
    expect(m.bedarfKnopfZeigen({ ...ja, nurLesen: true }), "lecture seule").toBe(false);
    for (const stufe of ["vorhanden", "andere_baustelle", "pruefung", "nicht_notwendig", null, ""])
      expect(m.bedarfKnopfZeigen({ ...ja, stufe }), "stufe " + stufe).toBe(false);
    expect(m.bedarfKnopfZeigen({ ...ja, uh: { unterkunft: { id: "u1" } } }), "un lit ce jour").toBe(false);
    expect(m.bedarfKnopfZeigen({ ...ja, name: "" }), "personne").toBe(false);
    expect(m.bedarfKnopfZeigen({ ...ja, tag: null }), "sans jour").toBe(false);
    // Et la cellule passe bien par cette garde, avec `nurLesen`, avant de peindre le bouton.
    expect(ZELLE).toMatch(/if\(!bedarfKnopfZeigen\(\{stufe:st3,uh:uh3,nurLesen,name:nmw,tag:dd\}\)\)return null;/);
    const knopf = ZELLE.slice(ZELLE.indexOf("bedarfKnopfZeigen("));
    expect(knopf).toMatch(/<button type="button" className="wchip" title=\{tt\("Unterkunft suchen lassen"\)\}/);
  });

  it("⑤ les mots neufs se disent dans les cinq langues, DANS chaque bloc", () => {
    const starts = LANGUES.map((l) => I18N_AUTO.indexOf(`\n  "${l}": {`));
    for (const s of starts) expect(s).toBeGreaterThan(-1);
    for (const wort of NEUE_WORTE) {
      expect(ZELLE, `tt(« ${wort} ») absent de la cellule`).toContain(`tt(${JSON.stringify(wort)})`);
      LANGUES.forEach((l, i) => {
        const ende = i + 1 < starts.length ? starts[i + 1] : I18N_AUTO.length;
        const bloc = I18N_AUTO.slice(starts[i], ende);
        expect(bloc, `« ${wort} » absent du bloc ${l}`).toContain(`    ${JSON.stringify(wort)}: `);
        expect(ttFor(l, wort), `« ${wort} » non traduit en ${l}`).not.toBe(wort);
      });
    }
  });

  it("⑥ la tâche du manager s'éteint sur « gebucht » — sur CE dossier", async () => {
    const m = await modul();
    expect(m, "planBedarf.js manque").not.toBe(null);
    const r = await m.bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossierAus(m), akteur: "Einsatzleitung" });
    expect(sucheOffen(r.eintrag)).toBe(true);
    await unterkunftEntscheidungRepository.schrittSetzen({ id: r.eintrag.id, schritt: "angebot_gefunden", akteur: "Unterkunft" });
    let alle = await unterkunftEntscheidungRepository.liste();
    expect(planFreigaben({ entscheidungen: alle }).aufgaben.length, "offre trouvée : on cherche encore").toBe(1);
    await unterkunftEntscheidungRepository.schrittSetzen({ id: r.eintrag.id, schritt: "gebucht", akteur: "Unterkunft" });
    alle = await unterkunftEntscheidungRepository.liste();
    expect(alle[0].gebucht).toBe(true);
    expect(sucheOffen(alle[0])).toBe(false);
    expect(planFreigaben({ entscheidungen: alle }).aufgaben.length, "réservé : la tâche part").toBe(0);
    expect(m.bedarfDejaOffen(alle, "m10", "VT2609-B03"), "et le dossier réservé n'est plus « en recherche »").toBeFalsy();
  });
});
