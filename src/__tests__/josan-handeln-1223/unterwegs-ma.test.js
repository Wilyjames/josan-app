// MA-1 (24.12.2026) — Josan dans l'app du Mitarbeiter : ce qui se dit sur le chantier. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => an.wert }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { emptyBlock } = await import("../../lib/woche.js");
// Dieses Haus prüft die erste Schicht allein. Seit Zug 44 lädt ein Import auch voll1224/ma.js, dessen Karten davor lesen ; sie haben ihre eigenen Prüfungen (ma-stimme-1224).
(await import("../../modules/assistent/voll1224/vorrang.js")).vorrangSetzen(null, null, null, null);

const JETZT = new Date("2026-12-24T05:00:00Z"), ICH = { person: { name: "Linus Probe", maId: "m1" }, drole: null };   // Donnerstag
const zelle = (name, id) => ({ gemeldet: name, maId: id, funktion: "150 SA", abgerechnet: "", abMaId: "" });
const block = () => { const b = emptyBlock(); b.titles = Array(7).fill("Musterheim Bf"); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: i < 5 ? "07:00-15:00" : "" }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i < 4 ? zelle("Linus Probe", "m1") : zelle("", ""))) }]; return b; };
const WELT = { maWochen: [{ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [block()] }] };
const u = (q, { welt = WELT, faden = [], k = ICH } = {}) => unterwegs(q, { welt, kontext: k, faden, jetzt: JETZT });
const kopf = (q, o) => { const r = u(q, o); return r && r.f ? r.f.saetze[0].text : r && r.satz ? `→ ${r.satz}` : null; }, tasten = (q, o) => u(q, o).f.gesten.map((g) => g.text), ganz = (q, o) => u(q, o).f.saetze.map((s) => s.text).join(" ");
beforeEach(() => { an.wert = true; });

