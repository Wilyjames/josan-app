// ============================================================
//  LE BAUTAGEBUCH — la Baustellen-Chronik de l'Einsatzleitung (12.09.2026).
//  Pur : aucune I/O.
//
//  ORDRE DE PROPRIETAIRE (Wortlaut 195) : « pour l'Einsatzleitung je veux la
//  documentation de tout ce qui s'est fait au chantier avec tout ce qui a été
//  planifié ». Concept §4.1 : l'objet est la Baustelle, puis le jour ; chaque
//  Schicht se raconte sur UNE ligne, de bout en bout : Geplant · Zusage ·
//  Durchführung · Nachweis · Begleitend. Les Umplanungen du jour se lisent en
//  phrases sous la table. Décision ① : Bestätigung et Durchführung sont des
//  colonnes de cette ligne, et deux VUES dérivées (Teamleiter, Lohn) la
//  relisent. Décision ② : les chats n'entrent qu'en nombres. Décision ④ : la
//  variante « für den Auftraggeber » n'a rien d'interne. Décision ⑪ : aucun
//  euro ici.
//
//  LA RÈGLE QUI NE BOUGE PAS (n°189, reprise du 11.09) : dans l'Abteilung
//  Einsatzleitung seul compte le Mitarbeiter en « Abgerechnet als » ; les noms
//  qui, sur la période, ne sont que « gemeldet » n'entrent nulle part — ni
//  dans les tables (la ligne ne porte pas `gm`), ni dans les phrases (masque),
//  ni dans l'annexe (buch.js masque le protocole). Ce qui est écarté est
//  compté, jamais nommé.
//
//  RIEN NE SE RECALCULE : la Schicht vient de `lib/woche.js#weekEinsaetze`, le
//  constat de `durchfuehrung/logic.js` (clé `dsKey`), la Zusage de `state:conf2`
//  (clé `sKey`), les heures Ist de `state:ist`, le LN de `state:ln`, le motif
//  d'Ausfall de `AUSFALL_GRUENDE`, le statut du plan de `lib/lohn.js#statusWirkung`.
// ============================================================
import { wochenEintrag } from "../../../lib/wochenEintrag.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { namensSchluessel, isX, anzahlText } from "../../../lib/format.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { grundLabel, dsKey } from "../../durchfuehrung/logic.js";
import { schichtKonvId } from "../../chat/logic.js";
import { einsatzZeilen } from "../logic.js";
import {
  neuesBuch, objekt, tabelle, absatz, untertitel, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, zeitVon, fokusPasst, tagVon, tagLabel, imZeitraum, fmtH, clean, namenMaskieren,
  korrekturenAus, anlage, anlagenSammeln, monatLabelDe, tagMitWochentag, nachMonat, istDetail,
  vonN, jaNein, schwelle, dez,
} from "./_gemeinsam.js"; import { verlaufWertText } from "./feldWorte.js";
import { fuerAuftraggeber, wetterText, behinderungLabel } from "../../bautagebuch/logic.js";   // T48 : le Bautagebuch du chantier (derrière read_from doku:bautagebuch — sans entrées, rien ne change)

/** Les domaines du journal que cette Abteilung écrit (repository.js#ABTEILUNGEN). */
export const EL_DOMAENEN = ["plan", "planung", "einsatzsteuerung", "bestaetigung", "durchfuehrung"];

/** Le mot d'une Zusage (state:conf2 : bestaetigt · abgelehnt · offen). */
function zusageText(z) {
  if (!z || !z.st || z.st === "offen") return "offen";
  const wie = z.quelle && z.quelle !== "app" ? ` (${z.quelle})` : "";
  const durch = z.durch ? ` durch ${z.durch}` : "";
  const wann = z.ts ? ` am ${tagLabel(tagVon(z.ts))} ${zeitVon(z.ts)}` : "";
  const grund = z.grund ? ` — ${z.grund}` : "";
  return `${z.st === "bestaetigt" ? "bestätigt" : z.st === "abgelehnt" ? "abgelehnt" : z.st}${wie}${durch}${wann}${grund}`;
}

/** Le mot d'une Durchführung (state:durchfuehrung). */
function durchText(d, { kunde = false } = {}) {
  if (!d || !d.st || d.st === "offen") return kunde ? "offen" : "noch nicht bestätigt";
  if (d.st === "durchgefuehrt") return kunde ? "durchgeführt" : `durchgeführt${d.akteur ? " (erfasst von " + d.akteur + ")" : ""}`;
  const grund = grundLabel(d.grundId) || (d.grundId ? String(d.grundId) : "");   // FAUTE-DOKU-01 : jamais pour l'Auftraggeber (motif de santé ou de conduite d'une personne nommée)
  return `nicht durchgeführt${grund && !kunde ? ": " + grund : ""}${!kunde && d.notiz ? " — " + d.notiz : ""}${!kunde && d.akteur ? " (erfasst von " + d.akteur + ")" : ""}`;
}

/** Les heures Ist (state:ist, clé = id de l'Einsatz). « nicht erfasst » se dit. */
function istText(rec, netPlan) {
  if (!rec || !(rec.von && rec.bis)) return "nicht erfasst";
  const n = Number(rec.net);
  const dauer = Number.isFinite(n) && n > 0 ? fmtH(n) : "";
  const abw = Number.isFinite(n) && Number.isFinite(netPlan) && n !== netPlan ? ` (Plan ${fmtH(netPlan)})` : "";
  return `${rec.von}–${rec.bis}${dauer ? " · " + dauer : ""}${abw}${rec.st && rec.st !== "ok" ? " · " + rec.st : ""}`;
}

/** Le mot du LN (le X du plan, ou le magasin `state:ln`). */
function lnText(e, stichtag) {
  if (e.storniert) return "entfällt (storniert)";
  if (e.lnVorhanden) return `vorhanden${e.lnRec && e.lnRec.st ? " (" + e.lnRec.st + ")" : ""}`;
  // A6 23.12 : la ligne suit la règle du compte (`vergangen`, S110-6) — « fehlt » sur trois lignes au-dessus de « Leistungsnachweise fehlen 0 »,
  // jusque dans la pièce de l'Auftraggeber, pour une Schicht du jour.
  return e.datum < stichtag ? "fehlt" : "noch nicht fällig";
}

/** Le statut du plan en mots (Storniert, Ausfall bezahlt…), ou « geplant ». */
const planText = (e) => statusWirkung(e.status).label || (e.kritisch ? "geplant · kritisch" : "geplant");

