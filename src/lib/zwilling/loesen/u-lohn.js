// ============================================================
//  DER ZWILLING LÖST · LOHN (Z4, 24.12.2026 ; Chef 23:08) — `lohn` (der Lohn-Monat) und `stunden` (Ist anders als Plan). PUR : die Knöpfe ; die Türen stehen in u-lohn-tueren.js.
//  Die Form steht in vertrag.js. Ohne das Recht des Lohns bleibt « Aufgabe an die Lohnbuchhaltung » (u-aufgabe.js).
//  `bestaetigen` : die App fragt hier schon heute nach (Geld) ; eine kleine Karte vor dem Ausführen. Kein Knopf nennt einen Betrag oder einen Namen.
//
//  Die Dinge des Lohns (LOTS-VILLE) :
//    der ganze Monat   haus:lohn · zahl:lohn · alles andere, was keins der folgenden ist
//    ein Schritt       lohnschritt:<id aus SCHRITTE>
//    eine Klärung      klaerung:<id>
//    eine Person       lohnperson:<maId>
//    eine Schicht ohne Ende   schicht:<Montag>:<Kasten>-<Tag> (Ursache « stunden », Feierabend fehlt)
//    andere Stunden    kompass:lohn_ist_abweichung:<id der Meldung> ; …:alle = die eine Zeile, die alle nennt ; gruppe:lohn_ist_abweichung|<JJJJ-MM> = ein Monat
// ============================================================
export const LOHN_LOESEN_TUER = Object.freeze({ SCHRITT: "lohnNaechsterSchritt", SCHICHT: "stundenIstAnfordern", IST: "lohnIstAnfordern", FRAGEN: "lohnKlaerungFragen", GEKLAERT: "lohnKlaerungGeklaert", FREI: "lohnFertigeFreigeben", STUNDEN: "lohnStundenEntscheiden", NACHFRAGEN: "lohnStundenNachfragen" });

/** « schicht:2026-12-07:0-1 » (ohne Montag : die laufende Woche) → { montag, block, tag } ; sonst null. */
export function schichtDing(id) { const k = txt(id && typeof id === "object" ? id.id : id), m = /^(?:[\w-]+:)*?schicht:(?:([^:]+):)?(\d+)-([0-6])$/u.exec(k) || /^(?:[\w-]+:)*?schicht_offen:(?:schicht:)?(.+):(\d+):([0-6])$/u.exec(k); return m ? { montag: m[1] || "", block: Number(m[2]), tag: Number(m[3]) } : null; }
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim();
const n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
const kennung = (d) => txt(d && typeof d === "object" ? d.id : d), ids = (dinge) => L(dinge).map(kennung).filter(Boolean);
// die Stadt stellt ihre eigene Quelle davor (« stoerungen:kompass:lohn_ist_abweichung:alle ») : gesehen in der montierten Stadt, 25.12.
const STUNDEN_ID = /^(?:[\w-]+:)*?lohn_ist_abweichung:/u, STUNDEN_MONAT = /^(?:[\w-]+:)*?gruppe:lohn_ist_abweichung\|(\d{4}-\d{2})$/u;
/** Was ein Ding des Lohns meint : { art: "monat" | "schritt" | "klaerung" | "person" | "stunden", schluessel }. */
export function lohnDing(id) {
  const k = kennung(id); if (STUNDEN_ID.test(k)) return { art: "stunden", schluessel: k.replace(STUNDEN_ID, "") };
  const g = STUNDEN_MONAT.exec(k); if (g) return { art: "stunden", schluessel: `monat:${g[1]}` };
  const m = /^(lohnschritt|klaerung|lohnperson):([\s\S]+)$/u.exec(k); return m ? { art: m[1] === "lohnschritt" ? "schritt" : m[1] === "lohnperson" ? "person" : "klaerung", schluessel: m[2] } : { art: "monat", schluessel: "" };
}
const art = (d) => lohnDing(d).art, istStunden = (d) => art(d) === "stunden";
/** Eine Zeile « …:alle » steht für viele Schichten : ihre Zahl liest die App (`daten.anzahl`), sonst sagt der Knopf keine. */
const zahlVon = (n, dinge) => { const l = L(dinge), s = l.find((d) => /^(?:monat:|alle$|gesamt$)/u.test(lohnDing(d).schluessel)); if (!s) return n; const a = typeof s === "object" ? s.anzahl ?? (s.daten && s.daten.anzahl) : null; return Number.isInteger(a) && a > 0 ? a + (l.length - 1) : null; };
const schichten = (ein, viele, alle) => (n, dinge) => { const z = zahlVon(n, dinge); return z == null ? alle : n1(z, ein, viele); };

