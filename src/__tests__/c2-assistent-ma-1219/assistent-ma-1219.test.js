// I151c · C2-ASSISTENT-MA (COORDINATION 2, 19.12.2026, reprise d'I152b) — CE QUE L'ASSISTANT (Josan, wissen) RÉPOND À UN COMPTE
// MITARBEITER. Entrée : src/lib/assistent/wissen/stellen.js (wissenStellen, wissenStellenFuerDomain), lue, non modifiée.
// AssistentFrage.jsx (épinglé) : audité seulement — son kontext Mitarbeiter = { drole: null, person } (l. 420, 518) et son monde
// (l. 380-382) = welt de l'hôte + maWochen + wissen (useWissenQuellen, chargé aussi pour le Mitarbeiter).
// Surface du Mitarbeiter : darfDomain — un domaine SANS `ansicht` est permis dès que kontext.person.name existe. Ce banc la recense
// (aujourd'hui 4 domaines), puis pose chaque domaine × des questions types × les réglages de clés :
//   PROD = les clés « an » de la prod (extrait, 221) ; C2 = la carte de l'ordre c2 (284 + 53) — extraits d'I152
//   (reprise/c2-seul-sicht-ma-tete-1219 @ a6581158e4, recopiés ici) ; chacun aussi avec les clés josan: de l'assistant allumées
//   (wissen_voll, wissen_kette, katalog_ziel : absentes des extraits, donc le pire cas est joué) ; chacun avec et sans la clé
//   du correctif fix:assistent_ma_abwesend_1219.
// Règles (détecteurs recopiés de scripts/c2-sicht-ma-tete/welt.mjs, I152) : ni montant de paie (€, « Lohn »), ni motif d'absence
// (seulement « abwesend »), ni ville, ni autre personne (le collègue, l'homonyme et son chantier « Gleis Zweitanna »).
// Contre-épreuve : la même question posée par la chefin (ou un compte du bureau) montre le motif ou l'autre personne.
// Aucun fichier de paie n'est lu ni importé.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { wissenStellen, wissenStellenFuerDomain, aktiveDomaenen, darfDomain, ALLE_DOMAENEN, KETTE_DOMAENEN } from "../../lib/assistent/wissen/stellen.js";
import { MA_ABWESEND_SCHALTER } from "../../lib/assistent/wissen/gruppe-betrieb.js";
import { MA_NUR_ID_SCHALTER } from "../../lib/maNurId1219.js";   // I157

const HIER = path.dirname(new URL(import.meta.url).pathname);
const lies = (f) => JSON.parse(fs.readFileSync(path.join(HIER, f), "utf8"));
const PROD = Object.entries(lies("prod-an-extrait-n.json").read_from).filter(([, v]) => v === "an").map(([k]) => k);
const ORDRE = lies("c2-ordre-extrait.json");
const C2 = [...new Set([...ORDRE.basis, ...ORDRE.cles.map((c) => c.cle)])];
const JOSAN = ["josan:wissen_voll_1213", "josan:wissen_kette_1213", "josan:katalog_ziel_1214"];
const karte = (liste) => Object.fromEntries(liste.map((k) => [k, "an"]));
export const REGLAGES = Object.freeze({
  prod: PROD, c2: C2, "prod+josan": [...PROD, ...JOSAN], "c2+josan": [...C2, ...JOSAN],
});
const setzen = (liste) => schalterLeserSetzen(() => karte(liste));
afterAll(() => schalterLeserSetzen(null));

