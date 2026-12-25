// ============================================================
//  30.10.2026 · AUDIT 15-H1 (W2-e) — DIE SAMMEL-FREIGABE DES LOHN-MONATS.
//
//  Heute : n Mitarbeiter = n Rückfragen und n Ketten von sieben Netz-Schritten
//  (`repository.js#freigeben` : monatZu → dokumentSperre → klaerungSperre →
//  freigaben → sSet → Verlauf → Glocke). Hier : EINE Prüfung, die die Liste
//  zeigt (wer geht, wer bleibt draußen und warum), EINE Rückfrage, EIN `sSet`.
//
//  DIESELBEN FÜNF SPERREN, IN DERSELBEN REIHENFOLGE, MIT DERSELBEN PHRASE wie
//  die Einzel-Freigabe (Monat zu · Dokument · Klärung · ohne Satz · bereits
//  freigegeben). Die gemeinsamen Lesungen (Monat, Freigaben, Klärung,
//  Verwaltung, Stammdaten) laufen EINMAL je Lauf, nicht je Person. Die Texte
//  und reinen Regeln kommen aus repository.js / klaerung.js / verwaltung —
//  keine zweite Regel, nur eine zweite Zusammensetzung ; die Bank
//  `__tests__/k3-lohn-sammelfreigabe-15-h1.test.js` hält beide gleich.
//
//  DIESELBEN DATEN : je Person derselbe Satz in `state:lohnfreigabe`, derselbe
//  Verlauf-Eintrag (`lohn_freigegeben`), dieselbe Glocke (deterministische id)
//  wie n Einzel-Freigaben. Das Recht ist das bestehende (`lohn`, torWache und
//  `lohnRolleFehler`) — kein neues Recht.
//
//  DIESELBE FILE : `seriellesRepository(LOHN_KONFIG_KEY, …)` — dieselbe Schlange
//  wie `lohnRepository` ; eine Kollision (CAS) spielt den ganzen Lauf neu, mit
//  frischer Lesung (storage.js#mitWiederholung). Verlauf und Glocke kommen erst
//  NACH dem geglückten `sSet`.
// ============================================================
import { sGet, sSet, sSeriell, seriellesRepository, istKollision } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import {
  LOHN_KONFIG_KEY, LOHN_FREIGABE_KEY, LOHN_FREIGABE_QK, FREIGEGEBEN,
  freigabeSchluessel, lohnDokumentSperrText, lohnKlaerungSperrText,
  lohnOhneSatzSperrText, lohnZeilenVon, gearbeiteteFunktionen, freigabeZuruecknehmenRoh,
  freigabeVeraltet, ZURUECKGENOMMEN, freigabeServerRefus,
} from "./repository.js";
import * as klaerung from "./klaerung.js";
import { lohnBlocker } from "./pruefassistent.js";
import { lohnRolleFehler } from "./rechte.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { maPlanbar, maPlanbarFuerEinsaetze, funktionenVon } from "../verwaltung/logic.js";
import { medizinVerdeckt, medizinAbwarten } from "../verwaltung/medizinUrteil.js";   // DROITS-FUITES B2
import { freigabeWartetMerken, glockenDanach } from "./freigabeWartet.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";

/** Dieselbe Frische wie der Schirm (Q_VERWALTUNG, 30 s) — nur für die Vorschau. */
const VERWALTUNG_QK = ["verwaltung", "uebersicht"];
const VERWALTUNG_FRISCH_MS = 30000;

const monatZuText = (m) =>
  `${tt("Der Monat")} ${m} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`;

/** Die Klärungs-Fälle, die DIESE Person halten. Mit 15-H2 (`offeneFaelleFuerPerson`)
 *  nur ihre eigenen und die ohne Person ; ohne 15-H2 der ganze Monat — wie die
 *  Einzel-Freigabe auf demselben Stand. */
