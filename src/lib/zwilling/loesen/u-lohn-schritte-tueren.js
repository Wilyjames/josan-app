// ============================================================
//  DER ZWILLING LÖST · DIE SCHRITTE DES LOHN-MONATS, DIE TÜREN (Z4, 25.12.2026) — jede führt zu der Tür, die der Schirm Lohn oder Wily schon benutzt :
//  Stundensatz, Vorschuss, Monatsabschluss, DATEV (assistent/voll1224), Lohnabzüge (Kraftstoff, Fuhrpark), Auszahlung (lohn/auszahlung1224.js). Sie prüfen Recht, geschlossene Monate und Sperren selbst.
//  Gelesen wird frisch, mit der Rechnung des Schirms Lohn-Monat. Nichts Gelesenes ist « nichts offen » : dann wird nichts geändert.
// ============================================================
import { darfSchreiben } from "../../roles.js"; import { darfLohnKette } from "../../lohnRecht1223.js"; import { berlinTag } from "../../dates.js";
import { LOHN_SCHRITT_TUER as T, nameDing, satzDing } from "./u-lohn-schritte.js"; import { LOHN_HAUS, lohnLesen } from "./u-lohn-tueren.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler";
const KEIN_RECHT = "Dein Profil darf das im Lohn nicht. Gib es als Aufgabe weiter.", UNGELESEN = "Der Lohn-Monat ist gerade nicht gelesen. Es wurde nichts geändert.", BETRAG = "Das kann nur, wer die Beträge je Person sieht.", RUECK = "Im Zwilling zurückgenommen";
const darf = (wer, bereich = "lohn") => { try { return darfLohnKette(wer && wer.drole) && darfSchreiben(bereich, wer.drole, wer.schreibRechte || undefined); } catch { return false; } };
const kurz = (l, max = 6) => l.slice(0, max).join(", ") + (l.length > max ? ` und ${l.length - max} weitere` : ""), einmal = (l) => [...new Set(l.map(txt).filter(Boolean))], de = (iso) => txt(iso).split("-").reverse().join(".");
const wer3 = (wer) => ({ profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name });

/** Was die Türen lesen und schreiben (Bänke : eigene). */
export const SCHRITT_HAUS = Object.freeze({
  ...LOHN_HAUS,
  async satz() { const m = await import("../../../modules/assistent/voll1224/geldLohn.js"); return { lesen: m.LOHN_GESTEN.find((g) => g.id === "stundensatz").lesen, tueren: m.lohnTueren() }; },
  async monatTuer() { const m = await import("../../../modules/assistent/voll1224/geldMonat.js"); return { lesen: m.monatLesen, tueren: m.monatTueren() }; },
  async lohn5() { const m = await import("../../../modules/assistent/voll1224/geldLohnA5.js"); return { datev: m.LOHN5_GESTEN.find((g) => g.id === "datev-datei").lesen, tueren: m.lohn5Tueren() }; },
  async monatText(m) { return (await import("../../../modules/assistent/voll1224/geldHilfe.js")).monatText(m); },
  async pnr() { const [{ datevPnrPruefliste }, { datevPrueflingeZeilen }, { datevPnrSetzen }] = await Promise.all([import("../../datevPersonalnr.js"), import("../../../modules/lohn/lohnBereichFiche.js"), import("../../../modules/assistent/voll1224/personalAkte.js")]); return { fehlt: (D) => datevPnrPruefliste(datevPrueflingeZeilen(D.sd, L(D.res && D.res.rows)), D.sd).filter((x) => x.maId), setzen: datevPnrSetzen }; },
  async name() { const m = await import("../../../modules/assistent/voll1224/personalAkte.js"); return { leute: m.planNameLeute, setzen: m.planNameSetzen }; },
  async personId(sd, A) { return A.maId || (await import("../../../modules/lohn/lohnGruppeMaId.js")).lohnZeileFreigabeId(sd, A.name, A); },
  async kraftstoff() { return (await import("../../../modules/kraftstoff/repository.js")).kraftstoffRepository; },
  async fuhrpark() { return (await import("../../../modules/lohn/fuhrparkAbzug.js")).fuhrparkAbzugRepository; },
  async antraege() { return import("../../../modules/antraege/logic.js"); },
  async auszahlung() { return import("../../../modules/lohn/auszahlung1224.js"); },
});

