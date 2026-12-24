// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — EINE ANFRAGE FÜR MEHRERE TAGE : NUR DIE AUSGEFALLENEN FAHRTEN ZURÜCKFORDERN.
//  Schlüssel `kraftstoff:teil_rueckforderung_1224` (AUS). Fiche : docs/schalter/kraftstoff-teil-rueckforderung-1224.md.
//
//  Bisher zählte nur der erste Tag : fällt er aus, werden 60 € statt 20 € gefordert ; fällt ein anderer aus, nichts.
//  AN : Anteil = freigegebener Betrag × ausgefallene Fahrten / freigegebene Fahrten, auf den Cent, aus der SUMME aller
//  ausgefallenen Fahrten gerechnet (so geht der letzte Cent auf). Was als Beleg-Differenz schon am Konto steht, zählt mit.
//  Der Server erlaubt je Anfrage EINE Rückforderung (20261113432930) : ein später ausgefallener Tag wächst in derselben
//  Zeile weiter. `teilFahrten` = schon geforderte Fahrten, `teilGefordert` = Summe, `teilErledigt` = schon bezahlte Teile.
//  Eine Person im Büro bestätigt, wie bisher. Bank : __tests__/paie-1224-teil-rueckforderung.test.js
// ============================================================
import { euro } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { fahrtenFreigegebenDer, istGenehmigt, rueckzahlungsFaelle, rund2, verbuchteBelegDifferenz, wegeSumme } from "./logic.js";

export const TEIL_RUECKFORDERUNG_SCHALTER = "kraftstoff:teil_rueckforderung_1224";
export const teilAn = () => { try { return schalterAn(TEIL_RUECKFORDERUNG_SCHALTER) === true; } catch { return false; } };

const zaehlt = (r) => !!r && r.status !== "storniert";
export const teilZeile = (S, anfrageId) => ((S && S.rueckzahlungen) || []).find((r) => zaehlt(r) && r.anfrageId === anfrageId) || null;

/** Was für die ausgefallenen Fahrten `ids` noch zu fordern ist. `rz` = die Rückforderung dieser Anfrage, oder null. */
export function teilForderung(a, beleg, ids, rz = null) {
  const alle = fahrtenFreigegebenDer(a), alt = new Set((rz && rz.teilFahrten) || []);
  const neu = alle.filter((f) => (ids || []).includes(f.schichtId) && !alt.has(f.schichtId));
  const basis = +a.betragFreigegeben, gesamt = wegeSumme(alle);
  if (!neu.length || !(basis > 0) || !gesamt) return { betrag: 0, neu: [], text: "" };
  const weg = alle.filter((f) => alt.has(f.schichtId) || neu.includes(f));
  const betrag = rund2(rund2(basis * wegeSumme(weg) / gesamt) + verbuchteBelegDifferenz(beleg) - ((rz && +rz.teilGefordert) || 0));
  return { betrag: Math.max(0, betrag), neu: neu.map((f) => f.schichtId),
    text: `${wegeSumme(neu)} von ${gesamt} Fahrten${neu.some((f) => f.tagLabel) ? `: ${neu.map((f) => f.tagLabel).filter(Boolean).join(", ")}` : ""}` };
}

/** Die Fälle, AN : je Fahrt dieselbe Prüfung wie heute (rueckzahlungsFaelle), dann EIN Fall je Anfrage mit dem Anteil. */
export function teilFaelle({ anfragen = [], weeks = [], rueckzahlungen = [], durchfuehrungNicht = null } = {}) {
  const einzeln = (a) => rueckzahlungsFaelle({ anfragen: [a], weeks, durchfuehrungNicht })[0] || null;
  const out = [];
  for (const a of anfragen || []) {
    if (!a) continue;
    const rz = teilZeile({ rueckzahlungen }, a.id);
    if (!Array.isArray(a.fahrten) || !a.fahrten.length) { const f = rz ? null : einzeln(a); if (f) out.push(f); continue; }   // eine Fahrt : wie heute
    if (!istGenehmigt(a.status) || (rz && (!rz.teilFahrten || rz.status === "ausnahme"))) continue;
    const weg = fahrtenFreigegebenDer(a).map((f) => [f.schichtId, einzeln({ ...a, schichtId: f.schichtId, beleg: null })]).filter(([, f]) => f);
    const t = teilForderung(a, a.beleg, weg.map(([id]) => id), rz);
    if (!(t.betrag > 0)) continue;
    const grund = weg.find(([id]) => t.neu.includes(id))[1];
    out.push({ ...grund, anfrage: a, betrag: t.betrag, teil: { fahrten: t.neu, text: t.text, weitere: !!rz } });
  }
  return out;
}

