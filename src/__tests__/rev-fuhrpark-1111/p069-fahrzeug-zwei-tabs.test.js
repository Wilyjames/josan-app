// REPRIS (rev-fuhrpark 11.11.2026, vert) — ROUGE VOULU à l origine : deux onglets ouvrent le même véhicule ; le second « Fahrzeug speichern » efface sans un mot ce que le premier vient d'enregistrer — à verdir par la correction dans src/modules/fuhrpark/repository.js (speichern) et FuhrparkBereich.jsx (le formulaire transmet la fiche telle qu'ouverte)
//
// Parcours 069 (Geschäftsführung · Fuhrpark › Fahrzeugliste), joué en local
// avec deux onglets du même compte (390 px et 1366 px) : onglet 1 « ✎
// Bearbeiten » → Bezeichnung « Caddy Tab1 » ; onglet 2 « ✎ Bearbeiten » →
// Eigener Verbrauch « 7 ». Onglet 1 « Fahrzeug speichern » (PATCH v2→v3, ✓),
// puis onglet 2 « Fahrzeug speichern » (PATCH v3→v4, « ✓ Fahrzeug
// gespeichert »). En base : name « VW Caddy », verbrauch 7 — la Bezeichnung
// de l'onglet 1 a disparu, sans message ni trace de conflit. Même chose pour
// un TÜV-Datum ou un statut « in Werkstatt » posé dans l'autre onglet.
// Cause : `speichern` recopie TOUS les champs du formulaire (`{ ...alt,
// ...felder }`), y compris ceux que l'utilisateur n'a pas touchés et qui
// portent l'état d'AVANT.
//
// Attendu (au choix de la correction) : seuls les champs changés depuis
// l'ouverture s'écrivent (fusion), OU le second enregistrement est refusé
// avec « inzwischen geändert — bitte neu laden ». Jamais l'effacement muet.
// Le banc transmet la fiche ouverte sous `vorher` (contrat proposé).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "P-GF Banc", rolle: "Geschäftsführung" }); });

const FORM = (f) => ({ id: f.id, kennzeichen: f.kennzeichen, name: f.name || "", typ: f.typ, verbrauch: f.verbrauch == null ? "" : String(f.verbrauch),
  tuevBis: f.tuevBis || "", status: f.status, notiz: f.notiz || "", adac: !!f.adac, adacNummer: f.adacNummer || "", adacBis: f.adacBis || "" });

describe("Parcours 069 · Fuhrpark — deux onglets, une fiche", () => {
  it("la Bezeichnung de l'onglet 1 survit à l'enregistrement de l'onglet 2 (ou l'onglet 2 est refusé)", async () => {
    const v = await fuhrparkRepository.speichern({ kennzeichen: "KA-JS 69", name: "VW Caddy", typ: "auto", verbrauch: "5.5", status: "verfuegbar" });
    const offen1 = FORM(v); const offen2 = FORM(v);   // les deux onglets ouvrent la même fiche
    await fuhrparkRepository.speichern({ ...offen1, name: "Caddy Tab1", vorher: offen1 });
    let fehler = null;
    try { await fuhrparkRepository.speichern({ ...offen2, verbrauch: "7", vorher: offen2 }); } catch (e) { fehler = e; }
    const S = await sGet(FUHRPARK_KEY, null);
    const f = S.fahrzeuge.find((x) => x.id === v.id);
    if (fehler) expect(String(fehler.message)).toMatch(/geändert|neu laden/i);
    else { expect(f.name, "la Bezeichnung de l'onglet 1 a été effacée").toBe("Caddy Tab1"); expect(f.verbrauch).toBe(7); }
  });

  it("témoin vert : un seul onglet change ce qu'il veut", async () => {
    const v = await fuhrparkRepository.speichern({ kennzeichen: "KA-JS 70", name: "Bus", typ: "bus", status: "verfuegbar" });
    await fuhrparkRepository.speichern({ ...FORM(v), name: "Bus neu", vorher: FORM(v) });
    expect((await sGet(FUHRPARK_KEY, null)).fahrzeuge.find((x) => x.id === v.id).name).toBe("Bus neu");
  });
});
