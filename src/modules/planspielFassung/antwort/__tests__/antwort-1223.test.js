// PLANSPIEL-FASSUNG · ANTWORT (G6 / L3b) — le message, les questions, la réponse après le « Ja ». Portes factices, monde inventé.
import { describe, it, expect } from "vitest";
import { handFensterMelden } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import ZUSTAENDIG from "../../../zwillingNeu/mein/zustaendig.gen.json";
import { fassungAntwortAn, FASSUNG_ANTWORT_SCHALTER } from "../schalter.js";
import { antwortWahl, fragenAus, moeglich, gekappt, standNachricht, werVon } from "../vertrag.js";
import { lesen, antwortTun, zurueck } from "../tun.js";
import { worteNeu } from "../worte.js";

const UM = Date.UTC(2026, 11, 23, 12), ANF = "vw.nachweisAblauf.dokumentAnfordern", TYP = "vw.dokumentTypen.dokumentTypLoeschen", KON = "st.wochenkontingent", f = () => {};
const G = { [ANF]: { id: ANF, text: "Dokument anfordern", ausfuehren: f }, [TYP]: { id: TYP, text: "Dokumenttyp in den Papierkorb legen", ausfuehren: f, rueckgaengig: f }, [KON]: { id: KON, text: "Wochenkontingent setzen", deckel: 2, deckelGrund: "Den Wert kennt nur ein Mensch" } };
const A = (id, geste, status, mehr = {}) => ({ id, geste, status, ablauf: geste === KON ? "D4.stammdaten.planungNachVertrag" : `D4.verwaltung.${geste.split(".")[1]}`, schritt: "x", entwurf: {}, erstellt_am: "2026-12-22T07:39:00Z", ...mehr });
const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "antwort", ruf: "r1", gruppe: `wartet_ja:${ANF}`, tun: "ja", ...mehr });
/** Un petit serveur ; `stumm` : la réponse d'une écriture se perd ; `blind` : après elle, plus rien ne se lit ; `kaputt` : l'id dont le geste échoue. */
function welt(l, o = {}) {
  const w = { l: structuredClone(l), rufe: [], ...o }, von = (id) => w.l.find((a) => a.id === id);
  const setz = (id, nach, grund) => { const a = von(id); w.rufe.push([nach, id, grund]); if (w.weist) return { lief: false, grund: "server", code: w.weist }; if (!["vorschlag", "wartet_ja", "einspruch_frist"].includes(a.status)) return { lief: false, grund: "server", code: "22023" }; a.status = nach; if (w.stumm === id) { w.weg = w.blind; return { lief: false, grund: "server", code: "" }; } return { lief: true, status: nach }; };
  w.P = { an: () => !w.aus, gestenLaden: async () => { w.geladen = true; }, gesteVon: (id) => G[id] || null, zustaendig: async () => ZUSTAENDIG,
    auftraege: { lesen: async ({ p_status }) => { w.gelesen = [...(w.gelesen || []), p_status.join()]; return w.weg || w.fehler ? { fehler: true, code: w.fehler || "" } : w.l.filter((a) => p_status.includes(a.status)).slice(0, 200); } },
    jaSagen: async (a) => (w.kaputt === a.id ? (von(a.id).status = "fehler", { lief: false, grund: "fehler" }) : w.halt === a.id ? { lief: false, grund: "stopp", text: "gehalten" } : setz(a.id, "ausgefuehrt")),
    neinSagen: async (a, g) => setz(a.id, { wartet_ja: "abgelehnt", vorschlag: "verworfen", einspruch_frist: "einspruch" }[a.status], g),
    rueckgaengigMachen: async (a) => { von(a.id).status = "rueckgaengig"; return { lief: true }; } };
  return w;
}
const DREI = [A("1", ANF, "wartet_ja"), A("2", ANF, "wartet_ja"), A("3", ANF, "wartet_ja")];

