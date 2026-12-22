// PLAN 1222 · LEBEN — un fait passe UNE fois (audit §3 bis, A2, A4, A5, A6). Modèles purs, DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { ablaeufeLesen } from "../../ablaeufe/index.js";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeMessung, probeStandKlein, probeVerlauf } from "../../ablaeufe/_probe.js";
import { ausJournal, buendeln, signal, speicherNeu } from "../fakten.js";
import { ANSAGE_MS, gedaechtnisNeu, nachgeholtText } from "../gedaechtnis.js";

const T = Date.parse("2026-12-22T10:00:00Z"), LESUNG = { dossiers: true, ketten: true };
const lies = (x) => ablaeufeLesen({ dossiers: probeDossiers(x), netzVerlauf: probeVerlauf(), messung: probeMessung(), kettenDossiers: probeKetten(), draehte: [] }, probeStandKlein(), { heute: PROBE_HEUTE, profil: "einsatzleiter" }).punkte;
const A = lies(), DOS = A.filter((p) => !p.kettenCode && !p.lohn), eins = DOS[0];
const ohne = (id) => A.filter((p) => p.id !== id);
const klon = (n) => Array.from({ length: n }, (_, i) => ({ ...eins, id: `x${i}`, name: `Probe ${i}`, alarm: null }));
/** Une fin tient : lue deux fois, à plus de ENDE_MS. */
const endet = (g, punkte) => { expect(lesen(g, punkte)).toEqual([]); expect(g.offen()).toBe(true); return lesen(g, punkte, { jetzt: T + 9000 }); };
const lesen = (g, punkte, mehr = {}) => g.lesen({ punkte, lesung: LESUNG, jetzt: T, ...mehr });

