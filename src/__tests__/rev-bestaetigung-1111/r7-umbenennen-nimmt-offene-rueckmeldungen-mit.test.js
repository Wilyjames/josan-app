// ============================================================
//  REVUE bestaetigung · 11.11.2026 · A1 (second audit).
//  Un retour WhatsApp « Ganze Woche bestätigt » attend dans la file ; la
//  Personalakte renomme le Mitarbeiter (cellules, conf2… suivent). Valider
//  ensuite le retour n'appliquait AUCUNE Schicht : il nommait l'ancien nom,
//  que plus aucune cellule ne porte. Joué sur le magasin (démo = le repli
//  client du renommage, App.jsx `imClient`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { rueckRepository, RUECK_KEY, FAELLE_KEY, ERINNER_KEY } from "../../modules/bestaetigung/repository.js";
import { bestaetigungNamenRepository } from "../../modules/bestaetigung/namenUmhaengen.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";

const TAG = "12.10-18.10.26";
function woche(name) {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2030, 9, 14), blocks: [b] };
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

describe("A1 · le renommage emporte les retours en attente", () => {
  it("retour ouvert, renommage, validation → la Schicht du nom neuf est confirmée", async () => {
    const r = neueRueckmeldung({ tag: TAG, name: "Ana Alt", umfang: "woche", antwort: "bestaetigt", quelle: "whatsapp", erfasstVon: "Dispo" });
    const zu = neueRueckmeldung({ tag: TAG, name: "Ana Alt", umfang: "woche", antwort: "abgelehnt", grund: "x", quelle: "whatsapp", erfasstVon: "Dispo" });
    MEM[RUECK_KEY] = [r, { ...zu, st: "verworfen" }];
    await bestaetigungNamenRepository.umhaengen("Ana Alt", "Ana Neu");
    expect(MEM[RUECK_KEY][0]).toMatchObject({ name: "Ana Neu", name_vorher: "Ana Alt" });
    expect(MEM[RUECK_KEY][1].name).toBe("Ana Alt");                  // un dossier décidé ne se réécrit pas
    const v = await rueckRepository.validieren({ id: r.id, week: woche("Ana Neu"), entschiedenVon: "Dispo" });
    expect(v.angewendet).toEqual(["b0:t2:p0"]);
  });

  it("F30 · le cas ouvert prend le nom neuf (le clos non) ; la relance est recopiée sous le nom neuf", async () => {
    MEM[FAELLE_KEY] = [{ id: "f1", tag: TAG, name: "Ana Alt", status: "offen" }, { id: "f2", tag: TAG, name: "Ana Alt", status: "entschieden" }];
    MEM[ERINNER_KEY] = { [`${TAG}_ana alt`]: ["2026-10-12T08:00:00.000Z"] };
    await bestaetigungNamenRepository.umhaengen("Ana Alt", "Ana Neu");
    expect(MEM[FAELLE_KEY].map((f) => f.name)).toEqual(["Ana Neu", "Ana Alt"]);
    expect(MEM[FAELLE_KEY][0].name_vorher).toBe("Ana Alt");
    expect(MEM[ERINNER_KEY][`${TAG}_ana neu`]).toEqual(["2026-10-12T08:00:00.000Z"]);
    expect(MEM[ERINNER_KEY][`${TAG}_ana alt`]).toEqual(["2026-10-12T08:00:00.000Z"]);
  });
});
