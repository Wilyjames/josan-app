// ============================================================
//  HF-TEXTE (14.12.2026) — clé hotfix:texte_1214 : Leitstand › Lage, deux retouches demandées par la propriétaire.
//  A) « Kette der Stunde » (ketteReste1214/KetteResteKarte.jsx, kettePremium/VertragListe.jsx) :
//     les fonctions passent à la ligne (jamais « … »), la valeur reste à droite ; le titre de section prend la taille
//     de titre de carte du kit, le projet devient sous-titre ; les blocs ne s'étirent plus à la même hauteur.
//  B) « Tempo des Regelkreises » (conceptReste/PremiumReste.jsx, leitstandPremium/TotzeitKlar.jsx, q6/Beobachter.jsx) :
//     une seule unité par ligne de Totzeit (Tage dès qu'une durée de la ligne atteint 48 Std.) ; chiffres à la taille
//     de valeur du kit, en encre — la couleur d'alerte ne reste qu'au « über Grenze » ; la section devient une carte
//     comme les autres sections de la Lage.
//  C) Consigne de la propriétaire (15.12) : « des mots compréhensibles dans les tuiles » — un chiffre + une phrase courte
//     qu'un chef de chantier comprend sans formation : ni Glied, ni Totzeit, ni Lücke, ni Soll sans contexte ; unités en
//     toutes lettres, arrondis lisibles, sigles de fonction avec leur nom. Rien sur la paie. Liste : travail/HF-TEXTE/tuiles-1214.md.
//  AUS : rien n'est injecté, lw() rend le texte d'hier, einheitZeile/totzeitWorte ne sont pas appelées — l'écran d'hier
//  au caractère près. Jetons --tbd-* seulement.
// ============================================================
import { hfTexteAn } from "../../../lib/hotfixTexte1214.js";
import { funktionsName } from "../../../lib/funktionen.js"; import { zahlenAn } from "../../../lib/hotfixZahlen1215.js";   /* Z 15.12 hotfix:zahlen_1215 : les heures gardent leur décimale (AUS : arrondi d'hier) */

const H = "html[data-hf-texte-1214]";
const K = `${H} [data-anker="zwilling.leitstand.kette-reste"]`;
const T = `${H} [data-anker="zwilling.kette.reste"]`;

/** L'unité d'une ligne de Totzeit : Tage dès que la limite OU une durée affichée de la ligne atteint 48 Std. */
export function einheitZeile(t) {
  const werte = t ? [t.grenzeH, t.gemessen ? t.medianH : null, t.gemessen ? t.p90H : null, t.wartend ? t.aeltesteWartendH : null] : [];
  return werte.some((x) => x != null && Number.isFinite(+x) && +x >= 48) ? "tage" : "std";
}

export const KETTE_CSS = `
${K} .zkr4-raster{align-items:start}
${K} .zkr4-block h4,${K} .kvl h4{font-size:var(--tbd-t-md);font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--tbd-ink)}
${K} .kvl-kopf>span{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
${K} .kvl-kopf>b{font-size:var(--tbd-t-sm)}
${K} .kvl-kopf,${K} .kvl-posten li{grid-template-columns:minmax(min(10em,55%),1fr) auto} ${K} .kvl-kopf>span,${K} .kvl-posten li>span{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:break-word}
${K} .kvl-kopf>b,${K} .kvl-posten b{justify-self:end;text-align:end;white-space:normal;max-width:13rem}
@media (max-width:40rem){${K} .kvl-kopf>b,${K} .kvl-posten b{max-width:none}}
`;

export const TEMPO_CSS = `
${H} .zpl>[data-anker="zwilling.kette.reste"]{gap:var(--tbd-s4);margin:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
@container zpl (max-width:32.5rem){${H} .zpl>[data-anker="zwilling.kette.reste"]{padding:var(--tbd-s4)}}
${H} .zpl>[data-anker="zwilling.kette.reste"]>h3{font-size:var(--tbd-t-lg);font-weight:750;letter-spacing:-.01em;color:var(--tbd-ink)}
${T} .zcp-trend>strong{font-size:var(--tbd-t-md);font-weight:700;line-height:1.3}
${T} .zcp-tz strong,${T} .zbo li strong{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
${T} .zcp-tz li[data-beobachter] strong{color:var(--tbd-ink)}
${T} .zcp-tz>li[data-beobachter]{border-color:var(--tbd-line-weich)}
${T} .zbo li b,${T} .zcp-tz b{overflow-wrap:break-word}
${T} .zbo li strong{white-space:normal;text-align:end}
@container zpl (max-width:32.5rem){${T} .zbo li{grid-template-columns:minmax(0,1fr)}${T} .zbo li strong{text-align:start}}
${T} .zcp-tz strong[data-leer],${T} .zbo li strong[data-leer]{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
`;

