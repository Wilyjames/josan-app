// ============================================================
//  Z1 · F5b (13.12.2026) — AUFGABEN (concept ch. 6, groupe « aufgaben »). Clé zwilling:modul_verhalten_1213.
//  Logique PURE : aucune lecture, aucune écriture ; chaque fonction reçoit ce que l'écran a DÉJÀ lu.
//
//   · todos     — « Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht. »
//                 Les tâches PERSONNELLES (meineTodos : le profil, le compte) passées à la règle commune
//                 `aufgabenReiheBefund` (qmZwilling.js). Une tâche née d'un fait dont la source n'a PAS répondu sur
//                 cet écran n'est jamais dite « verschwunden » : entscheidungAbgleich tranche (erledigt → « Abweichung
//                 verschwunden — Abnahme in der Aufgabe » ; muette → « nicht gemessen »).
//   · msgs      — « Eine Nachricht wird eine Aufgabe an ihrem Objekt. » Chaque anfrage ouverte (msgsBefund) avec son
//                 objet (la prochaine Schicht de la personne) devient, par un GESTE, une Aufgabe du profil principal
//                 (besitzerRolle = drole), titre « Anfrage von … zur Schicht … » — le texte du message n'est JAMAIS
//                 recopié. Une clé stable (clientRequestId) par anfrage : deux clics, une tâche ; la tâche déjà née se lit.
//   · berichte  — « Der Tagesbericht ist mit dem vorbelegt, was wirklich getan wurde. » Les faits MESURÉS du jour du
//                 Bericht (Schichten du plan, Durchführung, Leistungsnachweise, Ist-Zeiten par Einsatz, Check-in du
//                 téléphone) mis en texte ; une source qui n'a pas répondu est dite « nicht gemessen » (row 108 :
//                 `ist` = les magasins state:anwesen/ist/durchfuehrung lus, `checkin` = les lignes de ma_status_lesen ;
//                 ni nom, ni montant, ni donnée de santé — des comptes et des heures). Le texte n'entre dans le champ que par
//                 le geste « Aus dem Tag übernehmen » ; la personne garde la main (rien n'est envoyé).
// ============================================================
import { aufgabenReiheBefund } from "./qmZwilling.js";
import { msgsBefund, kommendeSchichten } from "./msgsZwilling.js";
import { ENTSCHEIDUNG_REF_TABELLE, ABSCHLUSS } from "../../../lib/entscheidungen.js";
import { weekEinsaetze, NICHT_DURCHGEFUEHRT } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { lnManagementListe } from "../../ln/management.js";
import { namensSchluessel } from "../../../lib/format.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { checkinRef } from "../../antraege/logic.js";
import { aktuellerStatus } from "../../antraege/checkinStatus.js";

const txt = (v) => String(v == null ? "" : v).trim();
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const kurzTag = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(t)); return m ? `${TAGE[new Date(`${t.slice(0, 10)}T12:00:00Z`).getUTCDay()]} ${m[3]}.${m[2]}.` : ""; };
const plural = (n, a, b) => (n === 1 ? a : b);

// ------------------------------------------------------------------------------------------------
//  todos — Meine Aufgaben nach Wirkung
// ------------------------------------------------------------------------------------------------
/** Les tâches d'un porteur : son profil (sauf tâche Team d'une seule personne) ou son compte. */
export function eigeneAufgaben(todos, { rolle = "", id = "" } = {}) {
  if (!Array.isArray(todos)) return null;
  return todos.filter((t) => t && ((rolle && t.besitzerRolle === rolle && !(t.refTabelle === "team_nachrichten" && txt(t.besitzerId) && txt(t.besitzerId) !== txt(id))) || (id && t.besitzerId === id)));
}

/** todos — `todos` : les tâches PERSONNELLES (null : non lues) ; `faelle` : la file mesurée sur cet écran ;
 *  `abgleich` : entscheidungAbgleich(refIds, welt). */
