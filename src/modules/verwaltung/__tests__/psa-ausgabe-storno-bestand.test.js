// ============================================================
//  M9 · 30.11.2026 (clé du 01.12) · C41 suite — banc CLIENT de psa:ausgabe_storno_bestand_1201 :
//  la sortie de stock d'une remise PSA (KV state:verwaltung, par la porte du repository) et le storno à l'écran.
//   ① AUS : l'écran du bureau et celui du Mitarbeiter sont, à l'octet près, ceux de la base 16041bcb1c
//     (rendus de référence ci-dessous, pris sur origin/m3/train57) ; la porte de stock refuse et n'écrit rien ;
//   ② la règle pure : une fois, plancher 0 (ce qui manque est dit), retour une fois, article libre = rien ;
//   ③ par la porte réelle (MEM, mode démo) : sortie une fois même rejouée, l'alerte `mindest` suit, article libre
//     sans effet, sous 0 averti, storno qui rend une fois, remise d'avant l'interrupteur sans retour ;
//   ④ la MÊME garde que PsaKleidungTab (torWache("verwaltung") / useSchreibWache(…, "psaArtikelSpeichern")) :
//     QM refusé, rien d'écrit ; le tampon survit à psaArtikelSpeichern ;
//   ⑤ AN, le rendu : Stornieren, refus dit sur une remise signée (title), « storniert · Grund », le Mitarbeiter ne
//     voit plus la remise stornée.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.an.has(k) }));

import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { psaUnterMindest } from "../logic.js";
import { schreibWacheFehler } from "../components/schreibWache.js";
import PsaAusgabeErfassen from "../components/PsaAusgabeErfassen.jsx";
import PsaAusgabeUnterschreiben from "../../ma/PsaAusgabeUnterschreiben.jsx";
import { meineOffenenAusgaben, ausgabeFehlerText } from "../psaAusgabe.js";
import { PSA_STORNO_SCHALTER, psaStornoAn, ausgabeBestandBuchung, bestandHinweis, bestandBuchenSicher, ausgabeMitBestandAnlegen,
  stornoMitBestand, stornoGrundFehler, stornoFehlerText, zurueckOffen, bestandVon, PSA_BESTAND_SCHLUESSEL } from "../psaAusgabeBestand.js";