/** Les mots des tuiles Kette der Stunde / Tempo : texte d'hier → texte clair (AN seulement). */
export const LAGE_WORT = Object.freeze({
  // Kette der Stunde
  "Ampel, Vertrag, LN-Schritte und Quellen": "Wo die Stunden stehen: vom Auftrag bis zum Nachweis",
  "Glieder gegen Soll": "Jeder Schritt im Vergleich zum Ziel",
  "Soll": "Ziel",
  "Nicht gemessen": "Noch ohne Zahlen",
  "Noch kein Glied gegen ein Soll gemessen.": "Noch kein Schritt mit Zahlen.",
  "Grün: im Soll · Orange: knapp darunter · Rot: unter Soll.": "Grün: Ziel erreicht · Orange: knapp darunter · Rot: deutlich darunter.",
  "Gemessen wie die Kette der Stunde": "Zeitraum",
  "Soll je Projekt und Funktion": "Beauftragte Stunden je Projekt und Funktion",
  "Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.": "Keine beauftragten Stunden gefunden — gezählt wird nach dem Wochenplan.",
  "LN-Schritte": "Leistungsnachweise: wo sie stehen",
  "Ohne LN-Dokument": "Noch ohne Leistungsnachweis",
  "Für diesen Zeitraum ist hier noch nichts erfasst.": "Für diesen Zeitraum ist noch nichts eingetragen.",
  "Die LN-Schritte sind nicht gemessen.": "Zu den Leistungsnachweisen gibt es noch keine Zahlen.",
  "Quelle": "Daten aus",
  "Quelle und Stand je Glied": "Woher die Zahlen kommen",
  "nicht gemessen": "noch keine Zahlen",
  "Messung veraltet": "Zahlen veraltet",
  "keine sichere Zahl, bis neu gemessen wird.": "keine sichere Zahl, bis neue Daten kommen.",
  "veraltet": "veraltet",
  "Der Wochenplan ist nicht gelesen — Vertrag, LN-Schritte und Quellen erscheinen, sobald er da ist.": "Der Wochenplan ist noch nicht geladen — die Zahlen erscheinen, sobald er da ist.",
  "geplant": "geplant",
  "Funktionen ohne Soll": "Funktionen ohne beauftragte Stunden",
  "Anteilig nach Arbeitstagen des Projektzeitraums im gemessenen Zeitraum — geschätzt. Projekte ohne Soll zählen mit dem Wochenplan.": "Anteilig nach Arbeitstagen im Zeitraum (geschätzt). Projekte ohne beauftragte Stunden zählen nach dem Wochenplan.",
  "Über dem Soll geplant": "Mehr geplant als beauftragt",
  "kein Verlust, aber mehr als beauftragt.": "kein Verlust, aber mehr als bestellt.",
  "Noch nicht nachgewiesen — aus der LN-Prüfung": "Noch ohne Leistungsnachweis — laut Prüfung",
  "Ohne Meldung der Assistenten": "Ohne Hinweis",
  "Zuständig: LN-Management. Die Meldungen erklären die offenen Stunden — sie ändern weder Ist noch Verlust.": "Zuständig: LN-Management. Die Hinweise erklären die offenen Stunden — sie ändern keine Zahl.",
  // Tempo des Regelkreises
  "Tempo des Regelkreises": "Wie schnell es vorangeht",
  "Tendenz der Lücke": "Fehlende Stunden im Vergleich zur Vorwoche",
  "Lücke wächst": "Es fehlen mehr Stunden als letzte Woche",
  "Lücke schrumpft": "Es fehlen weniger Stunden als letzte Woche",
  "Lücke gleichbleibend": "Es fehlen gleich viele Stunden wie letzte Woche",
  "Noch keine Tendenz": "Noch kein Vergleich möglich",
  "Lücke je Woche": "Fehlende Stunden je Woche",
  "Prognose nächste Woche": "Erwarteter fehlender Anteil nächste Woche",
  "Erst ab zwei gemessenen Wochen.": "Erst ab zwei Wochen mit Zahlen.",
  "Festgestellte Lücke; was noch nicht erfasst ist, zählt nicht.": "Gezählt wird nur, was schon bestätigt ist.",
  "Totzeit je Regelkreis": "Wartezeiten",
  "Totzeit noch nicht messbar: Durchführung und Leistungsnachweise sind nicht gelesen. Es wird nichts angenommen.": "Wartezeiten noch nicht bekannt: Durchführung und Leistungsnachweise sind nicht geladen. Es wird nichts angenommen.",
  "Über der Grenze trägt die Schätzung die Schleife, bis die Messung eintrifft.": "Dauert es länger als erlaubt, wird geschätzt, bis die echten Zahlen da sind.",
  "Beobachter — geschätzter Ist-Stand": "Geschätzter Stand, solange Zahlen fehlen",
  "Durchgeführt": "Geleistete Stunden",
  "Leistungsnachweis eingegangen": "Stunden mit Leistungsnachweis",
  "keine Schätzung": "keine Schätzung möglich",
  "Durchführung auf diesem Gerät nicht gelesen": "Durchführung auf diesem Gerät nicht geladen",
  "untere Grenze aus eingegangenen Leistungsnachweisen": "mindestens so viel laut Leistungsnachweisen",
  "höchstens": "höchstens",
  "noch in der Totzeit": "noch in der Wartezeit",
  "die Totzeit ist noch nicht gemessen — ohne sie keine Schätzung": "die Wartezeit ist noch nicht bekannt — ohne sie keine Schätzung",
  "noch zu wenig Verlauf": "noch zu wenig Erfahrung",
  "Quelle auf diesem Gerät nicht gelesen — es wird nichts angenommen.": "Daten auf diesem Gerät nicht geladen — es wird nichts angenommen.",
  "Noch keine fällige, bestätigte Schicht.": "Noch keine fällige, bestätigte Schicht.",
  "Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass und wird ersetzt, sobald die Messung eintrifft. Freigegeben (Lohn) wird nicht geschätzt.": "Eine Schätzung ersetzt keine echten Zahlen: sie zählt bei den fehlenden Stunden nicht mit und verschwindet, sobald die Zahlen da sind.",
});
/** Le mot clair sous la clé, le mot d'hier sinon. */
export const lw = (s) => (hfTexteAn() && Object.prototype.hasOwnProperty.call(LAGE_WORT, s) ? LAGE_WORT[s] : s);

