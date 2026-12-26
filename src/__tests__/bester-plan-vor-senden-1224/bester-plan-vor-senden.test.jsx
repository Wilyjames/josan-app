// ============================================================
//  24.12.2026 · ORDRE DU CHEF (NICHT-GELESEN-1224, part P) — le meilleur plan proposé au-dessus de « Plan senden ».
//  Clé planung:bester_plan_vor_senden_1224. Ce que l'essai tient :
//   ① la phrase vient du résultat du moteur, mot pour mot (heures, titre) ; ② rien de mieux : la ligne calme ;
//   ③ tout couvert, pas lu : rien ; ④ le message pour la feuille « Übernehmen » : seulement les pas cochés, le conducteur n'est
//   jamais une case de l'équipe, et le contrat de la feuille (wahlLesen) l'accepte ; ⑤ à l'écran (rendu sans navigateur) : clé éteinte
//   rien, la ligne et ses gestes, « Ansehen » ouvert, un pas décoché ; ⑥ une autre semaine : rien. Les clics sont joués au banc.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus, pasLesen, funktionOhneNummer, montagHeute } from "../../modules/einsatzsteuerung/besterPlan/sicht.js";
import BesterPlanVorSenden, { BesterPlanZeile } from "../../modules/einsatzsteuerung/besterPlan/BesterPlanVorSenden.jsx";
import { besterPlanVorSendenSetzen, besterPlanVorSendenAn, BESTER_PLAN_VOR_SENDEN } from "../../modules/einsatzsteuerung/besterPlan/schalter.js";
import { wahlLesen, wegFuerVerlauf } from "../../modules/planspielFassung/geste/vertrag.js";
import PlanSendenZeile from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
import { renderToStaticMarkup } from "react-dom/server";

