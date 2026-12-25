// ============================================================
//  24.12.2026 · « FRAG WILY » DANS LE TEAM DU MITARBEITER — BANC (clé team:wily_faden_1224).
//   ① la clé : absente ou autre valeur = AUS ; « an » = AN ;
//   ② la liste des Chats : AUS = la même liste, le même HTML ; AN = « Frag Wily » d'abord, sous la recherche, dans aucun compteur ;
//   ③ l'ordre qui attend : la règle est celle de la liste de Wily (istEntwurfZeile), par personne, une phrase redite ne compte qu'une fois ;
//   ④ « Für dich » : AUS, pas encore lu, Nur-Ansicht = l'objet reçu ; AN = le groupe « Wartet auf dein Ja » en tête, compté, qui mène au chat ;
//   ⑤ ce que l'habit lit (zeichen.js) est vraiment écrit par AuftragKarte ;
//   ⑥ le chat : l'accueil et ses quatre questions, le champ d'AssistentFrage ; une question apportée part tout de suite ;
//   ⑦ les portes vues de Team ; ⑧ le montage dans App.jsx et dans Team ; ⑨ le style reste sous #wily-faden (et le tiroir .wpl-lade) ; ⑩ le menu de l'avatar, Team déjà ouvert.
//  Monde inventé (s8-welt). Rendu par renderToStaticMarkup ; le doigt, le clavier et le défilement : le banc commun (vraie app), hors de ce fichier.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import AuftragKarte from "../../assistent/components/AuftragKarte.jsx";
import { istEntwurfZeile } from "../../assistent/handelnKonto.js";
import { AUFTRAEGE_KEY } from "../../../lib/assistent/auftraege.js";
import { VERLAUF_KEY } from "../../../lib/assistent/gedaechtnis.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { hasTeuer } from "../../../../scripts/lib/css-has-eben.mjs";
import { leichtText } from "../../../lib/assistent/leicht1224.js";
import { VERLAUF } from "../../assistent/handelnBueroHilfe.js";
import { welt as s8Welt, MALIK, woche } from "../../../lib/assistent/__tests__/s8-welt.js";
import TeamChats from "../../maTeamB1/TeamChats.jsx";
import TeamFuerDich from "../../maTeamB1/TeamFuerDich.jsx";
import { chatsZeilen, chatsZahlen } from "../../maTeamB1/chatsZeilen.js";
import { FUER_DICH_LEER } from "../../maTeamB1/useTeamFuerDich.js";
import { zurueckGeste } from "../../maTeamB1/teamZurueckGeste.js";
import { rueckTasteEinrichten } from "../../maB3/rueckTaste.js";
import { WILY_FADEN_SCHALTER, wilyFadenAn, wilyFadenSetzen } from "../schalter.js";
import { mitWilyZeile, mitWilyFuerDich, nachDerFeuille, wilyZeile } from "../imTeam.js";
import { letzteAntwort, wartetAufJa } from "../vorschau.js";
import { schrittWort, spalteGeht, standBreit, standWort, wortWeit, zeichenFuer, zeilenRolle, zustandFuer } from "../zeichen.js";
import { tuerenImTeam } from "../tueren.js";
import { WILY_BEISPIELE } from "../ersteFragen.js";
import WilyFaden from "../WilyFaden.jsx";

const JETZT = new Date(2026, 8, 28, 19, 5), an = () => schalterLeserSetzen(() => ({ [WILY_FADEN_SCHALTER]: "an" }));
afterEach(() => { schalterLeserSetzen(null); wilyFadenSetzen(null); });
const speicher = (karte) => ({ getItem: (k) => (k in karte ? JSON.stringify(karte[k]) : null), setItem() {} });
const ZEILEN = chatsZeilen({ jetzt: JETZT, unread: { k1: 1 }, baustellen: [{ id: "k1", baustelle: "Musterstadt Gbf", archiviert: false }, { id: "k2", baustelle: "Beispielhausen Bf", archiviert: false }],
  letzte: { k1: { von: "MA-17", text: "Ich bin am Tor.", ts: "2026-09-28T06:58:00" }, k2: { von: "MA-7", text: "Danke.", ts: "2026-09-27T08:00:00" } } });
