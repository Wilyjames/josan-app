// AUDIT (lecture seule, 06.11.2026) — la cloche « Stellungnahme beantwortet »
// doit aller au profil qui a DEMANDÉ la Stellungnahme (`erstelltVon`).
// Depuis le téléphone, le Mitarbeiter lit state:notation par sa projection
// serveur (app_state_eigen_spec 20261027040100 : eigen_felder = id, betreff,
// baustelle, createdAt, status, verursacher, antworten — SANS erstelltVon ;
// forme exacte vérifiée par src/__tests__/w4/rls-lesen-pglite.test.js l.189).
// On joue la vraie porte sur ce que son sGet lui rend. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSet } from "../../lib/storage.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const VOLL = { id: "st-1", betreff: "Absperrung offen gelassen", baustelle: "B-Test", text: "Bericht", status: "offen",
  verursacher: ["ma-1"], erstelltVon: "chefin", createdAt: "2026-11-02T08:00:00Z", antworten: {} };
// LOT notation-brett (07.11.2026, 20261107132500 ④) : la projection serveur garde désormais
// `erstelltVon` (le rôle Dispo qui a demandé) ; forme prouvée en PGlite par
// notation-ma-vorschlag-legitim-pglite.test.js L6. Avant : sans erstelltVon → A1 rouge.
const PROJEKTION_MA = { id: "st-1", betreff: VOLL.betreff, baustelle: VOLL.baustelle, createdAt: VOLL.createdAt,
  status: "offen", verursacher: ["ma-1"], antworten: {}, erstelltVon: "chefin" };
const ziel = async () => (await notificationsRepository.meldungenVomTyp(["stellungnahme_beantwortet"])).map((n) => n.an);

describe("AUDIT notation · adresse de la cloche de retour", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
  afterEach(() => setDemo(false));

  it("témoin : répondue depuis l'écran Dispo (valeur entière), la cloche va à dispo:chefin", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [VOLL], notenVorschlaege: [], regeln: null });
    await notationRepository.stellungnahmeAntworten({ id: "st-1", mitarbeiterId: "ma-1", text: "Ich war nicht dort." });
    expect(await ziel()).toEqual(["dispo:chefin"]);
  });

  it("A1 répondue depuis le TÉLÉPHONE (projection MA), la cloche va aussi à dispo:chefin", async () => {
    await sSet(NOTATION_KEY, { stellungnahmen: [PROJEKTION_MA], notenVorschlaege: [], regeln: null });
    await notationRepository.stellungnahmeAntworten({ id: "st-1", mitarbeiterId: "ma-1", text: "Ich war nicht dort." });
    expect(await ziel()).toEqual(["dispo:chefin"]);
  });
});
