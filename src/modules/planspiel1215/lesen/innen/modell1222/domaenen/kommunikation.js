// C2-PS-INNEN-W3 · 22.12.2026 — KOMMUNIKATION : « Welche Nachricht wartet auf mich? » (CONTRAT-INNEN-1222). PUR.
// Placement : ce que la Nachricht demande encore — lire, répondre, faire. Seulement les fils de la personne connectée ; jamais le texte.
// Source `post` (hôte) : [{ id, art, kollege, ts, dringend, vonMir, gelesen, frage: { offen, wer }, aufgabe: { titel, faellig, erledigt, erledigtAm, wer } }].
// Sources `postfach` (les fils de ses Abteilungen) et `vonMitarbeitern` (messages non lus) : ce que compte la pastille « Kommunikation » du menu.
// Sources `antraege`, `abwesenheiten` et `unbestaetigt` : les réponses attendues (une demande sans décision, un plan envoyé sans confirmation) ; mêmes objets que leurs écrans.
// Source `meldungen` (hôte, la Glocke de la personne connectée) : seulement ses Anforderungen ouvertes, celles qu'un rappel lui a transmises comprises.
import { txt, liste, isoTag, istObj, deDatum, tageBis, fristWort, kontext, objekt, bedingung, modellBauen, quelle } from "./_w3.js";
import { belegObjekte } from "./_belege.js";
import { modell as antraegeModell } from "./antraege.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "ungelesen", name: "Ungelesen", raum: { name: "Posteingang", moebel: "postfach" } },
  { id: "frage", name: "Antwort fehlt", raum: { name: "Antwortbüro", moebel: "schreibtisch" } },
  { id: "aufgabe", name: "Aufgabe offen", raum: { name: "Arbeitsraum", moebel: "tafel" } },
  { id: "erledigt", name: "Erledigt", raum: { name: "Ablage", moebel: "regal" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Signale", domaene: "signale" });
/** Autant de messages de Mitarbeitern montrés un à un ; les autres sont comptés dans un paquet. */
export const EINZELN = 12;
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

const mehrzahl = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const seitWort = (n) => (n > 0 ? `seit ${n === 1 ? "1 Tag" : `${n} Tagen`}` : null);
/** Un fil entre un Mitarbeiter et une Abteilung du profil : non lu, puis sans réponse, puis répondu. */
function faden(k, f) {
  const neu = f.ungelesen > 0, wartet = !neu && !f.vomBuero, stufe = neu ? "ungelesen" : wartet ? "frage" : "erledigt", wer = txt(f.wer) || "Mitarbeiter";
  return objekt({
    id: `postfach:${f.id.replace(/:/g, "_")}`, art: "nachricht", name: `${wer} an ${txt(f.abteilung) || "die Abteilung"}`, stufe, zustand: stufe === "erledigt" ? "ok" : "offen",
    grund: stufe === "erledigt" ? "Zuletzt hat das Büro geantwortet" : [neu ? `${mehrzahl(f.ungelesen, "Nachricht", "Nachrichten")} noch nicht gelesen` : "Zuletzt hat der Mitarbeiter geschrieben, das Büro noch nicht", seitWort(tageBis(f.ts, k.tag))],
    verantwortlich: stufe === "erledigt" ? null : txt(f.abteilung) || "Du", bedingungen: [bedingung("gelesen", "Gelesen", !neu), bedingung("antwort", "Beantwortet", f.vomBuero === true)],
    fuenf: { geplant: "Jeder Mitarbeiter bekommt eine Antwort", getan: deDatum(f.ts) ? `Letzte Nachricht am ${deDatum(f.ts)}` : null, beweise: f.vomBuero ? "Antwort liegt vor" : null },
    gesten: stufe === "erledigt" ? [] : [k.geste("postfach", neu ? "Im Postfach lesen" : "Im Postfach antworten", "showroom")],
  });
}
/** Un message d'un Mitarbeiter que personne n'a encore lu. */
const vonMa = (k, m) => objekt({
  id: `mitteilung:${m.id.replace(/:/g, "_")}`, art: "nachricht", name: `${m.thema === "problem" ? "Problem gemeldet von" : "Nachricht von"} ${txt(m.wer) || "einem Mitarbeiter"}`, stufe: "ungelesen", zustand: "offen",
  grund: ["Noch nicht gelesen", m.thema !== "problem" && m.themaWort && `Thema ${m.themaWort}`, seitWort(tageBis(m.ts, k.tag))], verantwortlich: "Du", bedingungen: [bedingung("gelesen", "Gelesen", false)],
  fuenf: { geplant: "Jede Nachricht wird gelesen", getan: deDatum(m.ts) ? `Gesendet am ${deDatum(m.ts)}` : null }, gesten: [k.geste("mitteilung", "Nachricht lesen", "showroom")],
});

/** Quelqu'un n'a pas encore répondu à son plan (l'écran « Bestätigungen »). */
function bestaetigung(k, z) {
  const wer = k.wer(z.maId, z.wer) || "Mitarbeiter", n = z.abgesagt, u = z.unklar || 0, sch = (x) => mehrzahl(x, "Schicht", "Schichten");
  return objekt({
    id: `bestaetigung:${z.id}`, art: "nachricht", name: `Bestätigung von ${wer}`, stufe: "frage", zustand: n || z.vorbei ? "blockiert" : "offen",
    grund: [n ? `${sch(n)} abgesagt, Ersatz fehlt` : null, z.wartend ? `${sch(z.wartend)} noch nicht bestätigt` : null, u ? `${sch(u)} mit alter Absage, noch zu prüfen` : null, !n && z.vorbei ? `Antwort war fällig am ${deDatum(z.bis)}` : null, !z.gesendet && z.wartend ? "Plan noch nicht gesendet" : null].filter(Boolean),
    verantwortlich: n || u || !z.gesendet ? "Einsatzleitung" : wer, frist: z.bis || null, links: [k.sieht(z.maId) && z.maId && `mitarbeiter:${z.maId}`],
    bedingungen: [bedingung("gesendet", "Plan gesendet", z.gesendet ? true : u && !z.wartend ? null : false), bedingung("antwort", "Alle Schichten bestätigt", n ? "blockiert" : false)],
    fuenf: { geplant: `${sch(z.gesamt)} in dieser Woche`, getan: z.gesendet ? `Plan gesendet am ${deDatum(z.gesendet)}` : null, beweise: `${z.gesamt - z.wartend - n - u} von ${sch(z.gesamt)} bestätigt` },
    gesten: [k.geste("bestaetigung", "Bestätigungen öffnen", "unbest")],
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

/** Les relances retirées ce jour-là, parce qu'elles n'étaient plus nécessaires. Un nombre et un jour, jamais à qui. */
const rueckzug = (k, z) => objekt({
  id: `rueckzug:${z.tag.split(".").reverse().join("-")}`, art: "nachricht", name: `${mehrzahl(z.anzahl, "Erinnerung", "Erinnerungen")} zurückgezogen`, stufe: "erledigt", zustand: "ok",
  grund: `Am ${z.tag}, nicht mehr nötig`, fuenf: { geplant: "Wer geantwortet hat, wird nicht mehr erinnert", getan: `Zurückgezogen am ${z.tag}` }, gesten: [],
});
/** Combien de temps un Tausch terminé reste visible. */
export const TAUSCH_TAGE = 28;
const juengst = (k, d) => { const n = tageBis(d, k.tag); return n != null && n <= TAUSCH_TAGE; };

export function modell(ein = {}) {
  const k = kontext(ein), P = k.lies("post"), G = quelle(k.q, "meldungen");
  if (!G) k.fehlt("Erinnerungen");
  const objekte = liste(P).filter((m) => txt(m.id)).map((m) => ({ m, o: nachricht(k, m) }))
    .filter(({ m, o }) => o.zustand !== "ok" || (k.woche && isoTag(m.ts) >= k.woche.von && isoTag(m.ts) <= k.woche.bis)).map(({ o }) => o);
  for (const m of liste(G)) if (txt(m.typ) === "team_anforderung" && txt(m.id) && !m.bestaetigt_am) objekte.push(anforderung(k, m));
  const F = k.lies("postfach"), V = k.lies("vonMitarbeitern"), zeit = (a, b) => txt(a.ts).localeCompare(txt(b.ts));
  for (const f of liste(F).filter((x) => txt(x.id))) { const o = faden(k, f); if (o.zustand !== "ok" || (k.woche && isoTag(f.ts) >= k.woche.von && isoTag(f.ts) <= k.woche.bis)) objekte.push(o); }
  const neu = liste(V).filter((m) => txt(m.id)).sort((a, b) => (b.thema === "problem") - (a.thema === "problem") || zeit(a, b)), mehr = neu.length - EINZELN;   // les problèmes d'abord, puis les plus vieux
  objekte.push(...neu.slice(0, EINZELN).map((m) => vonMa(k, m)));
  if (mehr > 0) objekte.push(objekt({ id: "mitteilung:rest", art: "nachricht", name: `${mehrzahl(mehr, "weitere Nachricht", "weitere Nachrichten")} von Mitarbeitern`, stufe: "ungelesen", zustand: "offen", grund: "Noch nicht gelesen", verantwortlich: "Du",
    fuenf: { geplant: "Jede Nachricht wird gelesen", fehlt: "Lesen" }, gesten: [k.geste("mitteilung", "Nachrichten lesen", "showroom")] }));
  for (const z of liste(k.lies("unbestaetigt"))) objekte.push(bestaetigung(k, z));
  const AN = antraegeModell({ ...ein, gelesen: { ...(istObj(ein.gelesen) ? ein.gelesen : {}), belege: { zeilen: [] } } });   // les demandes sans réponse finie, telles que dans leur bâtiment
  objekte.push(...AN.objekte.filter((o) => o.zustand !== "ok").map(({ tuer, ...o }) => { void tuer; return { ...o, stufe: o.stufe === "eintragen" ? "aufgabe" : "frage" }; }));
  // l'histoire des échanges : un Tausch terminé reste quatre semaines dans la dernière pièce, avec ses dates
  const erledigteTausche = new Set(liste(quelle(k.q, "antraege")).filter((a) => /tausch/i.test(txt(a.typ)) && juengst(k, a.umgesetztAm || (istObj(a.schichtRef) && a.schichtRef.datum) || a.createdAt)).map((a) => `antrag:${txt(a.id)}`));
  objekte.push(...AN.objekte.filter((o) => o.zustand === "ok" && erledigteTausche.has(o.id)).map(({ tuer, ...o }) => { void tuer; return { ...o, stufe: "erledigt" }; }));
  for (const z of liste(k.lies("rueckzug"))) if (z.anzahl > 0) objekte.push(rueckzug(k, z));
  for (const w of AN.nichtGelesen) k.fehlt(w);
  objekte.push(...belegObjekte(k, { neu: "ungelesen", pruefung: "aufgabe", fertig: "erledigt" }));
  return modellBauen(k, { frage: "Welche Nachricht wartet auf mich?", stufen: STUFEN, leer: "kommunikation", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