describe("Vertrag", () => {
  it("nur unsere Nachricht, nur eine bekannte Frage, nur eine Antwort, die passt", () => {
    for (const m of [null, {}, M({ kanal: "x" }), M({ art: "antwort-lesen" }), M({ v: 2 }), M({ ruf: " " }), M({ gruppe: null }), M({ gruppe: "ausgefuehrt:x" }), M({ gruppe: "wartet_ja:<b>" }), M({ gruppe: "constructor:x" }), M({ tun: "weg" }), M({ tun: "einspruch" }), M({ gruppe: `vorschlag:${KON}`, tun: "einspruch" }), M({ gruppe: `einspruch_frist:${ANF}`, tun: "nein" })]) expect(antwortWahl(m).ok).toBe(false);
    expect(antwortWahl(M({ boese: 1 }))).toEqual({ ok: true, wahl: { ruf: "r1", gruppe: `wartet_ja:${ANF}`, status: "wartet_ja", geste: ANF, tun: "ja" } });
    expect(antwortWahl(M({ gruppe: `einspruch_frist:${TYP}`, tun: "einspruch" })).ok).toBe(true); expect(antwortWahl(M({ gruppe: `vorschlag:${KON}`, tun: "nein" })).ok).toBe(true);
  });
  it("ein Ja nur, wo die App den Schritt ausführen kann", () => {
    expect(moeglich("wartet_ja", G[ANF])).toEqual(["ja", "nein"]); expect(moeglich("wartet_ja", {})).toEqual(["nein"]); expect(moeglich("vorschlag", G[ANF])).toEqual(["nein"]); expect(moeglich("vorschlag", G[ANF], "vorschlag_ja")).toEqual(["ja", "nein"]); expect(moeglich("vorschlag", G[KON], "stammdaten")).toEqual(["nein"]); expect([199, 200, 201, 999, 1000].map(gekappt)).toEqual([false, true, false, false, true]); expect(moeglich("einspruch_frist", G[TYP])).toEqual(["einspruch"]); expect(moeglich("ausgefuehrt")).toEqual([]);
  });
  it("gleiches Thema, gleicher Zustand: eine Frage ; Lohn wird nur gezählt ; wer zuständig ist, steht dabei", () => {
    const { gruppen, lohn } = fragenAus({ wartet_ja: [...DREI, A("4", TYP, "wartet_ja", { erstellt_am: "2026-12-20T07:00:00Z" }), A("5", "x.lohn", "wartet_ja", { ablauf: "D1.lohn.pruefen" })], vorschlag: [A("6", KON, "vorschlag")], einspruch_frist: [] }, { gesteVon: (id) => G[id] || null, zustaendig: ZUSTAENDIG });
    expect(gruppen.map((x) => [x.id, x.anzahl, x.wer.join()])).toEqual([[`wartet_ja:${ANF}`, 3, "Verwaltung"], [`wartet_ja:${TYP}`, 1, "Verwaltung"], [`vorschlag:${KON}`, 1, "Einsatzleitung"]]); expect(lohn).toBe(1);
    expect(werVon([{ ablauf: "D9.unbekannt" }], ZUSTAENDIG)).toEqual(["Geschäftsführung"]);
  });
  it("an die Seite gehen Fragen und Zahlen, nie ein Name oder eine Kennung ; eine Abwesenheit sagt ihren Schritt nicht", async () => {
    const w = welt([A("geheim-1", ANF, "wartet_ja", { entwurf: { ma: "ma-7", Name: "Erika Muster" } }), A("2", KON, "vorschlag"), A("3", "ab.au", "wartet_ja", { ablauf: "D1.abwesenheit.auNachreichen" })]), m = standNachricht(await lesen(w.P), "r", UM);
    expect(m).toMatchObject({ art: "antwort-stand", ruf: "r", gelesen: true, um: "2026-12-23T12:00:00.000Z", lohn: 0 }); expect(JSON.stringify(m)).not.toMatch(/geheim-1|ma-7|Erika/);
    const x = Object.fromEntries(m.gruppen.map((q) => [q.k, q])); expect(x[`wartet_ja:${ANF}`]).toMatchObject({ thema: "Dokument anfordern", anzahl: 1, darf: ["ja", "nein"], rueck: false, wer: ["Verwaltung"], ort: { pfad: "/dokumente" } });
    expect(x[`vorschlag:${KON}`]).toMatchObject({ darf: ["nein"], grenze: "Den Wert kennt nur ein Mensch", ort: { pfad: "/stamm" } }); expect(x["wartet_ja:ab.au"]).toMatchObject({ thema: "Schritt einer Abwesenheit", darf: ["nein"] });
  });
  it("nicht gelesen bleibt nicht gelesen, nie „nichts offen“", async () => {
    for (const [o, satz] of [[{ fehler: "42501" }, "nicht offen"], [{ fehler: "55000" }, "am Server aus"], [{ aus: true }, "ausgeschaltet"]]) { const n = standNachricht(await lesen(welt(DREI, o).P), "r", UM); expect(n.gelesen).toBe(false); expect(n.gruppen).toBe(undefined); expect(n.satz).toContain(satz); }
    expect((await lesen({ ...welt(DREI).P, gestenLaden: async () => { throw new Error("x"); } })).gelesen).toBe(false);
  });
  it("ein einfacher Vorschlag: Ja nur, wenn die App es erlaubt (zwilling:vorschlag_ja_1223), und über ihren eigenen Weg", async () => {
    const w = welt([A("1", TYP, "vorschlag"), A("2", KON, "vorschlag")]); expect((await lesen(w.P)).gruppen.map((x) => x.darf)).toEqual([["nein"], ["nein"]]);
    w.P.zusatz = (a) => (a.geste === TYP ? "vorschlag_ja" : "stammdaten"); w.P.vorschlagAnnehmen = async (a) => { w.rufe.push(["vorschlagJa", a.id]); return { lief: true }; };
    const r = await lesen(w.P); expect(r.gruppen.map((x) => [x.geste, x.darf])).toEqual([[TYP, ["ja", "nein"]], [KON, ["nein"]]]); expect(standNachricht(r, "r", UM).gruppen.map((x) => x.grenze !== "")).toEqual([false, true]);
    expect(await antwortTun(w.P, [{ ...w.l[0] }], "ja")).toMatchObject({ stand: "ganz", fertig: ["1"] }); expect(w.rufe).toEqual([["vorschlagJa", "1"]]);
  });
  it("200 je Zustand ist die Grenze des Servers: die Zahl heißt dann „mindestens“, die andere bleibt genau", async () => {
    const w = welt([...Array.from({ length: 230 }, (_, i) => A(`k${i}`, KON, "vorschlag")), ...DREI]), r = await lesen(w.P);
    expect(r.gruppen.map((x) => [x.status, x.anzahl, x.mindestens])).toEqual([["wartet_ja", 3, false], ["vorschlag", 200, true]]); expect(w.gelesen.sort()).toEqual(["einspruch_frist", "vorschlag", "wartet_ja"]); expect(w.rufe).toEqual([]); expect(w.geladen).toBe(true);
  });
});