const liste = (zeilen) => r(h(TeamChats, { zeilen, zahlen: { ...chatsZahlen(zeilen), fuerDich: 0, mitteilungen: 0 } }));

describe("① la clé", () => {
  it("absente, autre valeur, carte illisible : AUS ; « an » : AN", () => {
    for (const k of [null, () => ({}), () => ({ [WILY_FADEN_SCHALTER]: "ein" }), () => ({ [WILY_FADEN_SCHALTER]: true }), () => { throw new Error("illisible"); }]) { schalterLeserSetzen(k); expect(wilyFadenAn()).toBe(false); }
    an(); expect(wilyFadenAn()).toBe(true);
  });
});

describe("② la liste des Chats", () => {
  it("AUS : la même liste (le même objet), le même HTML", () => {
    schalterLeserSetzen(() => ({}));
    expect(mitWilyZeile(ZEILEN, { nurLesen: false })).toBe(ZEILEN); expect(liste(mitWilyZeile(ZEILEN))).toBe(liste(ZEILEN)); expect(liste(ZEILEN)).not.toContain("Wily");
  });
  it("AN : « Frag Wily » d'abord, après la recherche et avant les Baustellen, une seule ligne grise, dans aucun compteur", () => {
    an(); const z = mitWilyZeile(ZEILEN, { letzte: null }), html = liste(z);
    expect(z.map((x) => x.titel)).toEqual(["Frag Wily", ...ZEILEN.map((x) => x.titel)]); expect(chatsZahlen(z)).toEqual(chatsZahlen(ZEILEN));
    const wo = (t) => html.indexOf(t); expect(wo("Frag Wily")).toBeGreaterThan(wo("Baustelle, Kolleg:in oder Abteilung")); expect(wo("Frag Wily")).toBeLessThan(wo("Musterstadt Gbf"));
    expect(html).toContain("Dein Assistent aus dem Cockpit"); expect((html.match(/data-v="wily"/g) || []).length).toBe(1);
  });
  it("l'aperçu est sa dernière réponse ; en Nur-Ansicht, la phrase seule (la mémoire est celle de qui regarde)", () => {
    const sp = speicher({ [VERLAUF_KEY]: [{ text: "x", saetze: [] }, { text: "Wo?", saetze: ["Morgen ist der Treffpunkt am Tor 2.", "y"], zeit: "2026-09-28T17:00:00Z" }] });
    expect(letzteAntwort(sp)).toEqual({ text: "Morgen ist der Treffpunkt am Tor 2.", zeit: "2026-09-28T17:00:00Z" });
    expect(wilyZeile({ letzte: letzteAntwort(sp) }).vorschau).toBe("Morgen ist der Treffpunkt am Tor 2."); expect(wilyZeile({ nurLesen: true }).vorschau).toBe("Dein Assistent aus dem Cockpit");
    expect(letzteAntwort(null)).toBeNull(); expect(letzteAntwort({ getItem: () => "{kaputt" })).toBeNull();
  });
});

const A = (id, extra = {}) => ({ id, titel: "Entwurf: Frage an das Büro", frage: `Frag die Disposition ${id}`, stand: "offen", person: "Bruno Probe", geste: null, zeit: "2026-09-28T17:00:00Z", ...extra });
describe("③ l'ordre qui attend un « Ja »", () => {
  it("la même règle que la liste de Wily (istEntwurfZeile), ligne par ligne", () => {
    for (const a of [A("1"), A("2", { stand: "erledigt" }), A("3", { stand: "verworfen" }), A("4", { geste: { id: "x" } }), A("5", { frage: null }), A("6", { frage: "  " }), A("7", { stand: "gescheitert" })])
      expect(wartetAufJa(speicher({ [AUFTRAEGE_KEY]: [a] })).length === 1, a.id).toBe(istEntwurfZeile(a));
  });
  it("seulement ceux de cette personne ; une phrase redite dit où elle en est par sa dernière préparation", () => {
    const l = [A("neu", { frage: "Frag die Dispo", stand: "erledigt" }), A("b"), A("alt", { frage: "frag die  Dispo" }), A("fremd", { person: "Alba Testmann" })];
    expect(wartetAufJa(speicher({ [AUFTRAEGE_KEY]: l }), "Bruno Probe").map((x) => x.id)).toEqual(["b"]);
    expect(wartetAufJa(speicher({ [AUFTRAEGE_KEY]: l }), "Alba Testmann").map((x) => x.id)).toEqual(["fremd"]);
    expect(wartetAufJa(null)).toEqual([]); expect(wartetAufJa({ getItem: () => { throw new Error("zu"); } })).toEqual([]);
    expect(wartetAufJa(speicher({ [AUFTRAEGE_KEY]: [A("b")] }))[0]).toEqual({ id: "b", titel: "Frage an das Büro", frage: "Frag die Disposition b", zeit: "2026-09-28T17:00:00Z" });
  });
});