const WT = "21.12-27.12.26", S1 = `${WT}|1|4`, S2 = `${WT}|1|0`;
const stand = { weeks: [], sd: { mitarbeiter: [{ id: "m7", name: "Ida Beispiel" }, { id: "m9", name: "Linus Muster" }] }, fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101" }], zuordnungen: [] } };
const option = () => ({ id: "option-1", rang: 1, titel: "1 Person springt ein, 1 Fahrzeug wechselt", minutenGerettet: 1350, minutenOffen: 0, stunden: { gerettet: "22,5 Std.", sicher: "0 Std.", offen: "0 Std." },
  woche: [{ schichtId: S1, baustelle: "Beispielhausen Bf", segment: { von: 1000, bis: 1480 } }],   // la Schicht du véhicule (S2) n'est pas dans la semaine rendue : sa Baustelle vient de la phrase du pas
  schritte: [{ schichtId: S1, personId: "m7", text: "200 HELFER auf „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: ["Verfügbarkeit nicht erklärt"] },
    { schichtId: S1, personId: "m7", text: "Bett suchen für „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: ["noch kein Bett gefunden"] },
    { schichtId: S2, fahrzeugId: "f1", personId: "m9", text: "Fahrzeug für „Beispielhausen Bf“, Mo 21.12.2026, 07:00–15:00 Uhr", zuBestaetigen: [] }],
  handarbeit: [{ text: "Unterkunft suchen für „Beispielhausen Bf“.", profil: "unterkunft" }, { text: "Nur für die Lohnbuchhaltung.", profil: "lohn" }] });
const V = (mehr = {}) => ({ gelesen: true, lage: { danach: { minutenOffen: 1350 } }, optionen: [option()], ...mehr });
const porten = { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) };

describe("le meilleur plan avant « Plan senden » · la phrase (sicht.js)", () => {
  it("① dit les heures et le titre du moteur, mot pour mot", () => {
    const s = besterPlanSicht(V(), porten);
    expect(s.art).toBe("besser");
    expect(s.satz).toBe("Besserer Plan möglich: 22,5 Std. mehr besetzt. 1 Person springt ein, 1 Fahrzeug wechselt.");
    expect(s.schritte.map((x) => [x.person, x.fahrzeug])).toEqual([["Ida Beispiel", ""], ["Ida Beispiel", ""], ["Linus Muster", "XX-UE 101"]]);
    expect(s.fehlt).toHaveLength(2);
  });
  it("① bis · le titre de la ville (titelVon) remplace celui de l'option", () => {
    expect(besterPlanSicht(V(), { ...porten, titelVon: () => "2 Personen springen ein" }).satz).toBe("Besserer Plan möglich: 22,5 Std. mehr besetzt. 2 Personen springen ein.");
  });
  it("② des heures ouvertes et rien qui en sauve : « Dein Plan ist der beste, der heute geht. »", () => {
    expect(besterPlanSicht(V({ optionen: [] }), porten)).toEqual({ art: "bester", satz: "Dein Plan ist der beste, der heute geht." });
    expect(besterPlanSicht(V({ optionen: [{ ...option(), minutenGerettet: 0 }] }), porten).art).toBe("bester");
  });
  it("③ tout est couvert, ou rien n'est lu : rien", () => {
    expect(besterPlanSicht(V({ lage: { danach: { minutenOffen: 0 } } }), porten)).toBeNull();
    expect(besterPlanSicht({ gelesen: false, grund: "Der Wochenplan ist nicht gelesen.", optionen: [] }, porten)).toBeNull();
    expect(besterPlanSicht(null, porten)).toBeNull();
  });
});

describe("le meilleur plan avant « Plan senden » · ce que la carte reçoit (ordre COORD, 24.12. 16:53)", () => {
  const mitAktion = () => { const v = V(); v.optionen[0].aktionen = [{ id: "a1", art: "ersatz", werte: { abwesender: "Dario Fern", ersatz: "Ida Beispiel" } }]; v.optionen[0].handarbeit.unshift({ text: "Zuerst die Abwesenheit eintragen. Sonst nimmt die App den Ersatz nicht an.", profil: "verwaltung" }); return v; };
  it("⑨ le chiffre fort à part, la phrase sans le chiffre", () => {
    const s = besterPlanSicht(V(), porten);
    expect(s.zahl).toBe("+22,5 Std."); expect(s.titel).toBe("1 Person springt ein, 1 Fahrzeug wechselt");
  });
  it("⑨ une ligne par personne et par jour, pas par ressource ; la fonction sans son numéro ; l'heure courte", () => {
    const s = besterPlanSicht(V(), porten);
    expect(s.zeilen.map((z) => [z.tag, z.zeit, z.ort, z.wer, z.tut])).toEqual([
      ["Fr 25.12.", "07–15 Uhr", "Beispielhausen Bf", "Ida Beispiel", ["springt ein als Helfer", "Bett suchen"]],
      ["Mo 21.12.", "07–15 Uhr", "Beispielhausen Bf", "Linus Muster", ["fährt XX-UE 101"]]]);
    expect(s.zeilen[0].nrs).toEqual([0, 1]);
    expect(pasLesen("150 SA auf „Ort Eins“, Di 22.12.2026, 21:30–06:00 Uhr")).toEqual({ was: "150 SA", ort: "Ort Eins", tag: "Di 22.12.", zeit: "21:30–06 Uhr" });
    expect(funktionOhneNummer("999 UNBEKANNT")).toBe("UNBEKANNT"); expect(funktionOhneNummer("Fahrzeug")).toBe("Fahrzeug");
  });
  it("⑨ « noch zu klären » : une seule liste, chaque chose une fois, en mots simples, avec son geste ; l'absence dit pour qui", () => {
    const s = besterPlanSicht(mitAktion(), porten), texte = s.klaeren.map((k) => k.text);
    expect(texte).toEqual(["Ida Beispiel hat noch nicht zugesagt. Die Anfrage geht mit „Plan senden“ hinaus.", "Für Ida Beispiel ist noch kein Bett gefunden.",
      "Zuerst die Abwesenheit von Dario Fern eintragen. Sonst nimmt die App den Ersatz nicht an.", "Nur für die Lohnbuchhaltung."]);   // « Unterkunft suchen … » du moteur : déjà dit par le lit
    expect(s.klaeren.map((k) => k.geste && k.geste.label)).toEqual([null, "Bett suchen", "Abwesenheit eintragen", null]);
    expect(s.klaeren.map((k) => k.geste && k.geste.view)).toEqual([null, "unterkunft", "abwesenheiten", null]);
  });
  it("⑩ un pas après la semaine affichée : la carte le dit, et « Warum » de la feuille porte la raison du moteur, pas le titre", () => {
    const v = V({ ueberblick: "22,5 Std. sind offen. Der beste Weg rettet 22,5 Std., nichts bleibt offen." }); v.optionen[0].schritte[2].schichtId = "28.12-03.01.27|1|0"; v.optionen[0].schritte[2].text = "Fahrzeug für „Beispielhausen Bf“, Mo 28.12.2026, 07:00–15:00 Uhr";
    const s = besterPlanSicht(v, { ...porten, wochenTag: WT });
    expect(s.zeilen.map((z) => z.danach)).toEqual([false, true]);
    expect(s.hinweis).toBe("Davon ein Schritt nach dieser Woche (Mo 28.12.). „Plan senden“ sendet nur diese Woche.");
    expect(besterPlanSicht(V(), { ...porten, wochenTag: WT }).hinweis).toBe("");
    const g = gesteAus(v, s, { ruf: "r11" });
    expect(g.grund).toBe("22,5 Std. sind offen. Der beste Weg rettet 22,5 Std., nichts bleibt offen."); expect("stand" in g).toBe(false);
    expect(g.offen.every((x) => !/\.$/.test(x.text) || x.profil === "einsatzleiter")).toBe(true);
    expect(wahlLesen(g).ok).toBe(true);
  });
  it("⑨ une ligne décochée emporte tous ses pas, et ce qui n'était dit que pour elle", () => {
    const v = V(), s = besterPlanSicht(v, porten), g = gesteAus(v, s, { ruf: "r9", aus: new Set([s.zeilen[0].id]) });
    expect(g.schichten.map((x) => x.id)).toEqual([S2]);
    expect(g.offen.filter((x) => x.profil === "einsatzleiter")).toEqual([]);
    expect(gesteAus(v, s, { ruf: "r10", aus: new Set(s.zeilen.map((z) => z.id)) })).toBeNull();
  });
});

describe("le meilleur plan avant « Plan senden » · le message pour la feuille « Übernehmen » (gesteAus)", () => {
  it("④ tous les pas : la personne dans sa Schicht, le véhicule avec son conducteur, le lit et le reste dits « offen »", () => {
    const v = V(), g = gesteAus(v, besterPlanSicht(v, porten), { ruf: "r1" });
    expect(g.schichten).toEqual([{ id: S1, bau: "Beispielhausen Bf", von: 1000, personen: [{ name: "Ida Beispiel", id: "m7", funktion: "200 HELFER" }], fahrzeug: null },
      { id: S2, bau: "Beispielhausen Bf", von: null, personen: [], fahrzeug: { name: "XX-UE 101", id: "f1", fahrer: "Linus Muster", fahrerId: "m9" } }]);
    expect(g.offen.map((x) => x.profil)).toEqual(["unterkunft"]);   // « nicht zugesagt » : la feuille le dit elle-même, pas deux fois
    expect(JSON.stringify(g.offen)).not.toMatch(/Verfügbarkeit nicht erklärt|für 200/);   // le lit une seule fois ; jamais la paie   // jamais la paie
    const r = wahlLesen(g);
    expect(r.ok).toBe(true);
    expect(r.wahl.schichten).toHaveLength(2);
    expect(r.wahl.titel).toBe("Besserer Plan: 1 Person springt ein, 1 Fahrzeug wechselt");
  });
  it("④ bis · un pas décoché ne part pas", () => {
    const v = V(), s = besterPlanSicht(v, porten), g = gesteAus(v, s, { ruf: "r2", aus: new Set([0, 1]) });
    expect(g.schichten.map((x) => x.id)).toEqual([S2]);
    expect(g.schichten[0].personen).toEqual([]);
  });
  it("④ quater · le véhicule seul : la feuille ne parle que de lui, sans personne, sans promesse d'heures, sans tâche d'un pas décoché", () => {
    const v = V({ ueberblick: "22,5 Std. sind offen. Der beste Weg rettet 22,5 Std., nichts bleibt offen." }), o = v.optionen[0]; o.schritte.push({ schichtId: `${WT}|2|0`, personId: "m7", text: "200 HELFER auf „Probeheim Strecke“, Mo 28.12.2026, 22:00–06:00 Uhr", zuBestaetigen: [] });
    o.handarbeit = [{ text: "Unterkunft suchen für „Beispielhausen Bf“.", profil: "unterkunft" }, { text: "Zuerst die Abwesenheit eintragen. Sonst nimmt die App den Ersatz nicht an.", profil: "verwaltung" }, { text: "Im Wochenplan eintragen: 100 SI auf „Probeheim Strecke“, Mo 28.12.2026, 22:00–06:00 Uhr.", profil: "einsatzleiter" }, { text: "Übergabe von XX-UE 101 vormerken.", profil: "fuhrpark" }];
    const s = besterPlanSicht(v, porten), ohneMenschen = new Set(s.zeilen.filter((z) => !z.tut.some((t) => /XX-UE/.test(t))).map((z) => z.id)), g = gesteAus(v, s, { ruf: "r12", aus: ohneMenschen });
    expect(g.schichten.map((x) => [x.id, x.personen.length, x.fahrzeug.name])).toEqual([[S2, 0, "XX-UE 101"]]); expect(g.titel).toBe("Teil des besseren Plans: 1 Fahrzeug würde wechseln"); expect(wegFuerVerlauf(wahlLesen(g).wahl).titel).toBe("Teil des besseren Plans: 1 Fahrzeug wechselt"); expect(g.grund).not.toMatch(/22,5/);
    expect(g.offen.map((x) => x.text)).toEqual(["Übergabe von XX-UE 101 vormerken"]); expect(wahlLesen(g).ok).toBe(true);
    expect(gesteAus(v, s, { ruf: "r13" }).offen.map((x) => x.profil)).toEqual(expect.arrayContaining(["unterkunft", "verwaltung", "einsatzleiter", "fuhrpark"]));   // tout coché : rien ne disparaît
  });
  it("④ ter · une Schicht que l'app ne saurait pas retrouver : pas de message", () => {
    const v = V(); v.optionen[0].schritte[0].schichtId = "reserve:2026-12-25:200";
    expect(gesteAus(v, besterPlanSicht(v, porten), { ruf: "r3" })).toBeNull();
  });
});

describe("le meilleur plan avant « Plan senden » · à l'écran", () => {
  const JETZT = Date.parse("2026-12-24T10:00:00Z"), week = { tag: WT, monday: "2026-12-21" };
  const sicht = () => besterPlanSicht(V(), porten), html = (p) => renderToStaticMarkup(h(BesterPlanZeile, p));
  afterEach(() => besterPlanVorSendenSetzen(null));

  it("le lundi de Berlin", () => { expect(montagHeute(JETZT)).toBe("2026-12-21"); expect(montagHeute(Date.parse("2026-12-27T23:30:00Z"))).toBe("2026-12-28"); });
  it("⑤ clé éteinte : rien n'est rendu ; allumée, le premier rendu ne montre rien non plus (le calcul vient après l'affichage)", () => {
    besterPlanVorSendenSetzen(false);
    expect(renderToStaticMarkup(h(BesterPlanVorSenden, { jetzt: JETZT, darf: true, week }))).toBe("");
    expect(besterPlanVorSendenAn()).toBe(false); expect(BESTER_PLAN_VOR_SENDEN).toBe("planung:bester_plan_vor_senden_1224");
    besterPlanVorSendenSetzen(true);
    expect(renderToStaticMarkup(h(BesterPlanVorSenden, { jetzt: JETZT, darf: true, week, rechnen: () => { throw new Error("pas pendant le rendu"); } }))).toBe("");
  });
  it("⑤ la carte fermée : le chiffre fort, la phrase, puis Übernehmen (seul bouton plein), Ansehen, So senden ; aucun pas", () => {
    const t = html({ sicht: sicht(), onSoSenden: () => {} }), text = t.replace(/<style>[^]*?<\/style>/, "").replace(/<[^>]+>/g, "|");
    expect(t).toContain('data-anker="plan.bester-plan"');
    expect(text).toContain("|+22,5 Std. mehr möglich|"); expect(text).toContain("Besserer Plan möglich: 1 Person könnte einspringen, 1 Fahrzeug würde wechseln"); expect(text).toContain("|Vorschlag|");
    expect([...t.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])).toEqual(["Übernehmen", "Ansehen", "So senden"]);
    expect((t.match(/class="btn-prim"/g) || []).length).toBe(1);
    expect(t).not.toContain("plan.bester-plan-schritte");
  });
  it("⑤ « Ansehen » ouvert : une ligne par personne et jour, à cocher ; « Noch zu klären » une fois, avec ses gestes ; les boutons à la fin", () => {
    const s = sicht(), t = html({ sicht: s, auf: true, aus: new Set([s.zeilen[1].id]), onGeste: () => {} }), text = t.replace(/<style>[^]*?<\/style>/, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect((t.match(/<li>/g) || []).length).toBe(2);
    expect(text).toContain("Fr 25.12. · 07–15 Uhr Beispielhausen Bf Ida Beispiel könnte als Helfer einspringen · Bett suchen");
    expect(text).toContain("Linus Muster könnte XX-UE 101 fahren");
    expect((text.match(/Noch zu klären/g) || []).length).toBe(1);
    expect(text).not.toContain("200 HELFER"); expect(text).not.toContain("Fehlt noch");
    expect((t.match(/class="bpvs-aus"/g) || []).length).toBe(1);
    expect((t.match(/checked=""/g) || []).length).toBe(1);
    expect([...t.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])).toEqual(["Bett suchen", "Übernehmen", "Schließen"]);   // personne n'attend son plan : pas de « So senden »
  });
  it("⑤ bis · toutes les lignes décochées : « Übernehmen » se tait ; rien de mieux : la ligne calme, sans bouton", () => {
    const s = sicht();
    expect(html({ sicht: s, aus: new Set(s.zeilen.map((z) => z.id)) })).toMatch(/data-geste="bester-plan-uebernehmen"[^>]*disabled|disabled[^>]*data-geste="bester-plan-uebernehmen"/);
    const t = html({ sicht: besterPlanSicht(V({ optionen: [] }), porten) });
    expect(t).toContain("Dein Plan ist der beste, der heute geht."); expect(t).not.toContain("<button");
  });
  it("⑥ une autre semaine, ou un profil qui n'envoie pas : rien", () => {
    besterPlanVorSendenSetzen(true);
    expect(renderToStaticMarkup(h(BesterPlanVorSenden, { jetzt: JETZT, darf: true, week: { tag: "28.12-03.01.27", monday: "2026-12-28" } }))).toBe("");
    expect(renderToStaticMarkup(h(BesterPlanVorSenden, { jetzt: JETZT, darf: false, week }))).toBe("");
  });
});

describe("la ligne « Plan senden » · clé éteinte, l'écran d'hier", () => {
  it("⑧ aucune trace de la proposition dans la ligne", () => {
    besterPlanVorSendenSetzen(false);
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, weeks: [] };
    const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z", blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }], pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }] };
    const html = renderToStaticMarkup(h(PlanSendenZeile, { data, week, wi: 0, hinweise: {}, drole: "einsatzleiter", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} }));
    expect(html).not.toContain("bester-plan"); expect(html).not.toContain("bpvs");
    besterPlanVorSendenSetzen(null);
  });
});
