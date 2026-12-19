// ============================================================
//  F49-1 (C, 19.12.2026) — correctif de la Probe du Steuerpult (clé planspiel:pupitre_probe_1218, AUS = rien n'est montré).
//  Défaut prouvé par le compte 2 (reprise/c2-relecture-pose-n-1219 @0697a99276, banc it.fails
//  src/__tests__/relecture-pose-n-1219/p-a-probe-netzdeckel.test.js, sur P-A @0e7fefbfbd) : probeAblauf et probeKetten
//  gardaient le plafond de la ligne Netz-Steuerung de l'Ablauf, alors que le lecteur unique (lib/vernetzung/stufe.js
//  stufeFuer, étape 3) ne l'applique plus dès que l'Ablauf a sa ligne propre. La Probe annonçait « rien ne change » pendant
//  que le pupitre, relu après le Ja, montrait l'Ablauf passé de 2 à 3.
//  Ce banc reprend les trois cas du compte 2, en `it` (ils passent), sur le code du dépôt. Il ajoute trois témoins :
//  ④ chaînes AUS : les lignes propres ne sont pas lues, la Probe dit « rien ne change », comme le pupitre ;
//  ⑤ Bereich : un Ablauf qui tient sa Stufe du Bereich n'a pas de ligne Netz, inchangé ;
//  ⑥ la clé : la Probe n'est montrée que sous planspiel:pupitre_probe_1218 (AUS = l'écran d'hier).
//  DONNÉES : le relevé GEN du dépôt ; aucun nom ; aucune paie (l'Ablauf choisi est hors paie).
// ============================================================
import { describe, it, expect } from "vitest";
import * as probe from "../probe.js";
import * as regeln from "../regeln.js";
import * as lesen from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";

const karte = (kette = true) => ({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", ...(kette ? { "vernetzung:kette_1217": "an" } : {}),
  ...Object.fromEntries(lesen.DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) });
// un Ablauf réglable jusqu'à 4 (un de ses pas le permet), hors paie — même choix que le banc du candidat
const ziel = () => Object.keys(GEN.ablaeufe).sort().find((id) => { const x = GEN.ablaeufe[id]; return !x.p && x.d !== "lohn" && (x.s || []).some((s) => s[1] && s[2] >= 4); });
// sa ligne Netz-Steuerung : « mit Einspruch » (2 → Stufe 4), protégée (Schutz) → plafond 2
const NETZ = (id) => ({ stufen: [{ aktion: "alle", art: "ablauf", element: id, stufe: 2, schutz: "geld" }] });
const lese = (id, eigene = {}, kette = true) => lesen.pupitreLesen({ gen: GEN, karte: karte(kette), ablaufStufen: { stufen: eigene, darf: true }, autopilot: { plan: 1 }, netzVerlauf: NETZ(id) });
const finde = (p, id) => p.domaenen.flatMap((d) => d.ablaeufe).find((a) => a.id === id);
const tut = (a) => Math.min(a.wirksam, a.deckel);   // ce que l'Ablauf FAIT (laeuftText, probe.js wirkt)

describe("F49-1 · Probe · plafond Netz d'une ligne propre", () => {
  it("le décor : avant, la ligne Netz plafonne l'Ablauf à 2 ; après « eigene Stufe 3 », le lecteur unique le montre à 3", () => {
    const id = ziel();
    const vor = finde(lese(id), id);
    expect([vor.stufe, vor.quelle, vor.wirksam, tut(vor)]).toEqual([4, "ablauf", 2, 2]);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "eigen" } }), id);
    expect([nach.stufe, nach.quelle, nach.wirksam, tut(nach)]).toEqual([3, "ablauf", 3, 3]);
  });

  it("probeAblauf : la Probe doit annoncer ce que le pupitre montrera après le Ja (2 → 3), pas « rien ne change »", () => {
    const id = ziel();
    const vorPult = lese(id);
    const plan = regeln.einzelPlan(finde(vorPult, id), 3);
    expect(plan).toBeTruthy();
    const pr = probe.probeAblauf(vorPult, plan);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "eigen" } }), id);
    const z = pr.zeilen.find((x) => x.id === id);
    expect(z && z.nachher).toBe(tut(nach));   // avant le correctif : la ligne manquait (kappe = 2 → nachher 2 = vorher)
    expect(z.vorher).toBe(2);
    expect(pr.unveraendert).toBe(0);
  });

  it("probeKetten : même plafond gardé pour un Ablauf qui reçoit la Stufe de sa Kette", () => {
    const id = ziel();
    const k = Object.entries(probe.KETTEN || {}).find(([, gl]) => (gl || []).some((g) => g.id === id));
    const kid = k ? k[0] : "k-relecture";
    const ketten = k ? undefined : { [kid]: [{ id }] };
    const vorPult = lese(id);
    const pr = probe.probeKetten(vorPult, { ketten: [{ id: kid, titel: "K", von: null, nach: 3 }] }, ketten);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "kette" } }), id);
    expect(tut(nach)).toBe(3);
    const z = pr.zeilen.find((x) => x.id === id);
    expect(z && z.nachher).toBe(tut(nach));
  });

  it("④ chaînes AUS : le pupitre ne lit pas les lignes propres, la Probe dit « rien ne change » (comme le pupitre relu)", () => {
    const id = ziel();
    const vorPult = lese(id, {}, false);
    const vor = finde(vorPult, id);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "eigen" } }, false), id);
    expect(tut(nach)).toBe(tut(vor));
    const plan = regeln.einzelPlan(vor, 3);
    if (!plan) return;   // sans chaînes, le geste peut ne pas être proposé : rien à annoncer
    const pr = probe.probeAblauf(vorPult, plan);
    expect(pr.zeilen.find((x) => x.id === id)).toBeUndefined();
    expect(pr.unveraendert).toBe(1);
  });

  it("⑤ Bereich : seuls les Abläufe qui tiennent leur Stufe du Bereich ou du défaut suivent ; l'Ablauf à ligne Netz ne bouge pas", () => {
    const id = ziel();
    const pult = lese(id);
    const g = pult.domaenen.find((d) => d.ablaeufe.some((a) => a.id === id));
    const plan = regeln.bereichPlan(g, 3);
    if (!plan) return;
    const pr = probe.probeBereich(pult, plan);
    expect(pr.zeilen.find((x) => x.id === id)).toBeUndefined();   // sa Stufe vient de sa ligne Netz (quelle « ablauf »)
  });

  it("⑥ la Probe n'est montrée que sous sa clé ; AUS (absente, « aus », « AN ») : jamais", () => {
    expect(probe.PROBE_SCHALTER).toBe("planspiel:pupitre_probe_1218");
    for (const k of [{}, { [probe.PROBE_SCHALTER]: "aus" }, { [probe.PROBE_SCHALTER]: "AN" }]) expect(probe.probeAn((x) => k[x] === "an")).toBe(false);
    expect(probe.probeAn((x) => x === probe.PROBE_SCHALTER)).toBe(true);
  });
});
