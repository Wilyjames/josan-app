// ============================================================
//  05.09.2026 — ÉCART D'ABBILDUNG : « LES CINQ CODES DE LA KLÄRUNG SANS
//  LIBELLÉ DANS `AKTION_LABEL` ». Ils étaient HUIT.
//
//  LE TORT, ET POURQUOI PERSONNE NE L'AVAIT VU. `lohn/klaerung.js` écrit au
//  journal universel depuis toujours — huit codes, un par geste du dossier.
//  Il le faisait par une enveloppe qui portait le nom `spur` : exactement le
//  nom de la porte de FRAPPE LIBRE du legacy (`spur(clé, aktion, ref)`), qui
//  met son code au SECOND rang. Le balayage de K-1676
//  (`verlauf/__tests__/aktionen-balayage.js`, table `EMETTEUR_POSITION`)
//  lisait donc, pour ce fichier, le second argument — `f`, un objet — et n'y
//  récoltait aucune chaîne.
//
//  Conséquence en chaîne, et c'est la leçon : le banc ② de K-1676 (« CHAQUE
//  code émis par le dépôt a son libellé allemand ») était VERT sur des codes
//  qu'il ne voyait pas. L'écran Verlauf les rendait par son repli brut,
//  `code.replace(/_/g," ")` → « lohnklaerung beantwortet » : hors tt(), donc
//  identique chez Kadir (tr) et Ionuț (ro), et pas même de l'allemand.
//
//  LA RÉPARATION EN DEUX GESTES : l'enveloppe s'appelle `klaerungSpur` et le
//  balayage la connaît (`klaerungSpur: 0`) ; les huit codes ont leur libellé.
//  Aucune phrase allemande NEUVE n'entre au dépôt — les huit libellés sont
//  des clefs que la maison porte déjà dans les cinq autres langues, sans quoi
//  la réparation aurait juste déplacé le mot allemand d'un écran à l'autre.
//
//  Ce banc joue le circuit RÉEL du dossier (magasin en mémoire), relit le
//  journal, et fait passer chaque code par la porte d'affichage de l'écran.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende() { return null; },
    async zurueckziehen() { return null; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { lohnKlaerungRepository } = await import("../klaerung.js");
const { AKTION_LABEL, aktionLabel, aktionRepli } = await import("../../verlauf/aktionen.js");
const { aktionenBalayen } = await import("../../verlauf/__tests__/aktionen-balayage.js");
const auto = (await import("../../../i18n.auto.js")).default;
const { ttFor } = await import("../../../i18n.js");

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HIER, "../../..");
const lies = (rel) => fs.readFileSync(path.resolve(HIER, rel), "utf8");
const BALAYAGE = aktionenBalayen(SRC);
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Les huit gestes du dossier, dans l'ordre où ils arrivent. */
const CODES = [
  "lohnklaerung_angelegt",
  "lohnklaerung_gefragt",
  "lohnklaerung_beantwortet",
  "lohnklaerung_geklaert",
  "lohnklaerung_freigegeben",
  "lohnklaerung_freigabe_zurueckgenommen",
  "lohnklaerung_verworfen",
  "lohnklaerung_verwerfen_zurueckgenommen",
];

const MONAT = "2026-09";
const MA = "Ionuț Marinescu";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Petra Ohm", rolle: "lohn" });
});

/** Le circuit complet, jusqu'aux deux reprises — les huit codes d'un trait. */
async function achtGesten() {
  const f = await lohnKlaerungRepository.anlegen({
    name: MA, monat: MONAT, schicht: "P-4103 · 21.09.2026",
    grund: "Ausfall offen — Schicht nicht bestätigt" }, "Lohnbüro");
  await lohnKlaerungRepository.fragen(f.id, "Hat er gearbeitet?", "Lohnbüro");
  await lohnKlaerungRepository.antworten(f.id, "Nein, Kundenabsage.", "Einsatzleitung");
  await lohnKlaerungRepository.geklaert(f.id, "Zu Lasten Kunde", "Lohnbüro");
  await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
  // Les deux retours : ils passent par la garde de rôle (matrice `abschluss`).
  await lohnKlaerungRepository.freigabeZuruecknehmen(f.id, "Falscher Monat", "Petra Ohm", "lohn");
  await lohnKlaerungRepository.fallVerwerfen(f.id, "Doppelt erfasst", "Petra Ohm", "lohn");
  await lohnKlaerungRepository.verwerfenZuruecknehmen(f.id, "Nicht doppelt — zweite Schicht", "Petra Ohm", "lohn");
  return f;
}

