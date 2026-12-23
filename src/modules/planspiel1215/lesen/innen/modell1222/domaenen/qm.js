// C2-PS-INNEN-W3 · 22.12.2026 — QM : « Wird richtig gearbeitet, und ist jede Abweichung behoben? » (CONTRAT-INNEN-1222). PUR.
// Placement : avant l'Einsatz (Einweisung, Schulung), puis le chemin d'une Abweichung jusqu'à sa clôture.
// Sources de l'hôte : abweichungen [{ id, titel, baustelle, status, fehlt[], schwere, erfasstAm, geschlossenAm, alleGemeldet, massnahmen:[{ id, wer, frist, gemeldetAm }] }]
// (une Abweichung qui vise une personne arrive sans titre) ; einweisungen [{ id, baustelle, datum, von, bis, stunden, leute, status, montag, kasten }] ;
// schulungen, unfaelle (jour et Baustelle seuls), auditmappen, noten (host/innenRueck1223.js#notenAus : note, postes, Stellungnahmen ; jamais le
// texte d'une réponse ni le motif d'une décision).
import { txt, liste, isoTag, deDatum, tageBis, tageWort, fristWort, kontext, objekt, bedingung, modellBauen, schichtenVon, stundenSumme, stundenZwischen, ziel } from "./_w3.js";
import { belegObjekte } from "./_belege.js";
import { freiText } from "./_hilfeW2.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "vorher", name: "Vor dem Einsatz", raum: { name: "Einweisungsraum", moebel: "tafel" } },
  { id: "festgestellt", name: "Festgestellt", raum: { name: "Annahme", moebel: "schalter" } },
  { id: "bewertet", name: "Bewertet, Maßnahme fehlt", raum: { name: "Bewertungsbüro", moebel: "schreibtisch" } },
  { id: "massnahme", name: "Maßnahme läuft", raum: { name: "Werkraum", moebel: "besprechung" } },
  { id: "wirksamkeit", name: "Wirkung prüfen", raum: { name: "Prüfraum", moebel: "pult" } },
  { id: "geschlossen", name: "Geschlossen", raum: { name: "Archiv", moebel: "regal" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Berichte", domaene: "berichte" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/einweis|schulung|unterweis|audit|sicherungsplan|jahres/i, "vorher"], [/wirksam|kontroll|checkliste|korrektur_gemeldet|korrektur gemeldet/i, "wirksamkeit"], [/abschluss|abgeschlossen|geschlossen|schlie[ßs]/i, "geschlossen"], [/ma[ßs]nahme|massnahme|korrektur|frist/i, "massnahme"], [/bewert|ursache/i, "bewertet"], [/./, "festgestellt"]]);
const NK_STUFE = Object.freeze({ erfasst: "festgestellt", bewertet: "bewertet", massnahmen: "massnahme", korrektur_gemeldet: "wirksamkeit",
  wirksamkeit_fehlgeschlagen: "massnahme", wirksamkeit_geprueft: "wirksamkeit", geschlossen: "geschlossen" });
const FEHLT_WORT = Object.freeze({ bewertung: "Bewertung", sofortmassnahme: "Sofortmaßnahme", ursache: "Ursache", ursache_unvollstaendig: "Ursache vollständig (fünfmal gefragt)",
  massnahmen: "Maßnahme", korrektur: "Erledigung gemeldet", wirksamkeit: "Wirkung geprüft", abschluss: "Abschluss" });
const SCHWERE = Object.freeze({ gering: "gering", mittel: "mittel", hoch: "hoch" });

function abweichung(k, n) {
  const stufe = NK_STUFE[txt(n.status)];
  if (!stufe) return null;
  const zu = stufe === "geschlossen", fehlt = new Set(liste(n.fehlt)), M = liste(n.massnahmen).filter((m) => m);
  const offen = M.filter((m) => !m.gemeldetAm), erste = offen.filter((m) => isoTag(m.frist)).sort((a, b) => isoTag(a.frist).localeCompare(isoTag(b.frist)))[0] || null;
  const frist = erste ? isoTag(erste.frist) : null, spaet = !zu && frist && k.tag && frist < k.tag, seit = tageBis(n.erfasstAm, k.tag);
  const nichtWirksam = n.status === "wirksamkeit_fehlgeschlagen", bid = txt(n.baustelle) ? k.bau(n.baustelle) : null;
  const bew = { bereich: "nichtkonformitaet" }, mas = { bereich: "nichtkonformitaet_massnahme" }, abs = { bereich: "nichtkonformitaet_abschluss" };
  const g = (id, name, o) => k.geste(id, name, "abweichungen", o);
  const vor = ["bewertung", "sofortmassnahme", "ursache", "ursache_unvollstaendig"].some((x) => fehlt.has(x));
  const b = (id) => (id === "ursache" ? !(fehlt.has("ursache") || fehlt.has("ursache_unvollstaendig")) : !fehlt.has(id));
  return objekt({
    id: `abweichung:${txt(n.id)}`, art: "pruefung", name: ["Abweichung", txt(n.titel) || txt(n.baustelle)].filter(Boolean).join(" – "), stufe,
    zustand: zu ? "ok" : spaet || nichtWirksam ? "blockiert" : "offen",
    grund: zu ? "Behoben und geschlossen" : [nichtWirksam && "Die Maßnahme hat nicht gewirkt", spaet && `Maßnahme ${tageWort(tageBis(k.tag, frist))} überfällig`,
      !nichtWirksam && !spaet && (stufe === "festgestellt" ? "Noch nicht bewertet" : stufe === "bewertet" ? "Noch keine Maßnahme festgelegt" : stufe === "massnahme" ? "Erledigung noch nicht gemeldet" : n.status === "wirksamkeit_geprueft" ? "Wirkung bestätigt, noch nicht geschlossen" : "Erledigt gemeldet, Wirkung noch nicht geprüft"),
      SCHWERE[txt(n.schwere)] && `Schwere ${SCHWERE[txt(n.schwere)]}`, seit > 0 && `offen seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`],
    verantwortlich: zu ? null : stufe === "massnahme" ? (erste && txt(erste.wer)) || (offen[0] && txt(offen[0].wer)) || null : "Qualitätsmanagement",
    frist: zu ? null : frist, links: [bid],
    bedingungen: ["bewertung", "sofortmassnahme", "ursache", "massnahmen", "korrektur", "wirksamkeit", "abschluss"].map((x) => bedingung(x, FEHLT_WORT[x], x === "korrektur" && fehlt.has("massnahmen") ? false : x === "korrektur" && spaet ? "blockiert" : b(x))),
    fuenf: { geplant: M.length ? `${M.length === 1 ? "1 Maßnahme" : `${M.length} Maßnahmen`} festgelegt` : null, getan: deDatum(n.erfasstAm) ? `Festgestellt am ${deDatum(n.erfasstAm)}` : null,
      beweise: M.filter((m) => m.gemeldetAm).map((m) => `Erledigung gemeldet am ${deDatum(m.gemeldetAm)}`), fehlt: [...fehlt].map((x) => FEHLT_WORT[x]).filter(Boolean) },
    gesten: zu ? [g("oeffnen", "Abweichung wieder öffnen", abs)] : [
      fehlt.has("bewertung") && g("bewerten", "Abweichung bewerten", bew), !fehlt.has("bewertung") && fehlt.has("sofortmassnahme") && g("sofort", "Sofortmaßnahme festhalten", mas),
      !fehlt.has("bewertung") && (fehlt.has("ursache") || fehlt.has("ursache_unvollstaendig")) && g("ursache", "Ursachen festhalten", bew),
      stufe === "massnahme" && offen.length > 0 && g("erledigt", "Maßnahme als erledigt melden", mas), !fehlt.has("bewertung") && (fehlt.has("massnahmen") || nichtWirksam) && g("massnahme", "Maßnahme hinzufügen", mas),
      n.alleGemeldet === true && fehlt.has("wirksamkeit") && g("wirkung", "Wirksamkeit prüfen", bew), n.status === "wirksamkeit_geprueft" && !vor && g("schliessen", "Abweichung schließen", abs)],
  });
}

const EW_WORT = Object.freeze({ zu_tun: "noch nicht gemacht", geplant: "geplant, noch nicht gemacht", erfolgt: "gemacht", unterschrift_ausstehend: "gemacht, Unterschrift fehlt", nachweis_erhalten: "gemacht, Nachweis liegt vor" });
function einweisung(k, e) {
  const st = EW_WORT[txt(e.status)] ? txt(e.status) : "zu_tun", gemacht = st !== "zu_tun" && st !== "geplant", fertig = st === "erfolgt" || st === "nachweis_erhalten";
  const tag = isoTag(e.datum) || null, vorbei = !fertig && tag && k.tag && tag < k.tag, heute = !fertig && tag && tag === k.tag, bid = txt(e.baustelle) ? k.bau(e.baustelle) : null;
  if (!k.woche || !tag || tag < k.woche.von || tag > k.woche.bis) return null;
  const std = typeof e.stunden === "number" ? e.stunden : stundenZwischen(e.von, e.bis);
  const adresse = Number.isInteger(e.kasten) && txt(e.montag) ? ziel("plan", { montag: txt(e.montag), objekt: { art: "kasten", bi: e.kasten } }) : null;
  return objekt({
    id: `einweisung:${txt(e.id)}`, art: "schicht", name: `Einweisung – ${txt(e.baustelle) || "Baustelle"}`, stufe: "vorher", zustand: fertig ? "ok" : vorbei || (heute && !gemacht) ? "blockiert" : "offen",
    grund: [`Einweisung ist Pflicht, ${EW_WORT[st]}`, !fertig && !gemacht && vorbei && "die Schicht hat ohne Einweisung stattgefunden oder sie wurde nicht eingetragen"],
    verantwortlich: fertig ? null : "Einsatzleitung", frist: tag, stunden: std, links: [bid],
    bedingungen: [bedingung("gemacht", "Einweisung gemacht", gemacht ? true : vorbei || heute ? "blockiert" : false), bedingung("unterschrift", "Unterschrieben", st === "unterschrift_ausstehend" ? false : st === "nachweis_erhalten" ? true : st === "erfolgt" ? null : false)],
    fuenf: { geplant: [`Schicht am ${deDatum(tag)}`, txt(e.von) && `${txt(e.von)} Uhr`, Number(e.leute) > 0 && `${e.leute} ${Number(e.leute) === 1 ? "Person" : "Personen"}`], getan: gemacht ? "Einweisung gemacht" : null,
      beweise: st === "nachweis_erhalten" ? "Nachweis liegt vor" : null, fehlt: fertig ? "Nichts" : st === "unterschrift_ausstehend" ? "Unterschrift" : "Einweisung vor Schichtbeginn" },
    gesten: fertig ? [] : [k.geste("einweisung", st === "unterschrift_ausstehend" ? "Unterschrift der Einweisung eintragen" : "Einweisung eintragen", "plan", { bereich: "plan", adresse })],
  });
}

function schulung(k, s) {
  const ab = isoTag(s.ablaufAm), n = tageBis(k.tag, ab), wer = k.wer(s.mitarbeiterId);
  if (n == null || n > 30) return null;
  const S = schichtenVon(k, s.mitarbeiterId), im = S ? S.filter((x) => x.datum > ab && x.datum >= k.tag) : null, c = im ? im.length : 0;
  return objekt({
    id: `schulung:${txt(s.id)}`, art: "dokument", name: ["Schulung", wer].filter(Boolean).join(" – "), stufe: "vorher", zustand: "offen",   // 23.12. : une Schulung échue ne ferme aucune Schicht dans l'app ; un rappel
   
    grund: [n === 0 ? "Läuft heute ab" : n < 0 ? `Abgelaufen, ${fristWort(k.tag, ab)}` : `Läuft ${fristWort(k.tag, ab)} ab`, c > 0 && `${c === 1 ? "1 Schicht" : `${c} Schichten`} betroffen`], verantwortlich: "Verwaltung", frist: ab,
    stunden: c ? stundenSumme(im.map((x) => x.stunden)) : null, links: [txt(s.mitarbeiterId) && `mitarbeiter:${txt(s.mitarbeiterId)}`],
    bedingungen: [bedingung("gueltig", "Schulung gültig", n >= 0), bedingung("woche", "Gültig für alle Schichten der Woche", im ? !c : null)],
    fuenf: { geplant: `Wiederholung bis ${deDatum(ab)}`, getan: deDatum(s.datum) ? `Geschult am ${deDatum(s.datum)}` : null, beweise: "Eintrag in den Schulungen", fehlt: "Neue Schulung" },
    gesten: [k.geste("schulung", "Schulung eintragen", "schulungen", { bereich: "verwaltung" })],
  });
}

const unfall = (k, u) => objekt({   // jamais la personne, ni la blessure
  id: `unfall:${txt(u.id)}`, art: "pruefung", name: ["Unfall", txt(u.baustelle)].filter(Boolean).join(" – "), stufe: u.status === "abgeschlossen" ? "geschlossen" : "festgestellt", zustand: u.status === "abgeschlossen" ? "ok" : "offen",
  grund: u.status === "abgeschlossen" ? "Bearbeitet" : "Gemeldet, noch nicht bearbeitet", verantwortlich: u.status === "abgeschlossen" ? null : "Verwaltung", links: [txt(u.baustelle) && k.bau(u.baustelle)],
  bedingungen: [bedingung("bearbeitet", "Bearbeitet", u.status === "abgeschlossen")], fuenf: { getan: deDatum(u.datum) ? `Gemeldet, Tag des Unfalls ${deDatum(u.datum)}` : "Gemeldet", beweise: "Eintrag im Verbandbuch", fehlt: u.status === "abgeschlossen" ? "Nichts" : "Bearbeitung" }, gesten: [],
});

const mappe = (k, m) => objekt({
  id: `audit:${txt(m.id)}`, art: "dokument", name: "Audit-Mappe", stufe: "vorher", zustand: "offen", grund: "In Vorbereitung", verantwortlich: "Qualitätsmanagement",
  bedingungen: [bedingung("zeitraum", "Zeitraum festgelegt", !!(isoTag(m.von) && isoTag(m.bis)))], fuenf: { geplant: [deDatum(m.von), deDatum(m.bis)].filter(Boolean).join(" bis "), getan: "Mappe angelegt", fehlt: "Abschluss der Vorbereitung" },
  gesten: [k.geste("mappe", "Audit-Mappe vorbereiten", "auditmappe", { bereich: "audit_mappe" })],
});

const punkteWort = (n) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${String(Math.abs(n)).replace(".", ",")} ${Math.abs(n) === 1 ? "Punkt" : "Punkte"}`;
const STUFE_WORT = Object.freeze({ gut: "gut", mittel: "mittel", schwach: "schwach" }), SCHULD_WORT = Object.freeze({ offen: "Schuldfrage offen", verschuldet: "Verschulden festgestellt", kein_verschulden: "kein Verschulden" });   // notation/logic.js
/** « Note {n}, Stellungnahme {liegt vor / fehlt} » : une carte par affaire, une par personne notée, une par point proposé et pas encore décidé. */
function noten(k, N) {
  const note = new Map(liste(N.personen).map((p) => [txt(p.ma), p])), wer = (ma) => k.wer(ma) || "eine Person", von = (ma) => `mitarbeiter:${txt(ma)}`, sieht = (ma) => txt(ma) && k.sieht(txt(ma));
  const nz = N.noteZu === true, az = N.antwortZu === true, ZU = "für dein Profil nicht freigegeben";   // le serveur ne les donne pas à cette personne : dit, jamais « noch keine Note » ni « fehlt »
  const noteWort = (ma) => { const p = note.get(txt(ma)); return p && p.note != null ? `Note ${String(p.note).replace(".", ",")} von 100` : "noch keine Note"; };
  const faelle = liste(N.faelle).filter((f) => txt(f.id)).map((f) => {
    const P = liste(f.personen).filter((p) => sieht(p.ma)), zu = f.status === "erledigt", ohne = az ? [] : P.filter((p) => !p.antwort), schuld = P.filter((p) => p.schuld === "offen");
    return objekt({
      id: `stellungnahme:${txt(f.id)}`, art: "pruefung", name: ["Stellungnahme", txt(f.baustelle)].filter(Boolean).join(" – "), stufe: zu ? "geschlossen" : ohne.length ? "festgestellt" : "bewertet", zustand: zu ? "ok" : "offen",
      grund: zu ? "Erledigt" : [az ? `Stellungnahmen: ${ZU}` : ohne.length ? `Es ${ohne.length === 1 ? "fehlt 1 Stellungnahme" : `fehlen ${ohne.length} Stellungnahmen`}` : P.length ? "Alle Stellungnahmen liegen vor" : liste(f.personen).length ? "Die benannten Personen sind für dein Profil nicht sichtbar" : "Keine Person benannt", schuld.length > 0 && "Schuldfrage offen"], verantwortlich: zu ? null : "Einsatzleitung",
      links: [txt(f.baustelle) && k.bau(f.baustelle), ...P.map((p) => von(p.ma))],
      bedingungen: [bedingung("betreff", freiText(f.betreff) ? `Worum es geht: ${freiText(f.betreff)}` : "Betreff nicht eingetragen", null), ...P.map((p) => bedingung(`p:${txt(p.ma)}`, `${wer(p.ma)}: ${nz ? "" : `${noteWort(p.ma)}, `}${az ? "" : `Stellungnahme ${p.antwort ? "liegt vor" : "fehlt"}, `}${SCHULD_WORT[p.schuld] || SCHULD_WORT.offen}${nz && az ? `. Note und Stellungnahme: ${ZU}` : nz ? `. Note: ${ZU}` : az ? `. Stellungnahme: ${ZU}` : ""}`, zu || az ? null : p.antwort && p.schuld !== "offen"))],
      fuenf: { geplant: "Jede benannte Person nimmt Stellung, danach wird entschieden", getan: deDatum(f.am) ? `Angelegt am ${deDatum(f.am)}` : "Angelegt", beweise: az ? `Stellungnahmen: ${ZU}` : P.some((p) => p.antwort) ? "Die eingetragenen Stellungnahmen" : "Noch keine Stellungnahme", ...(zu ? { fehlt: "Nichts" } : {}) },
      gesten: [k.geste("stellungnahme", zu ? "Fall ansehen" : "Stellungnahme und Schuldfrage bearbeiten", "notation")],
    });
  });
  const personen = [...note.values()].filter((p) => sieht(p.ma)).map((p) => objekt({
    id: `note:${txt(p.ma)}`, art: "person", name: `Bewertung – ${wer(p.ma)}`, stufe: "geschlossen", zustand: "ohne", grund: `${noteWort(p.ma)}${STUFE_WORT[p.stufe] ? `, ${STUFE_WORT[p.stufe]}` : ""}`, links: [von(p.ma)],
    bedingungen: liste(p.posten).map((x, i) => bedingung(`posten${i}`, `${punkteWort(x.punkte)}: ${txt(x.wort)}${deDatum(x.am) ? ` am ${deDatum(x.am)}` : ""}`, null)),
    fuenf: { geplant: "Jede Person beginnt mit 100 Punkten", getan: `${liste(p.posten).length === 1 ? "1 Eintrag" : `${liste(p.posten).length} Einträge`}`, beweise: "Die eingetragenen Punkte", fehlt: "Nichts" }, gesten: [k.geste("note", "Bewertung ansehen", "notation")],
  }));
  const offen = liste(N.offen).filter((v) => sieht(v.ma)).map((v) => objekt({
    id: `notenpunkt:${txt(v.id)}`, art: "pruefung", name: `Vorschlag zur Bewertung – ${wer(v.ma)}`, stufe: "bewertet", zustand: "offen", grund: `${punkteWort(v.punkte)}: ${txt(v.wort)}, noch nicht entschieden`, verantwortlich: "Einsatzleitung", links: [von(v.ma)],
    bedingungen: [bedingung("entschieden", "Von einem Menschen entschieden", false)], fuenf: { geplant: "Ein Punkt zählt erst nach einer Entscheidung", getan: deDatum(v.am) ? `Vorgeschlagen am ${deDatum(v.am)}` : "Vorgeschlagen", beweise: "Der gemessene Check-in", fehlt: "Die Entscheidung" }, gesten: [k.geste("notenpunkt", "Vorschlag entscheiden", "notation")],
  }));
  const verdeckt = nz ? [objekt({ id: "note:zu", art: "pruefung", name: "Bewertung der Personen", stufe: "geschlossen", zustand: "ohne", grund: `Noten und Punkte: ${ZU}`, links: [], bedingungen: [], fuenf: {}, gesten: [] })] : [];
  return [...offen, ...faelle, ...personen, ...verdeckt];
}

export function modell(ein = {}) {
  const k = kontext(ein);
  const N = k.lies("abweichungen"), E = k.lies("einweisungen"), S = k.lies("schulungen"), U = k.lies("unfaelle"), A = k.lies("auditmappen"), N1 = k.lies("noten", "objekt");
  const inWoche = (d) => { const t = isoTag(d); return !!t && !!k.woche && t >= k.woche.von && t <= k.woche.bis; };
  // la dernière Schulung de chaque personne seulement : une ancienne, déjà renouvelée, n'est plus un défaut
  const letzte = new Map();
  for (const s of liste(S)) { const id = txt(s.mitarbeiterId); if (!txt(s.id) || !id || !k.sieht(id)) continue; const alt = letzte.get(id); if (!alt || isoTag(s.ablaufAm) > isoTag(alt.ablaufAm)) letzte.set(id, s); }
  const objekte = [
    ...liste(N).filter((n) => txt(n.id)).map((n) => ({ n, o: abweichung(k, n) })).filter(({ n, o }) => o && (o.zustand !== "ok" || inWoche(n.geschlossenAm))).map(({ o }) => o),
    ...liste(E).filter((e) => txt(e.id)).map((e) => einweisung(k, e)), ...[...letzte.values()].map((s) => schulung(k, s)),
    ...liste(U).filter((u) => txt(u.id) && (u.status !== "abgeschlossen" || inWoche(u.datum))).map((u) => unfall(k, u)), ...liste(A).filter((m) => txt(m.id)).map((m) => mappe(k, m)),
    ...(N1 ? noten(k, N1) : []),
    ...belegObjekte(k, { neu: "festgestellt", pruefung: "wirksamkeit", fertig: "geschlossen" }),
  ].filter(Boolean);
  return modellBauen(k, { frage: "Wird richtig gearbeitet, und ist jede Abweichung behoben?", stufen: STUFEN, leer: "qm", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