const SAGT = {
  "Einen Vorschuss beantragst du im Bereich Team.": ["Wie bekomme ich einen Vorschuss?", "Wo beantrage ich einen Vorschuss?"], "Deine Nachrichten stehen im Bereich Team.": ["Habe ich neue Nachrichten?", "Was hat mir das Büro geschrieben?"],
  "Deinen Lohn rechne ich hier nicht aus.": ["Wie viel Geld bekomme ich diesen Monat?", "Wie hoch ist mein Stundenlohn?", "Was verdiene ich?"],
  "Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.": ["Es hat einen Unfall gegeben", "Der Kollege ist verletzt", "Unfall!", "wir hatten einen arbeitsunfall", "Was mache ich bei einem Unfall?", "Wie melde ich einen Unfall?"],
  "Krank melden kann sich jeder nur selbst, in seiner App.": ["Meld den Müller krank", "Melde bitte Max Muster ab morgen krank", "trag den Bruno krank ein"],
  "Verstanden, du kommst heute nicht.": ["Ich komm heute nicht", "Ich kann heute nicht arbeiten", "Kann heute nicht kommen", "ich schaff es heute nicht", "Ich bin heute nicht da", "Ich falle heute aus"],
  "Verstanden, du kommst nicht.": ["Ich komme morgen nicht zur Arbeit", "Ich kann übermorgen nicht"],
  "Verstanden, du kommst später.": ["Ich komm eine halbe Stunde später", "Wir stehen im Stau", "Hab verschlafen", "Komme zu spät", "bin im stau"],
  "Feierabend meldest du oben auf dieser Seite mit dem Knopf „Feierabend“.": ["Wir sind fertig um vier", "Ich mache Feierabend"],
  "→ Ich mache Feierabend": ["Bin fertig, Feierabend", "Feierabend", "Schicht vorbei", "sind fertig", "Schluss für heute"],   // MA-3 24.12 : die Karte gibt es jetzt
  "Das meldest du dem Fuhrpark.": ["Wie melde ich eine Panne?", "Wie melde ich einen Schaden am Auto?", "Das Auto ist kaputt", "Das Auto springt nicht an", "Der Bus hat einen Platten", "Batterie vom Transporter defekt"],
  "Geld zum Tanken beantragst du im Bereich Tank.": ["Ich muss tanken", "Wir brauchen Diesel", "Der Tank ist leer", "brauch sprit"],
  "Leute teilt die Einsatzleitung ein.": ["Ich brauche noch zwei Leute morgen", "Uns fehlt ein Kollege", "Wir sind zu wenig Leute", "Wir brauchen noch einen Sipo"],
  "Das meldest du der Materialwirtschaft.": ["Die Schienenzange fehlt", "Das Funkgerät ist kaputt", "die warnbake ist weg", "Mir fehlt eine Weste", "Zwei Lampen sind defekt"],
  "Deine Zeiten trägst du selbst ein.": ["Trag meine Stunden ein", "Stunden eintragen", "Schreib mir acht Stunden auf"],
  "Die Pause musst du nicht melden.": ["Wir haben Pause gemacht", "Hab keine Pause gemacht"],
  "Wer fehlt, sieht nur das Büro.": ["Wer fehlt heute?", "Wer ist heute krank?"],
  "→ Mit wem arbeite ich heute?": ["Wer ist heute dabei?", "Wer kommt heute?"], "→ Mit wem arbeite ich morgen?": ["Wer ist morgen dabei?"],
  "→ Wen kann ich anrufen?": ["Wer ist der Teamleiter?", "Gib mir die Nummer vom Teamleiter", "Wer ist mein Chef?"],
  "→ Wann kommt mein Geld?": ["Wann krieg ich mein Geld?"], "→ Muss ich am Wochenende arbeiten?": ["Hab ich am Wochenende frei?"], "→ Muss ich morgen arbeiten?": ["Habe ich morgen frei?"],
  "→ Urlaub beantragen": ["Ich will nächste Woche Urlaub"], "→ Beantrage Urlaub für Montag": ["ich brauch am Montag frei"],   /* S5 24.12 : der Tag geht mit */
  "Deine Dokumente stehen im Profil.": ["Wo finde ich meine Dokumente?", "Wo sind meine Papiere?"], "Die App gibt es nur auf Deutsch.": ["Wie ändere ich meine Sprache?", "Wie stelle ich die Sprache um?"],
  "Das änderst du im Profil, unter „Meine Daten“.": ["Wie ändere ich meine Adresse?", "Wo ändere ich meine Telefonnummer?", "Wie ändere ich meine Bankverbindung?"],
  "Der Leistungsnachweis von heute lädt gerade nicht.": ["Wo ist der Leistungsnachweis?", "Der Kunde will unterschreiben", "Der Leistungsnachweis fehlt"],
};
// Ce que Josan sait déjà : la phrase passe sans être touchée.
const BLEIBT = ["Bin krank", "Ich bin krank", "Ich bin ab morgen krank", "Wann muss ich morgen da sein?", "Wo muss ich morgen hin?", "Mit wem fahr ich morgen?", "Wo ist der Treffpunkt?", "Wieviel Stunden hab ich diesen Monat?", "Wieviel Urlaub hab ich noch?",
  "Wo schlafe ich heute?", "Welche Papiere fehlen mir?", "Was fehlt für meine Schicht?", "Wann ist meine nächste Schicht?", "Urlaub beantragen", "Was kommt diese Woche?", "Muss ich am 25.12. arbeiten?", "wer holt mich ab", "um wie viel uhr ist abfahrt",
  "Bin ich Sakra morgen?", "Ist mein Urlaub genehmigt?", "Mein Führerschein läuft wann ab?", "Kann ich meine Schicht tauschen?", "Wann habe ich wieder frei?",
  "Mir fehlt eine Unterschrift", "Mein Lohn fehlt", "Der Schlüssel fehlt", "Welches Auto habe ich morgen?", "Wie melde ich mich krank?", "Mir fehlt ein Tankbeleg", "Ich habe den Tankbeleg verloren", "Danke", "Guten Morgen",
  "Mit wem arbeite ich heute?", "Wen kann ich anrufen?", "Wann kommt mein Geld?", "Muss ich am Wochenende arbeiten?", "Muss ich morgen arbeiten?"];