/** Der Grund, den die Zeile zeigt ; ohne Grund (ältere Seite) gilt die Lösung, und die Tür liest selbst. */
export const sagt = (d, re) => { const g = txt(d && d.grund); return !g || re.test(g); };
const bereit = (dinge) => { const m = /(\d+) Person(?:en)? (?:kann|können) jetzt freigegeben/u.exec(L(dinge).map((d) => txt(d && d.grund)).join(" ")); return m ? Number(m[1]) : null; };

const LOHN = { ursache: "lohn", recht: ["lohn"], passt: (d) => !istStunden(d) }, STUNDEN = { ursache: "stunden", recht: ["lohn"], passt: istStunden };

export const LOESUNGEN = Object.freeze([
  // --- der Lohn-Monat
  { ...LOHN, id: "lohn-schritt", kurz: "Schritt erledigen", kann: "lohnSchrittKann", haupt: true, einzeln: true, porte: LOHN_LOESEN_TUER.SCHRITT, passt: (d) => art(d) === "monat" || ["stunden", "abwesenheit"].includes(lohnDing(d).schluessel),
    knopf: () => "Nächsten Schritt im Lohn erledigen", wirkung: () => "Nimmt den ersten offenen Schritt des Lohn-Monats: fehlende Zeiten und Bestätigungen werden bei den Personen angefordert, Offenes bei anderen Abteilungen wird dort eine Aufgabe. Entscheidet nur der Lohn, steht danach hier, was fehlt und wo.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...LOHN, id: "lohn-ist", kurz: "Zeiten anfordern", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.IST, passt: (d) => ["monat", "person"].includes(art(d)),
    knopf: () => "Fehlende Ist-Zeiten anfordern", wirkung: () => "Jede Person mit einer beendeten Schicht ohne Ist-Zeit bekommt eine Anfrage mit ihren eigenen Schichten. Antwort bis morgen, 18:00 Uhr.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...LOHN, id: "lohn-freigeben", haupt: true, einzeln: true, porte: LOHN_LOESEN_TUER.FREI, bestaetigen: "Die fertigen Löhne dieses Monats freigeben? Jede Person bekommt die Nachricht „Lohn freigegeben“.", passt: (d) => ["monat", "person"].includes(art(d)) || (lohnDing(d).schluessel === "freigabe" && sagt(d, /jetzt freigegeben/u)),
    knopf: (n, dinge) => { const z = bereit(dinge); return z ? n1(z, "1 fertigen Lohn freigeben", (x) => `${x} fertige Löhne freigeben`) : "Fertige Löhne freigeben"; }, kurz: "Freigeben", wirkung: () => "Gibt die Löhne frei, bei denen nichts mehr offen ist. Alle anderen bleiben, mit ihrem Grund.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...LOHN, id: "lohn-klaerung-fragen", kurz: "Nachfragen", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.FRAGEN, passt: (d) => ["monat", "klaerung"].includes(art(d)) || (lohnDing(d).schluessel === "pruefung" && sagt(d, /Klärung/u)),
    knopf: (n, dinge) => (L(dinge).length === 1 && art(L(dinge)[0]) === "klaerung" ? "Einsatzleitung fragen" : "Offene Klärungen nachfragen"), wirkung: () => "Die Einsatzleitung bekommt die Frage zu jeder Klärung, die noch niemand gefragt hat. Ihre Antwort kommt in den Lohn zurück.",
    args: (dinge) => ({ dinge: ids(dinge), frage: "" }) },
  { ...LOHN, id: "lohn-klaerung-geklaert", haupt: false, einzeln: true, nurEinzeln: true, porte: LOHN_LOESEN_TUER.GEKLAERT, passt: (d) => art(d) === "klaerung", eingabe: { art: "text", wort: "Entscheidung" },
    knopf: () => "Geklärt, für den Lohn freigeben", wirkung: () => "Schreibt deine Entscheidung zur Klärung. Sie hält den Monat danach nicht mehr auf.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), entscheidung: txt(eingabe) }) },
  { ...LOHN, id: "lohn-stunden-ist", kurz: "Ist übernehmen", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.STUNDEN, passt: (d) => art(d) === "monat",
    knopf: () => "Abweichende Ist-Stunden übernehmen", wirkung: () => "Der Lohn rechnet bei jeder Schicht, die vom Plan abweicht, mit der gemeldeten Zeit. Was einzeln zu entscheiden ist, bleibt offen und sagt warum.",
    args: (dinge) => ({ dinge: ids(dinge), wahl: "ist" }) },
  // --- mehr oder weniger Stunden als geplant
  { ...STUNDEN, id: "stunden-anfordern", recht: ["lohn", "plan"], haupt: true, einzeln: true, porte: LOHN_LOESEN_TUER.SCHICHT, passt: (d) => !!schichtDing(d),
    knopf: (n) => n1(n, "Ist-Zeiten anfordern", (z) => `Ist-Zeiten für ${z} Schichten anfordern`), wirkung: () => "Jede Person dieser Schichten ohne Ist-Zeit bekommt eine Anfrage mit ihren eigenen Schichten. Antwort bis morgen, 18:00 Uhr.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...STUNDEN, id: "stunden-ist", haupt: true, einzeln: true, porte: LOHN_LOESEN_TUER.STUNDEN,
    knopf: schichten("Ist-Stunden übernehmen", (z) => `Bei ${z} Schichten die Ist-Stunden übernehmen`, "Überall die Ist-Stunden übernehmen"), wirkung: () => "Der Lohn rechnet mit den gemeldeten Zeiten. Wo der Lohn sie nicht einfach übernehmen kann, bleibt die Schicht offen und sagt warum.",
    args: (dinge) => ({ dinge: ids(dinge), wahl: "ist" }) },
  { ...STUNDEN, id: "stunden-plan", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.STUNDEN, eingabe: { art: "text", wort: "Grund, falls eine Schicht unter 8 Stunden bleibt", frei: true }, bestaetigen: "Mit den geplanten Stunden abrechnen? Das kann den Lohn ändern.",
    knopf: schichten("Geplante Stunden übernehmen", (z) => `Bei ${z} Schichten die geplanten Stunden übernehmen`, "Überall die geplanten Stunden übernehmen"), wirkung: () => "Der Lohn rechnet mit den Stunden aus dem Plan. Die gemeldete Zeit bleibt lesbar daneben.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), wahl: "plan", grund: txt(eingabe) }) },
  { ...STUNDEN, id: "stunden-nachfragen", kann: "lohnNachfragenKann", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.NACHFRAGEN,
    knopf: () => "Bei der Person nachfragen", wirkung: () => "Jede Person bekommt eine Anfrage mit ihren eigenen Schichten: Zeiten prüfen und sagen, wenn etwas nicht stimmt. Antwort bis morgen, 18:00 Uhr.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...STUNDEN, id: "stunden-ist-grund", haupt: false, einzeln: true, porte: LOHN_LOESEN_TUER.STUNDEN, eingabe: { art: "text", wort: "Grund, warum weniger als 8 Stunden zählen" },
    knopf: () => "Unter 8 Stunden: mit Grund übernehmen", wirkung: () => "Auch Schichten unter 8 Stunden zählen mit der gemeldeten Zeit. Dein Grund steht dabei.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), wahl: "ist", grund: txt(eingabe) }) },
].map(Object.freeze));