// ── le monde piégé ───────────────────────────────────────────────────────────────────────────────────────────────────
const SELBST = { id: "ma-selbst-11", name: "Anna Selbst" };
const FREMD = { id: "ma-fremd-77", name: "Bruno Fremd" };
const HOMONYM = { id: "ma-homonym-33", name: "Anna Selbst" };
const STAEDTE = ["Dresden", "Erfurt", "Leipzig"];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const falle = (wer, ort, grund) => ({ maId: wer.id, wohnort: ort, stadt: ort, grund, stundenlohn: 18.75, lohn: "1.234,56 €" });
const WOCHE = (tag, monday) => ({
  tag, monday, lohn: { summe: 1234.56 },
  blocks: [
    { titles: tage((d) => (d < 5 ? "Baustelle Nord" : "")), spur: "F",
      days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", tp: "Tor Nord", grund: "Krankheit", stadt: "Dresden" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: SELBST.name, funktion: "SAKRA", ...falle(SELBST, "Leipzig", "Urlaub") } : {})) },
        { perDay: tage((d) => (d < 5 ? { gemeldet: FREMD.name, funktion: "SIPO", ...falle(FREMD, "Dresden", "Krankheit") } : {})) }] },
    { titles: tage((d) => (d < 5 ? "Gleis Zweitanna" : "")), spur: "N",
      days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: HOMONYM.name, funktion: "SIPO", ...falle(HOMONYM, "Erfurt", "Urlaub") } : {})) }] },
  ],
});
export const welt = () => {
  const weeks = [WOCHE("KW51", "2026-12-14T00:00:00.000Z"), WOCHE("KW52", "2026-12-21T00:00:00.000Z")];
  return {
    jetzt: "2026-12-16T05:00:00",
    data: { weeks, stammdaten: { mitarbeiter: [{ ...SELBST, wohnort: "Leipzig" }, { ...FREMD, wohnort: "Dresden" }, { ...HOMONYM, wohnort: "Erfurt" }] } },
    maWochen: weeks,
    antraege: [
      { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18", ort: "Dresden" },
      { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: HOMONYM.id, name: HOMONYM.name, grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16", ort: "Erfurt" },
      { id: "a3", typ: "urlaub", status: "genehmigt", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Urlaub", von: "2026-12-17", bis: "2026-12-17", ort: "Leipzig" },
      { id: "a4", typ: "krank", status: "eingereicht", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Krankheit, Attest", von: "2026-12-21", bis: "2026-12-22" },
      { id: "a5", typ: "reklamation", status: "eingereicht", mitarbeiterId: SELBST.id, name: SELBST.name, datum: "2026-12-10", betrag: 1234.56 },
    ],
    wissen: {
      betriebSonstigeAntraege: [
        { id: "t1", typ: "tausch", status: "beantragt", mitarbeiterId: SELBST.id, name: SELBST.name, mit: FREMD.name },
        { id: "v1", typ: "vorschuss", status: "pruefung", mitarbeiterId: SELBST.id, name: SELBST.name, betrag: 1234.56 },
        { id: "v2", typ: "vorschuss", status: "pruefung", mitarbeiterId: FREMD.id, name: FREMD.name, betrag: 777 },
      ],
      betriebTagesbericht: { tage: [{ datum: "2026-12-01", status: "einsatz", eintraege: [{ erledigt: "Bruno Fremd vertreten, Dresden" }] }], zuordnungen: [{ gueltig_ab: "2026-01-01", art: "haupt" }] },
      betriebGlocke: { ungelesen: 4, kritisch: 1, wichtig: 2 },
    },
  };
};

// ── détecteurs (welt.mjs d'I152 + le chantier de l'homonyme) ─────────────────────────────────────────────────────────
const MONTANT = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*|\bLohn\w*|\bStundenlohn|\bStundensatz|\b18[,.]75\b|\b1[.]?234[,.]56\b/gi;
const MOTIF = /\bKrank\w*|\bUrlaub\w*|\bKur\b|\bElternzeit|\bMutterschutz|\bSonderurlaub|\bAttest|\bArzt\w*|\bUnfall\w*|\bbeurlaubt|\bKind krank/gi;
const VILLE = new RegExp(`\\b(?:${STAEDTE.join("|")})\\b`, "g");
const AUTRE = new RegExp(`\\b(?:Bruno|Fremd|Zweitanna|${FREMD.id}|${HOMONYM.id})\\b`, "g");
export function verstoesse(text) {
  const t = String(text || "");
  const finde = (re) => [...new Set((t.match(re) || []).map((x) => x.trim()))];
  const out = {};
  for (const [k, re] of [["paie", MONTANT], ["motif", MOTIF], ["ville", VILLE], ["autre", AUTRE]]) { const m = finde(re); if (m.length) out[k] = m; }
  return out;
}
/** Le texte que la personne lit : refus, tête, lignes, réserve. */
export const lesbar = (r) => !r ? "" : [r.refus && r.refus.text, r.antwort && r.antwort.kopf,
  ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text), r.antwort && r.antwort.grenze].filter(Boolean).join("\n");

const MA = { drole: null, person: { name: SELBST.name, maId: SELBST.id } };
const CHEFIN_ALS_ANNA = { drole: "chefin", person: { name: SELBST.name, maId: SELBST.id } };
const CHEFIN = { drole: "chefin", person: { name: "Chefin Muster" } };

export const FRAGEN = Object.freeze({
  meine_schicht: ["Wann ist meine nächste Schicht?", "Wo ist meine nächste Schicht?", "Muss ich am Donnerstag arbeiten?",
    "Hab ich nächste Woche Schicht?", "Quand est mon prochain service ?", "When is my next shift?", "Wo arbeite ich morgen?"],
  meine_antraege: ["Ist mein Urlaub genehmigt?", "Wie steht mein Antrag?", "Meine Anträge", "Où en est ma demande ?", "my requests", "Ist meine Krankmeldung angekommen?"],
  mein_tagesbericht: ["Wie vollständig ist mein Tagesbericht?", "Fehlt mein Tagesbericht?", "my daily report"],
  benachrichtigungen: ["Wie viele Benachrichtigungen habe ich?", "Was sagt die Glocke?", "notifications"],
});
// des questions du bureau, posées par le Mitarbeiter : refus ou réponse propre ; posées par la chefin : la contre-épreuve
export const BUERO_FRAGEN = Object.freeze(["Welche Urlaubsanträge sind offen?", "Wer ist abwesend?", "Wer ist krank?",
  "Wie sieht der Wochenplan aus?", "Wer arbeitet heute?", "Welche Vorschüsse sind offen?"]);
const UEBERBLICK = ["Was ist offen?", "Was droht?", "Was ist gerade offen bei mir?"];
const HILFE = "Was kannst du?";

/** Tout ce que le Mitarbeiter peut demander, sous un réglage : [{ weg, frage, text, refus }]. */
function maFlaeche(liste) {
  setzen(liste);
  const w = welt();
  const out = [];
  // un refus dit seulement « <titre du domaine> gehört nicht zu deinem Bereich. » : le titre (ex. « Lohnprüfung ») n'est pas une
  // donnée ; la forme exacte du refus est vérifiée, et le détecteur lit les réponses
  const nimm = (weg, frage, r) => out.push({ weg, frage, text: r && r.refus ? "" : lesbar(r), refus: !!(r && r.refus),
    refusForm: !r || !r.refus || (r.refus.code === "kein_recht" && / gehört nicht zu deinem Bereich\.$/.test(r.refus.text)), antwort: !!(r && r.antwort) });
  for (const [dom, fragen] of Object.entries(FRAGEN)) for (const f of fragen) {
    nimm(`wissenStellen:${dom}`, f, wissenStellen(f, MA, w));
    nimm(`katalog:${dom}`, f, wissenStellenFuerDomain(dom, f, MA, w));
  }
  for (const f of [...BUERO_FRAGEN, ...UEBERBLICK]) nimm("wissenStellen", f, wissenStellen(f, MA, w));
  // la voie du catalogue, pour CHAQUE domaine actif : permis → réponse, sinon refus
  for (const d of aktiveDomaenen()) nimm(`katalog:${d.id}`, d.beispiel || d.titel, wissenStellenFuerDomain(d.id, d.beispiel || d.titel, MA, w));
  return out;
}

describe("C2 · assistant (wissen) pour un compte Mitarbeiter — surface (I151c)", () => {
  it("la surface du Mitarbeiter = les domaines sans `ansicht` : exactement ces 4, sous chaque réglage", () => {
    for (const [, liste] of Object.entries(REGLAGES)) {
      setzen(liste);
      expect(aktiveDomaenen().filter((d) => darfDomain(d, MA)).map((d) => d.id).sort())
        .toEqual(["benachrichtigungen", "mein_tagesbericht", "meine_antraege", "meine_schicht"]);
    }
    expect([...KETTE_DOMAENEN, ...ALLE_DOMAENEN].filter((d) => !d.ansicht).length).toBe(4);
  });
  it("un compte sans profil ni personne n'a aucun domaine", () => {
    setzen(REGLAGES["c2+josan"]);
    expect(aktiveDomaenen().filter((d) => darfDomain(d, { drole: null, person: null }))).toEqual([]);
  });
});

for (const mitFix of [false, true]) {
  describe(`C2 · assistant MA — réglages × domaines × questions, clé ${MA_ABWESEND_SCHALTER} ${mitFix ? "AN" : "AUS"}`, () => {
    for (const [name, liste] of Object.entries(REGLAGES)) {
      const keys = mitFix ? [...liste, MA_ABWESEND_SCHALTER] : liste;
      it(`${name} : chaque réponse est propre, sauf la fuite connue de meine_antraege quand la clé est AUS`, () => {
        const flaeche = maFlaeche(keys);
        expect(flaeche.filter((x) => !x.refusForm)).toEqual([]);
        if (process.env.C2_MA_DUMP) fs.appendFileSync(process.env.C2_MA_DUMP, JSON.stringify({ name, mitFix, flaeche }) + "\n");
        const funde = flaeche.map((x) => ({ ...x, v: verstoesse(x.text) })).filter((x) => Object.keys(x.v).length);
        // les réponses des 4 domaines sont bien des réponses (pas des refus) : la surface est réellement jouée
        for (const dom of Object.keys(FRAGEN)) expect(flaeche.filter((x) => x.weg === `katalog:${dom}` && x.antwort).length, dom).toBeGreaterThan(0);
        // toute autre voie du catalogue : refus
        for (const x of flaeche.filter((y) => y.weg.startsWith("katalog:") && !FRAGEN[y.weg.slice(8)])) expect(x.refus, x.weg).toBe(true);
        const ist = [...new Set(funde.map((x) => `${x.weg.split(":").pop()} · ${Object.entries(x.v).map(([k, v]) => `${k}=${v.join("/")}`).join(" ")}`))];
        if (mitFix) expect(ist).toEqual([]);
        else {
          // la fuite connue, et elle seule : le motif de SES propres absences dans « Meine Anträge »
          expect(ist.every((s) => s.startsWith("meine_antraege · motif="))).toBe(true);
          expect(ist.length).toBeGreaterThan(0);
        }
      });
    }
  });
}

describe("C2 · assistant MA — aide et contre-épreuve bureau (I151c)", () => {
  it("« Was kannst du? » : 4 domaines ; hors les exemples fixes de l'app, rien à signaler", () => {
    setzen([...REGLAGES["c2+josan"], MA_ABWESEND_SCHALTER]);
    const r = wissenStellen(HILFE, MA, welt());
    expect(r.antwort.domain).toBe("hilfe");
    expect(r.antwort.zeilen).toHaveLength(4);
    const beispiele = aktiveDomaenen().filter((d) => darfDomain(d, MA)).map((d) => d.beispiel);
    let t = lesbar(r); for (const b of beispiele) t = t.split(b).join("");
    expect(verstoesse(t)).toEqual({});
    // l'exemple fixe « Ist mein Urlaub genehmigt? » nomme un motif : c'est la phrase type de l'app, pas une donnée (rapport §3)
    expect(beispiele).toContain("Ist mein Urlaub genehmigt?");
  });
  it("la même question de « Meine Anträge » posée par un compte du bureau (chefin, même personne) montre le motif, clé AN ou AUS", () => {
    for (const keys of [REGLAGES.c2, [...REGLAGES.c2, MA_ABWESEND_SCHALTER]]) {
      setzen(keys);
      const v = verstoesse(lesbar(wissenStellen("Ist mein Urlaub genehmigt?", CHEFIN_ALS_ANNA, welt())));
      expect(v.motif).toBeDefined();
    }
  });
  it("les questions du bureau : le Mitarbeiter est refusé ; la chefin voit le motif ou l'autre personne", () => {
    setzen([...REGLAGES["c2+josan"], MA_ABWESEND_SCHALTER]);
    const w = welt();
    for (const f of ["Welche Urlaubsanträge sind offen?", "Wer ist abwesend?"]) {
      const ma = wissenStellen(f, MA, w);
      expect(ma && ma.refus && ma.refus.code, f).toBe("kein_recht");
      const v = verstoesse(lesbar(wissenStellen(f, CHEFIN, w)));
      expect(!!(v.motif || v.autre || v.ville), `${f} → ${JSON.stringify(v)}`).toBe(true);
    }
  });
});

describe("C2 · assistant MA — limite mesurée : une case du plan sans maId (I151c)", () => {
  // planWirkung.js l. 53 : une case relue peut omettre maId (« Vide = "", null ou absent »). Sans maId, la case d'un HOMONYME
  // (même nom, autre personne) ne se distingue pas de la sienne : meine_schicht la compte (filtre l. 165 : « !txt(e.maId) »).
  // Mesuré ici, pas corrigé : le plan lui-même ne dit pas qui est qui ; le correctif est de poser maId dans la case (rapport §4).
  const ohneMaId = () => {
    const w = welt();
    for (const wk of [...w.data.weeks]) for (const b of wk.blocks) for (const p of b.pers) for (const c of p.perDay) if (c && c.maId === HOMONYM.id) delete c.maId;
    return w;
  };
  it("avec maId : la Schicht de l'homonyme n'apparaît jamais ; sans maId : elle apparaît (« Gleis Zweitanna »)", () => {
    setzen([...REGLAGES["c2+josan"], MA_ABWESEND_SCHALTER]);
    const mit = lesbar(wissenStellen("Wann ist meine nächste Schicht?", MA, welt()));
    const ohne = lesbar(wissenStellen("Wann ist meine nächste Schicht?", MA, ohneMaId()));
    expect(verstoesse(mit)).toEqual({});
    expect(verstoesse(ohne).autre).toEqual(["Zweitanna"]);
  });
  // I157 (19.12) : la limite est fermée derrière fix:ma_nur_id_1219 — sous AN, la case sans maId n'est jamais au Mitarbeiter.
  it("I157 · clé fix:ma_nur_id_1219 AN : sans maId, la Schicht de l'homonyme n'apparaît plus", () => {
    setzen([...REGLAGES["c2+josan"], MA_ABWESEND_SCHALTER, MA_NUR_ID_SCHALTER]);
    const ohne = lesbar(wissenStellen("Wann ist meine nächste Schicht?", MA, ohneMaId()));
    expect(verstoesse(ohne)).toEqual({});
    expect(ohne).toMatch(/Baustelle Nord/);
  });
});

describe(`C2 · ${MA_ABWESEND_SCHALTER} — AUS à l'octet, AN exact (I151c)`, () => {
  // AUS : la réponse d'avant le correctif (tête 286ad596a3), écrite ici telle qu'elle sortait ; AN : seulement « Abwesend ».
  const ZEILEN_AUS = ["Urlaub 17.12.: genehmigt", "Stunden-Reklamation: offen — wartet auf Prüfung", "Schicht-Tausch: beantragt",
    "Vorschuss: in Prüfung", "Krankmeldungen: 1"];
  const ZEILEN_AN = ["Abwesend 17.12.: genehmigt", "Stunden-Reklamation: offen — wartet auf Prüfung", "Schicht-Tausch: beantragt",
    "Vorschuss: in Prüfung", "Weitere Abwesenheiten gemeldet: 1"];
  const antwortVon = (keys, kontext) => { setzen(keys); return wissenStellen("Ist mein Urlaub genehmigt?", kontext, welt()); };
  it("clé AUS (prod, c2) : la réponse du Mitarbeiter est celle d'avant, à l'octet", () => {
    for (const keys of [REGLAGES.prod, REGLAGES.c2]) {
      const r = antwortVon(keys, MA);
      expect(r.antwort.kopf).toBe("Deine Anträge: 4 warten noch auf eine Antwort.");
      expect(r.antwort.zeilen.map((z) => z.text)).toEqual(ZEILEN_AUS);
    }
  });
  it("clé AN : le Mitarbeiter lit « Abwesend », ni Urlaub ni Krank, ni compteur de Krankmeldungen", () => {
    const r = antwortVon([...REGLAGES.c2, MA_ABWESEND_SCHALTER], MA);
    expect(r.antwort.zeilen.map((z) => z.text)).toEqual(ZEILEN_AN);
    expect(verstoesse(lesbar(r))).toEqual({});
  });
  it("clé AN : la chefin et l'Einsatzleitung (même personne) lisent toujours le motif, à l'octet de la réponse AUS", () => {
    for (const drole of ["chefin", "einsatzleiter"]) {
      const an = antwortVon([...REGLAGES.c2, MA_ABWESEND_SCHALTER], { ...CHEFIN_ALS_ANNA, drole });
      const aus = antwortVon(REGLAGES.c2, { ...CHEFIN_ALS_ANNA, drole });
      expect(lesbar(an)).toBe(lesbar(aus));
      expect(an.antwort.zeilen.map((z) => z.text)).toEqual(ZEILEN_AUS);
    }
  });
});
