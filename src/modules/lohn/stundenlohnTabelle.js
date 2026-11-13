// ============================================================
//  30.10.2026 · K3-KOLL-LOHN (Paket W2-b / Bereich 17, Leitstand-3) —
//  17-H1 und 17-M6 : DIE ALTE STUNDENLOHN-TABELLE SCHREIBT NICHT MEHR RÜCKWIRKEND,
//  UND NICHT MEHR BEI JEDEM TASTENDRUCK.
//
//  17-H1 (Business-Audit 17, hoch). Die Tabelle « Stundenlöhne » (App.jsx
//  `LohnSaetze`, `setLohnSatz` / `setMaZusatz`) schrieb `sd.loehne` direkt,
//  ohne Datum und ohne Monatssperre. `sdZumTag` rechnet ohne datierte Version
//  davor auch VERGANGENE und GESCHLOSSENE Monate mit dem Grundbestand : ein
//  Grundlohn 15 → 16,50 am 30.10. änderte den schon gezahlten September —
//  Lohn-Monat, CSV und DATEV, nur der Abschluss sagte rot « verändert ».
//
//  DIE REGEL (LUECKEN-STAND K3-FIX-SATZ-GUELTIG : « nur noch als datierte
//  Kondition, kein Rückwirken ») :
//   · Würde die Änderung des Grundbestands einen GESCHLOSSENEN Monat treffen
//     (für diesen Satz gibt es vor diesem Monat keine datierte Version), oder
//     gilt heute schon eine datierte Version (dann änderte der Grundbestand
//     heute nichts), geht die Änderung als DATIERTE KONDITION durch die Porte
//     `lohnRepository.konditionenSetzen` — mit Recht, Monatssperre, Verlauf und
//     Glocke. Gültig ab : der erste Tag nach dem letzten geschlossenen Monat,
//     oder die heute geltende Version, wenn sie später liegt.
//   · Sonst (kein geschlossener Monat betroffen, keine Version) bleibt alles
//     wie bisher : der Grundbestand wird geschrieben.
//   · Ein Satz LEEREN, der einen geschlossenen Monat trägt, lässt sich nicht
//     datieren (eine Kondition hat immer einen Wert) : er wird abgelehnt und
//     die Ablehnung sagt es.
//
//  17-M6 (Egress). `TarifFeld` hält den Entwurf, solange das Feld den Fokus
//  hat ; die Tabelle schreibt jetzt beim VERLASSEN des Feldes (`beimVerlassen`)
//  und nur, wenn sich der Wert geändert hat — nicht mehr bei jedem Zeichen.
// ============================================================
import { tt } from "../../i18n.js";
import { konditionSchluessel, konditionTag } from "./konditionen.js";
import { sdZumTag } from "../../lib/lohn.js";

const monatVon = (tag) => String(tag || "").slice(0, 7);
const ersterTagNach = (monat) => {
  const [j, m] = monat.split("-").map(Number);
  return m === 12 ? `${j + 1}-01-01` : `${j}-${String(m + 1).padStart(2, "0")}-01`;
};

/** Die geschlossenen Monate : Baustellen-Abschluss (`state:monatsabschluss`,
 *  status « geschlossen ») und Büro-Abschluss (`state:bueroabschluss`, alles
 *  außer « offen »). Im Zweifel geschlossen — wie `geschlosseneFuerBueroMa`. */
export function geschlosseneMonate(bau, buero) {
  const zu = new Set();
  for (const [m, r] of Object.entries(bau || {})) if (r && r.status === "geschlossen" && /^\d{4}-\d{2}$/.test(m)) zu.add(m);
  for (const [m, r] of Object.entries(buero || {})) if (r && r.status !== "offen" && /^\d{4}-\d{2}$/.test(m)) zu.add(m);
  return [...zu].sort();
}

/** Das Feld der alten Tabelle → die Art der Kondition. `std` ist der Grundlohn,
 *  `zusatz:<code>` ein eigener Funktions-Zusatz, jeder andere Schlüssel ein
 *  fester Stundensatz der Funktion. */
export function konditionFuerFeld(maId, feld) {
  const f = String(feld || "");
  if (f === "std") return { art: "grundlohn", mitarbeiterId: maId };
  if (f.startsWith("zusatz:")) return { art: "zusatz", mitarbeiterId: maId, schluessel: f.slice(7) };
  return { art: "fest", mitarbeiterId: maId, schluessel: f };
}

/** 17-H1 — DIE ENTSCHEIDUNG, rein. `{ weg: "stammdaten" }` oder
 *  `{ weg: "kondition", gueltigAb }`. */
