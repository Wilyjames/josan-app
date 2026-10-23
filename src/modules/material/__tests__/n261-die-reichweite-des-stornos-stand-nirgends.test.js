// ============================================================
//  18.08 · DÉFAUT n°261 — DEUX GESTES DE MÊME NOM, DEUX PORTÉES,
//  ET CELLE DU PLUS LARGE N'ÉTAIT ÉCRITE NULLE PART.
//
//  MESURÉ EN PRODUCTION (chunk `index-Cn_507Rb.js`), sur un article jetable
//  pour ne jamais toucher aux témoins du n°258 :
//
//    23:41  Ausgabe · FINALTEST Funkgerät · 2 · T12-B · Bertil Bornemann
//    23:42  Ausgabe · FINALTEST Funkgerät · 1 · T12-B · Chris Tekoh
//
//  La ligne de « RÜCKGABEN OFFEN » dit alors, en UNE ligne :
//      « 3 draußen · seit 18.08.2026 · 👤 zuletzt bei Chris Tekoh »
//  et son bouton « ✕ Ausgabe stornieren » ouvre :
//      titre : « Ausgabe stornieren? »      (singulier)
//      texte : « FINALTEST Funkgerät · 3 · T12-B »
//      détail: « → zurück ins Lager (sofort, ohne Prüfung) »
//
//  Le bouton du 🕓 Journal, qui porte le MÊME verbe (« ↩ Storno »), ouvre au
//  même instant, sur la même position : « FINALTEST Funkgerät · 2 · T12-B ».
//  Deux boîtes de forme identique, deux portées : 2 pièces contre 3.
//
//  UN SEUL « Stornieren » a suffi, et le Journal a répondu :
//      23:42 ➡ Ausgabe · 1 · Chris Tekoh        → STORNIERT
//      23:41 ➡ Ausgabe · 2 · Bertil Bornemann   → STORNIERT
//      23:44 ↩ Rückgabe · 2 + 1 · Lager         → STORNO-RÜCKBUCHUNG
//
//  Bertil Bornemann n'apparaissait NI dans la boîte, NI sur la ligne : son
//  matériel a été rendu par un geste qui ne l'a jamais nommé.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. Les remises visées
//  étaient parfaitement connues : le composant les calculait… APRÈS la
//  confirmation (`const ziele = …` juste avant la boucle). Ce qui décide
//  n'était donc jamais montré à qui décide.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · le dialogue de la maison existe pour « dire CE QU'ON PERD » quand
//      « certaines confirmations gardent des actes lourds et IRRÉVERSIBLES »
//      (`lib/frage.js`, en-tête) — et celui-ci l'est : « sofort, ohne
//      Prüfung », sans repassage par la porte de contrôle ;
//    · le n°147 a déjà payé cette famille : « une ligne agrège plusieurs
//      Ausgaben — le geste vise les BONNES ». Viser juste ne suffit pas si
//      la cible reste invisible ;
//    · le n°153 (`journalLoeschen`, l. ~317) et le n°258 (« Nicht
//      angekommen ») nomment DÉJÀ leur objet dans la boîte : la convention
//      de l'app est écrite, elle manquait ici.
//
//  ⚠ Ce banc ne recopie AUCUNE valeur de l'implémentation : les nombres
//  attendus sont ceux mesurés à l'écran (3 = 2 + 1, deux remises, deux noms).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { stornoReichweite, offeneRueckgaben, artikelStand } from "../logic.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-funk";
const POS = { artikelId: A, baustelle: "T12-B", menge: 3, inPruefung: 0 };

/** Les deux remises réellement jouées en production, mêmes heures. */
const BERTIL = { id: "b-bertil", artikelId: A, typ: "ausgabe", menge: 2, baustelle: "T12-B",
  empfaenger: "Bertil Bornemann", ts: "2026-08-18T21:41:00Z" };