/** Der Lohn-Monat und einer seiner Schritte ; `halt` : warum nichts geht. */
async function lage(H, wer, id, bereich = "lohn") {
  if (!darf(wer, bereich)) return { halt: KEIN_RECHT }; const M = await lohnLesen(H, wer), s = M && L(M.kette.schritte).find((x) => x.id === id);
  return !s || s.stand === "nicht_gelesen" ? { halt: UNGELESEN } : { M, D: M.D, s };
}
/** Wily's eigene Karte ohne Satz : { schritt } oder { halt }. */
const karte = (lesen, { satz = "", wer, D, fest = null }) => lesen({ satz, jetzt: new Date(), welt: { data: { stammdaten: D.sd } }, lesen: { lohnMonat: async () => D }, kontext: { drole: wer.drole, schreibRechte: wer.schreibRechte || null, person: { name: wer.name } }, ...(fest ? { fest } : {}) });
const grundVon = (k) => [txt(k && k.halt), ...L(k && k.zeilen).filter((z) => ["Fehlt noch", "Und"].includes(z[0])).map((z) => txt(z[1]))].filter(Boolean).join(" ");
const nein = (r) => txt(r && r.refus && r.refus.text) || "Es wurde nichts geändert.";
/** Jede Sache einzeln : ein Fehler hält die anderen nicht auf. `tun` gibt den Rückweg dieser Sache oder null. */
async function einzeln(l, name, tun) { const gut = [], schlecht = []; for (const x of l) { try { gut.push([x, await tun(x)]); } catch (e) { schlecht.push(`${name(x)}: ${wort(e)}`); } } return { gut, schlecht }; }
const ergebnis = (dinge, { gut, schlecht }, was, name, zurueck = null) => (gut.length
  ? { getan: L(dinge), nicht: [], text: `${was(gut.length)}, ${uhr()}`, namen: einmal(gut.map(([x]) => name(x))), hinweis: schlecht.length ? `Offen geblieben: ${kurz(schlecht, 3)}` : "", rest: schlecht.length > 0, zurueck }
  : nichts(dinge, schlecht.length ? kurz(schlecht, 3) : "Hier ist nichts mehr offen."));

