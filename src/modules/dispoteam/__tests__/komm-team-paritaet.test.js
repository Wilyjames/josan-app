// 09.11.2026 · KOMM-11 — AUDIT DE PARITÉ d'A : KommTeam refait ce que faisaient DispoTeamPanel / DispoGruppe / TeamGruppen, sur le
// même chemin serveur. Le rendu est mesuré par scripts/maquette/komm-team-paritaet.mjs ; ici, ce que le monde de démo n'exerce pas
// (écouter une Sprachnachricht, « Als Aufgabe übernehmen » d'une Empfehlung reçue) et les chemins serveur.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const teile = readFileSync("src/modules/dispoteam/komm/kommTeile.jsx", "utf8");

describe("KOMM-11 · parité KommTeam", () => {
  it("Sprachnachricht et pièce jointe : les composants d'APRÈS-A (KommAudio, KommAnhang) sont montés dans KommTeam", () => {
    expect(t).toContain("{!hat && onAudio ? <KommAudioAufnahme onAufnahme={onAudio} /> : ");
    expect(t).toContain("<KommAnhang dateiId={m.roh && m.roh.dateiId}");
    expect(t).toContain("<KommAudioBlase audio={m.roh.audio} />");
    expect(t).toContain("const onAudio = nurLesen ? null : kommAudioSender({");
    expect(teile).not.toContain("export function DokAnhang");
  });
  it("Lesebestätigung : le drapeau part au serveur des groupes, seulement si le groupe le permet", () => {
    expect(t).toContain("gruppenServer.senden(gId, stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend], neueGruppenNachrichtId), t, !!best && darfBestaetigungVerlangen(");   // audit2 F1 : l'id suit la rédaction (rejeu), le drapeau reste le 4e argument
    expect(t).not.toMatch(/gruppenServer\.senden\(gId, [^;]*?, t, false\)/);
  });
  it("répondre en citant, retirer avec motif, « Als Aufgabe übernehmen »", () => {
    expect((t.match(/zitat: zitat \|\| null/g) || []).length).toBe(2);   // Ganzes Team et fil 1:1 (le texte) ; l'audio part sans citation
    expect(t).not.toMatch(/zitat: null, bezug/);
    expect(t).toContain("dispoNachrichtenRepository.zuruecknehmen(m.id, { email: ich.email, kontoId: ich.kontoId }, { grund })");
    expect(t).toContain("koordinationRepository.todoSpeichern(await mitFrist(empfehlungAlsAufgabe(m,");
    expect(t).toContain("dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id)");
    expect(t).toMatch(/m\.roh\.art === "empfehlung" && !\(m\.roh\.aufgabe && m\.roh\.aufgabe\.id\)/);
  });
  it("GÊNES : heure choisie (Aufgabe, Erinnerung), Erinnerung « für mich » (comme DispoTeamPanel), Verweis ouvrable", () => {
    expect(t).toContain('faellig: art === "aufgabe" ? faelligAus(due, jetzt) + "T" + (zeit || "23:59") : ""');
    expect(t).toContain('sichtbarAb: art === "erinnerung" ? erinnerungAb(due, zeit, jetzt) : ""');   // 11.11 (audit C6) : même heure par défaut (08:00, d9-erinnern-aufgaben-freitag), « Freitag » déjà passé = le vendredi suivant
    expect(t).toContain('an: art === "erinnerung" && fuerMich ? [{ email: ich.email, id: ich.kontoId }] : [{ email: kollege.email, id: kollege.id }]');
    expect(t).toContain('kontext: art === "erinnerung" && fuerMich ? kollege.email : ""');
    expect(teile).toContain("const r = verweisAufloesen(v, quellen || {}) || {};");
    expect(teile).toContain("if (r.ziel) verweisOeffnen(r.ziel);");
    expect(t).not.toContain('<span className="refcard">');
  });
});