const CHRIS = { id: "b-chris", artikelId: A, typ: "ausgabe", menge: 1, baustelle: "T12-B",
  empfaenger: "Chris Tekoh", ts: "2026-08-18T21:42:00Z" };

// ============================================================
//  UNIT — la règle du module : la portée se calcule AVANT, et elle nomme
// ============================================================
describe("n261 UNIT — la portée d'un storno de position", () => {
  it("① elle nomme CHAQUE remise, pas seulement la dernière", () => {
    const r = stornoReichweite([BERTIL, CHRIS], POS);
    expect(r.menge, "3 pièces dehors, comme l'écran le disait").toBe(3);
    expect(r.ausgaben.map((b) => b.id), "les deux remises, la plus récente d'abord")
      .toEqual(["b-chris", "b-bertil"]);
    expect(r.ausgaben.map((b) => b.empfaenger),
      "le porteur que l'écran taisait doit être annonçable")
      .toEqual(["Chris Tekoh", "Bertil Bornemann"]);
    expect(r.ausgaben.reduce((s, b) => s + b.menge, 0), "2 + 1 = ce qui est dehors").toBe(3);
  });

  it("② elle s'arrête dès que ce qui est dehors est couvert — sans remonter dans l'histoire", () => {
    // Une remise ancienne, déjà rentrée par une Rückgabe compensatoire, passe
    // encore le filtre `!storniert && !fehlgeschlagen` (n°147). Elle ne doit
    // pas être annoncée si ce qui est dehors est déjà couvert.
    const VIEILLE = { id: "b-alt", artikelId: A, typ: "ausgabe", menge: 4, baustelle: "T12-B",
      empfaenger: "Alex Nguefack", ts: "2026-08-14T07:04:00Z" };
    const r = stornoReichweite([VIEILLE, BERTIL, CHRIS], POS);
    expect(r.ausgaben.map((b) => b.id)).toEqual(["b-chris", "b-bertil"]);
    expect(r.kandidaten.map((b) => b.id), "la boucle, elle, garde son filet de sécurité")
      .toEqual(["b-chris", "b-bertil", "b-alt"]);
  });

  it("③ une remise stornée ou échouée n'est ni annoncée ni visée", () => {
    const r = stornoReichweite([
      { ...BERTIL, storniert: true }, { ...CHRIS, fehlgeschlagen: true },
    ], POS);
    expect(r.ausgaben).toEqual([]);
    expect(r.kandidaten).toEqual([]);
  });

  it("④ ce qui est déjà en Prüfung ne sera pas storné — donc pas annoncé", () => {
    // La porte de contrôle décide de ces pièces-là : le storno « ohne
    // Prüfung » ne doit pas les emporter au passage.
    const r = stornoReichweite([BERTIL, CHRIS], { ...POS, inPruefung: 2 });
    expect(r.menge, "3 dehors − 2 en Prüfung").toBe(1);
    expect(r.ausgaben.map((b) => b.id), "une seule remise suffit à couvrir 1 pièce")
      .toEqual(["b-chris"]);
  });

  it("⑤ le chantier voisin n'est jamais dans la portée", () => {
    const AILLEURS = { id: "b-ailleurs", artikelId: A, typ: "ausgabe", menge: 5,
      baustelle: "T12-C", empfaenger: "Alex Nguefack", ts: "2026-08-18T21:43:00Z" };
    const r = stornoReichweite([AILLEURS, BERTIL, CHRIS], POS);
    expect(r.ausgaben.map((b) => b.baustelle)).toEqual(["T12-B", "T12-B"]);
  });

  it("⑥ rien dehors : aucune remise annoncée — on ne fera pas taper un motif pour rien", () => {
    const r = stornoReichweite([BERTIL, CHRIS], { ...POS, menge: 0 });
    expect(r.menge).toBe(0);
    expect(r.ausgaben).toEqual([]);
  });
});

