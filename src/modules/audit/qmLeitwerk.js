// QM-LEITWERK (23.12.2026, ordre du Chef de 18:59) : « Läuft alles so, wie es soll? ». Une seule fonction, pure, pour trois écrans : la ville, la QM-Übersicht, Mein digitaler Zwilling.
// Elle ne lit rien et ne juge rien de neuf : elle range les entrées de la file unique (entscheidungenFuer("qm", welt), ou FILES.qm.faelle dans la ville) et le registre des Abweichungen.
// Vertrag : docs/plan-1217/planspiel-direkt-1223/prets/QM-FORM.md (bus). Pas lu = null, jamais 0. Une règle que personne n'a rangée se montre (teil 0).
import { regelVon } from "../../lib/entscheidungen.js";
import { nkStatus, nkFehlendeSchritte, NK_STATUS_WORT, NK_FEHLT_WORT } from "../../lib/audit/nichtkonformitaeten.js";
import { nachweisZusammen } from "./qmLage.js";
import { darfMedizin, geheim, MARKE, NACHWEIS_REGELN } from "../zwillingNeu/kern/nachweisName.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (v) => String(v == null ? "" : v).trim(), tag10 = (v) => (/^\d{4}-\d\d-\d\d/.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** Les parties du lot 1. `leer` : ce qu'on dit quand il n'y a rien. */
export const QM_TEILE = Object.freeze([
  { teil: 1, name: "Zuerst: Sicherheit", leer: "Niemand ist ohne gültigen Nachweis eingeplant, und kein Fahrzeug ist ohne TÜV unterwegs." },
  { teil: 2, name: "Wo wird vom Ablauf abgewichen?", leer: "Kein Ablauf wartet auf einen Schritt." },
  { teil: 3, name: "Abweichungen und Maßnahmen", leer: "Noch keine Abweichung festgehalten. Du kannst jede Zeile hier als Abweichung festhalten." },
  { teil: 5, name: "Nachweise und Dokumente", leer: "Kein Nachweis und kein Dokument wartet auf dich." },
]);
const REST = Object.freeze({ teil: 0, name: "Noch nicht eingeordnet", leer: "" });