const klaerungFuer = (liste, monat, name, maId = "") => (typeof klaerung.offeneFaelleFuerPerson === "function"
  ? klaerung.offeneFaelleFuerPerson(liste, monat, name, maId)
  : klaerung.offeneFaelleImMonat(liste, monat));

/** `repository.js#dokumentSperre`, für viele Personen über EINE Lesung. */
function dokumentGrund({ ma, name, vw, sd, lohnRes, jetzt }) {
  if (!ma || !vw) return null;
  const docs = (vw.maDokumente || []).filter((d) => d && d.mitarbeiterId === ma.id && !d.deletedAt);
  const typen = vw.dokumentTypen || [];
  const p = lohnRes
    ? maPlanbarFuerEinsaetze(docs, typen, gearbeiteteFunktionen(lohnRes, ma.id, name || ma.name), sd, jetzt, { maId: ma.id })
    : maPlanbar(docs, typen, funktionenVon(ma, vw.maFunktionen), jetzt, sd, { maId: ma.id, lohn: true });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
  if (!p || p.planbar) return null;
  return lohnDokumentSperrText(ma.name || ma.id, p.gruende);
}

/** `repository.js#ohneSatzSperre`, rein. */
function ohneSatzGrund({ lohnRes, mitarbeiterId, name }) {
  if (!lohnRes) return null;
  const zeilen = lohnZeilenVon(lohnRes, mitarbeiterId, name);
  if (!zeilen.length) return null;
  const b = lohnBlocker({ rows: zeilen });
  if (!(b.ohneSatz > 0)) return null;
  const namen = b.namen.length ? b.namen : [clean(name) || clean(mitarbeiterId)];
  return lohnOhneSatzSperrText(namen, b.ohneSatz);
}

/** Was jede Prüfung frisch liest, in EINEM Gang (Z4, 25.12.2026) : die Freigaben, der Monatsabschluss, die Klärungen, die Personalakte. Beginnt sofort ; der Monat und die Personen dürfen danach kommen.
 *  Die Freigabe-Karte ZUERST : im Geste-Lauf (unten) gehört ihre Version der ersten Lesung, also genau der Karte, die geschrieben wird. */
function lesungenVon(frisch) {
  const karte = sGet(LOHN_FREIGABE_KEY, {}), zu = abschlussRepository.geschlossenLeser();
  const stand = Promise.all([karte, klaerung.klaerungFaelleGelesen()   /* 23.12 : non lues → refus, comme à l'unité */,
    (async () => {
      try {
        const { verwaltungRepository } = await import("../verwaltung/repository.js");
        return frisch ? await verwaltungRepository.uebersicht()
          : await queryClient.fetchQuery({ queryKey: VERWALTUNG_QK,
            queryFn: () => verwaltungRepository.uebersicht(), staleTime: VERWALTUNG_FRISCH_MS });
      } catch (e) { console.warn("[lohn-sammelfreigabe] Dokumente unlesbar", e); return null; }
    })()]);
  stand.catch(() => { /* gesagt wird es dort, wo gewartet wird */ }); return { zu, stand };
}

/** DIE PRÜFUNG — eine Autorität für Vorschau und Schreiben.
 *  `kandidaten` : [{ name, mitarbeiterId, auszahlung? }].
 *  Rend { monat, monatZu, frei, draussen, schon, alle } :
 *  - frei : die freigegeben würden ; draussen : [{ …, grund }] ; schon : bereits freigegeben ;
 *  - alle : die gelesene Freigabe-Karte (für das Schreiben im selben Lauf). */
