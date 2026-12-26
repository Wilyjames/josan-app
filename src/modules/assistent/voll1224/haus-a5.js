// JOSAN HANDELN 15 (A5, 24.12.2026) — Unterkunft und Fahrgemeinschaft, die Aufträge, die noch fehlten :
// einen Aufenthalt verlängern, die Adresse der Unterkunft schicken, jemanden in ein Auto setzen oder herausnehmen, den Fahrer wechseln,
// allen Fahrern oder einer Person die Abfahrt schreiben. Jede Tür ist die des Bildschirms : sie prüft das Recht und den geschlossenen Monat ; nichts geht ohne « Ja ».
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { gleicherName } from "../../../lib/format.js";
import { txt, klein, nein, stand, nachrichten, tagLesen, TAGWORT, orteIm, orteImSatz, RUECKNAHME } from "../handelnBueroHilfe.js";
import { antwortBauen } from "./rechnen.js"; import { kurz, spanne, profil, leuteIm } from "./haus-hilfe.js"; import { hausIm } from "./haus-unterkunft.js"; import { jederTag } from "./angaben1225.js"; import { tageIm } from "./planFrei.js";

export const A5_TUER = Object.freeze({ LAENGER: "unterkunftVerlaengern", MITFAHRER: "fahrtMitfahrerSetzen", FAHRER: "fahrtFahrerSetzen", NEU: "unterkunftAnlegen" });
const UK_NICHT = "Die Unterkünfte sind nicht gelesen. Es wird nichts geändert."; const FG_NICHT = "Die Fahrgemeinschaften sind nicht gelesen. Es wird nichts geändert."; const GRUND = "Von Wily, auf Anweisung";
const lebend = (l) => l.filter((u) => u && txt(u.name) && !u.deletedAt && !u.archiviert); const tagVon = (x) => txt(x && x.datum).slice(0, 10);
const gleich = (a, b) => !!a && !!b && (txt(a.maId) && txt(b.maId) ? txt(a.maId) === txt(b.maId) : gleicherName(a.name, b.name));
const wer1 = (p) => txt(p && p.maId) || klein(p && p.name); const bildFg = (f) => [f.status, wer1(f.fahrer), (f.mitfahrer || []).map(wer1).sort().join("+")].join("|");
const KEINE_FRAGE = (s) => !/\?\s*$/u.test(s) && !/^(?:wer|wann|wo|was|welche\S*|wie|warum|lohnt|ob)\b/iu.test(s);

