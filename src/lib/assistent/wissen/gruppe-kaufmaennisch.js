// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — groupe « kaufmaennisch » : les domaines de l'app que Josan lit.
//  Contrat : ./vertrag.js. Chaque entrée : { id, titel, ansicht, objekte, beispiel, quelle, leser(p, welt) }.
//
//  Projekte, Nachträge, Projektierung, Anforderungen, Leistungsnachweise (fehlend, Postfach, Prüfscore),
//  Monatsabschluss, Lohn-Prüfassistent, Kennzahlen, Notation, Audit-Probe, Pflichten-Deckung, QM-Lage,
//  Verlauf, Rechnungen.
//
//  LES LECTEURS SONT PURS : ils lisent `welt.file` (le monde de la file), `welt.data` (le plan),
//  `welt.lnState` et `welt.wissen` (ce que quellen-kaufmaennisch.js a lu). Aucun réseau, aucune écriture.
//  Le calcul vient des modules (logic.js, lib/**), jamais d'une copie.
//
//  INTERDITS TENUS ICI :
//   · aucun montant : `nachtragUebersicht().text` porte des euros, il n'est JAMAIS rendu ; seuls les
//     comptes, les statuts et les durées (« seit 9 Tagen ») sortent ;
//   · Lohn : le catalogue des TYPES d'anomalie (`PRUEF_URSACHE`) et les rôles responsables, plus des
//     NOMBRES lus dans la file ; aucune donnée de paie n'est lue, aucun nom, aucune avance
//     (les types « vorschuss_* » sont retirés) ;
//   · santé : les pièces médicales d'une Pflicht ne sont pas nommées (« Nachweis »), aucune personne.
// ============================================================
import { nichtGemessen, antwort, quelleVon, ABSICHT, zahlWort } from "./vertrag.js";
import { normalisieren as _n } from "../lesehilfe.js";
import { ansichtenVon, DROLE_LABEL, personName } from "../../roles.js";
import { weekEinsaetze } from "../../woche.js";
import { istStorniert } from "../../istStorniert.js";
import { dayDate, isoDay } from "../../dates.js";
import { projektIstRand } from "../../../modules/projekte/logic.js";
import { nachtragUebersicht, NACHTRAG_STATUS_WORT } from "../../../modules/projekte/nachtrag.js";
import { mapStatus } from "../../../modules/ln/logic.js"; import { kaestenVon } from "../../../modules/ln/rechnungWochen1223.js";
import { monatLaeuftNoch, abschliessbarAb } from "../../../modules/abschluss/logic.js";
import { PRUEF_URSACHE } from "../../../modules/lohn/pruefassistent.js";
import { anforderungenAnsicht } from "../../../modules/anforderungen/dispoAnsicht.js";
import { qmLage } from "../../../modules/audit/qmLage.js";
import { radarZusammenfassung } from "../../../modules/smart/radarRepository.js";
import { bereichName, DOMAENE_LABEL } from "../../../modules/verlauf/bereiche.js";
import { aktionLabel } from "../../../modules/verlauf/aktionen.js";
import { rechnungOffenListe } from "../../../modules/todo/logic.js"; import { n3An, N3_SCHALTER } from "../../business1213.js";

// ------------------------------------------------------------
//  Petits outils communs (purs).
// ------------------------------------------------------------
const txt = (v) => String(v == null ? "" : v).trim();
const istListe = Array.isArray;
const jetztVon = (welt) => { const d = welt && welt.jetzt ? new Date(welt.jetzt) : new Date(); return Number.isNaN(d.getTime()) ? new Date() : d; };
const heuteVon = (welt) => isoDay(jetztVon(welt));
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const stunden = (min) => `${(Math.round(((+min || 0) / 60) * 10) / 10).toLocaleString("de-DE")} h`;
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const hat = (p, a) => !!(p && istListe(p.absichten) && p.absichten.includes(a));
const nurOffen = (p) => !!(p && (p.ueberblick || hat(p, ABSICHT.OFFEN) || hat(p, ABSICHT.DROHT)));

/** La première vue de `views` que le menu vivant du profil porte ; sinon la première de la liste. */
function zielIn(p, views) {
  let menu = [];
  try { menu = ansichtenVon(p && p.drole) || []; } catch { menu = []; }
  return { view: views.find((v) => menu.includes(v)) || views[0] };
}

/** `welt.file[k]` : undefined = pas lu (monde absent ou clé absente) ; null = illisible ; sinon la valeur. */
function fileVon(welt, k) {
  const f = welt && welt.file;
  if (!f || typeof f !== "object" || !(k in f)) return undefined;
  return f[k];
}
const anzahl = (v) => (istListe(v) ? v.length : Number.isFinite(+v) && v !== null && v !== "" ? +v : null);

/** Le mode aperçu : un kopf court et seulement l'ouvert. */
function ueberblickAntwort(kopf, zeilen, ziel) {
  return antwort(kopf, zeilen && zeilen.length ? zeilen : [], { ziel, max: 6 });
}

/** Les semaines du plan dans `welt.data.weeks` (undefined si le plan n'est pas là). */
const wochenVon = (welt) => (welt && welt.data && istListe(welt.data.weeks) ? welt.data.weeks : undefined);
const wocheTage = (w) => { const a = dayDate(w && w.monday, 0); const b = dayDate(w && w.monday, 6); return a && b ? [isoDay(a), isoDay(b)] : null; };
function wocheAm(weeks, iso) {
  return (weeks || []).find((w) => { const t = wocheTage(w); return t && t[0] <= iso && iso <= t[1]; }) || null;
}

// ============================================================
//  1. PROJEKTE UND AUFTRÄGE — Status, Besetzung, Fristen, LV-Alarm.
// ============================================================
function projektStatus(pr, heute) {
  const von = txt(pr && pr.zeitraum && pr.zeitraum.von).slice(0, 10);
  const bis = txt(pr && pr.zeitraum && pr.zeitraum.bis).slice(0, 10);
  if (bis && bis < heute) return { code: "beendet", wort: `beendet am ${tagDe(bis)}` };
  if (von && von > heute) return { code: "geplant", wort: `beginnt am ${tagDe(von)}` };
  return { code: "laeuft", wort: bis ? `läuft bis ${tagDe(bis)}` : "läuft (ohne Enddatum)" };
}
const projektName = (pr) => txt(pr && pr.titel) || txt(pr && pr.pnr) || "Projekt ohne Titel";