export function meineAufgabenBefund({ todos = null, faelle = null, abgleich = null, jetzt = undefined } = {}) {
  if (!Array.isArray(todos)) return { titel: "Aufgaben nicht gelesen", ruhig: true, ruhigText: "Meine Aufgaben nicht gemessen — die Koordination hat noch nicht geantwortet" };
  const b = aufgabenReiheBefund({ faelle, todos, jetzt });
  const ab = abgleich && typeof abgleich === "object" ? abgleich : {};
  const inFile = new Set((Array.isArray(faelle) ? faelle : []).filter((e) => e && !e.nichtGemessen).map((e) => txt(e.id)));
  const nachId = new Map(todos.filter(Boolean).map((t) => [t.id, t]));
  let weg = 0, stumm = 0;
  const zeilen = (b.zeilen || []).map((z) => {
    const t = nachId.get(z.key);
    if (!t || txt(t.refTabelle) !== ENTSCHEIDUNG_REF_TABELLE || inFile.has(txt(t.refId))) return z;
    if (ab[txt(t.refId)] === ABSCHLUSS.ERLEDIGT) { weg++; return { ...z, grund: "Abweichung verschwunden — Abnahme in der Aufgabe", warum: ["Der Fakt, aus dem die Aufgabe entstand, ist nicht mehr in der Liste.", "Seine Quelle hat auf diesem Schirm geantwortet.", "Abgenommen wird wie gewohnt in der Aufgabe."], ton: "ok" }; }
    stumm++;
    return { ...z, grund: "Aus einer Abweichung — ihre Wirkung ist hier nicht gemessen, nach Frist gereiht", warum: ["Die Quelle dieses Fakts hat auf diesem Schirm nicht geantwortet — nichts wird angenommen."], ton: "info" };
  });
  const offen = (b.zahlen || [])[2] ? b.zahlen[2].n : zeilen.length;
  const aus = (b.zahlen || [])[0] ? b.zahlen[0].n : 0;
  return {
    ...b,
    titel: offen ? (aus ? `${aus} meiner ${offen} offenen Aufgaben aus einer Abweichung — nach Wirkung gereiht` : `${offen} offene ${plural(offen, "Aufgabe", "Aufgaben")}, keine aus einer gemessenen Abweichung`) : "Keine offene Aufgabe bei mir",
    sub: `Zuerst, was die Abweichung am meisten bewirkt (Stunden, dann Rang der Entscheidungsliste); dann nach Frist.${stumm ? ` ${stumm} ${plural(stumm, "Aufgabe hängt", "Aufgaben hängen")} an einer Quelle, die hier nicht gemessen ist.` : ""}${weg ? ` ${weg} zur Abnahme.` : ""} Die Liste darunter bleibt, wie sie ist.`,
    zeilen,
    ruhigText: "Keine offene Aufgabe bei mir",
    listeLabel: "Meine Aufgaben nach Wirkung",
  };
}

// ------------------------------------------------------------------------------------------------
//  msgs — eine Nachricht wird eine Aufgabe an ihrem Objekt
// ------------------------------------------------------------------------------------------------
/** La clé stable d'une anfrage ouverte : la personne et le premier message encore sans réponse. */
export function anfrageSchluessel(msgs, maId, sichtbar = () => true) {
  const faden = (Array.isArray(msgs) ? msgs : []).filter((m) => m && m.maId === maId && m.ts && sichtbar(m));
  const antwort = faden.filter((m) => m.from !== "ma").reduce((a, m) => (String(m.ts) > a ? String(m.ts) : a), "");
  const offen = faden.filter((m) => m.from === "ma" && String(m.ts) > antwort).map((m) => String(m.ts)).sort();
  return offen.length ? `msgs-anfrage:${maId}:${offen[0]}` : "";
}

/** La tâche proposée pour une anfrage (sans écriture) ; `null` sans objet (aucune Schicht au plan). */
export function anfrageAufgabe({ wer = "", schicht = null, schluessel = "", drole = "", ton = "info" } = {}) {
  if (!schicht || !schicht.iso || !schluessel || !txt(drole)) return null;
  const bst = schicht.baustelle && schicht.baustelle !== "—" ? schicht.baustelle : "";
  return {
    titel: `Anfrage von ${txt(wer) || "Mitarbeiter"} zur Schicht ${kurzTag(schicht.iso)}${schicht.von ? ` ${schicht.von}` : ""}${bst ? ` · ${bst}` : ""}`,
    besitzerRolle: txt(drole),
    quelle: "selbst",
    prioritaet: ton === "rot" ? "kritisch" : "wichtig",
    deadline: schicht.iso,
    baustelle: bst || null,
    clientRequestId: schluessel,
  };
}