async function pruefen({ monat, kandidaten = [], stammdaten = null, lohnRes = null, frisch = false, jetzt = null, lesungen = null }) {
  const m = clean(monat);
  const leer = { monat: m, monatZu: null, frei: [], draussen: [], schon: [], alle: {} };
  if (!m) return { ...leer, monatZu: tt("Monat ist Pflicht") };
  const { zu: istGeschlossen, stand } = lesungen || lesungenVon(frisch);
  if (await istGeschlossen(m)) return { ...leer, monatZu: monatZuText(m) };
  let sd = stammdaten;
  try { if (!sd) sd = await sGet(STAMMDATEN_KEY, null); } catch { sd = null; }
  const [alleRoh, faelleRoh, vw] = await stand;
  const alle = alleRoh && typeof alleRoh === "object" && !Array.isArray(alleRoh) ? alleRoh : {};
  const faelle = klaerung.nummeriert(Array.isArray(faelleRoh) ? faelleRoh : []);
  const mitarbeiter = (sd && sd.mitarbeiter) || [];
  const t = jetzt || new Date();
  const frei = []; const draussen = []; const schon = []; const gesehen = new Set();
  // DROITS-FUITES B2 (06.11.2026) : sans les pièces médicales, la porte pose d'abord ses questions au
  // serveur (planbar_medizinisch) et attend les réponses ; une réponse qui manque ferme (« Prüfung nicht möglich »).
  if (medizinVerdeckt()) {
    for (const k of kandidaten || []) {
      const id = clean(k && k.mitarbeiterId);
      dokumentGrund({ ma: mitarbeiter.find((x) => x && (x.id === id || x.maId === id)), name: clean(k && k.name), vw, sd, lohnRes, jetzt: t });
    }
    await medizinAbwarten();
  }
  for (const k of kandidaten || []) {
    const name = clean(k && k.name);
    const id = clean(k && k.mitarbeiterId);
    const z = { name, mitarbeiterId: id, auszahlung: k && k.auszahlung != null ? k.auszahlung : null,
      ...(k && k.hinweis ? { hinweis: String(k.hinweis) } : {}) };
    if (!id) { draussen.push({ ...z, grund: tt("Mitarbeiter ist Pflicht") }); continue; }
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    const ma = mitarbeiter.find((x) => x && (x.id === id || x.maId === id));
    const ds = dokumentGrund({ ma, name, vw, sd, lohnRes, jetzt: t });
    if (ds) { draussen.push({ ...z, grund: ds }); continue; }
    const offen = klaerungFuer(faelle, m, name, id);
    if (offen.length) { draussen.push({ ...z, grund: lohnKlaerungSperrText(offen) }); continue; }
    const os = ohneSatzGrund({ lohnRes, mitarbeiterId: id, name });
    if (os) { draussen.push({ ...z, grund: os }); continue; }
    const f = alle[freigabeSchluessel(m, id)];
    // PR-gf-c-07 / L-M8 : la ligne de CET homme (identité d'abord, décision 27) ; une Freigabe
    // dont le montant a bougé depuis est périmée — elle se repropose, comme à l'unité (repository.js:602).
    const zeile = lohnZeilenVon(lohnRes, id, name)[0] || null;
    if (f && f.status === FREIGEGEBEN && !freigabeVeraltet(f, zeile)) { schon.push(z); continue; }
    if (zeile && zeile.brutto != null) z.brutto = Math.round(Number(((+zeile.brutto || 0) * 100).toPrecision(15))) / 100;
    frei.push(z);
  }
  return { monat: m, monatZu: null, frei, draussen, schon, alle };
}

