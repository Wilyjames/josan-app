// ============================================================
//  LE BELEGUNGSBUCH — la maison (12.09.2026). Pur.
//
//  Concept §4.5 : Belegungen (geplant face à belegt), Auslastung et Nächte,
//  Zahlungen (geplant face à bezahlt), Verträge (laufend, beginnend, endend),
//  Probleme, Nachfass, Leerstand. Capacité globale, jamais la chambre nommée
//  (concept Unterkunft du 07.08).
//
//  RIEN NE SE RECALCULE : `unterkunft/logic.js` (`koepfeAm`, `auslastungAm`,
//  `monatsKostenAm`, `kostenJeKopf`, `vertragsEndeAm`).
// ============================================================
import { koepfeAm, monatsKostenAm, sollKostenMonat, mieteAnteiligAn, vertragsEndeAm, VERTRAG_WARNUNG_TAGE, WARN_AUSLASTUNG } from "../../unterkunft/logic.js";   // UK-05
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen, tagPlus,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, summe,
  korrekturenAus, anlage, anlagenSammeln, monateDer, personName, schwelle,
 tagen } from "./_gemeinsam.js";

export const UK_DOMAENEN = ["unterkunft"];

const ueberlappt = (von, bis, spanne) => (tagVon(von) || "0000") <= spanne.bis && (!bis || tagVon(bis) >= spanne.von);
const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };

/** Les jours de la période, au plus 400 (une année entière tient). */
// 16.10.2026 · BUGS-947 S114-5 — LE PLAFOND COUPAIT LE COMPTE SANS LE DIRE.
// Le garde-fou (400 tours) protège contre une `spanne` malformée — une
// boucle sur les jours ne doit jamais devenir infinie — mais il s'arrêtait
// EN SILENCE : une période plus longue qu'un an et demi sous-comptait les
// nuits et l'Auslastung, et rien dans la pièce ne le signalait. Le plafond
// est relevé à 4000 jours (onze ans : au-delà, c'est une `spanne` cassée,
// pas une période) et il se NOMME quand il est atteint (K0), pour que le
// lecteur sache que le chiffre est tronqué.
const TAGE_MAX = 4000;
function tageDer(spanne) {
  const out = [];
  let t = spanne.von; let schutz = 0;
  while (t <= spanne.bis && schutz++ < TAGE_MAX) { out.push(t); t = tagPlus(t, 1); }
  return out;
}
// aup-uk-03 (M2 unterkunft-projekte, routé par M1.ba-06 ; pris par M1.ba-04, 12.11.2026) : le Soll d'un mois se lit au
// PRORATA des jours de ce mois qui tombent dans la période (même règle que unterkunft/buchhaltung.js:69-71).
// Avant : une semaine comptait le loyer du mois entier, et « Kosten je Kopf und Nacht » sortait ×4.
function monatsQuote(monat, tage) {
  const j = Number(monat.slice(0, 4)), mo = Number(monat.slice(5, 7));
  const imMonat = new Date(Date.UTC(j, mo, 0)).getUTCDate();
  return imMonat ? tage.filter((t) => t.slice(0, 7) === monat).length / imMonat : 0;
}
/** Le plafond a-t-il coupé le balayage ? (S114-5) */
const tageGekappt = (spanne, tage) => tage.length >= TAGE_MAX && tage[tage.length - 1] < spanne.bis;

/**
 *  @param welt  { unterkunft: { unterkuenfte }, zuordnungen, vertraege, zahlungen, verlauf }
 */