/** msgs — les anfragen ouvertes (ordre et ton de msgsBefund), chacune avec sa tâche proposée et la tâche déjà née.
 *  `todos` : null = non lues (aucun geste offert) ; `darf` : droit d'écrire au domaine koordination ; `rolleOk` : le
 *  profil peut porter une tâche (KOORD_ROLLEN). */
export function anfrageAufgabenBefund({ msgs = [], mitarbeiter = [], weeks = [], sichtbar = () => true, heute = "", jetzt = Date.now(), todos = null, drole = "", darf = false, rolleOk = false } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(txt(heute))) heute = isoDay(new Date());   // un jour illisible : aujourd'hui (jamais une date inventée plus loin)
  const basis = msgsBefund({ msgs, mitarbeiter, weeks, sichtbar, heute, jetzt });
  const sch = kommendeSchichten(weeks, heute);
  const nachName = new Map((Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.id).map((m) => [m.id, m]));
  const gelesen = Array.isArray(todos);
  let angelegt = 0, ohneObjekt = 0;
  const zeilen = (basis.zeilen || []).map((z) => {
    const ma = nachName.get(z.maId) || {};
    const schicht = (sch.get(`id:${z.maId}`) || sch.get(`n:${namensSchluessel(ma.name || "")}`) || [])[0] || null;
    const schluessel = anfrageSchluessel(msgs, z.maId, sichtbar);
    const aufgabe = anfrageAufgabe({ wer: z.wer, schicht, schluessel, drole, ton: z.ton });
    const da = gelesen && schluessel ? todos.find((t) => t && t.clientRequestId === schluessel) || null : null;
    if (da) angelegt++;
    if (!schicht) ohneObjekt++;
    const grund = da ? `Aufgabe angelegt · ${txt(da.status) || "offen"}`
      : !schicht ? "Ohne Schicht im Plan kein Objekt — die Anfrage bleibt im Faden"
        : !gelesen ? "Aufgaben nicht gelesen — anlegen ist gerade nicht möglich"
          : !rolleOk ? "Dieses Profil trägt keine Aufgaben"
            : !darf ? "Keine Schreibrechte für Aufgaben & Berichte"
              : "";
    return { key: z.key, tag: z.tag, klein: z.klein, wer: z.wer, was: z.was, ton: da ? "ok" : z.ton, grundAnfrage: z.grund, grund, aufgabe: da ? null : aufgabe, angelegt: !!da, frei: !da && !!aufgabe && gelesen && rolleOk && darf };
  });
  const frei = zeilen.filter((z) => z.frei).length;
  return {
    titel: zeilen.length ? (frei ? `${frei} offene ${plural(frei, "Anfrage", "Anfragen")} an ihrer Schicht — als Aufgabe anlegen?` : angelegt ? `${angelegt} ${plural(angelegt, "Anfrage ist", "Anfragen sind")} schon eine Aufgabe` : "Keine Anfrage kann gerade eine Aufgabe werden") : "Keine offene Anfrage",
    sub: "Eine Aufgabe für dein Profil, an der Schicht, auf die die Antwort wirkt. Der Text der Nachricht bleibt im Faden — die Aufgabe nennt nur Person und Schicht. Angelegt wird nur auf deinen Klick.",
    ruhig: !zeilen.length,
    ruhigText: "Keine offene Anfrage in den sichtbaren Themen",
    zahlen: [
      { n: frei, text: "anlegbar", ton: frei ? "orange" : "ok" },
      { n: angelegt, text: "schon Aufgabe", ton: angelegt ? "ok" : "info" },
      { n: ohneObjekt, text: "ohne Schicht", ton: ohneObjekt ? "info" : "ok" },
    ],
    zeilen,
    listeLabel: "Anfragen als Aufgabe",
  };
}