const _roh = {
  /** DIE VORSCHAU — was freigegeben würde und was nicht, mit Grund. Liest nur. */
  async sammelPruefen(args = {}) {
    const plan = await pruefen({ ...args, frisch: false });
    delete plan.alle;
    return plan;
  },

  /** DIE SAMMEL-FREIGABE — `nur` : die ids, die die Rückfrage gezeigt hat. Wer
   *  inzwischen gesperrt ist, bleibt draußen und wird genannt ; wer inzwischen
   *  frei wäre, aber nicht gezeigt wurde, geht NICHT mit.
   *  `laden` (Z4, 25.12.2026) : der Monat wird WÄHREND der Prüf-Lesungen gelesen, nicht davor. Rend { monat, kandidaten, nur, stammdaten, lohnRes } oder { abbruch }.
   *  Er läuft IN der Schlange von `lohnRepository` : wer hier dessen Türen ruft, wartet auf sich selbst (lohnKetteLesen tut es nicht).
   *  Der ganze Lauf ist auch der Geste der Freigabe-Karte (storage.js, PR-dispo-c-08) : eine Lesung des Schirms dazwischen hebt ihre Version nicht an. */
  async sammelFreigeben({ laden = null, akteur, drole = null, schreibRechte = null, ...fest }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!laden && !clean(fest.monat)) throw new Error(tt("Monat ist Pflicht"));
    return sSeriell(LOHN_FREIGABE_KEY, async () => {   // 1 (unten) : eine Kollision spielt die äußere Schlange neu, wie bisher
    const lesungen = lesungenVon(true), gelesen = laden ? await laden() : fest;
    if (gelesen.abbruch) return { abbruch: gelesen.abbruch };
    const { monat, kandidaten = [], nur = null, stammdaten = null, lohnRes = null } = gelesen;
    if (!clean(monat)) throw new Error(tt("Monat ist Pflicht"));
    const plan = await pruefen({ monat, kandidaten, stammdaten, lohnRes, lesungen });
    if (plan.monatZu) throw new Error(plan.monatZu);
    const bestaetigt = Array.isArray(nur) ? new Set(nur.map(clean)) : null;
    const gehen = []; const draussen = [...plan.draussen];
    for (const z of plan.frei) {
      if (bestaetigt && !bestaetigt.has(z.mitarbeiterId)) {
        draussen.push({ ...z, grund: tt("Nicht in der bestätigten Liste — bitte neu prüfen") });
      } else gehen.push(z);
    }
    if (!gehen.length) return { freigegeben: [], draussen, schon: plan.schon };
    const von = clean(akteur) || tt("Lohnbuchhaltung");
    const ts = new Date().toISOString();
    const neu = {};
    const recs = gehen.map((z) => {
      const k = freigabeSchluessel(plan.monat, z.mitarbeiterId);
      const alt = plan.alle[k] || null;
      const rec = {
        monat: plan.monat, mitarbeiterId: z.mitarbeiterId,
        name: z.name || (alt && alt.name) || "",
        status: FREIGEGEBEN,
        freigegebenVon: von,
        freigabeTs: ts,
        ...(z.brutto != null ? { brutto: z.brutto } : {}),   // L-M8 / PR-gf-c-07 : le montant libéré, comme à l'unité
        freigabeZurueckVon: (alt && alt.freigabeZurueckVon) || null,
        freigabeZurueckTs: (alt && alt.freigabeZurueckTs) || null,
        freigabeZurueckGrund: (alt && alt.freigabeZurueckGrund) || null,
      };
      neu[k] = rec;
      return { k, rec, vorher: (alt && alt.status) || "offen" };
    });
    await sSet(LOHN_FREIGABE_KEY, { ...plan.alle, ...neu }).catch(freigabeServerRefus(monat)); const glocken = recs.map(({ k, rec, vorher }) => ({ k, ts: rec.freigabeTs, erneut: vorher === ZURUECKGENOMMEN, n: { an: "ma:" + rec.mitarbeiterId,
      typ: "lohn_freigabe", prioritaet: "wichtig", id: `lohn-freigabe:${k}`,
      titel: tt("Lohn freigegeben"), text: `${rec.monat} — ${rec.freigegebenVon}`
        + (vorher === ZURUECKGENOMMEN ? ` (${tt("erneut freigegeben nach Rücknahme")})` : ""), ziel: { tab: "stunden" } } }));
    const wartet = freigabeWartetMerken(recs.map((x) => x.k), glocken);   // 24.12 : in der Schlange ≠ freigegeben · PR-lohn-c-02 : refus de la garde serveur dit en clair
    const spur = Promise.all(recs.map(({ k, rec, vorher }) => Promise.resolve().then(() => logEreignis({ domaene: "lohn", aktion: "lohn_freigegeben",
      akteur: von, ref: k, vorher, nachher: rec.status,
      details: { monat: rec.monat, mitarbeiterId: rec.mitarbeiterId, name: rec.name || null, ...(wartet ? { wartetAufServer: true } : {}) } })).catch(() => { /* c-lohn1 11.11 : la trace ne défait pas une écriture déjà vraie (comme à l'unité) */ })));
    // 24.12 : wartet die Karte, warten die Glocken mit (freigabeWartet.js)
    // S4 (c-lohn1, 11.11.2026) : comme à l'unité (repository.js:623, 05.11.2026) — une Freigabe APRÈS une
    // reprise est un fait neuf : les deux cloches d'avant se retirent et le texte le dit.
    // In EINEM Ruf (Z4, 25.12.2026) : je Person zwei einzelne Rufe hielten die Antwort auf (5 Personen, langsames Netz : 17 s nach dem Schreiben).
    const laeuten = wartet ? null : glockenDanach(async () => {
      const alte = recs.filter((x) => x.vorher === ZURUECKGENOMMEN).flatMap(({ k }) => [`lohn-freigabe-zurueck:${k}`, `lohn-freigabe:${k}`]);
      if (alte.length) await notificationsRepository.zurueckziehenAlle(alte).catch(() => { /* retirer une cloche ne défait pas la Freigabe */ });
      await notificationsRepository.sendeAlle(glocken.map((g) => g.n));
    });
    // Verlauf und Glocken gehen zusammen hinaus, beide erst nach dem Schreiben (Z4, 25.12.2026) ; brauchen die Glocken auf langsamem Netz länger als der Verlauf, kommt die Antwort trotzdem : geschrieben ist es
    await spur; if (laeuten) await Promise.race([laeuten, new Promise((r) => setTimeout(r, 300))]);
    try { queryClient.invalidateQueries({ queryKey: LOHN_FREIGABE_QK }); } catch { /* hors React */ }
    return { freigegeben: recs.map((x) => x.rec), draussen, schon: plan.schon, ...(wartet ? { wartet: true } : {}) };
    }, 1);
  },

  /**
   * 31.10.2026 · FEHLER 70 / B-02 (Entscheid K1E-13) — DER RÜCKWEG DER
   * SAMMEL-FREIGABE. Hinter dem Schalter `read_from["lohn:sammelruecknahme"]`
   * = "an", STANDARD AUS : fehlt er oder steht etwas anderes drin, rührt die
   * Tür nichts an und der Zustand von Prod bleibt, wie er ist.
   *
   * SIE ERFINDET KEINE ZWEITE REGEL. Je Mann fährt sie DEN BESTEHENDEN
   * Einzel-Rückweg `freigabeZuruecknehmen` (`repository.js:620`) — dieselbe
   * Karte `LOHN_FREIGABE_KEY`, derselbe Schlüssel `freigabeSchluessel`,
   * derselbe Pflichtgrund, derselbe Verlauf, dieselbe Glocke. Damit steht die
   * Schwester im SELBEN Korpus wie `sammelFreigeben`, und genau das verlangt
   * `gate-sweep.mjs:2004` — eine `@rueckweg`-Marke allein hätte nicht gegriffen.
   *
   * WARUM DIE ROHE FORM (`freigabeZuruecknehmenRoh`) UND NICHT `lohnRepository` :
   * beide Repositories hängen an `seriellesRepository(LOHN_KONFIG_KEY, …)`,
   * also an DERSELBEN Schlange. Diese Methode läuft schon IN dieser Schlange ;
   * der umwickelte Aufruf würde sich auf den eigenen Abschluss einreihen und
   * stillstehen (`storage.js:1648`, `sSeriell` kettet auf `schlangen.get(key)`).
   * Das Recht ist dadurch nicht schwächer und es ist KEIN neues : die
   * `torWache("lohn")` steht an der Sammel-Tür (unten), und der Einzel-Rückweg
   * prüft `lohnRolleFehler("lohn", …)` selbst, je Mann — dasselbe Recht wie
   * `sammelFreigeben` und wie die Einzel-Freigabe.
   *
   * TEILERFOLG — JE MANN EINZELN, NIE HALB : jeder Mann ist sein eigener
   * Lese-Schreib-Schritt des bestehenden Rückwegs. Wer scheitert (nicht
   * freigegeben, schon zurückgenommen, Monat zu), wird ÜBERSPRUNGEN UND
   * GENANNT ; die anderen gehen durch. Sequentiell und NICHT `Promise.all` :
   * die Karte ist EINE, zwei gleichzeitige Lese-Schreib-Schritte würden
   * einander überschreiben.
   *
   * NICHTS ZAHLT NEU AUS, NICHTS WIRD GELÖSCHT : eine Rücknahme nimmt eine
   * Freigabe zurück, sie zahlt nicht ; die Zeile bleibt stehen, markiert
   * (`zurückgenommen`) und mit ihrem Verlauf — wie beim Einzel-Rückweg.
   * → { aus, monat, zurueckgenommen: […], uebersprungen: [{…, grund}] }
   *
   * `schalter` IST EIN BANK-PARAMETER (Auflage 1, siehe `sammelRuecknahmeAn`
   * unten) : ein Schirm lässt ihn weg, damit die Entscheidung bei `read_from`
   * bleibt. Festgenagelt in Klausel ⑩ der Bank.
   */
  async sammelZuruecknehmen({ monat, kandidaten = [], grund, akteur, drole = null,
    schreibRechte = null, schalter = null }) {
    // Der Schalter ZUERST : ist er aus, gibt es diese Tür nicht — kein Refus,
    // keine Forderung, kein Schreiben (Muster `abwesenheit:selbstrueckzug`).
    if (!(await sammelRuecknahmeAn(schalter)))
      return { aus: true, monat: null, zurueckgenommen: [], uebersprungen: [] };
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    const m = clean(monat);
    if (!m) throw new Error(tt("Monat ist Pflicht"));
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const zurueckgenommen = []; const uebersprungen = []; const gesehen = new Set();
    for (const k of kandidaten || []) {
      const name = clean(k && k.name);
      const id = clean(k && k.mitarbeiterId);
      if (!id) {
        uebersprungen.push({ monat: m, mitarbeiterId: id, name, status: null,
          grund: tt("Mitarbeiter ist Pflicht") });
        continue;
      }
      // 31.10.2026 · Auflagen-Nachzug (Kleinigkeit aus dem Urteil K4-PRÜFER-30,
      // #43 6539961510) : ein ZWEIMAL übergebener Mann wurde STILL verworfen —
      // weder zurückgenommen noch genannt. Für Geld war das harmlos und
      // idempotent, aber es verfehlte das Versprechen der Tür, « übersprungen
      // UND GENANNT ». Er wird jetzt genannt, und NUR genannt : das `continue`
      // steht weiter davor, also kein zweites Schreiben, keine zweite Spur,
      // keine zweite Glocke — die Karte ist EINE, und sie bleibt unberührt.
      if (gesehen.has(id)) {
        uebersprungen.push({ monat: m, mitarbeiterId: id, name, status: null,
          grund: tt("doppelt übergeben") });
        continue;
      }
      gesehen.add(id);
      try {
        const rec = await freigabeZuruecknehmenRoh({ monat: m, mitarbeiterId: id,
          grund, akteur, drole, schreibRechte });
        zurueckgenommen.push({ monat: m, mitarbeiterId: id, name: name || (rec && rec.name) || "",
          status: rec && rec.status });
      } catch (e) {
        // Ein gescheiterter Mann hält den Lauf nicht auf — er wird genannt.
        uebersprungen.push({ monat: m, mitarbeiterId: id, name, status: null,
          grund: (e && e.message) || String(e) });
      }
    }
    return { aus: false, monat: m, zurueckgenommen, uebersprungen };
  },
};