const SCHALTER = "psa:ausgabe_storno_bestand_1201";
const R = (extra) => ({ id: "a1", mitarbeiter_id: "m-1", artikel_ref: "art-1", artikel_name: "Warnweste (erfunden)", menge: 2, ausgegeben_am: "2026-11-19T23:30:00Z", unterschrieben_am: null, ...extra });
const START = [R(), R({ id: "a2", mitarbeiter_id: "m-2", artikel_ref: null, artikel_name: "Frei (erfunden)" }), R({ id: "a3", unterschrieben_am: "2026-11-21T08:00:00Z" })];
const MA = [{ id: "m-1", name: "Testa Muster" }, { id: "m-2", name: "Erfa Beispiel" }];
// Rendus de référence de la BASE (origin/m3/train57 @16041bcb1c), mêmes props : l'AUS d'aujourd'hui, à l'octet près.
const BASIS = {
 "buero": "<section class=\"sec\" data-anker=\"verwaltung-psa-ausgabe\"><div class=\"sec-h\"><span class=\"sec-n\">✍</span><span class=\"sec-t\">PSA-AUSGABE AN MITARBEITER (2 ohne Unterschrift)</span><button class=\"btn-ghost sm no-print\" style=\"margin:0 12px\" data-anker=\"verwaltung-psa-ausgabe-anlegen\">＋ Ausgabe</button></div><div class=\"sec-b\"><div class=\"hint\">Wer PSA erhält, bestätigt den Erhalt mit seiner Unterschrift in der App. Fehlt sie nach 7 Tagen, wird er einmal erinnert.</div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"ja\"><span class=\"b w150\">Testa Muster</span><span>2 × Warnweste (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip amber\">Unterschrift fehlt</span></div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"ja\"><span class=\"b w150\">Erfa Beispiel</span><span>2 × Frei (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip amber\">Unterschrift fehlt</span></div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"nein\"><span class=\"b w150\">Testa Muster</span><span>2 × Warnweste (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip green\">unterschrieben 21.11.2026</span></div></div></section>",
 "leser": "<section class=\"sec\" data-anker=\"verwaltung-psa-ausgabe\"><div class=\"sec-h\"><span class=\"sec-n\">✍</span><span class=\"sec-t\">PSA-AUSGABE AN MITARBEITER (2 ohne Unterschrift)</span></div><div class=\"sec-b\"><div class=\"hint\">Wer PSA erhält, bestätigt den Erhalt mit seiner Unterschrift in der App. Fehlt sie nach 7 Tagen, wird er einmal erinnert.</div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"ja\"><span class=\"b w150\">Testa Muster</span><span>2 × Warnweste (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip amber\">Unterschrift fehlt</span></div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"ja\"><span class=\"b w150\">Erfa Beispiel</span><span>2 × Frei (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip amber\">Unterschrift fehlt</span></div><div class=\"drow\" data-anker=\"verwaltung-psa-ausgabe.zeile\" data-offen=\"nein\"><span class=\"b w150\">Testa Muster</span><span>2 × Warnweste (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip green\">unterschrieben 21.11.2026</span></div></div></section>",
 "ma": "<div data-anker=\"ma-profil.psa-ausgabe\"><div class=\"drow\" data-anker=\"ma-profil.psa-ausgabe.zeile\"><span class=\"b w150\">PSA erhalten — bitte unterschreiben</span><span>2 × Warnweste (erfunden)</span><span class=\"mono\">20.11.2026</span><span class=\"wchip amber\">Unterschrift fehlt</span><button type=\"button\" class=\"btn-ghost sm\" data-anker=\"ma-profil.psa-ausgabe.unterschreiben\">✍ Erhalt bestätigen und unterschreiben</button></div></div>"
};

const vw = () => MEM[VERWALTUNG_KEY] ? JSON.parse(JSON.stringify(MEM[VERWALTUNG_KEY])) : null;
const artikel = async (id) => (await verwaltungRepository.uebersicht()).psaArtikel.find((a) => a.id === id);
/** Une porte serveur `psa_ausgabe_anlegen` de banc : la même client_request_id rend la même remise. */
function serverAnlegen() {
  const zeilen = new Map(); let n = 0;
  const fn = async (e) => { const k = e.clientRequestId || "ohne-" + (++n); if (!zeilen.has(k)) zeilen.set(k, { id: "aus-" + (zeilen.size + 1), neu: true }); else zeilen.get(k).neu = false; return { ...zeilen.get(k) }; };
  fn.zeilen = zeilen; return fn;
}
const buchen = (a) => verwaltungRepository.psaArtikelAusgabeBuchen(a);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setSchreibRechteAktuell(null); setVerlaufAkteur(null); Z.an.clear();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); Z.an.clear(); });

