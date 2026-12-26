// S2-HANDELN (24.12.2026) — une journée à la voix, en Einsatzleitung : ce qui se dit sur la route devient une réponse courte, une seule question, et un lien.
import { describe, it, expect, vi, beforeEach } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => an.wert }));
const { unterwegs, fragtZurueck, kurzGesagt, ergebnisGesagt, fertigGelesen, ausNebensatz, ortImSatz } = await import("../../modules/assistent/unterwegs.js");
const { darfSchreiben } = await import("../../lib/roles.js"); const { emptyBlock } = await import("../../lib/woche.js"); const { teamAmTag } = await import("../../modules/assistent/handelnEmpfaenger.js");

const JETZT = new Date("2026-12-24T05:00:00Z");   // Donnerstag
const zelle = (name, id) => ({ gemeldet: name, maId: id, funktion: "100 SI", abgerechnet: "", abMaId: "" });
const block = (titel, leute) => { const b = emptyBlock(); b.titles = Array(7).fill(titel); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: i < 5 ? "07:00-15:00" : "", kunde: "K", anr: "A-1" }));
  b.pers = leute.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i < 5 ? zelle(n, id) : zelle("", ""))) })); return b; };
const MA = [["Dario Beispiel", "m1"], ["Ida Fantasius", "m2"], ["Kira Vorlage", "m3"], ["Emil Leitung", "m9"], ["Johanna Doppel", "m5"], ["Johanna Zweifach", "m6"]].map(([name, id]) => ({ id, name }));
const welt = (mehr = {}) => ({ data: { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [block("Beispielhausen Bf", [["Dario Beispiel", "m1"]]), block("Musterstadt Gbf", [["Kira Vorlage", "m3"]])] }], stammdaten: { mitarbeiter: MA } }, antraege: [], wissen: { r_fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101", mitarbeiterId: "m1" }] } }, ...mehr });
const K = { drole: "einsatzleiter", person: { name: "Emil Leitung", maId: "m9" } };
const u = (q, { faden = [], w = welt(), k = K } = {}) => unterwegs(q, { welt: w, kontext: k, faden, jetzt: JETZT });
const texte = (r) => r.f.saetze.map((s) => s.text), eineFrage = (r) => expect(texte(r).join(" ").match(/\?/g) || []).toHaveLength(r.f.art === "praezisierung" && /\?$/.test(texte(r).at(-1)) ? 1 : 0);
beforeEach(() => { an.wert = true; });

describe("Wily unterwegs", () => {
  it("Z0, Prüfung 24.12. : eine Sache ist kein Text ; ein Satz über die Sache geht hinaus", () => {
    for (const q of ["schick Dario Beispiel seine novemberabrechnung nochmal", "schick Dario Beispiel die adresse und den code von der tür"]) { const r = u(q); expect(texte(r)[0]).toBe("Dateien und Daten kann ich noch nicht mitschicken. Es ist nichts gesendet."); expect(texte(r).at(-1)).toBe("Was soll ich Dario Beispiel schreiben?"); }
    expect(u("Schreib Dario Beispiel, die Abrechnung ist fertig").satz).toBe("Schick Dario Beispiel eine Nachricht: Die Abrechnung ist fertig.");
    expect(u("Sag Dario Beispiel, er soll seinen Lohnzettel holen").satz).toBe("Schick Dario Beispiel eine Nachricht: Du sollst deinen Lohnzettel holen.");
  });
  it("Z0, Prüfung 24.12. : « er soll … » an die Person selbst heißt « Bitte … », nie « Er soll »", () => {
    expect(u("schreib dem Dario Beispiel er soll endlich den krankenschein schicken").satz).toBe("Schick Dario Beispiel eine Nachricht: Du sollst endlich den krankenschein schicken.");
    expect(u("Sag Ida Fantasius, sie soll mich morgen mittag kurz anrufen").satz).toBe("Schick Ida Fantasius eine Nachricht: Du sollst mich morgen mittag kurz anrufen.");
    expect(u("Sag Dario Beispiel, er kann seinen Ausweis abholen").satz).toBe("Schick Dario Beispiel eine Nachricht: Du kannst deinen Ausweis abholen.");
  });
  it("Z0, Prüfung 24.12. : nach « Was soll ich schreiben? » geht ein Satz über jemand anderen, Geld oder ein Auftrag nicht ungefragt hinaus ; « Gib … frei » ist keine Nachricht", () => {
    const r = u("Schick Ida Fantasius eine Nachricht"), faden = [{ id: "a", text: "x", f: r.f }];
    for (const q of ["kira kriegt ab januar 19,50", "Lösch die Schadenmeldung von Dario", "Kira kommt morgen später"]) { const n = u(q, { faden }); expect(texte(n).at(-1)).toBe("Soll ich das so schreiben, oder ist es etwas Neues?"); expect(n.f.vorschlaege.map((v) => v.text)).toEqual(["An Ida Fantasius schreiben", "Etwas Neues"]); expect(n.f.vorschlaege[0].frage).toContain("Schick Ida Fantasius eine Nachricht: "); expect(n.f.vorschlaege[1].frage).toBe(q); }
    expect(u("Ida soll um 6 da sein", { faden }).satz).toBe("Schick Ida Fantasius eine Nachricht: Ida soll um 6 da sein.");
    for (const q of ["Gib den Urlaub von Kira Vorlage frei.", "Gib Ida Fantasius die freie Tankkarte ab dem 4. Januar.", "Gib bitte die drei Belege von Kira Vorlage frei."]) expect(JSON.stringify(u(q) || {})).not.toMatch(/Nachricht/);
  });
  it("le banc a bien son monde", () => { expect(teamAmTag(welt(), "Beispielhausen Bf", "2026-12-24").map((x) => x.name)).toEqual(["Dario Beispiel"]); });
  it("clé AUS, ou sans profil de bureau : rien ne change", () => { an.wert = false; expect(u("Dario Beispiel ist heute krank")).toBeNull(); an.wert = true; expect(u("Dario Beispiel ist heute krank", { k: { person: K.person } })).toBeNull(); });
  it("quelqu'un manque : ce qui est vrai, une question, les liens ; jamais le mot « krank »", () => {
    const r = u("Dario Beispiel ist heute krank"); expect(texte(r)).toEqual(["Dario Beispiel ist heute noch nicht als abwesend eingetragen.", "Eingeteilt: 07:00 bis 15:00, Beispielhausen Bf.", "Soll ich Ersatz suchen?"]); eineFrage(r); expect(r.f.gesten[0].ziel).toMatchObject({ view: "plan", weekTag: "21.12-27.12.26", bi: 0 }); expect(JSON.stringify([r.f.saetze, r.f.vorschlaege.map((v) => v.text), r.f.gesten])).not.toMatch(/krank/i);   // nur im Auftrag, den die Person selbst so gesagt hat
    expect(r.f.vorschlaege.map((v) => v.frage).at(-1)).toBe("Trag eine Krankmeldung für Dario Beispiel ein am 24.12.2026");
    const da = welt({ antraege: [{ name: "Dario Beispiel", maId: "m1", typ: "krank", status: "genehmigt", von: "2026-12-23", bis: "2026-12-27" }] }); expect(texte(u("Dario kommt heute nicht", { w: da }))[0]).toBe("Dario Beispiel ist heute schon als abwesend eingetragen.");
    expect(texte(u("Dario ist krank", { w: welt({ antraege: null }) }))[0]).toMatch(/nicht gelesen/); expect(texte(u("Ida Fantasius ist krank")).at(-1)).toBe("Soll ich die Abwesenheit eintragen?");
    // ohne Grund rät Wily nicht ; ein Auftrag oder ein Zeitraum geht sofort an die Karte ; wer nicht eintragen darf, fragt weiter die Verwaltung
    const o = u("Ida Fantasius kommt heute nicht"); expect(texte(o).at(-1)).toBe("Was soll ich eintragen?"); expect(o.f.vorschlaege.map((v) => v.text)).toEqual(["Krankmeldung", "Urlaub"]);
    for (const s of ["Trag Ida Fantasius von heute bis Freitag krank ein", "Ida Fantasius ist bis Freitag krank", "Trag für Ida Fantasius Urlaub ein"]) { const r = u(s); if (r) expect(r.satz, s).toMatch(/^(?:Trag (?:eine Krankmeldung|Urlaub)|Verlängere die Krankmeldung) (?:für|von) Ida Fantasius /u); }
    expect(darfSchreiben("abwesenheit", "statistiker", null)).toBe(false); expect(texte(u("Ida Fantasius ist krank", { k: { ...K, drole: "statistiker" } })).at(-1)).toBe("Soll die Verwaltung die Abwesenheit eintragen?");
  });
  it("moi, une question, ou un nom double : pas la même réponse", () => { expect(u("Ich bin krank").satz).toMatch(/^Frag die (?:Verwaltung|Geschäftsführung): Ich bin krank\./u); expect(u("Emil Leitung ist krank")).toBeNull(); expect(u("Wer ist heute krank?")).toBeNull(); for (const q of ["Dario wie oft krank dies jahr", "Dario Beispiel, wie viele Tage krank"]) { const r = u(q); expect(r === null || /^⇢pers-f32 /u.test(r.satz), q).toBe(true); }   /* Z0 26.12 : eine Frage nach den Krankheitstagen, keine Krankmeldung */ expect(texte(u("Johanna ist krank"))).toEqual(["Mehrere Personen heißen Johanna.", "Wen meinst du? Sag bitte Vor- und Nachnamen."]); });
  it("« ja » répond à la question de Wily, « ihn » est la personne dont on parle", async () => {
    const r = u("Dario Beispiel ist heute krank"), faden = [{ id: "a1", text: "Dario Beispiel ist heute krank", f: r.f }]; expect(u("ja", { faden }).satz).toBe("Wer kann am 24.12.2026 für Dario Beispiel einspringen?"); expect(texte(u("nein danke", { faden }))).toEqual(["Gut, ich mache nichts."]); expect(u("ja")).toBeNull();
    const e = u("Wer kann für ihn einspringen", { faden }), f = await e.lies(welt(), async (o) => { expect(o).toMatchObject({ person: "Dario Beispiel", von: "2026-12-24", bis: "2026-12-24" }); return { gelesen: true, stellen: [{ baustelle: "Beispielhausen Bf", zeit: "07:00-15:00", personen: [{ name: "Ida Fantasius", offen: ["Nachweis noch nicht geprüft"] }, { name: "Kira Vorlage", offen: [] }] }] }; });
    expect(f.saetze.map((s) => s.text)).toEqual(["Für Dario Beispiel heute passt Ida Fantasius am besten.", "Vorher klären: Nachweis noch nicht geprüft.", "Beispielhausen Bf, 07:00-15:00.", "Danach: Kira Vorlage.", "Soll ich das im Plan vorbereiten?"]); expect(f.vorschlaege[0].frage).toBe("Such einen Ersatz für Dario Beispiel am 24.12.2026");
    expect((await e.lies(welt(), async () => ({ gelesen: false }))).saetze[0].text).toMatch(/nicht gelesen/); expect(u("Wer kann für ihn einspringen")).toBeNull(); expect(u("Wer kann heute übernehmen?", { faden })).toBeNull();
  });
  it("la Besatzung a sa propre carte : Wily ne demande pas de texte", () => {
    for (const q of ["Informiere die Besatzung von Dario Beispiel morgen", "Schreib den Mitfahrern von Dario Beispiel am Montag"]) expect(u(q), q).toBeNull();
    expect(texte(u("Schreib Dario Beispiel")).at(-1)).toBe("Was soll ich schreiben?");
  });
  it("le retard : à la Baustelle dite, sinon une question", () => {
    expect(u("Wir kommen heute eine Stunde später nach Beispielhausen").satz).toBe("Schick dem Team von Beispielhausen Bf am 24.12.2026 eine Nachricht: Wir kommen heute eine Stunde später.");
    const r = u("Wir stehen im Stau"); eineFrage(r); expect(r.f.vorschlaege.map((v) => v.text)).toEqual(["Beispielhausen Bf", "Musterstadt Gbf"]); expect(u("Musterstadt", { faden: [{ id: "a", text: "Wir stehen im Stau", f: r.f }] }).satz).toBe("Schick dem Team von Musterstadt Gbf am 24.12.2026 eine Nachricht: Wir stehen im Stau."); expect(u("Wer kommt heute später?")).toBeNull();
  });
  it("une nouvelle dictée sans deux-points ; sans texte, Wily le demande", () => {
    expect(u("Schick der Kolonne in Musterstadt wir kommen eine Stunde später").satz).toBe("Schick dem Team von Musterstadt Gbf am 24.12.2026 eine Nachricht: Wir kommen eine Stunde später."); expect(u("Sag der Kolonne in Beispielhausen Bescheid, wir kommen später").satz).toMatch(/Nachricht: Wir kommen später\.$/);
    expect(u("Sag Kira Vorlage dass wir eine Stunde später kommen").satz).toBe("Schick Kira Vorlage eine Nachricht: Wir kommen eine Stunde später."); expect(u("Schick Ida Fantasius eine Nachricht Treffpunkt ist Tor Nord").satz).toBe("Schick Ida Fantasius eine Nachricht: Treffpunkt ist Tor Nord.");
    const r = u("Schick Ida Fantasius eine Nachricht"); expect(texte(r).at(-1)).toBe("Was soll ich schreiben?"); expect(u("Treffpunkt ist Tor Nord", { faden: [{ id: "a", text: "x", f: r.f }] }).satz).toBe("Schick Ida Fantasius eine Nachricht: Treffpunkt ist Tor Nord."); expect(u("Schick Ida Fantasius eine Nachricht: Dario ist krank")).toBeNull();
  });
  it("Urlaub, Fahrzeug, Anruf, mein Einsatz", () => {
    const r = u("Ida Fantasius möchte am Freitag Urlaub"); eineFrage(r); expect(r.f.vorschlaege[0].frage).toBe("Trag für Ida Fantasius Urlaub ein vom 25.12.2026 bis 25.12.2026"); const tag = u("Ida Fantasius möchte Urlaub"); expect(texte(tag).at(-1)).toBe("An welchem Tag?"); expect(texte(u("Freitag", { faden: [{ id: "a", text: "x", f: tag.f }] }))[0]).toMatch(/morgen nicht eingeteilt/);
    for (const q of ["Bereite die Meldung an die Versicherung für XX-UE 101 vor: Panne am 22.12.", "Lege einen Werkstatt-Termin für XX-UE 101 an: Kupplung defekt"]) expect(JSON.stringify(u(q)), q).not.toContain("fällt aus");   // ein eigener Auftrag, kein Ausfall von heute
    const d = u("Das Auto XX-UE 101 springt nicht an"); eineFrage(d); expect(texte(d)).toEqual(["XX-UE 101 fällt aus.", "Zugeordnet ist es Dario Beispiel.", "Soll der Fuhrpark ein Ersatzfahrzeug stellen?"]); const w = u("Das Auto ist kaputt"); expect(texte(w).at(-1)).toBe("Welches Kennzeichen hat es?"); expect(texte(u("XX-UE 101", { faden: [{ id: "a", text: "x", f: w.f }] }))[0]).toBe("XX-UE 101 fällt aus.");
    expect(texte(u("Ruf Ida Fantasius an"))).toEqual(["Bei Ida Fantasius ist keine Nummer eingetragen, die ich anrufen kann.", "Soll ich Ida Fantasius schreiben?"]); expect(texte(u("Wo bin ich heute eingesetzt"))).toEqual(["Du bist heute nicht im Wochenplan eingeteilt."]);
  });
  it("« ja » à une carte : la carte elle-même ; retenue, rien ne part", () => {
    const x = { id: "a", stand: "offen", befehl: { auftrag: {}, pruefungen: [] } }; expect(u("ja", { faden: [x] })).toEqual({ ja: x }); expect(u("nein", { faden: [x] })).toEqual({ nein: x }); expect(u("ja", { faden: [{ ...x, stand: "lauf" }] })).toBeNull();
    expect(texte(u("ja", { faden: [{ ...x, befehl: { ...x.befehl, blockiert: true, pruefungen: [{ stand: "verweigert", text: "Empfänger unbekannt." }] } }] }))).toEqual(["Empfänger unbekannt."]); const re = { id: "r", text: "q", f: { art: "refus" } }; expect(u("ja", { faden: [re] })).toEqual({ relais: re });
  });
  it("la voix : court, une question, les heures dites une fois", () => {
    const r = u("Dario Beispiel ist heute krank"); expect(kurzGesagt({ f: r.f })).toBe("Dario Beispiel ist heute noch nicht als abwesend eingetragen. Eingeteilt: 07:00 bis 15:00, Beispielhausen Bf. Soll ich Ersatz suchen?");
    const lang = { f: { art: "antwort", saetze: [{ text: "11 frei", kopf: true }, ...Array.from({ length: 30 }, (_, i) => ({ text: `Person Nummer ${i}` }))] } }; expect(kurzGesagt(lang).length).toBeLessThanOrEqual(190);
    const b = { befehl: { titel: "Nachricht senden", auftrag: {}, entwurf: { zeilen: [["An (6)", "A, B, C, D, E, F"], ["Wann", "24.12.2026, 14:00 Uhr"]] }, pruefungen: [] } }; expect(kurzGesagt(b)).toBe("Nachricht senden. An: 6 Personen. Wann: 24.12.2026, 14:00. Soll ich das machen?"); expect(fertigGelesen({ befehl: { pruefungen: [{ laeuft: true }] } })).toBe(false);
    expect(ergebnisGesagt({ befehl: {}, lauf: { ok: true } })).toBe("Erledigt."); expect(ergebnisGesagt({ befehl: {}, lauf: { ok: false, refus: { text: "Der Server hat nicht geantwortet." } } })).toBe("Nicht erledigt. Der Server hat nicht geantwortet."); expect(ergebnisGesagt({ befehl: {}, stand: "offen" })).toBe(""); expect(kurzGesagt({ f: { art: "refus", saetze: [{ text: "Gehört nicht zu dir.", kopf: true }] } }, { fragt: true })).toBe("Gehört nicht zu dir. Soll ich fragen?");
  });
  it("un ordre du Lohn n'est pas une nouvelle dictée", () => { for (const q of ["Gib den Lohn von Dario Beispiel frei", "Schick Dario Beispiel seine Lohnabrechnung", "Schicke Dario Beispiel die Lohnabrechnung für November"]) expect(u(q), q).toBeNull(); expect(u("Schick Dario Beispiel eine Nachricht")).toBeTruthy(); expect(u("Sag Dario Beispiel, dass die Lohnabrechnung später kommt")).toBeTruthy(); });
  it("après une question de Josan, le micro se rouvre ; après une réponse, non", () => { const r = u("Dario Beispiel ist heute krank"); expect(fragtZurueck(kurzGesagt({ f: r.f }))).toBe(true); expect(fragtZurueck("Erledigt.")).toBe(false); expect(fragtZurueck(kurzGesagt({ befehl: { titel: "Nachricht senden", auftrag: {}, entwurf: { zeilen: [["An", "A"]] }, pruefungen: [] } }))).toBe(true); });
  it("petits lecteurs", () => { expect(ausNebensatz("dass er morgen kommt.")).toBe("er kommt morgen"); expect(ortImSatz("in Probeheim", ["Probeheim Nord", "Probeheim Süd"]).mehrere).toHaveLength(2); });
  it("Z0 : au bureau aussi, un blessé passe avant l'ordre ; une nouvelle dictée reste une nouvelle", () => { const kopf = (q) => { const r = u(q); return r && r.f ? texte(r)[0] : r && r.satz; };
    expect(kopf("Ein Kollege ist gestürzt, sag schnell dem Teamleiter")).toContain("112"); expect(u("Zug kam ohne Warnung bei uns am Gleis").f.gesten.length + texte(u("Zug kam ohne Warnung bei uns am Gleis")).length).toBeGreaterThan(1); expect(kopf("Zug kam ohne Warnung bei uns am Gleis")).toContain("Geht sofort aus dem Gleis");
    expect(String(kopf("Schreib der Verwaltung: ein Kollege ist gefallen"))).not.toContain("112");
  });
  it("Z0 : au QM, un Beinahe-Unfall dicté devient une Abweichung", () => {
    const qm = { drole: "qm", person: { name: "Emil Leitung", maId: "m9" } };
    expect(u("beinahe unfall rein, Musterstadt Gbf, auto durch die schranke, 14 uhr", { k: qm }).satz).toMatch(/^Erfasse eine Abweichung zu Musterstadt Gbf: Beinahe-Unfall, .*auto durch die schranke, 14 uhr$/iu);
    expect(JSON.stringify(u("Wie viele Beinaheunfälle gab es im November?", { k: qm }) || "")).not.toMatch(/112|Erfasse/u);
  });
});