describe("Schalter", () => {
  it("AUS: kein Ohr ; an: nur seines", () => {
    expect(fassungAntwortAn(() => "an")).toBe(false); expect(fassungAntwortAn(() => { throw new Error("x"); })).toBe(false);
    const n = (...an) => { const e = handFensterMelden({ a: 1 }, (k) => an.includes(k), () => "master"); return e ? e.props.children.length ?? 1 : 0; };
    expect(n()).toBe(0); expect(n(FASSUNG_ANTWORT_SCHALTER)).toBe(1); handFensterMelden(null, () => false);
  });
});

describe("Die Antwort", () => {
  it("Ja: nur die ausgewählten Zeilen, jede einmal", async () => { const w = welt(DREI), r = await antwortTun(w.P, DREI.slice(0, 2), "ja"); expect(r).toEqual({ stand: "ganz", satz: "2 Aufträge ausgeführt.", fertig: ["1", "2"] }); expect(w.rufe.map((x) => x[1])).toEqual(["1", "2"]); expect(w.l[2].status).toBe("wartet_ja"); });
  it("Nein und Einspruch mit Grund ; nichts wird ausgeführt", async () => {
    const w = welt([A("1", KON, "vorschlag"), A("2", TYP, "einspruch_frist")]); expect((await antwortTun(w.P, [w.l[0]].map((x) => ({ ...x })), "nein", { grund: "steht im Vertrag" })).satz).toBe("1 Auftrag abgelehnt."); expect((await antwortTun(w.P, [{ ...w.l[1] }], "einspruch")).satz).toBe("1 Auftrag gestoppt.");
    expect(w.rufe).toEqual([["verworfen", "1", "steht im Vertrag"], ["einspruch", "2", ""]]);
  });
  it("die Antwort ging verloren: der Server sagt, was gilt, und die nächsten laufen weiter ; blind heißt es „nicht gelesen“", async () => {
    const w = welt(DREI, { stumm: "2" }); expect(await antwortTun(w.P, DREI, "ja")).toEqual({ stand: "ganz", satz: "3 Aufträge ausgeführt.", fertig: ["1", "2", "3"] });
    const u = await antwortTun(welt(DREI, { stumm: "2", blind: true }).P, DREI, "ja"); expect(u.stand).toBe("teilweise"); expect(u.satz).toBe("1 Auftrag ausgeführt. Ob der nächste gespeichert ist, ist nicht gelesen. 1 Auftrag ist nicht bestätigt. 1 Auftrag ist noch offen.");
  });
  it("ein Schritt misslingt: angehalten, gezählt, gesagt ; ein gestoppter Bereich hält nur sich selbst", async () => {
    const r = await antwortTun(welt(DREI, { kaputt: "2" }).P, DREI, "ja"); expect(r).toMatchObject({ stand: "teilweise", fertig: ["1"] }); expect(r.satz).toMatch(/^1 Auftrag ausgeführt\. Der Schritt ist nicht gelungen.*2 Aufträge sind noch offen\.$/);
    const h = await antwortTun(welt(DREI, { halt: "1" }).P, DREI, "ja"); expect(h.stand).toBe("ganz"); expect(h.satz).toBe("2 Aufträge ausgeführt. 1 Auftrag: Dein Ja ist gespeichert. Der Bereich ist gestoppt, ausgeführt wird nach „Wieder starten“.");
  });
  it("Weigerung und zweites Gerät: gesagt, nichts behauptet", async () => {
    expect(await antwortTun(welt(DREI, { weist: "42501" }).P, DREI.slice(0, 1), "ja")).toMatchObject({ stand: "nichts", fertig: [] }); const w = welt([A("1", ANF, "ausgefuehrt")]); const r = await antwortTun(w.P, [DREI[0]], "nein"); expect(r.stand).toBe("nichts"); expect(r.satz).toContain("schon jemand beantwortet");
  });
  it("Rückgängig nimmt genau das Getane zurück, auch wenn eines fehlt", async () => {
    const w = welt([A("1", TYP, "ausgefuehrt"), A("2", TYP, "ausgefuehrt")]); expect(await zurueck(w.P, ["1"])).toEqual({ stand: "zurueck", satz: "1 Auftrag zurückgenommen." }); expect(w.l.map((a) => a.status)).toEqual(["rueckgaengig", "ausgefuehrt"]);
    expect((await zurueck(w.P, ["2", "9"])).satz).toContain("1 nicht"); expect((await zurueck(welt([], { fehler: "x" }).P, ["1"])).stand).toBe("nichts");
  });
});