describe("① AUS = aujourd'hui", () => {
  it("la clé est celle de la porte serveur ; AUS par défaut", () => {
    expect(PSA_STORNO_SCHALTER).toBe(SCHALTER);
    expect(PSA_BESTAND_SCHLUESSEL).toBe(VERWALTUNG_KEY);
    expect(typeof verwaltungRepository.psaArtikelAusgabeBuchen).toBe("function");
    expect(psaStornoAn()).toBe(false);
  });

  it("l'écran du bureau (écrivain et lecteur) et celui du Mitarbeiter : à l'octet près ceux de la base", () => {
    const art = [{ id: "art-1", name: "Warnweste", bestand: 5 }];
    // 24.12.2026 (ordre du Chef) : l'explication suit le contenu ; remise à sa place d'hier, l'écran est celui de la base à l'octet.
    const UNTEN = /<div class="hint" style="margin-top:var\(--sp-3\)">(Wer PSA erhält[^<]*)<\/div><\/div><\/section>$/;
    // 26.12.2026 : das Zeichen ✍ im Abschnittskopf ist die Linien-Ikone des Hauses (secIkone), wie in den Nachbarabschnitten ; zurückgenommen vor dem Vergleich.
    const oben = (props) => { const h = renderToStaticMarkup(createElement(PsaAusgabeErfassen, props)).replace(/<span class="sec-n"><span class="sec-ic" aria-hidden="true"><svg.*?<\/svg><\/span><\/span>/, '<span class="sec-n">✍</span>'); const [ganz, satz] = h.match(UNTEN);
      return h.slice(0, -ganz.length).replace('<div class="sec-b">', `<div class="sec-b"><div class="hint">${satz}</div>`) + "</div></section>"; };
    expect(oben({ mitarbeiter: MA, artikel: art, an: true, darfSchreiben: true, start: START })).toBe(BASIS.buero);
    expect(oben({ mitarbeiter: MA, artikel: art, an: true, darfSchreiben: true, start: START, storno: false })).toBe(BASIS.buero);
    expect(oben({ mitarbeiter: MA, an: true, darfSchreiben: false, start: START })).toBe(BASIS.leser);
    expect(renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: START })).replace(/<small [^>]*psa-ausgabe\.satz">[^<]*<\/small>/g, "")).toBe(BASIS.ma);   // MA-2 23.12. : der eine gewollte Satz
    expect(BASIS.buero).not.toMatch(/Stornieren|storniert|Bestand/);
  });

  it("la porte de stock refuse sous AUS et n'écrit rien ; « Speichern » sous AUS = anlegen seul", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", bestand: 5, mindest: 1 });
    const vor = vw();
    await expect(buchen({ ausgabeId: "x1", artikelId: a.id, menge: 1, richtung: "ab" })).rejects.toThrow(/ausgeschaltet/);
    expect(vw()).toEqual(vor);
    const anlegen = serverAnlegen(); let gebucht = 0;
    const r = await ausgabeMitBestandAnlegen({ anlegen, buchen: async () => { gebucht++; }, an: psaStornoAn(), eingabe: { artikelRef: a.id, menge: 2, clientRequestId: "k1" } });
    expect(r).toEqual({ r: { id: "aus-1", neu: true }, bestand: null });
    expect(gebucht).toBe(0);
    expect(vw()).toEqual(vor);
  });
});

