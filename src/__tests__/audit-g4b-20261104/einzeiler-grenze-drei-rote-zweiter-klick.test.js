// ============================================================
//  04.11.2026 — LES TROIS PORTES DU CORRECTIF `einzeilerEigen`, JOUÉES AU GESTE.
//
//  `hilfsFunktionen` (scripts/v10/gardes/gate-sweep.mjs) prêtait à une
//  constante d'une ligne le corps de la porte suivante. La borne corrigée
//  (AUD-GATE-SWEEP) a fait tomber des verts hérités ; ce banc joue pour de
//  vrai le second clic des trois portes concernées, au même endroit :
//   · nachfassen ⑦ — deux clics à quelques millisecondes (sans `jetzt`, comme
//     les écrans) : une seule relance, le second rend `wiederholung` et ne
//     sonne pas (fenêtre NACHFASS_DOPPELKLICK_MS) ;
//   · lehreSchreiben ⑧ — la même leçon deux fois : une seule au magasin ;
//   · aktenRepository.setzen ⑦ — le même registre deux fois : une seule
//     ligne de journal, aucune seconde écriture ; un registre qui change
//     s'écrit toujours.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { nachfassenRepository, nachfassGlockeLaeuten, NACHFASSEN_KEY } from "../../modules/audit/nachfassenRepository.js";
import { lehrenRepository, LEHREN_KEY } from "../../lib/erfahrung/repository.js";
import { aktenRepository } from "../../modules/projekte/repository.js";
import { AKTEN_KEY } from "../../lib/akte.js";

const lies = (k) => { const v = MEM[k]; return typeof v === "string" ? JSON.parse(v) : v; };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("einzeilerGrenze · le second clic, joué", () => {
  it("nachfassen ⑦ : deux clics coup sur coup (sans `jetzt`, comme les écrans) = une relance, une cloche", async () => {
    setVerlaufAkteur({ name: "Gerda Muster", rolle: "Qualitätsmanagement", drole: "qm" });
    const r1 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-EZ", werkstunden: 50 });
    expect(await nachfassGlockeLaeuten(r1)).toBe(true);
    await new Promise((ok) => setTimeout(ok, 5));      // une autre milliseconde : la garde à l'égalité exacte laissait passer
    const r2 = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-EZ", werkstunden: 50 });
    expect(r2.wiederholung, "le second clic est reconnu").toBe(true);
    expect(await nachfassGlockeLaeuten(r2), "il ne sonne pas").toBe(false);
    const e = Object.values(lies(NACHFASSEN_KEY).eintraege);
    expect(e).toHaveLength(1);
    expect(e[0].nummer, "le rang ne monte pas sur un double clic").toBe(1);
  });

  it("lehreSchreiben ⑧ : la même leçon deux fois = une seule au magasin", async () => {
    setVerlaufAkteur({ name: "Gerda Muster", rolle: "Teamleiter", drole: "teamleiter" });
    const eingabe = { text: "Vor dem Start klären, wer unterschreibt.", bereich: "ln",
      geltung: { kunde: "Musterbahn" }, quelle: { verlaufIds: ["v-1"] } };
    const a = await lehrenRepository.lehreSchreiben(eingabe);
    expect(a.neu, JSON.stringify(a)).toBe(true);
    const b = await lehrenRepository.lehreSchreiben(eingabe);
    expect(b.neu).toBe(false);
    expect(b.unveraendert).toBe(true);
    expect(lies(LEHREN_KEY)).toHaveLength(1);
  });

  it("aktenRepository.setzen ⑦ : le même registre deux fois = une écriture, une ligne de journal", async () => {
    setVerlaufAkteur({ name: "Paula Plan", rolle: "Projektmanager", drole: "projektmanager" });
    const register = { eintraege: [{ nummer: "AKTE-2026-0001", schluessel: ["a:a-4103"], baustelle: "Köln Süd" }],
      zaehler: { "akte|2026": 1 } };
    const r1 = await aktenRepository.setzen(register, { drole: "projektmanager", akteur: "Paula Plan" });
    expect(r1.eintraege).toHaveLength(1);
    const avant = JSON.stringify(lies(AKTEN_KEY));
    const r2 = await aktenRepository.setzen(register, { drole: "projektmanager", akteur: "Paula Plan" });
    expect(r2.eintraege).toEqual(r1.eintraege);
    expect(JSON.stringify(lies(AKTEN_KEY))).toBe(avant);
    const zeilen = (await verlaufListe("projekte")).filter((z) => z && z.aktion === "akten_register_gesetzt");
    expect(zeilen, "une seule ligne : le second clic ne se journalise pas").toHaveLength(1);
    // …et un registre qui CHANGE s'écrit toujours.
    await aktenRepository.setzen({ ...register, eintraege: [...register.eintraege,
      { nummer: "AKTE-2026-0002", schluessel: ["a:a-5120"], baustelle: "Bonn Hbf" }] },
    { drole: "projektmanager", akteur: "Paula Plan" });
    expect(lies(AKTEN_KEY).eintraege).toHaveLength(2);
  });
});