const NF0 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
/** Un nombre lisible : entier dès 10 (« 3.016 »), une décimale en dessous (« 4,2 »). */
export const zahlKlar = (x) => (x == null || !Number.isFinite(+x) ? "—" : Math.abs(+x) >= 10 ? NF0.format(+x) : NF1.format(Math.round(+x * 10) / 10));
/** Des heures de travail en toutes lettres : « 1 Stunde », « 3.016 Stunden ». */
export const stundenKlar = (x) => { if (x == null || !Number.isFinite(+x)) return "—"; const z = zahlenAn() ? NF1.format(Math.round(+x * 10) / 10) : zahlKlar(x); return `${z} ${z === "1" ? "Stunde" : "Stunden"}`; };   /* Z 15.12 hotfix:zahlen_1215 : AN, « 107,2 Stunden » comme la Kette (pas « 107 ») */
/** Une durée dans l'unité de sa ligne, en toutes lettres et arrondie : « 74 Tage », « 1 Tag », « 5,3 Stunden ». */
export function dauerKlar(h, einheit) {
  if (h == null || !Number.isFinite(+h)) return "—";
  if (einheit === "tage") { const z = zahlKlar(+h / 24); return `${z} ${z === "1" ? "Tag" : "Tage"}`; }
  return stundenKlar(h);
}
/** Le titre clair d'une ligne d'attente (clé de totzeit.js). */
export const WARTEZEIT_TITEL = Object.freeze({
  durchfuehrung: "Wartezeit, bis eine Schicht als erledigt bestätigt ist",
  ln: "Wartezeit, bis der Leistungsnachweis da ist",
  ruecklauf: "Wartezeit, bis der Leistungsnachweis geprüft ist",
});
export const wartezeitTitel = (t) => (t && WARTEZEIT_TITEL[t.key]) || `Wartezeit · ${t ? t.label : ""}`;
/** La ligne d'attente en mots clairs (même forme que totzeitKlartext : { wert, urteil, ok, details[] }), ou null. */
export function totzeitWorte(t) {
  if (!t || !(t.gemessen || t.wartend)) return null;
  const e = einheitZeile(t);
  const d = (x) => dauerKlar(x, e);
  const median = t.gemessen ? t.medianH : null;
  const aelteste = t.wartend ? t.aeltesteWartendH : null;
  const durchWarten = aelteste != null && (median == null || aelteste >= median);
  const wert = durchWarten ? aelteste : median;
  const erlaubt = `erlaubt: ${d(t.grenzeH)}`;
  const urteil = t.beobachter
    ? `${durchWarten ? `Die älteste wartet schon ${d(aelteste)}` : `Meist dauert es ${d(median)}`} — ${erlaubt}`
    : `Im Rahmen — ${erlaubt}`;
  const details = [];
  if (t.gemessen) details.push(`üblich ${d(median)} · 9 von 10 nach höchstens ${d(t.p90H)} · ${t.n} erledigt`);
  else details.push("noch keine erledigt");
  if (t.wartend) details.push(`${t.wartend} ${t.wartend === 1 ? "wartet" : "warten"} noch${durchWarten ? "" : ` (die älteste ${d(aelteste)})`}`);
  return { wert: d(wert), urteil, ok: !t.beobachter, details };
}
/** Les sigles de fonction avec leur nom (« 150 SA » → « Sakra », « (100 SI, 325 BÜP) » → « (Sicherungsposten, Bahnübergangsposten) »). */
export const fnKlar = (label) => (hfTexteAn() && typeof label === "string"
  ? label.replace(/\b(\d{3}) [A-ZÄÖÜ][A-ZÄÖÜ ]*?(?=,|\)|$)/g, (m, code) => funktionsName(code) || m)
  : label);
