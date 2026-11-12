// ============================================================
//  LAUF 4 · GS-0 · D1 ③ — LES DEUX CELLULES DE `kraftstoffRepository.einreichen` :
//  LE MOTIF NE S'APPELLE PAS `grund`, ET LE VERROU TÜV VEUT UN `fahrzeugId`.
//
//  ① AUDIT (BEWEIS-BANC-2026-12-02.jsonl:32) — « le motif « Kraftstoff B01 ·
//  Anfrage 28 · adresse invalide → refus » n'est pas au journal ».
//  La `mesure` de la même cellule montre que le journal EST là :
//      { domaene: "kraftstoff", aktion: "anfrage_eingereicht",
//        akteur: "Lukas Brandt", rolle: "mitarbeiter", grund: null }
//  Le contrôle lit `(k.geste.eingabe || {}).grund` — un champ EN DUR
//  (`banc/pruefer.mjs`, branche AUDIT) — et exige de le retrouver dans la
//  colonne `grund` du journal dès que la colonne MISSING REASON de la porte est
//  verte. Or cette colonne est verte POUR UN AUTRE CHAMP : son beleg est
//  `const motivF = motivFehler(anfrage);` (`kraftstoff/repository.js:570`), et
//  le motif de cette porte est **`motiv`** — la liste fermée de la clause 419 ③.
//  Le même fichier du banc possède pourtant déjà la liste des noms de motif de
//  la maison, `MOTIF_FELDER = ["grund", "begruendung", "notiz", "motiv", …]`,
//  et le contrôle MISSING REASON s'en sert ; le contrôle AUDIT, non.
//  Et le `grund` que le geste passe n'est pas un motif : c'est l'ÉTIQUETTE du
//  scénario (« … → refus »), que la porte range dans la demande comme texte
//  libre et ne journalise pas. Aucun écran ne tape cela.
//
//  ② NOTIFICATION (12-03:33) — « un refus a fait partir un avis ».
//  La preuve dit, deux champs plus haut : `erwartet: "refus"`, `erhalten: "ok"`.
//  **La porte n'a pas refusé** — l'avis mesuré (« Neue Kraftstoff-Anfrage » à
//  `dispo:kraftstoff`) est l'avis NORMAL d'une demande acceptée. Et le refus
//  attendu est nommé par la fiche : « SB-VT 2604 · TÜV abgelaufen seit
//  03.12.2026 — Kraftstoff-Anfrage nicht möglich » (décision n°11 de le propriétaire,
//  05.09.2026 : « le carburant ne se demande pas pour une voiture qui n'a pas
//  le droit de rouler »).
//  POURQUOI LE VERROU S'EST TU : `tuevTor(anfrage)` interroge
//  `tuevSperreVon(anfrage.fahrzeugId)` et `tuevSperreVon` sort tout de suite
//  sur `if (!fzId) return null` — « véhicule inconnu du parc : rien à juger
//  ici ». Le geste, lui, nomme la voiture par sa PLAQUE (`kennzeichen:
//  "SB-VT 2604"`), jamais par son identifiant : le verrou ne peut pas savoir
//  de quelle voiture on parle.
//
//  LA PORTE EST JUSTE, ET LA PRODUCTION EST SERVIE. L'écran passe bien
//  l'identifiant — `KraftstoffAnfrage.jsx:527` : `fahrzeugId: entwurf.fahrzeugId`
//  — donc le verrou est atteignable depuis le vrai appelant. Ce banc le joue
//  dans les deux sens : avec `fahrzeugId`, la porte REFUSE avec le mot exact de
//  la fiche ; avec la seule plaque, elle accepte, et elle a raison de ne pas
//  deviner.
//
//  PROPRIÉTAIRES. ① **M4/K12** : que le contrôle AUDIT lise `MOTIF_FELDER` au
//  lieu du seul `grund`, et que la fiche cesse de ranger l'étiquette du
//  scénario dans un champ de motif. ② **K2** (l'adaptateur résout la plaque en
//  `fahrzeugId`, comme d'autres adaptateurs résolvent leur objet) ou **M4** (la
//  fiche passe `fahrzeugId`). Classe C du §2 dans les deux cas.
//  **Aucune ligne de produit ne change ici.** Et surtout pas `tuevSperreVon` :
//  fabriquer un interdit à partir d'une plaque qu'on n'a pas résolue, ce serait
//  refuser du carburant sur un doute — exactement ce que son commentaire refuse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const K = await import("../../modules/kraftstoff/repository.js");
const { kraftstoffRepository, FUELREQ_KEY } = K;
const { FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const KRAFTSTOFF = "src/modules/kraftstoff/repository.js";
const ECRAN = "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx";

const PLAQUE = "SB-VT 2604";
/** La fiche du 03.12 juge l'échéance contre l'horloge DU JOUR REJOUÉ ; ce banc,
 *  lui, tourne à l'horloge réelle — `tuevSperrGrund` prend `now = new Date()`.
 *  L'échéance est donc posée un an en arrière : ce qui se mesure ici est le
 *  CHEMIN du verrou, pas la date du scénario. */
const FZ = { id: "gs0-fz-tuev", kennzeichen: PLAQUE, tuevBis: "2025-12-03", typ: "PKW" };
/** Le geste du 02.12, dans sa forme : son `grund` est l'étiquette du scénario. */
const ETIQUETTE = "Kraftstoff B01 · Anfrage 28 · adresse invalide → refus";
const demande = (o = {}) => ({ maId: "m13", name: "Piotr Zieliński", maName: "Piotr Zieliński",
  besonderheit: true, besonderheitGrund: "LAUF 4, essai", motiv: "sonstiges", motivText: "LAUF 4, essai",
  schichtId: null, schichtInfo: null, startAdresse: "A", zielAdresse: "B", ...o });

const journal = async () => {
  await new Promise((r) => setTimeout(r, 0));
  return ((await verlaufListe("kraftstoff")) || []).filter((l) => l && l.aktion === "anfrage_eingereicht");
};
const motif = async (a) => {
  try { await kraftstoffRepository.einreichen(a); return null; }
  catch (e) { return e.message; }
};

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Piotr Zieliński", drole: "mitarbeiter" });
  await S.sSet(FUHRPARK_KEY, { fahrzeuge: [FZ] });
});