describe("LEBEN · ce qui est nouveau", () => {
  it("première lecture : rien n'arrive ; relu : rien non plus (A1, A2)", () => {
    const g = gedaechtnisNeu();
    expect(lesen(g, A)).toEqual([]); for (let i = 0; i < 30; i++) expect(lesen(g, lies())).toEqual([]);
    expect(g.lage().liste).toEqual([]); expect(g.lage().letzte).toBeNull();
  });
  it("un Vorgang nouveau passe une fois, reçu deux fois il compte une fois (A2)", () => {
    const g = gedaechtnisNeu(); lesen(g, ohne(eins.id));
    const b = lesen(g, A); expect(b).toHaveLength(1); expect(b[0]).toMatchObject({ form: "start", vorgang: eins.id, anzahl: 1 }); expect(b[0].grund).toBeTruthy(); expect(b[0].wann).toBe("erkannt um 11:00 Uhr");
    expect(lesen(g, lies())).toEqual([]); expect(g.lage().liste).toHaveLength(1);
  });
  it("une source pas lue n'est ni une fin ni un départ", () => {
    const g = gedaechtnisNeu(); lesen(g, A);
    const nurKetten = A.filter((p) => p.kettenCode);
    expect(g.lesen({ punkte: nurKetten, lesung: { dossiers: false, ketten: true }, jetzt: T })).toEqual([]);
    expect(lesen(g, A)).toEqual([]);
    const h = gedaechtnisNeu(); h.lesen({ punkte: nurKetten, lesung: { dossiers: false, ketten: true }, jetzt: T }); expect(lesen(h, A)).toEqual([]);   // lue pour la première fois : on ouvre
  });
  it("Vorgang et tâche lus l'un après l'autre : un seul fait, complété par la lecture suivante", () => {
    const g = gedaechtnisNeu(), halb = DOS.find((p) => p.zustand !== "gruen" && !p.alarm), fertig = { ...halb, zustand: "gruen", motive: [] }; lesen(g, ohne(halb.id));
    expect(lesen(g, A)).toHaveLength(1); const vorher = g.lage().letzte.grund;
    const gut = A.map((p) => (p.id === halb.id ? fertig : p));
    expect(lesen(g, gut, { jetzt: T + 5000 })).toEqual([]); expect(g.lage().liste).toHaveLength(1); expect(g.lage().letzte).toMatchObject({ form: "start", zustand: "gruen" }); expect(g.lage().letzte.grund).not.toBe(vorher);
    expect(lesen(g, A, { jetzt: T + 200000 }).map((f) => f.vorgang)).toEqual([halb.id]);   // plus tard : un vrai arrêt
    const h = gedaechtnisNeu(), zwei = klon(1).map((p) => ({ ...p, schritt: { ...p.schritt, nr: p.schritt.nr + 1 } })); lesen(h, A); expect(lesen(h, [...A, ...klon(1)])).toHaveLength(1);
    expect(lesen(h, [...A, ...zwei], { jetzt: T + 4000 })).toEqual([]); expect(h.lage().liste[0].teile[0].schritt).toBe(eins.schritt.nr + 1);   // l'étape lue un instant après : le même départ
  });
  it("deux lectures croisées : l'ancienne après la nouvelle ne fait ni fin ni retour en arrière", () => {
    const g = gedaechtnisNeu(); lesen(g, A); expect(lesen(g, [...A, ...klon(100)])).toHaveLength(1); expect(lesen(g, A, { jetzt: T + 1000 })).toEqual([]); expect(lesen(g, [...A, ...klon(100)], { jetzt: T + 3000 })).toEqual([]); expect(g.offen()).toBe(false);
    const p = DOS.find((x) => x.zustand === "gruen"), vor = A.map((x) => (x.id === p.id ? { ...p, schritt: { ...p.schritt, nr: p.schritt.nr + 1 } } : x));
    expect(lesen(g, vor, { jetzt: T + 20000 }).filter((f) => f.vorgang === p.id).map((f) => f.form)).toEqual(["weiter"]);
    expect(lesen(g, A, { jetzt: T + 21000 }).filter((f) => f.vorgang === p.id)).toEqual([]); expect(lesen(g, vor, { jetzt: T + 22000 }).filter((f) => f.vorgang === p.id)).toEqual([]);
  });
  it("fermé puis revenu tel quel : la fin passe, le retour n'est pas un départ", () => {
    const g = gedaechtnisNeu(); lesen(g, A);
    const e = endet(g, ohne(eins.id)); expect(g.offen()).toBe(false); expect(e.map((f) => f.form)).toEqual(["ende"]); expect(e[0].grund).toMatch(/Fertig, wenn/);
    expect(lesen(g, A)).toEqual([]);
  });
  it("une échéance corrigée montre l'ancienne et la nouvelle valeur (AU-3b.7)", () => {
    const p = DOS.find((x) => x.frist.tag), g = gedaechtnisNeu(); lesen(g, A);
    const b = lesen(g, A.map((x) => (x.id === p.id ? { ...x, frist: { ...x.frist, tag: "2026-12-30" } } : x)));
    expect(b).toHaveLength(1); expect(b[0].form).toBe("korrektur"); expect(b[0].grund).toMatch(/^Vorher \d\d\.\d\d\.\d{4}, jetzt 30\.12\.2026\.$/);
  });
  it("le signe sur la carte : court, daté, vers le bon lieu ; un groupe dit son nombre", () => {
    const g = gedaechtnisNeu(); lesen(g, ohne(eins.id)); const [b] = lesen(g, A), s = signal(b, (x) => `prof.${x}`);
    expect(s.text).toBe(`${eins.name} · Schritt ${eins.schritt.nr} · erkannt um 11:00 Uhr`); expect(s.nachOrt).toBe(b.nach ? `prof.${b.nach}` : "netz"); expect(s.vonOrt).toBe("org.haende"); expect(s.leben).toBe(true);
    const [n] = lesen(g, [...A, ...klon(12)]); expect(signal(n).text).toBe("12 × Ablauf gestartet · erkannt um 11:00 Uhr");
    const [e] = endet(g, A.filter((p) => p.id !== eins.id).concat(klon(12))); expect(signal(e, (x) => `prof.${x}`).nachOrt).toBe("org.gedaechtnis");
  });
  it("le Lohn ne passe jamais sur la carte", () => {
    const g = gedaechtnisNeu(); lesen(g, A); expect(lesen(g, [...A, { ...eins, id: "geheim", lohn: true }])).toEqual([]);
  });
});