/** Règle → [partie, nom court, ce qui arrive sinon, qui agit (null = le responsable de la règle), le geste]. */
const R = Object.freeze({
  pflicht_vor_einsatz: [1, "Nachweis fehlt vor der Schicht", "Die Schicht darf so nicht starten.", null, "Nachweis klären"],
  ma_nicht_planbar: [1, "Person nicht einsetzbar", "Die Person darf so nicht eingeteilt werden.", null, "Nachweis klären"],
  einweisung_fehlt: [1, "Einweisung fehlt", "Die Schicht darf so nicht starten.", null, "Einweisung nachholen"],
  fahrzeug_tuev_laeuft_ab: [1, "TÜV läuft ab", "Das Fahrzeug darf ohne TÜV nicht fahren.", null, "TÜV-Termin klären"],
  fuehrerschein_laeuft_ab: [1, "Führerschein nicht gültig", "Die Person darf nicht fahren.", null, "Führerschein klären"],
  schicht_problem: [1, "Problem an der Schicht", "Die Ursache bleibt ungeklärt.", null, "Ursache klären"],
  bg_anzeige_frist: [1, "Unfallanzeige", "Die Meldefrist von drei Tagen läuft ab.", null, "Unfallanzeige prüfen"],
  bericht_kritisch: [1, "Kritischer Bericht", "Das Gemeldete bleibt ohne Antwort.", null, "Bericht ansehen"],

  rechnung_fehlt: [2, "Rechnung fehlt", "Geleistete Arbeit bleibt unbezahlt.", null, "Rechnung klären"],
  rechnung_ueberfaellig: [2, "Rechnung nicht bezahlt", "Das Geld kommt später.", null, "Zahlung nachfassen"],
  ln_fehlt: [2, "Leistungsnachweis fehlt", "Ohne Nachweis gibt es keine Rechnung.", null, "Leistungsnachweis einholen"],
  stunden_ohne_lv: [2, "Stunden ohne Auftrag", "Diese Stunden werden nicht bezahlt.", null, "Nachtrag prüfen"],
  nachtrag_wartet: [2, "Nachtrag ohne Antwort", "Die Mehrarbeit bleibt unbezahlt.", null, "Beim Kunden nachfassen"],
  lv_alarm: [2, "Auftrag fast aufgebraucht", "Weitere Stunden sind nicht beauftragt.", null, "Nachtrag prüfen"],
  fahrzeug_bedarf: [2, "Auto nicht zugeordnet", "Das Team kommt nicht zur Baustelle.", null, "Auto zuordnen"],
  material_nicht_bereit: [2, "Material nicht bereit", "Das Team arbeitet ohne das Gerät.", null, "Material klären"],
  material_rueckgabe_ueberfaellig: [2, "Material nicht zurück", "Es fehlt auf der nächsten Baustelle.", null, "Rückgabe klären"],
  bestand_niedrig: [2, "Bestand zu klein", "Beim nächsten Einsatz fehlt etwas.", null, "Nachbestellen"],
  unterkunft_fehlt: [2, "Unterkunft fehlt", "Das Team hat kein Bett.", null, "Unterkunft klären"],
  abwesenheit_offen: [2, "Abwesenheit ungeklärt", "Eine geplante Schicht bleibt unsicher.", null, "Abwesenheit klären"],
  schicht_unbestaetigt: [2, "Schicht nicht bestätigt", "Ob die Person kommt, ist nicht sicher.", null, "Bestätigung nachfassen"],
  tausch_offen: [2, "Schichttausch offen", "Wer arbeitet, ist nicht entschieden.", null, "Tausch klären"],
  kraftstoff_offen: [2, "Tankanfrage offen", "Die Person wartet auf das Tankgeld.", null, "Tankanfrage klären"],
  beleg_fehlt: [2, "Tankbeleg fehlt", "Gezahltes Tankgeld ist nicht belegt.", null, "Beleg nachfordern"],
  fahrt_nach_planaenderung: [2, "Fahrt nach Planänderung prüfen", "Die Fahrt passt vielleicht nicht mehr.", null, "Fahrt prüfen"],
  frist_droht: [2, "Frist läuft ab", "Der nächste Schritt kommt zu spät.", null, "Ansehen"],
  kette_schritt_wartet: [2, "Schritt wartet", "Die Schritte danach warten mit.", null, "Schritt ansehen"],
  traeger_ohne_recht: [2, "Zuständige Person ohne Recht", "Der Schritt kann nicht erledigt werden.", null, "Recht klären"],
  problem_gemeldet: [2, "Problem gemeldet", "Das Problem bleibt ohne Antwort.", null, "Problem klären"],
  aufgabe_ueberfaellig: [2, "Aufgabe überfällig", "Die Arbeit bleibt liegen.", null, "Aufgabe ansehen"],
  aufgabe_blockiert: [2, "Aufgabe blockiert", "Die Arbeit bleibt liegen.", null, "Aufgabe ansehen"],

  nk_bewertung_offen: [3, "Bewertung fehlt", "Ohne Bewertung beginnt keine Maßnahme.", null, "Abweichung bewerten"],
  nk_wirksamkeit_offen: [3, "Wirksamkeit prüfen", "Ob die Maßnahme geholfen hat, bleibt offen.", null, "Wirksamkeit prüfen"],
  nk_massnahme_fehlt: [3, "Maßnahme fehlt", "Der Mangel bleibt bestehen.", null, "Maßnahme festlegen"],
  nk_frist_ueberschritten: [3, "Maßnahme überfällig", "Der Mangel bleibt bestehen.", null, "Maßnahme nachfassen"],

  ln_ruecklauf_zu_pruefen: [5, "Leistungsnachweis zu prüfen", "Freigabe und Rechnung warten.", null, "Leistungsnachweis prüfen"],
  ln_unterschrift_fehlt: [5, "Unterschrift fehlt", "Ohne Unterschrift gilt der Nachweis nicht.", null, "Unterschrift einholen"],
  ln_scan_ohne_zuordnung: [5, "Leistungsnachweis ohne Zuordnung", "Der Nachweis zählt für keine Schicht.", null, "Zuordnen"],
  ln_freigabe_ohne_empfaenger: [5, "Freigabe ohne Empfänger", "Der Nachweis geht an niemanden.", null, "Empfänger eintragen"],
  ln_zuordnung_abweichung: [5, "Zuordnung passt nicht", "Der Nachweis zählt für die falsche Baustelle.", null, "Zuordnung prüfen"],
  ln_korrektur_angefordert: [5, "Korrektur angefordert", "Die Rechnung wartet auf die Korrektur.", null, "Korrektur nachfassen"],
  ln_abgelehnt: [5, "Leistungsnachweis abgelehnt", "Ohne Nachweis gibt es keine Rechnung.", null, "Ablehnung klären"],
  ln_zeitbefund_offen: [5, "Zeiten passen nicht zusammen", "Welche Stunden gelten, ist offen.", "lnb", "Zeiten prüfen"],
  nachweis_laeuft_ab: [5, "Nachweis läuft ab", "Danach ist die Person nicht einsetzbar.", null, "Nachweis anfordern"],
  dokument_auffaelligkeit: [5, "Auffälliges Dokument", "Falsche oder doppelte Unterlagen bleiben in Gebrauch.", null, "Dokument prüfen"],
  kontrolle_offen: [5, "Kontrolle nicht fertig", "Das Ergebnis der Kontrolle fehlt.", null, "Kontrolle ergänzen"],
});
const anforderung = [2, "Anforderung überfällig", "Die Antwort fehlt weiter.", null, "Nachfassen"];
const regelZeile = (regel) => R[regel] || (/^anforderung_ueberfaellig_/.test(regel) ? anforderung : null);
export const qmTeilVon = (regel) => (regelZeile(txt(regel)) || [0])[0];
/** Le nom court d'une règle, celui des listes ; une règle que personne n'a rangée : « Weiterer Fall ». */
export const qmRegelName = (regel) => (regelZeile(txt(regel)) || [0, "Weiterer Fall"])[1];