// ------------------------------------------------------------
//  LES SCHICHTEN DE LA PÉRIODE, DE BOUT EN BOUT.
// ------------------------------------------------------------
/**
 *  Toutes les Schichten des semaines lues, bornées à la période, avec leurs
 *  cinq faces. `welt` = { weeks, conf2, durch, ist, lnState, chats }.
 */
export function schichtenDerPeriode(welt, spanne) {
  const out = [];
  const conf2 = welt.conf2 || {};
  const durch = welt.durch || {};
  const ist = welt.ist || {};
  const lnState = welt.lnState || {};
  const chats = welt.chats || {};
  for (const week of welt.weeks || []) {
    if (!week) continue;
    let einsaetze;
    try { einsaetze = weekEinsaetze(week); } catch { continue; }
    for (const e of einsaetze) {
      const d = dayDate(week.monday, e.tag);
      const datum = d ? isoDay(d) : "";
      if (!imZeitraum(datum, spanne)) continue;
      const sk = dsKey(e);
      const wk = `${week.tag}_${namensSchluessel(e.name)}`;
      const cw = wochenEintrag(conf2, week.tag, e.name, e.maId);   // HF 19.11 (homonym-lesen) : la clé A22 par maId ; AUS : conf2[wk]
      const z = (cw && cw.schichten && cw.schichten[sk]) || null;
      const du = (durch[wk] && durch[wk].schichten && durch[wk].schichten[sk]) || null;
      const lnRec = lnState[`${week.tag}|${e.block}|${e.tag}`] || null;
      const storniert = /storniert/i.test(clean(e.status));
      const konv = chats[schichtKonvId(week.tag, e.block, e.tag)] || null;
      out.push({
        ...e, weekTag: week.tag, datum, schichtKey: sk,
        zusage: z, durch: du, istRec: ist[e.id] || null, lnRec, storniert,
        lnVorhanden: !!(isX(e.ln) || (lnRec && (lnRec.st === "geprueft" || lnRec.st === "akzeptiert"))),
        reVorhanden: !!isX(e.re),
        chat: konv ? { anzahl: Number(konv.anzahl) || 0, angepinnt: Number(konv.angepinnt) || 0 } : null,
      });
    }
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum) || String(a.baustelle).localeCompare(String(b.baustelle))
    || String(a.von || "").localeCompare(String(b.von || "")) || String(a.name).localeCompare(String(b.name)));
}

// ------------------------------------------------------------
//  LES UMPLANUNGEN DU JOUR — la seule lecture du journal qui entre dans le
//  corps, et elle est narrative (concept §4.1).
// ------------------------------------------------------------
/** 16.10.2026 · BUGS-947 S111-1 et S111-2 — LA CLEF D'UNE UMPLANUNG.
 *  Elle ne portait QUE la semaine et le jour : une phrase se retrouvait donc
 *  imprimee et COMPTEE sous chaque Baustelle ayant une Schicht ce jour-la.
 *  Le nom de la Baustelle, quand l'entree du Verlauf le porte, entre dans la
 *  clef. Une entree qui ne nomme AUCUNE Baustelle garde la clef vide : elle
 *  reste montree partout, parce qu'on ne sait pas a qui l'attribuer — la taire
 *  serait perdre une trace, et l'attribuer au hasard serait mentir. */
const bsSchluessel = (x) => clean(x).toLowerCase();

function umplanungen(verlauf, spanne, aktionName) {
  const je = new Map();  // `${weekTag}|${tag}|${baustelle}` → [phrases] ; tag vide = semaine entière
  // 24.12.2026 : les noms de champs du code devenaient du texte imprimé
  // (« weekTag: 21.12-27.12.26 ») ; le mot de chaque champ vit dans feldWorte.js.
  const flach = (v) => verlaufWertText(v);
  for (const e of verlauf || []) {
    if (!e || !["plan", "planung", "einsatzsteuerung"].includes(e.domaene)) continue;
    if (!imZeitraum(e.ts, spanne)) continue;
    const ref = e.ref && typeof e.ref === "object" ? e.ref : {};
    const details = e.details && typeof e.details === "object" ? e.details : {};
    const weekTag = clean(ref.weekTag || ref.tag || (typeof e.ref === "string" ? e.ref : "") || details.weekTag);
    const tag = [details.tag, details.d, ref.d, ref.tagIndex].find((x) => Number.isInteger(x));
    // S111-1/S111-2 : la Baustelle, telle que l'entree la nomme. Quarante et
    // un emetteurs du domaine `plan` ecrivent `details.baustelle` (p. ex.
    // `lib/assistent/planTuer.js`, `verlauf/baustellenName.js`) ; les autres
    // ne nomment rien, et leur clef reste vide.
    const bs = bsSchluessel(details.baustelle || details.titel || ref.baustelle);
    const key = `${weekTag}|${Number.isInteger(tag) ? tag : ""}|${bs}`;
    const satz = `${zeitVon(e.ts)}, ${clean(e.akteur) || "—"}${e.rolle ? " (" + e.rolle + ")" : ""}: ${clean(aktionName(e.aktion)) || clean(e.aktion)}`
      + (e.vorher != null || e.nachher != null ? ` — ${flach(e.vorher) || "—"} → ${flach(e.nachher) || "—"}` : "")
      + (e.grund ? ` (Grund: ${flach(e.grund)})` : "");
    if (!je.has(key)) je.set(key, []);
    je.get(key).push({ ts: e.ts, satz, datum: tagVon(e.ts) });
  }
  return je;
}

// ------------------------------------------------------------
//  LE LIVRE.
// ------------------------------------------------------------
/**
 *  @param welt      { weeks, conf2, durch, ist, lnState, fotos, stellungnahmen, tausch,
 *                     materialStore, fuelreq, fahrten, chats, verlauf }
 *  @param optionen  { spanne, schwellen, fokus, sicht, jetzt, aktionName }
 *                   sicht ∈ einsatzleitung · bestaetigung · durchfuehrung · kunde
 */
