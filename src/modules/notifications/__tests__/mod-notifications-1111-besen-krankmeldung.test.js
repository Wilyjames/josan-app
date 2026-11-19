// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DER BESEN NAHM DIE GLOCKE EINER
//  OFFENEN KRANKMELDUNG MIT.
//
//  « 🧹 Erledigte aufräumen » urteilt über die Familie `antrag:<id>` und fragt
//  dafür NUR das Buch der sonstigen Anträge (Vorschuss, Tausch). Dieselbe
//  Kennung tragen aber auch die Glocken der ABWESENHEITS-Anträge (App :
//  « Neu: Krankmeldung », kritisch, an die Einsatzleitung ; « Neu:
//  Urlaubsantrag » an Verwaltung, Lohn, Teamleiter, Chefin) — die stehen in
//  `state:antraege`. Dort sah der Besen nie nach : eine Krankmeldung von heute
//  früh, Status « eingereicht », galt als « Vorgang erledigt », und ihre
//  Glocke verschwand — endgültig, bei ALLEN Empfängern.
//  Erwartet : offen (unentschieden) bleibt ; eine genehmigte Krankmeldung
//  bleibt, solange der Mann krank ist ; entschieden und vorbei geht.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { berlinTag } from "../../../lib/dates.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { offeneFakten, aufraeumenAusfuehren } from "../aufraeumen.js";

const MASTER = { art: "dispo", drole: "master" };
const tagPlus = (n) => berlinTag(new Date(Date.now() + n * 86400000));
const glocke = (id, an, o = {}) => notificationsRepository.sende({ id, an, typ: "antrag_neu", prioritaet: "wichtig",
  titel: "Neu: Urlaubsantrag", text: "Arvid Brachfeld", ziel: { view: "antr" }, ...o });
const ids = async () => (await notificationsRepository.meldungenVomTyp()).map((n) => n.id).filter((x) => x.startsWith("antrag:")).sort();

afterEach(() => setVerlaufAkteur(null));
beforeEach(async () => {
  setVerlaufAkteur({ name: "Test", drole: "master" });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  for (const n of await notificationsRepository.list(MASTER)) await notificationsRepository.zurueckziehen(n.id);   // der Demo-Bestand stört hier nur
});

describe("🧹 und die Glocken der Abwesenheits-Anträge (state:antraege)", () => {
  it("Krankmeldung von heute, « eingereicht » : die kritische Glocke der Einsatzleitung BLEIBT", async () => {
    await sSet("state:antraege", [{ id: "a1762850000000", typ: "krank", name: "Sverre Morgental", status: "eingereicht", von: tagPlus(0), bis: tagPlus(2) }]);
    await glocke("antrag:a1762850000000", "dispo:einsatzleiter", { prioritaet: "kritisch", titel: "Neu: Krankmeldung" });
    expect((await offeneFakten()).fakten.has("antrag:a1762850000000")).toBe(true);
    const r = await aufraeumenAusfuehren(await notificationsRepository.list(MASTER));
    expect(r.entfernt).toEqual([]);
    expect(await ids()).toEqual(["antrag:a1762850000000"]);
  });
  it("Urlaubsantrag in Prüfung : alle vier Glocken (Verwaltung, Lohn, Teamleiter, Chefin) bleiben", async () => {
    await sSet("state:antraege", [{ id: "u7", typ: "urlaub", name: "Arvid Brachfeld", status: "in_pruefung", von: tagPlus(20), bis: tagPlus(25) }]);
    await glocke("antrag:u7", "dispo:verwaltung"); await glocke("antrag:u7:lohn", "dispo:lohn");
    await glocke("antrag:u7:teamleiter", "dispo:teamleiter"); await glocke("antrag:u7:chefin", "dispo:chefin");
    const r = await aufraeumenAusfuehren(await notificationsRepository.list(MASTER));
    expect(r.entfernt).toEqual([]);
    expect((await ids()).length).toBe(4);
  });
  it("genehmigte Krankmeldung, der Mann ist NOCH krank (Ersatz nötig) : bleibt ; ist sie vorbei : geht", async () => {
    await sSet("state:antraege", [
      { id: "k-laeuft", typ: "krank", name: "Sverre Morgental", status: "genehmigt", von: tagPlus(-1), bis: tagPlus(1) },
      { id: "k-vorbei", typ: "krank", name: "Joris Fernbach", status: "genehmigt", von: tagPlus(-9), bis: tagPlus(-7) }]);
    await glocke("antrag:k-laeuft", "dispo:einsatzleiter", { prioritaet: "kritisch", titel: "Neu: Krankmeldung" });
    await glocke("antrag:k-vorbei", "dispo:einsatzleiter", { prioritaet: "kritisch", titel: "Neu: Krankmeldung" });
    const r = await aufraeumenAusfuehren(await notificationsRepository.list(MASTER));
    expect(r.entfernt.map((x) => x.id)).toEqual(["antrag:k-vorbei"]);
    expect(await ids()).toEqual(["antrag:k-laeuft"]);
  });
  it("entschiedener Urlaub (genehmigt / abgelehnt) : der Vorgang ist erledigt, die Glocke geht — wie bisher", async () => {
    await sSet("state:antraege", [{ id: "u1", typ: "urlaub", name: "A", status: "genehmigt", von: tagPlus(20), bis: tagPlus(25) },
      { id: "u2", typ: "urlaub", name: "B", status: "abgelehnt", von: tagPlus(20), bis: tagPlus(25) }]);
    await glocke("antrag:u1", "dispo:verwaltung"); await glocke("antrag:u2", "dispo:verwaltung");
    const r = await aufraeumenAusfuehren(await notificationsRepository.list(MASTER));
    expect(r.entfernt.map((x) => x.id).sort()).toEqual(["antrag:u1", "antrag:u2"]);
  });
  it("ein unlesbares Abwesenheits-Buch : über `antrag:` wird NICHT geurteilt (nichts geht « für alle Fälle »)", async () => {
    await sSet("state:antraege", { kaputt: true });
    await glocke("antrag:a9", "dispo:einsatzleiter");
    const r = await aufraeumenAusfuehren(await notificationsRepository.list(MASTER));
    expect(r.entfernt).toEqual([]);
    expect(r.uebersprungen).toBe(1);
  });
});