function leserProjekte(p, welt) {
  const titel = "Projekte";
  const ziel = { view: "projekte" };
  const q = quelleVon(welt, "kfProjekte");
  if (!q || !istListe(q.projekte)) return nichtGemessen(titel, ziel);
  const heute = heuteVon(welt);
  const weeks = wochenVon(welt);
  const bald = plusTage(heute, 14);
  const zeilen = q.projekte.filter(Boolean).map((pr) => {
    const st = projektStatus(pr, heute);
    const rand = weeks ? projektIstRand({ weeks, projekt: pr, heute }) : null;
    const bis = txt(pr.zeitraum && pr.zeitraum.bis).slice(0, 10);
    return { pr, st, rand, bis, frist: st.code !== "beendet" && bis && bis <= bald };
  });
  const aktiv = zeilen.filter((z) => z.st.code !== "beendet");
  const lv = fileVon(welt, "lvAlarm");
  const lvListe = istListe(lv) ? lv : [];
  const fristen = aktiv.filter((z) => z.frist);
  const zeile = (z) => ({ text: `${projektName(z.pr)}${z.pr.kunde ? ` (${txt(z.pr.kunde)})` : ""}: ${z.st.wort}`
    + (z.rand ? `, ${zahlWort(z.rand.personen, "Person", "Personen")} eingesetzt` : ""), ziel });
  if (nurOffen(p)) {
    const offen = [...fristen.map((z) => ({ text: `${projektName(z.pr)} endet am ${tagDe(z.bis)}`, ziel })),
      ...lvListe.map((x) => ({ text: `${txt(x.name) || "Los"}: LV-Budget fast ausgeschöpft — Nachtrag prüfen`, ziel }))];
    if (p.ueberblick) return ueberblickAntwort(`Projekte: ${zahlWort(fristen.length, "Frist", "Fristen")} in 14 Tagen, ${zahlWort(lvListe.length, "LV-Alarm", "LV-Alarme")}`, offen, ziel);
    return antwort(offen.length ? `Bei den Projekten ist offen:` : "Bei den Projekten ist gerade nichts offen.", offen, { ziel });
  }
  if (hat(p, ABSICHT.WANN)) {
    const l = aktiv.filter((z) => z.bis).sort((a, b) => a.bis.localeCompare(b.bis));
    return antwort(l.length ? "Die nächsten Projektenden:" : "Kein laufendes Projekt hat ein Enddatum.", l.map((z) => ({ text: `${projektName(z.pr)}: ${z.st.wort}`, ziel })), { ziel });
  }
  const kopf = hat(p, ABSICHT.ZAEHLEN)
    ? `${zahlWort(aktiv.length, "Projekt läuft oder ist geplant", "Projekte laufen oder sind geplant")}, ${zahlWort(zeilen.length - aktiv.length, "beendet", "beendet")}.`
    : `${zahlWort(aktiv.length, "aktives Projekt", "aktive Projekte")}:`;
  return antwort(kopf, aktiv.map(zeile), { ziel, grenze: weeks ? null : "Die Besetzung ist ohne geladenen Plan nicht gelesen." });
}