describe("② la règle pure", () => {
  const L = [{ id: "art-1", name: "Helm", bestand: 5, mindest: 2, rev: 3 }, { id: "art-2", name: "Brille", bestand: 1 }];
  it("sortie une fois ; rejouée : rien ; plancher 0 avec le manque dit ; article libre ou absent : rien", () => {
    const a = ausgabeBestandBuchung(L, { ausgabeId: "r1", artikelId: "art-1", menge: "2", richtung: "ab", jetzt: "T" });
    expect(a.ergebnis).toMatchObject({ stand: "gebucht", abgebucht: 2, fehlt: 0, bestand: 3, bestandVor: 5 });
    expect(a.psaArtikel[0]).toMatchObject({ bestand: 3, rev: 4, ausgabeBuchungen: { r1: { menge: 2, abgebucht: 2, am: "T", zurueck: null, zurueckAm: null } } });
    expect(a.psaArtikel[1]).toBe(L[1]);
    const b = ausgabeBestandBuchung(a.psaArtikel, { ausgabeId: "r1", artikelId: "art-1", menge: 2, richtung: "ab" });
    expect(b.psaArtikel).toBe(a.psaArtikel);
    expect(b.ergebnis).toMatchObject({ stand: "schon", bestand: 3 });
    const c = ausgabeBestandBuchung(L, { ausgabeId: "r2", artikelId: "art-2", menge: "1,5", richtung: "ab" });
    expect(c.ergebnis).toMatchObject({ stand: "gebucht", abgebucht: 1, fehlt: 0.5, bestand: 0 });
    expect(bestandHinweis(c.ergebnis)).toBe("Bestand reichte nicht: nur 1 abgebucht, 0,5 fehlen — Bestand steht auf 0. Bitte Bestand prüfen.");
    expect(bestandHinweis(a.ergebnis)).toBeNull();
    for (const ref of [null, "", "  "]) expect(ausgabeBestandBuchung(L, { ausgabeId: "r3", artikelId: ref, menge: 1, richtung: "ab" })).toEqual({ psaArtikel: L, ergebnis: { stand: "ohne_artikel" } });
    expect(ausgabeBestandBuchung(L, { ausgabeId: "r3", artikelId: "weg", menge: 1, richtung: "ab" }).ergebnis).toEqual({ stand: "artikel_fehlt" });
    expect(() => ausgabeBestandBuchung(L, { ausgabeId: "", artikelId: "art-1", menge: 1, richtung: "ab" })).toThrow(/Ausgabe fehlt/);
    expect(() => ausgabeBestandBuchung(L, { ausgabeId: "r4", artikelId: "art-1", menge: 0, richtung: "ab" })).toThrow(/Menge/);
  });
  it("retour : ce qui a VRAIMENT été retiré, une fois ; jamais sorti : rien", () => {
    const c = ausgabeBestandBuchung(L, { ausgabeId: "r2", artikelId: "art-2", menge: 3, richtung: "ab" });   // 1 retiré, 2 manquaient
    const z = ausgabeBestandBuchung(c.psaArtikel, { ausgabeId: "r2", artikelId: "art-2", richtung: "zurueck", jetzt: "U" });
    expect(z.ergebnis).toMatchObject({ stand: "zurueckgebucht", zurueck: 1, bestand: 1 });
    expect(z.psaArtikel[1].ausgabeBuchungen.r2).toMatchObject({ abgebucht: 1, zurueck: 1, zurueckAm: "U" });
    expect(zurueckOffen(c.psaArtikel, "r2", "art-2")).toBe(true);
    expect(zurueckOffen(z.psaArtikel, "r2", "art-2")).toBe(false);
    const z2 = ausgabeBestandBuchung(z.psaArtikel, { ausgabeId: "r2", artikelId: "art-2", richtung: "zurueck" });
    expect(z2.psaArtikel).toBe(z.psaArtikel);
    expect(z2.ergebnis.stand).toBe("schon");
    expect(ausgabeBestandBuchung(L, { ausgabeId: "alt", artikelId: "art-1", richtung: "zurueck" }).ergebnis).toMatchObject({ stand: "nie_gebucht", bestand: 5 });
    expect(bestandVon(L, "art-1")).toBe(5);
    expect(bestandVon(L, "weg")).toBeNull();
  });
  it("le motif du storno, comme le serveur (3 à 200 après trim) ; les refus se disent en allemand", () => {
    expect(stornoGrundFehler("")).toMatch(/Pflicht/);
    expect(stornoGrundFehler(" ab ")).toMatch(/Pflicht/);
    expect(stornoGrundFehler("abc")).toBeNull();
    expect(stornoGrundFehler("x".repeat(200))).toBeNull();
    expect(stornoGrundFehler("x".repeat(201))).toMatch(/zu lang/);
    expect(stornoFehlerText(new Error("PSA-Storno: schon unterschrieben — die PSA ist beim Mitarbeiter, das ist eine Rückgabe, kein Storno"))).toBe("Schon unterschrieben — die PSA ist beim Mitarbeiter: das ist eine Rückgabe, kein Storno.");
    expect(stornoFehlerText(new Error("PSA-Storno ist ausgeschaltet"))).toBe("PSA-Storno ist ausgeschaltet.");
    expect(stornoFehlerText(new Error("PSA-Storno: keine Berechtigung"))).toBe("Keine Berechtigung für den PSA-Storno.");
    expect(ausgabeFehlerText(new Error("PSA-Ausgabe: storniert — nicht mehr zu unterschreiben"))).toBe("Diese Ausgabe wurde vom Büro storniert — nichts zu unterschreiben.");
  });
});