describe("④ « Für dich »", () => {
  const DATEN = { gruppen: [{ gruppe: "heute", label: "Heute & morgen", karten: [{ id: "f1", typ: "erinnerung", titel: "Weste", von: "Disposition", text: "", punkte: [], erledigtePunkte: [] }] }], tausch: [], ts1: [], n: 1, ue: 0, fehler: false };
  const warten = [{ id: "b", titel: "Frage an das Büro", frage: "Frag die Disposition, ob ich am Samstag tauschen kann.", zeit: null }];
  it("AUS, pas encore lu, Nur-Ansicht, rien qui attende : l'objet reçu", () => {
    schalterLeserSetzen(() => ({})); expect(mitWilyFuerDich(DATEN, { warten })).toBe(DATEN);
    an(); expect(mitWilyFuerDich(FUER_DICH_LEER, { warten })).toBe(FUER_DICH_LEER); expect(mitWilyFuerDich(DATEN, { warten, nurLesen: true })).toBe(DATEN); expect(mitWilyFuerDich(DATEN, { warten: [] })).toBe(DATEN); expect(mitWilyFuerDich(null, { warten })).toBeNull();
  });
  it("AN : « Wartet auf dein Ja » en tête, compté une fois, et il mène au chat avec sa phrase", () => {
    an(); const d = mitWilyFuerDich(DATEN, { warten }), html = r(h(TeamFuerDich, { daten: d }));
    expect(d.n).toBe(2); expect(DATEN.n).toBe(1); expect(DATEN.gruppen).toHaveLength(1);
    expect(d.gruppen.map((g) => g.label)).toEqual(["Wartet auf dein Ja", "Heute & morgen"]); expect(d.gruppen[0].karten[0].ziel).toEqual({ wily: true, frage: warten[0].frage, auftrag: "b" });
    expect(html).toContain('data-gruppe="wily"'); expect(html).toContain("Wily · Frag die Disposition, ob ich am Samstag tauschen kann."); expect(html.indexOf("Wartet auf dein Ja")).toBeLessThan(html.indexOf("Heute &amp; morgen"));
  });
});

