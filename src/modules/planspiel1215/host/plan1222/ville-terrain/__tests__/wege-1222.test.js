// PLANSPIEL 1222 · ville-terrain (K8) — le chemin de l'employé et du Sakra (données inventées).
import { describe, it, expect } from "vitest";
import { maKette } from "../../../../../maHeute/maKette.js";
import { mitarbeiterWeg, sakraWeg, wegText, NICHT_GELESEN } from "../wege.js";
import { fahnen, stationen, platzFuer } from "../karte.js";
import { zeilen } from "../wege.js";
import { montieren } from "../teil.js";
import { LOTS } from "../../compte4/tor.js";
import * as lot from "../../compte4/lots/ville-terrain.js";
import { VILLE_TERRAIN_SCHALTER, villeTerrainAn, VILLE_TERRAIN_NAMEN_SCHALTER, villeTerrainNamenAn } from "../schalter.js";

const SCHICHT = { datum: "2026-12-23", von: "07:00", ort: "Musterstadt", duFaehrst: false, mit: "Kollege A" };
const GUT = { schicht: SCHICHT, fahrt: null, fahrzeug: null, fuehrerschein: undefined, unterkunft: { name: "Haus 1", bis: "2026-12-24" }, material: [{ name: "Leuchte", menge: 2 }], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-22" };
const halt = (w, id) => w.halte.find((h) => h.id === id);

describe("la clé", () => {
  it("AUS par défaut ; seul « an » allume ; AUS : app rendu tel quel, rien de chargé ; le socle du compte 4 connaît le paquet", async () => {
    expect(VILLE_TERRAIN_SCHALTER).toBe("planspiel:ville_terrain_1222");
    expect(villeTerrainAn(() => false)).toBe(false); expect(villeTerrainAn(() => { throw new Error("x"); })).toBe(false);
    expect(VILLE_TERRAIN_NAMEN_SCHALTER).toBe("planspiel:ville_terrain_namen_1222"); expect(villeTerrainNamenAn(() => false)).toBe(false); expect(villeTerrainNamenAn((x) => x === "planspiel:ville_terrain_1222")).toBe(false);
    let geladen = 0; const app = {}, laden = async () => { geladen += 1; return { stadtMontieren: () => {} }; };
    expect(montieren(app, { an: () => false, laden })).toBe(app); await new Promise((r) => setTimeout(r)); expect(geladen).toBe(0);
    expect(montieren(app, { an: () => true, laden })).toBe(app); await new Promise((r) => setTimeout(r)); expect(geladen).toBe(1);
    expect(LOTS).toContain(lot); expect(lot.an()).toBe(false);
  });
});
describe("l'employé", () => {
  it("tout est prêt et confirmé : aucune action ; la Schicht est à venir ; chaque maillon a son lieu dans la ville", () => {
    const w = mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: true });
    expect(w.bereit).toBe(true); expect(w.naechste).toBeNull(); expect(w.titel).toBe("Alles bereit für Mi 23.12.");
    expect(w.halte.map((h) => h.ort)).toEqual(["g3", "bed.fahrt", "bed.unterkunft", "bed.material", "bed.person_regel", "g4"]); expect(halt(w, "arbeit").stand).toBe("kommt");
  });
  it("refusée : plus rien à confirmer, on attend la Planung ; unsicher : dit et à confirmer", () => {
    const n = mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false, antwort: "abgelehnt" }); expect(halt(n, "schicht").stand).toBe("abgelehnt"); expect(n.bereit).toBe(false); expect(n.naechste).toMatchObject({ verb: "Auf die Planung warten", warten: true }); expect(JSON.stringify(n)).not.toContain("bestätigen");
    const u = mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false, antwort: "pendeln" }); expect(halt(u, "schicht").wert).toContain("noch unsicher"); expect(u.naechste.verb).toBe("Schicht bestätigen");
  });
  it("une seule action : le maillon le plus grave passe avant la confirmation", () => {
    const kette = maKette({ ...GUT, schicht: { ...SCHICHT, duFaehrst: true }, fahrzeug: { kennzeichen: "XX-AB 1" }, fuehrerschein: { status: "abgelaufen" } });
    const w = mitarbeiterWeg({ kette, bestaetigt: false, meldung: { art: "offen", satz: "Bitte bestätige.", aktion: "Schicht bestätigen" } });
    expect(w.naechste).toMatchObject({ verb: "Neuen Führerschein vorzeigen", halt: "fahrt" }); expect(halt(w, "schicht").stand).toBe("offen"); expect(w.bereit).toBe(false);
  });
  it("Schicht geändert : l'action est de voir la modification ; pas confirmée : la confirmer ; à signer : signer", () => {
    expect(mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false, meldung: { art: "geaendert", satz: "s", aktion: "Änderung ansehen" } }).naechste).toMatchObject({ verb: "Änderung ansehen", halt: "schicht" });
    expect(mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false }).naechste).toMatchObject({ verb: "Schicht bestätigen", halt: "schicht" });
    expect(mitarbeiterWeg({ kette: maKette({ ...GUT, dokumente: { ablauf: [], unterschreiben: 1, aushaenge: 0 } }), bestaetigt: true }).naechste).toMatchObject({ verb: "Dokument unterschreiben", halt: "dokumente" });
  });
  it("une réponse restée sur le téléphone ne colore pas en vert (§10.5)", () => {
    const w = mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: true, meldung: { art: "lokal", satz: "Wartet.", aktion: null } });
    expect(halt(w, "schicht").stand).toBe("warn"); expect(w.bereit).toBe(false); expect(w.naechste.verb).toBe("Auf Senden warten");
  });
  it("pas lu : « nicht gelesen », jamais bereit ; aucune Schicht : dit", () => {
    const w = mitarbeiterWeg({ kette: maKette({ schicht: SCHICHT }) });
    expect(w.bereit).toBe(false); expect(halt(w, "schicht").wert).toContain(`Bestätigung ${NICHT_GELESEN}`); expect(halt(w, "dokumente")).toMatchObject({ wert: NICHT_GELESEN, stand: "ungemessen" });
    expect(w.felder.find(([x]) => x === "Treffpunkt")[1]).toBe(NICHT_GELESEN);
    expect(mitarbeiterWeg({ kette: maKette({ ...GUT, schicht: null }) }).titel).toBe("Keine Schicht geplant"); expect(mitarbeiterWeg({})).toBeNull();
    expect(mitarbeiterWeg({ kette: maKette({}) }).bereit).toBe(false);
  });
});
describe("le Sakra", () => {
  const S = { datum: "2026-12-21", von: "07:00", ort: "Musterstadt", koepfe: 3, vorbei: true, laeuft: false, gemeldet: true };
  it("Nachweis ouvert ou refusé : une action, avec le nombre des suivants ; à contrôler : rien à faire", () => {
    expect(sakraWeg({ schicht: S, ln: { status: "angefordert" }, offen: 3 }).naechste).toEqual({ verb: "Leistungsnachweis hochladen", sub: "Mo 21.12. · 07:00 · Musterstadt · danach 2 weitere", halt: "nachweis" });
    const ab = sakraWeg({ schicht: S, ln: { status: "abgelehnt", motiv: "Unterschrift fehlt" }, offen: 1 }); expect(halt(ab, "nachweis")).toMatchObject({ stand: "gefahr", wert: "abgelehnt, neu hochladen: Unterschrift fehlt" });
    const w = sakraWeg({ schicht: S, ln: { status: "eingereicht" }, offen: 0 }); expect(w.naechste).toBeNull(); expect(halt(w, "pruefung")).toMatchObject({ wert: "wird geprüft", stand: "info" });
  });
  it("équipe pas signalée : la signaler ; aucun Nachweis demandé : dit ; pas lu : dit", () => {
    expect(sakraWeg({ schicht: { ...S, gemeldet: false }, ln: { status: "akzeptiert" }, offen: 0 }).naechste.verb).toBe("Team melden");
    expect(halt(sakraWeg({ schicht: S, ln: null, offen: 0 }), "nachweis").wert).toBe("keiner nötig");
    const w = sakraWeg({ schicht: S }); expect(w.bereit).toBe(false); expect(halt(w, "nachweis").wert).toBe(NICHT_GELESEN); expect(sakraWeg({}).titel).toContain(NICHT_GELESEN); expect(sakraWeg({ schicht: null }).titel).toBe("Keine Schicht als Sakra");
  });
  it("avant la Schicht : le reste vient après", () => { const w = sakraWeg({ schicht: { ...S, vorbei: false }, offen: 0 }); expect(w.halte.map((h) => h.stand)).toEqual(["ok", "kommt", "kommt", "kommt"]); expect(w.bereit).toBe(true); });
});
describe("sur la carte", () => {
  it("les nœuds : des nombres sans nom ; pas lu dit ; une personne choisie : son action", () => {
    const f = fahnen({ mitarbeiter: { heute: 1, kommen: 9, offen: 1 }, sakra: { heute: 2, offen: null } });
    expect(f.mitarbeiter).toEqual({ titel: "heute 1 Person", zeile: "1 Schicht bestätigen", art: "offen" }); expect(f.sakra).toEqual({ titel: "heute 2 vor Ort", zeile: "Nachweise nicht gelesen", art: "ungemessen" });
    expect(fahnen({ mitarbeiter: null, sakra: null }).mitarbeiter.zeile).toBe("Wochenplan nicht gelesen");
    expect(fahnen(null, { mitarbeiter: mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false }) }).mitarbeiter).toMatchObject({ zeile: "Schicht bestätigen", art: "offen" });
  });
  it("un arrêt par lieu, dans l'ordre", () => { expect(stationen(mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: true })).map((s) => s.ort)).toEqual(["g3", "bed.fahrt", "bed.unterkunft", "bed.material", "bed.person_regel", "g4"]); expect(stationen(null)).toEqual([]); });
  it("le texte tient au lieu ; la phrase dit tout", () => { expect(zeilen("eins zwei drei vier fünf sechs sieben acht neun", 10)).toHaveLength(3); expect(zeilen("a", 10)).toEqual(["a"]);
    const s = wegText(mitarbeiterWeg({ kette: maKette(GUT), bestaetigt: false })); expect(s).toContain("1. Schicht:"); expect(s).toContain("Als Nächstes: Schicht bestätigen."); });
});
describe("la plaque de nom", () => {
  it("à côté de l'icône si c'est libre, ailleurs sinon, nulle part plutôt que sur une étiquette", () => {
    const um = { l: 100, r: 130, o: 100, u: 130 }, haus = { l: 60, r: 90, o: 100, u: 140 }, frage = (hindernisse, frei) => platzFuer({ w: 60, h: 20, um, haus, hindernisse, frei });
    expect(frage([um])).toEqual({ l: 134, o: 105, r: 194, u: 125 });
    const b = frage([um, { l: 131, r: 300, o: 90, u: 140 }]); expect(b.r).toBeLessThan(100);
    expect(frage([{ l: -999, r: 999, o: -999, u: 999 }])).toBeNull(); expect(frage([], () => false)).toBeNull();
  });
});