// ---------- Prüfung : der fehlende Stundensatz ----------
const ALLE_OHNE = "alle";
async function ohneSatz(H, D) { const l = []; for (const A of L(D.res && D.res.rows).filter((x) => +x.ohneSatz > 0)) l.push({ maId: txt(await H.personId(D.sd, A)), name: txt(A.name), n: +A.ohneSatz }); return l.filter((x) => x.maId).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)); }
async function satzWahl(_a, wer, H) { const g = await lage(H, wer, "pruefung"); if (g.halt) return []; const l = await ohneSatz(H, g.D); return [...l.map((x) => [x.maId, x.name, viele(x.n, "Schicht", "Schichten")]), ...(l.length > 1 ? [[ALLE_OHNE, `Alle ${l.length} mit demselben Stundensatz`, viele(l.reduce((n, x) => n + x.n, 0), "Schicht", "Schichten")]] : [])]; }
async function satzEintragen({ dinge, person, satz }, wer, H) {
  const g = await lage(H, wer, "pruefung"); if (g.halt) return nichts(dinge, g.halt); const l = await ohneSatz(H, g.D), p = txt(person) === ALLE_OHNE ? l : l.filter((x) => x.maId === txt(person)); if (!p.length) return nichts(dinge, "Diese Person hat inzwischen einen Stundensatz.");
  const wert = Math.round(Number(txt(satz).replace(",", ".")) * 100) / 100, ab = `${g.D.monat}-01`; if (!(wert > 0)) return nichts(dinge, "Bitte einen Betrag je Stunde eingeben."); const S = await H.satz();
  const r = await einzeln(p, (x) => x.name, async (x) => { const k = await karte(S.lesen, { wer, D: g.D, fest: { maId: x.maId, name: x.name, wert, ab } }); if (k.halt) throw new Error(k.halt); const y = await S.tueren[k.schritt.porte]({ ...k.schritt.args, ...wer3(wer) }); if (!y || !y.ok) throw new Error(nein(y)); return y.neu ? { maId: x.maId, wert, ab, ergebnis: y } : null; });
  const rest = l.length - r.gut.length, weg = r.gut.map(([, x]) => x).filter(Boolean), e = ergebnis(dinge, r, (n) => `${viele(n, "Stundensatz", "Stundensätze")} eingetragen`, (x) => x.name, weg.length ? { porte: "lohnSatzZurueck", args: { dinge: L(dinge), l: weg } } : null);
  return r.gut.length && rest && !r.schlecht.length ? { ...e, hinweis: `Noch ${viele(rest, "Person", "Personen")} ohne Stundensatz.`, rest: true } : e;
}
/** Jede genannte Person bekommt den Satz ab dem Ersten ihres Monats. Was nicht geht (abgeschlossener Monat, Satz schon da), steht bei ihr. */
async function satzJePerson({ dinge, satz, namen = {} }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const wert = Math.round(Number(txt(satz).replace(",", ".")) * 100) / 100; if (!(wert > 0)) return nichts(dinge, "Bitte einen Betrag je Stunde eingeben.");
  const S = await H.satz(), gut = [], nicht = [];
  for (const id of L(dinge)) try {
    const x = satzDing(id); if (!x) throw new Error("Diese Person ist hier nicht bekannt."); const k = await karte(S.lesen, { wer, D: { sd: {} }, fest: { maId: x.maId, name: txt(namen[id]), wert, ab: x.ab } }); if (k.halt) throw new Error(k.halt);
    const y = await S.tueren[k.schritt.porte]({ ...k.schritt.args, ...wer3(wer) }); if (!y || !y.ok) throw new Error(nein(y)); gut.push([id, y.neu ? { ding: id, maId: x.maId, wert, ab: x.ab, ergebnis: y } : null]);
  } catch (e) { nicht.push([id, wort(e)]); }
  if (!gut.length) return { getan: [], nicht, text: nicht.length === 1 ? nicht[0][1] : "Es wurde kein Stundensatz eingetragen.", zurueck: null }; const weg = gut.map(([, x]) => x).filter(Boolean);
  return { getan: gut.map(([id]) => id), nicht, text: `${viele(gut.length, "Stundensatz", "Stundensätze")} eingetragen, ${uhr()}`, namen: einmal(gut.map(([id]) => namen[id])), zurueck: weg.length ? { porte: "lohnSatzZurueck", args: { dinge: weg.map((x) => x.ding), l: weg } } : null };
}
async function satzZurueck({ dinge, l }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const { tueren } = await H.satz(), r = await einzeln(L(l), () => "Stundensatz", async ({ ergebnis: e, ...x }) => { const y = await tueren.stundensatzZurueck({ ...x, ergebnis: e, ...wer3(wer) }); if (!y || !y.ok) throw new Error(nein(y)); });
  return r.schlecht.length ? nichts(dinge, kurz(r.schlecht, 3)) : { getan: L(dinge), nicht: [], text: `${viele(r.gut.length, "Stundensatz", "Stundensätze")} wieder entfernt, ${uhr()}`, zurueck: null };
}