/** Der Schalter der Sammel-Rücknahme — STANDARD AUS. Ein Boolean vom Aufrufer
 *  (Bank) gilt vor allem ; sonst `read_from` (`backendFlag.schalterAn`), und
 *  jeder Lesefehler gilt als AUS. Dasselbe Muster wie
 *  `abwesenheit:selbstrueckzug` (K1-RUECKWEG-4, FEHLER 71). Umlegen ist ein
 *  Menschen-Geste in System-Health, kein Deploy.
 *
 *  31.10.2026 · AUFLAGE 1 (K4-PRÜFER-31 A1, #43 6540049690 ; nachgetragen auf
 *  Verlangen von K4-PRÜFER-33, #43 6540443067 §5) — DER PARAMETER `schalter`
 *  GEHÖRT DER BANK, NICHT DEM SCHIRM. Die Zeile darunter
 *  (`typeof schalter === "boolean"`) ist eine ÜBERSTIMMUNG : wer `schalter`
 *  mitgibt, LIEST den Schalter nicht mehr, er ERSETZT ihn. Gebaut ist sie für
 *  DIESE BANK, die beide Wege spielen muss (`schalter: true` für den
 *  angezündeten, `schalter: false` für den ausgeschalteten) ; ein Schirm, der
 *  sie mitgäbe, nähme die Entscheidung aus `read_from` heraus und damit aus
 *  System-Health. Ein Schirm übergibt `schalter` also NICHT — er lässt ihn
 *  weg, und `schalter = null` (`typeof null !== "boolean"`) führt auf den
 *  Lesepfad, dessen jeder Lesefehler AUS heißt. Festgenagelt ist das in
 *  Klausel ⑩ der Bank, gemessen unter `src/` : kein Aufrufer ausserhalb von
 *  `__tests__` übergibt `schalter:`.
 *  Heute hat diese Tür NULL Aufrufer — darum war es eine Auflage und kein ROT ;
 *  mit dem ersten Schirm entsteht zugleich die Foto-Pflicht (#43 6539219580).
 *  Dieselbe Überstimmung trägt die Tür aus FEHLER 71
 *  (`abwesenheit/repository.js:236` auf `fix/rueckweg-abwesenheit`, A1 selbst) —
 *  fremder Zweig, hier wird dort nichts gebaut. */
