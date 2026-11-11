// ============================================================
//  PR-verw-c-08 (M2.p-verw-c, 11.11.2026) — ROUGE VOULU. Échéance perdue.
//  Fuhrpark › Fahrzeugliste › ✎ Bearbeiten, deux personnes (ou deux onglets) sur la même fiche.
//
//  ① A ouvre la fiche (TÜV 2026-12-01, « verfuegbar »).  ② B enregistre TÜV 2028-12-01 et statut « werkstatt ».
//  ③ A ne corrige que la Notiz et enregistre son formulaire de l'étape ①.
//  Obtenu : « ✓ Fahrzeug gespeichert », TÜV redevient 2026-12-01, statut « verfuegbar » ; le Verlauf écrit ce retour
//  comme une décision de A. Attendu : TÜV 2028-12-01 et « werkstatt » tiennent (ou refus « inzwischen geändert »).
//
//  Cause : src/modules/fuhrpark/repository.js:252-268 — `felder` recopie les 10 champs du formulaire, puis
//  `{ ...alt, ...felder }`. Brouillon : src/modules/fuhrpark/components/FuhrparkBereich.jsx:553 (`setForm({...x,…})`), :317 (`speichern({...f,…})`).
//  Même forme en édition d'un Ereignis : repository.js:660 (`{ ...alt, ...felder, ...zyklus }` : kosten, beschreibung).
//  À verdir : le formulaire envoie la base lue à l'ouverture (`basis`) ; la porte n'écrit que les champs changés
//  par rapport à cette base et refuse si le magasin diffère de la base sur un champ que le formulaire change.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("PR-verw-c-08 · fiche véhicule : le formulaire périmé annule le TÜV et le statut posés par l'autre", () => {
  it("A enregistre une Notiz depuis un formulaire ouvert AVANT la saisie de B : TÜV et statut de B tiennent", async () => {
    const x = await fuhrparkRepository.speichern({ kennzeichen: "GG-VC 108", name: "Transporter", typ: "bus", tuevBis: "2026-12-01", status: "verfuegbar", rolle: "fuhrpark" });
    const formA = { ...x, rolle: "fuhrpark" };                                                              // ①
    await fuhrparkRepository.speichern({ ...x, tuevBis: "2028-12-01", status: "werkstatt", rolle: "fuhrpark" }); // ②
    try { await fuhrparkRepository.speichern({ ...formA, notiz: "Winterreifen im Lager" }); } catch { /* un refus est vert */ }  // ③
    const f = (await fuhrparkRepository.liste()).find((v) => v.id === x.id);
    expect({ tuevBis: f.tuevBis, status: f.status }, "mesuré aujourd'hui : 2026-12-01, verfuegbar").toEqual({ tuevBis: "2028-12-01", status: "werkstatt" });
  });
});
