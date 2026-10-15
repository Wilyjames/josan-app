// ============================================================
//  R17 · A7 / A13 — LE BALAYAGE QUI ÉCHOUE ET DIT « RIEN À FAIRE »,
//  ET LE RETRAIT QUI N'A PAS DE PLACE À LA TABLE.
//
//  CE QUI L'A FAIT NAÎTRE. Trois lignes lues l'une après l'autre.
//
//  ① `repository.js` l.700, la façade :
//        async zurueckziehen(id) { return backends[notificationsBackend()].zurueckziehen(id); },
//     Ses QUATRE sœurs qui écrivent le sidecar KV routent explicitement
//     le mode équipe vers le backend KV — `backends[be === "tables" ? "kv" : be]`
//     (`meldungenVomTyp` l.713, `zurueckziehenAlle` l.717, `sende` l.747,
//     `sendeAlle` l.763). Celle-ci, non. Or l'objet `tables` (l.586-661) ne
//     déclare AUCUN `zurueckziehen` : list, markGelesen, markAlleGelesen,
//     bestaetigen, ablehnen, erinnern, les trois push, sende. Rien d'autre.
//     En mode équipe (`v2:read_from = tables`, le levier de System-Health),
//     `notificationsRepository.zurueckziehen(id)` appelle donc `undefined`.
//
//  ② `aufraeumen.js` l.108-110, le balayage groupé :
//        try { await notificationsRepository.zurueckziehen(m.id); entfernt.push(…) }
//        catch (e) { console.warn("[aufraeumen] zurückziehen", m.id, e); }
//     L'échec est avalé. `entfernt` reste vide, `geprueft` compte quand
//     même les cloches examinées, et le rapport ne porte AUCUN chiffre
//     d'échec — alors qu'il se vante, en commentaire l.92-93, de dire
//     « le chiffre honnête, celui qui empêche de croire que tout a été
//     passé en revue ».
//
//  ③ `NotificationCenter.jsx` l.170-173, ce que le lecteur lit alors :
//        r.entfernt.length ? "🧹 N erledigte Meldungen entfernt"
//                          : tt("Nichts zu entfernen — alle geprüften Meldungen
//                                haben noch einen offenen Vorgang.")
//     Zéro retiré, donc la phrase du bas. Elle AFFIRME que chaque cloche
//     examinée porte encore un dossier ouvert. C'est faux : le dossier
//     était clos, c'est le retrait qui est tombé. Un message qui ment sur
//     l'état de l'entreprise, en vert, sans le moindre signe.
//
//  CE QUI EST MESURÉ : le TEXTE de la façade (KETTE — la règle de routage
//  s'épingle où elle s'écrit), puis le balayage RÉEL sur le vrai
//  repository démo, avec un retrait qui échoue comme il échouerait en
//  mode équipe. Jamais supposé.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { aufraeumenAusfuehren } from "../aufraeumen.js";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const REPO = lies("src/modules/notifications/repository.js");
const CENTER = lies("src/modules/notifications/components/NotificationCenter.jsx");

// 17.09.2026 — la façade porte sa garde de domaine : l'objet s'appelle
// `_notificationsRepositoryRoh` et l'export l'enveloppe (`mitWache`,
// lib/torwache.js). Les lignes que ce banc lit n'ont pas bougé.
const FASSADE = REPO.slice(REPO.indexOf("const _notificationsRepositoryRoh"));
const TABLES = REPO.slice(REPO.indexOf("const tables = {"), REPO.indexOf("\n};", REPO.indexOf("const tables = {")));

const WHO = { art: "dispo", drole: "verwaltung" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});
afterEach(() => { vi.restoreAllMocks(); });

/** Le corps d'une porte de la façade : de son nom à l'accolade qui la ferme
 *  au niveau d'un membre d'objet (`\n  },`). Rend le texte entier si la
 *  fermeture ne se trouve pas — un relevé qui ne trouve rien ne doit pas
 *  rendre une chaîne vide, qui ferait passer n'importe quelle assertion
 *  `toContain` pour un échec muet. */