/** Jamais la personne ni le motif : l'écran dit la sorte de cas, où et jusqu'à quand. */
const OHNE_PERSON = new Set(["bg_anzeige_frist", "krankmeldung"]);
const objektName = (e) => { const o = L(e.objekte)[0]; return txt(typeof o === "string" ? o : o && (o.titel || o.title || o.name || o.bezeichnung)) || null; };
/** Le nom d'un document médical ne sort pas pour qui n'en a pas le droit (la garde commune de Z0, kern/nachweisName.js) ; les autres papiers restent nommés. `profil` inconnu : comme sans droit. */
export const EIN_NACHWEIS = "Ein Nachweis";
const PERSON_PAPIER = new Set([...NACHWEIS_REGELN, "ma_nicht_planbar"]);
/** Pour tous, sans regarder qui est là : ce qui s'écrit dans le registre est lu à plusieurs. */
export const objektFuerAlle = (name, regel) => (!txt(name) ? null : txt(name) === MARKE || geheim(txt(name), PERSON_PAPIER.has(txt(regel))) ? EIN_NACHWEIS : txt(name));
/** Une phrase (la cause) qui nomme un examen ne se montre pas ; la sorte du cas la remplace. */
const satzFuerAlle = (t) => (txt(t) && !geheim(txt(t), false) ? txt(t) : null);
/** Les règles qui empêchent une Schicht de commencer. Une Schicht déjà passée n'est plus à empêcher : elle a eu lieu ainsi, et la phrase le dit. */
const SPERRT = new Set(["pflicht_vor_einsatz", "einweisung_fehlt"]);
/** Une entrée de la file → un cas. Ce qui manque reste null. */
function fallAus(e, heute, offen) {
  const regel = txt(e.regel), z = regelZeile(regel), r = regelVon(regel), bis = tag10(e.frist) || tag10(e.tag);
  const zu = OHNE_PERSON.has(regel); const name = objektName(e), rein = (t) => (offen || !PERSON_PAPIER.has(regel) ? txt(t) : satzFuerAlle(t)) || null, nenne = offen && name !== MARKE ? name : name === txt(e.person) ? name : objektFuerAlle(name, regel);
  return {
    id: txt(e.id), regel, teil: z ? z[0] : REST.teil, art: z ? z[1] : txt(r && r.text) || txt(e.text) || regel,
    was: (!zu && rein(e.text)) || (z && z[1]) || regel, wen: (!zu && txt(e.person)) || null, wo: txt(e.baustelle) || null, objekt: zu ? null : nenne, sid: txt(e.sid) || null,
    tag: tag10(e.tag), seit: tag10(e.beleg && e.beleg.zeit), bis, ueberfaellig: !!bis && bis < heute,
    warum: (!zu && (rein(e.ursache) || rein(e.grund))) || null, sonst: SPERRT.has(regel) && tag10(e.tag) && tag10(e.tag) < heute ? "Diese Schicht ist vorbei. Der Nachweis fehlt weiter." : regel === "bg_anzeige_frist" && bis && bis < heute ? "Die Meldefrist von drei Tagen ist vorbei." : z ? z[2] : null, wer: (z && z[3]) || txt(e.besitzer) || (r && r.besitzer) || null, tun: z ? z[4] : "Ansehen",
    ziel: { view: txt(e.ziel) || "lage", anker: e.anker || null }, stueck: Number.isFinite(e.anzahl) && e.anzahl > 1 ? e.anzahl : 1, schwere: txt(e.schwere) || "info", quelle: "Entscheidungen",
  };
}