// ============================================================
//  2. NACHTRÄGE — Status und liegengebliebene Nachträge (keine Beträge).
// ============================================================
const NACHTRAG_OFFEN = ["erfasst", "pruefung", "eingereicht", "genehmigt"];
function leserNachtraege(p, welt) {
  const titel = "Nachträge";
  const ziel = { view: "projekte" };
  const q = quelleVon(welt, "kfProjekte");
  if (!q || !istListe(q.nachtraege)) return nichtGemessen(titel, ziel);
  const u = nachtragUebersicht(q.nachtraege, { heute: jetztVon(welt) });
  const projekt = new Map((q.projekte || []).filter(Boolean).map((pr) => [pr.id, projektName(pr)]));
  const nachId = new Map(q.nachtraege.filter(Boolean).map((n) => [n.id, n]));
  const liegen = (u.liegenGeblieben || []).map((x) => {
    const n = nachId.get(x.id) || {};
    const name = txt(n.betreff) || txt(n.nr) || "Nachtrag";
    return { text: `${name}${projekt.get(n.projektId) ? ` (${projekt.get(n.projektId)})` : ""}: ${x.text}`, ziel };
  });
  const offenZahl = NACHTRAG_OFFEN.reduce((s, k) => s + (u[k] || 0), 0);
  const statusZeilen = Object.keys(NACHTRAG_STATUS_WORT).filter((k) => u[k]).map((k) => ({ text: `${NACHTRAG_STATUS_WORT[k]}: ${u[k]}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Nachträge: ${offenZahl} offen, ${liegen.length} liegengeblieben`, liegen, ziel);
  if (nurOffen(p)) return antwort(liegen.length ? `${zahlWort(liegen.length, "Nachtrag liegt", "Nachträge liegen")} zu lange:` : `${offenZahl} Nachträge sind in Arbeit, keiner liegt zu lange.`, liegen, { ziel });
  return antwort(`${zahlWort(offenZahl, "Nachtrag ist", "Nachträge sind")} offen (erfasst bis genehmigt).`, [...statusZeilen, ...liegen], { ziel, grenze: "Beträge nennt Wily nicht; sie stehen im Projekt." });
}

// ============================================================
//  3. PROJEKTIERUNG — Dossiers nach Zustand, Prüfung, Geltung.
// ============================================================
const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "Zur Prüfung", geprueft: "Geprüft", exportiert: "Exportiert" };
function leserProjektierung(p, welt) {
  const titel = "Projektierung";
  const ziel = zielIn(p, ["projekte"]);
  const q = quelleVon(welt, "kfProjektierung");
  if (!istListe(q)) return nichtGemessen(titel, ziel);
  const heute = heuteVon(welt);
  const name = (e) => [txt(e.nummer) || "Dossier", txt(e.betriebsstelle || e.Betriebsstelle || e.strecke || e.Strecke)].filter(Boolean).join(" · ");
  const zaehler = {};
  for (const e of q) zaehler[e.zustand] = (zaehler[e.zustand] || 0) + 1;
  const pruefung = q.filter((e) => e.zustand === "zur_pruefung");
  const ablauf = q.filter((e) => { const b = txt(e.geltung && e.geltung.bis).slice(0, 10); return b && b >= heute && b <= plusTage(heute, 7); });
  const offen = [...pruefung.map((e) => ({ text: `${name(e)} wartet auf Prüfung${hat(p, ABSICHT.WER) && e.planer && e.planer.name ? ` (geplant von ${txt(e.planer.name)})` : ""}`, ziel })),
    ...ablauf.map((e) => ({ text: `${name(e)} gilt nur bis ${tagDe(e.geltung.bis)}`, ziel }))];
  if (p.ueberblick) return ueberblickAntwort(`Projektierung: ${pruefung.length} zur Prüfung, ${ablauf.length} läuft in 7 Tagen ab`, offen, ziel);
  if (nurOffen(p) || hat(p, ABSICHT.WANN)) return antwort(offen.length ? "In der Projektierung ist offen:" : "In der Projektierung ist nichts offen.", offen, { ziel });
  const zeilen = Object.keys(ZUSTAND_WORT).filter((k) => zaehler[k]).map((k) => ({ text: `${ZUSTAND_WORT[k]}: ${zaehler[k]}`, ziel }));
  return antwort(`${zahlWort(q.length, "Projektierungs-Dossier", "Projektierungs-Dossiers")}:`, [...zeilen, ...offen], { ziel });
}

// ============================================================
//  4. ANFORDERUNGEN AN MITARBEITER — offen, überfällig.
// ============================================================
function leserAnforderungen(p, welt) {
  const titel = "Anforderungen";
  const ziel = { view: "showroom" };
  const q = quelleVon(welt, "kfAnforderungen");
  if (!q || typeof q !== "object") return nichtGemessen(titel, ziel);
  const a = anforderungenAnsicht(q, "alle");
  const ueber = a.offen.filter((z) => z.status === "ueberfaellig");
  const zeile = (z) => ({ text: `${z.titel}: ${z.stand} erledigt${z.etikett ? ` · ${z.etikett}` : ""}${z.status === "ueberfaellig" ? " · überfällig" : ""}`, ziel });
  if (p.ueberblick) return ueberblickAntwort(`Anforderungen: ${a.offen.length} offen, ${ueber.length} überfällig`, ueber.map(zeile), ziel);
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(`${zahlWort(a.offen.length, "Anforderung ist", "Anforderungen sind")} offen, davon ${ueber.length} überfällig.`, [], { ziel });
  const liste = hat(p, ABSICHT.DROHT) ? ueber : a.offen;
  return antwort(liste.length ? `${zahlWort(liste.length, "offene Anforderung", "offene Anforderungen")}:` : "Keine Anforderung ist offen.", liste.map(zeile), { ziel });
}

// ============================================================
//  5. LEISTUNGSNACHWEISE — fehlend, abgelehnt, zu prüfen.
// ============================================================
function lnStateZaehlen(lnState) {
  const z = { eingereicht: 0, abgelehnt: 0, akzeptiert: 0 };
  for (const rec of Object.values(lnState || {})) {
    if (!rec || typeof rec !== "object" || rec.st == null || rec.st === "") continue;
    const s = mapStatus(rec);
    if (s in z) z[s] += 1;
  }
  return z;
}
function leserLn(p, welt) {
  const titel = "Leistungsnachweise";
  const ziel = { view: "ln" };
  const radar = fileVon(welt, "lnLeistungOhneNachweis");
  const fehltWoche = fileVon(welt, "lnFehlt");
  const eskaliert = fileVon(welt, "lnAbgelehnt2x");
  const lnState = welt && welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null;
  if (radar == null && fehltWoche == null && !lnState) return nichtGemessen(titel, ziel);
  const z = lnState ? lnStateZaehlen(lnState) : null;
  const fehlt = istListe(radar) ? radar.length : anzahl(fehltWoche);
  const fehltZeilen = istListe(radar) ? radar.map((x) => ({ text: `LN fehlt: ${txt(x.baustelle || x.name) || "Baustelle"}${x.tag ? ` am ${tagDe(x.tag)}` : ""}`, ziel })) : [];
  const eskZeilen = istListe(eskaliert) ? eskaliert.map((x) => ({ text: `LN ${zahlWort(+x.anzahl || 0, "Mal", "Mal")} abgelehnt — beim Sakra nachfassen`, ziel })) : [];
  const teile = [fehlt != null ? `${fehlt} fehlen` : null, z ? `${z.abgelehnt} abgelehnt` : null, z ? `${z.eingereicht} zu prüfen` : null].filter(Boolean);
  const grenze = [fehlt == null ? "Fehlende LN sind noch nicht gelesen." : null, z ? null : "Der LN-Stand (abgelehnt, zu prüfen) ist nicht geladen.",
    !istListe(radar) && fehlt != null ? "Fehlende LN zählen hier für die geöffnete Woche." : null].filter(Boolean).join(" ") || null;
  if (p.ueberblick) {
    const offen = (fehlt || 0) + (z ? z.abgelehnt + z.eingereicht : 0);
    return ueberblickAntwort(`Leistungsnachweise: ${teile.join(", ")}`, offen ? [...fehltZeilen, ...eskZeilen].concat(fehltZeilen.length || eskZeilen.length ? [] : [{ text: teile.join(", "), ziel }]) : [], ziel);
  }
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(`Leistungsnachweise: ${teile.join(", ")}.`, [], { ziel, grenze });
  return antwort(`Leistungsnachweise: ${teile.join(", ")}.`, [...fehltZeilen, ...eskZeilen], { ziel, grenze });
}

// ============================================================
//  6. LN-POSTFACH UND RADAR — zu versenden, Unterschrift, Rücklauf, erwartete LN.
// ============================================================
const POSTFACH_TEILE = [
  ["lnFreigabeOhneEmpfaenger", "freigegeben, noch nicht versendet"],
  ["lnUnterschriftFehlt", "Unterschrift anfordern"],
  ["lnRuecklaufZuPruefen", "Rücklauf prüfen"],
  ["lnScanOhneZuordnung", "ohne Zuordnung"],
  ["lnZuordnungAbweichung", "Zuordnung weicht ab"],
  ["lnKorrekturAngefordert", "Korrektur angefordert"],
  ["lnLeistungOhneNachweis", "erwartet, noch nicht eingegangen"],
];
function leserLnPostfach(p, welt) {
  const titel = "LN-Postfach";
  const ziel = { view: "ln" };
  const gelesen = POSTFACH_TEILE.map(([k, wort]) => ({ k, wort, v: fileVon(welt, k) })).filter((x) => istListe(x.v));
  if (!gelesen.length) return nichtGemessen(titel, ziel);
  const fehlen = POSTFACH_TEILE.filter(([k]) => !istListe(fileVon(welt, k))).map(([, w]) => w);
  const grenze = fehlen.length ? `Noch nicht gelesen: ${fehlen.join(", ")}.` : null;
  const gesamt = gelesen.reduce((s, x) => s + x.v.length, 0);
  const radarFrage = /radar|erwart|attendu|expected|beklen|oczekiw|astept/.test(_n(p.text || ""));
  const auswahl = radarFrage ? gelesen.filter((x) => x.k === "lnLeistungOhneNachweis") : gelesen;
  const zeilen = auswahl.flatMap((x) => x.v.map((d) => ({ text: `${x.wort}: ${txt(d && (d.titel || d.baustelle || d.name)) || "Nachweis"}${d && d.tag ? ` (${tagDe(d.tag)})` : ""}`, ziel })));
  if (p.ueberblick) return ueberblickAntwort(`LN-Postfach: ${zahlWort(gesamt, "Vorgang", "Vorgänge")} offen`, zeilen, ziel);
  const kopfTeile = auswahl.filter((x) => x.v.length).map((x) => `${x.v.length} ${x.wort}`);
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopfTeile.length ? `LN-Postfach: ${kopfTeile.join(", ")}.` : "Im LN-Postfach ist nichts offen.", [], { ziel, grenze });
  return antwort(kopfTeile.length ? `LN-Postfach: ${kopfTeile.join(", ")}.` : (radarFrage ? "Der Radar erwartet gerade keinen fehlenden LN." : "Im LN-Postfach ist nichts offen."), zeilen, { ziel, grenze });
}