describe("③ par la porte réelle (state:verwaltung, mode démo)", () => {
  beforeEach(() => { Z.an.add(SCHALTER); });

  it("sortie une fois, même « Speichern » rejoué ; l'alerte `mindest` suit ; le storno rend une fois", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", groesse: "L", bestand: 5, mindest: 4 });
    expect(psaUnterMindest((await verwaltungRepository.uebersicht()).psaArtikel)).toHaveLength(0);
    const anlegen = serverAnlegen();
    const eingabe = { mitarbeiterId: "m-1", artikelName: "Helm L", artikelRef: a.id, menge: "2", clientRequestId: "ruf-1" };
    const r1 = await ausgabeMitBestandAnlegen({ anlegen, buchen, an: true, eingabe });
    expect(r1.bestand).toMatchObject({ ok: true, hinweis: null, ergebnis: { stand: "gebucht", abgebucht: 2, bestand: 3 } });
    // double clic, nouvel essai après un réseau tombé : la même remise, aucune seconde sortie
    const r2 = await ausgabeMitBestandAnlegen({ anlegen, buchen, an: true, eingabe });
    expect(r2.r).toEqual({ id: "aus-1", neu: false });
    expect(r2.bestand.ergebnis).toMatchObject({ stand: "schon", bestand: 3 });
    await Promise.all([buchen({ ausgabeId: "aus-1", artikelId: a.id, menge: 2, richtung: "ab" }), buchen({ ausgabeId: "aus-1", artikelId: a.id, menge: 2, richtung: "ab" })]);
    expect((await artikel(a.id)).bestand).toBe(3);
    // l'alerte « unter Mindestbestand » : 3 < 4
    expect(psaUnterMindest((await verwaltungRepository.uebersicht()).psaArtikel).map((x) => x.id)).toEqual([a.id]);
    // le storno : la porte serveur (banc), puis le stock rendu UNE fois
    let stornos = 0; const stornoRuf = async (id) => { stornos++; return { id, neu: stornos === 1, artikel_ref: a.id, menge: 2 }; };
    const s1 = await stornoMitBestand({ stornoRuf, buchen, id: "aus-1", artikelRef: a.id, grund: "Doppelt erfasst" });
    expect(s1.bestand.ergebnis).toMatchObject({ stand: "zurueckgebucht", zurueck: 2, bestand: 5 });
    const s2 = await stornoMitBestand({ stornoRuf, buchen, id: "aus-1", artikelRef: null, grund: "Doppelt erfasst" });   // l'article vient de la réponse
    expect(s2.bestand.ergebnis).toMatchObject({ stand: "schon", bestand: 5 });
    expect((await artikel(a.id)).bestand).toBe(5);
    expect(psaUnterMindest((await verwaltungRepository.uebersicht()).psaArtikel)).toHaveLength(0);
    expect((await artikel(a.id)).ausgabeBuchungen["aus-1"]).toMatchObject({ menge: 2, abgebucht: 2, zurueck: 2 });
  });

  it("article libre (sans artikel_ref) : aucun stock ne bouge, rien n'est écrit", async () => {
    await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", bestand: 5 });
    const vor = vw(); let gerufen = 0;
    const r = await ausgabeMitBestandAnlegen({ anlegen: serverAnlegen(), buchen: async (x) => { gerufen++; return buchen(x); }, an: true,
      eingabe: { mitarbeiterId: "m-1", artikelName: "Gehörschutz frei (erfunden)", artikelRef: null, menge: 3, clientRequestId: "frei-1" } });
    expect(r.bestand).toBeNull();
    expect(gerufen).toBe(0);
    expect(await buchen({ ausgabeId: "frei-x", artikelId: null, menge: 3, richtung: "ab" })).toEqual({ stand: "ohne_artikel" });
    const s = await stornoMitBestand({ stornoRuf: async (id) => ({ id, neu: true, artikel_ref: null }), buchen, id: "aus-1", grund: "falsch" + "e Person" });
    expect(s.bestand).toBeNull();
    expect(vw()).toEqual(vor);
  });

  it("sous 0 : jamais en silence — on retire ce qu'il y a, l'écran dit ce qui manque, la remise reste ; le storno rend ce qui a été retiré", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Brille (erfunden)", bestand: 3, mindest: 1 });
    const anlegen = serverAnlegen();
    const r = await ausgabeMitBestandAnlegen({ anlegen, buchen, an: true, eingabe: { artikelRef: a.id, menge: 10, clientRequestId: "viel-1" } });
    expect(r.r.id).toBe("aus-1");                 // la remise est enregistrée
    expect(r.bestand.ok).toBe(true);
    expect(r.bestand.ergebnis).toMatchObject({ stand: "gebucht", abgebucht: 3, fehlt: 7, bestand: 0 });
    expect(r.bestand.hinweis).toBe("Bestand reichte nicht: nur 3 abgebucht, 7 fehlen — Bestand steht auf 0. Bitte Bestand prüfen.");
    expect((await artikel(a.id)).bestand).toBe(0);
    const s = await stornoMitBestand({ stornoRuf: async (id) => ({ id, neu: true, artikel_ref: a.id }), buchen, id: "aus-1", artikelRef: a.id, grund: "falscher Artikel" });
    expect(s.bestand.ergebnis).toMatchObject({ zurueck: 3, bestand: 3 });
    expect((await artikel(a.id)).bestand).toBe(3);
  });

  it("une remise d'avant l'interrupteur (sans tampon) : le storno ne rend rien ; un article à la corbeille : dit", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Weste (erfunden)", bestand: 4 });
    const vor = vw();
    expect(await buchen({ ausgabeId: "alt-1", artikelId: a.id, richtung: "zurueck" })).toMatchObject({ stand: "nie_gebucht", bestand: 4 });
    expect(vw()).toEqual(vor);
    await buchen({ ausgabeId: "neu-1", artikelId: a.id, menge: 1, richtung: "ab" });
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Banc : corbeille" });
    const e = await buchen({ ausgabeId: "neu-1", artikelId: a.id, richtung: "zurueck" });
    expect(e).toEqual({ stand: "artikel_fehlt" });
    expect(bestandHinweis(e)).toMatch(/Papierkorb/);
  });
});

