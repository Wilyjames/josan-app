//  PLANSPIEL 1222 · MOTOR — les modèles purs : passage, niveaux, perturbations, organes, raccordements, alarme.
import { describe, it, expect } from "vitest";
import { motorModell, motorPunkte } from "../modell.js";
import { autonomieFiltern } from "../autonomie.js";
import { bausteine, schluesselAn } from "../organe.js";
import { PLAETZE } from "../_form.js";
import { probe, JETZT, vor } from "./_probe.js";
const M = (mehr = {}, o = {}) => motorModell({ ...probe(), ...mehr }, { jetzt: JETZT, profil: "chefin", ...o });

describe("① le passage", () => {
  it("dernier et prochain, heure de Berlin, le prochain dit estimé", () => {
    const l = M().lauf;
    expect(l.letzter).toMatchObject({ zeitText: "22.12.2026, 10:00 Uhr", vor: "5 Min.", modus: "echt", ueberfaellig: false });
    expect(l.naechster).toMatchObject({ zeitText: "10:15 Uhr", geschaetzt: true });
  });
  it("trop vieux : aucun prochain passage promis", () => {
    const l = M({ leitung: { ...probe().leitung, letzter_lauf: vor(300) } }).lauf;
    expect(l.naechster).toBe(null); expect(l.satz).toMatch(/^Seit 5 Std\. kein Durchgang/);
  });
  it("fait : seulement ce que le moteur a exécuté, 24 h ; le dernier passage à part", () => {
    const l = M().lauf;
    expect(l.getan.map((x) => x.id)).toEqual(["netz:pt_000000000001", "auftrag:a3", "netz:pt_2"]); expect(l.imLauf).toBe(1);
  });
  it("Einspruch trié par fin de délai ; paie comptée, jamais nommée", () => {
    const l = M().lauf;
    expect(l.einspruch.map((x) => [x.titel, x.rest])).toEqual([["Schritt einer Abwesenheit", "30 Min."], [expect.stringMatching(/^Schritt schließen · .+ · Schritt 3$/), "2 Std."]]);
    expect(l.schlaegtVor.map((x) => x.braucht)).toEqual(["dein Ja", "dein Ja"]); expect(l.lohnManuell).toBe(1);
  });
  it("freiné : regroupé, avec le garde-fou et sa raison ; le simulé n'y est pas", () => {
    const g = M().lauf.gebremst;
    expect(g[0]).toMatchObject({ n: 2, art: "schutz", warum: "Schutz: geht zum Kunden. Der Motor bleibt bei „Er meldet“ statt „Er fragt dich“." });
    expect(g.map((x) => x.art).sort()).toEqual(["empfaenger", "fehler", "schutz"]);
  });
  it("rien lu : null et nommé, jamais une liste vide", () => {
    const l = motorModell({}, { jetzt: JETZT }).lauf;
    for (const k of ["letzter", "naechster", "getan", "schlaegtVor", "einspruch", "gebremst", "imLauf", "lohnManuell", "testmodus"]) expect(l[k], k).toBe(null);
    expect(l.nichtGelesen).toHaveLength(3);
  });
});

describe("② les niveaux", () => {
  it("la somme des niveaux = les lignes lues ; l'historique additionné", () => {
    const a = M().autonomie;
    expect(a.jeStufe.reduce((s, x) => s + x.anzahl, 0) + a.ohneStufe).toBe(a.zeilen.length);
    expect(a.summe).toEqual({ ausgefuehrt: 73, korrigiert: 2, fehler: 1, tage: 28 });
  });
  it("erreur d'abord ; « reif » jamais au-dessus de la limite ; Lohn et non lu dits", () => {
    const a = M().autonomie, u = Object.fromEntries(a.zeilen.map((z) => [z.id, z.urteil.art]));
    expect(a.zeilen[0].id).toBe("k4"); expect(u).toMatchObject({ k1: "leer", k2: "reif", k3: "korrigiert", k5: "lohn", k6: "ungelesen", k7: "ruhig" }); expect(a.reif).toBe(1);
    expect(autonomieFiltern(a.zeilen, { stufe: 4 }).map((z) => z.id)).toEqual(["k3"]); expect(autonomieFiltern(a.zeilen, { suche: "K2" })).toHaveLength(1);
  });
});