// ---------- ein Name aus dem Plan, den das Personal nicht kennt ----------
const NAME_WEG = "Zu diesem Namen passt gerade niemand allein. Wähle bitte die Person.";
async function nameWahl({ dinge }, wer, H) { if (!darf(wer)) return []; return (await (await H.name()).leute(nameDing(L(dinge)[0]))).map((p) => [p.id, p.name, p.nah ? "fast gleich geschrieben" : p.weg ? "nicht mehr im Personal" : ""]); }
/** Vom Lohn-Monat aus : die Namen des Monats, die zu keiner Person gehören. */
async function namenImMonat(_a, wer, H) { const g = await lage(H, wer, "pruefung"); return g.halt ? [] : L(g.D.res && g.D.res.rows).filter((A) => +A.ohneSatz > 0 && !A.maId).map((A) => [txt(A.name), txt(A.name), viele(+A.ohneSatz, "Schicht", "Schichten")]); }
async function nameImMonat({ dinge, name, person }, wer, H) { const r = await nameZuordnen({ dinge: [`lohnschritt:satzperson:${txt(name)}`], person }, wer, H); return { ...r, getan: r.getan.length ? L(dinge) : [], nicht: r.getan.length ? [] : L(dinge).map((id) => [id, r.text]), ...(r.zurueck ? { zurueck: { ...r.zurueck, args: { ...r.zurueck.args, dinge: L(dinge) } } } : {}) }; }
async function nameZuordnen({ dinge, person }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const N = await H.name();
  const r = await einzeln(L(dinge).map((id) => ({ id, name: nameDing(id) })).filter((x) => x.name), (x) => x.name, async (x) => {
    const l = await N.leute(x.name), nah = l.filter((p) => p.nah), p = txt(person) ? l.find((y) => y.id === txt(person)) : nah.length === 1 ? nah[0] : null; if (!p) throw new Error(NAME_WEG);
    const y = await N.setzen({ maId: p.id, name: p.name, planName: x.name, an: true, profil: wer.drole }); if (!y || !y.ok) throw new Error(nein(y)); return { id: x.id, maId: p.id, name: p.name, planName: x.name };
  }), weg = r.gut.map(([, x]) => x);
  return ergebnis(dinge, r, (n) => `${viele(n, "Name", "Namen")} zugeordnet`, (x) => (weg.find((w) => w.id === x.id) || x).name, weg.length ? { porte: "lohnNameZurueck", args: { dinge: L(dinge), l: weg } } : null);
}
async function nameZurueck({ dinge, l }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const N = await H.name(), r = await einzeln(L(l), (x) => x.name, async ({ maId, name, planName }) => { const y = await N.setzen({ maId, name, planName, an: false, profil: wer.drole, grund: RUECK }); if (!y || !y.ok) throw new Error(nein(y)); });
  return r.schlecht.length ? nichts(dinge, kurz(r.schlecht, 3)) : { getan: L(dinge), nicht: [], text: `Zuordnung wieder entfernt, ${uhr()}`, zurueck: null };
}

/** Hier entscheidet nur ein Mensch : was auffällt, je Person mit Grund, und die Tür zum Prüfassistenten. */
async function auffaellig({ dinge }, wer, H) {
  const g = await lage(H, wer, "pruefung"); if (g.halt) return nichts(dinge, g.halt); const l = L(g.D.anomalien).filter((x) => x.schwere === "hoch"); if (!l.length) return nichts(dinge, "Es gibt keine schwere Auffälligkeit mehr.");
  return { ...nichts(dinge, kurz(l.map((x) => `${txt(x.name) || "Ohne Namen"}${txt(x.text) ? `: ${txt(x.text)}` : ""}`), 4)), oeffnen: g.s.geste || null };
}