export function stundenlohnWeg(arg) { const { geschlossenGetroffen: _g, ...r } = stundenlohnWegMitGrund(arg); void _g; return r; } /* L13 : forme publique d'avant (bancs 17-H1) */ function stundenlohnWegMitGrund({ konditionen, geschlossen, maId, feld, heute }) {
  const tag = konditionTag(heute == null ? new Date() : heute);
  const schluessel = konditionSchluessel(konditionFuerFeld(maId, feld));
  const reihe = (Array.isArray(konditionen) ? konditionen : [])
    .filter((k) => k && !k.zurueckgenommen && konditionSchluessel(k) === schluessel && /^\d{4}-\d{2}-\d{2}$/.test(String(k.gueltigAb || "")))
    .map((k) => String(k.gueltigAb)).sort();
  const zu = (Array.isArray(geschlossen) ? geschlossen : []).filter((m) => /^\d{4}-\d{2}$/.test(m)).sort();
  const erste = reihe[0] || null;
  // Der Grundbestand gilt in einem Monat, wenn die erste Version NACH seinem ersten Tag beginnt
  // (eine Version ab dem 15. lässt den 1.–14. auf dem Grundbestand).
  const getroffen = zu.some((m) => !erste || erste > `${m}-01`);
  const heuteVersion = reihe.filter((g) => g <= tag).pop() || null;
  if (!getroffen && !heuteVersion) return { weg: "stammdaten" };
  const abOffen = zu.length ? ersterTagNach(zu[zu.length - 1]) : null;
  const kandidaten = [abOffen, heuteVersion].filter(Boolean).sort();
  return { weg: "kondition", gueltigAb: kandidaten[kandidaten.length - 1] || `${monatVon(tag)}-01`, geschlossenGetroffen: getroffen };   // L13 : le refus de « leeren » dit sa VRAIE raison
}

/** Die heute geltenden Stammdaten — was die Tabelle ANZEIGT. Ohne datierte
 *  Versionen gibt `sdZumTag` dasselbe Objekt zurück : nichts ändert sich. */
export function stammdatenHeute(sd) {
  return sdZumTag(sd, konditionTag(new Date())) || sd;
}

export const LEEREN_GESCHLOSSEN_TEXT =
  "Dieser Satz gilt in einem geschlossenen Monat — leeren geht nicht rückwirkend. Unter „Konditionen mit Gültig-ab“ einen neuen Satz ab einem offenen Monat eintragen."; export const LEEREN_DATIERT_TEXT = "Dieser Satz ist eine datierte Kondition — leeren geht hier nicht. Unter „Konditionen mit Gültig-ab“ die Version zurücknehmen oder einen neuen Satz eintragen.";   // L13 (M1.ba-03b) : aucun mois clos touché

/** 17-H1 — der Schreibweg der alten Tabelle. `basis()` ist das Schreiben wie
 *  bisher (Grundbestand) ; `lesen` und `konditionSetzen` sind die Porten
 *  (eingespritzt, damit der Banc ohne Netz spielt). */
export async function stundenlohnSetzen({ maId, feld, wert, basis, lesen, konditionSetzen, drole, heute }) {
  const { konditionen, bau, buero } = await lesen();
  const weg = stundenlohnWegMitGrund({ konditionen, geschlossen: geschlosseneMonate(bau, buero), maId, feld, heute });
  { const r0 = String(wert == null ? "" : wert).trim(); if (r0 !== "") { const z0 = Number(r0.replace(",", ".")); if (!Number.isFinite(z0)) throw new Error(tt("Kein gültiger Betrag")); if (z0 < 0) throw new Error(tt("Ein Stundensatz ist nie negativ")); } } if (weg.weg === "stammdaten") { await basis(); return weg; }
  const roh = String(wert == null ? "" : wert).trim();
  if (roh === "") throw new Error(tt(weg.geschlossenGetroffen === false ? LEEREN_DATIERT_TEXT : LEEREN_GESCHLOSSEN_TEXT));   // L13 (M1.ba-03b) : « geschlossener Monat » seulement quand un mois clos est touché
  const zahl = Number(roh.replace(",", "."));
  if (!Number.isFinite(zahl)) throw new Error(tt("Kein gültiger Betrag"));
  await konditionSetzen({ kondition: { ...konditionFuerFeld(maId, feld), wert: zahl, gueltigAb: weg.gueltigAb }, drole });
  { const { geschlossenGetroffen: _g2, ...wegOhne } = weg; void _g2; return wegOhne; }   // L13 : la forme rendue reste celle d avant
}

/** 17-M6 — schreibt beim Verlassen des Feldes, und nur bei einer Änderung.
 *  Nimmt die Journal-Spur mit : `spurVon` liefert `spur(...)` (onFocus/onBlur)
 *  und wird erst IM Ereignis gerufen, nie beim Rendern (die Spur hält einen ref). */
