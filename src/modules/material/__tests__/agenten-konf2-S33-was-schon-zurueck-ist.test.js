// ============================================================
//  05.09.2026 · CONFIRMATION KONF2, 2ᵉ PASSE — SCÉNARIO S33, « DER AUSTRITT ».
//  CE QUI EST DÉJÀ RENTRÉ NE PART PAS AVEC L'HOMME.
//
//  LE ROUGE QU'ON TRAITE ICI. La confirmation de la ronde 2 rend S33 ROUGE
//  sur trois lignes, toutes de la branche Material, avec un motif honnête :
//  « la cellule écrite reste NON RECONNUE comme un Einsatz réel … 4
//  constructions complètes … aucune lecture ne contredit le correctif ;
//  précondition non armée ». Rien n'a donc été mesuré CONTRE la porte — mais
//  en relisant ce que la porte fait quand la précondition SERA posée, elle
//  ment sur un point que le tableau d'impact du scénario écrit noir sur
//  blanc : « les Ausgaben ENCORE SORTIES au nom du partant sont marquées ».
//
//  LE DÉFAUT, EN UNE PHRASE : une `rueckgabe` est un mouvement SÉPARÉ ; la
//  ligne d'`ausgabe` reste au registre pour l'éternité. La porte les marquait
//  TOUTES — y compris celles que l'homme avait rendues des semaines plus tôt.
//
//  TROIS SURFACES, ET DE L'ARGENT SUR LA DEUXIÈME :
//   ① le Verlauf reçoit une ligne `ausgabe_offen_nach_austritt` pour du
//      matériel qui est sur l'étagère ;
//   ② la cloche `dispo:material` demande de décider « Rückgabe, Fehlschlag
//      oder Verlust » — un VERLUST décidé sur cette ligne sort du `bestand`
//      un objet qui EXISTE. C'est un actif rayé pour rien.
//   ③ ACCUSATION FAUSSE À L'ÉCRAN : le chip « 🚪 Empfänger entfernt » ne
//      rapproche pas les positions à la ligne, il rapproche le COUPLE
//      article + chantier. Une Ausgabe rendue du partant suffisait donc à
//      peindre le chip sur la position que tient aujourd'hui un collègue
//      RESTÉ dans la maison : le magasin cherche du matériel déjà rentré, et
//      impute au partant celui qui est réellement dehors.
//
//  ET LE CHIP LUI-MÊME NE POUVAIT PAS TOUJOURS PARAÎTRE. Sa règle vivait en
//  clair dans l'écran et comparait la Baustelle BRUTE d'un mouvement à la
//  clef NETTOYÉE de la position (`artikelStand` : `clean(b.baustelle) || "—"`).
//  Un espace de trop à la saisie, et le seul chip que le mesureur devait lire
//  ne pouvait NAÎTRE. La règle devient une autorité du module
//  (`empfaengerEntferntAuf`) : l'écran l'appelle, ce banc la mesure, et une
//  marque annulée depuis (storniert / fehlgeschlagen) ne se lit plus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { empfaengerEntferntAuf, offeneRueckgaben, artikelStand, positionsTraeger, normName } from "../logic.js";
import { clean } from "../../../lib/format.js";

const WEG = "p-konf2b-s33-weg";       // celui qui part
const BLEIBT = "p-konf2b-s33-bleibt"; // le collègue qui reste
const NAME = "P-KETTE-KONF2B Marek Wójcik";
const BAU = "P-KETTE-K2B-BAU";

/** Le décor. Trois sorties du partant — une RENDUE, une à moitié rendue, une
 *  entière — et, sur le couple de la sortie rendue, une sortie du COLLÈGUE
 *  qui, elle, est encore dehors. C'est la configuration qui produit
 *  l'accusation fausse. */