function corpsDe(texte, nom) {
  const debut = texte.indexOf(nom);
  if (debut < 0) return "";
  const fin = texte.indexOf("\n  },", debut);
  return fin < 0 ? texte.slice(debut) : texte.slice(debut, fin);
}

describe("R17 · KETTE — le retrait d'une cloche et le backend équipe", () => {
  // 10.10.2026 · Wortlaut 532 : la table fait foi. Le backend `tables` porte
  // son retrait (glocke_zurueckziehen), et les sœurs écrivent la table PUIS la
  // copie du magasin ; seule la relecture de la sentinelle reste au KV.
  it("SAIN — le backend `tables` déclare son retrait, et ses sœurs écrivent table puis copie", () => {
    expect(TABLES, "on lit le vrai bloc du backend tables").toContain("async markAlleGelesen");
    expect(TABLES, "le retrait passe par la fonction serveur").toContain('rpc("glocke_zurueckziehen"');
    expect(FASSADE.slice(FASSADE.indexOf("meldungenVomTyp(typen)"), FASSADE.indexOf("meldungenVomTyp(typen)") + 400))
      .toContain('be === "tables" ? "kv" : be');
    for (const [nom, tab, kopie] of [["zurueckziehenAlle(ids)", "tables.tabelleZurueckziehen(", "kv.zurueckziehenAlle("],
      ["async sende(n)", "tables.tabelleSenden(", "kv.sende("], ["sendeAlle(liste)", "tables.tabelleSenden(", "kv.sendeAlle("]]) {
      // 15.10.2026 · D1 — CETTE FENÊTRE ÉTAIT DE 1 200 CARACTÈRES, ET ELLE A
      // ROUGI SUR UN COMMENTAIRE. `sendeAlle` a reçu ce jour-là le récit de
      // la mesure qui l'a corrigée (banc `d1-26-le-monde-se-remet`) : le
      // corps n'a pas bougé, `tables.tabelleSenden(` est sorti de la fenêtre.
      // UN RELEVÉ PAR FENÊTRE DE N CARACTÈRES MESURE MA FENÊTRE. On lit donc
      // LE CORPS DE LA PORTE — de son nom à son accolade de fermeture au même
      // niveau — au lieu d'un nombre de caractères choisi un jour de 2026.
      const corps = corpsDe(FASSADE, nom);
      expect(corps, `${nom} écrit la table`).toContain(tab);
      expect(corps.indexOf(kopie), `${nom} écrit la copie APRÈS la table`).toBeGreaterThan(corps.indexOf(tab));
    }
  });

  it("RÉPARÉ — la façade `zurueckziehen` n'appelle plus undefined en mode équipe : table, puis copie",
    () => {
      const debut = FASSADE.indexOf("async zurueckziehen(id)");
      const corps = FASSADE.slice(debut, debut + 400);
      expect(corps).toContain("tables.tabelleZurueckziehen([id])");
      expect(corps.indexOf("kv.zurueckziehen(id)")).toBeGreaterThan(corps.indexOf("tables.tabelleZurueckziehen"));
    });
});