// ---------- Abzüge aus Kraftstoff, Fuhrpark und Material ----------
async function abzuege({ dinge, wahl, grund }, wer, H) {
  const g = await lage(H, wer, "abzuege"); if (g.halt) return nichts(dinge, g.halt); const ja = wahl === "ja", K = await H.kraftstoff(), F = await H.fuhrpark(), wie = { bearbeiter: wer.name, rolle: wer.drole, schreibRechte: wer.schreibRechte || null }, name = (x) => txt(x.maName || x.name) || "Ohne Namen";
  if (!ja && !txt(grund)) return nichts(dinge, "Bitte einen Grund eingeben."); const l = [...L(g.D.kraftstoffOffen).map((x) => ({ ...x, tuer: "k" })), ...L(g.D.fuhrparkOffen).map((x) => ({ ...x, tuer: "f" }))];
  const r = await einzeln(l, name, async (x) => { const repo = x.tuer === "k" ? K : F, [tun] = x.tuer === "k" ? [ja ? "lohnabzugBestaetigen" : "lohnabzugAblehnen"] : [ja ? "bestaetigen" : "ablehnen"]; await repo[tun]({ id: x.id, ...(ja ? { monat: g.D.monat } : { grund: txt(grund) }), ...wie }); return x; });
  const kraft = r.gut.map(([x]) => x).filter((x) => x.tuer === "k");   // nur der Abzug aus dem Kraftstoff hat einen Rückweg
  return ergebnis(dinge, r, (n) => `${viele(n, "Abzug", "Abzüge")} ${ja ? "bestätigt" : "abgelehnt"}`, name, ja && kraft.length && kraft.length === r.gut.length ? { porte: "lohnAbzuegeStornieren", args: { dinge: L(dinge), ids: kraft.map((x) => x.id) } } : null);
}
async function abzuegeZurueck({ dinge, ids }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const K = await H.kraftstoff(), r = await einzeln(L(ids), () => "Abzug", (id) => K.lohnabzugStornieren({ id, grund: RUECK, bearbeiter: wer.name, rolle: wer.drole, schreibRechte: wer.schreibRechte || null }));
  return r.schlecht.length ? nichts(dinge, kurz(r.schlecht, 3)) : { getan: L(dinge), nicht: [], text: `${viele(r.gut.length, "Abzug", "Abzüge")} storniert, ${uhr()}`, zurueck: null };
}

// ---------- Vorschuss ----------
async function vorschuss({ dinge, wahl, grund }, wer, H) {
  const g = await lage(H, wer, "vorschuss"); if (g.halt) return nichts(dinge, g.halt); if (!g.D.jePerson) return nichts(dinge, BETRAG); const ja = wahl === "ja"; if (!ja && !txt(grund)) return nichts(dinge, "Bitte einen Grund eingeben."); const { tueren } = await H.lohn5(), l = L(g.D.vorschussBeantragt).filter((x) => txt(x.createdAt || x.datum).slice(0, 7) <= g.D.monat), name = (x) => txt(x.name) || "Ohne Namen";
  const r = await einzeln(l, name, async (a) => { const x = await tueren[ja ? "vorschussGenehmigen" : "vorschussAblehnen"]({ id: a.id, betrag: a.betrag, status: a.status, ...(ja ? {} : { grund: txt(grund) }), ...wer3(wer) }); if (!x || !x.ok) throw new Error(nein(x)); return { id: a.id, r: x }; });
  return ergebnis(dinge, r, (n) => `${viele(n, "Vorschuss", "Vorschüsse")} ${ja ? "genehmigt" : "abgelehnt"}`, name, { porte: "lohnVorschussZurueck", args: { dinge: L(dinge), tuer: ja ? "vorschussGenehmigenZurueck" : "vorschussAblehnenZurueck", l: r.gut.map(([, x]) => x) } });
}
async function vorschussAb({ dinge }, wer, H) {
  const g = await lage(H, wer, "vorschuss", "lohn_abzuege"); if (g.halt) return nichts(dinge, g.halt); if (!g.D.jePerson) return nichts(dinge, BETRAG); const { abzugStand, abzugFaelligkeit } = await H.antraege(), { tueren } = await H.lohn5(), name = (x) => txt(x.name) || "Ohne Namen";
  const faellig = (a) => txt(a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt)).slice(0, 7), l = L(g.D.vorschuesseOffen).map((a) => ({ ...a, s: abzugStand(a, new Date()) })).filter((a) => a.s && a.s.rest > 0 && faellig(a) <= g.D.monat);
  const r = await einzeln(l, name, async (a) => { const x = await tueren.vorschussVomLohn({ id: a.id, maId: txt(a.mitarbeiterId), name: a.name, betrag: a.s.rest, rest: a.s.rest, monat: faellig(a), grund: "", ...wer3(wer) }); if (!x || !x.ok) throw new Error(nein(x)); return { id: a.id, r: x }; });
  return ergebnis(dinge, r, (n) => `${viele(n, "Vorschuss", "Vorschüsse")} vom Lohn abgezogen`, name, { porte: "lohnVorschussZurueck", args: { dinge: L(dinge), tuer: "vorschussVomLohnZurueck", l: r.gut.map(([, x]) => x) } });
}
async function vorschussZurueck({ dinge, tuer, l }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const { tueren } = await H.lohn5(), r = await einzeln(L(l), () => "Vorschuss", async (x) => { const y = await tueren[tuer]({ id: x.id, ergebnis: x.r, ...wer3(wer) }); if (!y || !y.ok) throw new Error(nein(y)); });
  return r.schlecht.length ? nichts(dinge, kurz(r.schlecht, 3)) : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}

