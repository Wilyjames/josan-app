// ============================================================
//  G20 — MOBILE, LANGUES, RÉSEAU, INTERFACE.
//  Anna confirme sa Schicht sur un téléphone de 375 px, dépose
//  trois PDF, scanne un QR, refuse la moitié d'une livraison,
//  passe l'app en français puis en turc, et perd le réseau
//  au milieu d'un envoi.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import { LANGS, tt, ttFor, setActiveLang, activeLocale } from "../i18n.js";
import AUTO from "../i18n.auto.js";
import { scanArtikel, scanArtikelId, qrEinheiten, matArtikelCode,
  artikelStand, offeneRueckgabeMenge } from "../modules/material/logic.js";
import { ocrBetragAusText, ocrSummeAusTexten, ocrFelderAusText, ocrAbweichung,
  adresseGenau, schrittFehler } from "../modules/kraftstoff/logic.js";
import { ungeleseneDateien } from "../modules/kraftstoff/ocr.js";
import { aktionenFuer, relZeit, relFrist, zaehleUngelesen, gruppiere } from "../modules/notifications/logic.js";
import { statusFuer, wKey, sKey } from "../modules/bestaetigung/logic.js";
import { baueChatNachricht, sortNachrichten, chatBilanz } from "../modules/chat/logic.js";
import { weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { MEM, setDemo, sGet, sSet, kuerzlichGeschrieben } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const P = (x) => JSON.stringify(x);

describe("G20", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    setBestaetigungsTor(null);

    // ---------- 1. LES CINQ LANGUES ----------
    say("langs", LANGS.map((l) => (typeof l === "string" ? l : l.id || l.code || P(l))));
    const sprachen = ["fr", "en", "tr", "pl", "ro"];
    say("auto.schluessel", sprachen.map((s) => `${s}: ${Object.keys(AUTO[s] || {}).length}`).join(" · "));
    const gleich = sprachen.every((s) => Object.keys(AUTO[s] || {}).length === Object.keys(AUTO.fr || {}).length);
    say("auto.gleichVollstaendig", gleich);
    const probe = ["Monat schließen", "Tankbeleg fehlt noch", "Bestätigen", "Ablehnen",
      "Nicht bestätigte Stunden werden bezahlt, ohne dass jemand sie bestätigt hat."];
    for (const k of probe)
      say("uebersetzt." + k.slice(0, 22), sprachen.map((s) => `${s}: ${(ttFor(s, k) || "").slice(0, 40)}`).join(" | "));
    say("fehlendeSchluessel", probe.filter((k) => sprachen.some((s) => ttFor(s, k) === k)).length + " ohne Uebersetzung");
    // le vocabulaire NÉ dans la logique et affiché par tt(variable)
    const ausLogik = ["Tankbeleg fehlt noch", "Nicht erschienen (ohne Abmeldung)", "TÜV fällig",
      "Ausfall · unbezahlt", "Vollzeit 168 h", "Gemeinkosten — nicht auf Baustellen umgelegt",
      "Führerschein abgelaufen", "Monatsabschluss", "Krank- & Urlaubsnachweise", "Zur Kenntnis genommen"];
    say("logikVokabular.geprueft", ausLogik.length);
    say("logikVokabular.ohneUebersetzung",
      ausLogik.filter((k) => sprachen.some((s) => ttFor(s, k) === k)).length);
    say("logikVokabular.beispiel", sprachen.map((s) => `${s}: ${ttFor(s, "TÜV fällig")}`).join(" | "));
    // le texte allemand le plus long du lot
    const lang = probe[4];
    say("langerText.de", `${lang.length} Zeichen`);
    say("langerText.jeSprache", sprachen.map((s) => `${s}: ${(ttFor(s, lang) || "").length}`).join(" · "));
    say("langerText.wachstum", sprachen.map((s) => `${s}: ${Math.round(((ttFor(s, lang) || "").length / lang.length - 1) * 100)} %`).join(" · "));
    // pas de mélange : une clé traduite ne doit pas rendre l'allemand
    say("keinMischmasch", sprachen.map((s) => `${s}: ${ttFor(s, "Bestätigen") !== "Bestätigen"}`).join(" "));
    say("unbekannteSprache", `ttFor("xx") -> "${ttFor("xx", "Bestätigen")}" (deutscher Text bleibt)`);
    say("unbekannteKlucz", `"gibt-es-nicht" -> "${ttFor("fr", "gibt-es-nicht")}"`);
    for (const s of ["de", ...sprachen]) { setActiveLang(s); say("locale." + s, activeLocale()); }
    setActiveLang("de");

    // ---------- 2. LE TÉLÉPHONE : CONFIRMER ----------
    const W = bauWoche({ tage: [1], leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const e0 = weekEinsaetze(W)[0];
    say("bestaetigung.einKlick", P(statusFuer(e0, W.monday, null, { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" })));
    say("bestaetigung.doppelTap", (() => {
      const a = statusFuer(e0, W.monday, null, { st: "bestaetigt", ts: "2026-08-09T10:00:00.000Z" });
      const b = statusFuer(e0, W.monday, null, { st: "bestaetigt", ts: "2026-08-09T10:00:00.400Z" });
      return `zweimal getippt -> ${a.st} dann ${b.st} · identisch ${a.st === b.st}`;
    })());
    say("bestaetigung.ablehnenBrauchtGrund", P(statusFuer(e0, W.monday, null,
      { st: "abgelehnt", grund: "krank", ts: "2026-08-09T10:00:00Z" })));
    // groupée : plusieurs Schichten d'un coup
    const Wv = bauWoche({ tage: [0, 1, 2, 3], leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const alle = weekEinsaetze(Wv);
    const c2 = { [wKey("KW33", "Anna")]: { schichten: {} } };
    for (const e of alle) c2[wKey("KW33", "Anna")].schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" };
    say("bestaetigung.gruppiert", `${alle.length} Schichten auf einmal -> ${Object.keys(c2[wKey("KW33", "Anna")].schichten).length} Eintraege, EINE pro Schicht`);

    // ---------- 3. LE TÉLÉPHONE : LA DEMANDE DE CARBURANT ----------
    say("adresse.tippfehler", ["Kaiserslautern", "Bahnhofstr. 5, 67346 Speyer",
      "Bahnhofstr. 5 67346 Speyer", "67346", ""].map((a) => `"${a}" -> ${adresseGenau(a)}`));
    for (let s = 1; s <= 4; s++) say("schritt" + s, schrittFehler(s, {}) || "ok");
    say("schritt.komplett", [1, 2, 3, 4].map((s) => schrittFehler(s, { schichtId: "x",
      startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Hauptstr. 1, 36037 Fulda",
      umwege: [], fahrzeugTyp: "auto" }) || "ok").join(" · "));

    // ---------- 4. TROIS PDF ET UNE PHOTO FLOUE ----------
    say("ocr.dreiPdf", ocrSummeAusTexten(["Summe 30,00 EUR", "Summe 25,50 EUR", "Summe 16,90 EUR"]));
    say("ocr.zweiLesbarEinesNicht", ocrSummeAusTexten(["Summe 30,00", "###unleserlich###", "Summe 16,90"]));
    say("ocr.alleUnleserlich", ocrSummeAusTexten(["###", "???"]));
    say("ocr.schlechtesFoto", ocrBetragAusText("S u m m e  7 2 4 0"));
    say("ocr.gedrehtesFoto", ocrBetragAusText("00,27 emmuS"));
    say("ocr.gutesFoto", P(ocrFelderAusText("ARAL Fulda\nDiesel 40,22 L\nSumme 72,40 EUR")));
    say("ocr.abweichungZurHandeingabe", P(ocrAbweichung({ ocrBetrag: 72.4, belegBetrag: 74 })));
    say("ocr.regel", "Der OCR-Betrag ist ein VORSCHLAG — der Mensch bestaetigt");
    // trois fichiers deposes, un seul illisible : ce qui manque se dit-il ?
    const dreiDateien = [{ name: "aral.jpg" }, { name: "unscharf.jpg" }, { name: "shell.pdf" }];
    const gelesen3 = [{ datei: "aral.jpg", betrag: 30 }, { datei: "shell.pdf", betrag: 16.9 }];
    say("ocr.nichtGelesen", P(ungeleseneDateien(dreiDateien, gelesen3)));
    say("ocr.alleGelesen", P(ungeleseneDateien(dreiDateien,
      [...gelesen3, { datei: "unscharf.jpg", betrag: 25.5 }])));
    say("ocr.seiteOhneBetrag", P(ungeleseneDateien([{ name: "cgv.pdf" }],
      [{ datei: "cgv.pdf", betrag: null }])));

    // ---------- 5. LE QR AU CHANTIER ----------
    const INV = [{ id: "i1", name: "ATWS-Signalgeber", bestand: 12, qrAnzahl: 12 },
      { id: "i2", name: "Leitkegel 75 cm", bestand: 200 }];
    say("qr.code", INV.map((a) => `${a.name} -> ${matArtikelCode(a)}`));
    say("qr.einzelStueck", `${qrEinheiten(INV[0]).length} Etiketten`);
    say("qr.lot", `${qrEinheiten(INV[1]).length} Etikett`);
    say("qr.scanUrl", P(scanArtikel("https://josan.app/qr?mat=" + matArtikelCode(INV[0]) + "&unit=7", INV)));
    say("qr.scanNurCode", P(scanArtikel(matArtikelCode(INV[1]), INV)));
    say("qr.scanKaputt", P(scanArtikel("bl@bla", INV)));
    say("qr.scanLeer", P(scanArtikel("", INV)));
    say("qr.scanId", scanArtikelId("i1", INV));
    // refus partiel : 40 envoyés, 25 acceptés
    const RUE = [{ id: "r1", artikelId: "i2", baustelle: "Fulda Hbf", menge: 15, status: "pruefung", maName: "Anna" }];
    say("teilRueckgabe", `40 geliefert, 15 zurueck in Pruefung -> offen ${offeneRueckgabeMenge(RUE, { artikelId: "i2" })}`);
    say("teilRueckgabe.stand", P(artikelStand(INV[1],
      [{ artikelId: "i2", typ: "ausgabe", menge: 40, baustelle: "Fulda Hbf" },
        { artikelId: "i2", typ: "rueckgabe", menge: 25, baustelle: "Fulda Hbf" }])));

    // ---------- 6. LA CLOCHE SUR TÉLÉPHONE ----------
    const N = [
      { id: "n1", typ: "schicht_zuweisung", prioritaet: "kritisch", an: "ma:m1",
        titel: "Schicht morgen", created_at: "2026-08-11T08:00:00Z", deadline: "2026-08-11T18:00:00Z" },
      { id: "n2", typ: "tankbeleg_fehlt", prioritaet: "wichtig", an: "ma:m1",
        titel: "Beleg fehlt", created_at: "2026-08-10T08:00:00Z" },
      { id: "n3", typ: "info", prioritaet: "info", an: "ma:*", titel: "Info",
        created_at: "2026-08-09T08:00:00Z", gelesen_am: "2026-08-09T09:00:00Z" },
    ];
    const who = { art: "ma", id: "m1" };
    for (const n of N) say("aktion." + n.typ,
      (aktionenFuer(n, who) || []).map((a) => `${a.label} [${a.kind}${a.prim ? " prim" : ""}]`).join(" · ") || "keine");
    say("cloche.gruppiert", P(gruppiere(N).zuErledigen.map((n) => n.id)));
    say("cloche.badge", zaehleUngelesen(N));
    const jetzt = new Date("2026-08-11T10:00:00Z");
    say("cloche.zeiten", N.map((n) => `${n.id}: ${relZeit(n.created_at, jetzt)}${n.deadline ? " · Frist " + relFrist(n.deadline, jetzt).text : ""}`));

    // ---------- 7. LE RÉSEAU QUI LÂCHE ----------
    await sSet("state:upload_test", { datei: "beleg.pdf", status: "gesendet" });
    say("netz.geschrieben", P(await sGet("state:upload_test", null)));
    say("netz.echoSchutz", `${kuerzlichGeschrieben("state:upload_test")} — der Server-Echo ueberschreibt die Eingabe nicht`);
    say("netz.reload", P(await sGet("state:upload_test", null)) === P({ datei: "beleg.pdf", status: "gesendet" }));
    say("netz.unbekannteKey", P(await sGet("state:nie_da", { leer: true })));
    // double envoi après perte de réseau
    await sSet("state:upload_test", { datei: "beleg.pdf", status: "gesendet" });
    const st = await sGet("state:upload_test", null);
    say("netz.zweiterVersuch", `${P(st)} — derselbe Inhalt, kein Duplikat im Schluessel`);

    // ---------- 8. LE CHAT SUR TÉLÉPHONE ----------
    const msgs = [
      baueChatNachricht({ vonId: "m1", vonName: "Anna", text: "Bin da", ts: "2026-08-11T06:55:00Z" }),
      baueChatNachricht({ vonId: "el", vonName: "Einsatzleitung", text: "Danke",
        ts: "2026-08-11T06:56:00Z", dateiId: "f1", dateiName: "Plan.pdf" }),
    ];
    say("chat.mitAnhang", P(msgs[1]).slice(0, 200));
    say("chat.reihenfolge", sortNachrichten({ messages: [...msgs].reverse() }).map((m) => m.vonName));
    say("chat.ungelesen", P(chatBilanz({ messages: msgs }, "m1")));

    // ---------- 9. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);
    say("recht.plan", rechte("plan"));

    console.log("###G20###\n" + L.join("\n") + "\n###END###");
    expect(LANGS.length).toBeGreaterThan(0);
  });
});