export function bautagebuch(welt, { spanne, schwellen = {}, fokus = "", sicht = "einsatzleitung", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const kunde = sicht === "kunde";
  // « Mein Buch » (décision ⑬) : la vue d'un homme sur ses propres Schichten —
  // sans les faits du chantier qui nomment d'autres hommes.
  const eigen = sicht === "mitarbeiter";
  const strengAbgerechnet = sicht === "einsatzleitung" || kunde;   // n°189 : seule l'Abteilung Einsatzleitung (et sa variante client)
  const buch = neuesBuch({ abteilungId: sicht === "bestaetigung" ? "bestaetigung" : sicht === "durchfuehrung" || eigen ? "durchfuehrung" : "einsatzleitung", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const detail = istDetail(spanne);
  const lnTage = schwelle(schwellen.lnTage, 7);

  let alle = schichtenDerPeriode(welt, spanne);
  let maskieren = [];
  let ohneAbrechnung = 0;
  let abweichend = 0;
  if (strengAbgerechnet) {
    const r = einsatzZeilen(alle);
    alle = r.zeilen;
    maskieren = r.nurGemeldet;
    ohneAbrechnung = r.ohneAbrechnung;
    abweichend = r.abweichend;
  }
  const m = (t) => (maskieren.length ? namenMaskieren(t, maskieren) : t);
  const gefiltert = alle.filter((e) => fokusPasst(fokus, e.baustelle, e.name, e.kunde, e.anr));
  buch.maskieren = maskieren;

  // Les faits qui accompagnent le chantier (Begleitend), lus par chantier et par jour.
  const mat = (welt.materialStore && welt.materialStore.bewegungen) || [];
  const fuel = (welt.fuelreq && welt.fuelreq.anfragen) || [];
  const fahrten = welt.fahrten || [];
  const fotosJeKasten = welt.fotos || {};
  const stellungnahmen = welt.stellungnahmen || [];
  const tausch = welt.tausch || [];
  const umpl = umplanungen(welt.verlauf || [], spanne, aktionName);
  const gleich = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();

  // ---- par Baustelle ----
  const jeBaustelle = new Map();
  for (const e of gefiltert) {
    const k = clean(e.baustelle) || "—";
    if (!jeBaustelle.has(k)) jeBaustelle.set(k, { titel: k, kunde: e.kunde, anr: e.anr, schichten: [], tage: new Set(), weekTags: new Set(), blocks: new Set() });
    const b = jeBaustelle.get(k);
    b.schichten.push(e);
    b.tage.add(e.datum);
    b.weekTags.add(e.weekTag);
    b.blocks.add(`${e.weekTag}|${e.block}`);
  }

  // Les chantiers que les FAITS nomment, en plus de ceux que le plan nomme.
  const ausFakten = new Set();
  for (const x of mat) if (imZeitraum(x && x.ts, spanne) && clean(x.baustelle)) ausFakten.add(clean(x.baustelle));
  for (const a of fuel) if (imZeitraum(a && (a.ts || a.createdAt), spanne) && a.schichtInfo && clean(a.schichtInfo.baustelle)) ausFakten.add(clean(a.schichtInfo.baustelle));
  for (const f of fahrten) if (imZeitraum(f && f.datum, spanne) && clean(f.baustelle)) ausFakten.add(clean(f.baustelle));
  for (const st of stellungnahmen) if (imZeitraum(st && (st.erstellt || st.ts || st.datum), spanne) && clean(st.baustelle)) ausFakten.add(clean(st.baustelle));
  for (const name of ausFakten) {
    if (!name || [...jeBaustelle.keys()].some((k) => gleich(k, name))) continue;   // mod-dokumentation 3 (11.11.2026) : sans casse, comme `matB`/`fahrtenB` rattachent — sinon une seconde page « ohne Plan »
    if (!fokusPasst(fokus, name)) continue;
    // Un chantier sans Schicht : il n'a ni jour ni bloc, mais ses faits sont là.
    jeBaustelle.set(name, { titel: name, kunde: "", anr: "", schichten: [], tage: new Set(), weekTags: new Set(), blocks: new Set(), ohnePlan: true });
  }

  const zaehler = { geplant: 0, storniert: 0, durchgefuehrt: 0, nichtDurch: 0, offen: 0, stdSoll: 0, stdIst: 0, istErfasst: 0, istFaellig: 0,
    lnFehlt: 0, zusageOffen: 0, zusageAbgelehnt: 0, mitarbeiter: new Set(), gruende: new Map() };
  const auff = [];
  const offen = [];
  const anlagen = [];
  const btFotos = [];   // T48 : les photos du Bautagebuch LIBÉRÉES pour l'Auftraggeber (variante kunde seulement)

  const beurteileSchicht = (e, bTitel) => {
    zaehler.mitarbeiter.add(namensSchluessel(e.name));
    // Une Schicht storniert reste LISIBLE (sa ligne dit « Storniert ») mais ne
    // compte ni comme planifiée, ni en heures, ni en Nachweis attendu.
    if (e.storniert) { zaehler.storniert += 1; return; }
    zaehler.geplant += 1;
    zaehler.stdSoll += Number(e.net) || 0;
    const objektText = `${bTitel} · ${tagLabel(e.datum)} · ${e.name}`;
    // 16.10.2026 · BUGS-947 S110-6 — AUJOURD'HUI COMPTAIT POUR DU PASSE.
    // `e.datum <= stichtag` : une Schicht de CE SOIR dont la Zusage est encore
    // ouverte devenait une Auffaelligkeit « Schicht ohne Zusage », et la meme
    // Schicht recevait « LN fehlt » et « Durchfuehrung nicht bestaetigt » —
    // trois reproches pour un travail qui n'a pas encore eu lieu. C'est la
    // regle que `stichtagVon` ecrit elle-meme : « une Schicht future n'est
    // jamais en retard ». Un jour n'est en retard qu'une fois passe.
    const vergangen = e.datum < stichtag;
    const dst = (e.durch && e.durch.st) || "offen";
    if (dst === "durchgefuehrt") zaehler.durchgefuehrt += 1;
    else if (dst === "nicht_durchgefuehrt") {
      zaehler.nichtDurch += 1;
      const g = grundLabel(e.durch.grundId) || "ohne Grund";
      zaehler.gruende.set(g, (zaehler.gruende.get(g) || 0) + 1);
      if (!e.durch.grundId) auff.push(auffaelligkeit({ regel: "Ausfall ohne Grund", objekt: objektText, tag: e.datum, seit: e.datum, text: "Nicht durchgeführt, aber kein Ausfallgrund erfasst." }));
      if (e.kritisch) auff.push(auffaelligkeit({ regel: "Kritische Baustelle mit Ausfall", objekt: objektText, tag: e.datum, seit: e.datum, text: `Ausfall auf kritischer Baustelle: ${g}.` }));
    } else if (vergangen && !e.storniert) {
      zaehler.offen += 1;
      offen.push({ was: "Durchführung nicht bestätigt", objekt: objektText, seit: e.datum, wer: "Einsatzleitung" });
    }
    if (dst === "durchgefuehrt") {
      zaehler.istFaellig += 1;
      if (e.istRec && e.istRec.von && e.istRec.bis) { zaehler.istErfasst += 1; zaehler.stdIst += Number(e.istRec.net) || 0; }
    }
    const zst = (e.zusage && e.zusage.st) || "offen";
    if (zst === "abgelehnt") zaehler.zusageAbgelehnt += 1;
    if (zst === "offen" && e.zusagePflicht && !e.storniert) {
      zaehler.zusageOffen += 1;
      if (vergangen) auff.push(auffaelligkeit({ regel: "Schicht ohne Zusage", objekt: objektText, tag: e.datum, seit: e.datum, text: "Der Mitarbeiter hat die Schicht nicht bestätigt." }));
      else offen.push({ was: "Zusage offen", objekt: objektText, seit: e.datum, wer: e.name });
    }
    if (!e.lnVorhanden && !e.storniert && vergangen) {
      zaehler.lnFehlt += 1;
      const tage = tageZwischen(e.datum, stichtag);
      if (tage != null && tage > lnTage)
        auff.push(auffaelligkeit({ regel: "Leistungsnachweis fehlt", objekt: objektText, tag: e.datum, seit: e.datum, text: `Kein Leistungsnachweis, ${anzahlText(tage, "Tag", "Tage")} nach dem Einsatz (Schwelle ${lnTage}).` }));
      offen.push({ was: "Leistungsnachweis fehlt", objekt: objektText, seit: e.datum, wer: "LN-Management" });
    }
    if (e.lnRec && e.lnRec.fileId)
      anlagen.push(anlage({ name: e.lnRec.fname || `LN ${bTitel} ${tagLabel(e.datum)}`, art: "Leistungsnachweis", datum: e.datum, wer: e.lnRec.wer || e.lnRec.quelle || "", dateiId: e.lnRec.fileId, objekt: bTitel }));
  };

  const spaltenTag = kunde
    ? [["Uhrzeit", "uhrzeit"], ["Funktion", "funktion"], ["Mitarbeiter", "name"], ["Durchführung", "_durch"], ["Leistungsnachweis", "_ln"]]
    : sicht === "bestaetigung"
      ? [["Uhrzeit", "uhrzeit"], ["Funktion", "funktion"], ["Mitarbeiter", "name"], ["Plan", "_plan"], ["Zusage", "_zusage"], ["Durchführung", "_durch"], ["LN", "_ln"]]
      : sicht === "durchfuehrung"
        ? [["Uhrzeit", "uhrzeit"], ["Funktion", "funktion"], ["Mitarbeiter", "name"], ["Plan", "_plan"], ["Zusage", "_zusage"], ["Durchführung", "_durch"], ["Ausfallgrund", "_grund"], ["Erfasst von", "_erfasst"], ["Ist-Zeit", "_ist"], ["LN", "_ln"]]
        : [["Uhrzeit", "uhrzeit"], ["Funktion", "funktion"], ["Mitarbeiter", "name"], ["Fahrzeug", "_auto"], ["Plan", "_plan"], ["Zusage", "_zusage"],
          ["Durchführung", "_durch"], ["Ist-Zeit", "_ist"], ["LN", "_ln"], ["RE", "_re"], ["Begleitend", "_begleit"]];

  const objekte = [];
  for (const b of [...jeBaustelle.values()].sort((x, y) => x.titel.localeCompare(y.titel))) {
    const tage = [...b.tage].sort();
    const bloecke = [];
    const matB = mat.filter((x) => gleich(x.baustelle, b.titel) && imZeitraum(x.ts, spanne));
    const fuelB = fuel.filter((a) => a && (String(a.schichtId || "").split("_").length >= 2
      && [...b.blocks].some((k) => String(a.schichtId || "").startsWith(k.replace("|", "_") + "_"))
      || gleich(a.schichtInfo && a.schichtInfo.baustelle, b.titel)) && imZeitraum(a.ts || a.createdAt, spanne));
    const fahrtenB = fahrten.filter((f) => f && gleich(f.baustelle, b.titel) && imZeitraum(f.datum, spanne));
    const fotosB = [...b.blocks].flatMap((k) => (fotosJeKasten[k] || []).filter((f) => f && imZeitraum(f.ts, spanne)));
    const stellB = stellungnahmen.filter((s) => s && (gleich(s.baustelle, b.titel) || b.schichten.some((e) => gleich(e.name, s.name || s.mitarbeiterName)))
      && imZeitraum(s.erstellt || s.ts || s.datum, spanne));
    const tauschB = tausch.filter((t) => t && t.typ === "tausch" && imZeitraum(t.ts || t.createdAt, spanne)
      && b.schichten.some((e) => gleich(e.name, t.name) || (t.schichtRef && String(t.schichtRef).includes(e.weekTag))));
    const zaehlerB = { geplant: 0, durch: 0, nicht: 0, offen: 0, soll: 0, ist: 0, istN: 0, lnFehlt: 0, umpl: 0 };
    // S111-1/S111-2 : la clef de CETTE Baustelle dans l'index des Umplanungen.
    const bsKey = bsSchluessel(b.titel);
    if (b.ohnePlan)
      bloecke.push(absatz("Für diese Baustelle ist im Zeitraum keine Schicht geplant; die folgenden Vorgänge sind trotzdem auf sie gebucht."));

    const tagZeile = (e) => {
      const chat = e.chat ? `Chat ${e.chat.anzahl} Nachrichten${e.chat.angepinnt ? " (" + e.chat.angepinnt + " angepinnt)" : ""}` : "";
      const begleit = [];
      const matT = matB.filter((x) => tagVon(x.ts) === e.datum);
      // 16.10.2026 · BUGS-947 S110-7 et S111-3 — CHAQUE LIGNE DE SCHICHT
      // COMPTAIT TOUT LE CARBURANT DU JOUR. Le test etait un OU : la
      // correspondance par `schichtId`, SINON le meme jour. Un Vorgang qui
      // nomme SA Schicht passait donc aussi par la seconde branche et
      // s'affichait sur les trois lignes du jour — « Kraftstoff 3 » en face de
      // chacune, pour un seul plein. Quand un Vorgang NOMME sa Schicht, lui
      // seul decide ; le repli par le jour ne sert qu'a ceux qui n'en nomment
      // aucune.
      const fuelT = fuelB.filter((a) => (a.schichtId
        ? a.schichtId === e.id
        : tagVon(a.ts || a.createdAt) === e.datum));
      const fahrtT = fahrtenB.filter((f) => tagVon(f.datum) === e.datum);
      if (matT.length) begleit.push(`Material ${matT.length}`);
      if (fuelT.length) begleit.push(`Kraftstoff ${fuelT.length}`);
      if (fahrtT.length) begleit.push(`Fahrten ${fahrtT.length}`);
      if (chat) begleit.push(chat);
      return {
        uhrzeit: e.uhrzeit || (e.von && e.bis ? `${e.von}-${e.bis}` : ""), funktion: e.funktion || "", name: e.name,
        _auto: jaNein(e.auto), _plan: planText(e), _zusage: m(zusageText(e.zusage)), _durch: m(durchText(e.durch, { kunde })),
        _grund: e.durch && e.durch.st === "nicht_durchgefuehrt" ? (grundLabel(e.durch.grundId) || e.durch.grundId || "ohne Grund") : "",
        _erfasst: e.durch && e.durch.akteur ? `${e.durch.akteur}${e.durch.ts ? " am " + tagLabel(tagVon(e.durch.ts)) : ""}` : "",
        _ist: istText(e.istRec, e.net), _ln: lnText(e, stichtag), _re: e.storniert ? "entfällt" : (e.reVorhanden ? "ja" : "nein"),
        _begleit: begleit.join(" · ") || "—",
      };
    };

    for (const t of tage) {
      const desTages = b.schichten.filter((e) => e.datum === t);
      for (const e of desTages) beurteileSchicht(e, b.titel);
      const aktiv = desTages.filter((e) => !e.storniert);
      const soll = aktiv.reduce((s, e) => s + (Number(e.net) || 0), 0);
      const durchN = desTages.filter((e) => e.durch && e.durch.st === "durchgefuehrt").length;
      const nichtN = desTages.filter((e) => e.durch && e.durch.st === "nicht_durchgefuehrt").length;
      // S110-6 : meme regle que `beurteileSchicht` — aujourd'hui n'est pas
      // encore du retard. Sans cela, la colonne du jour et le resume (qui
      // compte, lui, par `beurteileSchicht`) se contredisaient.
      const offenN = desTages.filter((e) => !(e.durch && e.durch.st && e.durch.st !== "offen") && t < stichtag && !e.storniert).length;
      // 16.10.2026 · BUGS-947 S110-8 et S111-4 — UN RAPPORT QUI POUVAIT
      // DEPASSER 100 %. `istN` comptait sur TOUTES les Schichten du jour, les
      // STORNIERTES comprises, pendant que le resume divise par
      // `zaehlerB.geplant`, qui les laisse dehors. Il compte donc sur les
      // Schichten ACTIVES, comme son denominateur.
      const istN = aktiv.filter((e) => e.istRec && e.istRec.von && e.istRec.bis);
      const ist = istN.reduce((s, e) => s + (Number(e.istRec.net) || 0), 0);
      const lnFehlt = desTages.filter((e) => !e.lnVorhanden && !e.storniert && t < stichtag).length;  // S110-6
      const wt = [...b.weekTags].find((w) => desTages.some((e) => e.weekTag === w)) || "";
      const tagIdx = desTages[0] ? desTages[0].tag : "";
      // S111-1/S111-2 : on lit la clef DE CETTE BAUSTELLE, plus celle des
      // entrees qui ne nomment aucune Baustelle (clef vide) — celles-la
      // restent visibles partout, faute de pouvoir les attribuer.
      //
      // ET LE FILTRE DE DATE EST PARTI, PAS SEULEMENT SON « // true ». Le
      // rapport d'audit proposait de garder `s.datum === t` ; ce serait un
      // defaut NEUF. `tagIdx` est un INDICE DE JOUR dans la semaine (0–6, cf.
      // `lib/woche.js` l.795) et il dit le jour que l'entree CONCERNE ; la clef
      // le porte deja. `s.datum`, lui, est le jour ou l'acte a ete ECRIT
      // (`tagVon(e.ts)`). Une replanification du vendredi decidee le lundi a
      // donc `datum` lundi et `tag` vendredi : le test de date l'aurait fait
      // disparaitre du livre. C'est tres probablement pourquoi quelqu'un avait
      // ajoute « // true » — en desarmant le filtre au lieu de le retirer.
      const saetze = [
        ...(umpl.get(`${wt}|${tagIdx}|${bsKey}`) || []),
        ...(umpl.get(`${wt}|${tagIdx}|`) || []),
      ].map((s) => m(s.satz));
      zaehlerB.geplant += aktiv.length; zaehlerB.storniert = (zaehlerB.storniert || 0) + (desTages.length - aktiv.length); zaehlerB.durch += durchN; zaehlerB.nicht += nichtN; zaehlerB.offen += offenN;
      zaehlerB.soll += soll; zaehlerB.ist += ist; zaehlerB.istN += istN.length; zaehlerB.lnFehlt += lnFehlt; zaehlerB.umpl += saetze.length;
      if (detail) {
        bloecke.push(untertitel(tagMitWochentag(t), `${anzahlText(aktiv.length, "Schicht", "Schichten")}${desTages.length > aktiv.length ? " (" + (desTages.length - aktiv.length) + " storniert)" : ""} · geplant ${fmtH(soll)} h · durchgeführt ${durchN} · nicht durchgeführt ${nichtN}${offenN ? " · offen " + offenN : ""}${istN.length ? " · Ist erfasst " + vonN(istN.length, aktiv.length) : ""}`));
        bloecke.push(tabelle(buch, { titel: "", spalten: spaltenTag, objekte: desTages.map(tagZeile) }));
        if (!kunde && !eigen) {
          for (const s of saetze) bloecke.push(absatz(`Umplanung: ${s}`));
          const matT = matB.filter((x) => tagVon(x.ts) === t);
          const fuelT = fuelB.filter((a) => (a.schichtId && b.schichten.some((e) => e.id === a.schichtId) ? desTages.some((e) => a.schichtId === e.id) : tagVon(a.ts || a.createdAt) === t));   // mod-dokumentation 4 (11.11.2026) : la Schicht nommée décide du jour (S110-7, au niveau du jour)
          const fahrtT = fahrtenB.filter((f) => tagVon(f.datum) === t);
          const fotosT = fotosB.filter((f) => tagVon(f.ts) === t);
          const stellT = stellB.filter((s) => tagVon(s.erstellt || s.ts || s.datum) === t);
          const tauschT = tauschB.filter((x) => tagVon(x.ts || x.createdAt) === t);
          const teile = [];
          if (matT.length) teile.push(`Material: ${matT.map((x) => `${x.typ === "ausgabe" ? "Ausgabe" : x.typ === "rueckgabe" ? "Rückgabe" : x.typ} ${x.menge || ""} ${x.artikelName || x.artikel || ""} (${x.empfaenger || x.wer || "—"})`).join("; ")}`);
          if (fuelT.length) teile.push(`Kraftstoff: ${fuelT.length} Vorgang/Vorgänge (${fuelT.map((a) => clean(a.name || a.maName)).filter(Boolean).join(", ")})`);
          if (fahrtT.length) teile.push(`Fahrten: ${fahrtT.map((f) => `${clean(f.fahrerName) || "—"} mit ${anzahlText((f.mitfahrer || []).length, "Mitfahrer", "Mitfahrern")}`).join("; ")}`);
          if (fotosT.length) teile.push(`Fotos: ${fotosT.length}`);
          if (stellT.length) teile.push(`Stellungnahmen: ${stellT.length}`);
          if (tauschT.length) teile.push(`Tausch/Vertretung: ${tauschT.length}`);
          if (teile.length) bloecke.push(absatz(m(`Begleitend: ${teile.join(" · ")}`)));
        }
      }
    }

    // Le mois : une ligne par jour (décision « Monatsbericht ») ; l'année : une ligne par mois.
    if (!detail) {
      const jeTag = tage.map((t) => {
        const d = b.schichten.filter((e) => e.datum === t);
        const wt = d[0] ? d[0].weekTag : ""; const ti = d[0] ? d[0].tag : "";
        return { datum: t, geplant: d.filter((e) => !e.storniert).length, storniert: d.filter((e) => e.storniert).length,
          durch: d.filter((e) => e.durch && e.durch.st === "durchgefuehrt").length,
          nicht: d.filter((e) => e.durch && e.durch.st === "nicht_durchgefuehrt").length,
          offen: d.filter((e) => !(e.durch && e.durch.st && e.durch.st !== "offen") && t < stichtag && !e.storniert).length,  // S110-6
          soll: d.filter((e) => !e.storniert).reduce((s, e) => s + (Number(e.net) || 0), 0),
          // S111-4 : le detail du jour exige `von` ET `bis` (une plage sans
          // fin n'est pas une saisie) ; ce tableau-ci n'exigeait que `von`, et
          // les deux comptes du meme fait divergeaient d'un ecran a l'autre.
          // Il compte comme son voisin, et sur les Schichten actives.
          ist: d.filter((e) => !e.storniert)
            .reduce((s, e) => s + ((e.istRec && e.istRec.von && e.istRec.bis) ? Number(e.istRec.net) || 0 : 0), 0),
          istN: d.filter((e) => !e.storniert && e.istRec && e.istRec.von && e.istRec.bis).length,
          lnFehlt: d.filter((e) => !e.lnVorhanden && !e.storniert && t < stichtag).length,  // S110-6
          // S111-1/S111-2 : meme clef que le detail du jour, donc meme compte.
          umpl: ((umpl.get(`${wt}|${ti}|${bsKey}`) || []).length
            + (umpl.get(`${wt}|${ti}|`) || []).length),
          mitarbeiter: [...new Set(d.map((e) => e.name))].join(", "),
        };
      });
      const spaltenMonat = kunde
        ? [["Datum", "datum", "datum"], ["Schichten", "geplant", "zahl"], ["Durchgeführt", "durch", "zahl"], ["Nicht durchgeführt", "nicht", "zahl"], ["Mitarbeiter", "mitarbeiter"], ["Std. geplant", "_soll"], ["LN fehlt", "lnFehlt", "zahl"]]
        : [["Datum", "datum", "datum"], ["Schichten", "geplant", "zahl"], ["Durchgeführt", "durch", "zahl"], ["Nicht durchgeführt", "nicht", "zahl"], ["Offen", "offen", "zahl"],
          ["Std. geplant", "_soll"], ["Std. Ist", "_ist"], ["LN fehlt", "lnFehlt", "zahl"], ["Umplanungen", "umpl", "zahl"], ["Mitarbeiter", "mitarbeiter"]];
      const zeilen = jeTag.map((z) => ({ ...z, _soll: fmtH(z.soll), _ist: z.istN ? `${fmtH(z.ist)} (${z.istN})` : "nicht erfasst" }));
      if (spanne.art === "jahr") {
        const monate = nachMonat(jeTag, (z) => z.datum).map(([mo, l]) => ({
          monat: monatLabelDe(mo), tage: l.length, geplant: l.reduce((s, z) => s + z.geplant, 0), durch: l.reduce((s, z) => s + z.durch, 0),
          nicht: l.reduce((s, z) => s + z.nicht, 0), _soll: fmtH(l.reduce((s, z) => s + z.soll, 0)), _ist: fmtH(l.reduce((s, z) => s + z.ist, 0)),
          lnFehlt: l.reduce((s, z) => s + z.lnFehlt, 0) }));
        bloecke.push(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["Einsatztage", "tage", "zahl"], ["Schichten", "geplant", "zahl"], ["Durchgeführt", "durch", "zahl"],
          ["Nicht durchgeführt", "nicht", "zahl"], ["Std. geplant", "_soll"], ["Std. Ist", "_ist"], ["LN fehlt", "lnFehlt", "zahl"]], objekte: monate }));
      } else {
        bloecke.push(tabelle(buch, { titel: "Tag für Tag", spalten: spaltenMonat, objekte: zeilen }));
      }
    }

    // Les faits qui accompagnent le chantier, par chantier (jamais pour le client).
    if (!kunde && !eigen) {
      if (matB.length) bloecke.push(tabelle(buch, { titel: "Material auf dieser Baustelle", spalten: [["Datum", "ts", "datum"], ["Art", "typ"], ["Artikel", "artikelName"], ["Menge", "menge", "zahl"], ["An / von", "_wer"], ["Zustand", "zustand"]],
        objekte: matB.map((x) => ({ ...x, _wer: x.empfaenger || x.wer || "" })) }));
      if (fuelB.length) bloecke.push(tabelle(buch, { titel: "Kraftstoff-Vorgänge dieser Baustelle", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "_name"], ["Status", "status"]],
        objekte: fuelB.map((a) => ({ _datum: a.ts || a.createdAt, _name: a.name || a.maName || "", status: a.status })) }));
      if (fahrtenB.length) bloecke.push(tabelle(buch, { titel: "Fahrten der Fahrgemeinschaft", spalten: [["Datum", "datum", "datum"], ["Fahrer", "fahrerName"], ["Mitfahrer", "_n", "zahl"], ["Status", "status"]],
        objekte: fahrtenB.map((f) => ({ ...f, _n: (f.mitfahrer || []).length })) }));
    }
    if (!kunde && !eigen && fotosB.length) {
      bloecke.push(tabelle(buch, { titel: "Fotos der Baustelle", spalten: [["Datum", "ts", "datum"], ["Datei", "name"], ["Von", "von"], ["Bemerkung", "note"]], objekte: fotosB }));
      for (const f of fotosB) anlagen.push(anlage({ name: f.name || "Foto", art: "Baustellen-Foto", datum: f.ts, wer: f.von, dateiId: f.fileId, objekt: b.titel }));
    }
    if (!kunde && !eigen && stellB.length)
      bloecke.push(tabelle(buch, { titel: "Stellungnahmen", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "_name"], ["Text", "_text"], ["Status", "status"]],
        objekte: stellB.map((s) => ({ _datum: s.erstellt || s.ts || s.datum, _name: m(clean(s.name || s.mitarbeiterName)), _text: m(clean(s.text || s.beschreibung).slice(0, 200)), status: s.status || "" })) }));

    // T48 (12.11.2026) · LE BAUTAGEBUCH DU CHANTIER — Wetter, Leistung, Behinderungen, Mängel,
    // Fotos, Personal, écrits par le Sakra (bautagebuch_eintraege). Seuls l'Einsatzleitung et sa
    // variante client le portent ; chez l'Auftraggeber, SEULS les éléments que le bureau a
    // libérés (`fuerAuftraggeber`, décision ② du propriétaire). Sans entrée (AUS) : rien.
    const btB = (sicht === "einsatzleitung" || kunde)
      ? (welt.bautagebuchEintraege || []).filter((x) => x && gleich(x.baustelle, b.titel) && imZeitraum(x.tag, spanne))
        .map((x) => (kunde ? fuerAuftraggeber(x) : x)).filter(Boolean)
        .sort((x, y) => String(x.tag).localeCompare(String(y.tag)))
      : [];
    if (btB.length) {
      const strich = (t) => clean(t) || "—";
      bloecke.push(tabelle(buch, { titel: "Bautagebuch der Baustelle",
        spalten: [["Datum", "tag", "datum"], ["Wetter", "_wetter"], ["Leistung", "_leistung"], ["Behinderungen", "_beh"], ["Mängel", "_mg"], ["Personal", "_ps"], ["Fotos", "_fotos"]],
        objekte: btB.map((x) => ({ tag: x.tag, _wetter: strich(wetterText(x)), _leistung: strich(x.leistung),
          _beh: strich((x.behinderungen || []).map((y) => behinderungLabel(y.art) + (clean(y.text) ? ": " + clean(y.text) : "")).join("; ")),
          _mg: strich((x.maengel || []).map((y) => clean(y.text)).join("; ")),
          _ps: strich((x.personal || []).map((y) => clean(y.name) + (clean(y.funktion) ? " (" + clean(y.funktion) + ")" : "")).join(", ")),
          _fotos: (x.fotos || []).length ? (x.fotos || []).map((y) => clean(y.name) || "Foto").join(", ") : "—" })) }));
      // Les photos : à l'interne, la liste ci-dessus les nomme ; pour le client, les SEULES libérées
      // vont dans ses images (buch.bautagebuchFotos, repository.js) — jamais par buch.anlagen, que la
      // variante client reçoit aussi en images (décision ⑭).
      if (kunde) for (const x of btB) for (const f of x.fotos || [])
        btFotos.push(anlage({ name: f.name || "Foto", art: "Bautagebuch-Foto", datum: x.tag, wer: "", dateiId: f.datei, objekt: b.titel }));
    }

    // La Zusammenfassung du chantier.
    const posten = [
      ["Schichten geplant", zaehlerB.geplant], ["Storniert", zaehlerB.storniert || 0], ["Durchgeführt", zaehlerB.durch], ["Nicht durchgeführt", zaehlerB.nicht],
      ...(kunde ? [] : [["Durchführung offen", zaehlerB.offen]]),
      ["Stunden geplant", fmtH(zaehlerB.soll) + " h"],
      ...(kunde ? [] : [["Stunden Ist (erfasst)", zaehlerB.istN ? `${fmtH(zaehlerB.ist)} h (${vonN(zaehlerB.istN, zaehlerB.geplant)})` : "nicht erfasst"]]),
      ["Leistungsnachweise fehlen", zaehlerB.lnFehlt],
      ...(kunde ? [] : [["Umplanungen", zaehlerB.umpl], ["Material-Bewegungen", matB.length], ["Kraftstoff-Vorgänge", fuelB.length], ["Fahrten", fahrtenB.length], ["Fotos", fotosB.length]]),
      ["Mitarbeiter", [...new Set(b.schichten.map((e) => e.name))].length],
    ];
    bloecke.push(postenTabelle("Zusammenfassung " + b.titel, posten));

    objekte.push(objekt({ art: "baustelle", id: b.titel, titel: b.titel,
      untertitel: [b.kunde ? `Kunde ${b.kunde}` : "", b.anr ? `ANR ${b.anr}` : "", anzahlText(tage.length, "Einsatztag", "Einsatztage"), tage.length ? `${tagLabel(tage[0])} – ${tagLabel(tage[tage.length - 1])}` : ""].filter(Boolean).join(" · "),
      bloecke }));
  }

  // Les vues dérivées (décision ①) : la Bestätigung se lit aussi PAR MITARBEITER,
  // la Durchführung PAR JOUR — la même chronique, relue par sa colonne.
  if (sicht === "bestaetigung" && gefiltert.length) {
    const jeMa = new Map();
    for (const e of gefiltert) { const k = e.name; if (!jeMa.has(k)) jeMa.set(k, []); jeMa.get(k).push(e); }
    const zeilen = [...jeMa.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, l]) => {
      const best = l.filter((e) => e.zusage && e.zusage.st === "bestaetigt");
      const abg = l.filter((e) => e.zusage && e.zusage.st === "abgelehnt");
      const off = l.filter((e) => !(e.zusage && e.zusage.st && e.zusage.st !== "offen") && e.zusagePflicht && !e.storniert);
      const stunden = best.map((e) => { const t = tageZwischen(tagVon(e.zusage.ts), e.datum); return t; }).filter((t) => t != null);
      return { name, schichten: l.length, bestaetigt: best.length, abgelehnt: abg.length, offen: off.length,
        vorlauf: stunden.length ? ((v) => `${dez(v)} ${v === 1 ? "Tag" : "Tage"}`)(Math.round(stunden.reduce((s, x) => s + x, 0) / stunden.length * 10) / 10) : "—",   // rev-dokumentation 9 : « 2,5 Tage », « 1 Tag »
        gruende: abg.map((e) => e.zusage.grund).filter(Boolean).join("; ") };
    });
    objekte.unshift(objekt({ art: "sicht", id: "je-mitarbeiter", titel: "Zusagen je Mitarbeiter", untertitel: "Die Sicht des Teamleiters: wer hat wann geantwortet, wer nicht.",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Mitarbeiter", "name"], ["Schichten", "schichten", "zahl"], ["Bestätigt", "bestaetigt", "zahl"], ["Abgelehnt", "abgelehnt", "zahl"], ["Offen", "offen", "zahl"], ["Vorlauf der Zusage", "vorlauf"], ["Gründe der Absagen", "gruende"]], objekte: zeilen })] }));
  }
  if (sicht === "durchfuehrung" && gefiltert.length) {
    const jeTag = new Map();
    for (const e of gefiltert) { if (!jeTag.has(e.datum)) jeTag.set(e.datum, []); jeTag.get(e.datum).push(e); }
    const zeilen = [...jeTag.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([t, l]) => ({
      datum: t, schichten: l.length, durch: l.filter((e) => e.durch && e.durch.st === "durchgefuehrt").length,
      nicht: l.filter((e) => e.durch && e.durch.st === "nicht_durchgefuehrt").length,
      offen: l.filter((e) => !(e.durch && e.durch.st && e.durch.st !== "offen") && t < stichtag && !e.storniert).length,  // S110-6
      gruende: [...new Set(l.filter((e) => e.durch && e.durch.st === "nicht_durchgefuehrt").map((e) => grundLabel(e.durch.grundId) || "ohne Grund"))].join("; "),
      erfasser: [...new Set(l.map((e) => e.durch && e.durch.akteur).filter(Boolean))].join(", "),
    }));
    objekte.unshift(objekt({ art: "sicht", id: "je-tag", titel: "Durchführung je Tag", untertitel: "Die Sicht der Lohnbuchhaltung: die Konstate, ihre Gründe, wer sie gesetzt hat.",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "datum", "datum"], ["Schichten", "schichten", "zahl"], ["Durchgeführt", "durch", "zahl"], ["Nicht durchgeführt", "nicht", "zahl"], ["Offen", "offen", "zahl"], ["Ausfallgründe", "gruende"], ["Erfasst von", "erfasser"]], objekte: zeilen })] }));
  }

  buch.objekte = objekte;
  buch.leer = gefiltert.length === 0;

  // Auf einen Blick (décision ⑪ : pas un euro).
  buch.kennzahlen = [
    { label: "Baustellen", wert: jeBaustelle.size },
    { label: "Schichten geplant", wert: zaehler.geplant },
    ...(zaehler.storniert ? [{ label: "Storniert", wert: zaehler.storniert }] : []),
    { label: "Durchgeführt", wert: zaehler.durchgefuehrt },
    { label: "Nicht durchgeführt", wert: zaehler.nichtDurch, sub: kunde ? "" : [...zaehler.gruende.entries()].map(([g, n]) => `${g}: ${n}`).join(" · ") },   // FAUTE-DOKU-01 (12.11.2026) : pour l'Auftraggeber, aucun motif d'Ausfall (« Krank gemeldet » = donnée de santé nommée) — décision ④ « rien d'interne »
    ...(kunde ? [] : [{ label: "Durchführung offen", wert: zaehler.offen }]),
    { label: "Stunden geplant", wert: fmtH(zaehler.stdSoll) + " h" },
    ...(kunde ? [] : [{ label: "Stunden Ist (erfasst)", wert: zaehler.istFaellig ? `${fmtH(zaehler.stdIst)} h`: "—", sub: zaehler.istFaellig ? `erfasst bei ${vonN(zaehler.istErfasst, zaehler.istFaellig)} durchgeführten Schichten` : "" }]),
    { label: "Mitarbeiter", wert: zaehler.mitarbeiter.size },
    { label: "Leistungsnachweise fehlen", wert: zaehler.lnFehlt },
    ...(kunde ? [] : [{ label: "Zusagen offen", wert: zaehler.zusageOffen }]),
  ];
  // ============================================================
  //  12.09.2026, ORDRE DE PROPRIETAIRE — LA RÈGLE NE SORT PAS DANS LA PIÈCE.
  //  « Sur la documentation de l'Einsatzleitung, ça ne doit pas sortir sur le
  //  document PDF ou sur un commentaire que tu as pris le nom dans la colonne
  //  "abgerechnet als". » Le document nomme les hommes, un point ; il
  //  n'explique pas d'où vient le nom, ne cite pas la colonne, ne compte pas
  //  les remplacements. La règle reste entière dans le code et dans ce
  //  commentaire, qui ne voyage pas.
  // ============================================================
  void abweichend;
  if (!kunde && zaehler.istFaellig && zaehler.istErfasst < zaehler.istFaellig)
    offen.push({ was: "Ist-Zeit nicht erfasst", objekt: `${zaehler.istFaellig - zaehler.istErfasst} durchgeführte Schicht(en)`, seit: spanne.von, wer: "Mitarbeiter / Einsatzleitung" });

  // Eröffnung / Schluss : ce qui était déjà ouvert AVANT la période, et ce qui l'est à sa fin.
  const vorher = schichtenDerPeriode(welt, { von: "0000-01-01", bis: spanne.von < "0001" ? spanne.von : tagVon(spanne.von) })
    .filter((e) => e.datum < spanne.von && e.datum >= tagVonMinus(spanne.von, 120) && fokusPasst(fokus, e.baustelle, e.name, e.kunde, e.anr));   // mod-dokumentation 2 (11.11.2026) : le Rückstand d'ouverture porte le MÊME Fokus que le livre
  const offenVorher = (l) => ({
    durch: l.filter((e) => !(e.durch && e.durch.st && e.durch.st !== "offen") && !e.storniert).length,
    ln: l.filter((e) => !e.lnVorhanden && !e.storniert).length,
    zusage: l.filter((e) => !(e.zusage && e.zusage.st && e.zusage.st !== "offen") && e.zusagePflicht && !e.storniert).length,
  });
  // S110-6 : la cloture du retard compte elle aussi les jours PASSES.
  const a0 = offenVorher(vorher), a1 = offenVorher([...vorher, ...gefiltert.filter((e) => e.datum < stichtag)]);
  buch.eroeffnung = kunde ? [] : [
    { posten: "Durchführungen ohne Konstat (Rückstand)", anfang: a0.durch, ende: a1.durch },
    { posten: "Leistungsnachweise fehlend (Rückstand)", anfang: a0.ln, ende: a1.ln },
    { posten: "Zusagen offen (Rückstand)", anfang: a0.zusage, ende: a1.zusage },
  ];

  buch.auffaelligkeiten = kunde ? [] : auff;
  buch.offen = kunde ? [] : offen;
  buch.korrekturen = kunde ? [] : korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: EL_DOMAENEN, aktionName, maskieren });
  buch.anlagen = kunde ? [] : anlagenSammeln(anlagen);
  if (kunde && btFotos.length) buch.bautagebuchFotos = btFotos;   // T48
  return { buch, maskieren, ohneAbrechnung, schichten: gefiltert };
}

/** Un jour ISO moins n jours (pour le Rückstand d'ouverture : 120 jours). */
function tagVonMinus(iso, n) {
  const d = new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) - n);
  return isoDay(d);
}