export function beimVerlassen(spurVon, schreiben) {
  const sp = () => (typeof spurVon === "function" ? spurVon() : spurVon) || {};
  let start = null;
  return {
    onFocus: (e) => { start = e && e.target ? e.target.value : null; const s = sp(); if (s.onFocus) s.onFocus(e); },
    onBlur: (e) => { const s = sp(); if (s.onBlur) s.onBlur(e); const v = e && e.target ? e.target.value : null; if (v !== start) schreiben(v); start = null; } };
}

/** Die verdrahtete Fassung für den Schirm (App.jsx `LohnSaetze`) : liest
 *  Konditionen und Abschlüsse, schreibt über `lohnRepository.konditionenSetzen`
 *  (Recht, Sperre, Verlauf, Glocke) oder wie bisher über `basis`. Eine
 *  Ablehnung wird gezeigt, nie verschluckt. */
export async function stundenlohnAlteTabelle({ maId, feld, wert, basis }) {
  const marke = wartendSetzen(maId, feld, wert);   // P059-6 : la saisie reste visible tant que l'écriture court
  try {
    const [{ lohnRepository }, { abschlussRepository }, { sGet }, { verlaufAkteur }] = await Promise.all([
      import("./repository.js"), import("../abschluss/repository.js"), import("../../lib/storage.js"), import("../../lib/verlauf.js")]);
    return await stundenlohnSetzen({ maId, feld, wert, basis,
      drole: (verlaufAkteur() || {}).drole || null,
      lesen: async () => ({ konditionen: await lohnRepository.konditionen(), bau: await abschlussRepository.list(),
        buero: await sGet("state:bueroabschluss", {}) }),
      konditionSetzen: (a) => lohnRepository.konditionenSetzen(a) });
  } catch (e) {
    wartendLoesen(maId, feld, marke);   // refusé : le champ rend la valeur du magasin AVANT la boîte
    const { frage } = await import("../../lib/frage.js");
    await frage({ titel: tt("Stundenlohn nicht gespeichert"), text: String((e && e.message) || e), okLabel: tt("OK") });
    return null;
  } finally { wartendLoesen(maId, feld, marke); }
}

// ============================================================
//  P059-6 (11.11.2026) — LA SAISIE EN ATTENTE D'UN STUNDENLOHN.
//
//  Mesuré au téléphone, réseau coupé : Grundlohn 16 → « 15,5 », Tab — le
//  champ revenait aussitôt à « 16 » et y restait pendant toute la coupure,
//  rien ne disait « wartet » ; au retour du réseau 15,5 était bien écrit.
//  `stundenlohnAlteTabelle` attend `lesen()` (Konditionen + Abschlüsse, au
//  réseau) AVANT d'écrire, et le champ contrôlé reprend la valeur du magasin.
//
//  La porte des mois clos n'est PAS contournée : rien n'est posé dans le
//  magasin avant `lesen()`. Seul l'ÉCRAN se souvient de la saisie tant que
//  l'écriture court (`StundenlohnFeld` la montre, avec « ⏳ wird gesendet »
//  quand il n'y a pas de réseau) ; à la fin — écrite ou refusée — la marque
//  tombe et le champ redit le magasin.
// ============================================================
const WARTEND = new Map();
const WARTEND_HOERER = new Set();
const wartendSchluessel = (maId, feld) => `${maId}|${feld}`;
const ohneNetz = () => typeof navigator !== "undefined" && navigator.onLine === false;
const wartendMelden = () => { for (const f of [...WARTEND_HOERER]) { try { f(); } catch { /* un auditeur ne bloque jamais une écriture */ } } };
function wartendSetzen(maId, feld, wert) {
  const marke = { wert: String(wert == null ? "" : wert), ohneNetz: ohneNetz() };
  WARTEND.set(wartendSchluessel(maId, feld), marke);
  wartendMelden();
  return marke;
}
function wartendLoesen(maId, feld, marke) {
  const k = wartendSchluessel(maId, feld);
  if (WARTEND.get(k) !== marke) return;   // une saisie plus récente du même champ garde sa marque
  WARTEND.delete(k);
  wartendMelden();
}
/** `{ wert, ohneNetz }` tant qu'une écriture de ce champ court ; sinon `undefined`. */
export function stundenlohnWartend(maId, feld) { return WARTEND.get(wartendSchluessel(maId, feld)); }
/** Abonnement (forme `useSyncExternalStore`) : rend la fonction de désabonnement. */
export function stundenlohnWartendAbo(f) { WARTEND_HOERER.add(f); return () => { WARTEND_HOERER.delete(f); }; }
export const STUNDENLOHN_WARTET_TEXT = "wird gesendet";