export const SAMMEL_RUECKNAHME_SCHALTER = "lohn:sammelruecknahme";
async function sammelRuecknahmeAn(schalter) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(SAMMEL_RUECKNAHME_SCHALTER) === true;
  } catch { return false; }
}

export const lohnSammelRepository = seriellesRepository(LOHN_KONFIG_KEY, _roh, {
  nurLesen: ["sammelPruefen"],
  wache: torWache("lohn"),
});

// ============================================================
//  AUDIT 15-M1 (Logik) — DIE KOLLISION BEIM FREIGEBEN. `state:lohnfreigabe` ist
//  EINE Karte für alle ; geben zwei Berechtigte kurz nacheinander frei, endet
//  der zweite nach den CAS-Wiederholungen (storage.js#mitWiederholung) mit einer
//  Kollision. Dann wird die Freigabe-Liste neu geladen, damit der Schirm den
//  Stand des anderen zeigt. Rend `true` bei Kollision : der deutsche Text dazu
//  kommt von K1 (15-M1, Text), bis dahin bleibt die Meldung der Tür.
// ============================================================
export function freigabeFehler(e) {
  if (!istKollision(e)) return false;
  try { queryClient.invalidateQueries({ queryKey: LOHN_FREIGABE_QK }); } catch { /* hors React */ }
  return true;
}