/** Le même écart au même endroit, au moins deux fois en 30 jours : le rang de celui-ci (2 = le deuxième), sinon 1. Même endroit et même titre ; rien n'est deviné. */
const gleich = (n) => `${txt(n.ziel && n.ziel.art)}|${txt(n.ziel && n.ziel.id)}|${txt(n.titel).toLowerCase().replace(/\s+/g, " ")}`;
export function nkWiederholung(n, alle) {
  const am = Date.parse(n && n.erfasstAm); if (!Number.isFinite(am) || !txt(n.titel) || !txt(n.ziel && n.ziel.id)) return 1; const k = gleich(n);
  return 1 + L(alle).filter((x) => { const t = Date.parse(x && x.erfasstAm); return x && x !== n && x.id !== n.id && gleich(x) === k && t <= am && am - t <= 30 * 864e5; }).length;
}
/** Le chemin d'une Abweichung, tel que l'écran le dessine. */
export const NK_WEG = Object.freeze(["Festgestellt", "Bewertet", "Maßnahme", "Wirkung", "Geschlossen"]);
const NK_STELLE = { erfasst: 0, bewertet: 1, massnahmen: 2, korrektur_gemeldet: 3, wirksamkeit_fehlgeschlagen: 2, wirksamkeit_geprueft: 3, geschlossen: 4 };
const NK_TUN = { bewertung: "Abweichung bewerten", sofortmassnahme: "Sofortmaßnahme festhalten", ursache: "Ursache festhalten", ursache_unvollstaendig: "Ursache festhalten", massnahmen: "Maßnahme festlegen", korrektur: "Maßnahme nachfassen", wirksamkeit: "Wirksamkeit prüfen", abschluss: "Abweichung schließen" };
function fallAusNk(n, alle, heute) {
  const st = nkStatus(n), schritt = nkFehlendeSchritte(n)[0] || "abschluss", offen = L(n.massnahmen).filter((m) => m && !m.gemeldetAm && !m.zurueckgezogenAm), bis = offen.map((m) => tag10(m.frist)).filter(Boolean).sort()[0] || tag10(n.frist);
  const z = n.ziel || {}, mal = nkWiederholung(n, alle), art = txt(z.art), ort = art === "baustelle" ? txt(z.bezeichnung) || txt(z.id) : txt(n.baustelle);
  return {
    id: `nk:${txt(n.id)}`, regel: "abweichung", teil: 3, art: st === "wirksamkeit_fehlgeschlagen" ? NK_STATUS_WORT[st] : NK_FEHLT_WORT[schritt] || NK_STATUS_WORT[st], was: txt(n.titel) || "Abweichung ohne Titel", wen: art === "person" ? "eine Person" : null, wo: ort || null, objekt: null, sid: null,
    tag: null, seit: tag10(n.erfasstAm) || tag10(n.createdAt), bis: bis || null, ueberfaellig: !!bis && bis < heute, warum: mal > 1 ? `${mal}. gleiche Abweichung in 30 Tagen${art === "baustelle" ? " auf dieser Baustelle" : ""}` : null,
    sonst: "Der Mangel bleibt bestehen.", wer: "qm", tun: NK_TUN[schritt] || "Abweichung öffnen", ziel: { view: "abweichungen", anker: "nk.dossier", nk: txt(n.id) }, stueck: 1,
    schwere: { hoch: "rot", mittel: "orange", gering: "info" }[txt(n.bewertung && n.bewertung.schwere)] || "orange", quelle: "Abweichungen & Maßnahmen", stelle: NK_STELLE[st] ?? 0, mal,
  };
}

const ordnung = (a, b) => (b.ueberfaellig - a.ueberfaellig) || String(a.bis || "9999").localeCompare(String(b.bis || "9999")) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
/** Dans la sécurité, ce qu'on peut encore empêcher passe avant : aujourd'hui, demain, la suite ; puis ce qui est passé. */
const ordnungSicher = (heute) => (a, b) => (!(a.tag && a.tag >= heute) - !(b.tag && b.tag >= heute)) || (a.tag && b.tag && a.tag >= heute ? a.tag.localeCompare(b.tag) : 0) || ordnung(a, b);
const plusTag = (t) => new Date(Date.parse(t + "T12:00:00Z") + 864e5).toISOString().slice(0, 10), zahl = (n, e, m) => `${n} ${n === 1 ? e : m}`;