async function sol() {
  await sSet(MATERIAL_KEY, {
    inventar: [
      // (A) tout est rentré pour le partant, mais le COLLÈGUE en a encore 3.
      { id: "MB-1", name: "Handlampe", einheit: "Stück", bestand: 10 },
      // (B) le partant en a rendu la moitié : 1 sur 2 est encore dehors.
      { id: "MB-2", name: "Absperrgitter", einheit: "Stück", bestand: 20 },
      // (C) rien n'est rentré.
      { id: "MB-3", name: "Erdungsgarnitur", einheit: "Stück", bestand: 8 },
    ],
    bewegungen: [
      // (A) partant : 3 sorties, 3 rendues — il ne doit RIEN sur ce couple.
      { id: "b-a-aus", artikelId: "MB-1", typ: "ausgabe", menge: 3, baustelle: BAU,
        empfaengerId: WEG, empfaenger: NAME, wer: "Lager", ts: "2026-08-10T07:00:00.000Z" },
      { id: "b-a-rueck", artikelId: "MB-1", typ: "rueckgabe", menge: 3, baustelle: BAU,
        empfaengerId: null, empfaenger: null, wer: NAME, ts: "2026-08-20T16:00:00.000Z" },
      // (A') le COLLÈGUE, même article, même chantier : 3 encore dehors.
      { id: "b-a-kollege", artikelId: "MB-1", typ: "ausgabe", menge: 3, baustelle: BAU,
        empfaengerId: BLEIBT, empfaenger: "P-KETTE-KONF2B Kollege", wer: "Lager",
        ts: "2026-09-01T07:00:00.000Z" },
      // (B) partant : 2 sorties, 1 rendue — 1 reste dehors.
      { id: "b-b-aus", artikelId: "MB-2", typ: "ausgabe", menge: 2, baustelle: BAU,
        empfaengerId: WEG, empfaenger: NAME, wer: "Lager", ts: "2026-08-28T07:00:00.000Z" },
      { id: "b-b-rueck", artikelId: "MB-2", typ: "rueckgabe", menge: 1, baustelle: BAU,
        empfaengerId: null, empfaenger: null, wer: NAME, ts: "2026-09-02T16:00:00.000Z" },
      // (C) partant, au NOM seulement (le chemin réparé le matin même), avec
      //     une Baustelle saisie avec des espaces — la forme qui empêchait le
      //     chip de naître.
      { id: "b-c-aus", artikelId: "MB-3", typ: "ausgabe", menge: 2, baustelle: "  " + BAU + " ",
        empfaengerId: null, empfaenger: "  p-kette-konf2b   marek wójcik ", wer: "Lager",
        ts: "2026-09-03T07:00:00.000Z" },
    ],
    rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sol();
});

const lies = async () => (await sGet(MATERIAL_KEY, null)).bewegungen;
const zeile = (bs, id) => bs.find((b) => b.id === id);

describe("S33 · KONF2 (2ᵉ passe) — la porte ne marque QUE ce qui est encore sorti", () => {
  it("① le décor est bien celui du défaut : un couple soldé, un à moitié, un entier", () => {
    // La mesure de ce qui manquait : sans ce décor, le défaut ne se voit pas.
    const bs = [
      { artikelId: "MB-1", typ: "ausgabe", menge: 3, baustelle: BAU },
      { artikelId: "MB-1", typ: "rueckgabe", menge: 3, baustelle: BAU },
    ];
    expect(artikelStand({ id: "MB-1", bestand: 10 }, bs).jeBaustelle,
      "sorti puis rendu : plus rien dehors sur ce couple").toEqual({});
  });

  it("② l'Ausgabe DÉJÀ RENDUE du partant n'est plus marquée — « encore sorties », le mot du scénario", async () => {
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const bs = await lies();
    expect(zeile(bs, "b-a-aus").austrittOffen,
      "les 3 Handlampen sont sur l'étagère depuis le 20.08 : rien à décider").toBeUndefined();
    expect(zeile(bs, "b-b-aus").austrittOffen, "1 Absperrgitter est encore dehors").toBe(true);
    expect(zeile(bs, "b-c-aus").austrittOffen, "les 2 Erdungsgarnituren sont dehors").toBe(true);
    expect(r.positionen, "deux positions, pas trois").toBe(2);
    expect(r.artikel).toBe(2);
  });

  it("③ le CONTRÔLE NÉGATIF — la mesure de ce qui manquait, sur le magasin réel", async () => {
    const S = await sGet(MATERIAL_KEY, null);
    // L'ANCIENNE règle, écrite ici pour être MESURÉE : identifiant ou nom,
    // ni storniert ni fehlgeschlagen — et rien sur « encore sorti ».
    const alt = S.bewegungen.filter((b) => b.typ === "ausgabe"
      && (b.empfaengerId === WEG
        || (!clean(b.empfaengerId) && normName(clean(b.empfaenger) || "") === normName(NAME)))
      && !b.storniert && !b.fehlgeschlagen);
    expect(alt.map((b) => b.id).sort(), "avant : les TROIS, rendues comprises")
      .toEqual(["b-a-aus", "b-b-aus", "b-c-aus"]);
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    expect(r.positionen, "après : les deux qu'il porte encore").toBe(2);
    // Et l'autorité qui tranche est bien celle que l'écran affiche sous la
    // ligne : le partant n'est PLUS porteur du couple soldé pour lui.
    const menge = artikelStand({ id: "MB-1" }, S.bewegungen).jeBaustelle[BAU];
    const traeger = positionsTraeger(S.bewegungen, { artikelId: "MB-1", baustelle: BAU, menge });
    expect(traeger.traeger.map((t) => t.empfaengerId),
      "sur Handlampe · P-KETTE-K2B-BAU, le seul porteur est le collègue resté").toEqual([BLEIBT]);
  });

  it("③b un article que l'inventaire ne connaît plus se juge comme les autres", async () => {
    const S = await sGet(MATERIAL_KEY, null);
    await sSet(MATERIAL_KEY, { ...S, inventar: [] });
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    expect(r.positionen,
      "le verdict vient des MOUVEMENTS, pas de la fiche d'article — même compte").toBe(2);
    expect(zeile(await lies(), "b-a-aus").austrittOffen).toBeUndefined();
  });

  it("④ le Verlauf ne parle plus d'un matériel rentré, et la trace garde son sens", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const v = (await verlaufListe()).filter((e) => e.aktion === "ausgabe_offen_nach_austritt");
    expect(v.map((e) => e.ref).sort(), "une ligne par position ENCORE dehors, pas une de plus")
      .toEqual(["b-b-aus", "b-c-aus"]);
    for (const e of v) {
      expect(e.akteur).toBe("le propriétaire");
      expect(e.grund).toBe("Mitarbeiter entfernt");
      expect(e.vorher).toBe("ausgegeben");
      expect(e.nachher).toBe("offen nach Austritt");
    }
  });

  it("⑤ la signature d'échec du scénario tient toujours : RIEN ne rentre tout seul", async () => {
    const vorher = await lies();
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen, "aucun mouvement ne s'invente").toHaveLength(vorher.length);
    expect(S.bewegungen.filter((b) => b.typ === "rueckgabe"),
      "les deux rueckgaben du décor, aucune de plus").toHaveLength(2);
    expect(S.inventar.map((a) => a.bestand), "le stock est un fait physique").toEqual([10, 20, 8]);
    expect(zeile(S.bewegungen, "b-c-aus").menge).toBe(2);
    expect(zeile(S.bewegungen, "b-c-aus").fehlgeschlagen).toBeUndefined();
  });
});

