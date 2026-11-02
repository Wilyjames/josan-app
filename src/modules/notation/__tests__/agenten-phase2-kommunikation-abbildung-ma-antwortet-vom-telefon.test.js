// ============================================================
//  05.09.2026 — ÉCART D'ABBILDUNG : « LE MITARBEITER RÉPOND À UNE
//  STELLUNGNAHME DEPUIS SON TÉLÉPHONE — écran côté MA, `stellungnahmeAntworten`,
//  SANS CHARGER LE MAGASIN DES NOTES CHEZ LUI » (Wortlaut n°32, n°205, S65).
//
//  CE QUI ÉTAIT MESURÉ. La porte d'écriture existait depuis le matin (S65) et
//  n'avait qu'UN appelant : `StellungnahmeBereich`, l'écran de la DISPOSITION.
//  Autrement dit, l'homme dictait sa version des faits à celui-là même qui
//  allait le noter. Le tableau d'impact de S65 attend pourtant la cellule
//  « Stellungnahme : statut offen → erledigt, réponse en pl » sur l'écran
//  MITARBEITER — elle n'était pas seulement non lue, elle était impossible :
//  aucun écran n'existait de ce côté-là.
//
//  LA DIFFICULTÉ RÉELLE, ET LA RAISON DE LA PORTE NEUVE. Lui donner
//  `uebersicht()` aurait été le chemin court — et la faute exacte que le n°32
//  nomme : cette porte rend les points de note de la MAISON ENTIÈRE, les
//  Schuldfragen et le barème. « L'écran n'en affichera qu'une part » ne répond
//  rien : ce qui arrive dans le navigateur d'un homme est ce qu'il possède.
//  D'où `meineStellungnahmen(maId)` — une lecture étroite, et un hook à clef
//  de cache séparée.
//
//  Ce banc joue les DEUX faces : la porte (magasin en mémoire) et le câblage
//  (le texte des sources, là où la preuve EST le câblage).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (p) => fs.readFileSync(path.resolve(HIER, p), "utf8");

const TOMASZ = "ma-p-kette-abb-tomasz";
const MAREK = "ma-p-kette-abb-marek";
const FREMDER = "ma-p-kette-abb-ayse";
// « Pociąg z Hanau odwołany, następny o 7:10 » — sa langue, ses mots.
const TEXT_PL = "Pociąg z Hanau odwołany, następny o 7:10";