// ------------------------------------------------------------------------------------------------
//  berichte — der Tagesbericht, vorbelegt mit dem, was wirklich getan wurde
// ------------------------------------------------------------------------------------------------

const hm = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(v)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const pauseMin = (p) => { if (p == null || p === "") return 0; if (typeof p === "number") return Number.isFinite(p) ? p : 0; const a = hm(p); if (a != null) return a; const n = Number(txt(p).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
/** Les minutes nettes d'un relevé Ist (décompte du Lohn-Manager s'il existe, sinon von–bis moins la pause) ; null sans von/bis. */
function istMinuten(r) {
  if (!r) return null;
  if (r.abrechnung && Number.isFinite(Number(r.abrechnung.minuten)) && r.abrechnung.minuten != null) return Math.max(0, Number(r.abrechnung.minuten));
  const a = hm(r.von), b = hm(r.bis);
  if (a == null || b == null) return null;
  return Math.max(0, (b >= a ? b - a : b + 1440 - a) - pauseMin(r.pause));
}
/** Ist-Zeiten du jour, Einsatz par Einsatz (befundKarte : la même autorité que la Zeiterfassung). `magazine` null = non lu. */
export function istFakten(einsaetze, magazine) {
  if (!magazine || typeof magazine !== "object") return { istGelesen: false };
  let karte;
  try { karte = befundKarte({ anwesen: magazine.anwesen || {}, ist: magazine.ist || {}, durchfuehrung: magazine.durchfuehrung || {} }); } catch { return { istGelesen: false }; }
  let erfasst = 0, minuten = 0;
  for (const e of einsaetze) {
    let r;
    try { r = karte.istFuer(e); } catch { r = null; }
    const m = istMinuten(r);
    if (m == null) continue;
    erfasst++; minuten += m;
  }
  return { istGelesen: true, istErfasst: erfasst, istMinuten: minuten };
}
/** Check-in du téléphone (ma_status_lesen), par la référence de la carte du jour (checkinRef). `zeilen` non tableau = non lu. */
export function checkinFakten(week, einsaetze, zeilen) {
  if (!Array.isArray(zeilen)) return { checkinGelesen: false };
  const karte = new Map();
  for (const z of zeilen) if (z && z.ref) karte.set(String(z.ref), z);
  let vorOrt = 0, unterwegs = 0, ohne = 0, unzuordenbar = 0;
  for (const e of einsaetze) {
    if (!e || !e.maId) { unzuordenbar++; continue; }   // sans maId, la référence du téléphone ne se construit pas : ni « vor Ort » ni « ohne »
    const st = aktuellerStatus(karte.get(checkinRef(week, e, e.maId)));
    if (st === "vorort" || st === "feierabend") vorOrt++; else if (st === "unterwegs") unterwegs++; else ohne++;
  }
  return { checkinGelesen: true, checkinVorOrt: vorOrt, checkinUnterwegs: unterwegs, checkinOhne: ohne, checkinUnzuordenbar: unzuordenbar };
}
const stunden = (min) => `${String(Math.round((min / 60) * 10) / 10).replace(".", ",")} Std.`;

/** Les faits MESURÉS d'un jour (ISO) dans la semaine ouverte. `lnState` : null/undefined = non lu ;
 *  `ist` : { anwesen, ist, durchfuehrung } lus (null/undefined = non lu) ; `checkin` : lignes ma_status_lesen (non tableau = non lu). */
export function tagesFakten({ week = null, lnState = undefined, dokumente = null, datum = "", ist = undefined, checkin = undefined } = {}) {
  const tag = txt(datum).slice(0, 10);
  if (!tag || !week || !week.monday) return { gemessen: false, tag, grund: "die geöffnete Woche ist nicht gelesen" };
  let eins;
  try { eins = weekEinsaetze(week); } catch { return { gemessen: false, tag, grund: "die geöffnete Woche ist nicht lesbar" }; }
  const amTag = eins.filter((e) => { const d = dayDate(week.monday, e.tag); return d && isoDay(d) === tag; });
  const tageDerWoche = Array.from({ length: 7 }, (_, i) => { const d = dayDate(week.monday, i); return d ? isoDay(d) : ""; });
  if (!tageDerWoche.includes(tag)) return { gemessen: false, tag, grund: "der Tag liegt nicht in der geöffneten Woche" };
  const baustellen = new Map();
  let durch = 0, nicht = 0, offen = 0;
  for (const e of amTag) {
    const b = txt(e.baustelle) && e.baustelle !== "—" ? e.baustelle : "Ohne Baustelle";
    const x = baustellen.get(b) || { name: b, schichten: 0, durch: 0 };
    x.schichten++;
    if (e.durchgefuehrt) { durch++; x.durch++; } else if (e.wirk === NICHT_DURCHGEFUEHRT) nicht++; else if (e.konstatOffen) offen++;
    baustellen.set(b, x);
  }
  const konstatGemessen = durch + nicht + offen > 0;
  let liste = null;
  if (lnState != null && typeof lnState === "object") { try { liste = lnManagementListe(week, lnState, null, dokumente); } catch { liste = null; } }
  const lnGelesen = Array.isArray(liste);
  let lnDa = 0, lnFehlt = 0;
  for (const k of liste || []) { if (!k || !k.zaehlt || isoDay(k.dd) !== tag) continue; if (k.lnStand === "fehlt") lnFehlt++; else if (k.lnStand !== "kommt") lnDa++; }   // S5 23.12 : was erst kommt, fehlt nicht (ln/lnZahlen1223.js)
  return {
    gemessen: true, tag, schichten: amTag.length, personen: new Set(amTag.map((e) => e.maId || e.name)).size,
    baustellen: [...baustellen.values()].map((x) => ({ name: x.name, schichten: x.schichten, durch: x.durch })).sort((a, b) => b.schichten - a.schichten || a.name.localeCompare(b.name)),
    durch, nicht, offen, konstatGemessen, lnGelesen, lnDa, lnFehlt,
    ...istFakten(amTag, ist), ...checkinFakten(week, amTag, checkin),
  };
}

/** Le texte proposé pour le champ du Bericht (aucun nom de personne, aucun montant). */
export function tagesberichtText(f) {
  if (!f || !f.gemessen) return "";
  const z = [`Aus dem Tag (${kurzTag(f.tag)}):`];
  z.push(f.schichten ? `· Schichten im Plan: ${f.schichten} an ${f.baustellen.length} ${plural(f.baustellen.length, "Baustelle", "Baustellen")} (${f.baustellen.map((b) => `${b.name} ${b.schichten}`).join(", ")})` : "· Keine Schicht im Plan");
  if (f.schichten) z.push(f.konstatGemessen ? `· Durchgeführt: ${f.durch} · nicht durchgeführt: ${f.nicht} · Konstat offen: ${f.offen}` : "· Durchführung: nicht gemessen");
  if (f.schichten) z.push(f.lnGelesen ? `· Leistungsnachweise: ${f.lnDa} da, ${f.lnFehlt} fehlen` : "· Leistungsnachweise: nicht gemessen");
  if (!f.istGelesen) z.push("· Ist-Zeiten: nicht gemessen");
  else if (f.schichten) z.push(`· Ist-Zeiten: ${f.istErfasst} von ${f.schichten} ${plural(f.schichten, "Schicht", "Schichten")} erfasst, ${stunden(f.istMinuten)}`);
  if (!f.checkinGelesen) z.push("· Check-in: nicht gemessen");
  else if (f.schichten) z.push(`· Check-in: ${f.checkinVorOrt} vor Ort${f.checkinUnterwegs ? `, ${f.checkinUnterwegs} unterwegs` : ""}, ${f.checkinOhne} ohne Check-in${f.checkinUnzuordenbar ? `, ${f.checkinUnzuordenbar} ohne Konto nicht zuordenbar` : ""}`);
  return z.join("\n");
}

/** berichte — le Befund de la proposition. `periode` : seul le Tagesbericht (« tag ») est vorbelegt ;
 *  `text` : le champ tel qu'il est ; `uebernehmen(neuerText)` : le geste (pose le texte, n'envoie rien). */
export function tagesberichtBefund({ week = null, lnState = undefined, dokumente = null, datum = "", periode = "tag", text = "", uebernehmen = null, ist = undefined, checkin = undefined } = {}) {
  if (periode !== "tag") return { titel: "Nur der Tagesbericht wird vorbelegt", ruhig: true, ruhigText: "Der Wochenbericht wird nicht vorbelegt — nur der Tagesbericht" };
  const f = tagesFakten({ week, lnState, dokumente, datum, ist, checkin });
  if (!f.gemessen) return { titel: "Tag nicht gemessen", ruhig: true, ruhigText: `Aus dem Tag nichts gemessen — ${f.grund}`, ruhigSub: "Der Bericht wird wie gewohnt geschrieben." };
  const block = tagesberichtText(f);
  const schon = txt(text).includes(block);
  const neu = txt(text) ? `${String(text).replace(/\s+$/, "")}\n\n${block}` : block;
  return {
    titel: f.schichten ? `${f.schichten} ${plural(f.schichten, "Schicht", "Schichten")} am ${kurzTag(f.tag)}${f.konstatGemessen ? `, ${f.durch} durchgeführt` : ""}` : `Keine Schicht im Plan am ${kurzTag(f.tag)}`,
    sub: "Der Bericht kann mit dem beginnen, was wirklich getan wurde: Plan, Konstat, Leistungsnachweise, Ist-Zeiten, Check-in. Was hier nicht gelesen wird, steht als „nicht gemessen“ da. Übernommen wird nur auf deinen Klick — der Text bleibt deiner.",
    zahlen: [
      { n: f.schichten, text: "Schichten", ton: "info" },
      f.konstatGemessen ? { n: f.durch, text: "durchgeführt", ton: f.offen || f.nicht ? "orange" : "ok" } : { n: "–", text: "Konstat nicht gemessen", ton: "info" },
      f.lnGelesen ? { n: f.lnFehlt, text: "LN fehlen", ton: f.lnFehlt ? "orange" : "ok" } : { n: "–", text: "LN nicht gemessen", ton: "info" },
    ],
    zeilen: [...(f.schichten ? [   // row 108 : Ist et Check-in en tête de la liste (trois chiffres au plus en tête : la bande tient au téléphone)
      f.istGelesen ? { key: "ist", tag: `${f.istErfasst}/${f.schichten}`, klein: "Ist", wer: "Ist-Zeiten", was: "", grund: `${f.istErfasst} von ${f.schichten} erfasst, ${stunden(f.istMinuten)}`, ton: f.istErfasst < f.schichten ? "orange" : "ok" } : { key: "ist", tag: "–", klein: "Ist", wer: "Ist-Zeiten", was: "", grund: "nicht gemessen", ton: "info" },
      f.checkinGelesen ? { key: "checkin", tag: `${f.checkinVorOrt}/${f.schichten}`, klein: "vor Ort", wer: "Check-in", was: "", grund: `${f.checkinVorOrt} vor Ort${f.checkinUnterwegs ? `, ${f.checkinUnterwegs} unterwegs` : ""}, ${f.checkinOhne} ohne Check-in${f.checkinUnzuordenbar ? `, ${f.checkinUnzuordenbar} nicht zuordenbar` : ""}`, ton: f.checkinOhne ? "orange" : "ok" } : { key: "checkin", tag: "–", klein: "vor Ort", wer: "Check-in", was: "", grund: "nicht gemessen", ton: "info" },
    ] : []), ...f.baustellen.slice(0, 12).map((b) => ({ key: b.name, tag: `${b.schichten}×`, klein: "Schichten", wer: b.name, was: "", grund: f.konstatGemessen ? `${b.durch} von ${b.schichten} durchgeführt` : "Durchführung nicht gemessen", ton: f.konstatGemessen && b.durch < b.schichten ? "orange" : "info" }))],
    ruhig: false,
    listeLabel: "Der Tag: Ist-Zeiten, Check-in, Baustellen",
    aktion: { text: schon ? "Schon übernommen" : "Aus dem Tag übernehmen", anker: "zwilling.tagesbericht-uebernehmen", grund: schon ? "Der Text steht schon im Bericht." : "", los: typeof uebernehmen === "function" ? () => uebernehmen(neu) : null },
  };
}