describe("③ perturbations et anticipation", () => {
  it("chaque fait sur sa place ; comptes exacts", () => {
    const s = M().stoerungen, p = Object.fromEntries(s.plaetze.map((x) => [x.id, x]));
    expect(p["g5"]).toMatchObject({ da: 2, voraus: 1, zustand: "orange", stunden: 24, geschaetzt: true });   // f1 et f3 : même objet, 16 et non 26
    expect(p["g2"]).toMatchObject({ da: 1, zustand: "rot" }); expect(p["bed.fahrzeug"].da).toBe(1); expect(p["bed.unterkunft"]).toMatchObject({ da: 0, voraus: 1, zustand: "voraus" });
    expect(s.plaetze.reduce((n, x) => n + x.da + x.voraus, 0) + s.ohnePlatz).toBe(s.da.length + s.voraus.length); expect(s.ohnePlatz).toBe(1);
  });
  it("en vue : trié par date ; l'alarme n'y est pas", () => {
    const s = M().stoerungen;
    expect(s.voraus.map((x) => [x.id, x.wann])).toEqual([["f6", "morgen"], ["f2", "in 2 Tagen"]]); expect([...s.da, ...s.voraus].some((x) => x.id === "f9")).toBe(false);
  });
  it("aucun nom : ni maladie, ni titre du Kompass sans le droit", () => {
    expect(JSON.stringify(M())).not.toMatch(/GEHEIM/); expect(M({}, { namen: true }).stoerungen.voraus[0].titel).toMatch(/Unterkunft/);
  });
  it("non lu : chaque place « ungelesen », jamais 0", () => { const s = M({ stand: null }).stoerungen; expect(s.plaetze).toHaveLength(PLAETZE.length); expect(s.plaetze.every((p) => p.da === null && p.zustand === "ungelesen")).toBe(true); const p = motorPunkte(M({ stand: null })).punkte; expect(p.find((x) => x.an === "stoerung" && !x.alarm)).toMatchObject({ zustand: null, text: "nicht gelesen" }); expect(p.some((x) => /^(g|bed)/.test(x.an))).toBe(false); });
});

describe("④ ⑦ organes et assistants", () => {
  it("7 organes, chaque brique du relevé une seule fois", () => {
    const m = M(), alle = bausteine(probe().elemente).filter((b) => b.organ);
    expect(m.organe.organe).toHaveLength(7); expect(m.organe.organe.reduce((n, o) => n + o.zahl, 0)).toBe(alle.length);
    for (const o of m.organe.organe) { expect(o.zahl).toBeGreaterThan(0); expect(o.verbunden + o.teilweise + o.allein + o.ausserhalb).toBe(o.zahl); }
  });
  it("ce que chacun fait vient des lectures ; sans lecture : nicht gelesen", () => {
    const g = Object.fromEntries(M().organe.organe.map((o) => [o.id, o.gerade.text]));
    expect(g.haende).toBe("3 Aktionen in 24 Stunden selbst ausgeführt, 2 in der Einspruchsfrist."); expect(g.stimme).toBe("2 Glocken im letzten Durchgang.");
    const leer = motorModell({}, { jetzt: JETZT }).organe.organe; expect(leer.filter((o) => o.gerade.aktiv === null)).toHaveLength(6); expect(leer.every((o) => o.zahl === null)).toBe(true);
  });
  it("clé d'une brique : « aus » seulement si c'est écrit ; un nom de fichier n'est pas une clé", () => {
    const K = { "a:b_1": "an", "c:d_1": "aus", "josan.x": "autre" }; expect(["a:b_1 (haende.js)", "a:b_1, c:d_1", "a:b_1, e:f_1", "josan.x", "—"].map((k) => schluesselAn(k, K))).toEqual([true, false, null, null, null]);
  });
  it("le Lohn-Prüfassistent : le type et le rôle, aucune heure ; LN-Prüfscore nourrit le maillon 5", () => {
    const a = Object.fromEntries(M().assistenten.map((x) => [x.id, x]));
    expect(a.lohn).toMatchObject({ meldet: 1, stunden: null, link: null, arten: [{ art: "Stunden fehlen", rollen: ["Einsatzleitung"] }] }); expect(a.ln_pruefscore).toMatchObject({ meldet: 2, stunden: 24, platz: { nr: 5 } }); expect(a.josan.meldet).toBe(null);
  });
});