describe("LEBEN · le journal", () => {
  const zeilen = [{ k: "z", bereichName: "Personal" }], e = (min, wort, zeile = "z") => ({ t: T - min * 60000, zeile, bereich: "personal", von: "a", nach: "b", wort });
  const j = (ereignisse) => ({ gelesen: true, liest: false, zeilen, ereignisse });
  it("première lecture muette, l'entrée nouvelle une fois, une tardive est dite « nachgetragen »", () => {
    const sp = speicherNeu(); expect(ausJournal(sp, j([e(5, "Antrag gestellt")]), { jetzt: T })).toEqual([]);
    const n = ausJournal(sp, j([e(5, "Antrag gestellt"), e(1, "Antrag bestätigt"), e(300, "Aktion ausgeführt")]), { jetzt: T });
    expect(n.map((f) => [f.form, f.nachgetragen])).toEqual([["antwort", false], ["hand", true]]); expect(n[1].wann).toBe("06:00 Uhr, nachgetragen");
    expect(ausJournal(sp, j([e(5, "Antrag gestellt"), e(1, "Antrag bestätigt"), e(300, "Aktion ausgeführt")]), { jetzt: T })).toEqual([]);
  });
  it("deux entrées identiques à la même seconde sont deux faits ; « Vorgang geöffnet » n'est pas redit", () => {
    const sp = speicherNeu(); ausJournal(sp, j([]), { jetzt: T });
    expect(ausJournal(sp, j([e(1, "Antrag gestellt"), e(1, "Antrag gestellt"), e(1, "Vorgang geöffnet")]), { jetzt: T })).toHaveLength(2);
  });
  it("pas lu ou en train de lire : rien, et la lecture d'après reste la première", () => {
    const sp = speicherNeu(); expect(ausJournal(sp, { gelesen: false }, { jetzt: T })).toEqual([]); expect(ausJournal(sp, { ...j([e(1, "x")]), liest: true }, { jetzt: T })).toEqual([]); expect(ausJournal(sp, j([e(1, "x")]), { jetzt: T })).toEqual([]);
  });
});

describe("LEBEN · beaucoup d'un coup, coupure, autre mode", () => {
  it.each([10, 100])("%i faits proches : l'urgence seule et d'abord, le reste regroupé, somme exacte (A4)", (n) => {
    const g = gedaechtnisNeu(); lesen(g, A);
    const l = klon(n); l[n - 1] = { ...l[n - 1], alarm: { text: "Notfall" } };
    const b = lesen(g, [...A, ...l]);
    expect(b[0]).toMatchObject({ kritisch: true, anzahl: 1 }); expect(b.length).toBeLessThanOrEqual(4);
    expect(b.reduce((s, f) => s + f.anzahl, 0)).toBe(n); expect(b.flatMap((f) => f.teile)).toHaveLength(n); expect(b[1].text).toBe(`${n - 1} × Ablauf gestartet`);
    expect(g.lage().letzte.kritisch).toBe(true); expect(g.alarme().map((p) => p.id)).toContain(`x${n - 1}`);
  });
  it("jusqu'à trois : un par un", () => expect(buendeln([1, 2, 3].map((i) => ({ id: `f${i}`, form: "start", text: "t" }))).map((b) => b.anzahl)).toEqual([1, 1, 1]));
  it("coupure : l'heure du dernier état reste, le rattrapage est annoncé et ne défile pas (A5)", () => {
    const g = gedaechtnisNeu(); lesen(g, A); expect(g.kanal("live")).toBe(false);
    expect(g.kanal("offline")).toBe(true); expect(g.lage().unterbrochen).toEqual({ art: "offline", stand: T });
    expect(g.kanal("live")).toBe(true);
    const spaeter = T + 600000; expect(lesen(g, A, { jetzt: spaeter - 4000 })).toEqual([]); expect(lesen(g, [...A, ...klon(2)], { jetzt: spaeter })).toEqual([]);   // la première relecture ne disait encore rien
    expect(nachgeholtText(g.lage().nachgeholt)).toBe("Nachgeholt: 2 Änderungen seit 11:00 Uhr"); expect(g.lage().liste).toHaveLength(2);
    g.altern(spaeter + ANSAGE_MS + 1); expect(g.lage().nachgeholt).toBeNull();
    expect(lesen(g, [...A, ...klon(3)], { jetzt: spaeter + 20000 })).toHaveLength(1);   // de nouveau en direct
  });
  it("hors « Jetzt » : compté, rien ne bouge ; au retour, annoncé (A3, A6)", () => {
    const g = gedaechtnisNeu(); lesen(g, A); expect(lesen(g, [...A, ...klon(1)], { ruhe: false })).toEqual([]); expect(g.lage().wartend).toBe(1);
    expect(g.zurueck(T)).toBe(1); expect(g.lage().wartend).toBe(0); expect(nachgeholtText(g.lage().nachgeholt)).toBe("Nachgeholt: 1 Änderung");
  });
  it("suivre un Vorgang : là où il est, puis « fertig »", () => {
    const g = gedaechtnisNeu(); lesen(g, A); g.folgen(eins.id); expect(g.gefolgt().punkt.id).toBe(eins.id); endet(g, ohne(eins.id)); expect(g.gefolgt()).toMatchObject({ punkt: null, fertig: { id: eins.id } }); g.folgen(null); expect(g.gefolgt()).toBeNull();
  });
});