describe("⑤ ce que l'habit lit dans une phrase", () => {
  it("l'état d'un ordre et le rôle de ses lignes : les mots qu'AuftragKarte écrit vraiment", () => {
    const befehl = { titel: "Frage an das Büro", wartetAufJa: true, pruefungen: [], auftrag: { id: "x", vorschau: ["Deine Frage senden"] }, entwurf: { art: "buero", zeilen: [["Deine Frage", "Ich möchte wissen, ob ich tauschen kann."], ["Kommt an", "Verwaltung & Einsatzleitung"]] } };
    const html = r(h(AuftragKarte, { befehl, stand: "offen", onJa() {}, onNein() {} })), sub = html.match(/<p class="jab-sub">([^<]+)<\/p>/)[1];
    expect(zustandFuer(sub)).toBe("wartet"); expect(standWort(sub)).toBe("Wartet auf dein Ja"); expect([...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => zeilenRolle(m[1]))).toEqual(["wort", "an"]);
    expect(standWort("Entwurf — so nicht möglich")).toBe("So nicht möglich"); expect(zustandFuer("Dein Auftrag")).toBe("da"); expect(zustandFuer("Schon erledigt, nichts mehr zu tun")).toBe("fertig"); expect(zeilenRolle("Grund")).toBe("");
    for (const [t, z, breit] of [["Entwurf — wartet auf dein Ja", "wartet", false], ["Noch nicht gesendet. Drück auf „Ja“.", "wartet", true], ["Noch nicht gesendet. So geht es nicht.", "da", true], ["Schon erledigt, nichts mehr zu tun", "fertig", true], ["Dein Auftrag", "da", false], ["Es fehlt noch etwas", "da", false]]) { expect(zustandFuer(t), t).toBe(z); expect(standBreit(t), t).toBe(breit); }
    for (const anker of ["assistent.befehl.entwurf", "assistent.befehl.vorschau", "assistent.befehl.ja", "assistent.befehl.nein"]) expect(html).toContain(`data-anker="${anker}"`);
  });
  it("l'étape de la trace se dit dans les mots que l'app a déjà pour elle ; toute autre étape reste telle quelle", () => {
    expect(schrittWort(VERLAUF)).toBe(leichtText(VERLAUF)); expect(schrittWort(VERLAUF)).toBe("Das wird gespeichert"); expect(fs.readFileSync("src/lib/assistent/auftragKatalog.js", "utf8")).toContain(`"${VERLAUF}"`);
    for (const t of ["Deine Frage an das Büro senden; die Antwort steht unter Anträge", "Das wird gespeichert", "", null]) expect(schrittWort(t), String(t)).toBeNull();
    const befehl = { titel: "Frage an das Büro", wartetAufJa: true, pruefungen: [], auftrag: { id: "x", vorschau: ["Deine Frage senden", VERLAUF] }, entwurf: { art: "buero", zeilen: [] } }, html = r(h(AuftragKarte, { befehl, stand: "offen", onJa() {}, onNein() {} }));
    expect([...html.match(/<ol class="jab-vorschau"[^>]*>(.*?)<\/ol>/)[1].matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1])).toEqual(["Deine Frage senden"]);   // 24.12, e1e9db455f1 : à côté d'une vraie étape, « Das wird gespeichert » ne se montre plus
    const nur = r(h(AuftragKarte, { befehl: { ...befehl, auftrag: { id: "x", vorschau: [VERLAUF] } }, stand: "offen", onJa() {}, onNein() {} }));
    expect([...nur.match(/<ol class="jab-vorschau"[^>]*>(.*?)<\/ol>/)[1].matchAll(/<li>([^<]*)<\/li>/g)].map((m) => schrittWort(m[1])), "seule, elle reste").toEqual(["Das wird gespeichert"]);
  });
  it("l'icône d'un fait", () => {
    const F = { "07:00–15:00, Musterstadt Gbf, Sicherungsposten": "uhr", "Einstieg in die Fahrgemeinschaft: Lager Musterstadt, 07:00 Uhr": "auto", "Treffpunkt: Tor 2, 05:40 Uhr": "ort", "Mo., 28.12., Musterstadt Gbf": "tag", "38,5 Stunden diese Woche": "uhr", "Nachweis G25 läuft ab": "papier", "Mit Alba Testmann": "person", "Heute bist du mit Alba Testmann da.": "person", "Fahrt: Mit Alba Testmann": "auto", "Sag es bitte mit anderen Worten.": "punkt", "Alles da.": "punkt" };
    for (const [satz, z] of Object.entries(F)) expect(zeichenFuer(satz), satz).toBe(z);
  });
  it("un mot plus large que la carte d'un téléphone se dit, la phrase se fait plus petite ; tout le reste garde sa taille", () => {
    const F = [["Morgen ist der Treffpunkt auf der Baustelle.", null], ["Einstieg in die Fahrgemeinschaft: 06:20 Uhr", null], ["Dein Unterweisungsnachweis fehlt.", null], ["Musterstadt-Obergeschossenhausen, 07:00–15:00", null], ["", null], ["Deine Krankenversicherungsnummer ist hinterlegt.", "1"], ["„Arbeitsunfähigkeitsbescheinigung“ fehlt", "2"]];
    for (const [satz, w] of F) expect(wortWeit(satz), satz).toBe(w);
  });
  it("« mot : valeur » en deux colonnes quand le mot est court et que la valeur y tient, mot par mot et en quatre lignes ; sinon la ligne reste comme avant", () => {
    const F = [["Fahrt:", "Mit Alba Testmann", true], ["Unterkunft:", " Haus Übungsblick · bis So 27.12.", true], ["Danach:", "Montag, 28.12.2026, 07:00–15:00, Musterstadt Gbf, Sicherungsposten", true],
      ["Erwartetes Material:", "Absperrgitter", false], ["Alba Testmann-Probe:", "Sicherungsposten", false], ["Nachweis:", "Baustelleneinrichtung", false], ["", "Alles da.", false],
      ["Hinweis:", "Der Schlüssel für den Lagerraum liegt beim Pförtner am Tor 2, bitte vor der Schicht dort abholen und danach zurückgeben.", false]];
    for (const [wort, wert, ja] of F) { expect(spalteGeht(wort, wert), wort + wert).toBe(ja); expect(spalteGeht(wort, wert, 30), wort + wert).toBe(!!wort && wort.length <= 12); }   // 30 : un écran large
    expect(spalteGeht("Fahrt:", "Mit Alba Testmann", 4)).toBe(false);   // petit téléphone, grande écriture
    expect(fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8")).toContain('<span className="ja-satz-w">');   // le mot gris porte vraiment ce nom
  });
});

