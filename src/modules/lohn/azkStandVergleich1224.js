// A5 (24.12.2026) — die Regel « AZK weicht mehr als 20 Stunden ab » (pruefassistent.js ⑥) bekommt ihre zwei Zahlen.
// Der Stand der App gegen sich selbst wäre immer gleich. Unabhängig ist nur, was ein Mensch EINGETRAGEN hat : der Vormonat von Hand (`state:nachweis`)
// oder der Startsaldo dieses Monats (`state:azkeinstellungen`). Dagegen steht, was die Kette OHNE diesen Eintrag rechnet, mit derselben Funktion wie
// der Lohn-Monat (azkVormonatAuto) : Stand davor + gearbeitet und bezahlt − geschuldet − aus dem Konto bezahlt. Keine neue Rechenregel.
// Ein Startsaldo ohne jede Geschichte in der App (Übernahme aus dem alten Programm) hat keinen gerechneten Stand : kein Vergleich, keine falsche Meldung.
import { azkVormonatAuto, azkMerkKey, istBueroKategorie } from "./nachweis.js";
import { azkEinstellungenFuer, azkStartpunkte } from "./azkEinstellungenRegel.js";
import { einsaetzeJeName } from "./azkAuszahlungMonat.js";
import { lohnFicheSchluessel, lohnGruppeResolver, trenntVonAusgetretenen } from "./lohnGruppeMaId.js";
import { namensSchluessel } from "../../lib/format.js"; import { schichtTag } from "./pruefassistent.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const ohneStart = (l, monat) => l.map((e) => { if (!e || e.ab !== monat || !e.werte || !("startSaldo" in e.werte)) return e; const { startSaldo, ...werte } = e.werte; void startSaldo; return { ...e, werte }; });

/** → { je: Map(maId → { eingetragen, gerechnet }), eingetragen: Personen mit einem Eintrag, ohneGeschichte: davon ohne gerechneten Stand } */
export function azkStandVergleich({ monat, sd, einsaetze = [], kategorienJeMaFuer = () => new Map(), ist = {}, befund = null, azkEinstellungen = [], azkKorrekturen = [], merk = {} } = {}) {
  const je = new Map(); let eingetragen = 0, ohneGeschichte = 0; const aus = () => ({ je, eingetragen, ohneGeschichte }); if (!monat) return aus();
  const M = merk || {}, alle = Array.isArray(azkEinstellungen) ? azkEinstellungen : []; let jeName = null; const G = lohnGruppeResolver(sd);
  for (const ma of (sd && sd.mitarbeiter) || []) {
    if (!ma || !ma.id || !ma.name) continue;
    const k = azkMerkKey(ma.id, monat, "baustelle"), hand = M[k], ein = azkEinstellungenFuer(alle, { maId: ma.id, bereich: "baustelle" }), start = azkStartpunkte(ein, ma.id).get(monat);
    const wert = hand && hand.azkVormonat != null ? hand.azkVormonat : start ? start.wert : null; if (wert == null) continue; eingetragen += 1;
    jeName = jeName || einsaetzeJeName(einsaetze); const key = G ? lohnFicheSchluessel(sd, ma) : namensSchluessel(ma.name), gk = G && key[0] === "#" ? G.name(key) : null;   // dieselbe Akte wie im Monatsentscheid
    const seine = gk ? (jeName.get(namensSchluessel(ma.name)) || []).filter((e) => G.einsatz(e).key === gk.key) : (jeName.get(key) || []).filter((G && trenntVonAusgetretenen(sd, ma)) || (() => true));
    const { [k]: weg, ...ohneHand } = M; void weg; const einOhne = ohneStart(ein, monat), kor = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((x) => x && String(x.maId) === String(ma.id) && x.bereich !== "buero");
    const davor = (m) => !!m && String(m).slice(0, 7) < monat;
    if (!seine.some((e) => e.date && davor(schichtTag(e.date))) && !Object.keys(ohneHand).some((x) => { const t = x.split("|"); return t.length === 2 && t[0] === String(ma.id) && davor(t[1]); }) && ![...azkStartpunkte(einOhne, ma.id).keys()].some(davor) && !kor.some((x) => !x.zurueckgenommen && davor(x.monat))) { ohneGeschichte += 1; continue; }
    const kategorienVon = (m) => { const c = kategorienJeMaFuer(m); return ((c instanceof Map ? c.get(key) : null) || []).filter((x) => !istBueroKategorie(x)); };
    je.set(String(ma.id), { name: ma.name, eingetragen: R2(wert), gerechnet: R2(azkVormonatAuto({ monat, name: ma.name, sd: gk ? gk.sd : sd, einsaetze: seine, kategorienVon, merk: ohneHand, maId: ma.id, ist, befund, bereich: "baustelle", azkKorrekturen: kor, azkEinstellungen: einOhne })) });
  }
  return aus();
}
/** Der Satz im Prüfassistenten, wenn es nichts zu vergleichen gibt. `""` : es wurde verglichen, oder nicht gelesen. */
export const azkVergleichSatz = (v) => (!v || v.je.size ? "" : v.eingetragen ? "Arbeitszeitkonto: Der eingetragene Stand ist der erste in der App. Es gibt noch keinen gerechneten Stand zum Vergleichen." : "Arbeitszeitkonto: Für diesen Monat hat niemand einen Stand von Hand eingetragen. Es gibt nichts zu vergleichen.");
