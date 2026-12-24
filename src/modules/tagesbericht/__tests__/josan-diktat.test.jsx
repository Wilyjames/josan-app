// ============================================================
//  TAGESBERICHT · F3 (Josan, carte du soir « In den Tagesbericht », clé tagesbericht:josan) et F4 (dictée sur
//  l'appareil, clé tagesbericht:diktat) — concept v7 §0 Q7, §4 « F2+ » ; axe T5 §2.4–2.5. MONDE INVENTÉ
//  (_f3f4Welt.js : aucune personne, aucun uuid réel). Aucun réseau : supabase, le stockage de Josan et le moteur
//  de reconnaissance sont des doubles ; fetch est un espion qui doit rester muet.
//  ① josan.js (pur) : ce qui est proposé, et ce qui ne l'est jamais (paie, autre jour, statut, heure).
//  ② sources : Josan n'a aucune porte d'écriture ; aucun modèle de langue dans le module ; aucun son gardé.
//  ③ rendu réel (react-dom/server) : clés AUS = rendu d'hier, MÊMES OCTETS ; la carte seulement sous les deux
//     clés, aujourd'hui, à partir de 16 h, hors Urlaub/Krank/Frei, jamais en lecture.
//  ④ comportement (miniHooks) : Josan n'écrit jamais seul ; aucun statut ni heure posé ; aucun texte du rapport
//     vers un modèle ; dictée absente sans reconnaissance locale ; pas de micro sans accord ; aucun son conservé.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";
import { BASIS_BERICHT, HEUTE, T_TOUREN, T_POST, PROFIL } from "./_f3f4Welt.js";

