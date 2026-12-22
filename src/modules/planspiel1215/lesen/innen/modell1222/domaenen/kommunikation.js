// C2-PS-INNEN-W3 · 22.12.2026 — KOMMUNIKATION : « Welche Nachricht wartet auf mich? » (CONTRAT-INNEN-1222). PUR.
// Placement : ce que la Nachricht demande encore — lire, répondre, faire. Seulement les fils de la personne connectée ; jamais le texte.
// Source `post` (hôte) : [{ id, art, kollege, ts, dringend, vonMir, gelesen, frage: { offen, wer }, aufgabe: { titel, faellig, erledigt, erledigtAm, wer } }].
// Source `meldungen` (hôte, la Glocke de la personne connectée) : seulement ses Anforderungen ouvertes, celles qu'un rappel lui a transmises comprises.
// Sources `teamPost` et `abteilungPost` (hôte) : ce que les Mitarbeiter ont écrit au bureau et que personne n'a lu (la règle de l'écran Team, legacy/App.jsx `unread`).
import { txt, liste, isoTag, istObj, deDatum, tageBis, fristWort, kontext, objekt, bedingung, modellBauen, quelle } from "./_w3.js";
import { belegObjekte } from "./_belege.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "ungelesen", name: "Ungelesen", raum: { name: "Posteingang", moebel: "postfach" } },
  { id: "frage", name: "Antwort fehlt", raum: { name: "Antwortbüro", moebel: "schreibtisch" } },
  { id: "aufgabe", name: "Aufgabe offen", raum: { name: "Arbeitsraum", moebel: "tafel" } },
  { id: "erledigt", name: "Erledigt", raum: { name: "Ablage", moebel: "regal" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Signale", domaene: "signale" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/aufgabe|erledig|problem/i, "aufgabe"], [/frage|antwort|umfrage|abstimm|senden|schreib|anfrag/i, "frage"], [/archiv|anheft|l[öo]sch|stumm|keine offene/i, "erledigt"], [/./, "ungelesen"]]);
const ART_WORT = Object.freeze({ nachricht: "Nachricht", frage: "Frage", aufgabe: "Aufgabe", empfehlung: "Empfehlung", erinnerung: "Erinnerung" });

function nachricht(k, m) {
  const f = istObj(m.frage) ? m.frage : null, a = istObj(m.aufgabe) ? m.aufgabe : null;
  const frageOffen = !!f && f.offen === true, aufgabeOffen = !!a && a.erledigt === false, neu = m.gelesen === false && m.vonMir !== true;
  const stufe = aufgabeOffen ? "aufgabe" : frageOffen ? "frage" : neu ? "ungelesen" : "erledigt";
  const frist = isoTag(a && a.faellig) || isoTag(f && f.faellig) || null;
  const spaet = (aufgabeOffen || frageOffen) && frist && k.tag && frist < k.tag;
  const seit = tageBis(m.ts, k.tag), wer = txt(m.kollege) || "Kollege", wort = ART_WORT[txt(m.art)] || "Nachricht";
  const amZug = m.vonMir === true ? wer : "Du";
  const g = (id, name, darfIch = true) => (darfIch ? k.geste(id, name, "showroom", { bereich: "nachrichten" }) : null);
  return objekt({
    id: `nachricht:${txt(m.id)}`, art: "nachricht", name: a && txt(a.titel) ? `${txt(a.titel)} – ${wer}` : `${wort} ${m.vonMir === true ? "an" : "von"} ${wer}`, stufe,
    zustand: stufe === "erledigt" ? "ok" : spaet || (m.dringend === true && neu) ? "blockiert" : "offen",
    grund: stufe === "erledigt" ? (a ? "Aufgabe erledigt" : f ? "Frage beantwortet" : m.gelesen === true ? "Gelesen" : "Gesendet")
      : [m.dringend === true && "Dringend", spaet ? `Frist ${fristWort(k.tag, frist)}` : aufgabeOffen ? "Aufgabe noch nicht erledigt" : frageOffen ? `${amZug === "Du" ? "Deine Antwort" : `Antwort von ${wer}`} fehlt` : "Noch nicht gelesen",
        seit > 0 && `seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`],
    verantwortlich: stufe === "erledigt" ? null : (aufgabeOffen && txt(a.wer)) || amZug, frist: stufe === "erledigt" ? null : frist,
    bedingungen: [m.anhang === true && bedingung("anhang", "Anhang erhalten", true), bedingung("gelesen", "Gelesen", m.vonMir === true ? null : m.gelesen === true), f && bedingung("antwort", "Beantwortet", !frageOffen), a && bedingung("erledigt", "Aufgabe erledigt", spaet ? "blockiert" : !aufgabeOffen)]
      .filter((b) => b && !(b.id === "gelesen" && m.vonMir === true)),
    fuenf: { geplant: [wort, frist && `bis ${deDatum(frist)}`], getan: deDatum(m.ts) ? `Gesendet am ${deDatum(m.ts)}` : null,
      beweise: a && a.erledigt === true ? (deDatum(a.erledigtAm) ? `Erledigt am ${deDatum(a.erledigtAm)}` : "Als erledigt gemeldet") : f && f.offen === false ? "Antwort liegt vor" : m.anhang === true ? "Datei angehängt" : null },
    gesten: stufe === "erledigt" ? [] : [aufgabeOffen && g("erledigen", "Aufgabe als erledigt melden", m.vonMir !== true), frageOffen && g("antworten", "Antworten", m.vonMir !== true),
      neu && !aufgabeOffen && !frageOffen && g("lesen", "Nachricht lesen"), m.vonMir === true && g("nachfragen", "Nachfragen")],
  });
}

/** Concept 4.1 : un rappel transmis à qui remplace commence ainsi (migration 20261222160000) ; seul ce début est jugé, le texte ne sort pas. */
const VERTRITT = /^In Vertretung · /;
/** Une Anforderung qui attend, chez la bonne personne. Réglée ou retirée, sa Glocke n'est plus dans la liste. */
function anforderung(k, m) {
  const vertritt = VERTRITT.test(txt(m.text)), seit = tageBis(m.created_at, k.tag);
  return objekt({
    id: `anforderung:${txt(m.id)}`, art: "nachricht", name: vertritt ? "Anforderung in Vertretung" : "Offene Anforderung", stufe: "frage", zustand: "offen",
    grund: [vertritt ? "Die zuständige Person ist nicht da, darum liegt die Erinnerung bei dir" : "Wartet noch auf eine Antwort", seit > 0 && `seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`],
    verantwortlich: "Du", bedingungen: [vertritt && bedingung("empfaenger", "Bei der Vertretung angekommen", true), bedingung("gelesen", "Gelesen", !!m.gelesen_am), bedingung("antwort", "Beantwortet", false)],
    fuenf: { geplant: "Jede Anforderung bekommt eine Antwort", getan: deDatum(m.created_at) ? `Erinnert am ${deDatum(m.created_at)}` : null, beweise: "Noch keine Antwort", fehlt: "Die Antwort" },
    gesten: [k.geste("anforderung", "Anforderung öffnen", "showroom", { bereich: "nachrichten" })],
  });
}

/** Ce qu'un Mitarbeiter a écrit au bureau et qui n'est pas lu ; `fil` = un fil d'Abteilung, avec son nombre de messages non lus. */
function vomTeam(k, m, fil) {
  const wer = k.wer(m.maId, m.name) || "Mitarbeiter", seit = tageBis(m.ts, k.tag), n = fil ? m.anzahl : 1, wort = n === 1 ? "Nachricht" : "Nachrichten";
  return objekt({
    id: `${fil ? "postfach" : "teampost"}:${txt(m.id)}`, art: "nachricht", name: `${n === 1 ? "" : `${n.toLocaleString("de-DE")} `}${wort} von ${wer}`, stufe: "ungelesen", zustand: "offen",
    grund: ["Noch nicht gelesen", seit > 0 && `seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`, fil ? m.abteilung && `Abteilung ${m.abteilung}` : m.thema && `Thema ${m.thema}`],
    verantwortlich: "Du", links: [m.maId && `mitarbeiter:${txt(m.maId)}`], bedingungen: [bedingung("gelesen", "Gelesen", false)],
    fuenf: { geplant: "Jede Nachricht eines Mitarbeiters wird gelesen", getan: deDatum(m.ts) ? `Gesendet am ${deDatum(m.ts)}` : null, beweise: "Noch nicht gelesen", fehlt: "Lesen" },
    gesten: [k.geste("lesen", n === 1 ? "Nachricht lesen" : "Nachrichten lesen", "msgs")],
  });
}

export function modell(ein = {}) {
  const k = kontext(ein), P = k.lies("post"), G = quelle(k.q, "meldungen");
  if (!G) k.fehlt("Erinnerungen");
  const objekte = liste(P).filter((m) => txt(m.id)).map((m) => ({ m, o: nachricht(k, m) }))
    .filter(({ m, o }) => o.zustand !== "ok" || (k.woche && isoTag(m.ts) >= k.woche.von && isoTag(m.ts) <= k.woche.bis)).map(({ o }) => o);
  for (const m of liste(G)) if (txt(m.typ) === "team_anforderung" && txt(m.id) && !m.bestaetigt_am) objekte.push(anforderung(k, m));
  for (const m of liste(k.lies("teamPost"))) if (txt(m.id)) objekte.push(vomTeam(k, m, false));
  for (const m of liste(k.lies("abteilungPost"))) if (txt(m.id)) objekte.push(vomTeam(k, m, true));
  objekte.push(...belegObjekte(k, { neu: "ungelesen", pruefung: "aufgabe", fertig: "erledigt" }));
  return modellBauen(k, { frage: "Welche Nachricht wartet auf mich?", stufen: STUFEN, ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