describe("Wily dans l'app du Mitarbeiter", () => {
  for (const [soll, liste] of Object.entries(SAGT)) it(soll, () => { expect(liste.map((q) => [q, kopf(q)])).toEqual(liste.map((q) => [q, soll])); });
  it("ce que Wily sait déjà garde son chemin ; une phrase réécrite ne se réécrit pas", () => { expect(BLEIBT.map((q) => [q, u(q)]).filter(([, r]) => r)).toEqual([]); for (const r of [u("wie viel überstunden hab ich"), unterwegs("wie viel überstunden hab ich", { welt: WELT, kontext: ICH, faden: [], jetzt: JETZT, kennt: () => false })]) expect([undefined, "Wie viele Überstunden habe ich?"]).toContain(r ? r.satz : undefined);   /* gelesen, wie gesagt, oder umgeschrieben : beide Wege führen zu ma-f5 */ });
  it("le bouton ouvre SA Schicht du jour ; sans Schicht, le chemin par Team", () => {
    expect(u("Wir stehen im Stau").f.gesten[0]).toMatchObject({ text: "Schicht öffnen", ziel: { tab: "plan", weekTag: "21.12-27.12.26", tag: 3 } }); expect(ganz("Wir stehen im Stau")).toContain("Öffne deine Schicht");
    expect(tasten("Wir stehen im Stau", { welt: {} })).toEqual(["Team öffnen"]); expect(ganz("Ich komme morgen eine Stunde später")).toContain("Geh auf Team"); expect(tasten("Ich muss tanken")).toEqual(["Tank öffnen"]);
  });
  it("« Bist du krank? » : ja ouvre la Krankmeldung, nein dit à qui le dire", () => {
    const f = u("Ich komm heute nicht").f, faden = [{ id: "a1", text: "Ich komm heute nicht", f }]; expect(f.saetze.at(-1).text).toBe("Bist du krank?");
    expect(u("ja", { faden }).satz).toBe("Ich bin krank"); expect(kopf(u("nein", { faden }).satz)).toBe("Dann sag es gleich der Einsatzleitung.");
  });
  it("le Leistungsnachweis de ma journée : ouvert, donné, pas pour moi, pas lu", () => {
    const m = (mehr = {}, istSakra = true) => ({ welt: { mappe: { istSakra, schichten: [{ einsatz: { baustelle: "Musterheim Bf", weekTag: "w", block: 0, tag: 3 }, nachweis: { gemessen: true, pflichtig: true, zustand: null, ...mehr }, dokumente: { liste: [] } }] } } }), q = "Wo ist der Leistungsnachweis?";
    expect(ganz(q, m())).toBe("Der Leistungsnachweis von heute ist noch offen. Musterheim Bf: noch abzugeben."); expect(u(q, m()).f.gesten[0].ziel).toEqual({ tab: "antr", bereich: "ln" }); expect(kopf(q, m({ zustand: "geprueft" }))).toBe("Beim Leistungsnachweis ist heute nichts offen.");
    expect(kopf(q, m({}, false))).toBe("Den Leistungsnachweis macht der Sakra."); expect(ganz(q, m({ gemessen: false }))).toContain("lädt gerade nicht"); expect(kopf(q, { welt: { mappe: { schichten: [] } } })).toContain("keine Schicht");
  });
  it("Z0 : un blessé passe avant tout ordre, un Beinahe-Unfall n'est pas « nichts offen »", () => {
    const o = { person: { name: "Linus Probe", maId: "m1" }, drole: null }, w = (q) => unterwegs(q, { welt: WELT, kontext: o, faden: [], jetzt: JETZT, ordre: () => true, kennt: () => true }), t = (q) => { const r = w(q); return r && r.f ? r.f.saetze.map((s) => s.text).join(" ") : ""; };
    for (const q of ["kollege gefallen hier, bein tut weh, sag schnell chef", "Ein Kollege ist hingefallen und blutet", "Jemand ist zusammengebrochen", "Der Kollege ist verletzt", "ein Mann ist schwer verletzt", "Sein Arm ist gebrochen, sag dem Chef Bescheid"]) expect(t(q), q).toContain("sofort 112 anrufen"); expect(JSON.stringify(w("kollege gefallen, bein tut weh").f)).toContain("Unfall melden");
    for (const q of ["zug hat gefahren, kein warnung gekommen, schreib das auf", "Der Zug kam ohne Vorwarnung", "Fast ein Unfall eben am Gleis"]) { expect(t(q), q).toContain("Geht sofort aus dem Gleis"); expect(t(q), q).toContain("Eingetragen ist noch nichts."); }
    for (const q of ["Mir gefällt der Plan", "Die Schicht ist mir ausgefallen", "Kannst du mir einen Gefallen tun", "Ich bin krank, Rücken tut weh", "Mein Zug hat Verspätung", "Ohne Warnweste komme ich nicht", "Der Preis ist gefallen", "Niemand ist verletzt", "Er hat die Ruhezeit verletzt"]) expect(t(q), q).not.toMatch(/112/u);
  });
  it("clé AUS, ou compte sans nom : l'écran d'hier", () => { expect(u("Bin fertig", { k: { drole: null } })).toBeNull(); an.wert = false; expect(u("Bin fertig")).toBeNull(); });
});