describe("④ la même garde que PsaKleidungTab", () => {
  beforeEach(() => { Z.an.add(SCHALTER); });

  it("l'écran demande la MÊME garde pour la sortie de stock que pour l'édition du Bestand", () => {
    for (const drole of ["verwaltung", "chefin", "master", "qm", "statistiker", "teamleiter", "einsatzleiter", "lohn"]) {
      setVerlaufAkteur({ name: "Banc " + drole, rolle: drole, drole });
      expect(schreibWacheFehler("verwaltung", "psaArtikelAusgabeBuchen"), drole).toBe(schreibWacheFehler("verwaltung", "psaArtikelSpeichern"));
    }
    setVerlaufAkteur({ name: "Banc qm", rolle: "QM", drole: "qm" });
    expect(schreibWacheFehler("verwaltung", "psaArtikelSpeichern")).toBeTruthy();
    setVerlaufAkteur({ name: "Banc vw", rolle: "Verwaltung", drole: "verwaltung" });
    expect(schreibWacheFehler("verwaltung", "psaArtikelSpeichern")).toBeNull();
  });

  it("QM : la porte refuse, rien n'est écrit ; l'écran ne pousse pas la porte quand sa garde refuse", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", bestand: 5 });
    const vor = vw();
    setVerlaufAkteur({ name: "Banc qm", rolle: "QM", drole: "qm" });
    await expect(buchen({ ausgabeId: "q1", artikelId: a.id, menge: 1, richtung: "ab" })).rejects.toThrow();
    expect(vw()).toEqual(vor);
    let gerufen = 0;
    const b = await bestandBuchenSicher(async () => { gerufen++; }, "Keine Berechtigung (Banc)", { ausgabeId: "q1", artikelId: a.id, menge: 1, richtung: "ab" });
    expect(b).toEqual({ ok: false, text: "Keine Berechtigung (Banc)" });
    expect(gerufen).toBe(0);
    // la remise, elle, est enregistrée ; l'écran dit que le stock ne l'est pas
    const r = await ausgabeMitBestandAnlegen({ anlegen: serverAnlegen(), buchen, wacheFehler: schreibWacheFehler("verwaltung", "psaArtikelSpeichern"), an: true, eingabe: { artikelRef: a.id, menge: 1, clientRequestId: "q-1" } });
    expect(r.r.id).toBe("aus-1");
    expect(r.bestand.ok).toBe(false);
    expect(vw()).toEqual(vor);
    setVerlaufAkteur({ name: "Banc vw", rolle: "Verwaltung", drole: "verwaltung" });
    expect(await buchen({ ausgabeId: "q1", artikelId: a.id, menge: 1, richtung: "ab" })).toMatchObject({ stand: "gebucht", bestand: 4 });
  });

  it("le tampon survit à l'édition de la fiche ; une fiche ouverte avant la sortie est refusée (P044-2)", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", bestand: 5, mindest: 1 });
    const offen = await artikel(a.id);
    await buchen({ ausgabeId: "t1", artikelId: a.id, menge: 2, richtung: "ab" });
    await expect(verwaltungRepository.psaArtikelSpeichern({ ...offen, mindest: 2 })).rejects.toThrow(/inzwischen geändert/);
    const frisch = await artikel(a.id);
    await verwaltungRepository.psaArtikelSpeichern({ ...frisch, mindest: 2 });
    const nach = await artikel(a.id);
    expect(nach).toMatchObject({ bestand: 3, mindest: 2 });
    expect(nach.ausgabeBuchungen.t1).toMatchObject({ abgebucht: 2 });
    expect((await buchen({ ausgabeId: "t1", artikelId: a.id, menge: 2, richtung: "ab" })).stand).toBe("schon");
    expect((await artikel(a.id)).bestand).toBe(3);
  });
});