const KONTEXT = { drole: null, person: { ...MALIK.person } }, wily = { Feld: AssistentFrage, ki: null, sprache: "de", maWochen: [woche()], kontext: KONTEXT, welt: () => s8Welt({ jetzt: JETZT }), tueren: { gehZu: () => true } };
const chat = (extra = {}) => r(h(WilyFaden, { wily, name: MALIK.person.name, onZurueck() {}, ...extra }));
describe("⑥ le chat", () => {
  it("l'accueil : qui il est, quatre vraies questions, et du cerveau seulement la ligne où l'on écrit", () => {
    const html = chat();
    expect(html).toContain('id="wily-faden"'); expect(html).toContain('data-wtm="start"'); expect(html).toMatch(/class="mx-chat mx-team-fil wtm"/);
    expect(html).toContain("Ich bin Wily."); expect(html).toContain("Dein Assistent"); expect(html).toContain("aus dem Cockpit");
    expect((html.match(/data-anker="ma-team\.wily\.beispiel"/g) || []).length).toBe(4); for (const b of WILY_BEISPIELE) expect(html).toContain(b.satz);
    expect((html.match(/id="assistent-eingabe"/g) || []).length).toBe(1); expect(html).toContain('placeholder="Frag mich etwas …"'); expect(html).not.toContain('class="ja-faden'); expect(html).not.toContain('role="tab"');
  });
  it("une question apportée (« Für dich ») ouvre la conversation, sans accueil ; les classes des fils de Team sont sur la conversation et sur le champ", () => {
    const html = chat({ frage: "Frag die Disposition", auftrag: "b" }); expect(html).toContain('data-wtm="gespraech"'); expect(html).not.toContain("ma-team.wily.start"); expect(html).toContain('id="assistent-eingabe"');
    expect(html).toMatch(/class="ja-faden [^"]*mx-msgs/); expect(html).toMatch(/class="ja-eingabe [^"]*mx-comp mx-wa-comp/);
  });
  it("ce que le cerveau reçoit : le monde, les données et la personne de l'hôte tels quels, tout le fil, jamais l'écran du bureau (`gross`) ; l'ordre repris garde son numéro", () => {
    let p = null; const Feld = (x) => { p = x; return null; }; r(h(WilyFaden, { wily: { ...wily, Feld }, name: "Bruno Probe", onZurueck() {}, frage: "Frag die Disposition", auftrag: "b" }));
    for (const k of ["ki", "sprache", "maWochen", "kontext", "welt"]) expect(p[k], k).toBe(wily[k]);
    expect(p.ganzerFaden).toBe(true); expect(p.gross).toBeUndefined(); expect(p.startFrage).toEqual({ text: "Frag die Disposition", t: "0", entwurfId: "b" }); expect(p.diktatAus).toBe(0); expect(p.reiter).toBe("gespraech");
  });
});

describe("⑦ les portes, vues de Team", () => {
  it("« Team » montre la liste ; un papier passe par « Heute » ; tout le reste part tel quel", () => {
    const gehZu = vi.fn(() => "x"), onListe = vi.fn(), andere = () => {}, t = tuerenImTeam({ gehZu, antragVorbereiten: andere }, onListe);
    t.gehZu({ tab: "chat" }); expect(onListe).toHaveBeenCalledTimes(1); expect(gehZu).not.toHaveBeenCalled(); expect(t.antragVorbereiten).toBe(andere);
    t.gehZu({ dokument: "d1" }); expect(gehZu.mock.calls.map((c) => c[0])).toEqual([{ tab: "heute" }, { dokument: "d1" }]);
    gehZu.mockClear(); const z = { tab: "plan", weekTag: "KW 40" }; expect(t.gehZu(z)).toBe("x"); expect(gehZu.mock.calls[0][0]).toBe(z); t.gehZu({ tab: "antr", bereich: "ln" }); t.gehZu(null); expect(gehZu).toHaveBeenCalledTimes(3);
  });
});

