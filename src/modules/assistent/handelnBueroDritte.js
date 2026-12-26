// ============================================================
//  JOSAN HANDELN 11 (S2-HANDELN, 23.12.2026) — LES NEUF DERNIERS GESTES : clé `josan:zwilling_eins_1223` (appelés par handelnBuero.js seulement).
//
//  Fahrt bestätigen, Wochenziel, Maßnahme, Schulung, Pflichtunterweisung, Ausgabe, Bedarf, Wochenbericht, Einladung zur App. Chacun écrit par la
//  porte que l'écran du module utilise ; elle juge le droit. La carte dit d'avance ce que le geste ne fait PAS (coûts, plan) et, pour
//  l'Einladung, qu'un e-mail parti ne se rappelle pas.
// ============================================================
import { mehrereAusgeben } from "./voll1224/rsMaterialMehr.js"; import { nennt } from "./voll1224/projektHilfe.js";
import { urteil, ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../lib/antwortSpur.js";
import { mitQuelle } from "./voll1224/rsLesen.js"; import { MATERIAL_GEBEN, materialGeben, mitZiffern, artikelFehlt, werIstNeu } from "./handelnRessourcen.js";
import { personenImSatz } from "./handelnEmpfaenger.js"; import { mitGrenze } from "../../lib/wortGrenze.js";
import { anzeigeTag, berlinTag, berlinTagPlus, isoWeek } from "../../lib/dates.js";
import { DROLE_LABEL, darfMitarbeiterEinladen } from "../../lib/roles.js";
import { txt, klein, rufNeu, homonym, nein, RUECKNAHME, sdVon, maVon, orteIm, ortGenannt, periodeLesen, tagLesen, kwIm, abteilungIm, TAGWORT, orteImSatz, mitZitat, datumZahlen } from "./handelnBueroHilfe.js";
import { schichten, schichtZeile } from "./handelnBueroMehr.js";

export const DRITTE_TUER = Object.freeze({ FAHRT: "fahrtBestaetigen", ZIEL: "wochenzielSetzen", MASSNAHME: "massnahmeAnlegen", SCHULUNG: "schulungAnlegen", UNTERWEISUNG: "unterweisungZuweisen", AUSGABE: "materialAusgeben", BERICHT: "wochenberichtSenden", EINLADUNG: "appEinladung" });
export const DRITTE_ZURUECK = Object.freeze({ fahrtBestaetigen: "fahrtBestaetigenZurueck", wochenzielSetzen: "wochenzielWeg", massnahmeAnlegen: "massnahmeWeg", schulungAnlegen: "schulungWeg", unterweisungZuweisen: "unterweisungWeg", materialAusgeben: "materialAusgabeStorno", wochenberichtSenden: "wochenberichtWeg" });

const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
const teilen = (satz) => { const i = satz.search(/:\s/u); return i > 0 ? { kopf: satz.slice(0, i), text: txt(satz.slice(i + 1)) } : { kopf: satz, text: "" }; };
const eine = (satz, o) => { const { personen, mehrdeutig } = personenImSatz(satz, maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : personen.length > 1 ? { halt: "Bitte nur eine Person nennen." } : { person: personen[0] || null }; };
const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`);
const wissen = (o, q) => (o.welt && o.welt.wissen ? o.welt.wissen[q] : null) || null;
const profil = (o) => ({ profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null });
const montag = (iso) => { let mo = iso; while (mo && new Date(`${mo}T12:00:00Z`).getUTCDay() !== 1) mo = berlinTagPlus(mo, -1); return mo; };
const kwVon = (iso) => isoWeek(new Date(`${iso}T12:00:00Z`));
/** Le lundi de la semaine dite ; sans semaine : celle d'aujourd'hui. Une KW déjà passée est la dernière qui portait ce numéro si `zurueck`. */
function wocheVon(kopf, jetzt, zurueck = false) {
  const mo = montag(berlinTag(jetzt)); if (/\bnächste[rn]?\s+woche\b/iu.test(kopf)) return berlinTagPlus(mo, 7); if (/\bletzte[rn]?\s+woche\b/iu.test(kopf)) return zurueck ? berlinTagPlus(mo, -7) : null;
  const kw = kwIm(kopf); if (kw == null) return mo; for (let n = 0; n < 53; n += 1) { const t = berlinTagPlus(mo, (zurueck ? -7 : 7) * n); if (kwVon(t) === kw) return t; } return null;
}
const FRIST = new RegExp(`[,;]?\\s*\\bbis\\s+(?:zum\\s+)?(${TAGWORT})(?=[\\s,;.]|$)`, "iu");

// ---- 1. une proposition de covoiturage devient une Fahrt ---------------------------
async function fahrtLesen(o) {
  const [alle, fuhr] = await Promise.all([o.lesen.fahrtVorschlaege(), o.lesen.fuhrpark()]); if (!Array.isArray(alle) || !fuhr || !Array.isArray(fuhr.fahrzeuge)) return { halt: "Die Vorschläge oder die Fahrzeuge sind nicht gelesen. Es wird nichts bestätigt." };
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const wann = periodeLesen(o.satz, o.jetzt); const heute = berlinTag(o.jetzt); const s = klein(o.satz); const orte = orteIm(o.welt).filter((x) => s.includes(klein(x))); const tag = (v) => txt(v.datum).slice(0, 10); const leute = (v) => [v.fahrer, ...(v.mitfahrer || [])].filter((x) => x && txt(x.name));
  const offen = alle.filter((v) => v && (v.status || "Vorschlag") === "Vorschlag" && tag(v) >= heute).sort((a, b) => tag(a).localeCompare(tag(b))); const nenn = (v) => `${anzeigeTag(tag(v))}, ${txt(v.baustelle)}, ${txt((v.fahrer || {}).name) || "Fahrer offen"}`;
  if (!offen.length) return { halt: "Kein Vorschlag für eine Fahrgemeinschaft wartet auf eine Bestätigung." };
  const l = offen.filter((v) => (!wann || (tag(v) >= wann.von && tag(v) <= wann.bis)) && (!orte.length || orte.some((x) => klein(x) === klein(v.baustelle))) && personen.every((p) => leute(v).some((x) => klein(x.name) === klein(p.name))));
  if (l.length !== 1) return { halt: l.length ? "Mehrere Vorschläge passen. Nenn bitte den Tag, die Baustelle und den Fahrer. Zum Beispiel: Bestätige die Fahrt von Max Muster nach Hanau am 12.01.2027" : "Zu diesen Angaben gibt es keinen offenen Vorschlag.", zeilen: [["Offene Vorschläge", kurz((l.length ? l : offen).map(nenn), 4)]] };
  const v = l[0]; const [{ fgAktualitaet }, { fahrzeugNutzungssperre }] = await Promise.all([import("../fahrgemeinschaft/logic.js"), import("../fuhrpark/logic.js")]);
  const f = fuhr.fahrzeuge.find((x) => x && x.id === v.fahrzeugId); const treffpunkt = txt(v.treffpunkt || v.unterkunftName), abfahrtZeit = txt(v.abfahrtEmpfohlen || v.uhrzeit);
  const zeilen = [["Tag", anzeigeTag(tag(v))], ["Baustelle", txt(v.baustelle)], ["Fahrer", txt((v.fahrer || {}).name) || "offen"], ["Mitfahrer", (v.mitfahrer || []).map((m) => txt(m.name)).join(", ") || "niemand"], ["Fahrzeug", f ? f.kennzeichen : v.fahrzeugId === "privat" ? "privates Auto" : "nicht genannt"], ["Abfahrt", abfahrtZeit ? `${abfahrtZeit} Uhr` : "nicht genannt"], ["Treffpunkt", treffpunkt || "nicht genannt"]];
  if (v.simulation) return { halt: "Hier sind Schichten noch nicht bestätigt. Erst die Schichten bestätigen lassen, dann die Fahrt.", zeilen };
  const eintraege = schichten(o, null, tag(v), tag(v)).map((x) => ({ name: x.name, baustelle: x.ort, status: x.status })); const pruefen = { eintraege, fahrzeuge: fuhr.fahrzeuge, sperreFn: fahrzeugNutzungssperre, fuehrerscheine: fuhr.fuehrerscheine || {} };
  const alt = fgAktualitaet({ ...v, status: "Bestätigt" }, pruefen); if (alt.length) return { halt: `Der Vorschlag passt nicht mehr: ${alt.map((x) => x.text).join(" · ")}`, zeilen };
  return { zeilen, schritt: { porte: DRITTE_TUER.FAHRT, args: { vorschlagId: v.id, treffpunkt, abfahrtZeit, eintraege, ...profil(o) }, text: "Die Fahrt bestätigen; Fahrer und Mitfahrer bekommen eine Nachricht" } };
}

// ---- 2. l'objectif de la semaine -----------------------------------------------------
async function zielLesen(o) {
  const { kopf, text: t0 } = teilen(o.satz); const fr = /\bwochenziel/iu.test(kopf) ? null : FRIST.exec(datumZahlen(t0)), bis = fr ? tagLesen(fr[1], o.jetzt) : null, text = fr && bis ? txt(datumZahlen(t0).replace(fr[0], "")).replace(/[,;.]+$/u, "") : t0;   // « Leg ein Ziel an: … bis 15.01. » : das Ziel der Woche, in der es fertig sein soll
  const mo = bis ? montag(bis) : wocheVon(kopf, o.jetzt); const an = abteilungIm(kopf); const zeilen = [["Woche", mo ? `KW ${kwVon(mo)}, ab ${anzeigeTag(mo)}` : "nicht verstanden"], ["Für", an ? DROLE_LABEL[an] || an : "alle, ohne eigene Nachricht"]];
  if (!mo || !text) return { halt: "Was ist das Ziel? Zum Beispiel: Setz das Wochenziel für die Verwaltung: Alle Dokumente sind am Freitag gültig", zeilen };
  const l = await o.lesen.koordination(o.kontext.drole); if (!l) return { halt: "Die Ziele sind nicht gelesen. Es wird nichts geändert.", zeilen };
  const da = (l.ziele || []).filter((z) => z && z.periode === "woche" && z.datum && montag(txt(z.datum).slice(0, 10)) === mo && (z.rolle || null) === an);
  if (da.some((z) => klein(z.titel) === klein(text))) return { halt: "Dieses Ziel steht schon für diese Woche.", zeilen: [...zeilen, ["Ziel", text]] };
  return { zeilen: [...zeilen, ["Ziel", text], ...(da.length ? [["Schon gesetzt", kurz(da.map((z) => txt(z.titel)))]] : [])], schritt: { porte: DRITTE_TUER.ZIEL, args: { titel: text, datum: mo, rolle: an, ruf: rufNeu(), profil: o.kontext.drole }, text: an ? `Das Ziel setzen; ${DROLE_LABEL[an] || an} bekommt eine Nachricht` : "Das Ziel für diese Woche setzen" } };
}

// ---- 3. une mesure pour un écart ouvert ------------------------------------------------
async function massnahmeLesen(o) {
  const { kopf, text } = teilen(o.satz); const alle = await o.lesen.abweichungen(); if (!Array.isArray(alle)) return { halt: "Die Abweichungen sind nicht gelesen. Es wird nichts geändert." };
  const offen = alle.filter((n) => n && !n.abschluss && !n.deletedAt); if (!offen.length) return { halt: "Es gibt keine offene Abweichung." };
  const bsp = "Zum Beispiel: Lege eine Maßnahme zu Hanau an: Absperrung erneuern, Max Muster, bis 15.01.2027"; const k = klein(kopf.replace(/["„“”»«]/gu, "")); const ort = (n) => txt((n.ziel || {}).bezeichnung || (n.ziel || {}).id); const nenn = (n) => [ort(n), txt(n.titel)].filter(Boolean).join(": ");
  const gesagt = klein(((/["„“»«]([^"„“”»«]{4,})["“”»«]/u.exec(kopf)) || [])[1] || "");   // « zu „Absperrung unvollständig“ » : le début du titre suffit, s'il n'en désigne qu'un
  const mitTitel = offen.filter((n) => klein(n.titel).length > 3 && (k.includes(klein(n.titel)) || (gesagt && klein(n.titel).includes(gesagt)))); const l = mitTitel.length ? mitTitel : offen.filter((n) => ort(n) && nennt(kopf, ort(n))); const n = l.length === 1 ? l[0] : offen.length === 1 && text && /ma(?:ß|ss)nahme\s+an$/iu.test(kopf) ? offen[0] : null;
  if (!n) return { halt: `${l.length ? "Mehrere Abweichungen passen. Nenn bitte ihren Titel." : "Zu welcher Abweichung?"} ${bsp}`, zeilen: [["Offene Abweichungen", kurz((l.length ? l : offen).map(nenn), 4)]] };
  const p = eine(text, o); if (p.halt) return { ...p, zeilen: [["Abweichung", nenn(n)]] }; const m = FRIST.exec(text); const frist = m ? tagLesen(m[1], o.jetzt) : null;
  const was = text.replace(FRIST, "").split(/[,;]\s*/u).map(txt).filter((x) => x && !(p.person && klein(x.replace(/^(?:verantwortlich(?:\s+ist)?:?|durch|von|für)\s+/iu, "")) === klein(p.person.name))).join(", ").replace(/[.\s]+$/u, "");
  const zeilen = [["Abweichung", nenn(n)], ["Maßnahme", was || "fehlt"], ["Verantwortlich", p.person ? p.person.name : "fehlt"], ["Bis", frist ? anzeigeTag(frist) : "fehlt"]];
  if (!was || !p.person || !frist) return { halt: `Wily braucht die Maßnahme, eine verantwortliche Person und eine Frist. ${bsp}`, zeilen };
  return { zeilen, schritt: { porte: DRITTE_TUER.MASSNAHME, args: { id: n.id, text: was, verantwortlich: p.person.name, verantwortlichId: p.person.maId, frist, ruf: rufNeu(), profil: o.kontext.drole }, text: "Die Maßnahme in den Vorgang der Qualität eintragen" } };
}

// ---- 4. une formation ----------------------------------------------------------------------
const ZEITRAUM = new RegExp(`[,;]?\\s*(?:\\bvo[nm]\\s+${TAGWORT}\\s+bis\\s+(?:zum\\s+)?${TAGWORT}|\\b(?:am\\s+)?${TAGWORT})(?=[\\s,;.]|$)`, "iu"); const ORT = /[,;]?\s*\bort:?\s+(.+)$/iu;
/** S2 25.12 : « Lege eine Schulung für Max Muster und Erika Muster an: … » : je Person eine Schulung, eine Karte. */
async function schulungLesen(o) {
  const t = teilen(mitZitat(o.satz)), P = t.text ? personenImSatz(datumZahlen(t.kopf), maVon(o.welt)) : null; if (!P || P.mehrdeutig.length || P.personen.length < 2) return schulungEine(o);
  const l = []; for (const p of P.personen) l.push([p, await schulungEine({ ...o, satz: `Lege eine Schulung für ${p.name} an: ${t.text}` })]); const gut = l.filter(([, x]) => x.schritt), nicht = l.filter(([, x]) => !x.schritt); if (!gut.length) return nicht[0][1];
  return { zeilen: [["Personen", gut.map(([p]) => p.name).join(", ")], ...gut[0][1].zeilen.filter(([k]) => k !== "Person" && !/^schicht/iu.test(k)), ...nicht.map(([p, x]) => [p.name, txt(x.halt)])], offen: [...new Set(gut.flatMap(([, x]) => x.offen || []))], schritte: gut.map(([, x]) => x.schritt) };
}
/** « am 15.12.2026 », vorbei und mit Jahr gesagt : die Schulung war schon und wird nachgetragen. */
const warSchon = (s) => { const l = [...s.matchAll(/(\d{1,2})\.(\d{1,2})\.(20\d{2})(?!\d)/gu)].map((m) => `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`).filter((t) => !Number.isNaN(Date.parse(t))); return l.length && l.length < 3 && l[0] <= l.at(-1) ? { von: l[0], bis: l.at(-1) } : null; };
async function schulungEine(o) {
  const geteilt = teilen(mitZitat(o.satz)), kopf = datumZahlen(geteilt.kopf), text = datumZahlen(geteilt.text || ""); const p = eine(kopf, o); if (p.halt) return p; const wann = periodeLesen(kopf, o.jetzt) || periodeLesen(text, o.jetzt) || warSchon(`${kopf} ${text}`); const wo = ORT.exec(text); const ort = wo ? txt(wo[1].replace(ZEITRAUM, "")).replace(/[.,;]+$/u, "") : "";
  let thema = txt(text.replace(ORT, "").replace(ZEITRAUM, "")).replace(/^[,;\s]+|[.,;\s]+$/gu, "");
  // A6 24.12 : « Trag für … eine Schulung Brandschutz am 15.01. ein » : das Thema steht gleich nach dem Wort Schulung
  if (!thema && p.person) { const k = kopf.replace(ORT, "").replace(ZEITRAUM, "").split(p.person.name).join("·"), m = /\b(?:schulung|unterweisung|lehrgang)\s+(?:(?:in|zu|zum|zur|über)\s+)?(.+)$/iu.exec(k); if (m) thema = txt(m[1].replace(/\s*\b(?:für|von|mit)\s+·.*$/iu, "").replace(/·/gu, " ").replace(/\s+(?:ein|an)[\s.!]*$/iu, "")).replace(/^(?:ein|an|für|von|mit)$/iu, "").replace(/[.,;:\s]+$/u, ""); }
  // Z0 25.12 : « die Erste-Hilfe-Schulung », « eine Brandschutzschulung » : das Thema steht im Wort selbst
  if (!thema && p.person) { const m = /(?:^|\s)((?:\p{Lu}[\p{L}\d]*[-\s])*(?:jährlich\p{L}*\s+)?[\p{L}-]*?)(schulung|unterweisung|lehrgang)(?![\p{L}])/iu.exec(kopf.replace(ZEITRAUM, " ").split(p.person.name).join("·").replace(/(^|\s)(?:eine[nr]?|die|den|das|zur|zum)(?=\s)/giu, "$1·")), w = m ? (/[-\s]$/u.test(m[1]) ? m[1].replace(/-/gu, " ") : m[1] ? m[1] + m[2] : "").trim() : ""; if (w.length > 2) thema = w[0].toUpperCase() + w.slice(1); }
  const zeilen = [["Person", p.person ? p.person.name : "fehlt"], ["Thema", thema || "fehlt"], ["Zeitraum", wann ? spanne(wann) : "fehlt"], ...(ort ? [["Ort", ort]] : [])];
  // Z0 24.12 : « am 23.10. » dit en décembre est la formation d'octobre dernier, pas celle de l'an prochain ; la carte le dit, et l'année dite l'emporte toujours.
  let ohneJahr = ""; if (wann && !/\d{1,2}\.\d{1,2}\.\d{2,4}/u.test(kopf + text) && (new Date(`${wann.von}T12:00:00Z`) - o.jetzt) / 864e5 > 183) { const z = (iso) => `${Number(iso.slice(0, 4)) - 1}${iso.slice(4)}`; wann.von = z(wann.von); wann.bis = z(wann.bis); zeilen[2] = ["Zeitraum", spanne(wann)]; ohneJahr = `Ohne Jahr gesagt: gelesen als ${spanne(wann)}. Für das nächste Jahr sag das Jahr dazu.`; }
  if (!p.person || !thema || !wann) return { halt: "Wily braucht die Person, das Thema und den Zeitraum. Zum Beispiel: Lege eine Schulung für Max Muster an: Erste Hilfe, von 12.01.2027 bis 13.01.2027", zeilen };
  const v = wissen(o, "r_verwaltung"); if (v && Array.isArray(v.schulungen) && v.schulungen.some((s) => s && txt(s.mitarbeiterId) === p.person.maId && klein(s.thema) === klein(thema) && txt(s.von || s.datum).slice(0, 10) === wann.von)) return { halt: "Diese Schulung steht schon in der App.", zeilen };
  const s = { mitarbeiterId: p.person.maId, thema, von: wann.von, bis: wann.bis, ort: ort || null }; const { schulungFehler } = await import("../verwaltung/logic.js"); const fehler = schulungFehler(s); if (fehler) return { halt: fehler, zeilen };
  const da = schichten(o, p.person.name, wann.von, wann.bis);
  return { zeilen: [...zeilen, schichtZeile(da)], offen: [...(ohneJahr ? [ohneJahr] : []), ...(v ? [] : ["Ob diese Schulung schon eingetragen ist, konnte Wily gerade nicht nachsehen."]), ...(wann.bis < berlinTag(o.jetzt) ? [] : [`An diesen Tagen lässt sich ${p.person.name} nicht mehr neu einplanen.${da.length ? " Die Schichten oben bleiben im Plan stehen: bitte dort umbesetzen." : ""}`]), "Kosten trägt Wily nicht ein. Das machst du bei den Schulungen."],
    schritt: { porte: DRITTE_TUER.SCHULUNG, args: { schulung: s, ruf: rufNeu() }, text: `Die Schulung für ${p.person.name} anlegen` } };
}

// ---- 5. les instructions obligatoires : les groupes « Unterweisung » que je gère ------------
async function unterweisungLesen(o) {
  const p = eine(o.satz, o); if (p.halt) return p; const r = await o.lesen.gruppen(); if (!r || !Array.isArray(r.gruppen)) return { halt: "Die Unterweisungen sind nicht gelesen. Es wird nichts geändert." };
  const alle = r.gruppen.filter((g) => g && g.typ === "unterweisung" && g.verwalter); if (!alle.length) return { halt: "Du verwaltest keine Unterweisung. Zuweisen kann, wer die Gruppe verwaltet." };
  const genannt = alle.filter((g) => klein(o.satz).includes(klein(g.name))); const l = genannt.length ? genannt : alle;
  if (!p.person) return { halt: "Wily braucht eine Person. Zum Beispiel: Weise Max Muster die Pflichtunterweisungen zu", zeilen: [["Deine Unterweisungen", kurz(alle.map((g) => txt(g.name)))]] };
  const neu = []; const nicht = []; for (const g of l) { const k = await o.lesen.kandidaten(g.id); if (!Array.isArray(k)) return { halt: "Die Unterweisungen sind nicht gelesen. Es wird nichts geändert." }; const t = k.filter((x) => x && klein(x.name) === klein(p.person.name)); if (t.length > 1) return { halt: `${p.person.name}: mehrere Konten heißen so. Bitte in der Gruppe selbst auswählen.` }; if (t.length) neu.push({ gruppe: g.id, name: txt(g.name), profilId: t[0].id }); else nicht.push(txt(g.name)); }
  const zeilen = [["Person", p.person.name], ...(neu.length ? [["Neu dabei", kurz(neu.map((x) => x.name))]] : []), ...(nicht.length ? [["Schon dabei oder ohne Konto", kurz(nicht)]] : [])];
  if (!neu.length) return { halt: `${p.person.name} ist schon überall dabei oder hat kein Konto in der App.`, zeilen };
  return { zeilen, offen: ["Unterweisungen, die andere verwalten, sieht Wily hier nicht."], schritt: { porte: DRITTE_TUER.UNTERWEISUNG, args: { gruppen: neu.map(({ gruppe, profilId, name }) => ({ gruppe, profilId, name })) }, text: `${p.person.name} in ${neu.length === 1 ? "diese Unterweisung" : `diese ${neu.length} Unterweisungen`} aufnehmen` } };
}

// ---- 6. sortir du matériel pour une Schicht ----------------------------------------------------
const wortRe = (w) => mitGrenze(`${w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s+/gu, "\\s+")}\\p{L}{0,2}(?![\\p{L}\\d])`);
async function ausgabeLesen(roh) {
  const gm = /(?:,|\s)\s*(?:weil|denn|grund:?)\s+(\S.{2,})$/iu.exec(roh.satz), grund = gm ? txt(gm[1]).replace(/[.!]+$/u, "") : "", o = { ...roh, satz: mitZiffern(gm ? roh.satz.slice(0, gm.index) : roh.satz) };   // « eine Warnleuchte » : une ; « …, weil er sie mitnimmt » : der Grund, wie im Material (S2 25.12)
  const q = wissen(o, "r_material"); if (!q || !Array.isArray(q.inventar) || !Array.isArray(q.bewegungen)) return { halt: "Das Material ist nicht gelesen. Es wird nichts gebucht." }; const p = eine(o.satz.replace(/:\s/u, " "), o); if (p.halt) return p;
  const wann = periodeLesen(o.satz, o.jetzt); const heute = berlinTag(o.jetzt); const tag = wann ? wann.von : heute; const bsp = "Zum Beispiel: Bereite die Ausgabe vor: 2 Helme für Max Muster in Hanau am 12.01.2027";
  const kurzName = (a) => txt(txt(a.name).replace(/\s*\([^)]*\)\s*$/u, "")) || txt(a.name);   // « Absperrgitter (neu) » se dit « Absperrgitter » ; deux articles du même mot : on demande
  const voll = q.inventar.filter((a) => a && !a.deletedAt && !a.archiviert && txt(a.name)); const suche = (name) => voll.filter((a) => wortRe(name(a)).test(o.satz)).sort((a, b) => name(b).length - name(a).length);
  const ganz = suche((a) => txt(a.name)); const wie = ganz.length ? (a) => txt(a.name) : kurzName; const treffer = ganz.length ? ganz : suche(kurzName); const l = treffer.filter((a) => wie(a).length === wie(treffer[0]).length); const a = l.length === 1 ? l[0] : null;
  const vor = a ? o.satz.slice(0, wortRe(wie(a)).exec(o.satz).index) : ""; const z = /(\d{1,4}(?:,\d{1,2})?)\s*(?:x|×|stk\.?|stück|\p{L}{1,8})?\s*$/iu.exec(vor); const menge = z ? Number(z[1].replace(",", ".")) : null;
  const genannt = ortGenannt(o.satz, o.welt); let dort = [];
  if (!p.person && genannt && !werIstNeu(o.satz)) { dort = maVon(o.welt).filter((m) => m && schichten(o, m.name, tag, tag).some((x) => klein(x.ort) === klein(genannt))); if (dort.length === 1) p.person = eine(dort[0].name, o).person || null; }   // ohne Namen : wer an dem Tag dort eingeplant ist, nimmt es mit
  const da = p.person ? schichten(o, p.person.name, tag, tag) : []; const eigene = [...new Set(da.map((x) => x.ort).filter(Boolean))]; const ort = genannt || (eigene.length === 1 ? eigene[0] : null);
  const zeilen = [["Material", a ? txt(a.name) : "fehlt"], ["Menge", menge ? `${String(menge).replace(".", ",")} ${txt(a && a.einheit) || "Stück"}` : "fehlt"], ["Bekommt", p.person ? p.person.name : "fehlt"], ["Baustelle", ort || "fehlt"], ["Tag", anzeigeTag(tag)]];
  const weg = a ? null : artikelFehlt(o.satz, o.welt); if (weg) return { halt: weg, zeilen: p.person ? [["Bekommt", p.person.name]] : [] };
  if (wann && wann.von !== wann.bis) return { halt: `Bitte nur einen Tag nennen. ${bsp}`, zeilen };
  if (l.length > 1) return { halt: "Mehrere Artikel heißen so. Bitte im Material selbst auswählen.", zeilen }; if (!a || !menge || !p.person || !ort) return { halt: (!p.person && werIstNeu(o.satz)) || (a && menge && ort && !p.person ? (dort.length ? `Wer nimmt es mit? Dort eingeplant: ${dort.slice(0, 6).map((m) => m.name).join(", ")}. Sag zum Beispiel: Bereite die Ausgabe vor: ${String(menge).replace(".", ",")} ${txt(a.name)} für ${dort[0].name} in ${ort} am ${anzeigeTag(tag)}` : `Am ${anzeigeTag(tag)} ist in ${ort} noch niemand eingeplant. Nenn mir, wer das Material mitnimmt.`) : null) || (a && p.person && menge && !ort ? `Für welche Baustelle? ${p.person.name} ist an diesem Tag nicht eingeplant. ${bsp}` : `Wily braucht Menge, Material, Person und Baustelle. ${bsp}`), zeilen };
  const { artikelStand } = await import("../material/logic.js"); const lager = artikelStand(a, q.bewegungen, { verbrauch: q.verbrauch }).imLager; zeilen.push(["Im Lager", String(lager).replace(".", ",")]);
  if (menge > lager) return { halt: "So viel ist nicht im Lager.", zeilen }; const fremd = !eigene.some((x) => klein(x) === klein(ort)); if (fremd && !grund) return { halt: `${p.person.name} ist an diesem Tag dort nicht eingeplant. Mit einem Grund buche ich es trotzdem. Zum Beispiel: Gib ${p.person.name} ${String(menge).replace(".", ",")} ${txt(a.name)} für ${ort} aus, weil sie dort fehlen`, zeilen }; if (fremd) zeilen.push(["Grund", grund]);
  return { zeilen, schritt: { porte: DRITTE_TUER.AUSGABE, args: { artikelId: a.id, menge, baustelle: ort, empfaenger: p.person.name, empfaengerId: p.person.maId, ...(fremd ? { grund } : {}), geplantFuer: tag > heute ? tag : null, orte: orteIm(o.welt), ruf: rufNeu(), ...profil(o) }, text: tag > heute ? `Die Ausgabe für den ${anzeigeTag(tag)} buchen` : "Die Ausgabe jetzt buchen" } };
}

// ---- 7. un besoin de matériel : une tâche pour le Material (le plan ne change pas) ----------------
const AM_TAG = new RegExp(`(?:^|\\s)(?:am|ab|für)\\s+(?:den\\s+|dem\\s+)?(${TAGWORT})(?=$|[\\s,.;:])`, "iu"), LEUTE = /(?:^|\s)(?:\d{1,2}|eine?n?|zwei|drei|vier|fünf|sechs)\s+(?:weitere\s+|mehr\s+)?(?:leute|mann|helfer\p{L}*|person(?:en)?|mitarbeiter\p{L}*|kollegen|sipos?|sakras?|sas?|büps?|be|bediener|posten|sicherungsposten|sicherungsaufsicht\p{L}*|bahnübergangsposten)(?![\p{L}])/iu;
async function bedarfLesen(o) {
  const { kopf, text } = teilen(o.satz); const m = FRIST.exec(text) || FRIST.exec(kopf) || AM_TAG.exec(text) || AM_TAG.exec(kopf); const bis = m ? tagLesen(m[1], o.jetzt) : null; const was = txt(text.replace(FRIST, "").replace(AM_TAG, "")).replace(/[.,;\s]+$/u, ""); const ort = orteImSatz(kopf, o.welt)[0] || null;
  const zeilen = [["Auftrag", ort || "fehlt"], ["Gebraucht", was || "fehlt"], ["Bis", bis ? anzeigeTag(bis) : "fehlt"]]; if (!ort || !was || !bis) return { halt: "Wily braucht die Baustelle, was fehlt (Material oder Leute) und einen Tag. Zum Beispiel: Lege den Bedarf für den Auftrag Hanau an: 10 Helme, bis 12.01.2027", zeilen };
  if (LEUTE.test(was)) {   // MA-3 25.12 : « 2 SIPO » sind Menschen, kein Material ; die Aufgabe ging an die Materialwirtschaft
    if (o.kontext.drole === "einsatzleiter") return { halt: `Leute planst du im Wochenplan ein. Zum Beispiel: Wer ist am ${anzeigeTag(bis)} noch frei?`, zeilen };
    return { zeilen: [...zeilen.slice(0, 2), ["Am", anzeigeTag(bis)], ["Geht an", DROLE_LABEL.einsatzleiter || "Einsatzleitung"]], offen: ["Der Bedarf geht als Aufgabe an die Einsatzleitung. Sie plant die Leute ein."], schritt: { porte: "aufgabeAnlegen", args: { an: "einsatzleiter", titel: `Leute gebraucht in ${ort} am ${anzeigeTag(bis)}: ${was}`, bis, profil: o.kontext.drole, ruf: rufNeu() }, text: "Die Aufgabe an die Einsatzleitung geben" } };
  }
  return { zeilen: [...zeilen, ["Geht an", DROLE_LABEL.material || "Material"]], offen: ["Der Bedarf geht als Aufgabe an das Material. Im Plan ändert sich nichts."], schritt: { porte: "aufgabeAnlegen", args: { an: "material", titel: `Bedarf für ${ort}: ${was}`, bis, profil: o.kontext.drole, ruf: rufNeu() }, text: "Die Aufgabe an das Material geben" } };
}

// ---- 8. le rapport de la semaine ---------------------------------------------------------------------
async function berichtLesen(o) {
  const { kopf, text } = teilen(o.satz); const ich = o.kontext.drole; const mo = wocheVon(kopf, o.jetzt, true); if (!mo) return { halt: "Diese Woche versteht Wily nicht. Zum Beispiel: Erstell den Wochenbericht für KW 52" };
  const s = await o.lesen.koordination(ich); if (!s || !Array.isArray(s.todos)) return { halt: "Die Aufgaben und Berichte sind nicht gelesen. Es wird nichts gesendet." }; const { istEndzustand, berichtFehler } = await import("../koordination/logic.js");
  const so = berlinTagPlus(mo, 6); const meine = s.todos.filter((t) => t && t.besitzerRolle === ich); const tag = (v) => (v ? berlinTag(new Date(v)) : ""); const heute = berlinTag(o.jetzt);
  const fertig = meine.filter((t) => tag(t.erledigtAm) >= mo && tag(t.erledigtAm) <= so); const offen = meine.filter((t) => !istEndzustand(t) && t.status !== "erledigt"); const spaet = offen.filter((t) => t.deadline && tag(t.deadline) < heute); const fest = offen.filter((t) => t.status === "blockiert");
  const satz = (wort, l) => `${wort}: ${l.length}${l.length ? ` (${kurz(l.map((t) => txt(t.titel)), 6)})` : ""}`; const inhalt = text || [satz("Erledigt", fertig), satz("Heute offen", offen), satz("Davon überfällig", spaet), satz("Davon blockiert", fest)].join("\n"); const titel = `Wochenbericht KW ${kwVon(mo)}`;
  const zeilen = [["Bericht", titel], ["Von", DROLE_LABEL[ich] || ich], ...(text ? [["Text", text]] : inhalt.split("\n").map((z) => { const i = z.indexOf(": "); return [z.slice(0, i), z.slice(i + 2)]; }))];
  const fehler = berichtFehler({ abteilung: ich, titel, periode: "woche", datum: mo }); if (fehler) return { halt: fehler, zeilen }; const da = (s.berichte || []).filter((b) => b && b.abteilung === ich && b.periode === "woche" && b.datum && montag(txt(b.datum).slice(0, 10)) === mo && !b.archiviert);
  return { zeilen, offen: da.length ? [`Für diese Woche gibt es schon ${da.length === 1 ? "einen Bericht" : `${da.length} Berichte`} von dir. Dieser kommt dazu.`] : [], schritt: { porte: DRITTE_TUER.BERICHT, args: { abteilung: ich, titel, text: inhalt, datum: mo, ruf: rufNeu() }, text: "Den Wochenbericht senden" } };
}

// ---- 9. un accès à l'app : un vrai e-mail part, il ne se rappelle pas ----------------------------------
async function einladungLesen(o) {
  if (!darfMitarbeiterEinladen(o.kontext.drole)) return { halt: "Das gehört nicht zu deinem Bereich." }; const p = eine(o.satz, o); if (p.halt) return p; if (!p.person) return { halt: "Wily braucht eine Person aus der App. Zum Beispiel: Lade Max Muster zur App ein" };
  const m = maVon(o.welt).find((x) => txt(x.id) === p.person.maId) || {}; const mail = txt(m.email); const zeilen = [["Person", p.person.name], ["E-Mail", mail || "fehlt"]];
  if (!mail) return { halt: "Bei dieser Person steht keine E-Mail. Bitte zuerst in den Stammdaten eintragen.", zeilen }; const konten = await o.lesen.konten(); if (!Array.isArray(konten)) return { halt: "Die Konten sind nicht gelesen. Es wird nichts gesendet.", zeilen };
  const { mailGleich } = await import("../verwaltung/einladung.js"); const k = konten.filter((c) => c && (txt(c.mitarbeiter_id) === p.person.maId || mailGleich(c.email, mail)));
  if (k.length) return { halt: k.some((c) => c.confirmed) ? "Diese Person hat schon ein Konto in der App." : "Die Einladung ist schon verschickt, aber noch nicht angenommen. Erneut senden kannst du in den Stammdaten.", zeilen };
  return { zeilen: [...zeilen, ["Zugang", "als Mitarbeiter"]], offen: ["Die E-Mail geht sofort raus und lässt sich nicht zurücknehmen."], schritt: { porte: DRITTE_TUER.EINLADUNG, args: { maId: p.person.maId, email: mail, profil: o.kontext.drole }, text: `Die Einladung an ${mail} senden` } };
}

/** `auftrag` : la ligne de l'échelle d'autonomie. L'Einladung prend la ligne stricte (une décision), pas celle des nouvelles : elle ne se rappelle pas. */
export const GESTEN_DRITTE = Object.freeze([
  { id: "fahrt", titel: "Fahrt bestätigen", auftrag: "fahrgemeinschaft-zusammenstellen", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], alle: true, re: /^(?:bitte\s+)?bestätig\S*\b.*\b(?:fahrt|fahrgemeinschaft)\b/iu, lesen: fahrtLesen },
  { id: "ziel", titel: "Wochenziel setzen", auftrag: "aufgabe-zuweisen", ansichten: ["ziele"], recht: ["ziele"], re: /^(?:bitte\s+)?(?:(?:setz|leg)\S*\b.*\bwochenziel|(?:setz|leg|erstell|mach)\S*\s+(?:für\s+.+?\s+)?(?:ein|das|als)\s+(?:neues\s+)?ziel\b[^:]*:)/iu, lesen: zielLesen },
  { id: "massnahme", titel: "Maßnahme anlegen", auftrag: "aufgabe-zuweisen", ansichten: ["abweichungen"], recht: ["nichtkonformitaet_massnahme"], re: /^(?!.*ma(?:ß|ss)nahme[^:]*:.*(?:kosten|marge|gewinn|teuer))(?:bitte\s+)?(?:leg|trag|erfass)\S*\b(?:.*[^\p{L}\n\r])?ma(?:ß|ss)nahme/iu, lesen: massnahmeLesen },
  { id: "schulung", titel: "Schulung anlegen", auftrag: "aufgabe-zuweisen", ansichten: ["schulungen"], recht: ["verwaltung"], alle: true, re: /^(?:bitte\s+)?(?:leg|trag|plan)\S*\b.*(?:\bschulung|\p{L}(?:schulung|unterweisung)(?![\p{L}]))/iu, lesen: async (o) => { const x = await mitQuelle("r_verwaltung", schulungLesen)(o); return x.ausfall ? schulungLesen(o) : x; } },
  { id: "unterweisung", titel: "Unterweisung zuweisen", auftrag: "aufgabe-zuweisen", ansichten: null, re: /^(?:bitte\s+)?weis\S*\b.*unterweisung/iu, lesen: unterweisungLesen },
  { id: "ausgabe", titel: "Material ausgeben", auftrag: "aufgabe-zuweisen", ansichten: ["material"], recht: ["material"], alle: true, re: /^(?:bitte\s+)?bereite\b.*\bausgabe\b/iu, lesen: mitQuelle("r_material", mehrereAusgeben(ausgabeLesen)) },
  { id: "ausgabe_geben", titel: "Material ausgeben", auftrag: "aufgabe-zuweisen", ansichten: ["material"], recht: ["material"], re: MATERIAL_GEBEN, passt: materialGeben, lesen: mitQuelle("r_material", mehrereAusgeben(ausgabeLesen)) },
  { id: "bedarf", titel: "Bedarf anlegen", auftrag: "aufgabe-zuweisen", ansichten: ["material", "plan"], re: /^(?:bitte\s+)?(?:leg|trag|meld)\S*\b.*\bbedarf\b/iu, lesen: bedarfLesen },
  { id: "bericht", titel: "Wochenbericht senden", auftrag: "nachricht-senden", ansichten: ["berichte", "todos"], recht: ["koordination"], re: /^(?:bitte\s+)?(?:erstell|schreib|send|mach)\S*\b.*\bwochenbericht/iu, lesen: berichtLesen },
  { id: "einladung", titel: "Zur App einladen", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], wer: darfMitarbeiterEinladen, alle: true, re: /^(?:bitte\s+)?lade?\b.*\b(?:app|josan)\b/iu, lesen: einladungLesen },
]);
const koord = async () => (await import("../koordination/repository.js")).koordinationRepository; const chat = async () => (await import("../chat/gruppen.js")).gruppenServer;
export const LESEN_DRITTE = Object.freeze({
  fahrtVorschlaege: async () => { const { FAHRG_VORSCHLAG_KEY } = await import("../fahrgemeinschaft/repository.js"); const { sGetStand } = await import("../../lib/storage.js"); const x = await sGetStand(FAHRG_VORSCHLAG_KEY, null); return !x || x.gefallen ? null : Array.isArray((x.wert || {}).vorschlaege) ? x.wert.vorschlaege : []; },
  koordination: async (drole) => { const s = await (await koord()).uebersicht({ drole }); return s && !s.leseFehler ? s : null; },
  abweichungen: async () => (await import("../../lib/audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository.liste(),
  gruppen: async () => (await chat()).meine(), kandidaten: async (g) => (await chat()).kandidaten(g),
  konten: async () => { const r = await (await import("../../lib/adminTuer.js")).adminAufruf({ action: "list" }); return r && Array.isArray(r.profiles) ? r.profiles : null; },
});

export function dritteTueren() {
  const fg = () => import("../fahrgemeinschaft/repository.js"); const verw = async () => (await import("../verwaltung/repository.js")).verwaltungRepository; const mat = async () => (await import("../material/repository.js")).materialRepository; const nk = async () => (await import("../../lib/audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository;
  return {
    [DRITTE_TUER.FAHRT]: async ({ vorschlagId, treffpunkt, abfahrtZeit, eintraege, profil: rolle, schreibRechte, von: wer } = {}) => {
      const [{ fgVorschlagRepository, fahrgemeinschaftenRepository }, { fuhrparkRepository }, { fahrzeugNutzungssperre }] = await Promise.all([fg(), import("../fuhrpark/repository.js"), import("../fuhrpark/logic.js")]);
      const schon = (await fahrgemeinschaftenRepository.liste()).find((x) => x && x.quelleVorschlagId === vorschlagId && x.status === "Bestätigt"); if (schon) return { ok: true, id: schon.id, neu: false, hinweis: "Diese Fahrt war schon bestätigt." };
      const v = (await fgVorschlagRepository.liste()).find((x) => x && x.id === vorschlagId); if (!v) return nein("weg", "Diesen Vorschlag gibt es nicht mehr."); const f = await fuhrparkRepository.uebersicht(); if (!f || f.leseFehler) return nein("nicht_gelesen", "Die Fahrzeuge sind nicht gelesen. Es wird nichts bestätigt.");
      const r = await fahrgemeinschaftenRepository.bestaetigen({ ...v, treffpunkt, abfahrtZeit, rolle, schreibRechte, fahrzeuge: f.fahrzeuge, pruefung: { eintraege, fahrzeuge: f.fahrzeuge, sperreFn: fahrzeugNutzungssperre, fuehrerscheine: f.fuehrerscheine || {} } }, wer); return { ok: true, id: r.id, neu: true };
    },
    fahrtBestaetigenZurueck: async ({ von: wer, ergebnis } = {}) => { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Fahrt war schon vorher bestätigt."); await (await fg()).fahrgemeinschaftenRepository.bestaetigungAufheben(ergebnis.id, RUECKNAHME, wer); return { ok: true }; },
    [DRITTE_TUER.ZIEL]: async ({ titel, datum, rolle, ruf, von: wer } = {}) => { const z = await (await koord()).zielSpeichern({ titel, periode: "woche", datum, rolle, gesetztVon: wer, clientRequestId: ruf }); return { ok: true, id: z.id }; },
    wochenzielWeg: async ({ profil: drole, titel, ergebnis } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole }); if (s.leseFehler) return nein("nicht_gelesen", "Die Ziele sind nicht gelesen. Es wird nichts geändert."); const z = (s.ziele || []).find((x) => x && x.id === (ergebnis || {}).id); if (!z) return nein("weg", "Dieses Ziel gibt es nicht mehr.");
      if ((z.status || "offen") !== "offen" || txt(z.titel) !== txt(titel)) return nein("geaendert", "Das Ziel wurde inzwischen geändert. Es wird nichts gelöscht."); await repo.zielLoeschen(z.id, RUECKNAHME); return { ok: true };
    },
    [DRITTE_TUER.MASSNAHME]: async ({ id, text, verantwortlich, verantwortlichId, frist, ruf, profil: drole, von: wer } = {}) => { const r = await (await nk()).massnahmeHinzufuegen({ id, art: "korrektur", text, verantwortlich, verantwortlichId, frist, von: wer, drole, clientRequestId: ruf }); return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true, id: ((r.massnahme || (r.zusatz || {}).massnahme) || {}).id || null, ruf }; },
    massnahmeWeg: async ({ id, ruf, profil: drole, von: wer } = {}) => {
      const repo = await nk(); const n = (await repo.liste()).find((x) => x && x.id === id); const m = ((n || {}).massnahmen || []).find((x) => x && x.clientRequestId === ruf); if (!m) return nein("weg", "Hier ist nichts zurückzunehmen: diese Maßnahme stand schon vorher da."); if (m.gemeldetAm) return nein("begonnen", "Diese Maßnahme ist schon als erledigt gemeldet.");
      const r = await repo.massnahmeZurueckziehen({ id, massnahmeId: m.id, grund: RUECKNAHME, von: wer, drole }); return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true };
    },
    [DRITTE_TUER.SCHULUNG]: async ({ schulung, ruf } = {}) => { const s = await (await verw()).schulungSpeichern({ ...schulung, clientRequestId: ruf }); return { ok: true, id: s.id }; },
    schulungWeg: async ({ von: wer, ergebnis } = {}) => { const r = await (await verw()).schulungLoeschen((ergebnis || {}).id, { grund: RUECKNAHME, akteur: wer }); return r && r.schon ? nein("weg", "Diese Schulung ist nicht mehr da.") : { ok: true }; },
    [DRITTE_TUER.UNTERWEISUNG]: async ({ gruppen = [] } = {}) => { const g = await chat(); const neu = []; const weg = []; const unklar = []; let grund = null; for (const x of gruppen) { const ab = spurJetzt(); try { await g.mitgliederSetzen(x.gruppe, [x.profilId], []); neu.push(x); } catch (e) { if (urteil(e, ab).art !== "nein") { unklar.push(x.name); continue; } weg.push(x.name); grund = txt(e && e.message); } } if (unklar.length) return { ...nein(ANTWORT_FEHLT.code, `Nicht bestätigt: ${unklar.join(", ")}. ${ANTWORT_FEHLT.text}`), neu, teil: neu.length > 0 }; return neu.length ? { ok: true, neu, hinweis: weg.length ? `Nicht aufgenommen: ${weg.join(", ")}` : null } : nein("nicht_aufgenommen", grund || "Es wurde nichts geändert."); },
    unterweisungWeg: async ({ ergebnis } = {}) => { const g = await chat(); let offen = 0; const l = (ergebnis && ergebnis.neu) || []; for (const x of l) { try { await g.mitgliederSetzen(x.gruppe, [], [x.profilId]); } catch { offen += 1; } } return offen || !l.length ? nein("teilweise", `${offen} von ${l.length} Unterweisungen ließen sich nicht zurücknehmen.`) : { ok: true }; },
    [DRITTE_TUER.AUSGABE]: async ({ artikelId, menge, baustelle, empfaenger, empfaengerId, geplantFuer, orte, ruf, grund = "", von: wer } = {}) => { const b = await (await mat()).bewegungBuchen({ artikelId, typ: "ausgabe", baustelle, menge, wer, empfaenger, empfaengerId, empfaengerGeplant: !grund, ...(grund ? { abweichungGrund: grund } : {}), geplantFuer, gueltigeBaustellen: orte, clientRequestId: ruf }); return { ok: true, id: b.id }; },
    materialAusgabeStorno: async ({ profil: rolle, schreibRechte, ergebnis, von: wer } = {}) => { await (await mat()).ausgabeStornieren((ergebnis || {}).id, wer, RUECKNAHME, { rolle, schreibRechte }); return { ok: true }; },
    [DRITTE_TUER.BERICHT]: async ({ abteilung, titel, text, datum, ruf, von: wer } = {}) => { const b = await (await koord()).berichtSpeichern({ abteilung, titel, text, periode: "woche", datum, autor: wer, clientRequestId: ruf }); return { ok: true, id: b.id }; },
    wochenberichtWeg: async ({ abteilung, ergebnis } = {}) => {
      const id = (ergebnis || {}).id; const repo = await koord(); await repo.berichtLoeschen(id, RUECKNAHME);
      // Les cloches « Neuer Bericht » mènent à ce rapport : elles partent avec lui. Au mieux : le rapport est déjà effacé, un refus ici ne le fait pas revenir.
      try { const [{ berichtGemeldetNotifs }, { notificationsRepository }] = await Promise.all([import("../koordination/logic.js"), import("../notifications/repository.js")]); await notificationsRepository.zurueckziehenAlle(berichtGemeldetNotifs({ id, abteilung, periode: "woche" }).map((n) => n.id)); } catch { /* la cloche reste, le rapport est parti */ }
      return { ok: true };
    },
    /** L'état du compte est relu juste avant l'envoi : une invitation déjà partie n'en fait jamais partir une seconde. */
    [DRITTE_TUER.EINLADUNG]: async ({ maId, email, profil: drole } = {}) => {
      if (!darfMitarbeiterEinladen(drole)) return nein("keine_berechtigung", "Das gehört nicht zu deinem Bereich."); const [{ adminAufruf }, { mailGleich }] = await Promise.all([import("../../lib/adminTuer.js"), import("../verwaltung/einladung.js")]);
      const r = await adminAufruf({ action: "list" }); if (!r || !Array.isArray(r.profiles)) return nein("nicht_gelesen", "Die Konten sind nicht gelesen. Es wird nichts gesendet."); if (r.profiles.some((c) => c && (txt(c.mitarbeiter_id) === maId || mailGleich(c.email, email)))) return nein("konto_besteht", "Diese Person hat inzwischen ein Konto oder eine Einladung.");
      await adminAufruf({ action: "invite", email, role: "mitarbeiter", mitarbeiter_id: maId, redirectTo: typeof location !== "undefined" ? location.origin : undefined }); return { ok: true };
    },
  };
}