export function belegungsbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "unterkunft", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const haeuser = ((welt.unterkunft && welt.unterkunft.unterkuenfte) || []).filter(Boolean);
  const zuordnungen = (welt.zuordnungen || []).filter(Boolean);
  const vertraege = (welt.vertraege || []).filter(Boolean);
  const geplant = (welt.zahlungen || []).filter(Boolean);
  const problemTage = schwelle(schwellen.problemTage, 7);
  const tage = tageDer(spanne);
  const objekte = [];
  const auff = [];
  const offen = [];
  const anlagen = [];
  let plaetzeGesamt = 0, koepfeEnde = 0, naechte = 0, kostenSoll = 0, bezahlt = 0, ueberfaellig = 0, endend = 0;
  // 16.10.2026 · BUGS-947 S114-3 et S114-4 — L'OUVERTURE IGNORAIT LE FOKUS.
  // Les deux postes d'ouverture balayaient `haeuser` et `geplant` ENTIERS,
  // quand tous les chiffres de l'en-tete (`koepfeEnde`, `ueberfaellig`,
  // `plaetzeGesamt`…) ne comptent que les maisons MONTREES — celles qui
  // passent le fokus et le saut d'inactivite. Un livre tire sur une maison
  // ouvrait donc sur les tetes de toutes les autres, et sa cloture sur une
  // seule : l'ecart entre les deux bornes ne voulait plus rien dire.
  // On retient donc les maisons montrees, et l'ouverture se refait sur elles.
  const gezeigt = [];

  for (const u of haeuser.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)))) {
    const zuU = zuordnungen.filter((z) => z.unterkunftId === u.id);
    const bel = (u.belegungen || []).filter((b) => b && ueberlappt(b.von, b.bis, spanne));
    if (!fokusPasst(fokus, u.name, u.adresse, ...bel.map((b) => personName(b)))) continue;
    const zuo = zuU.filter((z) => ueberlappt(z.von, z.bis, spanne));
    const ver = vertraege.filter((v) => v.unterkunftId === u.id && ueberlappt(v.von, v.bis, spanne));
    const plan = geplant.filter((z) => z.unterkunftId === u.id && (imZeitraum(dat(z, "faelligAm", "datum"), spanne) || (z.monat && monateDer(spanne).includes(String(z.monat)))));
    const zahl = (u.zahlungen || []).filter((z) => z && imZeitraum(dat(z, "bezahltAm", "datum", "ts"), spanne));
    const aktiv = bel.length || zuo.length || ver.length || plan.length || zahl.length;
    if (!aktiv && spanne.art !== "jahr") continue;
    gezeigt.push(u);  // S114-3/S114-4 : la liste que l'ouverture doit lire
    const plaetze = Number(u.plaetze) || 0;
    plaetzeGesamt += plaetze;
    const koepfe = tage.map((t) => { try { return Number(koepfeAm(u, new Date(t + "T12:00:00"), zuordnungen)) || 0; } catch { return 0; } });
    const naechteU = koepfe.reduce((s, k) => s + k, 0);
    naechte += naechteU;
    const auslastung = plaetze && tage.length ? naechteU / (plaetze * tage.length) : null;
    const ueber = koepfe.filter((k) => plaetze && k > plaetze).length;
    const koepfeAmEnde = koepfe.length ? koepfe[Math.min(koepfe.length - 1, Math.max(0, tage.indexOf(stichtag) >= 0 ? tage.indexOf(stichtag) : koepfe.length - 1))] : 0;
    koepfeEnde += koepfeAmEnde;
    let kostenU = 0;
    for (const m of monateDer(spanne)) { try { kostenU += mieteAnteiligAn(m) ? (Number(sollKostenMonat(u, vertraege, m)) || 0) : (Number(monatsKostenAm(u, vertraege, new Date(m + "-15T12:00:00"))) || 0) * monatsQuote(m, tage); } catch { /* kein Vertrag */ } }   // UK-05 · QCM A6 : allumé, la même règle que le Soll ; éteint, la quote-part d'avant, au centime (aup-u…)
    kostenSoll += kostenU;
    const bezahltU = summe(zahl, (z) => z.betrag) + summe(plan.filter((z) => /bezahlt/i.test(String(z.status)) || z.betragIst > 0), (z) => z.betragIst != null ? z.betragIst : z.betrag);
    bezahlt += bezahltU;
    const bloecke = [];
    if (bel.length) bloecke.push(tabelle(buch, { titel: "Belegungen", spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Mitarbeiter", "_name"], ["Bett", "bett"], ["Erfasst von", "akteur"], ["Grund", "grund"]], objekte: bel.map((b) => ({ ...b, _name: personName(b) })) }));
    if (zuo.length) bloecke.push(tabelle(buch, { titel: "Zuordnungen zu Baustellen (Anteile)", spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Baustelle", "baustelle"], ["Geplant", "geplant", "zahl"], ["Tatsächlich", "tatsaechlich", "zahl"], ["Anteil %", "anteilProzent", "zahl"], ["Quelle", "quelle"]], objekte: zuo }));
    if (ver.length) bloecke.push(tabelle(buch, { titel: "Verträge", spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Partner", "partner"], ["Betrag", "betrag", "euro"], ["Nebenkosten", "nebenkosten", "euro"], ["Zyklus", "zyklus"], ["Kündigungsfrist (Tage)", "kuendigungsfristTage", "zahl"], ["Status", "status"]], objekte: ver }));
    if (plan.length) bloecke.push(tabelle(buch, { titel: "Zahlungen: geplant und bezahlt", spalten: [["Fällig am", "faelligAm", "datum"], ["Monat", "monat"], ["Soll", "betragSoll", "euro"], ["Ist", "betragIst", "euro"], ["Bezahlt am", "bezahltAm", "datum"], ["Status", "_status"], ["Notiz", "notiz"]],
      objekte: plan.map((z) => ({ ...z, _status: z.status || (z.betragIst >= z.betragSoll && z.betragSoll > 0 ? "bezahlt" : dat(z, "faelligAm") < stichtag ? "überfällig" : "geplant") })) }));
    if (zahl.length) bloecke.push(tabelle(buch, { titel: "Zahlungen am Haus (erfasst)", spalten: [["Datum", "bezahltAm", "datum"], ["Monat", "monat"], ["Betrag", "betrag", "euro"], ["Notiz", "notiz"]], objekte: zahl }));
    let ende;
    try { ende = vertragsEndeAm(u, vertraege, new Date(stichtag + "T12:00:00")); ende = ende && typeof ende === "object" && !(ende instanceof Date) ? ende.ende : ende; } catch { ende = null; }   // rev-dokumentation 10 : `vertragsEndeAm` rend { ende, quelle } (n°253) — lu comme une date, il ne donnait jamais de terme
    const endeIso = ende ? tagVon(ende) : "";
    const restTage = endeIso ? tageZwischen(stichtag, endeIso) : null;
    bloecke.push(postenTabelle(`Zusammenfassung ${u.name}`, [
      ["Plätze", plaetze || "—"], ["Belegte Köpfe am Ende", koepfeAmEnde], ["Nächte im Zeitraum", naechteU],
      ["Auslastung", auslastung == null ? "—" : Math.round(auslastung * 100) + " %"], ["Kapazität überschritten (Tage)", ueber],
      ["Kosten laut Verträgen", kostenU ? euro(kostenU) : "—"], ["Kosten je Kopf und Nacht", naechteU && kostenU ? euro(kostenU / naechteU) : "—"],
      ["Bezahlt im Zeitraum", euro(bezahltU)], ["Vertrag endet", endeIso ? `${tagLabel(endeIso)}${restTage != null && restTage <= VERTRAG_WARNUNG_TAGE ? " — in " + tagen(restTage) : ""}` : "—"],
    ]));
    objekte.push(objekt({ art: "haus", id: u.id, titel: u.name || u.id, untertitel: [u.adresse || "", plaetze ? `${plaetze} Plätze` : ""].filter(Boolean).join(" · "), bloecke }));
    // Règles
    for (const z of plan) {
      const faellig = dat(z, "faelligAm");
      const offenZ = !(/bezahlt/i.test(String(z.status)) || (z.betragSoll > 0 && z.betragIst >= z.betragSoll));
      if (offenZ && faellig && faellig < stichtag) { ueberfaellig += 1; auff.push(auffaelligkeit({ regel: "Zahlung überfällig", objekt: `${u.name} · ${z.monat || tagLabel(faellig)}`, tag: faellig, seit: faellig, text: `${euro(z.betragSoll)} fällig am ${tagLabel(faellig)}, ${tageZwischen(faellig, stichtag) === 1 ? "1 Tag" : tageZwischen(faellig, stichtag) + " Tage"} überfällig.` })); offen.push({ was: "Zahlung überfällig", objekt: `${u.name} · ${z.monat || tagLabel(faellig)}`, seit: faellig, wer: "Unterkunft" }); }
      else if (offenZ) offen.push({ was: "Zahlung geplant", objekt: `${u.name} · ${z.monat || tagLabel(faellig)}`, seit: faellig, wer: "Unterkunft" });
    }
    if (restTage != null && restTage >= 0 && restTage <= VERTRAG_WARNUNG_TAGE) { endend += 1; auff.push(auffaelligkeit({ regel: "Vertrag endet", objekt: u.name, tag: endeIso, seit: stichtag, text: `Vertrag endet in ${tagen(restTage)}.` })); offen.push({ was: "Vertrag endet", objekt: u.name, seit: endeIso, wer: "Unterkunft" }); }
    if (ueber) auff.push(auffaelligkeit({ regel: "Kapazität überschritten", objekt: u.name, tag: spanne.von, seit: spanne.von, text: `An ${ueber} Tag(en) mehr Köpfe als Plätze.` }));
    if (auslastung != null && auslastung < WARN_AUSLASTUNG && ver.length) auff.push(auffaelligkeit({ regel: "Leerstand", objekt: u.name, tag: spanne.von, seit: spanne.von, text: `Auslastung ${Math.round(auslastung * 100)} % unter Vertrag (Warnschwelle ${Math.round(WARN_AUSLASTUNG * 100)} %).` }));
    if (naechteU && !ver.length) auff.push(auffaelligkeit({ regel: "Belegung ohne Vertrag", objekt: u.name, tag: spanne.von, seit: spanne.von, text: "Köpfe im Haus, aber kein laufender Vertrag im Zeitraum." }));
    for (const p of (u.probleme || []).filter((p) => p && imZeitraum(dat(p, "ts", "datum"), spanne))) {
      if (/geklaert|erledigt/i.test(String(p.status))) continue;
      const seit = dat(p, "ts", "datum"); const t = tageZwischen(seit, stichtag);
      if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Problem offen", objekt: u.name, tag: seit, seit, text: `${clean(p.text).slice(0, 80)} — seit ${tagen(t)} (Schwelle ${problemTage}).` }));
      offen.push({ was: "Problem offen", objekt: u.name, seit, wer: "Unterkunft" });
    }
    for (const v of ver) for (const d of (v.dateien || [])) anlagen.push(anlage({ name: (d && (d.name || d.fname)) || `Vertrag ${u.name}`, art: "Vertrag", datum: v.von, wer: v.partner, dateiId: (d && (d.id || d.dateiId || d.fileId)) || d, objekt: u.name }));
  }

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  // S114-5 : si le garde-fou a coupé le balayage des jours, la pièce le DIT —
  // les nuits et l'Auslastung ci-dessous ne portent alors que sur les jours
  // parcourus, et un chiffre tronqué qui ne s'annonce pas est un mensonge.
  if (tageGekappt(spanne, tage)) {
    buch.hinweise.push(`Der Zeitraum ist länger als ${TAGE_MAX} Tage: Nächte und Auslastung sind nur bis ${tagLabel(tage[tage.length - 1])} gezählt.`);
  }
  buch.kennzahlen = [
    { label: "Häuser", wert: objekte.length },
    { label: "Plätze", wert: plaetzeGesamt },
    { label: "Belegte Köpfe (Ende)", wert: koepfeEnde },
    { label: "Nächte", wert: naechte },
    { label: "Auslastung", wert: plaetzeGesamt && tage.length ? Math.round(100 * naechte / (plaetzeGesamt * tage.length)) + " %" : "—" },
    { label: "Kosten laut Verträgen", wert: euro(kostenSoll) },
    { label: "Bezahlt", wert: euro(bezahlt) },
    { label: "Zahlungen überfällig", wert: ueberfaellig },
    { label: "Verträge enden", wert: endend, sub: `binnen ${VERTRAG_WARNUNG_TAGE} Tagen` },
  ];
  // S114-3 : les tetes se comptent sur les maisons MONTREES.
  const koepfeGesamtAm = (t) => gezeigt.reduce((s, u) => { try { return s + (Number(koepfeAm(u, new Date(t + "T12:00:00"), zuordnungen)) || 0); } catch { return s; } }, 0);
  // S114-4 : et les paiements en retard, sur les paiements DE CES maisons.
  // Deux fautes dans une ligne : aucun fokus, et surtout `dat(z,"faelligAm")`
  // rend "" quand la date manque — or `"" < spanne.von` est VRAI, donc un
  // paiement SANS ECHEANCE comptait comme en retard a l'ouverture. Une
  // echeance absente n'est pas une echeance depassee : elle est absente.
  const gezeigteIds = new Set(gezeigt.map((u) => u.id));
  buch.eroeffnung = [
    { posten: "Belegte Köpfe", anfang: koepfeGesamtAm(spanne.von), ende: koepfeGesamtAm(spanne.bis <= stichtag ? spanne.bis : stichtag) },
    { posten: "Zahlungen überfällig",
      anfang: geplant.filter((z) => {
        if (!gezeigteIds.has(z.unterkunftId)) return false;
        const f = dat(z, "faelligAm");
        return !!f && f < spanne.von && !/bezahlt/i.test(String(z.status))
          && !(z.betragSoll > 0 && z.betragIst >= z.betragSoll);
      }).length,
      ende: ueberfaellig },
  ];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: UK_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [] };
}
