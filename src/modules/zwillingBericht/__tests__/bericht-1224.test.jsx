// T5 · le compte rendu commun de l'autopilote. Monde INVENTÉ : celui des traces de la ville (ville-autopilot/__tests__/_probe.js).
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { probe, JETZT, vor, in_ } from "../../planspiel1215/host/plan1222/ville-autopilot/__tests__/_probe.js";
import { spurenVon, amTag } from "../../planspiel1215/host/plan1222/ville-autopilot/spuren.js";
import { tagIso } from "../../planspiel1215/host/plan1222/motor/_form.js";
import { berichtVon, berichtSatz, berichtSicht } from "../bericht.js";
import { berichtLesen } from "../lesen.js";
import { NICHT_GESCHRIEBEN } from "../../zwillingNacht/ersatzTun.js";
import { autopilotBerichtAn, autopilotBerichtSetzen, AUTOPILOT_BERICHT_SCHALTER } from "../schalter.js";
import BerichtZeile, { BerichtBild } from "../BerichtZeile.jsx";

afterEach(() => autopilotBerichtSetzen(null));
const b = () => berichtVon(probe(), { jetzt: JETZT });

describe("T5 · un seul compte, celui de la ville", () => {
  it("les mêmes nombres que les traces de la ville, pour le jour de Berlin", () => {
    const r = spurenVon(probe(), { jetzt: JETZT }), heute = r.spuren.filter((s) => amTag(s, tagIso(JETZT))), x = b();
    expect(x.gelesen).toBe(true);
    expect(x.allein.length).toBe(heute.filter((s) => s.art === "getan" && !s.nachJa).length);
    expect(x.nachJa.length).toBe(heute.filter((s) => s.art === "getan" && s.nachJa).length);
    expect(x.zurueck.length).toBe(heute.filter((s) => s.art === "korrigiert").length);
    expect(x.fehler.length).toBe(heute.filter((s) => s.art === "fehler" || s.art === "steckt").length);
    expect(x.angekuendigt.length).toBe(r.spuren.filter((s) => s.art === "wartet" && !s.vorbei).length);
    expect(x.allein.length).toBeGreaterThan(0); expect(x.angekuendigt.length).toBeGreaterThan(0);
  });
  it("les deux moteurs sont dans la même liste : Netz et ordres", () => {
    const q = probe(); q.auftraege.push({ id: "neu", geste: "x", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "ausgefuehrt", ausgefuehrt_am: vor(3), erstellt_am: vor(30) });
    const von = new Set(berichtVon(q, { jetzt: JETZT }).allein.map((z) => z.von));
    expect([...von].sort()).toEqual(["auftrag", "netz"]);
  });
  it("un pas fait après un « Ja » n'est jamais compté « allein »", () => {
    const q = { auftraege: [{ id: "j", ablauf: "D1.abwesenheit.auMahnung", stufe: 3, status: "ausgefuehrt", ausgefuehrt_am: vor(3), erstellt_am: vor(30) }] }, x = berichtVon(q, { jetzt: JETZT });
    expect(x.allein).toEqual([]); expect(x.nachJa.length).toBe(1);
    expect(berichtSatz(x)).toBe("Wily hat heute noch nichts allein erledigt. 1 weiterer nach einem Ja.");
  });
  it("hier n'est pas aujourd'hui ; une annonce d'hier encore ouverte reste annoncée", () => {
    const q = { auftraege: [{ id: "g", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "ausgefuehrt", ausgefuehrt_am: vor(3 * 1440), erstellt_am: vor(3 * 1440) },
      { id: "w", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "einspruch_frist", einspruch_bis: in_(30), erstellt_am: vor(2 * 1440) }] }, x = berichtVon(q, { jetzt: JETZT });
    expect(x.allein).toEqual([]); expect(x.angekuendigt.length).toBe(1); expect(x.angekuendigt[0].bis).toMatch(/^\d\d:\d\d Uhr$/);
    expect(berichtSatz(x)).toBe("Wily hat heute noch nichts allein erledigt. 1 ist angekündigt, Einspruch ist noch möglich.");
  });
  it("la fin de l'Einspruch un autre jour porte sa date ; les lignes égales n'en font qu'une, la phrase compte chaque pas", () => {
    const w = (id, bis) => ({ id, ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "einspruch_frist", einspruch_bis: bis, erstellt_am: vor(5) });
    const x = berichtVon({ auftraege: [w("a", in_(2880)), w("b", in_(2880)), w("c", in_(1))] }, { jetzt: JETZT }), g = berichtSicht(x).gruppen[0];
    expect(x.angekuendigt.length).toBe(3); expect(berichtSatz(x)).toContain("3 sind angekündigt");
    expect(g.zeilen.map((z) => z.mal).sort()).toEqual([1, 2]); expect(g.zeilen.find((z) => z.mal === 2).bis).toMatch(/^\d\d\.\d\d\., \d\d:\d\d Uhr$/);
    expect(renderToStaticMarkup(<BerichtBild sicht={berichtSicht(x)} auf />)).toContain("(2-mal)");
  });
  it("Lohn n'est jamais nommé, ni un contenu libre d'un ordre (noms, montants)", () => {
    const s = JSON.stringify(b()); expect(s).not.toMatch(/GEHEIM|lohn_pruefung|azkKorrektur/);
    expect(berichtSicht(b()).fuss).toContain("Schritte der Lohnabrechnung sind hier nicht aufgeführt.");
  });
  it("rien lu : pas de phrase, jamais 0 ; une seule source lue : l'autre est dite", () => {
    const leer = berichtVon({}, { jetzt: JETZT }); expect(leer.gelesen).toBe(false); expect(berichtSatz(leer)).toBe(null); expect(berichtSicht(leer)).toBe(null);
    const nur = berichtSicht(berichtVon({ auftraege: [] }, { jetzt: JETZT }));
    expect(nur.satz).toBe("Wily hat heute noch nichts allein erledigt."); expect(nur.fuss).toBe("Die Schritte in den Abläufen fehlen hier: Dafür braucht man den Vollzugriff.");
  });
  it("la phrase : singulier, pluriel, et ce qui n'a pas réussi", () => {
    const z = (id) => ({ id }), x = { gelesen: true, allein: [z(1)], nachJa: [], angekuendigt: [z(2), z(3)], zurueck: [z(4)], fehler: [z(5), z(6)] };
    expect(berichtSatz(x)).toBe("Wily hat heute 1 Schritt allein erledigt. 2 sind angekündigt, Einspruch ist noch möglich. 1 wurde zurückgenommen. 2 sind nicht gelungen.");
    expect(berichtSatz({ ...x, allein: [z(1), z(7)], angekuendigt: [], zurueck: [], fehler: [] })).toBe("Wily hat heute 2 Schritte allein erledigt.");
  });
});