// ============================================================
//  7. LN-PRÜFSCORE — eingegangene LN mit Abweichungen zum Plan.
// ============================================================
function leserLnPruefscore(p, welt) {
  const titel = "LN-Prüfscore";
  const ziel = { view: "ln" };
  const q = quelleVon(welt, "kfLnPruefscore");
  if (!istListe(q)) return nichtGemessen(titel, ziel);
  const kritisch = q.filter((x) => x.stufe === "kritisch");
  const zeilen = q.map((x) => ({ text: `${x.titel}${x.stufe === "kritisch" ? " (kritisch)" : ""}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`LN-Prüfscore: ${zahlWort(q.length, "LN", "LN")} mit Abweichungen, ${kritisch.length} kritisch`, zeilen, ziel);
  return antwort(q.length ? `${zahlWort(q.length, "eingegangener LN weicht", "eingegangene LN weichen")} vom Plan ab, ${kritisch.length} davon kritisch:` : "Kein eingegangener LN weicht vom Plan ab.",
    hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel });
}

// ============================================================
//  8. MONATSABSCHLUSS — Status je Monat und was ihn noch blockiert. KEIN Betrag.
// ============================================================
const ABSCHLUSS_WORT = { offen: "offen", geprueft: "geprüft", geschlossen: "geschlossen" };
const monatVon = (iso) => txt(iso).slice(0, 7);
const vormonat = (m) => { const [j, mo] = m.split("-").map(Number); return mo === 1 ? `${j - 1}-12` : `${j}-${String(mo - 1).padStart(2, "0")}`; };
const monatDe = (m) => { const x = /^(\d{4})-(\d{2})$/.exec(m); return x ? `${x[2]}/${x[1]}` : m; };
function leserMonatsabschluss(p, welt) {
  const titel = "Monatsabschluss";
  const ziel = { view: "lohnmonat" };
  const q = quelleVon(welt, "kfAbschluss");
  const blockiert = fileVon(welt, "monatNichtAbschliessbar");
  if (!q || typeof q !== "object") return nichtGemessen(titel, ziel);
  const heute = heuteVon(welt);
  const jetzt = monatVon(heute);
  const monate = [vormonat(jetzt), jetzt];
  const zeile = (m) => {
    const a = q[m];
    if (a && a.status === "geschlossen") return { text: `${monatDe(m)}: geschlossen${a.geschlossenAm ? ` am ${tagDe(a.geschlossenAm)}` : ""}${a.erzwungen ? " (trotz offener Punkte)" : ""}`, ziel };
    if (monatLaeuftNoch(m, heute)) return { text: `${monatDe(m)}: läuft noch, abschließbar ab ${tagDe(abschliessbarAb(m))}`, ziel };
    return { text: `${monatDe(m)}: ${ABSCHLUSS_WORT[a && a.status] || "offen"}, noch nicht geschlossen`, ziel };
  };
  const punkte = istListe(blockiert) ? blockiert.flatMap((b) => (b.betroffen || []).map((x) => ({ text: `${monatDe(txt(b.name))} blockiert: ${txt(x.label)}${x.anzahl ? ` (${x.anzahl})` : ""}`, ziel }))) : [];
  const vorOffen = !(q[monate[0]] && q[monate[0]].status === "geschlossen");
  const offen = [...(vorOffen ? [zeile(monate[0])] : []), ...punkte];
  const grenze = blockiert === undefined ? "Die offenen Punkte der Abschlussprüfung liest Wily, sobald die Lohnansicht sie berechnet hat." : null;
  if (p.ueberblick) return ueberblickAntwort(`Monatsabschluss: ${vorOffen ? `${monatDe(monate[0])} noch offen` : `${monatDe(monate[0])} geschlossen`}${punkte.length ? `, ${punkte.length} blockierende Punkte` : ""}`, offen, ziel);
  if (nurOffen(p)) return antwort(offen.length ? "Beim Monatsabschluss ist offen:" : "Beim Monatsabschluss ist nichts offen, soweit gelesen.", offen, { ziel, grenze });
  return antwort("Stand des Monatsabschlusses:", [...monate.map(zeile), ...punkte], { ziel, grenze: [grenze, "Beträge nennt Wily nicht."].filter(Boolean).join(" ") });
}

// ============================================================
//  9. LOHN-PRÜFASSISTENT — NUR Anomaliearten und zuständige Rollen.
// ============================================================
const OHNE_AVANCEN = (typ) => !/^vorschuss/.test(typ);
const rolleWort = (r) => (r === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[r] || r);
function leserLohnPruefung(p, welt) {
  const titel = "Lohn-Prüfassistent";
  const ziel = { view: "lohn" };
  const arten = Object.entries(PRUEF_URSACHE || {}).filter(([typ]) => OHNE_AVANCEN(typ));
  const ist = fileVon(welt, "lohnIstAbweichung");
  const ungesehen = fileVon(welt, "lohnAbrechnungUngesehen");
  const signale = [
    istListe(ist) && ist.length ? { text: `Ist-Stunden weichen vom Plan ab: ${ist.length} — zuständig: ${rolleWort("lohn")}`, ziel: { view: "lohnmonat" } } : null,
    istListe(ungesehen) && ungesehen.length ? { text: `Abweichungen des Lohn-Managers noch nicht angesehen: ${ungesehen.length} — zuständig: ${rolleWort("chefin")}`, ziel: { view: "durchfuehrung" } } : null,
  ].filter(Boolean);
  const grenze = "Wily nennt nur Anomaliearten und Rollen — keine Beträge, Sätze, Namen oder Vorschüsse.";
  if (p.ueberblick) {
    if (!istListe(ist) && !istListe(ungesehen)) return nichtGemessen(titel, ziel);
    return ueberblickAntwort(`Lohn: ${zahlWort(signale.length, "Hinweis", "Hinweise")} zur Prüfung`, signale, ziel);
  }
  const artZeilen = arten.map(([, x]) => ({ text: `${x.satz} — zuständig: ${(x.verantwortlich || []).map(rolleWort).join(", ")}`, ziel }));
  // J2 (13.12.2026) : sans la file lue, « nichts offen » et la liste des arts sans réserve disaient une lecture qui
  // n'avait pas eu lieu. Désormais : « nicht gelesen » ; le catalogue des arts (savoir fixe) reste, marqué comme tel.
  if (!istListe(ist) && !istListe(ungesehen)) {
    if (nurOffen(p)) return nichtGemessen(titel, ziel);
    return { ...antwort(`${titel}: die aktuellen Hinweise sind auf diesem Gerät noch nicht gelesen. Er prüft ${arten.length} Anomaliearten:`, artZeilen, { ziel, grenze, max: 30 }), gemessen: false };
  }
  if (nurOffen(p)) return antwort(signale.length ? "Für den Lohn ist zu prüfen:" : "Aus der Entscheidungsliste ist für den Lohn nichts offen, soweit gelesen.", signale, { ziel, grenze });
  return antwort(`Der Lohn-Prüfassistent prüft ${arten.length} Anomaliearten:`, [...signale, ...artZeilen], { ziel, grenze, max: 30 });
}

// ============================================================
//  10. KENNZAHLEN — geplante und geleistete Stunden, Abdeckung (Firma, Baustelle).
// ============================================================
function leserKennzahlen(p, welt) {
  const titel = "Kennzahlen";
  const ziel = zielIn(p, ["monat", "quartal"]);
  const weeks = wochenVon(welt);
  if (!weeks) return nichtGemessen(titel, ziel);
  const heute = heuteVon(welt);
  let woche;
  if (p.zeit && p.zeit.kw != null) woche = weeks.find((w) => { const t = wocheTage(w); return t && kwVonIso(t[0]) === +p.zeit.kw; }) || null;
  else if (p.zeit && p.zeit.iso) woche = wocheAm(weeks, p.zeit.iso);
  else woche = wocheAm(weeks, heute);
  if (!woche) return antwort(`${titel}: diese Woche ist nicht im geladenen Plan.`, [], { ziel, grenze: "Öffne die Woche im Wochenplan, dann kann Wily sie lesen." });
  const je = new Map(); const firma = { plan: 0, vergangen: 0, geleistet: 0 };
  for (const e of weekEinsaetze(woche)) {
    if (!e || istStorniert(e.status)) continue;
    const d = dayDate(woche.monday, e.tag); const iso = d ? isoDay(d) : "";
    const b = txt(e.baustelle) || "—";
    if (!je.has(b)) je.set(b, { plan: 0, vergangen: 0, geleistet: 0 });
    const z = je.get(b); const net = +e.net || 0;
    z.plan += net; firma.plan += net;
    if (iso && iso < heute) {
      z.vergangen += net; firma.vergangen += net;
      const w = e.wirk || {};
      if (e.durchgefuehrt || (w.zaehlt && !e.unbestaetigt && !/Ausfall/.test(txt(w.label)))) { z.geleistet += net; firma.geleistet += net; }
    }
  }
  const quote = (z) => (z.vergangen > 0 ? `${Math.round((100 * z.geleistet) / z.vergangen)} %` : "noch nichts fällig");
  const n = _n(p.text || "");
  const gefiltert = [...je.keys()].filter((b) => b !== "—" && b.length >= 3 && n.includes(_n(b)));
  const t = wocheTage(woche);
  const satz = (name, z) => `${name}: geplant ${stunden(z.plan)}, geleistet ${stunden(z.geleistet)}, Abdeckung ${quote(z)}`;
  const grenze = "Abdeckung = Anteil der vergangenen geplanten Stunden, die bestätigt oder als durchgeführt festgestellt sind.";
  const kopfZeit = `Woche ${tagDe(t[0])}–${tagDe(t[1])}`;
  if (gefiltert.length) return antwort(`${kopfZeit}:`, gefiltert.map((b) => ({ text: satz(b, je.get(b)), ziel })), { ziel, grenze });
  if (p.ueberblick) {
    const luecke = firma.vergangen - firma.geleistet;
    return ueberblickAntwort(`Kennzahlen: ${stunden(luecke)} vergangene Stunden noch nicht bestätigt`, luecke > 0 ? [{ text: satz("Firma", firma), ziel }] : [], ziel);
  }
  const top = [...je.entries()].sort((a, b) => b[1].plan - a[1].plan).slice(0, 8).map(([b, z]) => ({ text: satz(b, z), ziel }));
  return antwort(`${kopfZeit} — ${satz("Firma", firma)}.`, hat(p, ABSICHT.ZAEHLEN) ? [] : top, { ziel, grenze });
}
function kwVonIso(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const w1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
}

// ============================================================
//  11. NOTATION — offene Notenvorschläge, Stellungnahmen, Schuldfragen (keine Namen).
// ============================================================
const VORSCHLAG_WORT = { puenktlichkeit: "Pünktlichkeit" };
function leserNotation(p, welt) {
  const titel = "Notation";
  const ziel = { view: "notation" };
  const q = quelleVon(welt, "kfNotation");
  if (!q || typeof q !== "object") return nichtGemessen(titel, ziel);
  const v = istListe(q.vorschlaege) ? q.vorschlaege : [];
  const s = istListe(q.stellungnahmen) ? q.stellungnahmen : [];
  const schuld = +q.schuldfragen || 0;
  const jeQuelle = {};
  for (const x of v) jeQuelle[x.quelle] = (jeQuelle[x.quelle] || 0) + 1;
  const zeilen = [
    ...Object.entries(jeQuelle).map(([k, n]) => ({ text: `Notenvorschlag ${VORSCHLAG_WORT[k] || k}: ${n} offen`, ziel })),
    ...(schuld ? [{ text: `Schuldfragen zu entscheiden: ${schuld}`, ziel }] : []),
    ...s.map((x) => ({ text: `Stellungnahme offen: ${txt(x.baustelle) || "Baustelle"}${x.createdAt ? ` (seit ${tagDe(x.createdAt)})` : ""}`, ziel })),
  ];
  const kopf = `Notation: ${zahlWort(v.length, "Vorschlag", "Vorschläge")} offen, ${schuld} Schuldfragen, ${zahlWort(s.length, "offene Stellungnahme", "offene Stellungnahmen")}`;
  if (p.ueberblick) return ueberblickAntwort(kopf, zeilen, ziel);
  return antwort(`${kopf}.`, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel, grenze: "Personen und Notenwerte zeigt nur die Notation selbst." });
}

// ============================================================
//  12. AUDIT-PROBE — die zuletzt gezogenen Proben je Baustelle (Radar).
// ============================================================
function leserAuditProbe(p, welt) {
  const titel = "Audit-Probe";
  const ziel = zielIn(p, ["auditprobe", "auditmappe", "projekte"]);
  const q = quelleVon(welt, "kfAuditProbe");
  if (q && q.aus) return antwort("Die Übersicht der Audit-Proben ist nicht eingeschaltet.", [], { ziel, grenze: "Eine Probe zieht man in der Akte eines Projekts." });
  if (!istListe(q)) return nichtGemessen(titel, ziel);
  const r = radarZusammenfassung(q);
  if (!r || !r.gemessen) return p.ueberblick ? ueberblickAntwort("Audit-Probe: noch keine Probe gezogen", [], ziel)
    : antwort("Es ist noch keine Audit-Probe gezogen.", [], { ziel });
  const zeilen = (r.schwaechste || []).map((x) => ({ text: `${txt(x.bezeichnung || x.ziel_id || x.id) || "Baustelle"}: ${Number.isFinite(+x.score) ? `${Math.round(+x.score)} %` : "—"}, ${+x.luecken || 0} Lücken`, ziel }));
  const kopf = `Audit-Probe: ${r.score} % gedeckt, ${zahlWort(r.luecken, "Lücke", "Lücken")} auf ${zahlWort(r.baustellen, "Baustelle", "Baustellen")}`;
  if (p.ueberblick) return ueberblickAntwort(kopf, r.luecken ? zeilen : [], ziel);
  return antwort(`${kopf}.`, zeilen, { ziel, grenze: "Eine Probe bereitet eine interne Prüfung vor; sie garantiert kein externes Audit." });
}

// ============================================================
//  14. QM-LAGE — die Räume des Qualitätsmanagements (ohne Abweichungen: eigene Familie).
// ============================================================
function leserQm(p, welt) {
  const titel = "Qualitätsmanagement";
  const ziel = { view: "qmcockpit" };
  if (!welt || !welt.file || typeof welt.file !== "object") return nichtGemessen(titel, ziel);
  const lage = qmLage(welt.file, { profil: p.drole || "qm" });
  if (!lage) return nichtGemessen(titel, ziel);
  const raeume = lage.raeume.filter((r) => r.code !== "abweichungen" && !r.ohneQuelle);
  const offen = raeume.filter((r) => r.offen > 0);
  const zeilen = (nurOffen(p) ? offen : raeume).map((r) => ({ text: `${r.wort}: ${r.offen} offen${r.eigeneStumme && r.eigeneStumme.length ? `, ${r.eigeneStumme.length} nicht gemessen` : ""}`, ziel }));
  const summe = offen.reduce((s, r) => s + r.offen, 0);
  const grenze = `Abweichungen und Maßnahmen beantwortet Wily unter „Abweichungen“.${lage.stumm ? ` ${lage.stumm} Quellen sind nicht gemessen.` : ""}`;
  if (p.ueberblick) return ueberblickAntwort(`QM: ${summe} offene Punkte in ${zahlWort(offen.length, "Raum", "Räumen")}`, zeilen, ziel);
  return antwort(`QM-Lage: ${summe} offene Punkte.`, zeilen, { ziel, grenze });
}

// ============================================================
//  15. VERLAUF — die letzten Aktionen (ohne Lohn).
// ============================================================
function leserVerlauf(p, welt) {
  const titel = "Verlauf";
  const ziel = { view: "verlauf" };
  const q = quelleVon(welt, "kfVerlauf");
  if (!istListe(q)) return nichtGemessen(titel, ziel);
  if (p.ueberblick) return ueberblickAntwort(`Verlauf: ${zahlWort(q.length, "Eintrag", "Einträge")} in 7 Tagen`, [], ziel);
  const n = ` ${_n(p.text || "")} `;
  const bereich = Object.entries(DOMAENE_LABEL).find(([k, w]) => k !== "app" && (n.includes(` ${_n(w)}`) || n.includes(` ${k} `)));
  // Z0 24.12 : « Erzähl mir den Verlauf von gestern » zeigte die Aktionen von heute. Ein genannter Tag (heute, gestern, vorgestern) gilt.
  const zurueck = /\bvorgestern\b/.test(n) ? 2 : /\bgestern\b/.test(n) ? 1 : /\bheute\b/.test(n) ? 0 : null, tag = zurueck == null ? null : plusTage(heuteVon(welt), -zurueck), amTag = (e) => { const d = new Date(e.ts); return !Number.isNaN(d.getTime()) && isoDay(d) === tag; };
  // S2 24.12 : la personne nommée compte (hier toutes les actions de tous) ; et jamais une adresse e-mail à la place d'un nom.
  const akteur = (e) => { const a = txt(e.akteur); return a.includes("@") ? personName(a, null) : a; }, leute = ((welt.data && welt.data.stammdaten && welt.data.stammdaten.mitarbeiter) || (welt.ma && welt.ma.stamm) || []).filter((m) => m && txt(m.name).includes(" ") && n.includes(` ${_n(m.name)} `));   // `p.person` est celui qui demande, pas celui qu'il nomme
  const wen = leute.length === 1 ? txt(leute[0].name) : "", wenId = wen ? txt(leute[0].id) : "";
  const betrifft = (e) => { if (!wen) return true; if (_n(akteur(e)) === _n(wen)) return true; return (Array.isArray(e.zu) ? e.zu : []).some((z) => txt(z) === wenId || _n(txt(z)) === _n(wen)); };
  const auswahl = (bereich ? q.filter((e) => bereichName(e.domaene) === bereichName(bereich[0])) : q).filter((e) => (!tag || amTag(e)) && betrifft(e));
  const zeit = (ts) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? "" : `${tagDe(isoDay(d))} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const zeilen = auswahl.slice(0, 10).map((e) => ({ text: [zeit(e.ts), bereichName(e.domaene), aktionLabel(e.aktion) || txt(e.aktion), akteur(e)].filter(Boolean).join(" · "), ziel }));
  if (tag) return antwort(auswahl.length ? `${tagDe(tag)}: ${zahlWort(auswahl.length, "Aktion", "Aktionen")} im Verlauf${wen ? ` zu ${wen}` : ""}${bereich ? ` (${bereichName(bereich[0])})` : ""}${auswahl.length > 10 ? ", die letzten 10" : ""}:` : `Am ${tagDe(tag)} steht im Verlauf keine Aktion${bereich ? ` (${bereichName(bereich[0])})` : ""}.`, zeilen, { ziel, grenze: "Lohn-Einträge zeigt Wily hier nicht." });
  return antwort(auswahl.length ? `Die letzten Aktionen${bereich ? ` (${bereichName(bereich[0])})` : ""}${wen ? ` zu ${wen}` : ""}:` : wen ? `Im Verlauf steht zu ${wen} nichts aus den letzten 7 Tagen.` : "Im Verlauf steht dazu nichts aus den letzten 7 Tagen.", zeilen, { ziel, grenze: "Lohn-Einträge zeigt Wily hier nicht." });
}

// ============================================================
//  16. RECHNUNGEN — aktive Baustellen ohne Rechnung (nur Status).
// ============================================================
function leserRechnungen(p, welt) {
  const titel = "Rechnungen";
  const ziel = zielIn(p, ["finanzen", "ln"]);
  let liste = kaestenVon(fileVon(welt, "rechnungFehlt"));
  const nachLn = n3An(N3_SCHALTER.rechnungFehltAlle);   // C2-UEBUNG M4 : seulement après un LN accepté ; sans la file, Josan ne sait pas
  if (!istListe(liste)) {
    const weeks = nachLn ? null : wochenVon(welt);
    const w = weeks ? wocheAm(weeks, heuteVon(welt)) : null;
    if (!w) return nichtGemessen(titel, ziel);
    liste = rechnungOffenListe(w).map((x) => ({ id: x.key, baustelle: x.baustelle, tag: x.datum instanceof Date ? isoDay(x.datum) : "" }));
  }
  const zeilen = liste.map((x) => ({ text: `Rechnung fehlt: ${txt(x.baustelle) || "Baustelle"}${txt(x.woche) ? ` (${txt(x.woche)})` : x.tag ? ` (letzter Tag ${tagDe(x.tag)})` : ""}`, ziel }));
  const wochen = liste.reduce((n, x) => n + (x.zaehlt || 1), 0);   // A2 23.12 : une ligne peut réunir les vieilles semaines d'une Baustelle
  const kopf = `Rechnungen: ${zahlWort(wochen, ...(nachLn ? ["Baustellen-Woche mit angenommenem Leistungsnachweis", "Baustellen-Wochen mit angenommenem Leistungsnachweis"] : ["aktive Baustelle", "aktive Baustellen"]))} ohne Rechnung`;
  if (p.ueberblick) return ueberblickAntwort(kopf, zeilen, ziel);
  return antwort(liste.length ? `${kopf}:` : nachLn ? "Jede Woche mit angenommenem Leistungsnachweis hat eine Rechnung oder das Häkchen „RE“ (Rechnung)." : "Jede aktive Baustelle dieser Woche hat eine Rechnung oder das Häkchen „RE“ (Rechnung).", hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen,
    { ziel, grenze: "Beträge nennt Wily nicht; sie stehen im Rechnungsausgang." });
}

// ============================================================
//  LES DOMAINES.
// ============================================================
export const DOMAENEN = [
  { id: "kf_projekte", titel: "Projekte und Aufträge", ansicht: "projekte", quelle: "projekteRepository",
    beispiel: "Welche Projekte laufen gerade?",
    objekte: { de: ["projekt", "projekte", "projket", "projeckt", "auftrag", "auftraege", "auftrage", "aufträge", "auftragsliste", "projektliste", "lv alarm", "lv budget"],
      fr: ["projet", "projets", "commande", "commandes", "chantier projet"], en: ["project", "projects", "order", "orders", "contract"],
      tr: ["proje", "projeler", "siparis", "siparisler"], pl: ["projekt", "projekty", "zlecenie", "zlecenia"], ro: ["proiect", "proiecte", "comanda", "comenzi"] },
    leser: leserProjekte },
  { id: "kf_nachtraege", titel: "Nachträge", ansicht: "projekte", quelle: "projekteRepository.nachtraege",
    beispiel: "Welche Nachträge liegen zu lange?",
    objekte: { de: ["nachtrag", "nachtraege", "nachträge", "nachtrage", "nachtag", "nachtrg", "nachtragsliste", "mehrkosten antrag"],
      fr: ["avenant", "avenants", "travaux supplementaires", "supplement"], en: ["change order", "change orders", "variation", "addendum"],
      tr: ["ek is", "ek siparis", "zeyilname"], pl: ["aneks", "aneksy", "roboty dodatkowe"], ro: ["act aditional", "acte aditionale", "lucrari suplimentare"] },
    leser: leserNachtraege },
  { id: "kf_projektierung", titel: "Projektierung", ansicht: "projekte", quelle: "projektierungRepository",
    beispiel: "Welche Projektierungen warten auf Prüfung?",
    objekte: { de: ["projektierung", "projektierungen", "projecktierung", "projektirung", "sipla", "lageplan", "betra"],
      fr: ["projection", "etude de securite", "plan de securite"], en: ["safety planning", "site planning", "projecting"],
      tr: ["projelendirme", "guvenlik plani"], pl: ["projektowanie", "plan zabezpieczenia"], ro: ["proiectare", "plan de siguranta"] },
    leser: leserProjektierung },
  { id: "kf_anforderungen", titel: "Anforderungen an Mitarbeiter", ansicht: "showroom", quelle: "anforderungenRepository.lesen",
    beispiel: "Welche Anforderungen sind überfällig?",
    objekte: { de: ["anforderung", "anforderungen", "anfoderung", "anforderungn", "anfrage an mitarbeiter"],
      fr: ["demande aux employes", "demandes aux employes", "requete", "requetes"], en: ["request to staff", "staff request", "staff requests"],
      tr: ["talep", "talepler"], pl: ["zadanie dla pracownika", "prosba", "prosby"], ro: ["solicitare", "solicitari", "cerere catre angajati"] },
    leser: leserAnforderungen },
  { id: "kf_ln", titel: "Leistungsnachweise", ansicht: "ln", quelle: "welt.file (lnFehlt, lnLeistungOhneNachweis, lnAbgelehnt2x) · welt.lnState",
    beispiel: "Wie viele Leistungsnachweise fehlen?",
    objekte: { de: ["ln", "lns", "leistungsnachweis", "leistungsnachweise", "leistungnachweis", "leistungsnachwies", "leistungsnachweiss", "nachweis abgelehnt", "abgelehnte ln"],
      fr: ["justificatif de prestation", "justificatifs de prestation", "bon de prestation", "attestation de prestation", "attestations de prestation"],
      en: ["proof of service", "service record", "service records", "performance record"], tr: ["hizmet belgesi", "is kanit belgesi"],
      pl: ["potwierdzenie wykonania", "protokol wykonania"], ro: ["dovada prestatie", "proces verbal de prestatie"] },
    leser: leserLn },
  { id: "kf_ln_postfach", titel: "LN-Postfach und Radar", ansicht: "ln", quelle: "welt.file (Postfach-Quellen des LN)",
    beispiel: "Was liegt im LN-Postfach?",
    objekte: { de: ["ln postfach", "ln-postfach", "leistungsnachweis postfach", "postfach radar", "ln radar", "ln versenden", "unterschrift anfordern", "rucklauf", "ruecklauf"],
      fr: ["boite ln", "radar ln", "justificatifs a envoyer", "boite des justificatifs"], en: ["ln inbox", "ln radar", "proof inbox"],
      tr: ["ln kutusu", "ln radari"], pl: ["skrzynka ln", "radar ln"], ro: ["cutie ln", "radar ln"] },
    leser: leserLnPostfach },
  { id: "kf_ln_pruefscore", titel: "LN-Prüfscore", ansicht: "ln", quelle: "zwillingZustand (Assistent ln_pruefscore)",
    beispiel: "Welche LN haben einen schlechten Prüfscore?",
    objekte: { de: ["prufscore", "pruefscore", "prüfscore", "ln prufscore", "ln pruefung", "pruefscore ln", "prufscor"],
      fr: ["score de controle", "score ln", "controle des justificatifs"], en: ["check score", "review score", "ln score"],
      tr: ["kontrol puani"], pl: ["wynik kontroli"], ro: ["scor de verificare"] },
    leser: leserLnPruefscore },
  { id: "kf_monatsabschluss", titel: "Monatsabschluss", ansicht: "lohnmonat", quelle: "abschlussRepository.list (nur Status) · welt.file.monatNichtAbschliessbar",
    beispiel: "Was blockiert den Monatsabschluss?",
    objekte: { de: ["monatsabschluss", "monatsabschlus", "monatabschluss", "abschluss", "monat schliessen", "monat abschliessen", "monatsschluss"],
      fr: ["cloture du mois", "cloture mensuelle", "cloture", "fermeture du mois"], en: ["month end", "month-end closing", "monthly closing", "close the month"],
      tr: ["ay sonu kapanis", "ay kapanisi"], pl: ["zamkniecie miesiaca"], ro: ["inchiderea lunii", "inchidere lunara"] },
    leser: leserMonatsabschluss },
  { id: "kf_lohn_pruefung", titel: "Lohn-Prüfassistent", ansicht: "lohn", quelle: "PRUEF_URSACHE (Anomaliearten) · welt.file (nur Anzahl)",
    beispiel: "Welche Anomalien prüft der Lohn-Prüfassistent?",
    objekte: { de: ["lohn prufassistent", "lohn-prufassistent", "lohnprufung", "lohnpruefung", "lohn anomalie", "lohnanomalie", "lohn anomalien", "prufassistent", "pruefassistent"],
      fr: ["assistant de controle paie", "anomalie de paie", "anomalies de paie", "controle de paie"], en: ["payroll check", "payroll anomaly", "payroll anomalies"],
      tr: ["bordro kontrol", "bordro anomalisi"], pl: ["kontrola plac", "anomalie plac"], ro: ["verificare salarii", "anomalii salariale"] },
    leser: leserLohnPruefung },
  { id: "kf_kennzahlen", titel: "Kennzahlen und Statistik", ansicht: ["monat", "quartal"], quelle: "welt.data.weeks (weekEinsaetze)",
    beispiel: "Wie viele Stunden sind diese Woche geplant und geleistet?",
    objekte: { de: ["kennzahl", "kennzahlen", "kenzahlen", "statistik", "statistick", "geplante stunden", "geleistete stunden", "stunden geplant", "abdeckung", "abdeckungsquote", "deckungsgrad", "geleistet", "geplant und geleistet", "planstunden"],
      fr: ["indicateur", "indicateurs", "statistique", "statistiques", "heures planifiees", "heures faites", "taux de couverture", "couverture"],
      en: ["kpi", "kpis", "statistics", "planned hours", "hours worked", "coverage rate"], tr: ["istatistik", "planlanan saat", "kapsama orani"],
      pl: ["statystyka", "wskazniki", "godziny planowane", "pokrycie"], ro: ["statistica", "indicatori", "ore planificate", "grad de acoperire"] },
    leser: leserKennzahlen },
  { id: "kf_notation", titel: "Notation", ansicht: "notation", quelle: "notationRepository.uebersicht (ohne Namen)",
    beispiel: "Welche Notenvorschläge sind offen?",
    objekte: { de: ["notation", "notationen", "notenvorschlag", "notenvorschlage", "note vorschlag", "bewertung", "bewertungen", "zuverlassigkeit", "stellungnahme", "stellungnahmen", "schuldfrage"],
      fr: ["notation", "proposition de note", "propositions de note", "evaluation", "prise de position"], en: ["rating", "ratings", "score proposal", "statement"],
      tr: ["puanlama", "not onerisi", "degerlendirme"], pl: ["ocena", "oceny", "propozycja oceny"], ro: ["notare", "propunere de nota", "evaluare"] },
    leser: leserNotation },
  { id: "kf_audit_probe", titel: "Audit-Probe", ansicht: ["auditmappe", "projekte"], quelle: "radarRepository.radarLageLesen",
    beispiel: "Wie stehen die Audit-Proben?",
    objekte: { de: ["audit probe", "audit-probe", "auditprobe", "audit radar", "auditmappe", "audit mappe", "compliance radar"],
      fr: ["sondage d'audit", "audit probe", "radar d'audit", "dossier d'audit"], en: ["audit probe", "audit sample", "audit radar"],
      tr: ["denetim ornegi", "denetim radari"], pl: ["probka audytu", "radar audytu"], ro: ["proba de audit", "radar audit"] },
    leser: leserAuditProbe },
  // kf_pflichten : retiré au train (Z1) — même source que `pflicht_vor_einsatz` du groupe ressourcen, qui porte aussi auditmappe et qmcockpit.
  { id: "kf_qm", titel: "Qualitätsmanagement", ansicht: "qmcockpit", quelle: "qmLage(welt.file)",
    beispiel: "Was ist im QM offen?",
    objekte: { de: ["qm", "qualitatsmanagement", "qualitaetsmanagement", "qm lage", "qm cockpit", "qualitat", "qualitaet", "qualitatsmanagment"],
      fr: ["gestion de la qualite", "qualite", "qm"], en: ["quality management", "quality", "qm"],
      tr: ["kalite yonetimi", "kalite"], pl: ["zarzadzanie jakoscia", "jakosc"], ro: ["managementul calitatii", "calitate"] },
    leser: leserQm },
  { id: "kf_verlauf", titel: "Verlauf", ansicht: "verlauf", quelle: "lib/verlauf.verlaufListe (7 Tage, ohne Lohn)",
    beispiel: "Was wurde zuletzt im Verlauf gemacht?",
    objekte: { de: ["verlauf", "verlaufs", "verlauff", "historie", "letzte aktionen", "letzte anderungen", "aenderungsprotokoll"],
      fr: ["historique", "dernieres actions", "journal"], en: ["history", "activity log", "recent actions"],
      tr: ["gecmis", "son islemler"], pl: ["historia", "ostatnie dzialania"], ro: ["istoric", "ultimele actiuni"] },
    leser: leserVerlauf },
  { id: "kf_rechnungen", titel: "Rechnungen", ansicht: ["finanzen", "ln"], quelle: "welt.file.rechnungFehlt · rechnungOffenListe(welt.data)",
    beispiel: "Welche Baustellen haben noch keine Rechnung?",
    objekte: { de: ["rechnung", "rechnungen", "rechung", "rechnug", "ausgangsrechnung", "re haken", "faktura", "noch keine rechnung", "ohne rechnung"],
      fr: ["facture", "factures", "facturation"], en: ["invoice", "invoices", "billing"],
      tr: ["fatura", "faturalar"], pl: ["faktura", "faktury"], ro: ["factura", "facturi"] },
    leser: leserRechnungen },
];