/** Was die Schirme fragen : AUS = rueckzahlungsFaelle von heute, unverändert. */
export const faelleHeute = (args) => (teilAn() ? teilFaelle(args) : rueckzahlungsFaelle(args));

/** Fehlendes Geld : bei einer Teil-Forderung nur der offene Teil, nie der ganze Vorschuss ; null = keine Teil-Forderung. */
export function teilOffenerBetrag(S, anfrageId) {
  const rz = teilZeile(S, anfrageId);
  return !rz || !rz.teilFahrten ? null : rz.status === "offen" ? rund2(+rz.betrag || 0) : 0;
}

/** Die Felder einer neuen Teil-Forderung (auch für die Ausnahme). */
export const teilFelder = (t) => ({ teilFahrten: t.neu, teilGefordert: t.betrag });

/** Die Porte, in der Reihe von state:fuelreq. H = Werkzeuge aus repository.js (wie ausnahmeZuruecknehmen.js). */
export async function teilAnfordern({ S, a, args, H }) {
  const { fahrten, betrag, grund, maId, maName, bearbeiter } = args;
  if (!istGenehmigt(a.status)) throw new Error("Rückzahlung nur für eine genehmigte Anfrage");
  const rz = teilZeile(S, a.id);
  if (rz && (!rz.teilFahrten || rz.status === "ausnahme")) throw new Error("Rückzahlung bereits angefordert");
  if (rz && H.alsSchuld(S, a.id)) throw new Error("Ein Teil ist schon als fehlendes Geld gebucht. Bitte zuerst beim Tankbeleg „Buchung zurücknehmen“ und die Rückzahlung wieder öffnen, dann diese Fahrt anfordern.");
  const tx = S.transaktionen.find((t) => t.anfrageId === a.id), beleg = tx && S.belege.find((b) => b.transaktionId === tx.id && !b.geloescht);
  const t = teilForderung(a, beleg || null, fahrten, rz);
  if (!(t.betrag > 0)) throw new Error("Diese Fahrten sind schon angefordert. Es ist nichts mehr offen.");
  if (rund2(+betrag) !== t.betrag) throw new Error(`Der Betrag hat sich geändert (jetzt ${euro(t.betrag)}). Bitte neu laden und noch einmal prüfen.`);
  const jetzt = new Date().toISOString(), text = `${H.clean(grund) || "Schicht entfallen"} (${t.text})`;
  const neu = !rz
    ? { id: H.uid(), anfrageId: a.id, maId: maId || a.maId || null, maName: maName || a.name || null, betrag: t.betrag, grund: text, status: "offen", createdAt: jetzt, wer: bearbeiter || null, ...teilFelder(t) }
    : { ...rz, status: "offen", betrag: rz.status === "offen" ? rund2(+rz.betrag + t.betrag) : t.betrag, grund: rz.status === "offen" ? `${rz.grund} + ${text}` : text,
      teilFahrten: [...rz.teilFahrten, ...t.neu], teilGefordert: rund2((+rz.teilGefordert || 0) + t.betrag),
      ...(rz.status === "erledigt" ? { erledigtArt: null, erledigtAm: null, lohnabzugId: null,
        teilErledigt: [...(rz.teilErledigt || []), { betrag: rz.betrag, grund: rz.grund, art: rz.erledigtArt || null, am: rz.erledigtAm || null, lohnabzugId: rz.lohnabzugId || null }] } : {}),
      revisionen: [...(rz.revisionen || []), { id: H.uid(), aktion: "teil_dazu", vorher: rz.status, nachher: "offen", betragAlt: rz.betrag, betragDazu: t.betrag, fahrten: t.neu, akteur: bearbeiter || null, ts: jetzt }] };
  await H.sSet(H.KEY, { ...S, rueckzahlungen: rz ? S.rueckzahlungen.map((r) => (r === rz ? neu : r)) : [...(S.rueckzahlungen || []), neu] });
  if (neu.maId) await H.melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung", prioritaet: "kritisch", id: "ks-rueckzahlung:" + a.id,
    titel: "Kraftstoff zurückzahlen", text: `${euro(neu.betrag)} — ${neu.grund}. Bitte zurückzahlen oder mit dem Kraftstoff-Manager klären.`, ziel: { tab: "antr", bereich: "kraftstoff" } });
  await H.glockenWeg(S, a.id);
  await H.logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_angefordert", ref: neu.id, vorher: rz ? rz.status : null, nachher: "offen",
    details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(t.betrag), offenJetzt: euro(neu.betrag), anfrage: a.id, grund: text, fahrten: t.neu, wer: bearbeiter || null } });
  return neu;
}