describe("LAUF 4 · GS-0 · D1 ③ le motif s'appelle `motiv`, et le verrou TÜV veut un `fahrzeugId`", () => {
  // 05.11.2026 (ff7670385) — RÉPARÉ : la ligne de journal porte désormais le
  // motif de la demande dans `grund` (son `grund`, sinon `besonderheitGrund`).
  // Avant, la colonne que le contrôle AUDIT lit restait vide.
  it("① RÉPARÉ : la porte journalise sa demande AVEC son motif dans `grund` — et le motif exigé s'appelle toujours `motiv`", async () => {
    expect(await motif(demande({ grund: ETIQUETTE }))).toBe(null);   // la demande passe
    const l = await journal();
    expect(l.length).toBe(1);
    expect(l[0].grund).toBe(ETIQUETTE);                              // la colonne que le contrôle lit
    expect(readFileSync(KRAFTSTOFF, "utf8")).toContain("grund: clean(neu.grund) || clean(neu.besonderheitGrund) || null");
    // et la demande, elle, garde l'étiquette comme texte libre
    const S0 = (await S.sGet(FUELREQ_KEY, {})) || {};
    expect((S0.anfragen || [])[0].grund).toBe(ETIQUETTE);
    // le motif que la porte EXIGE porte un autre nom, et sa garde est à sa ligne
    expect(readFileSync(KRAFTSTOFF, "utf8")).toContain("const motivF = motivFehler(anfrage);");
    expect(await motif(demande({ motiv: "inconnu-de-la-liste" }))).toBeTruthy();
  });

  it("② le contrôle AUDIT lit `grund` EN DUR, alors que le même fichier possède la liste des motifs", () => {
    const p = readFileSync(PRUEFER, "utf8");
    expect(p).toContain('const grund = (k.geste.eingabe || {}).grund;');
    expect(p).toContain('const MOTIF_FELDER = ["grund", "begruendung", "notiz", "motiv", "kommentar"');
    // la colonne MISSING REASON de cette porte est verte POUR `motiv`, pas pour `grund`
    const g = JSON.parse(readFileSync("src/diagnose/gate-sweep.json", "utf8"));
    const t = g.tore.find((x) => x.porte === "kraftstoffRepository.einreichen");
    expect(t.kontrollen["MISSING REASON"].stand).toBe("gruen");
    expect(t.kontrollen["MISSING REASON"].beleg).toContain("motivFehler(anfrage)");
  });

  it("③ AVEC `fahrzeugId`, le verrou TÜV refuse avec le mot exact de la fiche", async () => {
    const m = await motif(demande({ fahrzeugId: FZ.id }));
    expect(m).toBeTruthy();
    expect(m).toContain(PLAQUE);
    expect(m).toMatch(/TÜV abgelaufen seit/);
    expect(m).toMatch(/Kraftstoff-Anfrage nicht möglich/);
    expect((await journal()).length).toBe(0);                        // rien n'est entré
  });

  it("④ avec la SEULE plaque, la porte accepte — et l'écran, lui, passe l'identifiant", async () => {
    expect(await motif(demande({ kennzeichen: PLAQUE }))).toBe(null);
    // le verrou n'a rien à juger sans identifiant, et il le dit
    expect(readFileSync(KRAFTSTOFF, "utf8")).toContain("if (!fzId) return null;");
    expect(readFileSync(KRAFTSTOFF, "utf8")).toContain("const t = await tuevSperreVon(anfrage && anfrage.fahrzeugId);");
    // le vrai appelant, lui, le passe : la production est servie
    expect(readFileSync(ECRAN, "utf8")).toContain("fahrzeugId: entwurf.fahrzeugId");
  });
});