function satzVon(teile, faelle, heute, ungelesen) {
  const morgen = plusTag(heute), je = (t) => new Set(faelle.filter((f) => SPERRT.has(f.regel) && f.tag === t).map((f) => f.sid || `${f.wo || ""}|${f.wen || f.id}`)).size, h = je(heute), m = je(morgen);
  const zusatz = ungelesen.length ? ` ${ungelesen.map((t) => t.name).join(", ")}: nicht gelesen.` : "", ue = faelle.filter((f) => f.ueberfaellig).length, sicher = (teile.find((t) => t.teil === 1) || {}).faelle || [];
  if (h || m) return { lage: "rot", satz: `Nein: ${h && m ? `${zahl(h, "Schicht", "Schichten")} heute und ${m} morgen dürfen` : `${zahl(h || m, "Schicht", "Schichten")} ${h ? "heute" : "morgen"} ${(h || m) === 1 ? "darf" : "dürfen"}`} so nicht starten.${zusatz}` };
  if (sicher.length) return { lage: "rot", satz: `Nein: ${zahl(sicher.length, "Sache zur Sicherheit ist", "Sachen zur Sicherheit sind")} offen.${zusatz}` };
  if (ue) return { lage: "gelb", satz: `Nein: ${zahl(ue, "Sache ist", "Sachen sind")} über der Frist.${zusatz}` };
  if (faelle.length) return { lage: "gelb", satz: `Fast: ${zahl(faelle.length, "Sache ist", "Sachen sind")} offen, keine ist über der Frist.${zusatz}` };
  return ungelesen.length ? { lage: "ng", satz: `In dem, was gelesen ist, ist nichts offen.${zusatz}` } : { lage: "ok", satz: "Ja: Es ist nichts offen." };
}

/**
 * @param {Array|null} eintraege  la file du QM (null = pas lue)
 * @param {{heute:string, abweichungen?:Array|null, profil?:string}} o  `profil` : qui regarde (le nom d'un document médical) ; `abweichungen` : le registre (null ou absent = pas lu ; les règles nk_* de la file le remplacent alors)
 */
export function qmLeitwerk(eintraege, { heute, abweichungen = null, profil = null } = {}) {
  const offen = !!profil && darfMedizin(profil) === true, T = tag10(heute); if (!T) throw new Error("qmLeitwerk: heute fehlt");
  const file = Array.isArray(eintraege), register = Array.isArray(abweichungen), gesehen = new Set();
  // un préavis (« Frist morgen: … ») dont le cas est déjà dans la file ne compte pas deux fois
  const kennungen = new Set(L(eintraege).map((e) => txt(e && e.id).replace(/^kompass:/, "").toLowerCase()));
  const roh = nachweisZusammen(L(eintraege).filter((e) => e && !e.nichtGemessen && !(e.quelleFakt && kennungen.has(txt(e.quelleFakt).replace(/^kompass:/, "").toLowerCase()))));
  const faelle = roh.map((e) => fallAus(e, T, offen)).filter((f) => !(register && /^nk_/.test(f.regel)));
  if (register) for (const n of abweichungen) if (n && txt(n.id) && nkStatus(n) !== "geschlossen") faelle.push(fallAusNk(n, abweichungen, T));
  const einmal = faelle.filter((f) => !gesehen.has(f.id) && gesehen.add(f.id)).sort(ordnung);
  const teile = [...QM_TEILE, REST].map((t) => {
    const gelesen = t.teil === 3 ? register || einmal.some((f) => f.teil === 3) : file, l = einmal.filter((f) => f.teil === t.teil); if (t.teil === 1) l.sort(ordnungSicher(T));
    return { teil: t.teil, name: t.name, gelesen, zahl: gelesen ? l.length : null, ue: gelesen ? l.filter((f) => f.ueberfaellig).length : null, faelle: gelesen ? l : null, leer: t.leer };
  }).filter((t) => t.teil || L(t.faelle).length);
  if (!file) return { v: 1, lage: "ng", satz: "Ob alles so läuft, wie es soll, ist nicht gelesen.", n: null, ue: null, teile };
  return { v: 1, ...satzVon(teile, einmal, T, teile.filter((t) => !t.gelesen)), n: einmal.length, ue: einmal.filter((f) => f.ueberfaellig).length, teile };
}