describe("⑤ AN : le rendu", () => {
  beforeEach(() => { Z.an.add(SCHALTER); });
  const ZEILEN = [...START, R({ id: "a4", storniert_am: "2026-11-22T09:00:00Z", storno_grund: "Falscher Mitarbeiter erfasst" })];

  it("bureau : Stornieren sur la remise ouverte ; refus dit (title) sur la signée ; la stornée reste, avec son motif, hors du compte", () => {
    const html = renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: MA, artikel: [{ id: "art-1", name: "Warnweste", bestand: 5 }], an: true, darfSchreiben: true, bestandWache: null, start: ZEILEN }));
    expect(html).toContain("(2 ohne Unterschrift)");
    expect(html.match(/data-anker="verwaltung-psa-ausgabe.stornieren"/g)).toHaveLength(3);
    expect(html).toContain('disabled="" title="Schon unterschrieben — die PSA ist beim Mitarbeiter: das ist eine Rückgabe, kein Storno."');
    expect(html).toContain("storniert 22.11.2026 · Grund: Falscher Mitarbeiter erfasst");
    expect(html).not.toContain("verwaltung-psa-ausgabe.zurueckbuchen");   // jamais sortie (sans tampon) : rien à rendre
    const mitTampon = renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: MA, an: true, darfSchreiben: true, bestandWache: null, start: ZEILEN,
      artikel: [{ id: "art-1", name: "Warnweste", bestand: 3, ausgabeBuchungen: { a4: { menge: 2, abgebucht: 2, zurueck: null, zurueckAm: null } } }] }));
    expect(mitTampon).toContain('data-anker="verwaltung-psa-ausgabe.zurueckbuchen"');
    // un lecteur (sans psa.write) : la liste et le storno dit, aucun bouton
    const leser = renderToStaticMarkup(createElement(PsaAusgabeErfassen, { mitarbeiter: MA, an: true, darfSchreiben: false, start: ZEILEN }));
    expect(leser).toContain("storniert 22.11.2026");
    expect(leser).not.toContain("verwaltung-psa-ausgabe.stornieren");
  });

  it("Mitarbeiter : la remise stornée n'est plus à signer", () => {
    expect(meineOffenenAusgaben(ZEILEN, "m-1").map((z) => z.id)).toEqual(["a1"]);
    const html = renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: ZEILEN }));
    expect(html.match(/ma-profil\.psa-ausgabe\.zeile/g)).toHaveLength(1);
    expect(renderToStaticMarkup(createElement(PsaAusgabeUnterschreiben, { person: { maId: "m-1" }, an: true, start: [ZEILEN[3]] }))).toBe("");
  });
});

