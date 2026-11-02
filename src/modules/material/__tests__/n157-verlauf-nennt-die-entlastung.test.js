// ============================================================
//  15.08 · DÉFAUT n°157 — UN REGISTRE À SENS UNIQUE.
//
//  TEST 4, joué en production dans la peau d'un Mitarbeiter. Onglet Material :
//
//      📦 MEIN MATERIAL — 0 offene Positionen · 0 Teile bei dir
//      ✓ Alles zurückgegeben — Du hast aktuell kein Lager-Material bei dir.
//      🕓 MEIN VERLAUF (9) — 9 × « mitgenommen », 30 pièces, AUCUNE décharge.
//
//  Les deux moitiés de l'écran étaient vraies séparément et se contredisaient
//  l'une l'autre. Le stock disait « tu n'as rien » ; l'historique ne montrait
//  que des prises. Rien, nulle part, ne disait ce qui s'était passé entre les
//  deux — et deux de ces sorties avaient été STORNIERT par la Disposition.
//
//  Mesuré dans le vrai KV (state:material, version 53) : 14 Rückgaben, dont 3
//  qui déchargent quelqu'un sans jamais apparaître chez lui — 2 storni et
//  1 fehlschlag, touchant un salarié réel. Les 4 « annahme_abgelehnt »
//  passaient, elles, parce que le MA y est `wer`.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le lien vit sur
//  l'écriture (`stornoVon` / `fehlschlagVon` / `annahmeVon` → l'Ausgabe, qui
//  porte le nom du MA), et l'historique ne lisait que `empfaenger === moi ||
//  wer === moi`. Quand la Disposition annule, `wer` est le Disponent et
//  `empfaenger` est vide : la décharge tombait dans un angle mort.
//
//  Le module SAVAIT pourtant : `meinMaterial` réconcilie déjà les reprises
//  faites par l'opérateur (« sinon la carte resterait affichée pour toujours »).
//  La règle existait à un endroit et manquait à l'autre — leçon 5.
//
//  Ce banc garde la règle, pas la phrase : ce qui me CHARGE et ce qui me
//  DÉCHARGE s'inscrivent tous deux dans mon registre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { meinVerlauf, meinMaterial } from "../logic.js";
// vrais voisins : celui qui ÉCRIT les mouvements, sans mock de sa logique.
import { materialRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — I/O seulement, le chemin de la recette
});

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle de logic.js, seule, par sa surface exportée.
// ------------------------------------------------------------
const A = (o) => ({ id: o.id, typ: "ausgabe", artikelId: "art-1", baustelle: "T12-B",
  menge: o.menge ?? 2, wer: "lager@josan", empfaenger: o.empfaenger, ts: o.ts });
const R = (o) => ({ id: o.id, typ: "rueckgabe", artikelId: "art-1", baustelle: "T12-B",
  menge: o.menge ?? 2, wer: o.wer ?? "disponent@josan", empfaenger: null, ts: o.ts,
  stornoVon: o.stornoVon || null, fehlschlagVon: o.fehlschlagVon || null, annahmeVon: o.annahmeVon || null });