describe("S33 · KONF2 (2ᵉ passe) — le chip « 🚪 Empfänger entfernt » et son accusation", () => {
  it("⑥ L'ACCUSATION FAUSSE EST LEVÉE : la position du COLLÈGUE ne porte plus le chip du partant", async () => {
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    const offen = offeneRueckgaben(S.inventar, S.bewegungen, [], new Date("2026-09-05T18:00:00.000Z"), []);
    const mitChip = offen
      .filter((o) => empfaengerEntferntAuf(S.bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle }))
      .map((o) => o.artikelId + "|" + o.baustelle).sort();
    // MB-1|BAU est dehors — mais c'est le COLLÈGUE qui l'a. Le chip ne doit
    // PAS y paraître : il dirait « l'Empfänger a été retiré » d'un homme qui
    // est encore là, et enverrait le magasin chercher des lampes rentrées.
    expect(mitChip, "seules les positions réellement laissées par le partant")
      .toEqual(["MB-2|" + BAU, "MB-3|" + BAU]);
  });

  it("⑦ le chip NAÎT même quand la Baustelle a été saisie avec des espaces", async () => {
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    // La ligne `b-c-aus` porte « ␣␣P-KETTE-K2B-BAU␣ » ; la position, elle, est
    // clée « P-KETTE-K2B-BAU ». L'ancienne comparaison brute rendait `false` —
    // le seul chip que la confirmation devait lire ne pouvait pas naître.
    expect(empfaengerEntferntAuf(S.bewegungen, { artikelId: "MB-3", baustelle: BAU })).toBe(true);
    // et l'ancienne règle, écrite ici pour la mesurer, disait le contraire :
    expect(S.bewegungen.some((b) => b.austrittOffen && b.artikelId === "MB-3" && b.baustelle === BAU),
      "la comparaison brute — la mesure de ce qui manquait").toBe(false);
  });

  it("⑧ une marque ANNULÉE depuis ne se lit plus (storniert · fehlgeschlagen)", async () => {
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    const storniert = S.bewegungen.map((b) => (b.id === "b-b-aus" ? { ...b, storniert: true } : b));
    expect(empfaengerEntferntAuf(storniert, { artikelId: "MB-2", baustelle: BAU })).toBe(false);
    const fehl = S.bewegungen.map((b) => (b.id === "b-b-aus" ? { ...b, fehlgeschlagen: true } : b));
    expect(empfaengerEntferntAuf(fehl, { artikelId: "MB-2", baustelle: BAU })).toBe(false);
    // et l'autorité ne fabrique rien sur du vide.
    expect(empfaengerEntferntAuf(null, { artikelId: "MB-2", baustelle: BAU })).toBe(false);
    expect(empfaengerEntferntAuf(S.bewegungen, {})).toBe(false);
    expect(empfaengerEntferntAuf(S.bewegungen, { artikelId: "MB-2", baustelle: "EIN-ANDERES" })).toBe(false);
  });

  it("⑨ L'ÉCRAN APPELLE L'AUTORITÉ — la règle n'est plus écrite deux fois", () => {
    const jsx = readFileSync(
      new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    expect(jsx, "le chip lit l'autorité du module").toContain(
      "empfaengerEntferntAuf(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle })");
    expect(jsx.includes("b.austrittOffen\n                            && b.artikelId === o.artikelId"),
      "la règle recopiée a bien quitté l'écran").toBe(false);
  });
});