// M3 relecture (30.11) : après « erfasst, aber Bestand NICHT abgebucht », le nouvel essai rejoue la saisie de la remise
//  DÉJÀ enregistrée — jamais le formulaire modifié entre-temps (la même client_request_id rend l'ancienne remise :
//  sortir le stock d'un autre article ou d'une autre Menge le décalerait de la remise, et le storno ne le rendrait pas).
describe("⑥ nouvel essai de la sortie de stock : la saisie de la remise, pas le formulaire modifié", () => {
  beforeEach(() => { Z.an.add(SCHALTER); });

  it("l'écran garde la saisie enregistrée (erfasstRef) et la remet à zéro au succès et à « Abbrechen »", () => {
    const src = (async () => (await import("node:fs")).readFileSync(new URL("../components/PsaAusgabeErfassen.jsx", import.meta.url), "utf8"))();
    return src.then((s) => {
      expect(s).toContain("const eingabe = erfasstRef.current || {");
      expect(s).toContain("if (b) { if (!b.ok) { erfasstRef.current = eingabe;");
      expect(s).toContain("rufRef.current = null; erfasstRef.current = null;\n      setForm(null);");
      expect(s).toContain("onClick={() => { rufRef.current = null; erfasstRef.current = null; setForm(null); }}");
    });
  });

  it("la saisie gardée sort le stock de l'article de la remise, une fois ; l'article choisi après coup ne bouge pas", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm (erfunden)", bestand: 5 });
    const b = await verwaltungRepository.psaArtikelSpeichern({ name: "Weste (erfunden)", bestand: 5 });
    const anlegen = serverAnlegen();
    const eingabe = { mitarbeiterId: "m-1", artikelName: "Helm", artikelRef: a.id, menge: "2", clientRequestId: "ruf-x" };
    const r1 = await ausgabeMitBestandAnlegen({ anlegen, buchen, wacheFehler: "Kein Recht (erfunden)", an: true, eingabe });
    expect(r1.bestand).toMatchObject({ ok: false });
    expect((await artikel(a.id)).bestand).toBe(5);
    // l'écran rejoue `eingabe` (gardée), même si le formulaire montre désormais l'autre article et une autre Menge
    const r2 = await ausgabeMitBestandAnlegen({ anlegen, buchen, an: true, eingabe });
    expect(r2.r).toEqual({ id: "aus-1", neu: false });
    expect(r2.bestand.ergebnis).toMatchObject({ stand: "gebucht", abgebucht: 2, bestand: 3 });
    expect((await artikel(a.id)).bestand).toBe(3);
    expect((await artikel(b.id)).bestand).toBe(5);
    expect((await artikel(b.id)).ausgabeBuchungen || {}).toEqual({});
  });
});