describe("⑧ le montage", () => {
  const app = fs.readFileSync("src/legacy/App.jsx", "utf8"), team = fs.readFileSync("src/modules/maTeamB1/TeamMaB1.jsx", "utf8");
  it("« Heute » et Team donnent à Wily le même monde et les mêmes portes, écrits une seule fois", () => {
    expect(app.match(/wilyWelt=\(\)=>/g)).toHaveLength(1); expect(app.match(/wilyTueren=\{/g)).toHaveLength(1);
    expect(app).toMatch(/welt=\{wilyWelt\}/); expect(app).toMatch(/tueren=\{wilyTueren\}/); expect(app).toMatch(/wily=\{\{Feld:AssistentFrage,[^\n]*welt:wilyWelt,tueren:wilyTueren\}\}/);
    expect(app).toContain('onOeffnen={()=>{if(wilyFadenAn()&&!teamAlt()){setAntrOeffne(null);setTeamZiel({wily:true});setTab("chat");return;}setTab("heute");');
  });
  it("Team : clé éteinte, ni ligne, ni chat, ni autre objet ; le chat n'est jamais importé d'office", () => {
    expect(team).toContain("const wilyAn = !!wily && wilyFadenAn();"); expect(team).toContain("wilyAn ? mitWilyZeile(zeilen, { nurLesen }) : zeilen"); expect(team).toContain("const fd = wilyAn ? { ...fdHaus, daten: fdDaten } : fdHaus;");
    expect(team).toContain('const wilyEl = wilyAn && ansicht === "wily" ?'); expect(team).not.toContain("WilyFaden.jsx"); expect(fs.readFileSync("src/modules/wilyTeam1224/imTeam.js", "utf8")).toContain('faul(() => import("./WilyFaden.jsx"))');
  });
  it("le téléphone ne tire pas la plateforme du bureau : aucun fichier d'ici ne l'importe (un seul import commun, et son morceau suit, même clé éteinte) ; la sphère est prise par son adresse", () => {
    for (const f of fs.readdirSync("src/modules/wilyTeam1224").filter((x) => /\.jsx?$/.test(x))) expect(fs.readFileSync(`src/modules/wilyTeam1224/${f}`, "utf8"), f).not.toMatch(/(?:from|import)\s*\(?\s*["'][^"']*wilyPlattform1224/);
    expect((chat().match(/<img src="[^"]*wilyPlattform1224\/bilder\/kugel\.webp"/g) || []).length).toBe(2); expect(fs.existsSync("src/modules/wilyPlattform1224/bilder/kugel.webp")).toBe(true);
  });
});

describe("⑨ le style", () => {
  const D = "src/modules/wilyTeam1224/stil/", blatt = fs.readdirSync(D).filter((f) => f.endsWith(".css")).map((f) => [f, fs.readFileSync(D + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")]);
  const ORT = /^(?:html\[data-tastatur\] )?(?:#wily-faden|:is\(#wily-faden,\.wpl-lade\))|^(?:\[data-theme="dark"\] )?:is\(\.maapp,\.teamapp\) \.wtm$|^\.maapp \.macontent:has\(>#wily-faden\)$|^\.maapp:has\(#wily-faden\) \.jd-knopf$/;
  const teile = (s) => { const l = [""]; let t = 0; for (const c of s) { if (c === "(" || c === "[") t += 1; if (c === ")" || c === "]") t -= 1; if (c === "," && !t) l.push(""); else l[l.length - 1] += c; } return l.map((x) => x.trim()); };
  it("chaque règle vit sous le chat : ni « Heute », ni le bureau, ni les autres fils ne changent ; aucun `:has()` cher, aucun !important", () => {
    for (const [f, t] of blatt) {
      const ohneAnim = t.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, "").replace(/@media[^{]*\{/g, "").replace(/url\("[^"]*"\)/g, "url()");
      const koepfe = [...ohneAnim.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((m) => teile(m[1].trim())); expect(koepfe.length, f).toBeGreaterThan(0);
      for (const k of koepfe) { expect(ORT.test(k), `${f} : ${k}`).toBe(true); expect(hasTeuer(k), `${f} : ${k}`).toBe(false); }
      expect(t, f).not.toContain("!important"); expect(t, f).not.toContain("@font-face");
    }
  });
  it("une seule police, celle de la maison (ordre du Chef) : `var(--jf)` ou `inherit`, jamais d'italique, aucune autre écriture chargée", () => {
    for (const [f, t] of blatt) {
      for (const m of t.matchAll(/font-family:([^;}]+)/g)) expect(m[1].trim(), f).toMatch(/^(?:inherit|var\(--jf.*\))$/);
      for (const m of t.matchAll(/[;{]font:([^;}]+)/g)) expect(m[1].trim(), f).toBe("inherit");
      expect(t, f).not.toMatch(/font-style:\s*(?:italic|oblique)/);
    }
    for (const f of fs.readdirSync("src/modules/wilyTeam1224").filter((x) => /\.jsx?$/.test(x))) expect(fs.readFileSync(`src/modules/wilyTeam1224/${f}`, "utf8"), f).not.toMatch(/newsreader|schrift\//i);
  });
});

describe("⑩ « Frag Wily » du menu de l'avatar, Team déjà ouvert sur sa liste", () => {
  // une fenêtre dont le retour arrive au tour suivant, comme dans un navigateur
  const fenster = () => { const pile = [{ josanOrt: "/ma/chat" }], h = new Set(); return { pile, setTimeout, clearTimeout, location: { href: "https://bank.test/ma/chat" }, addEventListener: (_, f) => h.add(f), removeEventListener: (_, f) => h.delete(f),
    history: { get state() { return pile[pile.length - 1]; }, pushState: (s) => { pile.push(s); }, replaceState: (s) => { pile[pile.length - 1] = s; }, back: () => { setTimeout(() => { pile.pop(); [...h].forEach((f) => f({})); }, 5); } } }; };
  const lauf = async (oeffnen) => { const w = fenster(), zu = vi.fn(), menue = rueckTasteEinrichten(w, () => {}); expect(w.pile).toHaveLength(2); menue.ab(); oeffnen(() => zurueckGeste({ offen: true, fenster: w, schliessen: zu }), w); await new Promise((r) => { setTimeout(r, 60); }); return { w, zu }; };
  it("le chat s'ouvre après le retour du menu et reste ouvert ; ensuite le Retour ramène à la liste, sans entrée morte", async () => {
    const { w, zu } = await lauf((auf, f) => nachDerFeuille(auf, f)); expect(zu).not.toHaveBeenCalled(); expect(w.pile).toHaveLength(2); expect(w.pile[1].maTeamFaden).toMatch(/^team-/); expect(w.pile[1].maB3Vue).toBeUndefined();
    w.history.back(); await new Promise((r) => { setTimeout(r, 20); }); expect(zu).toHaveBeenCalledTimes(1); expect(w.pile).toHaveLength(1);
  });
  it("témoin : ouvert tout de suite, le retour du menu le refermait", async () => { expect((await lauf((auf) => auf())).zu).toHaveBeenCalledTimes(1); });
  it("aucune feuille au sommet, ou pas d'historique : tout de suite ; un retour qui ne vient pas : après un court délai, une seule fois", async () => {
    const w = fenster(), auf = vi.fn(); nachDerFeuille(auf, w); expect(auf).toHaveBeenCalledTimes(1); nachDerFeuille(auf, null); expect(auf).toHaveBeenCalledTimes(2);
    w.pile.push({ maB3Vue: true }); nachDerFeuille(auf, w, 10); expect(auf).toHaveBeenCalledTimes(2); await new Promise((r) => { setTimeout(r, 30); }); expect(auf).toHaveBeenCalledTimes(3); w.history.back(); await new Promise((r) => { setTimeout(r, 20); }); expect(auf).toHaveBeenCalledTimes(3);
    expect(fs.readFileSync("src/modules/maTeamB1/TeamMaB1.jsx", "utf8")).toContain('nachDerFeuille(() => oeffne({ art: "wily" }))');
  });
});