const D = vi.hoisted(() => ({ schreib: null, buch: null, ki: [], fetch: null }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
}));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
// le livre des ordres de Josan : le stockage de l'appareil est un double (aucun appel au compte)
vi.mock("../../smart/speicher.js", () => ({ geraeteSpeicher: () => D.buch }));
// le chemin du modèle de la maison : des espions — aucun ne doit jamais être appelé par le Tagesbericht
vi.mock("../../assistent/ki.js", () => new Proxy({}, { get: (_, k) => (k === "then" ? undefined : (...a) => { D.ki.push(["assistent/ki", String(k), a]); }) }));
vi.mock("../../../lib/ki/pseudonym.js", () => new Proxy({}, { get: (_, k) => (k === "then" ? undefined : (...a) => { D.ki.push(["lib/ki/pseudonym", String(k), a]); }) }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { JOSAN_SCHALTER, DIKTAT_SCHALTER, DIKTAT_ONLINE_SCHALTER, tagesberichtJosanAn, tagesberichtDiktatAn } from "../schalter.js";
import { josanVorschlaege, vorschlagAnhaengen, istAbend, msBisAbend, nenntLohn, JOSAN_FELDER, MAX_ZEILEN } from "../josan.js";
import { lokalBereit, lokalDiktieren, zustimmungLesen, DIKTAT_ZUSTIMMUNG_KEY, DIKTAT_SPRACHE } from "../diktat.js";
import { AUFTRAEGE_KEY } from "../../../lib/assistent/auftraege.js";

const karte = (k) => schalterLeserSetzen(k == null ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const JOSAN = { ...MODUL, [JOSAN_SCHALTER]: "an" };
const DIKTAT = { ...MODUL, [DIKTAT_SCHALTER]: "an" };
const ABEND = new Date("2026-11-24T16:30:00Z");     // 17:30 à Berlin, mardi 24.11.2026
const NACHMITTAG = new Date("2026-11-24T14:59:00Z"); // 15:59 à Berlin
const GESTERN = "2026-11-23";
const GEHEIM = "BERICHTSTEXT-NUR-FUER-DIE-GF-7Q";    // un texte du rapport : il ne doit sortir nulle part

/** Le livre des ordres inventé : soldé aujourd'hui, soldé hier, ouvert, écarté, et deux lignes de paie. */
const BUCH = [
  { id: "a1", titel: "Wochenplan KW 48 geprüft", stand: "erledigt", stufe: "ausfuehren", person: "Demo-Konto", frage: "prüf den Wochenplan", zeit: "2026-11-24T08:00:00Z", geaendert: "2026-11-24T09:00:00Z" },
  { id: "a2", titel: "Lohnabrechnung November vorbereiten", stand: "erledigt", stufe: "ausfuehren", person: "Demo-Konto", zeit: "2026-11-24T08:00:00Z", geaendert: "2026-11-24T10:00:00Z" },
  { id: "a3", titel: "Tourenliste verschickt", stand: "erledigt", stufe: "zeigen", person: "Demo-Konto", zeit: "2026-11-23T08:00:00Z", geaendert: "2026-11-23T10:00:00Z" },
  { id: "a4", titel: "Fahrer für Freitag anfragen", stand: "offen", stufe: "vorbereiten", person: "Demo-Konto", zeit: "2026-11-24T11:00:00Z", geaendert: null },
  { id: "a5", titel: "Altauftrag", stand: "verworfen", stufe: "vorbereiten", person: "Demo-Konto", grund: "doppelt", zeit: "2026-11-24T08:00:00Z", geaendert: "2026-11-24T12:00:00Z" },
  { id: "a6", titel: "Urlaubsantrag weiterleiten", stand: "offen", stufe: "vorbereiten", person: "Demo-Konto", zeit: "2026-11-24T11:00:00Z" },
];
const buchSpeicher = (liste = BUCH) => ({ getItem: (k) => (k === AUFTRAEGE_KEY ? JSON.stringify(liste) : null), setItem: () => { throw new Error("Wily schreibt hier nichts"); } });

afterEach(() => { karte(null); });

// ① ------------------------------------------------------------------------------------------------
describe("① josan.js : ce qui est proposé, et ce qui ne l'est jamais", () => {
  it("aujourd'hui soldé → Erledigt ; ouvert → Geplant ; hier, écarté : jamais", () => {
    const v = josanVorschlaege(BUCH, { heute: HEUTE });
    expect(v.gelesen).toBe(true);
    expect(v.erledigt.map((z) => z.text)).toEqual(["Wochenplan KW 48 geprüft"]);
    expect(v.offen.map((z) => z.text)).toEqual(["Fahrer für Freitag anfragen"]);
    expect(v.erledigt.every((z) => z.feld === "erledigt") && v.offen.every((z) => z.feld === "geplant")).toBe(true);
  });
  it("refus · aucune donnée de paie : un ordre qui nomme la paie n'est jamais proposé (liste fermée)", () => {
    const v = josanVorschlaege(BUCH, { heute: HEUTE });
    const alle = [...v.erledigt, ...v.offen].map((z) => z.text).join(" | ");
    expect(alle).not.toMatch(/lohn|urlaub/i);
    for (const t of ["Lohnabrechnung", "Gehalt prüfen", "Vorschuss buchen", "Zeitbefund ansehen", "Stundenzettel", "Abwesenheit eintragen"]) expect(nenntLohn(t), t).toBe(true);
    expect(nenntLohn("Wochenplan KW 48 geprüft")).toBe(false);   // TÉMOIN : la garde sait dire oui
  });
  it("refus · aucun statut, aucune heure : une proposition n'a QUE { id, feld ∈ Erledigt|Geplant, text }", () => {
    const v = josanVorschlaege([...BUCH, { id: "x", titel: "Status Krank setzen", stand: "erledigt", geaendert: "2026-11-24T13:00:00Z", von: "08:00", bis: "17:00", status: "krank" }], { heute: HEUTE });
    for (const z of [...v.erledigt, ...v.offen]) {
      expect(Object.keys(z).sort()).toEqual(["feld", "id", "text"]);
      expect(JOSAN_FELDER).toContain(z.feld);
    }
    expect(JSON.stringify(v)).not.toMatch(/"(status|von|bis|person|frage|geste)"/);
    expect(JSON.stringify(v)).not.toContain("Demo-Konto");
  });
  it("trois états : la liste non lue n'est pas « rien fait » ; lue et vide = vide ; au plus MAX_ZEILEN ; doublons une fois", () => {
    expect(josanVorschlaege(null, { heute: HEUTE })).toEqual({ gelesen: false, erledigt: [], offen: [] });
    expect(josanVorschlaege([], { heute: HEUTE })).toEqual({ gelesen: true, erledigt: [], offen: [] });
    const viele = Array.from({ length: 20 }, (_, i) => ({ id: "o" + i, titel: "Ordre " + (i % 12), stand: "offen", zeit: "2026-11-24T08:00:00Z" }));
    const v = josanVorschlaege(viele, { heute: HEUTE });
    expect(v.offen).toHaveLength(MAX_ZEILEN);
    expect(new Set(v.offen.map((z) => z.text)).size).toBe(MAX_ZEILEN);
  });
  it("refus · jamais d'écrasement : la ligne s'ajoute à la fin ; déjà là, rien ne change ; vide, rien", () => {
    expect(vorschlagAnhaengen("", "Wochenplan geprüft")).toBe("- Wochenplan geprüft");
    expect(vorschlagAnhaengen("Touren fertig\n", "Wochenplan geprüft")).toBe("Touren fertig\n- Wochenplan geprüft");
    expect(vorschlagAnhaengen("Touren fertig\n- Wochenplan geprüft", "Wochenplan geprüft")).toBe("Touren fertig\n- Wochenplan geprüft");
    expect(vorschlagAnhaengen("Touren fertig", "   ")).toBe("Touren fertig");
  });
  it("zeigen · une simple consultation (stufe « zeigen », née soldée) n'est jamais proposée comme « Heute erledigt »", () => {
    const heute = { stand: "erledigt", zeit: "2026-11-24T08:00:00Z", geaendert: "2026-11-24T09:30:00Z" };
    const v = josanVorschlaege([{ id: "z1", titel: "Tourenplan KW 48 angezeigt", stufe: "zeigen", ...heute },
      { id: "z2", titel: "Tourenplan KW 48 verschickt", stufe: "ausfuehren", ...heute }], { heute: HEUTE });
    expect(v.erledigt.map((z) => z.text)).toEqual(["Tourenplan KW 48 verschickt"]);   // TÉMOIN : le travail fait reste proposé
    // le livre inventé : son ordre « zeigen » d'hier n'y est pas non plus
    expect(josanVorschlaege(BUCH, { heute: HEUTE }).erledigt.map((z) => z.text)).not.toContain("Tourenliste verschickt");
  });
  it("Krankenhaus · exception nommée : « Krankenhausfahrt », « Krankenhaus » restent proposables ; « Nettogewicht » aussi (netto/brutto = mot entier)", () => {
    for (const t of ["Krankenhausfahrt Freitag planen", "Krankenhaus anfahren", "Nettogewicht notieren", "Wochenplan KW 48 geprüft", "Bauabschnitt aufräumen"]) expect(nenntLohn(t), t).toBe(false);
    // mais « Krankenhaus » ne blanchit pas le reste du titre
    expect(nenntLohn("Krankenhausfahrt, danach Krankmeldung abgeben")).toBe(true);
    const v = josanVorschlaege([{ id: "k1", titel: "Krankenhausfahrt Freitag planen", stand: "offen" }, { id: "k2", titel: "Krankmeldung weiterleiten", stand: "offen" }], { heute: HEUTE });
    expect(v.offen.map((z) => z.text)).toEqual(["Krankenhausfahrt Freitag planen"]);
  });
  it("paie/absence · les RACINES se cherchent partout dans le mot, composés compris (contre-vérification gmc8)", () => {
    const FAELLE = [
      // gmc8 : proposables à tort en r2
      "Resturlaub", "Sonderurlaub beantragen", "Krankheitstage eintragen", "Krankenstand melden", "Krankenschein abgeben",
      // gmc8 : déjà en r1
      "Fehlzeiten", "Arbeitsunfähigkeit", "Arbeitsunfaehigkeit melden", "AU-Bescheinigung", "AU abgeben",
      // racines
      "krank", "Krank gemeldet", "Krankmeldung weiterleiten", "Lohnabrechnung November", "Nettolohn", "Gehaltszettel", "Monatsgehalt",
      "Abrechnung Projekt", "Tourabrechnung prüfen", "Vorschuss buchen", "Lohnvorschuss", "Zeitbefund ansehen", "Stundenzettel", "Wochenstundenzettel",
      "Urlaubsantrag", "Überstunden prüfen", "Netto prüfen", "Brutto", "Abwesenheit eintragen", "Entgelt",
    ];
    const durch = FAELLE.filter((t) => !nenntLohn(t));
    expect(durch).toEqual([]);
    const v = josanVorschlaege(FAELLE.map((titel, i) => ({ id: "p" + i, titel, stand: "offen" })), { heute: HEUTE });
    expect(v.offen).toEqual([]);
    // « au » minuscule dans un mot n'est pas « AU » : « Bauabschnitt », « Aufräumen » restent proposables
    expect(nenntLohn("Aufräumen Lager")).toBe(false);
  });
  it("r4 · k97p R1 : pluriels et dérivés à Umlaut, abréviations, « Au- » en casse libre, Zeitkonto — filtrés ; le travail ordinaire reste proposable", () => {
    const FAELLE = ["Löhne", "Löhne für November freigeben", "Gehälter", "Gehälter prüfen", "Abwesend", "Abwesend: Müller",
      "Au-Schein", "Au-Schein abholen", "Überstd.", "Überstd. eintragen", "Ü-Stunden", "Ü-Stunden abbauen",
      // M3 : « zeitkonto » seul, pas seulement « Arbeitszeitkonto »
      "Zeitkonto prüfen", "Arbeitszeitkonto",
      // NFD (Umlaut décomposé, saisie macOS) : même résultat qu'en NFC
      "Löhne".normalize("NFD"), "Überstd. eintragen".normalize("NFD")];
    for (const t of FAELLE) expect(nenntLohn(t), t).toBe(true);
    const v = josanVorschlaege(FAELLE.map((titel, i) => ({ id: "r4-" + i, titel, stand: "offen" })), { heute: HEUTE });
    expect(v.offen).toEqual([]);
    // TÉMOINS : mots de travail ordinaires, voisins des nouvelles racines — toujours proposables
    for (const t of ["Gehwege kehren", "Söhne von Kunde Meier anrufen", "Überstand am Dach messen", "Stundenplan Fahrer erstellen",
      "Bau-Abschnitt 2 prüfen", "Aufbau-Plan Halle 3", "Kontoauszug ablegen", "Anwesend: Baubesprechung", "Haltestelle anfahren"]) expect(nenntLohn(t), t).toBe(false);
  });
  it("r5 · CMP-PAIE M3 §4 : toutes les fuites du verdict filtrées (MAJUSCULES, NFD, ae/oe/ue/ss, césure invisible) ; témoins proposables ; faux positifs acceptés", () => {
    const FUITEN = [
      // §2 · mots de la liste M3
      "Zeiterfassung", "Stundennachweis", "Mehrarbeit", "Zeitausgleich", "Freizeitausgleich", "Zuschlag", "Spesen", "Minijob", "Überstunde",
      "Zeiterfassungen", "Stundennachweise", "Mehrarbeitszeit", "Mehrarbeitszuschlag", "Zuschläge", "Nachtzuschlag", "Sonntagszuschlag", "Minijobber", "Minijobs",
      // §2 · variantes directes des mots de R1
      "Loehne", "LOEHNE", "Gehaelter", "GEHAELTER", "Ueberstunde", "Uberstunden", "Ü-Std.", "ÜStd", "Üstd.", "Überst.",
      // §2 · ß et pluriel à Umlaut
      "Vorschuß", "Vorschüsse",
      // §2 · absence et temps, hors liste M3
      "Fehltage", "Fehltag", "Stundenkonto", "Zeitguthaben", "Gleitzeit", "Arbeitszeit", "Kurzarbeit", "Elternzeit", "Mutterschutz", "Stempeluhr",
      // §2 · paie, hors liste M3
      "Pfändung", "SV-Nummer", "Weihnachtsgeld", "Sonderzahlung", "Verdienst", "Steuerklasse", "Personalakte",
      // §2 · « Au Schein » sans trait d'union
      "Au Schein", "Au Schein abholen",
      // §2 · caractères invisibles (U+00AD, U+200B à U+200D, U+2060, U+FEFF)
      "Ur\u00ADlaub", "Lo\u200Bhn", "Lo\u200Chn", "Lo\u200Dhn", "Lo\u2060hn", "Lo\uFEFFhn",
      // §3 · décision M3 : restent filtrés
      "Termin gehalten", "Termin eingehalten", "Abstand gehalten", "Krankenwagen", "Lohnhalle",
    ];
    const umschrift = (t) => t.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss");
    // césure invisible (U+00AD) au milieu du dernier mot
    const trenne = (t) => { const i = t.lastIndexOf(" ") + 1, m = i + Math.max(1, Math.floor((t.length - i) / 2)); return t.slice(0, m) + "\u00AD" + t.slice(m); };
    const FORMEN = { roh: (t) => t, gross: (t) => t.toUpperCase(), nfd: (t) => t.normalize("NFD"), umschrift, trenne };
    const durch = [];
    for (const t of FUITEN) for (const [f, fn] of Object.entries(FORMEN)) if (!nenntLohn(fn(t))) durch.push(f + ": " + JSON.stringify(fn(t)));
    expect(durch).toEqual([]);
    const v = josanVorschlaege(FUITEN.map((titel, i) => ({ id: "r5-" + i, titel, stand: "offen" })), { heute: HEUTE });
    expect(v.offen).toEqual([]);
    // TÉMOINS (M3 §4) : voisins des nouvelles racines et des mots entiers — toujours proposables
    for (const t of ["Gerüstdach montieren", "Gerüstdemontage", "Rüstdauer", "Zuschlagstoffe bestellen", "Überstand", "Pfand Paletten",
      "Vorschub Fräse", "Ausgleichsmasse"]) expect(nenntLohn(t), t).toBe(false);
    // FAUX POSITIFS ACCEPTÉS (M3 §4, doctrine §3) : écartés, c'est voulu
    for (const t of ["Zuschlag erteilt", "Spesenfrei", "Arbeitszeitplan Kran", "Verdienstausfall", "Mutterschutzfrist"]) expect(nenntLohn(t), t).toBe(true);
  });
  it("le soir à l'heure : msBisAbend dit combien d'attente jusqu'à 16 h (Berlin), 0 le soir", () => {
    expect(msBisAbend(NACHMITTAG)).toBe(60000);
    expect(msBisAbend(ABEND)).toBe(0);
    expect(msBisAbend(new Date("2026-11-24T07:00:00Z"))).toBe(8 * 3600 * 1000);   // 8 h à Berlin → 8 h d'attente
    expect(msBisAbend("kaputt")).toBeNull();
  });
  it("le soir commence à 16 h (Berlin)", () => {
    expect(istAbend(NACHMITTAG)).toBe(false);
    expect(istAbend(new Date("2026-11-24T15:00:00Z"))).toBe(true);
    expect(istAbend(ABEND)).toBe(true);
  });
  it("les clés : effectives seulement sous tagesbericht:modul = an ; absentes ou autre valeur = AUS", () => {
    for (const [k, josan, diktat] of [[null, false, false], [{}, false, false], [MODUL, false, false],
      [{ [JOSAN_SCHALTER]: "an", [DIKTAT_SCHALTER]: "an" }, false, false], [{ ...MODUL, [JOSAN_SCHALTER]: "ein", [DIKTAT_SCHALTER]: "aus" }, false, false],
      [JOSAN, true, false], [DIKTAT, false, true]]) {
      karte(k);
      expect(tagesberichtJosanAn(), JSON.stringify(k)).toBe(josan);
      expect(tagesberichtDiktatAn(), JSON.stringify(k)).toBe(diktat);
    }
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② sources", () => {
  const MODUL_DIR = fileURLToPath(new URL("../", import.meta.url));
  const lesen = (rel) => readFileSync(path.join(MODUL_DIR, rel), "utf8");
  const quellen = () => {
    const raus = [];
    const geh = (d) => { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== "__tests__") geh(p); } else if (/\.(js|jsx)$/.test(f)) raus.push(p); } };
    geh(MODUL_DIR);
    return raus;
  };
  const importe = (q) => [...q.matchAll(/(?:from\s+|import\s*\(\s*)["']([^"']+)["']/g)].map((m) => m[1]);

  it("Wily n'a aucune porte d'écriture : josan.js et la carte n'importent ni dépôt, ni hooks, ni client, ni RPC", () => {
    const ohneKommentar = (q) => q.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
    for (const f of ["josan.js", "components/JosanAbendKarte.jsx"]) {
      const q = ohneKommentar(lesen(f));
      const imp = importe(q);
      expect(imp.filter((i) => /repository|hooks|supabase|stammOps|backendFlag|queryClient/.test(i)), f).toEqual([]);
      expect(q, f).not.toMatch(/tagesbericht_tag_schreiben|\.rpc\(|useTagSpeichern|speichern\(|fetch\(/);
    }
    // la carte ne lit que le livre des ordres de Josan (lecture seule)
    expect(importe(lesen("components/JosanAbendKarte.jsx")).filter((i) => /smart|assistent/.test(i)).sort())
      .toEqual(["../../../lib/assistent/auftraege.js", "../../smart/speicher.js"]);
    // TÉMOIN : la garde voit un import interdit
    expect(importe('import { x } from "../hooks.js";').filter((i) => /hooks/.test(i))).toEqual(["../hooks.js"]);
  });

  it("aucun texte du rapport vers un modèle de langue : aucun fichier du module n'importe le chemin du modèle", () => {
    const KI = /(^|\/)ki(\/|\.js$)|kiFluss|kiVertrag|pseudonym|assistent-ki|functions\.invoke/;
    const fehler = [];
    for (const p of quellen()) {
      const q = readFileSync(p, "utf8");
      for (const i of importe(q)) if (KI.test(i)) fehler.push(path.basename(p) + " → " + i);
      if (/functions\.invoke|assistent-ki/.test(q)) fehler.push(path.basename(p) + " → appel direct");
    }
    expect(fehler).toEqual([]);
    expect(KI.test("../../assistent/ki.js")).toBe(true);   // TÉMOIN
  });

  it("aucun son conservé : diktat.js et le bouton n'ouvrent ni n'enregistrent rien, et n'écrivent que l'accord", () => {
    for (const f of ["diktat.js", "components/DiktatKnopf.jsx"]) {
      const q = lesen(f).replace(/\/\/[^\n]*/g, "");
      expect(q, f).not.toMatch(/MediaRecorder|getUserMedia|AudioContext|new Blob|createObjectURL|indexedDB|sessionStorage|fetch\(|sendBeacon|WebSocket|XMLHttpRequest/);
    }
    const d = lesen("diktat.js");
    const schreibt = [...d.matchAll(/setItem\(([^,]+),/g)].map((m) => m[1].trim());
    expect(schreibt).toEqual([]);   // 25.12 : der einzige Schreibweg ist erlauben() (lib/stimme/erlaubnis1225.js), nur mit diesem Schlüssel und nur « ja »
    expect([...d.matchAll(/erlauben\(speicher, ([^,]+),/g)].map((m) => m[1].trim())).toEqual(["DIKTAT_ZUSTIMMUNG_KEY"]);
    const e = lesen("../../lib/stimme/erlaubnis1225.js"); expect([...new Set([...e.matchAll(/setItem\(([^)]*)\)/g)].map((m) => m[1]))]).toEqual(['key, "ja"']);
    // jamais de repli vers le service en ligne : processLocally posé avant start, vérifié
    expect(d.indexOf("r.processLocally = true")).toBeGreaterThan(0);
    expect(d.indexOf("r.processLocally = true")).toBeLessThan(d.indexOf("r.start()"));
  });

  it("aucun lien paie, aucune couleur en dur, textes par tt()", () => {
    for (const f of ["josan.js", "diktat.js", "components/JosanAbendKarte.jsx", "components/DiktatKnopf.jsx"]) {
      const q = lesen(f);
      expect(q, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel|urlaub)/i);
      expect(q, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|style=\{/);
      if (f.endsWith(".jsx")) {
        expect(q, f).toContain("tt(");
        for (const k of q.matchAll(/className=["{]"?([^"}]+)/g)) for (const c of k[1].split(/\s+/).filter((c) => /^[a-z]/.test(c))) expect(c, f).toMatch(/^tb-/);
      }
    }
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ rendu réel (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: ThemaKarte } = await import("../components/ThemaKarte.jsx");
  const sha = (x) => createHash("sha256").update(x).digest("hex");
  const html = (b, datum = HEUTE, nurLesen = false) => renderToStaticMarkup(<TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} />);
  const mitTag = (status) => ({ ...BASIS_BERICHT, tage: [{ datum: HEUTE, status, von: null, bis: null, version: 1, nachgetragen: false, eintraege: [] }] });
  // Les empreintes du rendu d'HIER (af8d3264e4, avant F3/F4), mêmes doubles : l'éditeur du jour à 17:30, une ThemaKarte.
  const EMPREINTE_EDITOR = "1d70afba761a2687d94b99d225aa30a63717be4751b0adb755413413e78a6782";
  const EMPREINTE_KARTE = "1a3193001d4aa0cd9b78e371fcccbaf5335ca44d47b6ea144c1cd60ee93dcef3";
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(ABEND); });
  afterEach(() => { vi.useRealTimers(); });

  it("clés AUS = le rendu d'hier, MÊMES OCTETS (sans carte, modul seul, valeurs ≠ « an », clés sans modul)", () => {
    for (const k of [null, MODUL, { ...MODUL, [JOSAN_SCHALTER]: "ein", [DIKTAT_SCHALTER]: "aus" }, { [JOSAN_SCHALTER]: "an", [DIKTAT_SCHALTER]: "an" }]) {
      karte(k);
      expect(sha(html(BASIS_BERICHT)), JSON.stringify(k)).toBe(EMPREINTE_EDITOR);
    }
    expect(sha(renderToStaticMarkup(<ThemaKarte thema={{ id: "t1", titel: "Touren planen" }} nr={1} idPraefix="x"
      eintrag={{ erledigt: "a", geplant: "", zielbezug: "" }} onAendern={() => {}} />))).toBe(EMPREINTE_KARTE);
  });

  it("dictée allumée : au premier rendu (reconnaissance locale pas encore confirmée), aucun micro — même rendu qu'hier", () => {
    karte(DIKTAT);
    expect(sha(html(BASIS_BERICHT))).toBe(EMPREINTE_EDITOR);
  });

  it("les deux clés, aujourd'hui, le soir : la carte, repliée, « Vorschlag – nicht gespeichert », rien de lu", () => {
    karte(JOSAN);
    const h = html(BASIS_BERICHT);
    expect(h).toContain('data-anker="tagesbericht.josan"');
    expect(h).toContain("Wily · Dein Tag");
    expect(h).toContain("Vorschlag – nicht gespeichert");
    expect(h).toContain('aria-expanded="false"');
    expect(h).toContain(">Vorschlag ansehen<");
    expect(h).not.toContain("tagesbericht.josan.zeile");
    expect(h).not.toContain("In den Tagesbericht<");
  });

  it("refus · pas de carte : avant 16 h, un autre jour, en lecture (GF), Urlaub/Krank/Frei, une clé manquante", () => {
    karte(JOSAN);
    vi.setSystemTime(NACHMITTAG);
    expect(html(BASIS_BERICHT)).not.toContain("tagesbericht.josan");
    vi.setSystemTime(ABEND);
    expect(html(BASIS_BERICHT, GESTERN)).not.toContain("tagesbericht.josan");
    expect(html(BASIS_BERICHT, "2026-11-25")).not.toContain("tagesbericht.josan");
    expect(html(BASIS_BERICHT, HEUTE, true)).not.toContain("tagesbericht.josan");
    for (const s of ["urlaub", "krank", "frei"]) expect(html(mitTag(s)), s).not.toContain("tagesbericht.josan");
    expect(html(mitTag("buero"))).toContain("tagesbericht.josan");   // TÉMOIN
    karte({ [JOSAN_SCHALTER]: "an" });
    expect(html(BASIS_BERICHT)).not.toContain("tagesbericht.josan");
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { schalterLeserSetzen: leserSetzen } = await import("../../../lib/schalterKarte.js");
  const k2 = (k) => leserSetzen(k == null ? null : () => k);

  // Dynamic import + promesses : laisser tourner la boucle (les minuteries sont fausses, setImmediate est vrai)
  const ruhe = async () => { for (let k = 0; k < 8; k++) { await new Promise((r) => setImmediate(r)); for (let j = 0; j < 10; j++) await Promise.resolve(); } };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort));
  const feld = (b, themaId, key) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key))[0];

  /** Un navigateur minimal : window (EventTarget) avec localStorage (Map), le moteur de reconnaissance inventé. */
  const umgebung = ({ rek = null } = {}) => {
    const daten = new Map();
    const ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    w.localStorage = ls;
    const medien = { getUserMedia: vi.fn(async () => { throw new Error("darf nie gerufen werden"); }) };
    w.navigator = { onLine: true, mediaDevices: medien };
    w.MediaRecorder = vi.fn();
    w.AudioContext = vi.fn();
    if (rek) w.SpeechRecognition = rek;
    vi.stubGlobal("window", w);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
    vi.stubGlobal("navigator", w.navigator);
    return { w, ls, medien };
  };

  /** Le moteur inventé : `available` rend `stand` ; `lokal` false = l'instance refuse processLocally. */
  const moteur = ({ stand = "available", lokal = true, mitAvailable = true, mitProp = true } = {}) => {
    const instanzen = [];
    class Rek {
      constructor() { this.gestartet = false; this.lokalBeimStart = null; instanzen.push(this); }
      start() { this.gestartet = true; this.lokalBeimStart = this.processLocally; }
      stop() { if (this.onend) this.onend(); }
      abort() {}
      sagen(text, endgueltig) { this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: endgueltig })] }); }
    }
    if (mitProp) {
      if (lokal) Rek.prototype.processLocally = false;
      else Object.defineProperty(Rek.prototype, "processLocally", { get() { return false; }, set() {}, configurable: true });
    }
    if (mitAvailable) Rek.available = vi.fn(async () => stand);
    return { Rek, instanzen };
  };

  let fetchSpion;
  beforeEach(() => {
    zuruecksetzen(); D.ki.length = 0;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }); vi.setSystemTime(ABEND);
    D.schreib = vi.fn(async ({ datum, version }) => ({ datum, status: null, von: null, bis: null, version: (version || 0) + 1, nachgetragen: false, eintraege: [] }));
    D.buch = buchSpeicher();
    fetchSpion = vi.fn(async () => { throw new Error("kein Netz im Banc"); });
    vi.stubGlobal("fetch", fetchSpion);
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); k2(null); });

  const el = (b = BASIS_BERICHT, datum = HEUTE) => <TagEditor bericht={b} datum={datum} onGespeichert={() => {}} />;
  const oeffnen = async (e) => {
    let b = await rendern(e, R);
    knoepfe(b, "Vorschlag ansehen")[0].props.onClick();
    await rendern(e, R, 1); await ruhe(); b = await rendern(e, R, 2);
    return b;
  };
  /** Choisir la tâche d'une ligne (JosanWahl : ouvrir, cliquer la ligne voulue). */
  const waehlen = async (e, b, zeileText, themaId) => {
    const z = alle(b, (n) => n.props && n.props["data-anker"] === "tagesbericht.josan.zeile" && text(n).includes(zeileText))[0];
    alle(z, (n) => n.type === "button" && String(n.props.id || "").startsWith("tb-josan-"))[0].props.onClick();
    b = await rendern(e, R, 1);
    const opt = alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === themaId)[0];
    opt.props.onClick();
    return rendern(e, R, 1);
  };
  const zeileVon = (b, t) => alle(b, (n) => n.props && n.props["data-anker"] === "tagesbericht.josan.zeile" && text(n).includes(t))[0];
  /** F4 r3 : monter l'écran, puis le premier geste de la personne — le focus d'un champ dictable — qui seul sonde
   *  la reconnaissance locale (jamais au montage). Sans carte qui écoute le focus (lecture, clé AUS) : aucun geste. */
  const geste = async (e) => {
    const b = await rendern(e, R);
    const art = alle(b, (n) => n.type === "article" && typeof n.props.onFocus === "function")[0];
    if (art) art.props.onFocus({ target: { tagName: "TEXTAREA" } });
    await ruhe();
  };

  it("Wily n'écrit jamais seul : carte ouverte, lignes montrées, 10 s d'attente → aucun envoi, aucun champ touché", async () => {
    umgebung(); k2(JOSAN);
    const e = el();
    let b = await oeffnen(e);
    expect(text(b)).toContain("Wochenplan KW 48 geprüft");
    expect(text(b)).toContain("Fahrer für Freitag anfragen");
    expect(text(b)).not.toMatch(/Lohnabrechnung|Urlaubsantrag|Tourenliste verschickt|Altauftrag/);
    // « In den Tagesbericht » reste fermé tant qu'aucune tâche n'est choisie
    // S38 : fermé, il dit pourquoi (title en allemand)
    for (const k of knoepfe(b, "In den Tagesbericht")) { expect(k.props.disabled).toBe(true); expect(k.props.title).toBe("Zuerst die Aufgabe wählen"); }
    // r3 : au téléphone le title ne se voit pas — le même motif, en texte visible sous chaque bouton fermé
    const grund = (bb) => finden(bb, "data-anker", "tagesbericht.josan.grund");
    expect(grund(b)).toHaveLength(knoepfe(b, "In den Tagesbericht").length);
    for (const g of grund(b)) { expect(text(g)).toBe("Zuerst die Aufgabe wählen"); expect(g.props.className).toBe("tb-hinweis"); }
    // r4 · k97p R3 : chaque bouton fermé est relié à SON motif (aria-describedby → id stable, unique)
    const kn = knoepfe(b, "In den Tagesbericht"), gr = grund(b);
    const ids = gr.map((g) => g.props.id);
    expect(ids.every((i) => typeof i === "string" && i.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(kn.map((k) => k.props["aria-describedby"])).toEqual(ids);
    vi.advanceTimersByTime(10000); await ruhe(); b = await rendern(e, R, 1);
    expect(D.schreib).not.toHaveBeenCalled();
    expect(feld(b, T_TOUREN, "erledigt").props.value).toBe("");
    expect(text(finden(b, "className", "tb-gespeichert")[0])).toBe("Gespeichert");
    // choisir la tâche n'écrit rien non plus
    const vorher = grund(b).length;
    b = await waehlen(e, b, "Wochenplan", T_TOUREN);
    // la tâche choisie : le bouton s'ouvre, son motif disparaît (les autres lignes gardent le leur)
    expect(alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props.disabled).toBe(false);
    expect(grund(zeileVon(b, "Wochenplan"))).toEqual([]);
    expect(alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props["aria-describedby"]).toBeUndefined();
    expect(grund(b)).toHaveLength(vorher - 1);
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
  });

  it("F4 r3 · la sonde de la reconnaissance locale attend le premier geste : rien au montage, une seule fois ensuite", async () => {
    const { Rek } = moteur();
    umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await rendern(e, R); await ruhe();
    let b = await rendern(e, R, 2);
    expect(Rek.available).not.toHaveBeenCalled();                                   // montage : aucune sonde
    expect(finden(b, "data-anker", "tagesbericht.diktat")).toEqual([]);              // état « pas encore connu » : aucun micro
    // un focus hors d'un champ (un bouton dans la carte) n'est pas le geste attendu
    const art = alle(b, (n) => n.type === "article" && typeof n.props.onFocus === "function");
    expect(art.length).toBeGreaterThan(0);
    art[0].props.onFocus({ target: { tagName: "BUTTON" } }); await ruhe();
    expect(Rek.available).not.toHaveBeenCalled();
    // le premier geste : le focus d'un champ dictable
    art[0].props.onFocus({ target: { tagName: "TEXTAREA" } }); await ruhe();
    expect(Rek.available).toHaveBeenCalledTimes(1);
    expect(Rek.available).toHaveBeenCalledWith({ langs: ["de-DE"], processLocally: true });
    b = await rendern(e, R, 2);
    expect(finden(b, "data-anker", "tagesbericht.diktat")).toHaveLength(6);
    // d'autres focus : la réponse est gardée, pas de nouvelle sonde
    for (const a of alle(b, (n) => n.type === "article" && typeof n.props.onFocus === "function")) a.props.onFocus({ target: { tagName: "TEXTAREA" } });
    await ruhe();
    expect(Rek.available).toHaveBeenCalledTimes(1);
  });

  it("le geste de la personne : « In den Tagesbericht » ajoute la ligne (sans écraser) et l'écran l'enregistre — ni statut ni heure posés", async () => {
    umgebung(); k2(JOSAN);
    const bericht = { ...BASIS_BERICHT, tage: [{ datum: HEUTE, status: null, von: null, bis: null, version: 2, nachgetragen: false,
      eintraege: [{ thema_id: T_TOUREN, erledigt: "Touren fertig", geplant: null, zielbezug: null }] }] };
    const e = el(bericht);
    let b = await oeffnen(e);
    b = await waehlen(e, b, "Wochenplan", T_TOUREN);
    const knopf = alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0];
    expect(knopf.props.disabled).toBe(false);
    expect(knopf.props.title).toBeUndefined();   // ouvert : plus de motif
    knopf.props.onClick();
    b = await rendern(e, R, 1);
    expect(feld(b, T_TOUREN, "erledigt").props.value).toBe("Touren fertig\n- Wochenplan KW 48 geprüft");
    expect(text(zeileVon(b, "Wochenplan"))).toContain("Übernommen");
    // la ligne « offen » va dans Geplant d'une autre tâche
    b = await waehlen(e, b, "Fahrer", T_POST);
    alle(zeileVon(b, "Fahrer"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props.onClick();
    b = await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    const { tag, version, datum } = D.schreib.mock.calls[0][0];
    expect({ datum, version }).toEqual({ datum: HEUTE, version: 2 });
    // aucun statut, aucune heure posés par l'IA : ce que la personne avait (rien) reste rien
    expect({ status: tag.status, von: tag.von, bis: tag.bis }).toEqual({ status: null, von: null, bis: null });
    expect(tag.eintraege).toEqual([
      { thema_id: T_TOUREN, erledigt: "Touren fertig\n- Wochenplan KW 48 geprüft", geplant: null, zielbezug: null },
      { thema_id: T_POST, erledigt: null, geplant: "- Fahrer für Freitag anfragen", zielbezug: null },
    ]);
    // reprendre deux fois la même ligne ne double rien (le bouton a disparu)
    expect(alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))).toEqual([]);
  });

  it("aucun statut ni heure posés par l'IA, même avec un statut et des heures saisis : ils partent tels que la personne les a mis", async () => {
    umgebung(); k2(JOSAN);
    const bericht = { ...BASIS_BERICHT, tage: [{ datum: HEUTE, status: "homeoffice", von: "07:45", bis: "16:15", version: 5, nachgetragen: false, eintraege: [] }] };
    const e = el(bericht);
    let b = await oeffnen(e);
    b = await waehlen(e, b, "Wochenplan", T_TOUREN);
    alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props.onClick();
    await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    const { tag } = D.schreib.mock.calls[0][0];
    expect({ status: tag.status, von: tag.von, bis: tag.bis }).toEqual({ status: "homeoffice", von: "07:45", bis: "16:15" });
  });

  it("livre illisible : « nicht gelesen », jamais « rien fait » ; aucune écriture dans le livre de Wily", async () => {
    umgebung(); k2(JOSAN);
    D.buch = { getItem: () => "{kaputt", setItem: () => { throw new Error("Wily schreibt hier nichts"); } };
    const b = await oeffnen(el());
    expect(text(b)).toContain("Wilys Auftragsbuch wurde nicht gelesen.");
    expect(text(b)).not.toContain("nichts vorzuschlagen");
    expect(D.schreib).not.toHaveBeenCalled();
  });

  it("aucun texte du rapport dans l'appel au modèle : texte tapé, carte ouverte, ligne reprise, envoi — le modèle et le réseau restent muets", async () => {
    umgebung(); k2({ ...JOSAN, [DIKTAT_SCHALTER]: "an" });
    const e = el();
    let b = await oeffnen(e);
    feld(b, T_POST, "zielbezug").props.onChange({ target: { value: GEHEIM } });
    b = await rendern(e, R, 1);
    b = await waehlen(e, b, "Wochenplan", T_TOUREN);
    alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props.onClick();
    await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(D.schreib.mock.calls[0][0])).toContain(GEHEIM);   // TÉMOIN : le texte existe bien, et part par SA voie
    expect(D.ki).toEqual([]);
    expect(fetchSpion).not.toHaveBeenCalled();
  });

  it("dictée absente sans reconnaissance locale : pas d'API, pas d'available, pas de processLocally, « downloadable », clé AUS", async () => {
    const faelle = [
      ["aucune API", null, DIKTAT],
      ["sans available()", moteur({ mitAvailable: false }).Rek, DIKTAT],
      ["sans processLocally", moteur({ mitProp: false }).Rek, DIKTAT],
      ["downloadable", moteur({ stand: "downloadable" }).Rek, DIKTAT],
      ["unavailable", moteur({ stand: "unavailable" }).Rek, DIKTAT],
      ["clé diktat AUS", moteur().Rek, MODUL],
      ["clé sans modul", moteur().Rek, { [DIKTAT_SCHALTER]: "an" }],
    ];
    for (const [name, rek, k] of faelle) {
      zuruecksetzen(); umgebung({ rek }); k2(k);
      const e = el();
      await geste(e);
      const b = await rendern(e, R, 2);
      expect(knoepfe(b, "Diktieren"), name).toEqual([]);
      expect(finden(b, "data-anker", "tagesbericht.diktat"), name).toEqual([]);
    }
    // TÉMOIN : reconnaissance locale « available » → un micro sous chacun des 6 champs (2 tâches × 3)
    zuruecksetzen(); const { Rek } = moteur(); umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    const b = await rendern(e, R, 2);
    expect(Rek.available).toHaveBeenCalledWith({ langs: ["de-DE"], processLocally: true });
    expect(finden(b, "data-anker", "tagesbericht.diktat")).toHaveLength(6);
    // en lecture (GF) : jamais de micro
    zuruecksetzen(); umgebung({ rek: moteur().Rek }); k2(DIKTAT);
    const g = <TagEditor bericht={BASIS_BERICHT} datum={HEUTE} nurLesen onGespeichert={() => {}} />;
    await geste(g);
    expect(finden(await rendern(g, R, 2), "data-anker", "tagesbericht.diktat")).toEqual([]);
  });

  it("TB-3 · « Diktieren » : bouton-icône compact au téléphone — le micro de la maison (AudioIcon « mikro »), aria-hidden ; nom accessible et title gardés ; le mot reste pour le PC", async () => {
    const { Rek } = moteur(); umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    const b = await rendern(e, R, 2);
    const mikros = alle(b, (n) => n.type === "button" && String(n.props.className || "").split(" ").includes("tb-diktat-knopf--mikro"));
    expect(mikros, "un micro compact sous chacun des 6 champs").toHaveLength(6);
    for (const k of mikros) {
      expect(String(k.props["aria-label"])).toMatch(/^Diktieren: /);
      expect(k.props.title).toBe("Diktieren");
      const ic = alle(k, (n) => n.props && n.props.className === "tb-diktat-ic");
      expect(ic).toHaveLength(1);
      expect(ic[0].props["aria-hidden"]).toBe("true");
      const svg = alle(ic[0], (n) => n.type === "svg");
      expect(svg, "le pictogramme existant, pas une ressource neuve").toHaveLength(1);
      expect(svg[0].props.className).toBe("dta-ic");
      expect(svg[0].props.stroke).toBe("currentColor");
      expect(text(alle(k, (n) => n.props && n.props.className === "tb-diktat-wort")[0])).toBe("Diktieren");
    }
  });
  it("pas de micro sans accord : « Diktieren » montre l'accord, aucun moteur créé ; « Abbrechen » ne garde rien", async () => {
    const { Rek, instanzen } = moteur();
    const { ls } = umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    let b = await rendern(e, R, 2);
    knoepfe(b, "Diktieren")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(text(b)).toContain("Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet.");
    expect(instanzen).toHaveLength(0);
    knoepfe(b, "Abbrechen")[0].props.onClick();
    await rendern(e, R, 1);
    expect(instanzen).toHaveLength(0);
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    // le moteur lui-même refuse sans accord
    const ende = vi.fn();
    lokalDiktieren({ w: window, speicher: ls, onEnde: ende });
    expect(ende).toHaveBeenCalledWith("nicht_erlaubt");
    expect(instanzen).toHaveLength(0);
  });

  it("aucun son conservé : accord, dictée locale (processLocally avant start), texte au champ, envoi — ni micro ouvert par l'app, ni enregistrement, ni son stocké", async () => {
    const { Rek, instanzen } = moteur();
    const { ls, medien, w } = umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    let b = await rendern(e, R, 2);
    const mikro = alle(b, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Diktieren: Geplante"))[0];
    mikro.props.onClick();
    b = await rendern(e, R, 1);
    knoepfe(b, "Zustimmen und diktieren")[0].props.onClick();
    await rendern(e, R, 1);
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBe("ja");
    expect(zustimmungLesen(ls)).toBe(true);
    expect(instanzen).toHaveLength(1);
    const r = instanzen[0];
    expect(r.gestartet).toBe(true);
    expect(r.lokalBeimStart).toBe(true);             // reconnaissance SUR L'APPAREIL dès le départ
    expect(r.lang).toBe("de-DE");
    r.sagen("Touren für", false);
    b = await rendern(e, R, 1);
    expect(text(b)).toContain("Touren für");
    r.sagen("Touren für morgen planen", true);
    r.stop();
    b = await rendern(e, R, 1);
    // le texte final est le texte de la personne : dans le champ « Geplant » de la première tâche
    const geplant = alle(b, (n) => n.type === "textarea" && /-geplant$/.test(String(n.props.id)));
    expect(geplant.map((n) => n.props.value)).toContain("Touren für morgen planen");
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(D.schreib.mock.calls[0][0].tag)).toContain("Touren für morgen planen");
    // aucun son : l'app n'a pas ouvert le micro, n'a rien enregistré, n'a rien envoyé
    expect(medien.getUserMedia).not.toHaveBeenCalled();
    expect(w.MediaRecorder).not.toHaveBeenCalled();
    expect(w.AudioContext).not.toHaveBeenCalled();
    expect(fetchSpion).not.toHaveBeenCalled();
    // dans le stockage : l'accord, et le brouillon TEXTE du jour (règle d'hier) — rien d'autre, aucun son
    const schluessel = [...ls.daten.keys()].sort();
    expect(schluessel.filter((k) => k !== DIKTAT_ZUSTIMMUNG_KEY && !k.startsWith("tagesbericht:entwurf:" + PROFIL + ":"))).toEqual([]);
    for (const v of ls.daten.values()) expect(v).not.toMatch(/audio|blob|data:/i);
    // retirer l'accord
    b = await rendern(e, R, 1);
    knoepfe(b, "Zustimmung zurückziehen")[0].props.onClick();
    await rendern(e, R, 1);
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
  });

  it("refus · l'instance refuse processLocally : rien ne démarre (jamais de repli vers le service en ligne)", async () => {
    const { Rek, instanzen } = moteur({ lokal: false });
    const { ls } = umgebung({ rek: Rek });
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    const ende = vi.fn();
    lokalDiktieren({ w: window, speicher: ls, onEnde: ende });
    expect(ende).toHaveBeenCalledWith("nicht_lokal");
    expect(instanzen).toHaveLength(1);
    expect(instanzen[0].gestartet).toBe(false);
    expect(await lokalBereit({ w: { SpeechRecognition: moteur({ stand: "downloading" }).Rek } })).toBe(false);
    expect(await lokalBereit({ w: { SpeechRecognition: moteur().Rek } })).toBe(true);   // TÉMOIN
  });

  it("R1 · un seul accord pour tout l'écran : retiré sous un champ, les autres micros redemandent l'accord ; « nicht_erlaubt » ramène le dialogue", async () => {
    const { Rek, instanzen } = moteur();
    const { ls } = umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    let b = await rendern(e, R, 2);
    const mikro = (bb, wort) => alle(bb, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Diktieren: " + wort))[0];
    // accord donné sous « Geplante … » : tous les micros le savent
    mikro(b, "Geplante").props.onClick(); b = await rendern(e, R, 1);
    knoepfe(b, "Zustimmen und diktieren")[0].props.onClick(); b = await rendern(e, R, 1);
    instanzen[0].stop(); b = await rendern(e, R, 2);
    expect(knoepfe(b, "Zustimmung zurückziehen")).toHaveLength(1);   // N8 : un seul pour tout l'écran
    // retiré → retiré pour tous les micros, aucun bouton « zurückziehen » ne reste
    knoepfe(b, "Zustimmung zurückziehen")[0].props.onClick(); b = await rendern(e, R, 2);
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    expect(knoepfe(b, "Zustimmung zurückziehen")).toEqual([]);
    // un autre champ : « Diktieren » montre de nouveau l'accord, aucun moteur créé
    mikro(b, "Erledigt").props.onClick(); b = await rendern(e, R, 1);
    expect(knoepfe(b, "Zustimmen und diktieren")).toHaveLength(1);
    expect(instanzen).toHaveLength(1);
    knoepfe(b, "Abbrechen")[0].props.onClick(); b = await rendern(e, R, 1);
    // l'accord retiré hors de l'écran (autre onglet, stockage vidé) : le moteur répond « nicht_erlaubt »,
    // le micro revient au dialogue d'accord avec un motif en allemand — jamais « Die Spracherkennung wurde beendet. »
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    window.dispatchEvent(Object.assign(new Event("storage"), { key: DIKTAT_ZUSTIMMUNG_KEY }));
    b = await rendern(e, R, 2);
    expect(knoepfe(b, "Zustimmung zurückziehen")).toHaveLength(1);   // l'événement storage est suivi
    ls.removeItem(DIKTAT_ZUSTIMMUNG_KEY);                              // … sans prévenir cette fois
    mikro(b, "Erledigt").props.onClick(); b = await rendern(e, R, 1);
    expect(instanzen).toHaveLength(1);
    expect(knoepfe(b, "Zustimmen und diktieren")).toHaveLength(1);
    expect(text(b)).toContain("Die Zustimmung zum Diktat auf diesem Gerät fehlt — bitte zuerst zustimmen.");
    expect(text(b)).not.toContain("Die Spracherkennung wurde beendet.");
  });

  it("R2 · le focus suit le geste : « Übernommen » après « In den Tagesbericht » ; Zustimmen → Diktat beenden → Diktieren", async () => {
    umgebung(); k2(JOSAN);
    const e = el();
    let b = await oeffnen(e);
    b = await waehlen(e, b, "Wochenplan", T_TOUREN);
    alle(zeileVon(b, "Wochenplan"), (n) => n.type === "button" && text(n).includes("In den Tagesbericht"))[0].props.onClick();
    b = await rendern(e, R, 1);
    const status = alle(zeileVon(b, "Wochenplan"), (n) => n.props && n.props.role === "status")[0];
    expect(status.props.tabIndex).toBe(-1);
    const f1 = { focus: vi.fn() };
    status.props.ref(f1);
    expect(f1.focus).toHaveBeenCalledTimes(1);
    const f2 = { focus: vi.fn() };
    status.props.ref(f2);                       // une fois seulement : un rendu suivant ne vole pas le focus
    expect(f2.focus).not.toHaveBeenCalled();

    zuruecksetzen();
    const { Rek, instanzen } = moteur();
    umgebung({ rek: Rek }); k2(DIKTAT);
    const d = el();
    await geste(d);
    let c = await rendern(d, R, 2);
    const fokusVon = (knopf) => { const f = { focus: vi.fn() }; knopf.props.ref(f); return f.focus; };
    const mikro = (bb) => alle(bb, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Diktieren: Geplante"))[0];
    expect(fokusVon(mikro(c))).not.toHaveBeenCalled();             // TÉMOIN : sans geste, personne ne prend le focus
    mikro(c).props.onClick(); c = await rendern(d, R, 1);
    expect(fokusVon(knoepfe(c, "Zustimmen und diktieren")[0])).toHaveBeenCalledTimes(1);
    knoepfe(c, "Zustimmen und diktieren")[0].props.onClick(); c = await rendern(d, R, 1);
    const beenden = alle(c, (n) => n.type === "button" && String(n.props["aria-label"] || "") .startsWith("Diktat beenden: Geplante"))[0];
    expect(beenden.props["aria-pressed"]).toBeUndefined();
    expect(fokusVon(beenden)).toHaveBeenCalledTimes(1);
    beenden.props.onClick(); c = await rendern(d, R, 1);
    expect(instanzen[0].gestartet).toBe(true);
    expect(fokusVon(mikro(c))).toHaveBeenCalledTimes(1);
    // une seule région d'annonce par micro, toujours montée
    expect(alle(c, (n) => n.props && n.props.role === "status" && n.props.className === "tb-diktat-text")).toHaveLength(6);
  });

  it("R3 · jeter une dictée : abort() (jamais stop), gestionnaires libérés tout de suite, plus rien de livré", () => {
    const { Rek, instanzen } = moteur();
    Rek.prototype.abort = vi.fn();
    Rek.prototype.stop = vi.fn();
    const { ls } = umgebung({ rek: Rek });
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    const onText = vi.fn(), onEnde = vi.fn();
    const lauf = lokalDiktieren({ w: window, speicher: ls, onText, onEnde });
    const r = instanzen[0];
    expect(r.gestartet).toBe(true);
    lauf.verwerfen();
    expect(Rek.prototype.abort).toHaveBeenCalledTimes(1);
    expect(Rek.prototype.stop).not.toHaveBeenCalled();
    expect(onEnde).toHaveBeenCalledWith("verworfen");
    expect([r.onresult, r.onerror, r.onend]).toEqual([null, null, null]);   // sans attendre un onend qui pourrait ne jamais venir
    lauf.verwerfen(); lauf.stop();
    expect(Rek.prototype.abort).toHaveBeenCalledTimes(1);
    expect(onEnde).toHaveBeenCalledTimes(1);
    expect(onText).not.toHaveBeenCalled();
    // TÉMOIN : stop() termine proprement, par stop
    const zwei = lokalDiktieren({ w: window, speicher: ls, onText, onEnde });
    zwei.stop();
    expect(Rek.prototype.stop).toHaveBeenCalledTimes(1);
  });

  it("N8 · un seul « Zustimmung zurückziehen » pour tout l'écran, plus un par champ ; retiré, la mention prend le focus", async () => {
    const { Rek } = moteur();
    const { ls } = umgebung({ rek: Rek }); k2(DIKTAT);
    const e = el();
    await geste(e);
    let b = await rendern(e, R, 2);
    expect(knoepfe(b, "Zustimmung zurückziehen")).toEqual([]);              // sans accord : rien à retirer
    expect(finden(b, "data-anker", "tagesbericht.diktat.zustimmung")).toEqual([]);
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    window.dispatchEvent(Object.assign(new Event("storage"), { key: DIKTAT_ZUSTIMMUNG_KEY }));
    b = await rendern(e, R, 2);
    expect(finden(b, "data-anker", "tagesbericht.diktat")).toHaveLength(6);   // six micros…
    expect(knoepfe(b, "Zustimmung zurückziehen")).toHaveLength(1);           // … un seul retrait
    for (const m of finden(b, "data-anker", "tagesbericht.diktat")) expect(knoepfe(m, "Zustimmung zurückziehen"), "sous un champ").toEqual([]);
    knoepfe(b, "Zustimmung zurückziehen")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    const meldung = alle(finden(b, "data-anker", "tagesbericht.diktat.zustimmung"), (n) => n.props && n.props.role === "status")[0];
    expect(text(meldung)).toContain("Zustimmung zurückgezogen");
    expect(meldung.props.tabIndex).toBe(-1);
    const f = { focus: vi.fn() };
    meldung.props.ref(f);
    expect(f.focus).toHaveBeenCalledTimes(1);
    expect(knoepfe(b, "Zustimmung zurückziehen")).toEqual([]);
  });

  it("Zustimmung im Team (Geschäftsleitung, 27.11.2026) · clé diktat_online AN : « Diktieren » démarre directement (local), aucun accord, aucune Leiste ; AUS : le dialogue d'hier", async () => {
    const { Rek, instanzen } = moteur();
    const { ls } = umgebung({ rek: Rek }); k2({ ...DIKTAT, [DIKTAT_ONLINE_SCHALTER]: "an" });
    const e = el();
    await geste(e);
    let b = await rendern(e, R, 2);
    const ohneZustimmung = (x) => {
      expect(text(x)).not.toContain("Die Spracherkennung läuft nur auf diesem Gerät.");
      expect(knoepfe(x, "Zustimmen und diktieren")).toEqual([]);
      expect(knoepfe(x, "Einverstanden")).toEqual([]);
      expect(knoepfe(x, "Zustimmung zurückziehen")).toEqual([]);
      expect(knoepfe(x, "widerrufen")).toEqual([]);
      expect(finden(x, "data-anker", "tagesbericht.diktat.zustimmung")).toEqual([]);
      expect(finden(x, "data-anker", "tagesbericht.diktat.online.zustimmung")).toEqual([]);
    };
    ohneZustimmung(b);
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");                       // même avec un accord d'appareil ancien : aucune Leiste
    window.dispatchEvent(Object.assign(new Event("storage"), { key: DIKTAT_ZUSTIMMUNG_KEY }));
    b = await rendern(e, R, 2);
    ohneZustimmung(b);
    ls.removeItem(DIKTAT_ZUSTIMMUNG_KEY);
    const mikro = alle(b, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Diktieren: Geplante"))[0];
    mikro.props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    ohneZustimmung(b);
    expect(instanzen).toHaveLength(1);
    expect(instanzen[0].gestartet).toBe(true);
    expect(instanzen[0].lokalBeimStart).toBe(true);
    expect(instanzen[0].lang).toBe("de-DE");
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    instanzen[0].sagen("Touren für morgen planen", true); instanzen[0].stop();
    b = await rendern(e, R, 1);
    expect(alle(b, (n) => n.type === "textarea" && /-geplant$/.test(String(n.props.id))).map((n) => n.props.value)).toContain("Touren für morgen planen");
    ohneZustimmung(b);
    // clé AUS : le dialogue d'hier revient, rien ne démarre
    zuruecksetzen(); const m2 = moteur(); umgebung({ rek: m2.Rek }); k2(DIKTAT);
    const e2 = el();
    await geste(e2);
    b = await rendern(e2, R, 2);
    knoepfe(b, "Diktieren")[0].props.onClick();
    b = await rendern(e2, R, 1);
    expect(text(b)).toContain("Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet.");
    expect(knoepfe(b, "Zustimmen und diktieren")).toHaveLength(1);
    expect(m2.instanzen).toHaveLength(0);
  });

  it("N10 · la dictée parle toujours allemand (de-DE), quelle que soit la langue de l'écran", async () => {
    expect(DIKTAT_SPRACHE).toBe("de-DE");
    const { Rek, instanzen } = moteur();
    const { ls } = umgebung({ rek: Rek });
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    for (const sprache of ["fr", "tr", "en", "pl"]) {
      Rek.available.mockClear();
      await lokalBereit({ w: window, sprache });
      expect(Rek.available, sprache).toHaveBeenCalledWith({ langs: ["de-DE"], processLocally: true });
      lokalDiktieren({ w: window, speicher: ls, sprache });
      expect(instanzen.at(-1).lang, sprache).toBe("de-DE");
    }
    // la source : ni l'écran ni le micro ne passent la langue de l'écran au moteur
    const MODUL_DIR = fileURLToPath(new URL("../", import.meta.url));
    for (const f of ["components/TagEditor.jsx", "components/DiktatKnopf.jsx"]) {
      const q = readFileSync(path.join(MODUL_DIR, f), "utf8");
      expect(q, f).not.toMatch(/lokalBereit\(\{[^}]*sprache|sprache=\{|sprache,\s*speicher/);
    }
    expect(readFileSync(path.join(MODUL_DIR, "diktat.js"), "utf8")).not.toMatch(/fr-FR|en-GB|tr-TR/);
  });
});
