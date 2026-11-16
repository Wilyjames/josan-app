// P020-F2 (repris du parcours 020, verdi par ablage.js#nachfuehren) : le Verlauf (« wer hat was getan ») attribue au profil connecté les documents que le
// planFolger fait naître SANS GESTE au chargement du plan — à verdir par la correction dans
// src/lib/dokument/ablage.js (nachfuehren, branche « angelegt » : dokumentSpur sans `wer` quand ohneGeste).
//
// PARCOURS 020 (Teamleiter, 11.11.2026), monde de banc local : connexion du Teamleiter, AUCUN geste,
// ouverture de Protokoll & Archiv › Verlauf → quatre lignes « Ausgangsdokument erzeugt · 👤 P-Rolle-Teamleiter ·
// Teamleiter » (LNW-INFRAGO, LNW-FWD, baustellen-checkliste ×2) à l'heure de la connexion. L'homme n'a rien
// créé ; la machine l'a fait. Le précédent de la maison : un fait automatique porte son acteur machine
// (« Automatische Prüfung », modules/unterkunft/pruefung.js:341 PRUEFUNG_AKTEUR).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSeriell } from "../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../lib/verlauf.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";

const journalFertig = async () => { await sSeriell(EVENTLOG_KEY, async () => null); await sSeriell(EVENTLOG_KEY, async () => null); };
const journal = async () => { await journalFertig(); return sGet(EVENTLOG_KEY, []); };
const auftrag = { vorlage: "checkliste", baustelle: "p020-k1", akte: "A-P020-1", felder: { a: "1" }, von: "Wochenplan" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Tara Probe", drole: "teamleiter" });   // personne inventée
});

describe("PARCOURS 020 · une naissance sans geste n'est pas signée du nom de l'homme connecté", () => {
  it("planFolger (ohneGeste) : la ligne « ausgangsdokument_erzeugt » ne porte pas le Teamleiter comme acteur", async () => {
    const r = await dokumentAblage.nachfuehren({ ...auftrag, ohneGeste: true, nurGeburt: true }, { gebuendelt: true });
    expect(r.art).toBe("angelegt");
    const z = (await journal()).filter((e) => e.aktion === "ausgangsdokument_erzeugt");
    expect(z.length).toBe(1);
    expect(String(z[0].akteur)).not.toMatch(/Tara Probe/);
    expect(z[0].akteur, "la machine se nomme, comme « Automatische Prüfung »").toBe("Wochenplan (automatisch)");
    expect(z[0].rolle || null, "aucun rôle d'homme prêté à la machine").toBeNull();
  });
  it("la naissance sans geste reste AU Verlauf : aucune ligne retirée, seul l'auteur change", async () => {
    await dokumentAblage.nachfuehren({ ...auftrag, ohneGeste: true, nurGeburt: true }, { gebuendelt: true });
    await dokumentAblage.nachfuehren({ ...auftrag, baustelle: "p020-k2", akte: "A-P020-2", ohneGeste: true, nurGeburt: true }, { gebuendelt: true });
    expect((await journal()).filter((e) => e.aktion === "ausgangsdokument_erzeugt")).toHaveLength(2);
  });
  it("témoin : un GESTE (sans ohneGeste) reste signé de l'homme — inchangé", async () => {
    await dokumentAblage.nachfuehren(auftrag);
    const z = (await journal()).filter((e) => e.aktion === "ausgangsdokument_erzeugt");
    expect(String(z[0].akteur)).toMatch(/Tara Probe/);
  });
});