describe("T5 · les lectures : les portes de la ville, par profil", () => {
  const q = probe(), rufe = [];
  const leser = { netzVerlauf: async () => { rufe.push("netz"); return q.netzVerlauf; }, auftraege: async () => { rufe.push("auftraege"); return q.auftraege; } };
  it("Leitung : deux lectures, le même compte que le calcul direct", async () => {
    rufe.length = 0; const x = await berichtLesen({ profil: "chefin", jetzt: JETZT, leser, leitung: true });
    expect(rufe.sort()).toEqual(["auftraege", "netz"]);
    expect(x.allein.map((z) => z.id)).toEqual(berichtVon({ netzVerlauf: q.netzVerlauf, auftraege: q.auftraege }, { jetzt: JETZT }).allein.map((z) => z.id));
  });
  it("sans la Leitung : le Verlauf du Netz n'est pas demandé, et c'est dit", async () => {
    rufe.length = 0; const x = await berichtLesen({ profil: "dispo", jetzt: JETZT, leser, leitung: false });
    expect(rufe).toEqual(["auftraege"]); expect(x.nichtGelesen).toEqual(["Verlauf des Netzes (liest nur die Leitung)"]); expect(berichtSicht(x).fuss).toContain("Vollzugriff"); const weg = await berichtLesen({ jetzt: JETZT, leitung: true, leser: { ...leser, netzVerlauf: async () => null } }); expect(berichtSicht(weg).fuss).toContain("Sie waren gerade nicht lesbar."); expect(x.allein.every((z) => z.von === "auftrag")).toBe(true);
  });
  it("une porte qui tombe ou qui refuse : nicht gelesen, pas d'erreur", async () => {
    const x = await berichtLesen({ jetzt: JETZT, leitung: true, leser: { netzVerlauf: async () => { throw new Error("x"); }, auftraege: async () => ({ fehler: true, code: "FREIGABE" }) } });
    expect(x.gelesen).toBe(false); expect(x.nichtGelesen.length).toBe(2);
  });
});