// ---- les mots du temps ---------------------------------------------------------------
const MONAT = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"]; const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 };
/** « bis Ende Januar », « bis 31.01. », « bis Freitag », « um eine Woche », « um 3 Nächte » : le nouveau dernier jour. `null` : pas dit. */
export function neuesEnde(satz, altBis, jetzt) {
  const s = txt(satz); const heute = berlinTag(jetzt); const e = new RegExp(`\\bbis\\s+(?:zum\\s+)?ende\\s+(?:des\\s+)?(${MONAT.join("|")}|monats?|jahres)(?:\\s+(20\\d\\d))?`, "iu").exec(s);
  if (e) {
    const w = klein(e[1]); let j = Number(e[2] || heute.slice(0, 4)); let m = w.startsWith("monat") ? Number(heute.slice(5, 7)) : w === "jahres" ? 12 : MONAT.indexOf(w) + 1;
    const letzter = (y, mo) => `${y}-${String(mo).padStart(2, "0")}-${String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, "0")}`; if (!e[2] && letzter(j, m) < heute) j += 1; return letzter(j, m);
  }
  const u = /\bum\s+(\d{1,3}|ein\p{L}*|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(n[aä]cht\p{L}*|tag\p{L}*|wochen?|monate?)\b/iu.exec(s);
  if (u && altBis) { const n = ZAHL[klein(u[1])] || Number(u[1]); if (!n) return null; if (/^monat/iu.test(u[2])) { const d = new Date(`${altBis}T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); } return berlinTagPlus(altBis, /^woche/iu.test(u[2]) ? n * 7 : n); }
  const b = new RegExp(`\\bbis\\s+(?:einschließlich\\s+)?(?:zum\\s+)?(${TAGWORT})`, "iu").exec(s); return b ? tagLesen(b[1], jetzt) : null;
}
/** Le jour dit dans la phrase (« morgen », « am Montag », « 28.12. ») ; sinon `null`. */
const tagIm = (satz, jetzt) => { const m = new RegExp(`(?:^|[^\\p{L}\\d.])(${TAGWORT})(?=[\\s,;:.!?]|$)`, "iu").exec(txt(satz)); return m ? tagLesen(m[1], jetzt) : null; };

// ---- Unterkunft : verlängern -----------------------------------------------------------
const BSP_LAENGER = "Zum Beispiel: Verlängere die Unterkunft von Max Muster bis 31.01.2027";
async function verlaengernLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: UK_NICHT }; const L = await import("../../unterkunft/logic.js"); const heute = berlinTag(o.jetzt);
  const h = hausIm(o.satz, q); if (h.viele) return { halt: "Mehrere Unterkünfte passen. Nenn bitte den ganzen Namen.", zeilen: [["Passen", kurz(h.viele.map((u) => txt(u.name)))]] };
  const { personen, halt } = leuteIm(o.satz, o, h.haus ? [h.haus.name, h.wort] : []); if (halt) return { halt }; if (personen.length !== 1) return { halt: `Für wen? ${BSP_LAENGER}` }; const p = personen[0];
  const l = lebend(q).filter((u) => !h.haus || u.id === h.haus.id).flatMap((u) => (u.belegungen || []).filter((b) => b && gleich(b, p) && (!b.bis || txt(b.bis).slice(0, 10) >= heute)).map((b) => ({ u, b }))).sort((x, y) => txt(x.b.von).localeCompare(txt(y.b.von)));
  const zeilen = [["Person", p.name]]; if (!l.length) return { zeilen, halt: `${p.name} ist in keiner Unterkunft eingetragen, die noch läuft. Das geht: Buche ${p.name} in eine Unterkunft, mit Haus und Nächten.` };
  const { u, b } = l.find((x) => txt(x.b.von).slice(0, 10) <= heute) || l[0]; const alt = txt(b.bis).slice(0, 10); zeilen.push(["Unterkunft", txt(u.name)], ["Bisher", spanne({ von: txt(b.von).slice(0, 10), bis: alt })]);
  if (!alt) return { zeilen, halt: "Dieser Aufenthalt hat kein Ende eingetragen. Er läuft weiter, es gibt nichts zu verlängern." };
  const neu = neuesEnde(o.satz, alt, o.jetzt); if (!neu) return { zeilen, halt: `Bis wann? ${BSP_LAENGER.replace("Max Muster", p.name)}` };
  if (neu <= alt) return { zeilen, halt: `Der Aufenthalt geht schon bis ${anzeigeTag(alt)}. Soll er früher enden, sag: Trag den Auszug von ${p.name} am ${anzeigeTag(neu)} ein` };
  const ab = berlinTagPlus(alt, 1); zeilen.push(["Neu bis", anzeigeTag(neu)]); const offen = []; const plaetze = Number(u.plaetze) || 0; const da = L.platzBelegung({ ...u, belegungen: (u.belegungen || []).filter((x) => x && x.id !== b.id) }, { von: ab, bis: neu });
  if (plaetze && da + 1 > plaetze) offen.push(`Das Haus ist in dieser Zeit überbelegt: ${da + 1} Personen auf ${plaetze} Plätzen.`);
  const k = L.hausKonflikte(q, { maId: p.maId, name: p.name, von: ab, bis: neu }, { ausserHaus: u.id }); if (k.length) offen.push(`${p.name} ist in dieser Zeit auch hier eingetragen: ${k.map((x) => `${x.haus} (${spanne({ von: x.von, bis: x.bis })})`).join(", ")}. Das kostet zweimal Miete.`);
  if (txt(b.bett)) { const bk = L.bettKonflikte(u, { bett: b.bett, von: ab, bis: neu }, { ausser: b.id }); if (bk.length) offen.push(`Bett ${txt(b.bett)} ist dann doppelt belegt, mit ${bk.map((x) => x.wer).join(", ")}.`); }
  offen.push("Vertrag und Miete der Unterkunft ändern sich nicht.");
  return { zeilen, offen, schritt: { porte: A5_TUER.LAENGER, args: { unterkunftId: u.id, belegungId: b.id, bis: neu, vorher: { von: b.von, bis: b.bis || "" }, ...profil(o) }, text: `Den Aufenthalt bis ${anzeigeTag(neu)} verlängern${txt(b.maId) ? "; die Person bekommt eine Nachricht" : ""}` } };
}

// ---- Unterkunft : die Adresse schicken ---------------------------------------------------
async function adresseLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: "Die Unterkünfte sind nicht gelesen. Es wird nichts gesendet." }; const heute = berlinTag(o.jetzt); const { personen, halt } = leuteIm(o.satz, o); if (halt) return { halt };
  if (!personen.length) return { halt: "Wem? Zum Beispiel: Schick Max Muster die Adresse seiner Unterkunft" }; const ohne = []; const post = [];
  for (const p of personen) {
    const l = lebend(q).flatMap((u) => (u.belegungen || []).filter((b) => b && gleich(b, p) && (!b.bis || txt(b.bis).slice(0, 10) >= heute)).map((b) => ({ u, b }))).sort((x, y) => txt(x.b.von).localeCompare(txt(y.b.von))); if (!l.length) { ohne.push(p.name); continue; }
    const { u, b } = l[0]; post.push({ name: p.name, maId: p.maId, text: [`Deine Unterkunft: ${txt(u.name)}`, txt(u.adresse) ? `Adresse: ${txt(u.adresse)}` : "", `${txt(b.von).slice(0, 10) > heute ? "Ab" : "Seit"} ${anzeigeTag(txt(b.von).slice(0, 10))}${b.bis ? `, bis ${anzeigeTag(txt(b.bis).slice(0, 10))}` : ""}`, txt(b.bett) ? (/^bett/iu.test(txt(b.bett)) ? txt(b.bett) : `Bett ${txt(b.bett)}`) : ""].filter(Boolean).join(". ") + ".", ohneAdresse: !txt(u.adresse), haus: txt(u.name) });
  }
  if (!post.length) return { halt: `${ohne.join(", ")}: in keiner Unterkunft eingetragen, die noch läuft. Es gibt keine Adresse zu schicken.` };
  const leer = post.filter((x) => x.ohneAdresse); if (leer.length === post.length) return { halt: `Bei ${kurz([...new Set(leer.map((x) => x.haus))])} ist keine Adresse eingetragen. Trag sie in der Unterkunft ein, dann schicke ich sie.` };
  const r = nachrichten(post.filter((x) => !x.ohneAdresse), { ...o, zeilen: [], mitText: false }); return { ...r, offen: [...(r.offen || []), ...(/schlüssel|\bcode\b/iu.test(o.satz) ? ["Der Code für den Schlüssel geht nicht mit: Er steht nicht in der App. Schick ihn bitte selbst."] : []), ...(ohne.length ? [`Ohne Unterkunft, bekommt nichts: ${ohne.join(", ")}`] : []), ...(leer.length ? [`Ohne eingetragene Adresse, bekommt nichts: ${leer.map((x) => x.name).join(", ")}`] : [])] };
}

// ---- Unterkunft : eine neue anlegen -------------------------------------------------------
const BSP_NEU = "Zum Beispiel: Lege die Unterkunft Pension Linde an: Lindenweg 7, 12345 Musterstadt, 4 Betten, Baustelle Hanau";
const HAUS_ART = "(?:unterkunft|pension|hotel|wohnung|ferienwohnung|haus|gasthof|monteurzimmer)";
async function neuLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: UK_NICHT }; const i = o.satz.indexOf(":"); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const rest = i > 0 ? txt(o.satz.slice(i + 1)) : "";
  const km = new RegExp(`\\b(?:neue[ns]?\\s+)?(${HAUS_ART})\\s+(.*)$`, "iu").exec(kopf); const roh = km ? txt(` ${km[2]}`.replace(/(?:\s+(?:an|ein|auf|hinzu|neu))+\s*[.!]*$/iu, "").replace(/^\s*(?:namens|mit\s+dem\s+namen)\s+/iu, "").replace(/[„“"»«]/gu, "")) : "";
  const art = km && /^(?:pension|hotel|gasthof)$/iu.test(km[1]) ? `${km[1][0].toUpperCase()}${km[1].slice(1).toLowerCase()} ` : ""; const nachher = !roh && i > 0 ? /^\p{Lu}[^,;]*?(?=\s*[,;.]|$)/u.exec(rest) : null, name = nachher ? txt(nachher[0]) : /^\p{Lu}/u.test(roh) ? `${art}${roh}` : ""; if (!name) { const wo = (/\bin\s+(\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)?)/u.exec(o.satz) || [])[1]; return { halt: `Wie heißt die Unterkunft? ${BSP_NEU}`, ...(wo ? { zeilen: [["Ort", wo]] } : {}) }; }
  if (lebend(q).some((u) => klein(u.name) === klein(name))) return { halt: `${name} gibt es schon. Ändern kannst du sie in der Unterkunft.`, zeilen: [["Name", name]] };
  const orte = orteIm(o.welt); const d = { name, adresse: "", plaetze: "", kostenMonat: "", baustelle: "" }; const adr = [], offenPreis = [];
  for (const t of (nachher ? rest.slice(nachher[0].length) : rest).split(/\s*[,;]\s*/u).map((x) => txt(x).replace(/[.!]+$/u, "")).filter(Boolean)) {
    const b = /^(\d{1,3})\s*(?:betten|bett|plätze|platz|schlafplätze)$/iu.exec(t); const e = /^(?:miete\s+)?(\d{1,6}(?:[.,]\d{1,2})?)\s*(?:€|euro)(?:\s+(?:miete|im\s+monat|monatlich|pro\s+monat))*$/iu.exec(t); const bs = /^(?:für\s+)?(?:die\s+)?baustelle\s+(.+)$/iu.exec(t); const ort = orte.find((x) => klein(x) === klein(bs ? bs[1] : t));
    if (b) d.plaetze = Number(b[1]); else if (e) d.kostenMonat = Number(e[1].replace(",", ".")); else if (ort) d.baustelle = ort; else if (bs) return { halt: `Die Baustelle „${txt(bs[1])}“ steht nicht im Plan. Schreib sie bitte so wie in der App.`, zeilen: [["Name", name]] }; else if (/\b(?:pro|je)\s+(?:nacht|bett|person|kopf|woche)\b/iu.test(t)) offenPreis.push(t); else adr.push(t);
  }
  d.adresse = adr.join(", "); const fehlt = [!d.adresse && "Adresse", !d.plaetze && "Betten", !d.baustelle && "Baustelle"].filter(Boolean);
  return { zeilen: [["Name", name], ["Adresse", d.adresse || "nicht genannt"], ["Betten", d.plaetze ? String(d.plaetze) : "nicht genannt"], ["Baustelle", d.baustelle || "nicht genannt"], ...(d.kostenMonat !== "" ? [["Miete im Monat", `${d.kostenMonat.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`]] : [])],
    offen: [...(fehlt.length ? [`Nicht genannt: ${fehlt.join(", ")}. Das trägst du in der Unterkunft nach, oder du sagst es gleich dazu. ${BSP_NEU}`] : []), ...(offenPreis.length ? [`Der Preis „${offenPreis.join(", ")}“ wird nicht gespeichert: die App führt die Miete im Monat. Sag zum Beispiel: 1200 Euro im Monat.`] : []), "Vermieter, Vertrag und Kaution trägst du in der Unterkunft ein."],
    schritt: { porte: A5_TUER.NEU, args: { daten: d, ...profil(o) }, text: `Die Unterkunft ${name} anlegen` } };
}

// ---- Fahrgemeinschaft ---------------------------------------------------------------------
const LEBT = ["Bestätigt", "Problem", "Änderung erforderlich"]; const leute = (f) => [f && f.fahrer, ...((f && f.mitfahrer) || [])].filter((x) => x && txt(x.name));
const fahrtText = (f) => [`Deine Fahrt am ${anzeigeTag(tagVon(f))} nach ${txt(f.baustelle)}`, f.abfahrtZeit ? `Abfahrt ${txt(f.abfahrtZeit)} Uhr` : "", f.treffpunkt ? `Treffpunkt ${txt(f.treffpunkt)}` : "", (f.fahrer || {}).name ? `Fahrer ${txt(f.fahrer.name)}` : ""].filter(Boolean).join(", ");
const autoWort = (f) => `${anzeigeTag(tagVon(f))}, ${txt(f.baustelle)}, Fahrer ${txt((f.fahrer || {}).name) || "offen"}`;
/** Les autos qui roulent ce jour-là (ou, sans jour dit, au premier jour à venir où l'une de ces personnes est dans une auto). */
async function autos(o, personen) {
  const W = await o.lesen.fahrtWelt(); if (!W) return null; const heute = berlinTag(o.jetzt); const gesagt = tagIm(o.satz, o.jetzt); const alle = W.fgs.filter((f) => f && !f.deletedAt && LEBT.includes(f.status || "Bestätigt") && tagVon(f) >= heute);
  const tag = gesagt || [...new Set(alle.filter((f) => personen.some((p) => leute(f).some((x) => gleich(x, p)))).map(tagVon))].sort()[0] || heute; return { W, tag, gesagt: !!gesagt, l: alle.filter((f) => tagVon(f) === tag) };
}
const plaetzeFrei = async (f, dazu = 0) => { if (f.plaetze == null || f.plaetze === "") return null; const { freiePlaetze } = await import("../../fahrgemeinschaft/logic.js"); return freiePlaetze(f) - dazu; };

const BSP_DAZU = "Zum Beispiel: Setz Max Muster morgen in das Auto von Erika Beispiel";
/** « in das Auto Bus 6 » : das Fahrzeug nennt den Fahrer, wenn an dem Tag genau eine Fahrt damit eingetragen ist (A5 25.12, A-COTE-176B). `null` : kein Fahrzeug gesagt. */
async function fahrerVomWagen(o, p) {
  const W = await o.lesen.fahrtWelt(); if (!W) return { halt: FG_NICHT }; const { wagenIm } = await import("./haus-a5c.js"), v = wagenIm(o.satz, (W.fuhr || {}).fahrzeuge)[0]; if (!v) return null; const tag = tagIm(o.satz, o.jetzt) || berlinTag(o.jetzt), name = txt(v.name).replace(/\s*\([^)]*\)/gu, "") || txt(v.kennzeichen);
  const l = [...W.fgs.filter((f) => f && !f.deletedAt && LEBT.includes(f.status || "Bestätigt") && tagVon(f) === tag && (f.fahrzeugId === v.id || (txt(f.kennzeichen) && txt(f.kennzeichen) === txt(v.kennzeichen)))).map((f) => f.fahrer), ...(W.hand || []).filter((f) => f && !f.deletedAt && tagVon(f) === tag && f.fahrzeugId === v.id).map((f) => ({ maId: f.fahrerId, name: f.fahrerName }))].filter((f) => f && txt(f.name));
  if (l.length === 1) return { fahrer: { maId: l[0].maId || null, name: txt(l[0].name) } }; const zeilen = [["Tag", anzeigeTag(tag)], ["Person", p.name], ["Auto", name]];
  return { zeilen, halt: l.length ? `Mit ${name} sind an diesem Tag mehrere Fahrten eingetragen. Nenn bitte den Fahrer.` : `Für ${name} ist am ${anzeigeTag(tag)} noch keine Fahrt eingetragen. Leg sie zuerst an, dann kommt ${p.name} dazu. Zum Beispiel: Lege am ${anzeigeTag(tag)} eine Fahrt nach Hanau an, Fahrer Max Muster` };
}
async function dazuLesen(o) {
  const { personen: genannt, halt } = leuteIm(o.satz, o); if (halt) return { halt }; let personen = genannt; const vom = personen.length === 1 ? await fahrerVomWagen(o, personen[0]) : null; if (vom && vom.halt) return vom; if (vom) personen = [personen[0], vom.fahrer]; if (personen.length < 2) return { halt: `Wily braucht die Person und den Fahrer. ${BSP_DAZU}` };
  const A = await autos(o, personen); if (!A) return { halt: FG_NICHT }; const { tag, l } = A; const zeilen = [["Tag", anzeigeTag(tag)]];
  const mitFahrer = l.filter((f) => personen.some((p) => gleich(f.fahrer, p))); const vonHand = mitFahrer.length ? null : await (await import("./haus-a5d.js")).handFahrt(o, A, personen, true); if (vonHand) return vonHand; if (!mitFahrer.length) return { zeilen, halt: `Am ${anzeigeTag(tag)} fährt ${personen.length === 2 ? `weder ${personen[0].name} noch ${personen[1].name}` : `keine dieser Personen: ${personen.map((p) => p.name).join(", ")}`}${personen.length === 2 ? " ein Auto" : ""}. ${l.length ? `Es fahren: ${kurz(l.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}.` : "An diesem Tag steht keine bestätigte Fahrgemeinschaft. Sag: Stell die Autos zusammen"} ` .trim() };
  if (mitFahrer.length > 1) return { zeilen, halt: `Mehrere der Genannten fahren ein Auto: ${kurz(mitFahrer.map((f) => txt(f.fahrer.name)))}. Nenn bitte nur einen Fahrer.` };
  const f = mitFahrer[0]; const neue = personen.filter((p) => !gleich(f.fahrer, p)); zeilen.push(["Auto", autoWort(f)], ["Kommt dazu", neue.map((p) => p.name).join(", ")]);
  const schon = neue.filter((p) => leute(f).some((x) => gleich(x, p))); if (schon.length) return { zeilen, halt: `${schon.map((p) => p.name).join(", ")} sitzt schon in diesem Auto.` };
  const woanders = neue.map((p) => ({ p, f2: l.find((x) => x.id !== f.id && leute(x).some((y) => gleich(y, p))) })).filter((x) => x.f2);
  if (woanders.length) return { zeilen, halt: `${woanders[0].p.name} fährt an diesem Tag schon bei ${txt((woanders[0].f2.fahrer || {}).name) || "einem anderen Auto"} mit. Das geht: Nimm ${woanders[0].p.name} am ${anzeigeTag(tag)} aus der Fahrgemeinschaft, dann noch einmal.` };
  const frei = await plaetzeFrei(f, neue.length); if (frei != null && frei < 0) { const andere = (await Promise.all(l.filter((x) => x.id !== f.id).map(async (x) => ({ x, n: await plaetzeFrei(x) })))).filter((e) => e.n > 0); return { zeilen, halt: `Das Auto ist dann überfüllt: ${-frei} zu viel. ${andere.length ? `Frei ist noch: ${kurz(andere.map((e) => `${txt((e.x.fahrer || {}).name)} (${e.n})`))}.` : "An diesem Tag ist kein anderer Platz frei."}` }; }
  const mitfahrer = [...(f.mitfahrer || []), ...neue.map((p) => ({ maId: p.maId || null, name: p.name }))]; const text = fahrtText(f);
  const post = nachrichten(neue.map((p) => ({ name: p.name, maId: p.maId, text })), { ...o, zeilen: [], mitText: false });
  return { zeilen: [...zeilen, ["Danach im Auto", leute({ ...f, mitfahrer }).map((x) => txt(x.name)).join(", ")], ...(frei != null ? [["Plätze danach frei", String(frei)]] : [])], offen: [...(frei == null ? ["Die Plätze dieses Autos sind nicht eingetragen: bitte selbst prüfen, ob alle hineinpassen."] : []), ...((post && post.offen) || [])],
    schritte: [{ porte: A5_TUER.MITFAHRER, args: { id: f.id, vorher: bildFg(f), mitfahrer, ...profil(o) }, text: `${neue.map((p) => p.name).join(", ")} in das Auto von ${txt(f.fahrer.name)} setzen` }, ...((post && post.schritte) || [])] };
}
const BSP_WEG = "Zum Beispiel: Nimm Max Muster morgen aus der Fahrgemeinschaft";
async function wegLesen(o) {
  const { personen, halt } = leuteIm(o.satz, o); if (halt) return { halt }; if (!personen.length) return { halt: `Wen? ${BSP_WEG}` };
  const A = await autos(o, personen); if (!A) return { halt: FG_NICHT }; const { tag, l } = A; const zeilen = [["Tag", anzeigeTag(tag)]];
  // « Nimm Erika Beispiel aus dem Auto von Max Muster » : Max Muster nennt das Auto, er steigt nicht aus
  const i = o.satz.search(/\baus\s+de[mr]\s+\S+\s+von\s/iu), hinten = i >= 0 ? o.satz.slice(i) : "", wessen = hinten ? personen.filter((p) => hinten.includes(p.name) || hinten.includes(p.name.split(/\s+/)[0])) : [], gehen = wessen.length && wessen.length < personen.length ? personen.filter((p) => !wessen.includes(p)) : personen;
  const wm = /(?:^|\s)(\p{L}*(?:bus|kombi|wagen|transporter|sprinter)\s+\d+)(?![\p{L}\d])/iu.exec(o.satz), wagenWort = wm ? wm[1].charAt(0).toUpperCase() + wm[1].slice(1) : "";
  const drin = l.filter((f) => (gehen === personen || wessen.some((p) => leute(f).some((x) => gleich(x, p)))) && gehen.some((p) => leute(f).some((x) => gleich(x, p)))); const vonHand = drin.length ? null : await (await import("./haus-a5d.js")).handFahrt(o, A, gehen, false); if (vonHand) return vonHand; if (!drin.length) return { zeilen, halt: gehen === personen ? `${personen.map((p) => p.name).join(", ")}: am ${anzeigeTag(tag)} in keiner bestätigten Fahrgemeinschaft${wagenWort ? `, auch nicht im ${wagenWort}` : ""}.` : `${gehen.map((p) => p.name).join(", ")} fährt am ${anzeigeTag(tag)} nicht bei ${wessen.map((p) => p.name).join(", ")} mit.` };
  if (drin.length > 1) return { zeilen, halt: `Das betrifft mehrere Autos: ${kurz(drin.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}. Nenn bitte eine Person.` };
  const f = drin[0]; const raus = gehen.filter((p) => leute(f).some((x) => gleich(x, p))); zeilen.push(["Auto", autoWort(f)], ["Fährt nicht mehr mit", raus.map((p) => p.name).join(", ")]);
  const fahrer = raus.find((p) => gleich(f.fahrer, p)); if (fahrer) { const ersatz = (f.mitfahrer || []).find((x) => !raus.some((p) => gleich(x, p))); return { zeilen, halt: `${fahrer.name} ist der Fahrer dieses Autos. Das geht: ${ersatz ? `Mach ${txt(ersatz.name)} am ${anzeigeTag(tag)} zum Fahrer, danach nimm ${fahrer.name} heraus.` : "Prüfe die Fahrten gegen den Plan, dann schlägt Wily einen Ersatz vor."}` }; }
  const mitfahrer = (f.mitfahrer || []).filter((x) => !raus.some((p) => gleich(x, p))); const post = nachrichten(raus.map((p) => ({ name: p.name, maId: p.maId, text: `Du fährst am ${anzeigeTag(tag)} nicht mehr bei ${txt(f.fahrer.name)} mit (${txt(f.baustelle)}).` })), { ...o, zeilen: [], mitText: false });
  const ende = !mitfahrer.length;   // la règle de la maison : une Fahrgemeinschaft a au moins un Mitfahrer ; sans lui elle se termine, comme dans « Fahrten dem Plan anpassen »
  return { zeilen: [...zeilen, ende ? ["Danach", `Die Fahrgemeinschaft endet, ${txt(f.fahrer.name)} fährt allein`] : ["Danach im Auto", leute({ ...f, mitfahrer }).map((x) => txt(x.name)).join(", ")]], offen: [...(ende ? [`Danach fährt ${txt(f.fahrer.name)} allein: es bleiben keine zwei Personen für dieses Auto.`] : []), "Wie die Person dann zur Baustelle kommt, entscheidest du.", ...((post && post.offen) || [])],
    schritte: [{ porte: A5_TUER.MITFAHRER, args: { id: f.id, vorher: bildFg(f), mitfahrer, ...profil(o) }, text: ende ? `${raus.map((p) => p.name).join(", ")} herausnehmen und die Fahrgemeinschaft beenden` : `${raus.map((p) => p.name).join(", ")} aus dem Auto von ${txt(f.fahrer.name)} nehmen` }, ...((post && post.schritte) || [])] };
}
const BSP_FAHRER = "Zum Beispiel: Mach Max Muster morgen zum Fahrer";
async function fahrerLesen(o) {
  const { personen, halt } = leuteIm(o.satz, o); if (halt) return { halt }; if (!personen.length) return { halt: `Wen? ${BSP_FAHRER}` };
  const A = await autos(o, personen); if (!A) return { halt: FG_NICHT }; const { tag, l } = A; const zeilen = [["Tag", anzeigeTag(tag)]], hin = orteImSatz(o.satz, o.welt);
  // A5 25.12 : « Setz Enno als Fahrer statt Sverre ein » : Enno sitzt noch nicht im Auto, Sverre fährt nicht mehr mit
  const st = /\bstatt\s+(?:von\s+|de[mrs]\s+)?(.+)$/iu.exec(o.satz), weg = st && personen.length === 2 ? personen.find((p) => st[1].includes(p.name)) : null, er = weg && personen.find((p) => p !== weg);
  // A4 25.12 : « Linus kann morgen nicht ans Steuer » : wer dann fährt, wählt man unter denen, die im Auto sitzen
  if (st && personen.length === 1 && st[1].includes(personen[0].name)) {
    const p = personen[0], f = l.find((x) => gleich(x.fahrer, p) && (!hin.length || hin.includes(txt(x.baustelle)))); if (!f) return { zeilen, halt: `${p.name} fährt am ${anzeigeTag(tag)} kein Auto einer bestätigten Fahrgemeinschaft.` };
    const mit = (f.mitfahrer || []).map((x) => txt(x.name)).filter(Boolean); return { zeilen: [], antwort: antwortBauen(`Wer soll am ${anzeigeTag(tag)} statt ${p.name} fahren?`, { mehr: [mit.length ? `Im Auto sitzen: ${mit.join(", ")}.` : "Im Auto sitzt sonst niemand. Nenn den neuen Fahrer.", "Es ist noch nichts geändert."], chips: mit.slice(0, 4).map((n) => ({ text: n, frage: `Mach ${n} am ${anzeigeTag(tag)} zum Fahrer` })) }) };
  }
  if (weg && er && !l.some((f) => gleich(f.fahrer, weg) && (f.mitfahrer || []).some((x) => gleich(x, er)))) {   // A4 26.12 : sitzt der neue Fahrer schon in diesem Auto, tauschen die beiden nur den Platz (unten)
    const seine = l.filter((f) => gleich(f.fahrer, weg) && (!hin.length || hin.includes(txt(f.baustelle)))); if (!seine.length) return { zeilen, halt: `${weg.name} fährt am ${anzeigeTag(tag)} kein Auto einer bestätigten Fahrgemeinschaft.` };
    if (seine.length > 1) return { zeilen, halt: `Das betrifft mehrere Autos: ${kurz(seine.map((f) => txt(f.baustelle) || "ohne Baustelle"))}. Nenn bitte die Baustelle.` };
    const f = seine[0], anders = l.find((x) => x.id !== f.id && leute(x).some((y) => gleich(y, er))); zeilen.push(["Auto", autoWort(f)]); if (anders) return { zeilen, halt: `${er.name} fährt an diesem Tag schon im Auto von ${txt((anders.fahrer || {}).name) || "jemand anderem"}. Das geht: zuerst dort herausnehmen.` };
    const bleiben = (f.mitfahrer || []).filter((x) => !gleich(x, er)); return { zeilen: [...zeilen, ["Neuer Fahrer", er.name], ["Fährt nicht mehr mit", weg.name], ["Mitfahrer", bleiben.map((x) => txt(x.name)).join(", ") || "niemand"]], offen: ["Der Führerschein wird beim Eintragen geprüft: ohne gültige Klasse wird nichts geändert.", "Schau bitte, ob das Auto beim neuen Fahrer steht: die Zuordnung im Fuhrpark ändert Wily hier nicht.", "Wer im Auto sitzt, bekommt eine Nachricht."],
      schritt: { porte: A5_TUER.FAHRER, args: { id: f.id, vorher: bildFg(f), fahrer: { maId: er.maId || null, name: er.name }, alt: null, ...profil(o) }, text: `${er.name} als Fahrer eintragen statt ${weg.name}` } };
  }
  const drin = l.filter((f) => (!hin.length || hin.includes(txt(f.baustelle))) && personen.some((p) => leute(f).some((x) => gleich(x, p)))); if (!drin.length) return { zeilen, halt: `${personen[0].name} sitzt am ${anzeigeTag(tag)} in keiner bestätigten Fahrgemeinschaft${hin.length ? ` nach ${hin.join(", ")}` : ""}. Das geht: zuerst ${personen[0].name} in ein Auto setzen. ${BSP_DAZU.replace("Max Muster", personen[0].name)}` };
  if (drin.length > 1) return { zeilen, halt: `Das betrifft mehrere Autos: ${kurz(drin.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}. Nenn bitte nur die Person, die fahren soll.` };
  const f = drin[0]; const neu = personen.find((p) => !gleich(f.fahrer, p) && leute(f).some((x) => gleich(x, p))); zeilen.push(["Auto", autoWort(f)]);
  if (!neu) return { zeilen, halt: `${txt((f.fahrer || {}).name)} ist schon der Fahrer dieses Autos.` };
  return { zeilen: [...zeilen, ["Neuer Fahrer", neu.name], ["Bisher", txt((f.fahrer || {}).name) || "offen"], ...(f.fahrer ? [["Danach", `${txt(f.fahrer.name)} fährt als Mitfahrer mit`]] : [])], offen: ["Der Führerschein wird beim Eintragen geprüft: ohne gültige Klasse wird nichts geändert.", "Schau bitte, ob das Auto beim neuen Fahrer steht: die Zuordnung im Fuhrpark ändert Wily hier nicht.", "Wer im Auto sitzt, bekommt eine Nachricht."],
    schritt: { porte: A5_TUER.FAHRER, args: { id: f.id, vorher: bildFg(f), fahrer: { maId: neu.maId || null, name: neu.name }, alt: f.fahrer ? { maId: f.fahrer.maId || null, name: f.fahrer.name } : null, ...profil(o) }, text: `${neu.name} als Fahrer eintragen` } };
}
/** « Sag allen Fahrern für morgen Bescheid », « Schreib Max Muster, wann er morgen abgeholt wird » : chacun reçoit SA Fahrt. */
async function abfahrtLesen(o) {
  const { personen, halt } = leuteIm(o.satz, o); if (halt) return { halt }; const A = await autos(o, personen); if (!A) return { halt: "Die Fahrgemeinschaften sind nicht gelesen. Es wird nichts gesendet." }; const { tag, l } = A; const zeilen = [["Tag", anzeigeTag(tag)]];
  if (!l.length) return { zeilen, halt: `Am ${anzeigeTag(tag)} steht keine bestätigte Fahrgemeinschaft. Das geht: Stell die Autos für diesen Tag zusammen.` };
  const nurFahrer = /\bfahrer(?:n|innen)?\b/iu.test(o.satz) && !personen.length; const ziel = personen.length ? personen.map((p) => ({ p, f: l.find((f) => leute(f).some((x) => gleich(x, p))) })) : l.flatMap((f) => (nurFahrer ? [f.fahrer].filter(Boolean) : leute(f)).map((p) => ({ p, f })));
  const ohne = ziel.filter((z) => !z.f).map((z) => z.p.name); const mit = ziel.filter((z) => z.f); if (!mit.length) return { zeilen, halt: `${ohne.join(", ")}: am ${anzeigeTag(tag)} in keiner bestätigten Fahrgemeinschaft. Es gibt keine Abfahrt zu schreiben.` };
  const r = nachrichten(mit.map(({ p, f }) => ({ name: txt(p.name), maId: txt(p.maId), text: `${fahrtText(f)}${gleich(f.fahrer, p) && (f.mitfahrer || []).length ? `, du nimmst mit: ${f.mitfahrer.map((x) => txt(x.name)).join(", ")}` : ""}.` })), { ...o, zeilen, mitText: false });
  return { ...r, offen: [...(r.offen || []), ...(ohne.length ? [`Ohne Fahrt an diesem Tag, bekommt nichts: ${ohne.join(", ")}`] : [])] };
}

const UK = { auftrag: "unterkunft-buchen", ansichten: ["unterkunft"], recht: ["unterkunft"] }; const FG = { auftrag: "fahrgemeinschaft-zusammenstellen", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"] };
const AUTO = "(?:auto|wagen|bus|fahrgemeinschaft|fahrt)";
export const A5_HAUS_GESTEN = Object.freeze([
  { id: "uk_verlaengern", titel: "Aufenthalt verlängern", ...UK, re: /^(?:bitte\s+)?verl[aä]nger\S*\b.*\b(?:unterkunft|aufenthalt|belegung|zimmer|bett|buchung)\b|^(?:bitte\s+)?lass\S*\b.*\bl[aä]nger\b.*\b(?:wohnen|unterkunft|bleiben)\b/iu, passt: KEINE_FRAGE, lesen: verlaengernLesen },
  { id: "uk_neu", titel: "Unterkunft anlegen", ...UK, re: new RegExp(`^(?:bitte\\s+)?(?:leg|erstell|trag|nimm|füg|erfass)\\S*\\s+.*\\b${HAUS_ART}\\b[^?]*$`, "iu"), passt: (s) => KEINE_FRAGE(s) && /\b(?:an|ein|auf|hinzu|neu\p{L}*)\b/iu.test(s.split(":")[0]) && !/\b(?:in\s+(?:die|das|der|den)|auszug|bett\s+\d)\b/iu.test(s.split(":")[0]), lesen: neuLesen },
  { id: "uk_adresse", titel: "Adresse der Unterkunft schicken", auftrag: "nachricht-senden", ansichten: ["unterkunft"], recht: ["unterkunft"], re: /^(?:bitte\s+)?(?:schreib|schick|send|sag|gib|teil)\S*\b[^:]*\b(?:adresse|anschrift)\b[^:]*\b(?:unterkunft|pension|hotel|wohnung|haus|zimmers?)\b[^:]*$|^(?:bitte\s+)?(?:schreib|schick|send|gib|sag)\S*\s+\p{Lu}[^:]*\s(?:die|seine|ihre)\s+(?:adresse|anschrift)\s*[.!]*$|^(?:bitte\s+)?(?:schreib|schick|send|sag|teil)\S*\b[^:]*,?\s*wo\s+(?:er|sie)\b[^:]*\b(?:wohnt|schläft|untergebracht)\b[^:]*$/iu, passt: (s) => KEINE_FRAGE(s) && (/(?:unterkunft|pension|hotel|wohnung|haus|zimmer|wohnt|schläft|übernachtet)/iu.test(s) || /^\S+\s+\p{Lu}\p{Ll}/u.test(s.replace(/^bitte\s+/iu, ""))), lesen: adresseLesen },
  { id: "fg_dazu", titel: "Mitfahrer eintragen", ...FG, re: new RegExp(`^(?:bitte\\s+)?(?:(?:setz|pack|trag|füg|nimm|steck)\\S*\\b.*\\b(?:in\\s+(?:das|den|die)|ins|zum|zur|im)\\s+${AUTO}\\b(?!.*\\b(?:raus|heraus|aus\\s+de[mr])\\b)|(?:setz|pack|trag)\\S*\\b.*\\b(?:bei|zu)\\s+\\p{Lu}.*\\b(?:mit|dazu|rein)\\s*[.!]*$|\\p{Lu}[\\p{L}'’-]+(?:\\s+\\p{Lu}[\\p{L}'’-]+)*\\s+(?:fährt|soll)\\s+.*\\b(?:bei|mit)\\s+\\p{Lu}.*\\bmit(?:fahren)?\\s*[.!]*$)`, "iu"), passt: KEINE_FRAGE, lesen: jederTag(dazuLesen, tageIm) },
  { id: "fg_weg", titel: "Mitfahrer herausnehmen", ...FG, re: new RegExp(`^(?:bitte\\s+)?(?:(?:nimm|nehm|streich|entfern|lösch|hol)\\S*\\b.*\\b(?:aus\\s+(?:dem|der)\\s+${AUTO}|aus\\s+dem\\s+${AUTO}\\s+von)\\b|\\p{Lu}[\\p{L}'’-]+(?:\\s+\\p{Lu}[\\p{L}'’-]+)*\\s+fährt\\s+.*\\bnicht\\s+(?:mehr\\s+)?mit\\s*[.!]*$)`, "iu"), passt: KEINE_FRAGE, lesen: jederTag(wegLesen, tageIm) },
  { id: "fg_fahrer", titel: "Fahrer wechseln", ...FG, re: /^(?:bitte\s+)?(?:mach\S*|setz\S*|trag\S*|nimm)\b.*\b(?:zum|als|zur)\s+fahrer(?:in)?\b|^(?!.*\b(?:oder|lohnt|ob)\b)(?:bitte\s+)?\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*\s+(?:soll|fährt)\s+.*\b(?:fahren|selbst|das\s+auto)\s*[.!]*$/iu, passt: KEINE_FRAGE, lesen: jederTag(fahrerLesen, tageIm) },
  { id: "fg_abfahrt", titel: "Abfahrt mitteilen", auftrag: "nachricht-senden", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], re: /^(?:bitte\s+)?(?:sag|gib|schreib|schick|send|informier|benachrichtig|teil)\S*\b[^:]*(?:\b(?:allen\s+|den\s+)?fahrer(?:n|innen)?\b|\ballen\s+(?:besatzungen|autos|mitfahrern|fahrgemeinschaften)\b|,?\s*(?:wann|um\s+wie\s+viel\s+uhr|wo)\s+(?:er|sie|es|die\s+fahrt)\b[^:]*\b(?:abgeholt|abfahrt|los\s?geht|losfährt|fährt|treffpunkt|treffen)\b)[^:]*$/iu, passt: (s) => KEINE_FRAGE(s) && !/\b(?:adresse|anschrift)\b/iu.test(s), lesen: abfahrtLesen },
]);
/** « Schreib Max Muster die Adresse seiner Unterkunft », « Sag allen Fahrern Bescheid » : ein Auftrag, keine diktierte Nachricht (`unterwegs.js`). */
export const istHausOrdre = (s) => A5_HAUS_GESTEN.some((g) => ["uk_adresse", "fg_abfahrt"].includes(g.id) && g.re.test(s) && (!g.passt || g.passt(s)));

export function a5HausTueren() {
  const haeuser = async () => { const { UNTERKUNFT_KEY } = await import("../../unterkunft/repository.js"); const x = await stand(UNTERKUNFT_KEY, { unterkuenfte: [] }); return x && !x.gefallen ? (Array.isArray(x.unterkuenfte) ? x.unterkuenfte : []) : null; };
  const fgs = async () => { const x = await stand("state:fahrgemeinschaften", { fahrgemeinschaften: [] }); return x && !x.gefallen ? x.fahrgemeinschaften || [] : null; }; const R = async () => (await import("../../fahrgemeinschaft/repository.js")).fahrgemeinschaftenRepository;
  /** Les permis, lus au moment du oui (jamais gardés sur la carte). `null` : pas lus. */
  const scheine = async () => { try { const { fuhrparkRepository } = await import("../../fuhrpark/repository.js"); const u = await fuhrparkRepository.uebersicht(); return u && !u.leseFehler ? u.fuehrerscheine || {} : null; } catch { return null; } };
  return {
    [A5_TUER.LAENGER]: async ({ unterkunftId, belegungId, bis, vorher = {}, von: wer } = {}) => {
      const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const b = ((q.find((u) => u.id === unterkunftId) || {}).belegungen || []).find((x) => x && x.id === belegungId); if (!b) return nein("weg", "Diesen Aufenthalt gibt es nicht mehr.");
      if (txt(b.bis).slice(0, 10) === bis) return { ok: true, neu: false, hinweis: "Der Aufenthalt ging schon bis zu diesem Tag." }; if (b.von !== vorher.von || (b.bis || "") !== vorher.bis) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben.");
      await (await import("../../unterkunft/repository.js")).unterkunftRepository.belegungAendern(unterkunftId, belegungId, { bis }, wer); return { ok: true, neu: true };
    },
    unterkunftVerlaengernZurueck: async ({ unterkunftId, belegungId, bis, vorher = {}, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const b = ((q.find((u) => u.id === unterkunftId) || {}).belegungen || []).find((x) => x && x.id === belegungId);
      if (!b || b.von !== vorher.von || txt(b.bis).slice(0, 10) !== bis) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben."); await (await import("../../unterkunft/repository.js")).unterkunftRepository.belegungAendern(unterkunftId, belegungId, { bis: vorher.bis }, wer); return { ok: true };
    },
    [A5_TUER.NEU]: async ({ daten = {}, von: wer } = {}) => {
      const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); if (lebend(q).some((u) => klein(u.name) === klein(daten.name))) return { ok: true, neu: false, hinweis: "Diese Unterkunft gibt es schon." };
      const u = await (await import("../../unterkunft/repository.js")).unterkunftRepository.anlegen(daten, wer); return { ok: true, neu: true, id: u.id };
    },
    unterkunftAnlegenZurueck: async ({ ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Unterkunft gab es schon."); const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const u = q.find((x) => x && x.id === ergebnis.id); if (!u || u.deletedAt) return nein("weg", "Diese Unterkunft gibt es nicht mehr.");
      if ((u.belegungen || []).length || (u.zahlungen || []).length) return nein("geaendert", "In dieser Unterkunft ist inzwischen etwas eingetragen. Sie bleibt stehen."); await (await import("../../unterkunft/repository.js")).unterkunftRepository.loeschen(u.id, wer, RUECKNAHME); return { ok: true };
    },
    [A5_TUER.MITFAHRER]: async ({ id, vorher, mitfahrer = [], profil: rolle, schreibRechte, von: wer } = {}) => {
      const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id); if (!f) return nein("weg", "Diese Fahrgemeinschaft gibt es nicht mehr."); const ziel = mitfahrer.map(wer1).sort().join("+");
      if ((f.mitfahrer || []).map(wer1).sort().join("+") === ziel) return { ok: true, neu: false, hinweis: "Das Auto war schon so besetzt." }; if (bildFg(f) !== vorher) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben: bitte noch einmal fragen.");
      if (!mitfahrer.length) { if (f.status === "Beendet") return { ok: true, neu: false, hinweis: "Diese Fahrgemeinschaft war schon beendet." }; await (await R()).statusSetzen(id, "Beendet", wer, GRUND, { rolle, schreibRechte }); return { ok: true, neu: true, beendet: f.status, alt: f.mitfahrer || [], nachher: "" }; }
      await (await R()).aendern(id, { mitfahrer: mitfahrer.map((m) => (f.mitfahrer || []).find((x) => gleich(x, m)) || m) }, wer); const nach = ((await fgs()) || []).find((x) => x && x.id === id); return { ok: true, neu: true, alt: f.mitfahrer || [], nachher: nach ? bildFg(nach) : "" };
    },
    fahrtMitfahrerSetzenZurueck: async ({ id, ergebnis, profil: rolle, schreibRechte, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das Auto war schon so besetzt."); const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id);
      if (ergebnis.beendet) { if (!f || f.status !== "Beendet") return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben."); await (await R()).statusSetzen(id, ergebnis.beendet, wer, "Rücknahme durch Wily", { rolle, schreibRechte }); return { ok: true }; }
      if (!f || bildFg(f) !== ergebnis.nachher) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben."); await (await R()).aendern(id, { mitfahrer: ergebnis.alt }, wer); return { ok: true };
    },
    [A5_TUER.FAHRER]: async ({ id, vorher, fahrer, alt, von: wer } = {}) => {
      const fuehrerscheine = await scheine(); if (!fuehrerscheine) return nein("nicht_gelesen", "Die Führerscheine sind nicht gelesen. Es wird nichts geändert.");
      const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id); if (!f) return nein("weg", "Diese Fahrgemeinschaft gibt es nicht mehr."); if (gleich(f.fahrer, fahrer)) return { ok: true, neu: false, hinweis: `${fahrer.name} war schon der Fahrer.` };
      if (bildFg(f) !== vorher) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben: bitte noch einmal fragen.");
      const [r, { fuehrerscheinPruefen }] = await Promise.all([R(), import("../../fahrgemeinschaft/logic.js")]); fuehrerscheinPruefen(fahrer.maId, fuehrerscheine, f.datum);   // sans permis valable, rien ne s'écrit
      const rest = (f.mitfahrer || []).filter((x) => !gleich(x, fahrer)); const danach = alt ? [...rest, alt] : rest; const klein2 = !rest.length;   // deux personnes : la porte « Fahrer wechseln » laisserait l'auto sans Mitfahrer, donc une seule écriture
      if (klein2) await r.aendern(id, { fahrer: { maId: fahrer.maId || null, name: fahrer.name }, mitfahrer: danach }, wer); else { await r.fahrerWechseln(id, { fahrerId: fahrer.maId, fahrerName: fahrer.name, fuehrerscheine }, GRUND, wer); if (alt) await r.aendern(id, { mitfahrer: danach }, wer, { altFahrer: alt }); }
      const nach = ((await fgs()) || []).find((x) => x && x.id === id); return { ok: true, neu: true, klein: klein2, alt: alt || f.fahrer || null, altMit: f.mitfahrer || [], nachher: nach ? bildFg(nach) : "" };
    },
    fahrtFahrerSetzenZurueck: async ({ id, ergebnis, von: wer } = {}) => {
      const fuehrerscheine = await scheine(); if (!fuehrerscheine) return nein("nicht_gelesen", "Die Führerscheine sind nicht gelesen. Es wird nichts geändert.");
      if (!ergebnis || !ergebnis.neu || !ergebnis.alt) return nein("nichts", "Hier ist nichts zurückzunehmen."); const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id);
      if (!f || bildFg(f) !== ergebnis.nachher) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben."); const r = await R();
      if (ergebnis.klein) await r.aendern(id, { fahrer: ergebnis.alt, mitfahrer: ergebnis.altMit }, wer); else { await r.aendern(id, { mitfahrer: (f.mitfahrer || []).filter((x) => !gleich(x, ergebnis.alt)) }, wer, { altFahrer: ergebnis.alt }); await r.fahrerWechseln(id, { fahrerId: ergebnis.alt.maId, fahrerName: ergebnis.alt.name, fuehrerscheine: fuehrerscheine || {} }, "Rücknahme durch Wily", wer); await r.aendern(id, { mitfahrer: ergebnis.altMit }, wer); }
      return { ok: true };
    },
  };
}
export const A5_INNEN = Object.freeze({ lebend, tagVon, gleich, wer1, bildFg, KEINE_FRAGE, tagIm, leute, fahrtText, autoWort, autos, UK_NICHT, FG_NICHT, GRUND, UK, FG, AUTO });
