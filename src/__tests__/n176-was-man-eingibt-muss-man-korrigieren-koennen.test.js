// ============================================================
//  16.08 · TEST 15 · DÉFAUT n°176 — UN LOGEMENT NE SE CORRIGEAIT JAMAIS.
//
//  Mesuré à l'écran, Unterkunft › 🏠 Unterkünfte, carte
//  `P-TEST49-Unterkunft`. Tous les champs saisissables de la carte, relevés
//  dans le DOM :
//
//      inputs  : [date 2027-02-01] [date 2027-03-31] [select Aktiv]
//      boutons : + einquartieren · 💶 Zahlung erfassen · 🌍 km berechnen
//                · 🗑 Löschen
//
//  Deux dates d'occupation, un statut. **Adresse, Baustelle, km, Plätze,
//  €/Monat, contrat, contact, propriétaire, remarques : aucun champ.**
//  Saisis une fois à la création, faux pour toujours.
//
//  CAUSE, famille (iii) — le déclencheur manquant. La porte existait, et
//  complète : `unterkunftRepository.aendern(id, patch, akteur)` accepte
//  n'importe quel champ, revalide le résultat, préserve `belegungen` et
//  `zahlungen`, et journalise « geaendert » avec la liste des champs. Deux
//  boutons seulement l'ouvraient — `entfernungKm` (le bouton km) et
//  `status` (le select). Onze champs n'avaient aucun appelant.
//
//  LE DÉPÔT LE SAVAIT. Vingt lignes au-dessus, le commentaire du n°100 :
//  « la pastille lisait `u.kostenMonat` — un champ que plus aucun écran ne
//  peut renseigner après la création ». On avait soigné le symptôme (lire
//  le loyer dans le contrat) et laissé la cause en place.
//
//  CE QUE ÇA COÛTAIT : une faute de frappe dans une adresse rendait le
//  logement faux à vie — et avec lui la distance (n°175), le besoin en
//  lits, le coût par tête. La seule issue était « 🗑 Löschen » puis
//  recréer : les Zuordnungen partent avec. Corriger une virgule coûtait
//  l'historique.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../lib/storage.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { verlaufListe } from "../lib/verlauf.js";
import { belegungAm, kapazitaetsBilanz } from "../modules/unterkunft/logic.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const SRC = readFileSync(new URL("../../src/modules/unterkunft/components/UnterkunftHaeuser.jsx",
  import.meta.url), "utf8");
const OHNE_KOMMENTAR = SRC.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

