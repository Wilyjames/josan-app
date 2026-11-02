// ============================================================
//  BUGS-947 · L09 — DEUX CLICS NE FONT PLUS DEUX LIGNES DE PAIE.
//
//  LE DÉFAUT, mesuré par L15 au Gate Sweep ⑦ et publié comme `rot` D1 :
//  `zeitbefundRepository.abrechnungSetzen` empile `korrekturen` avec un
//  `id: rid()` frappé À L'ÉCRITURE et ne compare rien entre sa relecture et
//  son écriture. Un envoi rejoué — la file hors-ligne qui repart à la
//  reconnexion, un second clic qui passe sous `laeuft`, une recette qui se
//  relance — écrivait une SECONDE ligne de décompte : identifiant neuf,
//  `version` incrémenté, seconde cloche aux trois regards, et deux écarts en
//  euros au lieu d'un. Sur la paie.
//
//  ET C'ÉTAIT LA SEULE PORTE DE CE MAGASIN SANS LA GARDE : `melden`,
//  `korrigieren` et `abrechnungNachtragen` portent l'idiome
//  (`clientRequestId`) depuis toujours, et l'écran frappait déjà la clef pour
//  le Nachtrag (`Zeiterfassung.jsx:423`) et pas pour le décompte. Le remède
//  est l'idiome du module, au mot, pas une invention.
//
//  CE QUE CE BANC EXIGE, dans les deux sens :
//   · même clef rejouée → UNE seule ligne, et l'entrée déjà écrite rendue ;
//   · deux clefs différentes → DEUX lignes (deux décomptes délibérés restent
//     deux écritures) ;
//   · AUCUNE clef → le comportement d'hier, à l'identique (un appelant qui
//     n'en envoie pas n'est pas puni) ;
//   · la clef ne transforme pas un geste refusé en geste accepté : elle passe
//     après le profil, le motif et le mois clos.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { zeitbefundRepository } from "../../../modules/zeitbefund/repository.js";
// La clé du magasin vit dans `logic.js` — `repository.js` ne la ré-exporte PAS,
// et un import absent vaut `undefined` en silence : `sGet(undefined, {})` rend
// alors `{}`, et le banc mesurerait un magasin vide sur un code correct.
import { ZEITBEFUND_KEY } from "../../../modules/zeitbefund/logic.js";

const TAG = "2026-09-17";
const PERSON = { id: "m-1", name: "Dorian Hellmann" };
const ORT = { weekTag: "14.09-20.09.26", bi: 0, d: 3, pi: 0 };
const SID = "s-1";
const LOHN = { akteur: "Sabine Krug", rolle: "lohn" };

const decompte = (extra = {}) => zeitbefundRepository.abrechnungSetzen({
  sid: SID, tag: TAG, person: PERSON, ort: ORT,
  minuten: 480, kategorie: "fehler_im_plan",
  text: "Der Plan zählte acht Stunden, gearbeitet wurden sieben.",
  vorschlagMinuten: 420, satzCentProStunde: 1800, ...LOHN, ...extra,
});

// On balaie le magasin entier plutôt que de recalculer la clé : le banc
// mesure ce que la porte ÉCRIT, il ne réimplémente pas sa façon de nommer.
const eintraege = async () => {
  const S = await sGet(ZEITBEFUND_KEY, {});
  return Object.values(S || {})
    .flatMap((z) => ((z && z.korrekturen) || []))
    .filter((k) => k && k.feld === "abrechnung");
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("abrechnungSetzen · la garde de rejeu", () => {
  it("LE CAS MESURÉ : la MÊME clef rejouée n'écrit PAS une seconde ligne de paie", async () => {
    const a = await decompte({ clientRequestId: "ruf-1" });
    const b = await decompte({ clientRequestId: "ruf-1" });
    const liste = await eintraege();
    expect(liste.length, "deux clics, deux lignes de paie — c'était le relevé D1").toBe(1);
    // Et c'est l'écriture DÉJÀ FAITE qui est rendue, sans erreur à l'appelant.
    expect(b.id).toBe(a.id);
    expect(b.version).toBe(1);
  });

  it("deux clefs DIFFÉRENTES restent deux décomptes : la garde ne mange pas un vrai second geste", async () => {
    await decompte({ clientRequestId: "ruf-1" });
    await decompte({ clientRequestId: "ruf-2" });
    const liste = await eintraege();
    expect(liste.length).toBe(2);
    expect(liste.map((k) => k.version)).toEqual([1, 2]);
  });

  it("SANS clef, le comportement est EXACTEMENT celui d'hier", async () => {
    await decompte();
    await decompte();
    const liste = await eintraege();
    expect(liste.length, "un appelant sans clef n'est pas puni").toBe(2);
    expect(liste.every((k) => k.clientRequestId == null)).toBe(true);
  });

  it("la clef se RANGE dans l'entrée — sans quoi la relecture ne la reverrait jamais", async () => {
    const a = await decompte({ clientRequestId: "ruf-7" });
    expect(a.clientRequestId).toBe("ruf-7");
    expect((await eintraege())[0].clientRequestId).toBe("ruf-7");
  });

  it("elle passe APRÈS les gardes : un mois clos refuse, clef ou pas", async () => {
    MEM[ABSCHLUSS_KEY] = { "2026-09": { monat: "2026-09", status: "geschlossen",
      geschlossen_am: "2026-10-03T08:00:00.000Z" } };
    await expect(decompte({ clientRequestId: "ruf-1" })).rejects.toThrow();
    expect(await eintraege(), "une clef ne doit jamais ouvrir un mois clos").toEqual([]);
  });

  it("elle passe APRÈS le profil : un rôle sans droit de paie refuse, clef ou pas", async () => {
    await expect(decompte({ clientRequestId: "ruf-1", rolle: "sakra" })).rejects.toThrow();
    expect(await eintraege()).toEqual([]);
  });

  it("L'ÉCRAN frappe sa clef pour le décompte, comme il le fait pour le Nachtrag", async () => {
    const { readFileSync } = await import("node:fs");
    const SRC = readFileSync(new URL("../../../modules/zeitbefund/components/Zeiterfassung.jsx",
      import.meta.url), "utf8");
    const i = SRC.indexOf("const abrechnen = (z, {");
    expect(i).toBeGreaterThan(-1);
    const bloc = SRC.slice(i, SRC.indexOf("const abrechnungZurueck", i));
    expect(bloc, "c'était exactement l'asymétrie : le Nachtrag l'avait, le décompte non")
      .toMatch(/clientRequestId: neuerRuf\(\)/);
  });
});
