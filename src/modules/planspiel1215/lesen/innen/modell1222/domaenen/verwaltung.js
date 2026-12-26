// C2-PS-INNEN-W3 · 22.12.2026 — VERWALTUNG : « Sind die Nachweise für die Woche gültig? » (CONTRAT-INNEN-1222). PUR.
// Placement : le temps qui reste avant l'échéance. Un Nachweis échu pèse par les heures planifiées de la personne dans la semaine.
// Sources : verwaltung { typen, dokumente } (sans Personalakte, sans type médical), personen [{ id, name, eintritt, austritt }] (dates seules).
import { txt, liste, isoTag, deDatum, tageBis, fristWort, kontext, objekt, bedingung, modellBauen, schichtenVon, stundenSumme } from "./_w3.js";
import { belegObjekte } from "./_belege.js";
import { nachweisTage, NACHWEIS_STANDARD } from "../../../../../../lib/warnFristen1225.js"; import { funktionsCode, funktionsName } from "../../../../../../lib/funktionen.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "empfang", name: "Eintritt und Austritt", raum: { name: "Empfang", moebel: "schalter" } },
  { id: "ungeprueft", name: "Noch nicht geprüft", raum: { name: "Prüfbüro", moebel: "schreibtisch" } },
  { id: "gueltig", name: "Gültig", raum: { name: "Archiv", moebel: "regal" } },
  { id: "bald", name: "Läuft in den nächsten 30 Tagen ab", raum: { name: "Fristenraum", moebel: "tafel" } },
  { id: "woche", name: "Läuft diese Woche ab", raum: { name: "Erneuerung", moebel: "postfach" } },
  { id: "abgelaufen", name: "Abgelaufen", raum: { name: "Klärung", moebel: "besprechung" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Wochenplan", domaene: "wochenplan" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/eintritt|austritt|einstell|einlad|konto|zugang|stammdat|unvollst/i, "empfang"], [/abgelaufen|blockiert/i, "abgelaufen"], [/ablauf|l[äa]uft|frist|unterweis|f[äa]llig|mahn/i, "bald"], [/pr[üu]f|eingereicht|auff[äa]llig|unklar/i, "ungeprueft"], [/./, "gueltig"]]);
const GESPERRT = /medizin|gesundheit|krank|arzt|befund|\bau\b|attest|impf|lohn|gehalt|vorschuss|pf[äa]nd|steuer|sozialvers|bank/i;
export const Q_DOK = "dok-q-";   // = lib/befaehigungen.js#Q_DOK_PRAEFIX (comparé au banc)

const code = (f) => funktionsCode(f) || txt(f).toUpperCase(), zahl = (n) => (n === 1 ? "1 Schicht" : `${n} Schichten`);
/** Pour qui ce papier est demandé, combien de Schichten de la semaine il touche, et si son absence arrête quelqu'un (les cases « Plansperre — je Funktion »
 *  et l'interrupteur général). Rien n'est supposé : une Schicht sans fonction est comptée à part. */
export function verlangtWort(k, typ, S) {
  const fuer = [...new Set(liste(typ.verlangtFuer).map(code))], hin = [...new Set(liste(typ.hinweisFuer).map(code))].filter((c) => !fuer.includes(c)), namen = (l) => l.map((c) => funktionsName(c) || c).join(", ");
  if (!typ.pflicht && !fuer.length && !hin.length) return "Freiwilliger Nachweis, für keine Funktion verlangt";
  const alle = [...fuer, ...hin], trifft = S && S.filter((s) => typ.pflicht || liste(s.funktionen).some((f) => alle.includes(code(f)))), ohne = S && !typ.pflicht ? S.filter((s) => !liste(s.funktionen).length).length : 0;
  const wen = typ.pflicht ? "Verlangt für alle Funktionen" : `Verlangt für ${namen(alle)}`;
  const n = !S ? "Wochenplan nicht gelesen" : `${trifft.length ? `betrifft ${zahl(trifft.length)} dieser Woche` : "diese Woche keine Schicht damit"}${ohne ? `, bei ${zahl(ohne)} fehlt die Funktion` : ""}`;
  return `${wen}, ${n}. ${k.sperreAus ? "Die Sperre ist aus: nichts wird aufgehalten" : !typ.pflicht && !fuer.length ? "Nur ein Hinweis: nichts wird aufgehalten" : "Die Sperre ist an: ein abgelaufener Nachweis hält die Schicht auf"}`;
}
/** La Sperre ferme-t-elle CETTE Schicht pour ce type ? `undefined` : les cases ne sont pas connues ici (la règle d'avant). */
const sperrt = (k, typ, s) => (k.sperreAus ? false : typ.pflicht ? true : typ.verlangtFuer ? !liste(s.funktionen).length || liste(s.funktionen).some((f) => typ.verlangtFuer.map(code).includes(code(f))) : typ.hinweisFuer ? false : undefined);

/** 26.12. (ohne Sperre kein Blockieren) : ce que la Sperre fait à la PERSONNE pour ce papier échu ou refusé, aussi sans Schicht cette semaine. `d.sperrt` : la porte de l'app la ferme aujourd'hui
 *  à cause de lui. { ja, fuer } : `fuer` = les fonctions fermées, vide = toutes. ja: null = pas lu. */
export function sperreVon(k, d, typ, { haelt = false, frei = false } = {}) {
  const fuer = typ.pflicht ? [] : [...new Set(liste(typ.verlangtFuer).map(code))].map((c) => funktionsName(c) || c);
  if (k.sperreAus) return { ja: false, fuer: [] };
  if (haelt || d.sperrt === true) return { ja: true, fuer };
  if (d.sperrt === false) return { ja: false, fuer: [] };   // la porte de l'app a tourné : elle ne la ferme pour aucune de ses fonctions
  if (!typ.pflicht && !fuer.length) return { ja: liste(typ.hinweisFuer).length || frei || Array.isArray(k.gesperrt) ? false : null, fuer: [] };
  return frei ? { ja: false, fuer: [] } : { ja: true, fuer };
}

function dokument(k, d, typ) {
  const ablauf = isoTag(d.ablaufAm) || null, n = tageBis(k.tag, ablauf), wer = k.wer(d.mitarbeiterId);
  const ungueltig = d.status === "ungueltig", unklar = d.status !== "geprueft";
  const aus = n != null && n < 0, woche = !aus && ablauf && k.woche && ablauf <= k.woche.bis;
  const stufe = aus || ungueltig ? "abgelaufen" : woche ? "woche" : n != null && n <= nachweisTage() ? "bald" : unklar ? "ungeprueft" : "gueltig";
  const S = schichtenVon(k, d.mitarbeiterId, { ab: aus || ungueltig || !ablauf ? k.tag : null });
  // les Schichten que l'échéance touche : celles d'après le dernier jour valable
  const betroffen = S && stufe !== "gueltig" && stufe !== "ungeprueft" ? S.filter((s) => aus || ungueltig || s.datum > ablauf) : null;
  // 23.12. (ordre du Chef : ohne Sperre kein Blockieren) : un document échu n'arrête une Schicht que si la porte de planification la refuse ; porte pas lue : rien n'est dit bloqué, et la raison le dit
  const G = Array.isArray(k.gesperrt) ? new Set(k.gesperrt.filter((x) => txt(x.dok) === txt(d.id)).map((x) => `${txt(x.ma)}|${isoTag(x.datum)}|${x.kasten}`)) : null;
  const alle = betroffen, betr = alle && k.sperreAus ? [] : alle && G ? alle.filter((s) => G.has(`${txt(d.mitarbeiterId)}|${s.datum}|${s.kasten}`)) : alle && alle.filter((s) => sperrt(k, typ, s) === true), ungelesen = !G && !k.sperreAus && !!alle && alle.some((s) => sperrt(k, typ, s) === undefined), unnoetig = !!((G || k.sperreAus) && alle && alle.length && !betr.length);
  const im = betr && betr.length ? betr.length : 0, erste = im ? betr.map((s) => s.datum).sort()[0] : null;
  const g = (id, name) => k.geste(id, name, "dokumente", { bereich: "verwaltung" }), sperre = aus || ungueltig ? { sperre: sperreVon(k, d, typ, { haelt: im > 0, frei: unnoetig && alle.some((s) => sperrt(k, typ, s) !== false) }) } : {};
  return { ...objekt({
    id: `dokument:${txt(d.id)}`, art: "dokument", name: [txt(typ.name) || "Dokument", wer].filter(Boolean).join(" – "), stufe,
    zustand: stufe === "gueltig" ? "ok" : (aus || ungueltig) && im ? "blockiert" : "offen",
    grund: stufe === "gueltig" ? (ablauf ? `Gültig bis ${deDatum(ablauf)}` : "Geprüft, ohne Ablaufdatum")
      : [ungueltig ? "Bei der Prüfung als ungültig markiert" : ablauf ? (n === 0 ? "Läuft heute ab" : aus ? `Abgelaufen, ${fristWort(k.tag, ablauf)}` : `Läuft ${fristWort(k.tag, ablauf)} ab`) : d.status === "unklar" ? "Prüfung unklar" : "Noch nicht geprüft",
        im > 0 && `${im === 1 ? "1 Schicht" : `${im} Schichten`} dieser Woche betroffen`, unnoetig && (k.sperreAus ? "die Sperre ist aus, keine Schicht wird aufgehalten" : "für die Schichten dieser Woche kein Sperrgrund"), ungelesen && "ob das eine Schicht sperrt: nicht gelesen"],
    verantwortlich: stufe === "gueltig" ? null : "Verwaltung", frist: stufe === "gueltig" ? null : erste && (!ablauf || erste < ablauf || aus) ? erste : ablauf,
    stunden: im ? stundenSumme(betr.map((s) => s.stunden)) : null,
    links: [txt(d.mitarbeiterId) && `mitarbeiter:${txt(d.mitarbeiterId)}`, ...liste(im ? betr : []).map((s) => s.baustelle && `baustelle:${s.baustelle}`)],
    bedingungen: [bedingung("geprueft", "Geprüft", ungueltig ? "blockiert" : d.status === "geprueft"), bedingung("gueltig", "Heute gültig", !k.tag || (!ablauf && unklar) ? null : aus || ungueltig ? (im ? "blockiert" : false) : true),
      bedingung("woche", "Gültig für alle Schichten der Woche", S == null || ungelesen ? null : im ? "blockiert" : true)],
    fuenf: { geplant: verlangtWort(k, typ, schichtenVon(k, d.mitarbeiterId, { ab: k.tag })), getan: deDatum(d.ausgestelltAm) ? `Ausgestellt am ${deDatum(d.ausgestelltAm)}` : "Ausstellungsdatum nicht eingetragen",
      beweise: d.status === "geprueft" ? "Dokument geprüft" : "Dokument liegt vor", fehlt: stufe === "gueltig" ? "Nichts" : aus || ungueltig || ablauf ? "Neuer Nachweis" : "Prüfung" },
    gesten: stufe === "gueltig" ? [] : [(aus || ungueltig || woche || stufe === "bald") && g("erneuern", "Neuen Nachweis hinterlegen"), unklar && !ungueltig && g("pruefen", "Dokument prüfen")],
  }), ...sperre };
}

function person(k, p, feld, wort) {
  const t = isoTag(p[feld]);
  if (!t || !k.woche || t < k.woche.von || t > k.woche.bis) return null;
  const S = schichtenVon(k, p.id), nach = feld === "austritt" && S ? S.filter((s) => s.datum > t) : [], vor = feld === "eintritt" && S ? S.filter((s) => s.datum < t) : [];
  const falsch = [...nach, ...vor], n = falsch.length;
  return objekt({
    id: `${feld}:${txt(p.id)}`, art: "person", name: `${wort} – ${k.wer(p.id, p.name) || "Mitarbeiter"}`, stufe: "empfang", zustand: n ? "blockiert" : S ? "ok" : "ohne",
    grund: [`${wort} am ${deDatum(t)}`, n > 0 && `${n === 1 ? "1 Schicht" : `${n} Schichten`} außerhalb der Beschäftigung geplant`], verantwortlich: "Verwaltung", frist: t,
    stunden: n ? stundenSumme(falsch.map((s) => s.stunden)) : null, links: [`mitarbeiter:${txt(p.id)}`, ...falsch.map((s) => s.baustelle && `baustelle:${s.baustelle}`)],
    bedingungen: [bedingung("plan", "Keine Schicht außerhalb der Beschäftigung", S ? (n ? "blockiert" : true) : null)],
    fuenf: { geplant: `${wort} am ${deDatum(t)}`, getan: null, beweise: "Datum in den Stammdaten" },
    gesten: n ? [k.geste("plan", "Schichten im Wochenplan ändern", "plan")] : [],
  });
}

export function modell(ein = {}) {
  const k = kontext(ein);
  const V = k.lies("verwaltung", "objekt"), P = k.lies("personen");
  k.lies("schichten"); k.gesperrt = V && V.gesperrt; k.sperreAus = !!V && V.sperreAus === true;
  const typen = new Map(liste(V && V.typen).filter((t) => t && txt(t.id) && !t.medizinisch && !GESPERRT.test(txt(t.name))).map((t) => [txt(t.id), t]));
  if (V && !Array.isArray(V.dokumente)) k.fehlt("Dokumente der Mitarbeiter");
  // un document au type inconnu ne se montre pas (il pourrait être médical) ; le dernier de chaque personne et de chaque type compte
  const letzte = new Map();
  for (const d of liste(V && V.dokumente)) {
    if (!d || !txt(d.id) || !typen.has(txt(d.typId)) || !k.sieht(d.mitarbeiterId)) continue;
    const s = `${txt(d.mitarbeiterId)}|${txt(d.typId)}`, alt = letzte.get(s), w = (x) => isoTag(x.ablaufAm) || isoTag(x.ausgestelltAm) || "";
    if (!alt || w(d) > w(alt) || (w(d) === w(alt) && txt(d.id) > txt(alt.id))) letzte.set(s, d);
  }
  const objekte = [...letzte.values()].map((d) => dokument(k, d, typen.get(txt(d.typId))));
  for (const p of liste(P)) if (txt(p.id) && k.buero) objekte.push(person(k, p, "eintritt", "Eintritt"), person(k, p, "austritt", "Austritt"));
  // un Nachweis déjà repris dans les Dokumente (id « dok-q-… ») est montré là, pas deux fois
  const da = new Set(liste(V && V.dokumente).map((d) => txt(d && d.id)));
  objekte.push(...belegObjekte(k, { neu: "ungeprueft", pruefung: "ungeprueft", fertig: "gueltig" }, { nimm: (z) => !da.has(`${Q_DOK}${txt(z.schluessel)}`) }));
  return modellBauen(k, { frage: "Sind die Nachweise für die Woche gültig?", stufen: nachweisTage() === NACHWEIS_STANDARD ? STUFEN : STUFEN.map((s) => (s.id === "bald" ? { ...s, name: `Läuft in den nächsten ${nachweisTage()} Tagen ab` } : s)), leer: "verwaltung", ausgang: AUSGANG, orte: INHALT_ORT, objekte: objekte.filter(Boolean) });
}