const affaire = (verursacher = [TOMASZ, MAREK]) =>
  notationRepository.stellungnahmeSpeichern({
    baustelle: "P-4103 Frankfurt Ost Gleis 7",
    betreff: "Verspätung 38 Min am 21.09.2026 — bitte Stellung nehmen",
    text: "Kunde hat sich beschwert; Marek war ebenfalls eingeteilt.",
    verursacher, erstelltVon: "einsatzleiter",
  });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  meldungen.clear();
  setVerlaufAkteur({ name: "Nina Brandt", rolle: "einsatzleiter" });
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — LA PORTE ÉTROITE : CE QU'IL VOIT, ET CE QU'IL NE VOIT PAS.
// ---------------------------------------------------------------
describe("ABBILDUNG ① — il voit SON affaire, et rien de la maison", () => {
  it("l'affaire où il est nommé lui parvient — objet, chantier, date", async () => {
    const s = await affaire();
    const [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    expect(m.id).toBe(s.id);
    expect(m.betreff).toContain("Verspätung 38 Min");
    expect(m.baustelle).toBe("P-4103 Frankfurt Ost Gleis 7");
    expect(m.angefragtAm).toBeTruthy();
    expect(m.beantwortet, "on attend encore sa version").toBe(false);
    expect(m.antwort).toBeNull();
  });

  it("WORTLAUT n°32 — AUCUN champ interdit ne franchit la porte", async () => {
    await affaire();
    const [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    // Les AUTRES noms de l'affaire ne le regardent pas…
    expect(m).not.toHaveProperty("verursacher");
    // …la Schuldfrage non plus (elle se tranche sans lui, et il l'apprend
    // par la cloche d'issue, jamais par une lecture de dossier)…
    expect(m).not.toHaveProperty("schuldfrage");
    // …et surtout AUCUN chiffre : ni delta, ni note, ni barème.
    expect(m).not.toHaveProperty("delta");
    expect(m).not.toHaveProperty("bewertungEreignisse");
    expect(m).not.toHaveProperty("regeln");
    // Le récit de la Disposition parle de tiers : il reste dehors.
    expect(m).not.toHaveProperty("text");
    expect(JSON.stringify(m), "le nom du collègue ne voyage pas").not.toContain(MAREK);
    expect(Object.keys(m).sort()).toEqual(
      ["angefragtAm", "antwort", "baustelle", "beantwortet", "betreff", "id", "status"]);
  });

  it("un homme qui n'est PAS nommé n'apprend même pas que l'affaire existe", async () => {
    await affaire();
    expect(await notationRepository.meineStellungnahmen(FREMDER)).toEqual([]);
    // Le refus par ABSENCE, pas par message : sans id, rien non plus.
    expect(await notationRepository.meineStellungnahmen("")).toEqual([]);
    expect(await notationRepository.meineStellungnahmen(null)).toEqual([]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — IL RÉPOND, ET SA RÉPONSE ENTRE DANS L'AFFAIRE.
// ---------------------------------------------------------------
describe("ABBILDUNG ② — le chemin complet, depuis le téléphone", () => {
  it("il écrit en pl : le texte, sa langue et sa date rentrent au dossier", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl", wer: TOMASZ });
    const [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    expect(m.beantwortet).toBe(true);
    expect(m.antwort.text, "on ne réécrit pas les mots d'un homme").toBe(TEXT_PL);
    expect(m.antwort.sprache).toBe("pl");
    expect(m.antwort.beantwortetAm).toBeTruthy();
  });

  it("l'affaire reste OUVERTE tant que Marek n'a pas parlé — puis se ferme", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: TOMASZ, text: TEXT_PL, sprache: "pl", wer: TOMASZ });
    let [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    expect(m.status, "une affaire à deux hommes n'est pas close par le premier")
      .toBe("offen");
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: MAREK, text: "Ich war pünktlich vor Ort.", wer: MAREK });
    [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    expect(m.status, "plus personne n'est attendu").toBe("erledigt");
  });

  it("il ne peut répondre QUE dans une affaire où il est nommé", async () => {
    const s = await affaire([TOMASZ]);
    await expect(notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: FREMDER, text: "…", wer: FREMDER })).rejects.toThrow();
  });

  it("SA vue ne montre jamais la réponse de l'autre", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({
      id: s.id, mitarbeiterId: MAREK, text: "Ich war pünktlich vor Ort.", wer: MAREK });
    const [m] = await notationRepository.meineStellungnahmen(TOMASZ);
    expect(m.beantwortet, "lui n'a toujours rien dit").toBe(false);
    expect(m.antwort).toBeNull();
    expect(JSON.stringify(m)).not.toContain("pünktlich vor Ort");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — LE CÂBLAGE : L'ÉCRAN EXISTE, ET IL NE CHARGE PAS LES NOTES.
// ---------------------------------------------------------------
describe("ABBILDUNG ③ — un écran, et le magasin des notes reste chez la Dispo", () => {
  const SCHIRM = lies("../components/MaStellungnahme.jsx");
  const HOOKS = lies("../hooks.js");
  const INDEX = lies("../index.js");
  const APP = fs.readFileSync(path.resolve(HIER, "../../../legacy/App.jsx"), "utf8");

  /** Le CODE seul. Les commentaires de ce dépôt nomment volontiers ce qu'ils
   *  refusent (« il n'emprunte PAS `useNotation` ») : les laisser au balayage
   *  ferait rougir l'explication au lieu du câblage. */
  const nurCode = (s) => s
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/[\s\S]*$/, "$1")).join("\n");

  it("l'écran du téléphone existe et passe par la lecture ÉTROITE", () => {
    expect(SCHIRM).toContain("useMeineStellungnahmen(me && me.id)");
    expect(SCHIRM, "il envoie sa réponse par la porte du hook")
      .toContain("st.antworten({ id, mitarbeiterId: me.id, text");
    expect(HOOKS, "…et le hook, par la porte de S65")
      .toContain("notationRepository.stellungnahmeAntworten(a)");
  });

  it("LE POINT DE LA DÉCISION : il n'emprunte NI `useNotation` NI `uebersicht`", () => {
    // C'est ici que se joue le n°32 : la moindre de ces trois lignes ferait
    // descendre les points de note de la maison entière dans son navigateur.
    const code = nurCode(SCHIRM);
    expect(code, "le hook de la Dispo ne descend pas sur le téléphone")
      .not.toMatch(/\buseNotation\b/);
    expect(code, "…ni la lecture large").not.toMatch(/\buebersicht\b/);
    expect(code, "il ne parle même pas au dépôt en direct")
      .not.toMatch(/\bnotationRepository\b/);
  });

  it("le hook a sa PROPRE clef de cache — le magasin large n'y entre pas", () => {
    expect(HOOKS).toContain('queryKey: ["notation", "meine", mitarbeiterId || ""]');
    // …et il partage le préfixe, pour que sa réponse apparaisse aussitôt.
    expect(HOOKS).toMatch(/invalidateQueries\(\{ queryKey: \["notation"\] \}\)/);
    // Sans `enabled`, un écran sans identité interrogerait quand même.
    expect(HOOKS).toContain("enabled: !!mitarbeiterId");
  });

  it("la porte étroite est déclarée en LECTURE PURE (pas de file d'écriture)", () => {
    const REPO = lies("../repository.js");
    expect(REPO).toContain('nurLesen: ["uebersicht", "meineStellungnahmen"]');
  });

  it("l'écran est rendu LÀ OÙ LA CLOCHE MÈNE — pas sur un onglet inventé", () => {
    // n°205 : la demande atterrit sur `{ tab:"antr", modal:"gespraech" }`.
    // La carte vit donc sur cet onglet-là : une cloche qui ouvre un écran où
    // rien ne répond ne vaut pas mieux que pas de cloche.
    const REPO = lies("../repository.js");
    expect(REPO).toContain('ziel: { tab: "antr", modal: "gespraech" }');
    expect(APP).toContain('{tab==="antr"&&<MaStellungnahme me={me}');
    expect(INDEX).toContain("MaStellungnahme");
  });
});