describe("n°157 · UNIT — mon registre porte les deux sens", () => {
  it("① ce qui me charge y est (le cas d'avant, qui doit rester)", () => {
    const bw = [A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" })];
    expect(meinVerlauf(bw, [], { maName: "Timon" }).map((b) => b.id)).toEqual(["a1"]);
  });

  it("② un STORNO inscrit par la Disposition me décharge — et se voit chez moi", () => {
    const bw = [
      A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" }),
      R({ id: "r1", stornoVon: "a1", ts: "2026-08-14T09:00:00Z" }),
    ];
    const v = meinVerlauf(bw, [], { maName: "Timon" });
    expect(v.map((b) => b.id), "la décharge manque dans le registre").toContain("r1");
    expect(v[0].id, "le plus récent d'abord").toBe("r1");
  });

  it("③ idem pour un FEHLSCHLAG et pour une ANNAHME refusée", () => {
    const bw = [
      A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" }),
      A({ id: "a2", empfaenger: "Timon", ts: "2026-08-14T08:30:00Z" }),
      R({ id: "r1", fehlschlagVon: "a1", wer: "System", ts: "2026-08-14T09:00:00Z" }),
      R({ id: "r2", annahmeVon: "a2", ts: "2026-08-14T09:30:00Z" }),
    ];
    const ids = meinVerlauf(bw, [], { maName: "Timon" }).map((b) => b.id);
    expect(ids).toContain("r1");
    expect(ids).toContain("r2");
  });

  it("④ la décharge d'un COLLÈGUE ne fuit pas chez moi", () => {
    const bw = [
      A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" }),
      A({ id: "a9", empfaenger: "Alex", ts: "2026-08-14T08:10:00Z" }),
      R({ id: "r9", stornoVon: "a9", ts: "2026-08-14T09:10:00Z" }),
    ];
    const ids = meinVerlauf(bw, [], { maName: "Timon" }).map((b) => b.id);
    expect(ids).toContain("a1");
    expect(ids, "le storno d'Alex apparaît chez Timon").not.toContain("r9");
    expect(ids, "l'Ausgabe d'Alex apparaît chez Timon").not.toContain("a9");
  });

  // ============================================================
  //  ⑤ RÉVISÉ LE 20.08 PAR LE DÉFAUT n°296 — LA RÈGLE TENUE, LA PHRASE
  //  CORRIGÉE.
  //
  //  Cette clause disait : « une Rückgabe libre (sans lien) reste hors de mon
  //  registre ». C'était vrai le 15.08 — le module n'avait alors AUCUN moyen
  //  de savoir qui une reprise anonyme déchargeait, et l'exclure était le seul
  //  choix honnête. Le n°265 puis le n°295 ont bâti ce moyen : `traegerAnteile`
  //  rejoue la position dans l'ordre et sait qui chaque retour décharge.
  //
  //  DEPUIS, LA PHRASE CONTREDISAIT L'EN-TÊTE DE CE BANC. Mesuré sur CE
  //  FIXTURE MÊME : après `rx`, `meinMaterial("Timon")` rend `[]` — le bandeau
  //  dit déjà « ✓ Alles zurückgegeben ». Garder `rx` hors du registre, c'est
  //  reconstituer exactement l'écran de TEST 4 que ce défaut existe pour faire
  //  disparaître : « les deux moitiés vraies séparément et qui se
  //  contredisent ». Mesuré en production le 20.08 à 15:07 sur la carte de
  //  T4-MA-STORNO (file de retest, l.150) : « ✓ Alles zurückgegeben » au-dessus
  //  de « ➡ mitgenommen · 1 · 13:09 » sans décharge en face.
  //
  //  La règle de ce banc — « ce qui me CHARGE et ce qui me DÉCHARGE s'inscrivent
  //  tous deux dans mon registre » — est donc APPLIQUÉE, pas abandonnée. Ce qui
  //  reste interdit, et qui était le vrai souci de la clause, c'est la FUITE :
  //  une reprise qui ne me décharge pas ne doit pas entrer chez moi.
  // ============================================================
  it("⑤ une Rückgabe libre me décharge SI je porte — et alors elle est dans mon registre", () => {
    const bw = [
      A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" }),
      R({ id: "rx", ts: "2026-08-14T09:00:00Z" }), // aucun lien : ni storno, ni fehlschlag
    ];
    const inv = [{ id: "art-1", name: "Kegel", standort: "Lager", kategorie: "absperrung" }];
    expect(meinMaterial(inv, bw, "Timon"), "le solde le dit déjà déchargé (n°295)").toEqual([]);
    expect(meinVerlauf(bw, [], { maName: "Timon" }).map((b) => b.id),
      "alors le registre le dit aussi — les deux moitiés d'un même écran (n°296)")
      .toEqual(["rx", "a1"]);
  });

  it("⑤ bis LA FUITE RESTE INTERDITE — une reprise qui ne me décharge pas n'entre pas", () => {
    // Ailleurs : autre Baustelle, autre article. Aucun rejeu ne peut m'y voir.
    const bw = [
      A({ id: "a1", empfaenger: "Timon", ts: "2026-08-14T08:00:00Z" }),
      { ...R({ id: "rw", ts: "2026-08-14T09:00:00Z" }), baustelle: "T12-Z" },
      { ...R({ id: "rv", ts: "2026-08-14T09:30:00Z" }), artikelId: "art-9" },
    ];
    const ids = meinVerlauf(bw, [], { maName: "Timon" }).map((b) => b.id);
    expect(ids, "une reprise sur une AUTRE Baustelle ne me regarde pas").not.toContain("rw");
    expect(ids, "ni une reprise d'un AUTRE article").not.toContain("rv");
    expect(ids, "et ma dette, elle, reste inscrite").toEqual(["a1"]);
  });

  it("⑥ sans nom ni id, aucun registre — et la limite est respectée", () => {
    expect(meinVerlauf([A({ id: "a1", empfaenger: "Timon", ts: "x" })], [], {})).toEqual([]);
    const viele = Array.from({ length: 80 }, (_, i) =>
      A({ id: `a${i}`, empfaenger: "Timon", ts: `2026-08-14T08:${String(i % 60).padStart(2, "0")}:00Z` }));
    expect(meinVerlauf(viele, [], { maName: "Timon" })).toHaveLength(60);
    expect(meinVerlauf(viele, [], { maName: "Timon", grenze: 5 })).toHaveLength(5);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les vrais voisins. Le repository ÉCRIT (storno,
//  fehlschlag), logic LIT, l'écran AFFICHE. Mock = le KV, rien d'autre.
// ------------------------------------------------------------
const QUELLE = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°157 · KETTE — du geste de la Disposition jusqu'à l'écran du MA", () => {
  it("⑦ repository → logic : un STORNO réel apparaît dans le registre du MA", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Leitkegel n157", kategorie: "absperrung", bestand: 20 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      baustelle: "T12-B", menge: 4, wer: "lager@josan", empfaenger: "Timon" });
    // avant : il a 4 pièces, et une ligne dans son registre
    let S = JSON.parse(JSON.stringify(await materialRepository.uebersicht()));
    expect(meinMaterial(S.inventar, S.bewegungen, "Timon").reduce((a, m) => a + m.menge, 0)).toBe(4);
    expect(meinVerlauf(S.bewegungen, [], { maName: "Timon" })).toHaveLength(1);

    // la Disposition annule — ni `wer` ni `empfaenger` ne le nomment
    await materialRepository.ausgabeStornieren(aus.id, "disponent@josan", "Ausgabe irrtümlich erfasst", { rolle: "material" });
    S = JSON.parse(JSON.stringify(await materialRepository.uebersicht()));
    const rueck = S.bewegungen.find((b) => b.typ === "rueckgabe" && b.stornoVon === aus.id);
    expect(rueck, "le storno n'a écrit aucune compensation").toBeTruthy();
    expect(String(rueck.wer || "").toLowerCase(), "l'écriture nomme le MA — le défaut ne serait pas reproduit")
      .not.toBe("timon");
    expect(rueck.empfaenger == null || rueck.empfaenger === "").toBe(true);

    // après : plus rien chez lui — ET la trace de la décharge, chez lui
    expect(meinMaterial(S.inventar, S.bewegungen, "Timon")).toEqual([]);
    const v = meinVerlauf(S.bewegungen, [], { maName: "Timon" });
    expect(v.map((b) => b.id), "le stock dit « rien » mais le registre ne dit pas pourquoi")
      .toContain(rueck.id);
    // l'Ausgabe d'origine porte désormais son état et son motif
    const alt = v.find((b) => b.id === aus.id);
    expect(alt.storniert).toBe(true);
    expect(alt.storniertGrund).toBe("Ausgabe irrtümlich erfasst");
  });

  it("⑧ repository → logic : un FEHLSCHLAG réel apparaît aussi", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Signalhorn n157", kategorie: "signalmittel", bestand: 10 });
    // n°311 (21.08) : `uebergabeArt: "depot"` AJOUTÉ au décor. Un Fehlschlag
    // ne se déclare que sur une remise DÉPOSÉE — le bouton et la veille ne
    // l'offrent nulle part ailleurs (n°148 ④bis), et la porte l'exige
    // désormais elle aussi. Le décor d'origine bookait une sortie `direkt`,
    // que l'application ne peut pas produire : il est rendu FIDÈLE, pas
    // permissif. Ce que ce test prouve — un vrai Fehlschlag apparaît dans le
    // Verlauf personnel — est inchangé.
    const aus = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      baustelle: "T12-C", menge: 2, wer: "lager@josan", empfaenger: "Alex", uebergabeArt: "depot" });
    await materialRepository.fehlschlagVerbuchen(aus.id, "disponent@josan", "Nie angekommen");
    const S = JSON.parse(JSON.stringify(await materialRepository.uebersicht()));
    const rueck = S.bewegungen.find((b) => b.typ === "rueckgabe" && b.fehlschlagVon === aus.id);
    expect(rueck).toBeTruthy();
    const v = meinVerlauf(S.bewegungen, [], { maName: "Alex" });
    expect(v.map((b) => b.id)).toContain(rueck.id);
    expect(v.find((b) => b.id === aus.id).fehlgeschlagen).toBe(true);
  });

  it("⑨ logic → écran : le composant du MA lit la règle et ne la refait plus en ligne", () => {
    expect(QUELLE).toMatch(/import\s*\{[^}]*\bmeinVerlauf\b[^}]*\}\s*from\s*"\.\.\/logic\.js"/);
    expect(QUELLE).toMatch(/meinVerlauf\(bewegungen,\s*rueckgaben,\s*\{\s*maId,\s*maName\s*\}\)/);
    expect(QUELLE, "le filtre en ligne survit à côté de la règle")
      .not.toMatch(/bewegungen\.filter\(\(b\)\s*=>\s*clean\(b\.empfaenger\)/);
  });

  it("⑩ logic → écran : une Ausgabe annulée le DIT, et dit son motif", () => {
    // le gabarit qui rend la ligne doit lire l'état ET le motif portés par l'écriture
    expect(QUELLE).toMatch(/b\.storniert\s*\|\|\s*b\.fehlgeschlagen/);
    expect(QUELLE).toMatch(/b\.storniertGrund\s*\|\|\s*b\.fehlgeschlagenGrund/);
    // et la décharge se nomme, au lieu du « zurückgebracht » générique
    expect(QUELLE).toMatch(/quelle\s*===\s*"storno"/);
    expect(QUELLE).toMatch(/quelle\s*===\s*"fehlschlag"/);
  });
});