// ---------------------------------------------------------------
//  ÉTAGE 1 — L'OUTIL VOIT ENFIN CE QUI EST ÉCRIT.
// ---------------------------------------------------------------
describe("ABBILDUNG ① — le balayage voyait un objet là où il y a huit codes", () => {
  it("les huit codes de la Klärung sont VISIBLES au balayage de K-1676", () => {
    for (const c of CODES) {
      expect(BALAYAGE.codes, `« ${c} » est émis par le dépôt et vu par le banc`)
        .toContain(c);
    }
  });

  it("…et le balayage les tient bien de `lohn/klaerung.js`", () => {
    for (const c of CODES) {
      expect(BALAYAGE.quelle.get(c), `« ${c} » vient de la Klärung`)
        .toContain("modules/lohn/klaerung.js");
    }
  });

  it("LA PORTE EST NOMMÉE, PAS LE FICHIER : `klaerungSpur` est dans la table", () => {
    // Nommer l'enveloppe (comme `freigabeSpur` avant elle) vaut mieux qu'une
    // exception par fichier : la prochaine enveloppe se déclarera pareil.
    const outil = lies("../../verlauf/__tests__/aktionen-balayage.js");
    expect(outil).toContain("klaerungSpur: 0");
    // Le CODE seul : le commentaire de `klaerung.js` CITE l'ancien nom pour
    // expliquer le tort (« elle s'appelait `spur(clé, aktion, ref)` ») — le
    // laisser au balayage ferait rougir l'explication au lieu du câblage.
    const quelle = lies("../klaerung.js")
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/[\s\S]*$/, "$1")).join("\n");
    expect(quelle, "et le dépôt n'appelle plus la porte par le nom d'une autre")
      .not.toMatch(/(?<![A-Za-z0-9_$])spur\(/);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — LE CIRCUIT RÉEL LAISSE HUIT LIGNES, ET ELLES PARLENT.
// ---------------------------------------------------------------
describe("ABBILDUNG ② — huit gestes, huit lignes, huit phrases", () => {
  it("le dossier complet écrit bien les huit codes au journal", async () => {
    await achtGesten();
    const gesehen = new Set((await verlaufListe("lohn")).map((e) => e.aktion));
    for (const c of CODES) {
      expect(gesehen, `« ${c} » laisse sa ligne (n°158)`).toContain(c);
    }
  });

  it("LE DÉFAUT MESURÉ : chacun sortait en allemand bricolé, hors tt()", () => {
    // Ce que l'écran faisait AVANT — gardé comme repli, et mesuré ici.
    expect(aktionRepli("lohnklaerung_beantwortet")).toBe("lohnklaerung beantwortet");
    // Ce qu'il fait MAINTENANT : de l'allemand, et passé par tt().
    const ttFalsch = (s) => (s ? `[xx]${s}` : s);
    for (const c of CODES) {
      expect(AKTION_LABEL[c], `« ${c} » a son libellé allemand`).toBeTruthy();
      expect(aktionLabel(c, ttFalsch), `« ${c} » passe par tt()`).toMatch(/^\[xx\]/);
      expect(AKTION_LABEL[c], "un libellé qui vaut le code ne dit rien de plus")
        .not.toBe(aktionRepli(c));
      expect(AKTION_LABEL[c], "plus aucun souligné : c'était la marque du jeton")
        .not.toContain("_");
    }
  });

  it("AUCUNE PHRASE ALLEMANDE NEUVE : les huit libellés sont déjà traduits ×5", () => {
    // Sans cette exigence, la réparation aurait déplacé le mot allemand de
    // l'écran Verlauf au dictionnaire — Kadir (tr) et Ionuț (ro) lisant
    // toujours de l'allemand, avec un banc vert par-dessus.
    for (const c of CODES) {
      for (const l of LANGUES) {
        expect(auto[l], `« ${AKTION_LABEL[c]} » (${c}) manque en ${l}`)
          .toHaveProperty(AKTION_LABEL[c]);
      }
    }
  });

  it("chez Ionuț (ro) et Kadir (tr), la ligne n'est plus de l'allemand", () => {
    for (const c of CODES) {
      for (const l of ["ro", "tr"]) {
        const gelesen = aktionLabel(c, (s) => ttFor(l, s));
        expect(gelesen, `« ${c} » traduit en ${l}`).not.toBe(AKTION_LABEL[c]);
        expect(gelesen, "…et ce n'est pas le jeton brut").not.toBe(aktionRepli(c));
      }
    }
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — LE GARDE-FOU DE L'OUTIL : IL NE DOIT PLUS RIEN LAISSER PASSER.
// ---------------------------------------------------------------
describe("ABBILDUNG ③ — plus un seul code du dépôt sans libellé", () => {
  it("TOUT code que la Klärung émet a son libellé — le NEUVIÈME aussi", () => {
    // Les huit d'aujourd'hui sont nommés un à un plus haut ; ce garde-ci vaut
    // pour DEMAIN : il lit ce que le dépôt émet réellement depuis ce
    // fichier-là, et rougit au premier code neuf laissé muet — c'est-à-dire
    // au premier retour du défaut réparé ici.
    //
    // La portée s'arrête à la Klärung, VOLONTAIREMENT : le garde de la maison
    // entière est le banc ② de K-1676 (verlauf/__tests__), à sa place. Le
    // recopier ici ferait rougir ce banc-ci pour un code écrit dans un autre
    // territoire — un banc qui rougit pour le travail d'autrui n'apprend rien
    // à personne et finit désarmé.
    const meine = BALAYAGE.codes.filter((c) =>
      (BALAYAGE.quelle.get(c) || []).includes("modules/lohn/klaerung.js"));
    expect(meine.length, "le balayage voit bien les huit").toBeGreaterThanOrEqual(8);
    const ohne = meine.filter((c) => !AKTION_LABEL[c]);
    expect(ohne, `sans libellé : ${ohne.join(", ")}`).toEqual([]);
  });
});