// ---------- Abschluss, DATEV, Auszahlung ----------
async function schliessen({ dinge }, wer, H) {
  const g = await lage(H, wer, "abschluss", "abschluss"); if (g.halt) return nichts(dinge, g.halt); const m = await H.monatText(g.D.monat), S = await H.monatTuer(), k = await karte(S.lesen, { wer, D: g.D, satz: `Schließ den Monat ${m} ab, SCHLIESSEN` });
  if (!k.schritt) return nichts(dinge, grundVon(k)); const r = await S.tueren[k.schritt.porte]({ ...k.schritt.args, ...wer3(wer) }); if (!r || !r.ok) return nichts(dinge, nein(r));
  return { getan: L(dinge), nicht: [], text: `${m} abgeschlossen, ${uhr()}`, hinweis: txt(r.hinweis), zurueck: r.neu ? { porte: "lohnMonatWiederAuf", args: { dinge: L(dinge), monat: g.D.monat, ergebnis: r } } : null };
}
async function wiederAuf({ dinge, monat, ergebnis: r0 }, wer, H) { if (!darf(wer, "abschluss")) return nichts(dinge, KEIN_RECHT); const r = await (await H.monatTuer()).tueren.monatWiederOeffnen({ monat, ergebnis: r0, ...wer3(wer) }); return r && r.ok ? { getan: L(dinge), nicht: [], text: `Der Monat ist wieder offen, ${uhr()}`, zurueck: null } : nichts(dinge, nein(r)); }
async function datev({ dinge }, wer, H) {
  const g = await lage(H, wer, "datev"); if (g.halt) return nichts(dinge, g.halt); if (!g.D.jePerson) return nichts(dinge, BETRAG); const A = await H.lohn5(), k = await karte(A.datev, { wer, D: g.D, satz: `Erstelle die DATEV-Datei für ${await H.monatText(g.D.monat)}` });
  if (!k.schritt) { const warum = grundVon(k); return { ...nichts(dinge, warum), ...(/Personalnummer/u.test(warum) ? { oeffnen: LISTE_EINFUEGEN } : {}) }; } const r = await A.tueren[k.schritt.porte]({ ...k.schritt.args, ...wer3(wer) }); return r && r.ok ? { getan: L(dinge), nicht: [], text: `DATEV-Datei erstellt, ${uhr()}`, hinweis: txt(r.hinweis), zurueck: null } : nichts(dinge, nein(r));
}
/** Eine Nummer je Person hier ; die ganze Liste aus DATEV auf einmal bei den Stundenlöhnen (DatevPnrUebernahme). */
const LISTE_EINFUEGEN = Object.freeze({ text: "Alle Nummern auf einmal einfügen", view: "loehne" });
async function pnrWahl(_a, wer, H) { const g = await lage(H, wer, "datev"); return g.halt ? [] : (await H.pnr()).fehlt(g.D).map((x) => [txt(x.maId), txt(x.name), x.grund === "fehlt" ? "fehlt" : `${x.grund === "doppelt" ? "doppelt" : "ungültig"}: ${x.wert}`]); }
async function pnrEintragen({ dinge, person, nummer }, wer, H) {
  const g = await lage(H, wer, "datev"); if (g.halt) return nichts(dinge, g.halt); const P = await H.pnr(), l = P.fehlt(g.D), x = l.find((y) => txt(y.maId) === txt(person)); if (!x) return nichts(dinge, "Diese Person hat inzwischen eine gültige Nummer.");
  const a = { maId: x.maId, name: x.name, vorher: x.wert, neu: txt(nummer), profil: wer.drole }; if (!a.neu) return nichts(dinge, "Bitte die Nummer eingeben."); const r = await P.setzen(a); if (!r || !r.ok) return nichts(dinge, nein(r));
  return { getan: L(dinge), nicht: [], text: `Personalnummer eingetragen, ${uhr()}`, namen: [x.name], hinweis: l.length > 1 ? `Noch ${viele(l.length - 1, "Person", "Personen")} ohne gültige Nummer.` : "Jetzt kann die DATEV-Datei erstellt werden.", rest: l.length > 1, zurueck: { porte: "lohnPnrZurueck", args: { dinge: L(dinge), a } } };
}
async function pnrZurueck({ dinge, a }, wer, H) { if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const r = await (await H.pnr()).setzen({ ...a, vorher: a.neu, neu: a.vorher, profil: wer.drole, grund: RUECK }); return r && r.ok ? { getan: L(dinge), nicht: [], text: `Personalnummer wieder entfernt, ${uhr()}`, zurueck: null } : nichts(dinge, nein(r)); }
async function bezahlt({ dinge }, wer, H) {
  const A = await H.auszahlung(); if (!A.darfAuszahlung(wer && wer.drole)) return nichts(dinge, "Die Auszahlung bestätigt nur die Administration."); const M = await lohnLesen(H, wer), s = M && L(M.kette.schritte).find((x) => x.id === "auszahlung"); if (!s || s.stand === "nicht_gelesen") return nichts(dinge, UNGELESEN);
  const l = L(s.bereite); if (!l.length) return nichts(dinge, s.stand === "fertig" ? "Alle Löhne stehen schon als bezahlt da." : "Kein freigegebener Lohn wartet auf die Auszahlung."); const am = berlinTag(new Date(H.jetzt())), personen = l.map((x) => x.id), r = await A.auszahlungBestaetigen({ monat: M.D.monat, personen, am }); if (!r || r.fehler) return nichts(dinge, txt(r && r.fehler) || "Nicht gespeichert.");
  return { getan: L(dinge), nicht: [], text: `${viele(l.length, "Lohn", "Löhne")} als bezahlt eingetragen, ${de(am)}`, namen: einmal(l.map((x) => x.name)), zurueck: { porte: "lohnBezahltZurueck", args: { dinge: L(dinge), monat: M.D.monat, personen } } };
}
async function bezahltZurueck({ dinge, monat, personen }, wer, H) { const A = await H.auszahlung(); if (!A.darfAuszahlung(wer && wer.drole)) return nichts(dinge, "Die Auszahlung bestätigt nur die Administration."); const r = await A.auszahlungZuruecknehmen({ monat, personen, grund: RUECK }); return r && !r.fehler ? { getan: L(dinge), nicht: [], text: `Nicht mehr als bezahlt eingetragen, ${uhr()}`, zurueck: null } : nichts(dinge, txt(r && r.fehler) || "Nicht gespeichert."); }