// les douze champs que la CRÉATION propose — donc ceux qu'on doit pouvoir corriger
const FELDER = ["name", "typ", "adresse", "baustelle", "entfernungKm", "plaetze",
  "kostenMonat", "vertragsBeginn", "vertragsEnde", "kontakt", "eigentuemer", "notiz"];

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : l'écran offre-t-il le geste, et une seule fois ?
// ------------------------------------------------------------
describe("n°176 · UNIT — le geste de correction existe", () => {
  it("① ⭐ la carte d'un logement porte un bouton « Ändern »", () => {
    expect(OHNE_KOMMENTAR.includes('{tt("Ändern")}'),
      "sans ce bouton, onze champs restent sans appelant").toBe(true);
    expect(OHNE_KOMMENTAR.includes("aenderungSpeichern"), "et il doit enregistrer").toBe(true);
  });

  it("② ⭐ création et correction partagent LE MÊME jeu de champs", () => {
    // C'est la garantie qui empêche la récidive : un champ ajouté demain à la
    // création apparaît automatiquement dans la correction. Deux grilles
    // recopiées auraient re-divergé au premier ajout — c'est ainsi que le
    // repli du n°175 a survécu à sa propre réparation.
    const grilles = OHNE_KOMMENTAR.match(/<UkFelder\b/g) || [];
    expect(grilles.length, "une pour créer, une pour corriger").toBe(2);
    const i = OHNE_KOMMENTAR.indexOf("function UkFelder");
    expect(i, "le jeu de champs partagé doit exister").toBeGreaterThan(0);
    const corps = OHNE_KOMMENTAR.slice(i, OHNE_KOMMENTAR.indexOf("const felderVon"));
    // Lecture datée 15.11.2026 (M6.DIAG) : UK-06 (0806d98f5f, ordre du propriétaire du 24.10)
    // retire le menu « Typ » de la saisie, À DESSEIN. La création ne le propose plus, la
    // correction non plus — le jeu partagé reste LE MÊME, c'est ce que ce banc garde.
    // `typ` reste dans le magasin et dans felderVon (③) : rien d'écrit n'est effacé.
    const SAISIE = FELDER.filter((f) => f !== "typ");
    for (const f of SAISIE)
      expect(corps.includes(`werte.${f}`), `champ absent du jeu partagé : ${f}`).toBe(true);
    expect(corps.includes("werte.typ"), "UK-06 : le Typ ne se saisit plus, ni à la création ni à la correction").toBe(false);
  });

  it("③ les douze champs sont pré-remplis depuis le logement", () => {
    const u = { id: "x", name: "Haus", typ: "Wohnung", adresse: "A 1", baustelle: "B",
      entfernungKm: 12, plaetze: 4, kostenMonat: 900, vertragsBeginn: "2026-01-01",
      vertragsEnde: "2026-12-31", kontakt: "k", eigentuemer: "e", notiz: "n",
      belegungen: [{ id: "b" }], zahlungen: [{ id: "z" }] };
    const i = SRC.indexOf("const felderVon");
    expect(i).toBeGreaterThan(0);
    const felderVon = new Function(`return ${SRC.slice(SRC.indexOf("=", i) + 1, SRC.indexOf("});", i) + 2)}`)();
    const f = felderVon(u);
    expect(Object.keys(f).sort()).toEqual([...FELDER].sort());
    expect(f.adresse).toBe("A 1");
    expect(f.entfernungKm).toBe(12);
    expect(f.belegungen, "on ne met JAMAIS les occupations dans un formulaire").toBeUndefined();
  });

  it("④ le formulaire de correction ne s'ouvre que sur UNE carte", () => {
    expect(OHNE_KOMMENTAR.includes("aendern && aendern.id === u.id"),
      "sinon les douze champs s'ouvrent sur toutes les cartes à la fois").toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le VRAI repository, sur un magasin mémoire.
//  Sens 1 (écran → magasin) : la correction s'écrit, et rien d'autre ne bouge.
//  Sens 2 (magasin → écran) : ce qui relit le logement voit la correction —
//    la puce, la capacité, et le Verlauf qui doit nommer les champs touchés.
// ------------------------------------------------------------
describe("n°176 · KETTE — corriger n'efface rien", () => {
  const anlegen = () => unterkunftRepository.anlegen({
    name: "P-Haus", adresse: "Bahnhofstr. 12, 67346 Speyer", baustelle: "T12-C",
    plaetze: 4, kostenMonat: 900, entfernungKm: 482.8, kontakt: "0000",
  }, "Verwaltung");

  it("⑤ ⭐ l'adresse fautive se corrige — et les occupations restent", async () => {
    const u = await anlegen();
    await unterkunftRepository.belegen(u.id,
      { name: "Anton", von: "2026-08-01", bis: "" }, "Verwaltung");
    const vorher = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(vorher.belegungen).toHaveLength(1);

    await unterkunftRepository.aendern(u.id,
      { adresse: "Hauptstr. 1, 67346 Speyer", entfernungKm: 0 }, "Verwaltung");

    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.adresse).toBe("Hauptstr. 1, 67346 Speyer");
    expect(nach.entfernungKm, "le km inventé du n°175 s'efface enfin").toBe(0);
    expect(nach.belegungen, "corriger une virgule ne coûte plus l'historique").toHaveLength(1);
    expect(nach.id, "l'identité ne change pas").toBe(u.id);
    // et ce qui relit le logement voit la correction
    expect(belegungAm(nach, "2026-08-05").map((b) => b.name)).toEqual(["Anton"]);
    expect(kapazitaetsBilanz(nach, [], "2026-08-05").frei).toBe(3);
  });

  it("⑥ le Verlauf nomme les champs corrigés — pas les douze", async () => {
    const u = await anlegen();
    await unterkunftRepository.aendern(u.id, { adresse: "Neu 2" }, "Verwaltung");
    const eintraege = (await verlaufListe("unterkunft"))
      .filter((e) => e.aktion === "geaendert" && e.ref === u.id);
    expect(eintraege.length, "une correction laisse une trace").toBeGreaterThan(0);
    expect(eintraege[0].details.felder).toEqual(["adresse"]);
  });

  it("⑦ une correction invalide est REFUSÉE, et n'écrit rien", async () => {
    const u = await anlegen();
    await expect(unterkunftRepository.aendern(u.id, { name: "" }, "Verwaltung"))
      .rejects.toThrow();
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.name, "le refus ne doit pas laisser un logement sans nom").toBe("P-Haus");
    await expect(unterkunftRepository.aendern(u.id, { plaetze: -3 }, "Verwaltung"))
      .rejects.toThrow();
    expect((await unterkunftRepository.liste()).find((x) => x.id === u.id).plaetze).toBe(4);
  });

  it("⑧ ⭐ le patch ne contient QUE ce qui change — la règle de l'écran, rejouée", async () => {
    // C'est `aenderungSpeichern` : comparer champ à champ, nombres comme
    // nombres. Sans cela, le Verlauf dirait « douze champs modifiés » à chaque
    // fois, et une trace qui dit tout ne dit plus rien.
    const alt = { adresse: "A 1", plaetze: 4, kostenMonat: 900, notiz: "" };
    const saisie = { adresse: "A 1", plaetze: "4", kostenMonat: "1200", notiz: "  " };
    const ZAHL = ["plaetze", "kostenMonat", "entfernungKm"];
    const patch = {};
    for (const k of Object.keys(alt)) {
      const neu = ZAHL.includes(k) ? (+saisie[k] || 0) : String(saisie[k] ?? "").trim();
      const vor = ZAHL.includes(k) ? (+alt[k] || 0) : String(alt[k] ?? "").trim();
      if (neu !== vor) patch[k] = neu;
    }
    expect(Object.keys(patch), "« 4 » saisi n'est pas un changement de 4").toEqual(["kostenMonat"]);
    expect(patch.kostenMonat, "et il part comme un NOMBRE").toBe(1200);
  });

  it("⑨ le champ que le n°100 avait déclaré inatteignable est atteint", async () => {
    // « un champ que plus aucun écran ne peut renseigner après la création »
    const u = await anlegen();
    await unterkunftRepository.aendern(u.id, { kostenMonat: 1500 }, "Verwaltung");
    expect((await unterkunftRepository.liste()).find((x) => x.id === u.id).kostenMonat).toBe(1500);
  });
});
