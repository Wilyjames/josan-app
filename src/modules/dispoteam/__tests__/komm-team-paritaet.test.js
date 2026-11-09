// 09.11.2026 · KOMM-11 — AUDIT DE PARITÉ d'A : KommTeam refait ce que faisaient DispoTeamPanel / DispoGruppe / TeamGruppen, sur le
// même chemin serveur. Le rendu est mesuré par scripts/maquette/komm-team-paritaet.mjs ; ici, ce que le monde de démo n'exerce pas
// (écouter une Sprachnachricht, « Als Aufgabe übernehmen » d'une Empfehlung reçue) et les chemins serveur.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const teile = readFileSync("src/modules/dispoteam/komm/kommTeile.jsx", "utf8");

describe("KOMM-11 · parité KommTeam", () => {
  it("Sprachnachricht : enregistrer (AudioAufnahme) et écouter (AudioBlase), mêmes dépôts que l'ancien", () => {
    expect(t).toContain('import("../audio/AudioAufnahme.jsx")');
    expect(t).toContain('<AudioBlase audio={m.roh.audio} tt={tt} />');
    expect(t).toMatch(/audioSpeichern\(aufnahme\.blob, aufnahme\)/);
    expect(t).toMatch(/dispoGruppeRepository\.senden\(meinIch, neueId\(\), \{ text: a\.text, art: a\.art, audio: a\.audio/);
    expect(t).toMatch(/dispoNachrichtenRepository\.senden\(\{ id: neueId\(\)[^}]*\}, vonName: ich\.name, an: \[\{ email: kollege\.email, id: kollege\.id \}\], text: a\.text, art: a\.art, audio: a\.audio/);
  });
  it("pièce jointe reçue : un bouton qui ouvre DateiVorschau (getFile)", () => {
    expect(teile).toMatch(/<button type="button" className="doc" onClick=\{auf\}/);
    expect(teile).toContain("await getFile(datei.id)");
    expect(teile).toContain("<DateiVorschau file={offen}");
    expect(t).toContain("{ id: m.dateiId, name: m.dateiName");
  });
  it("Lesebestätigung : le drapeau part au serveur des groupes, seulement si le groupe le permet", () => {
    expect(t).toContain("gruppenServer.senden(gId, neueGruppenNachrichtId(), t, !!best && darfBestaetigungVerlangen(");
    expect(t).not.toContain("gruppenServer.senden(gId, neueGruppenNachrichtId(), t, false)");
  });
  it("répondre en citant, retirer avec motif, « Als Aufgabe übernehmen »", () => {
    expect((t.match(/zitat: zitat \|\| null/g) || []).length).toBe(2);   // Ganzes Team et fil 1:1 (le texte) ; l'audio part sans citation
    expect(t).not.toMatch(/zitat: null, bezug/);
    expect(t).toContain("dispoNachrichtenRepository.zuruecknehmen(m.id, { email: ich.email, kontoId: ich.kontoId }, { grund })");
    expect(t).toContain("koordinationRepository.todoSpeichern(empfehlungAlsAufgabe(m,");
    expect(t).toContain("dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id)");
    expect(t).toMatch(/m\.roh\.art === "empfehlung" && !\(m\.roh\.aufgabe && m\.roh\.aufgabe\.id\)/);
  });
  it("GÊNES : heure choisie (Aufgabe, Erinnerung), Erinnerung « für mich » (comme DispoTeamPanel), Verweis ouvrable", () => {
    expect(t).toContain('faellig: art === "aufgabe" ? faelligAus(due, jetzt) + "T" + (zeit || "23:59") : ""');
    expect(t).toContain('sichtbarAb: art === "erinnerung" ? faelligAus(due, jetzt) + "T" + (zeit || "08:00") : ""');
    expect(t).toContain('an: art === "erinnerung" && fuerMich ? [{ email: ich.email, id: ich.kontoId }] : [{ email: kollege.email, id: kollege.id }]');
    expect(t).toContain('kontext: art === "erinnerung" && fuerMich ? kollege.email : ""');
    expect(teile).toContain("const r = verweisAufloesen(v, quellen || {}) || {};");
    expect(teile).toContain("if (r.ziel) verweisOeffnen(r.ziel);");
    expect(t).not.toContain('<span className="refcard">');
  });
});