const ALLE = { [T.SATZ]: satzEintragen, [T.SATZ_WAHL]: satzWahl, [T.SATZ_JE]: satzJePerson, lohnSatzZurueck: satzZurueck, [T.AUFFAELLIG]: auffaellig, [T.ABZUG]: abzuege, lohnAbzuegeStornieren: abzuegeZurueck, [T.VOR]: vorschuss, [T.VOR_AB]: vorschussAb, lohnVorschussZurueck: vorschussZurueck, [T.ABSCHLUSS]: schliessen, lohnMonatWiederAuf: wiederAuf, [T.DATEV]: datev, [T.PNR]: pnrEintragen, [T.PNR_WAHL]: pnrWahl, lohnPnrZurueck: pnrZurueck, [T.BEZAHLT]: bezahlt, lohnBezahltZurueck: bezahltZurueck, [T.NAME]: nameZuordnen, [T.NAME_WAHL]: nameWahl, lohnNameZurueck: nameZurueck, [T.NAMEN]: namenImMonat, [T.NAME_MONAT]: nameImMonat };
export const lohnSchrittTueren = (H = SCHRITT_HAUS) => Object.fromEntries(Object.entries(ALLE).map(([k, f]) => [k, (args, wer) => f(args || {}, wer || {}, H)]));
export const TUEREN = Object.freeze(lohnSchrittTueren());