describe("T5 · la clé et l'écran", () => {
  it("clé : exactement « an » ; éteinte, le composant ne rend rien", () => {
    expect(AUTOPILOT_BERICHT_SCHALTER).toBe("zwilling:autopilot_bericht_1224"); expect(autopilotBerichtAn()).toBe(false);
    expect(renderToStaticMarkup(<BerichtZeile lesen={async () => b()} />)).toBe("");
    autopilotBerichtSetzen(true); expect(autopilotBerichtAn()).toBe(true);
  });
  it("fermé : une phrase et « Ansehen » ; ouvert : les groupes, l'annoncé d'abord, et le chemin vers la Steuerung", () => {
    const sicht = berichtSicht(b());
    const zu = renderToStaticMarkup(<BerichtBild sicht={sicht} onAuf={() => {}} />);
    expect(zu).toContain('data-anker="lage.autopilot-bericht"'); expect(zu).toContain("Ansehen"); expect(zu).not.toContain("<ul");
    const auf = renderToStaticMarkup(<BerichtBild sicht={sicht} auf onAuf={() => {}} onSteuerung={() => {}} />);
    expect(sicht.gruppen[0].k).toBe("angekuendigt"); expect(auf).toContain("Einspruch bis"); expect(auf).toContain("Allein erledigt");
    expect(auf).toContain('data-geste="autopilot-bericht-steuerung"'); expect(auf).not.toMatch(/GEHEIM/);
    expect(renderToStaticMarkup(<BerichtBild sicht={sicht} auf onAuf={() => {}} />)).not.toContain("autopilot-bericht-steuerung");
  });
  it("sans l'écran Zwilling-Steuerung dans son menu : ni bouton, ni phrase qui y renvoie", () => {
    const auf = renderToStaticMarkup(<BerichtBild sicht={berichtSicht(b())} auf onAuf={() => {}} onSteuerung={null} />);
    expect(auf).not.toContain("Zur Steuerung"); expect(auf).not.toContain("in der Zwilling-Steuerung");
  });
  it("rien lu : rien à l'écran", () => { expect(renderToStaticMarkup(<BerichtBild sicht={null} />)).toBe(""); });
});

describe("T5 lot 6 · un ordre non écrit dit pourquoi, par une phrase fixe seulement", () => {
  const A = (id, ergebnis) => ({ id, geste: "pl.app.ersatzKette.ersatzSchichtUebernehmen", ablauf: "D1.app.ersatzKette", schritt: "app.ersatzSchichtUebernehmen", stufe: 4, status: "fehler", erstellt_am: new Date(vor(60)).toISOString(), ausgefuehrt_am: new Date(vor(5)).toISOString(), ergebnis });
  it("la phrase fixe est répétée ; un autre texte ne l'est jamais", () => {
    const q = { ...probe(), auftraege: [A("n1", { fehler: "ausfuehren", text: NICHT_GESCHRIEBEN.veraltet }), A("n2", { fehler: "ausfuehren", text: "Person eins ist krank, 120 Euro" })] };
    const x = berichtVon(q, { jetzt: JETZT }), z = (id) => x.fehler.find((f) => f.id === `auftrag:${id}`);
    expect(z("n1").ergebnis).toBe(NICHT_GESCHRIEBEN.veraltet);
    expect(z("n2").ergebnis).not.toMatch(/Person|Euro/); expect(z("n2").ergebnis).toBeTruthy();
    expect(JSON.stringify(berichtSicht(x))).not.toMatch(/Person eins|120 Euro/);
  });
});