// ============================================================
//  KETTE — avec le VRAI magasin : ce qui est annoncé est ce qui arrive
// ============================================================
describe("n261 KETTE — repository → règle → repository", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = {
      inventar: [{ id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 0, kategorie: "sonstiges" }],
      bewegungen: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [],
    };
  });

  /** Les deux remises jouées à l'écran, par la VRAIE porte du magasin. */
  const zweiAusgaben = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: "T12-B",
      menge: 2, wer: "Kampagne", empfaenger: "Bertil Bornemann", empfaengerGeplant: false,
      abweichungGrund: "P-N261 Kampagnenkontrolle", zustand: "einsatzbereit" });
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: "T12-B",
      menge: 1, wer: "Kampagne", empfaenger: "Chris Tekoh", empfaengerGeplant: false,
      abweichungGrund: "P-N261 Kampagnenkontrolle", zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  it("⑦ AMONT — ce que le magasin a écrit, la règle l'annonce : deux remises, deux noms", async () => {
    const u = await zweiAusgaben();
    // La position telle que l'ÉCRAN la construit (la ligne agrégée), pas une
    // position inventée pour le banc.
    const zeile = offeneRueckgaben(u.inventar, u.bewegungen, [], new Date("2026-08-18T22:00:00Z"))
      .find((o) => o.artikelId === A && o.baustelle === "T12-B");
    expect(zeile.menge, "l'écran disait 3 draußen").toBe(3);

    const r = stornoReichweite(u.bewegungen, zeile);
    expect(r.ausgaben.length, "une ligne, DEUX remises").toBe(2);
    expect(r.ausgaben.map((b) => b.empfaenger).sort())
      .toEqual(["Bertil Bornemann", "Chris Tekoh"]);
    expect(r.ausgaben.map((b) => b.menge).sort()).toEqual([1, 2]);
  });

  it("⑧ AVAL — ce qui est annoncé est EXACTEMENT ce que le magasin storne", async () => {
    const u = await zweiAusgaben();
    const zeile = offeneRueckgaben(u.inventar, u.bewegungen, [], new Date("2026-08-18T22:00:00Z"))
      .find((o) => o.artikelId === A && o.baustelle === "T12-B");
    const annonce = stornoReichweite(u.bewegungen, zeile).ausgaben.map((b) => b.id);

    let rest = zeile.menge;
    for (const b of stornoReichweite(u.bewegungen, zeile).kandidaten) {
      if (rest <= 0) break;
      const r = await materialRepository.ausgabeStornieren(b.id, "Kampagne", "P-N261 Reichweite", { rolle: "material" });
      rest -= Number((r && r.rueck && r.rueck.menge) || 0);
    }

    const nach = await materialRepository.uebersicht();
    const storniert = nach.bewegungen.filter((b) => b.typ === "ausgabe" && b.storniert).map((b) => b.id);
    expect(storniert.sort(), "ni plus, ni moins que ce qui était annoncé")
      .toEqual([...annonce].sort());
    // Le porteur que l'écran taisait est bien parmi les touchés : c'est ce
    // fait-là que l'annonce doit désormais rendre visible AVANT le geste.
    expect(nach.bewegungen.find((b) => b.empfaenger === "Bertil Bornemann").storniert).toBe(true);

    const stand = artikelStand(nach.inventar.find((a) => a.id === A), nach.bewegungen);
    expect(stand.draussen, "MATERIAL : 5 − 3 + 3 = rien dehors").toBe(0);
    expect(stand.imLager, "et les 5 pièces sont rentrées").toBe(5);
  });

  it("⑨ CONTRE-ÉPREUVE — storner UNE remise ne touche pas l'autre, et l'annonce le sait", async () => {
    const u = await zweiAusgaben();
    const chris = u.bewegungen.find((b) => b.empfaenger === "Chris Tekoh");
    await materialRepository.ausgabeStornieren(chris.id, "Kampagne", "P-N261 une seule remise", { rolle: "material" });

    const nach = await materialRepository.uebersicht();
    expect(nach.bewegungen.find((b) => b.empfaenger === "Bertil Bornemann").storniert,
      "la remise voisine reste debout — c'est la portée du Journal").toBeFalsy();

    const zeile = offeneRueckgaben(nach.inventar, nach.bewegungen, [], new Date("2026-08-18T22:00:00Z"))
      .find((o) => o.artikelId === A && o.baustelle === "T12-B");
    expect(zeile.menge, "il reste les 2 pièces de Bertil Bornemann").toBe(2);
    const r = stornoReichweite(nach.bewegungen, zeile);
    expect(r.ausgaben.map((b) => b.empfaenger), "et l'annonce ne parle plus que d'elle")
      .toEqual(["Bertil Bornemann"]);
  });
});