describe("Worum es geht, in Worten", () => {
  const w = worteNeu({ mitarbeiter: [{ id: 7, name: "Erika Muster" }], verwaltung: { dokumentTypen: [{ id: "t1", name: "Ersthelfer" }], maDokumente: [{ id: "d1", typId: "t1", mitarbeiterId: "7", ablaufAm: "2027-01-15" }, { id: "d2", typId: "t1", mitarbeiterId: "7", ablaufAm: "2029-01-15" }] } });
  it("Person, Dokument, Datum ; Fehlendes heißt „nicht gelesen“, eine Kennung steht nie da", () => {
    expect(w({ entwurf: { ma: "7", typ: "t1", dok: "d1", stufe: "rot" } })).toBe("Erika Muster · Ersthelfer · gültig bis 15.01.2027"); expect(w({ entwurf: { dok: "d1", neuer: "d2" } })).toBe("Erika Muster · Ersthelfer · gültig bis 15.01.2027 · ersetzt durch gültig bis 15.01.2029");
    expect(w({ entwurf: { ma: "9", typ: "t9" } })).toBe("Person nicht gelesen · Dokumenttyp nicht gelesen"); expect(w({ entwurf: { dok: "d9" } })).toBe("Dokument nicht gelesen"); expect(w({})).toBe("ohne weitere Angaben");
    expect(worteNeu()({ entwurf: { ma: "7" } })).toBe("Person nicht gelesen");
  });
});