describe("⑤ les raccordements", () => {
  it("7 ; clé aus = pas relié ; briques manquantes nommées = pointillé", () => {
    const z = M().anschluesse.zeilen; expect(z).toHaveLength(7); expect(z[6]).toMatchObject({ urteil: "nicht", strich: "gepunktet" });
    expect(z[3].urteil).toBe("teilweise"); expect(z[3].fehlt.length).toBeGreaterThan(0); for (const x of z) if (x.urteil === "verbunden") expect(x.fehlt).toEqual([]);
    expect(z.filter((x) => x.planspielBraucht).map((x) => x.nr)).toEqual([1, 4, 5]);
  });
  it("carte non lue : jamais « verbunden »", () => { expect(M({ karte: null }).anschluesse.zeilen.every((z) => z.urteil === null && z.strich === "gepunktet")).toBe(true); });
});

describe("⑥ le canal d'alarme", () => {
  it("en tête chez la GF, l'aigu d'abord", () => {
    const a = M().alarm; expect(a).toMatchObject({ zustand: "alarm", akut: 1 }); expect(a.meldungen.map((x) => [x.art, x.akut])).toEqual([["sicherheitsrisiko", true], ["arbeitsunfall", false]]); expect(motorPunkte(M()).punkte[0]).toMatchObject({ id: "motor:alarm", zustand: "rot" });
  });
  it("un accident du jour est aigu ; au-delà de 14 jours il n'y est plus", () => {
    const f = (ts) => M({ unfaelle: [{ id: "u", ts, baustelle: null }], stand: { fakten: [] } }).alarm; expect(f(vor(30)).zustand).toBe("alarm"); expect(f(vor(60 * 24 * 15)).meldungen).toEqual([]);
  });
  it("« Kein Alarm » seulement si les deux sources sont lues", () => {
    expect(M({ unfaelle: [], stand: { fakten: [] } }).alarm.zustand).toBe("ruhig"); const a = M({ unfaelle: null, stand: { fakten: [] } }).alarm; expect(a.zustand).toBe("ungelesen"); expect(a.satz).toMatch(/Arbeitsunfälle/);
  });
  it("un autre profil n'en voit aucun détail", () => { const a = M({}, { profil: "einsatzleiter" }).alarm; expect(a).toMatchObject({ darf: false, meldungen: [] }); });
});

describe("im echten Betrieb gesehen", () => {
  it("lu mais jamais passé : dit « noch kein Durchgang », pas « nicht gelesen »", () => {
    const q = probe(), m = motorModell({ ...q, leitung: { ...q.leitung, letzter_lauf: null, zaehler: null } }, { jetzt: JETZT, profil: "chefin" });
    expect(m.lauf.satz).toBe("Noch kein Durchgang aufgezeichnet."); expect(m.organe.organe.find((o) => o.id === "stimme").gerade.text).toBe("Hat noch nichts verschickt.");
    expect(motorModell({}, { jetzt: JETZT, profil: "chefin" }).lauf.satz).toBe("Letzter Durchgang: nicht gelesen.");
  });
  it("les noms de briques : aucun reste de français", () => { expect(bausteine(probe().elemente).map((b) => b.name).join("|")).not.toMatch(/lecteur|Maison|Sentinelle|Veille|Accueil|Metier|automatique|Parcours/); });
});