// ============================================================
//  L'ÉCRAN — la boîte dit sa portée, et le bouton la porte dans son nom
// ============================================================
describe("n261 — ce que la boîte doit écrire avant le geste", () => {
  const SRC = path.resolve(process.cwd(), "src");
  const VUE = fs.readFileSync(path.join(SRC, "modules/material/components/MaterialVerfolgung.jsx"), "utf8");
  const I18N = fs.readFileSync(path.join(SRC, "i18n.js"), "utf8");

  const HANDLER = (() => {
    const d = VUE.indexOf("const ausgabeStornieren = async");
    const suite = VUE.indexOf("\n  const ", d + 10);
    return VUE.slice(d, suite > 0 ? suite : d + 4000);
  })();

  it("⑩ la portée est calculée AVANT la question, pas après", () => {
    const iPortee = HANDLER.indexOf("stornoReichweite(bewegungen, o)");
    const iFrage = HANDLER.indexOf("await frage(");
    expect(iPortee, "la règle est appelée").toBeGreaterThan(-1);
    expect(iFrage).toBeGreaterThan(iPortee);
  });

  it("⑪ la boîte NOMME chaque remise : heure, quantité, porteur", () => {
    expect(HANDLER).toMatch(/reich\.ausgaben\.map\(\(b\) =>[\s\S]*zeitLang\(b\.ts\)[\s\S]*b\.menge[\s\S]*b\.empfaenger/);
    expect(HANDLER, "et elle dit combien de remises tombent").toMatch(/reich\.ausgaben\.length/);
  });

  it("⑫ elle avertit que la portée est la POSITION, pas une remise", () => {
    expect(HANDLER).toMatch(/Betrifft die GANZE Position — nicht nur eine Übergabe/);
    expect(HANDLER, "l'irréversibilité reste écrite").toMatch(/zurück ins Lager \(sofort, ohne Prüfung\)/);
  });

  it("⑬ le bouton porte sa portée dans son nom — son homonyme du Journal n'en a qu'une", () => {
    expect(VUE).toMatch(/✕ \{tt\("Ganze Position stornieren"\)\}/);
    expect(VUE, "le Journal garde son geste par ligne").toMatch(/↩ \{tt\("Storno"\)\}/);
  });

  it("⑭ les trois phrases neuves parlent les six langues", () => {
    for (const s of ["Ganze Position stornieren?", "Ganze Position stornieren",
      "Betrifft die GANZE Position — nicht nur eine Übergabe"]) {
      expect(I18N, `allemand : ${s}`).toContain(s);
    }
    for (const t of ["Annuler toute la position", "Cancel the entire position",
      "Tüm pozisyonu iptal et", "Anuluj całą pozycję", "Anulează întreaga poziție"]) {
      expect(I18N, `traduction manquante : ${t}`).toContain(t);
    }
  });

  it("⑮ le motif n'est plus demandé quand il n'y a rien à storner", () => {
    const iVide = HANDLER.indexOf("Keine offene Ausgabe zu dieser Position.");
    const iFrage = HANDLER.indexOf("await frage(");
    expect(iVide, "le refus existe").toBeGreaterThan(-1);
    expect(iFrage, "et il vient AVANT la question").toBeGreaterThan(iVide);
  });
});