describe("R17 · A7 — quand le retrait échoue, le balayage dit-il la vérité ?", () => {
  it("SAIN — sans panne, le balayage retire ce qui est réglé et le nomme", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "tausch", grund: "Arzttermin",
      // 06.09.2026 · décision 37 — la case et le collègue sont exigés au dépôt ;
      // la Zusage est la précondition de l'accord, pas le sujet de ce banc.
      zielMitarbeiterId: "m2", schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Verwaltung" });
    const res = await aufraeumenAusfuehren(await notificationsRepository.list(WHO));
    expect(res.entfernt.map((x) => x.id)).toContain("antrag:" + a.id);
    expect(res.geprueft).toBeGreaterThan(0);
  });

  it("DÉFAUT — le retrait échoue, le rapport ne porte aucun chiffre d'échec", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "tausch", grund: "Arzttermin",
      // 06.09.2026 · décision 37 — la case et le collègue sont exigés au dépôt ;
      // la Zusage est la précondition de l'accord, pas le sujet de ce banc.
      zielMitarbeiterId: "m2", schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Verwaltung" });
    const meldungen = await notificationsRepository.list(WHO);
    expect(meldungen.some((n) => n.id === "antrag:" + a.id),
      "la cloche du fait réglé est bien encore là").toBe(true);

    // La panne exacte du mode équipe (façade l.700, backend tables sans méthode).
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(() => {
      throw new TypeError("backends[...].zurueckziehen is not a function");
    });

    const res = await aufraeumenAusfuehren(meldungen);
    expect(res.entfernt, "rien n'a pu être retiré").toHaveLength(0);
    expect(res.geprueft, "et pourtant le balayage dit avoir jugé").toBeGreaterThan(0);
    expect(res.gescheitert,
      "A7 : le rapport doit compter ce qui a ÉCHOUÉ, comme il compte ce qu'il a sauté")
      .toBe(res.geprueft);
  });

  it("DÉFAUT — l'écran conclut alors « tous ont encore un dossier ouvert », ce qui est faux",
    async () => {
      const a = await sonstigeAntraegeRepository.antragStellen({
        mitarbeiterId: "m1", name: "Anna", typ: "tausch", grund: "Arzttermin",
        // 06.09.2026 · décision 37 — la case et le collègue sont exigés au
        // dépôt, comme aux deux témoins ci-dessus. Ce banc-ci mesure ce que
        // le RAPPORT de balayage dit d'un retrait tombé ; il lui faut donc
        // une demande qui EXISTE, pas une demande refusée à la porte.
        zielMitarbeiterId: "m2", schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
      await sonstigeAntraegeRepository.tauschKollegeAntwort({
        id: a.id, mitarbeiterId: "m2", antwort: "ja" });
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: a.id, status: "genehmigt", bearbeitetVon: "Verwaltung" });
      const meldungen = await notificationsRepository.list(WHO);

      vi.spyOn(notificationsRepository, "zurueckziehen")
        .mockRejectedValue(new Error("tables: kein zurueckziehen"));
      const res = await aufraeumenAusfuehren(meldungen);

      // La branche de l'écran est lue dans la source, pas récitée.
      expect(CENTER, "l'écran choisit bien sur `r.entfernt.length`")
        .toMatch(/r\.entfernt\.length/);
      expect(CENTER).toMatch(/Nichts zu entfernen — alle geprüften Meldungen haben noch einen offenen Vorgang\./);
      // 02.09.2026 — RÉPARÉ. La phrase existe toujours (rien à retirer, rien
      // qui tombe : elle est vraie), mais elle n'est plus la SEULE issue du
      // zéro : l'écran regarde d'abord `r.gescheitert`. L'assertion mesure
      // donc la condition RÉELLE de son affichage, celle que porte
      // NotificationCenter, et non le seul `entfernt.length` d'avant.
      expect(CENTER, "…et l'échec passe AVANT elle")
        .toMatch(/const gescheitert = r\.gescheitert \|\| 0;/);

      const phraseGezeigt = res.entfernt.length === 0 && !res.gescheitert;
      // Le fait, lui, EST réglé : la demande a été tranchée « genehmigt ».
      expect(res.gescheitert, "le retrait tombé est compté, pas avalé").toBeGreaterThan(0);
      expect(phraseGezeigt,
        "la phrase affirme un dossier ouvert alors que le dossier est clos — le message ment")
        .toBe(false);
    });

  it("SAIN — le balayage compte honnêtement ce qu'il n'a pas su juger", async () => {
    const res = await aufraeumenAusfuehren([
      { id: "durchfuehrung:03.08-09.08.26:b0", titel: "Unbekannte Familie" },
      { id: "stellungnahme:s1:m1", titel: "Andere Familie" },
    ]);
    expect(res.uebersprungen).toBe(2);
    expect(res.geprueft).toBe(0);
    expect(res.entfernt).toHaveLength(0);
  });
});
