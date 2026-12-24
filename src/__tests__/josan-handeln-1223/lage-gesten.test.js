// S2 24.12 — les deux boutons de la Lage dits à Wily : le Dossier d'une chose s'ouvre, « Später » la remet à demain matin et se reprend. Rien de vrai : une liste inventée, un magasin en mémoire.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const lager = new Map(); const sp = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => { lager.set(k, String(v)); }, removeItem: (k) => { lager.delete(k); } };
vi.mock("../../modules/smart/speicher.js", async (o) => ({ ...(await o()), geraeteSpeicher: () => sp }));
const e = (id, was, wo) => ({ id, was, wo, wann: "Montag", ids: [id], spaeter: [{ id, stand: null, anzahl: 1, schwere: "gelb" }] });
const LAGE = { gelesen: true, eintraege: [e("f1", "Leistungsnachweis fehlt", "Musterstadt Gbf"), e("f2", "Schicht ohne Person", "Beispielhausen Bf")], danach: [e("f3", "Leistungsnachweis fehlt", "Probeheim Strecke")] };
vi.mock("../../modules/smart/lageListe.js", async (o) => ({ ...(await o()), lageListe: () => LAGE }));
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { dossierKurz, lageWahl } = await import("../../modules/assistent/voll1224/lageGesten.js"); const A = await import("../../lib/smart/aufschub.js");
beforeEach(() => { lager.clear(); LAGE.gelesen = true; schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); }); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, el = { drole: "einsatzleiter", person: { name: "Eva Test" } };
const karte = async (s, kontext = el) => { const b = bueroBefehl(s, { welt, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt, kontext, jetzt: JETZT }); };
const halt = (k) => k.pruefungen.at(-1).text;

describe("le Dossier d'une chose de la Lage", () => {
  it("« Leg ein Dossier an zu Musterstadt » ouvre le Dossier de cette chose ; « Mach daraus ein Dossier » demande laquelle", () => {
    expect(dossierKurz("Leg ein Dossier an zu Musterstadt", el).oeffne).toEqual({ dossierId: "f1" });
    expect(dossierKurz("Öffne das Dossier zur Schicht ohne Person.", el).oeffne).toEqual({ dossierId: "f2" });
    const f = dossierKurz("Mach daraus ein Dossier", el).frage; expect(f).toContain("Zu welcher Sache?"); expect(f).toContain("1. Leistungsnachweis fehlt · Musterstadt Gbf · Montag"); expect(f).toContain("Sag zum Beispiel: Leg ein Dossier an zu Nummer 1"); expect(dossierKurz("Leg ein Dossier an zu Nummer 2", el).oeffne).toEqual({ dossierId: "f2" });
    const g = dossierKurz("Leg ein Dossier an zum Leistungsnachweis", el).frage; expect(g).toContain("Sag zum Beispiel: Leg ein Dossier an zu Leistungsnachweis, Nummer 1"); expect(dossierKurz("Leg ein Dossier an zu Leistungsnachweis, Nummer 2", el).oeffne).toEqual({ dossierId: "f3" });
  });
  it("deux choses du même mot : Wily demande ; un mot inconnu : il dit ce qui est là ; Lage non lue : il le dit ; le Mitarbeiter et une autre phrase : rien", () => {
    expect(dossierKurz("Leg ein Dossier an zum Leistungsnachweis", el).frage).toContain("Zu welcher Sache? 1. Leistungsnachweis fehlt · Musterstadt Gbf");
    expect(dossierKurz("Leg ein Dossier an zu Hintertupfingen", el).frage).toContain("Dazu steht nichts in deiner Lage.");
    LAGE.gelesen = false; expect(dossierKurz("Leg ein Dossier an zu Musterstadt", el).frage).toContain("nicht gelesen"); LAGE.gelesen = true;
    expect(dossierKurz("Leg ein Dossier an zu Musterstadt", { drole: "mitarbeiter" })).toBeNull(); expect(dossierKurz("Leg ein Projekt an", el)).toBeNull();
    expect(lageWahl("", [LAGE.eintraege[0]]).eintrag.id).toBe("f1");
  });
});

describe("« Später »", () => {
  it("« Später: Beispielhausen » : la carte dit la chose, le Ja écrit le report du bouton, le retour l'enlève", async () => {
    const k = await karte("Später: Beispielhausen"); expect(k.blockiert).toBe(false); expect(k.entwurf.zeilen[0]).toEqual(["Sache", "Schicht ohne Person · Beispielhausen Bf · Montag"]);
    const T = mitBueroTueren({ gehZu: () => true }), s = k.auftrag.schritte[0]; const r = await T[s.porte](s.args); expect(r.ok).toBe(true);
    const l = A.aufschuebeLesen(sp); expect(l.map((x) => [x.id, x.art, x.wer])).toEqual([["f2", "vertagt", "Eva Test"]]);
    expect((await T.lageSpaeterZurueck({ ergebnis: r })).ok).toBe(true); expect(A.aufschuebeLesen(sp)).toEqual([]);
  });
  it("« Später: Leistungsnachweis, Nummer 2 » : le numéro de la liste montrée ; un numéro qui n'y est pas repose la question", async () => {
    expect((await karte("Später: Leistungsnachweis, Nummer 2")).entwurf.zeilen[0][1]).toContain("Probeheim Strecke"); expect(halt(await karte("Später: Leistungsnachweis, Nummer 9"))).toContain("Welche Sache soll warten?");
  });
  it("sans chose dite ou avec deux choses possibles : Wily demande laquelle, rien n'est écrit ; le Mitarbeiter n'a pas ce geste", async () => {
    expect(halt(await karte("Später: Leistungsnachweis"))).toContain("Welche Sache soll warten?"); expect(halt(await karte("Vertage den Bahnhof Nirgendwo"))).toContain("Dazu steht nichts in deiner Lage.");
    expect(A.aufschuebeLesen(sp)).toEqual([]); const b = bueroBefehl("Später: Beispielhausen", { welt, kontext: { drole: "mitarbeiter" }, jetzt: JETZT }); expect(b && b.geste && b.geste.id).not.toBe("lage-spaeter");
  });
});
