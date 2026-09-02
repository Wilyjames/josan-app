// ------------------------------------------------------------
//  DÉFAUTS n°405, n°417, n°420 (K-0263, 29.08) — R12, LA RÉPÉTITION ET LA TRACE.
//
//    n°405  Deux sessions assignent le MÊME véhicule libre à deux Mitarbeiter
//           à 2 ms d'écart : les deux reçoivent « Zuordnung gespeichert ». La
//           seconde écriture (collision CAS puis reprise sur état frais)
//           recouvrait la première sans un mot. Le perdant est désormais
//           PRÉVENU : l'écran dit ce qu'il a vu (erwartetMaId), et si le
//           véhicule a changé de mains entre temps, on refuse en nommant.
//    n°417  Fermer une période (retrait, nouvelle assignation) ne laissait
//           AUCUNE marque : l'Historie affichait, après le retrait, le même
//           « qui · quand » qu'avant. La fermeture porte beendetVon/beendetAm.
//    n°420  Deux clics « verbindlich unterschreiben » dans le même tour de
//           pile → DEUX protokolle. `busy` est un état React, posé après le
//           rendu ; la garde doit être synchrone (ref).
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { zuordnungenAktualisiert } from "../logic.js";
import { herkunftText } from "../../../lib/herkunft.js";

const SHEET = readFileSync(new URL("../components/FahrzeugProtokollSheet.jsx", import.meta.url), "utf8");
const BEREICH = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°417 — la fermeture d'une période laisse sa marque", () => {
  it("① UNIT — fermer par retrait ou par nouvelle assignation écrit beendetVon / beendetAm", () => {
    const offen = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Storno", zugeordnetVon: "Administrator", zugeordnetAm: "2026-08-29T08:00:00.000Z", von: "2026-08-29T08:00:00.000Z", bis: null }];
    const zu = zuordnungenAktualisiert(offen, { id: "z2", fahrzeugId: "f1", mitarbeiterId: null, mitarbeiterName: null, zugeordnetVon: "Einsatzleiter", zugeordnetAm: "2026-08-29T12:00:00.000Z" }, "2026-08-29T12:00:00.000Z");
    const alt = zu.find((z) => z.id === "z1");
    expect(alt.bis).toBe("2026-08-29T12:00:00.000Z");
    expect(alt.beendetVon, "K-0263 : rien ne disait QUI avait fermé").toBe("Einsatzleiter");
    expect(alt.beendetAm).toBe("2026-08-29T12:00:00.000Z");
    expect(alt.zugeordnetVon, "l'origine reste intacte").toBe("Administrator");
  });

  it("② UNIT — herkunftText nomme la fermeture, après l'origine", () => {
    const rec = { zugeordnetVon: "Administrator", zugeordnetAm: "2026-08-29T08:00:00.000Z", beendetVon: "Einsatzleiter", beendetAm: "2026-08-29T12:00:00.000Z" };
    const t = herkunftText(rec);
    expect(t).toContain("Administrator");
    expect(t, "K-0263 : le libellé était STRICTEMENT le même avant et après le retrait").toContain("beendet: Einsatzleiter");
    expect(herkunftText({ zugeordnetVon: "Administrator", zugeordnetAm: "2026-08-29T08:00:00.000Z" }), "une période ouverte : comme avant").not.toContain("beendet");
  });

  it("③ KETTE — le retrait par le repository ferme avec l'acteur du geste", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-N417", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-417", { nummer: "B-417", klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-417", mitarbeiterName: "Storno", akteur: "Administrator" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: null, mitarbeiterName: null, akteur: "Einsatzleiter" });
    const u = await fuhrparkRepository.uebersicht();
    const geschlossen = u.zuordnungen.find((z) => z.fahrzeugId === f.id && z.mitarbeiterId === "ma-417");
    expect(geschlossen.bis).toBeTruthy();
    expect(geschlossen.beendetVon).toBe("Einsatzleiter");
    expect(BEREICH, "l'Historie lit herkunftText, qui porte la fermeture").toContain("herkunftText(z)");
  });
});

describe("n°405 — le perdant d'une course est prévenu, pas félicité", () => {
  it("④ KETTE — si le véhicule a changé de mains depuis ce que l'écran a vu, on refuse en nommant", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-N405", typ: "auto" });
    for (const id of ["ma-a", "ma-b"]) await fuhrparkRepository.fuehrerscheinSetzen(id, { nummer: "B-" + id, klassen: "B", gueltigBis: "2030-12-31" });
    // session B a gagné : le véhicule est à ma-b
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-b", mitarbeiterName: "Storno", akteur: "B" });
    // session A rejoue son geste sur état frais : elle avait VU un véhicule libre
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-a", mitarbeiterName: "Vollzeit", akteur: "A", erwartetMaId: null }))
      .rejects.toThrow(/inzwischen Storno zugeordnet/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId, "la première écriture tient").toBe("ma-b");
    // un geste qui a VU ma-b peut le remplacer
    const r = await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-a", mitarbeiterName: "Vollzeit", akteur: "A", erwartetMaId: "ma-b" });
    expect(r.mitarbeiterId).toBe("ma-a");
    // et un appelant qui ne dit rien garde le comportement d'avant
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "ma-b", mitarbeiterName: "Storno", akteur: "B" });
  });

  it("⑤ KETTE — l'écran transmet ce qu'il a vu", () => {
    expect(BEREICH).toContain("erwartetMaId: f.mitarbeiterId || null");
  });
});

describe("n°420 — une garde synchrone contre le double clic", () => {
  it("⑥ KETTE — le protokoll ne se signe qu'une fois par geste", () => {
    expect(SHEET).toContain("const laeuft = useRef(false);");
    expect(SHEET).toContain("if (laeuft.current) return;");
    expect(SHEET).toContain("laeuft.current = true;");
    expect(SHEET, "la garde se relâche toujours").toContain("finally { laeuft.current = false; setBusy(false); }");
  });
});
