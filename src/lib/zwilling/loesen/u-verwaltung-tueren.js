// ============================================================
//  DER ZWILLING LÖST · VERWALTUNG, DIE TÜREN (A6, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : « Dokument anfordern », « Dokument speichern », « Dokument prüfen » (Verwaltung),
//  und die Entscheidung über Anträge, dieselbe wie im Schirm und bei Wily (abwesenheitTueren, antragTueren). Eine Tür handelt auf GENAU die gezeigten Dinge und liest vorher frisch.
//  Gesundheit : ein Gesundheits-Nachweis wird nie beim Namen genannt, und nur bearbeitet, wer ihn im Schirm liest.
// ============================================================
import { relaisFeld } from "./relais.js";
import { darfSchreiben, schreibRechteAktuell } from "../../roles.js"; import { berlinTag, berlinTagPlus, anzeigeTag, dayDate, isoDay } from "../../dates.js"; import { VERW_TUER, verwDing, verwWissenSetzen } from "./u-verwaltung.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), kurz = (v) => txt(v).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", RUECK = "Im Zwilling zurückgenommen", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.";
const darf = (bereich, wer) => { try { return darfSchreiben(bereich, wer.drole, wer.schreibRechte || schreibRechteAktuell() || undefined); } catch { return false; } };
/** Was am Ende dasteht : der Erfolg mit seiner Uhrzeit, sonst der Grund. */
const fertig = (getan, nicht, text, mehr = {}) => ({ getan: [...new Set(getan)], nicht: nicht.filter(([id]) => !getan.includes(id)), text: getan.length ? `${text}${nicht.length ? `. ${viele(nicht.length, "Sache bleibt", "Sachen bleiben")} offen: ${[...new Set(nicht.map(([, g]) => g.replace(/\.$/u, "")))].slice(0, 2).join("; ")}.` : ""}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", zurueck: null, ...mehr });

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const VERW_HAUS = Object.freeze({
  async akte() {
    const { sGetStand } = await import("../../storage.js"), [v, s] = await Promise.all([sGetStand("state:verwaltung", null), sGetStand("app:stammdaten", null)]);
    if (!v || v.gefallen || !v.wert || !s || s.gefallen || !s.wert) return null; const sd = s.wert.stammdaten || s.wert; return { v: v.wert, leute: L(sd.mitarbeiter).filter((m) => !m.deletedAt), einstellungen: sd.einstellungen || null };
  },
  async sperren(A, jetzt) { const { gesperrte } = await import("../../assistent/wissen/planbar1224.js"); return gesperrte({ ...A.v, maDokumente: L(A.v.maDokumente), dokumentTypen: L(A.v.dokumentTypen) }, A.leute, jetzt, A.einstellungen).liste; },
  async abgelaufen(A, jetzt) { const { laeuftAbListe } = await import("../../../modules/verwaltung/logic.js"); return laeuftAbListe(L(A.v.maDokumente).filter((d) => !d.deletedAt), L(A.v.dokumentTypen).filter((t) => !t.deletedAt), A.leute, jetzt).filter((d) => d.tage < 0); },
  async medizin(typ, drole) { const [{ istMedizinisch }, { liestGesundheit }] = await Promise.all([import("../../../modules/verwaltung/logic.js"), import("../../../modules/verwaltung/medizinSicht.js")]), med = istMedizinisch(typ && typ.kategorie); return { med, darf: !med || liestGesundheit(drole) }; },
  /** Die Meldung hinter einem Vorboten : Nummer → Kennung der Quelle. */
  async quellen(ids) { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.from("zwilling_fakten").select("id,daten").in("id", ids); if (error) throw error; return new Map(L(data).map((f) => [f.id, txt(f.daten && f.daten.quelle_fakt)])); },
  async verwaltung() { return (await import("../../../modules/verwaltung/repository.js")).verwaltungRepository; },
  async glocken() { return (await import("../../../modules/notifications/repository.js")).notificationsRepository; },
  async schicht({ montag, bi, d }, jetzt) {
    const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), tags = await planungRepository.listWeeks(), w = await wochenLesen(L(tags), { basis: false }); if (!w) return null; const heute = berlinTag(jetzt), mo = montag || berlinTagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7));
    const week = L(w).find((x) => x.monday && isoDay(dayDate(x.monday, 0)) === mo), b = week && L(week.blocks)[bi]; if (!b || !txt(L(b.titles)[d])) return { leute: [] };
    return { leute: L(b.pers).map((p) => L(p.perDay).length && p.perDay[d]).filter((z) => z && (txt(z.abgerechnet) || txt(z.gemeldet))).map((z) => ({ id: txt(z.abMaId) || txt(z.maId), name: txt(z.abgerechnet) || txt(z.gemeldet) })) };
  },
  async abwesenheiten() { return (await import("../../../modules/abwesenheit/repository.js")).abwesenheitTor.liste(); },
  async sonstige() { const s = await (await import("../../../modules/antraege/repository.js")).sonstigeAntraegeRepository.uebersicht(); return s && Array.isArray(s.antraege) && !s.leseFehler ? s.antraege : null; },
  async tueren() { const [{ abwesenheitTueren }, { antragTueren }] = await Promise.all([import("../../../modules/assistent/voll1224/personalAbwesenheit.js"), import("../../../modules/assistent/voll1224/personalAntrag.js")]); return { ...abwesenheitTueren(), ...antragTueren() }; },
  async schichtenVon(a) { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), { weekEinsaetze } = await import("../../woche.js"), w = await wochenLesen(L(await planungRepository.listWeeks()), { basis: false }); if (!w) return null;
    const k = txt(a.name).toLowerCase(), id = txt(a.maId || a.mitarbeiterId); return L(w).flatMap((x) => weekEinsaetze(x).filter((e) => (id && e.maId ? txt(e.maId) === id : txt(e.name).toLowerCase() === k)).map((e) => ({ iso: isoDay(dayDate(x.monday, e.tag)), ort: txt(e.baustelle) }))).filter((e) => e.iso >= a.von && e.iso <= (a.bis || a.von)); },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
});

// ---------- Nachweise ----------
/** Die Person hinter einer Kennung : die Nummer, « person-<nummer> » einer Meldung, oder der Name. */
export function personVon(k, leute) { const t = txt(k), s = kurz(t.replace(/^person-/iu, "")); return leute.find((m) => txt(m.id) === t) || leute.find((m) => txt(m.id) && kurz(m.id) === s) || leute.find((m) => kurz(m.name) === s) || leute.find((m) => txt(m.id) && kurz(m.id) === kurz(t)) || null; }
/** Jedes Ding → die Nachweise, die HIER fehlen : [{ ma, typId, dok }] oder ein Grund. */
async function stueckeVon(dinge, wer, H) {
  const A = await H.akte(); if (!A) return null; const [zu, weg] = await Promise.all([H.sperren(A, wer.jetzt), H.abgelaufen(A, wer.jetzt)]), aus = new Map(), typen = new Map(L(A.v.dokumentTypen).filter((t) => !t.deletedAt).map((t) => [t.id, t]));
  const fehlt = (ma) => { const je = new Map(); for (const g of L((zu.find((p) => p.id === ma.id || p.name === ma.name) || {}).gruende)) if (g.typId) je.set(g.typId, g.dokumentId || null); for (const d of weg) if (txt(d.mitarbeiterId) === txt(ma.id) && !je.has(d.typId)) je.set(d.typId, d.id || null); return [...je].filter(([t]) => typen.has(t)).map(([typId, dok]) => ({ ma, typId, dok })); };
  const vor = dinge.filter((id) => /^vorwarnung:/u.test(id)), Q = vor.length ? await H.quellen(vor).catch(() => null) : new Map();
  for (const id of dinge) {
    if (vor.includes(id) && !Q) { aus.set(id, { grund: UNGELESEN }); continue; } if (vor.includes(id) && !Q.get(id)) { aus.set(id, { grund: "Diese Meldung ist nicht mehr offen." }); continue; }
    const x = verwDing(vor.includes(id) ? Q.get(id) : id); if (!x) { aus.set(id, { grund: "Dieser Eintrag nennt keinen Nachweis." }); continue; }
    if (x.art === "dokument") { const d = L(A.v.maDokumente).find((y) => txt(y.id) === x.dok && !y.deletedAt), ma = d && A.leute.find((m) => txt(m.id) === txt(d.mitarbeiterId)); aus.set(id, d && ma && typen.has(d.typId) ? { l: [{ ma, typId: d.typId, dok: d.id }], d } : { grund: "Dieses Dokument steht nicht mehr in der Personalakte." }); continue; }
    if (x.art === "stueck") { const ma = personVon(x.person, A.leute); aus.set(id, ma && typen.has(x.typ) ? { l: [{ ma, typId: x.typ, dok: null }] } : { grund: ma ? "Diesen Nachweis gibt es nicht mehr." : "Diese Person steht nicht mehr in den Stammdaten." }); continue; }
    let leute = []; if (x.art === "person") { const ma = personVon(x.person, A.leute); if (!ma) { aus.set(id, { grund: "Diese Person steht nicht mehr in den Stammdaten." }); continue; } leute = [ma]; }
    if (x.art === "alle") leute = zu.map((p) => A.leute.find((m) => m.id === p.id || m.name === p.name)).filter(Boolean);
    if (x.art === "schicht") { const s = await H.schicht(x, wer.jetzt); if (!s) { aus.set(id, { grund: UNGELESEN }); continue; } leute = s.leute.map((p) => A.leute.find((m) => (p.id && txt(m.id) === p.id) || kurz(m.name) === kurz(p.name))).filter(Boolean); }
    const l = leute.flatMap(fehlt); aus.set(id, l.length ? { l } : { grund: "Hier fehlt kein Nachweis mehr." });
  }
  return { A, typen, aus };
}
const glockenIds = async (G) => new Map(L(await G.meldungenVomTyp(["dokument_angefordert"]).catch(() => [])).map((n) => [n.id, n]));

async function anfordern({ dinge }, wer, H) {
  if (!darf("verwaltung", wer)) return nichts(dinge, KEIN_RECHT); const S = await stueckeVon(dinge, wer, H); if (!S) return nichts(dinge, UNGELESEN);
  const [R, G] = await Promise.all([H.verwaltung(), H.glocken()]), vorher = await glockenIds(G), je = new Map(), nicht = [], getan = [], namen = [], raus = new Map(), weil = new Map(); let n = 0;
  for (const [id, x] of S.aus) { if (x.grund) { nicht.push([id, x.grund]); continue; } for (const s of x.l) { const k = txt(s.ma.id), da = je.get(k) || { ma: s.ma, stuecke: new Map() }; if (!da.stuecke.has(s.typId)) da.stuecke.set(s.typId, s.dok); je.set(k, da); } }
  for (const [k, p] of je) {   // eine Person, eine Nachricht
    try {
      const l = [...p.stuecke], r = L(await R.dokumenteAnfordern({ mitarbeiterId: k, stuecke: l.map(([typId, dokumentId]) => ({ typId, dokumentId })), akteur: wer.name || null })); l.forEach(([t], i) => { const x = r[i]; if (x && !(x instanceof Error)) raus.set(`${k}|${t}`, x.unveraendert ? "Schon angefordert. Die Person hat die Nachricht." : ""); else raus.set(`${k}|${t}`, wort(x)); });
      const neu = r.filter((x) => x && !(x instanceof Error) && !x.unveraendert).length; if (neu) { n += neu; namen.push(txt(p.ma.name)); }
    } catch (e) { weil.set(k, wort(e)); }
  }
  for (const [id, x] of S.aus) if (x.l) { const g = x.l.map((s) => weil.get(txt(s.ma.id)) ?? raus.get(`${txt(s.ma.id)}|${s.typId}`) ?? "Nicht gesendet."); if (g.some((y) => !y)) getan.push(id); else nicht.push([id, g[0]]); }
  // alles schon angefordert : der Wunsch ist erfüllt, die Zeile ist getan (sie blieb sonst für immer offen) ; nichts Neues, also auch kein « Rückgängig »
  const DA = "Schon angefordert", schon = !getan.length && nicht.length > 0 && nicht.every(([, g]) => g.startsWith(DA)); if (schon) return { ...fertig(nicht.map(([id]) => id), [], je.size > 1 ? `${DA}. Alle ${je.size} Personen haben die Nachricht.` : nicht[0][1]), nicht: [] };
  const nach = getan.length ? await glockenIds(G) : new Map(), neu = [...nach.keys()].filter((i) => !vorher.has(i) && [...je.keys()].some((k) => i.startsWith(`dokument-angefordert:${k}:`)));
  return fertig(getan, nicht, `${viele(n, "Nachweis", "Nachweise")} von ${viele(namen.length, "Person", "Personen")} angefordert, ${uhr(wer.jetzt)}`, { namen, zurueck: neu.length ? { porte: "vwAnforderungZurueck", args: { dinge: getan, glocken: neu } } : null });
}
async function anfordernZurueck({ dinge, glocken }, wer, H) { const G = await H.glocken(); for (const id of L(glocken)) await G.zurueckziehen(id); return fertig(L(dinge), [], `Anforderung zurückgenommen, ${uhr(wer.jetzt)}`); }

/** Die Nachweise einer Person, die fehlen oder abgelaufen sind : zum Wählen. */
async function stuecke({ dinge }, wer, H) { const S = await stueckeVon(dinge, wer, H); if (!S) return []; const aus = []; for (const x of S.aus.values()) for (const s of L(x.l)) { const t = S.typen.get(s.typId), m = await H.medizin(t, wer.drole); if (m.darf) aus.push([s.typId, txt(t.name)]); } return aus; }
async function datum({ dinge, eingabe, stueck = "" }, wer, H) {
  if (!darf("verwaltung", wer)) return nichts(dinge, KEIN_RECHT); const bis = txt(eingabe); if (!/^\d{4}-\d\d-\d\d$/u.test(bis)) return nichts(dinge, "Bitte das neue Datum wählen."); if (bis < berlinTag(wer.jetzt)) return nichts(dinge, "Dieses Datum ist schon vorbei.");
  const S = await stueckeVon(dinge.slice(0, 1), wer, H); if (!S) return nichts(dinge, UNGELESEN); const id = dinge[0], x = S.aus.get(id); if (x.grund) return nichts(dinge, x.grund); const s = stueck ? x.l.find((y) => y.typId === stueck) : x.l.length === 1 ? x.l[0] : null; if (!s) return nichts(dinge, "Bitte den Nachweis wählen.");
  const t = S.typen.get(s.typId), m = await H.medizin(t, wer.drole); if (!m.darf) return nichts(dinge, "Gesundheits-Nachweise trägt nur ein, wer sie lesen darf."); if (L(S.A.v.maDokumente).some((d) => !d.deletedAt && txt(d.mitarbeiterId) === txt(s.ma.id) && d.typId === s.typId && txt(d.ablaufAm).slice(0, 10) === bis)) return nichts(dinge, "Dieses Datum steht schon so da.");
  const d = await (await H.verwaltung()).dokumentSpeichern({ mitarbeiterId: txt(s.ma.id), typId: s.typId, ausgestelltAm: null, ablaufAm: bis, akteur: wer.name || null }), neu = d && d.id;
  return fertig([id], [], `${m.med ? "Nachweis" : txt(t.name)} eingetragen, gültig bis ${anzeigeTag(bis)}, ${uhr(wer.jetzt)}`, { namen: [txt(s.ma.name)], zurueck: neu ? { porte: "vwDatumZurueck", args: { dinge: [id], dok: neu } } : null });
}
async function datumZurueck({ dinge, dok }, wer, H) { if (!darf("verwaltung", wer)) return nichts(dinge, KEIN_RECHT); await (await H.verwaltung()).dokumentLoeschen(dok, { grund: RUECK, akteur: wer.name || null }); return fertig(dinge, [], `Eintrag zurückgenommen, ${uhr(wer.jetzt)}`); }

async function pruefen({ dinge }, wer, H, status = "geprueft", vorher = null) {
  if (!darf("verwaltung", wer)) return nichts(dinge, KEIN_RECHT); const S = await stueckeVon(dinge, wer, H); if (!S) return nichts(dinge, UNGELESEN); const R = await H.verwaltung(), getan = [], nicht = [], alt = {}, namen = [];
  for (const id of dinge) {
    const x = S.aus.get(id); if (x.grund) { nicht.push([id, x.grund]); continue; } const d = x.d, t = S.typen.get(d.typId), m = await H.medizin(t, wer.drole); if (!m.darf) { nicht.push([id, "Gesundheits-Nachweise prüft nur, wer sie lesen darf."]); continue; }
    const st = txt(d.pruefung && d.pruefung.status); if (!vorher && st === "geprueft") { nicht.push([id, txt(d.ablaufAm) && txt(d.ablaufAm).slice(0, 10) < berlinTag(wer.jetzt) ? "Er ist schon geprüft, aber abgelaufen. Es braucht einen neuen Nachweis." : "Er ist schon geprüft."]); continue; }
    try { const z = vorher ? vorher[id] : status; await R.dokumentPruefen({ id: d.id, status: z, akteur: wer.name || null, notiz: vorher ? "Die Verwaltung prüft das Dokument noch einmal. Du musst nichts tun." : "", maName: txt(x.l[0].ma.name) }); alt[id] = ["unklar", "ungueltig"].includes(st) ? st : "unklar"; getan.push(id); namen.push(txt(x.l[0].ma.name)); } catch (e) { nicht.push([id, wort(e)]); }
  }
  return fertig(getan, nicht, vorher ? `Prüfung zurückgenommen, ${uhr(wer.jetzt)}` : `${viele(getan.length, "Nachweis", "Nachweise")} geprüft, ${uhr(wer.jetzt)}`, { namen: [...new Set(namen)], zurueck: !vorher && getan.length ? { porte: "vwGeprueftZurueck", args: { dinge: getan, vorher: alt } } : null });
}

// ---------- Anträge ----------
const tage = (a) => { const v = txt(a.von).slice(0, 10), b = txt(a.bis).slice(0, 10) || v; return v ? (b === v ? anzeigeTag(v) : `${anzeigeTag(v)} bis ${anzeigeTag(b)}`) : ""; };
const ANDERE = "Diese Art entscheidet eine andere Abteilung. Gib es als Aufgabe weiter.";
const ARTWORT = { urlaub: "Urlaub", krank: "Krankmeldung", gespraech: "Gespräch", sonstige: "Sonstiges", tausch: "Schichttausch", vorschuss: "Vorschuss" };
/** Ding → { a, eigen } oder { grund } ; frisch gelesen, mit dem Recht je Art. */
async function antraegeVon(dinge, wer, H, { alle = false } = {}) {
  const arten = new Set(dinge.map((d) => (verwDing(d) || {}).art)), [A, B, Q, K] = await Promise.all([alle || arten.has("abwesenheit") ? H.abwesenheiten().catch(() => null) : [], alle || arten.has("antrag") ? H.sonstige().catch(() => null) : [], import("../../../modules/antraege/logic.js"), import("../../../modules/abwesenheit/ohneSchirm1224.js")]);
  const eigen = (t) => t === "tausch" || t === "vorschuss", darfArt = (t) => (eigen(t) ? Q.antragEntscheidetWirklich(wer.drole, t) : K.darfAbwesenheitEntscheiden(wer.drole, t));
  return { A, B, Q, darfArt, finde: (id) => { const x = verwDing(id), l = x && x.art === "abwesenheit" ? A : x && x.art === "antrag" ? B : null; if (!x || !x.antrag) return { grund: "Bitte den Antrag wählen." }; if (!Array.isArray(l)) return { grund: UNGELESEN }; const a = l.find((y) => y && txt(y.id) === x.antrag && !y.deletedAt); if (!a) return { grund: "Diesen Antrag gibt es nicht mehr." };
    if (!darfArt(a.typ)) return { grund: ANDERE }; return { a, eigen: eigen(a.typ) }; } };
}
/** Was gegen ein Ja spricht, das die Person zuerst ansehen muss ; "" : nichts. */
async function einwand(x, status) {
  const a = x.a; if (status !== "rueckfrage" && (a.fileId || a.dateiId)) return "Hier liegt ein Dokument bei. Bitte zuerst ansehen."; if (status !== "genehmigt" || !x.eigen) return "";
  const [{ tauschKollegeFehler }, { vorschussSelbstGesperrt, EIGENER_VORSCHUSS_TEXT }, { tauschGenehmigenSperre }] = await Promise.all([import("../../../modules/antraege/timeline.js"), import("../../../modules/antraege/vorschussNichtSelbst.js"), import("../../../modules/antraege/tauschPruefungLesen1213.js")]);
  if (a.typ === "vorschuss") return vorschussSelbstGesperrt(a) ? EIGENER_VORSCHUSS_TEXT : ""; const k = tauschKollegeFehler(a, "genehmigt"); return k || (await tauschGenehmigenSperre(a, { bestaetigt: a.einweisungBestaetigt || null })) || "";
}
/** « 1 geplante Schicht(en) », « 2 Urlaubstag(e) » : in der Stadt steht Einzahl oder Mehrzahl. */
const klarZahl = (s) => s.replace(/\b(\d+) (geplante )?(\p{L}+)\((en|e)\)/gu, (_, z, g, w, e) => `${z} ${g || ""}${w}${z === "1" ? "" : e}`);
const WORT = { genehmigt: ["Antrag genehmigt", "Anträge genehmigt"], abgelehnt: ["Antrag abgelehnt", "Anträge abgelehnt"], rueckfrage: ["Frage gesendet", "Fragen gesendet"] };
async function entscheiden({ dinge, wahl = null, eingabe = "", vorschlag = null }, wer, H, status) {
  if (!["abwesenheit", "antraege"].some((b) => darf(b, wer))) return nichts(dinge, KEIN_RECHT); let grund = txt(eingabe); if (status === "rueckfrage" && !grund && !vorschlag) return nichts(dinge, "Bitte die Frage schreiben."); if (wahl != null && !txt(wahl)) return nichts(dinge, "Bitte den Antrag wählen.");
  const ziele = wahl != null ? [[dinge[0], txt(wahl)]] : dinge.map((d) => [d, d]), S = await antraegeVon(ziele.map(([, z]) => z), wer, H), T = await H.tueren(), getan = [], nicht = [], namen = [], rueck = [], worte = [];
  for (const [id, z] of ziele) {
    const x = S.finde(z); if (x.grund) { nicht.push([id, x.grund]); continue; } const a = x.a, name = txt(a.name); if (!S.Q.antragWartetAufEntscheidung(a.status) || (status === "rueckfrage" && a.status === "rueckfrage")) { nicht.push([id, a.status === "rueckfrage" ? "Hier wartet schon eine Frage auf Antwort." : "Das ist schon entschieden."]); continue; }
    if (status === "abgelehnt" && !txt(eingabe)) { const { ohneGrundOk, KEIN_GRUND } = await import("../../../modules/antraege/ohneGrund.js"); if (!ohneGrundOk(a.typ)) { nicht.push([id, "Hier braucht es einen Grund. Er geht an die Person."]); continue; } grund = a.typ === "vorschuss" ? KEIN_GRUND : ""; }   // der Vorschuss-Speicher nimmt keine leere Ablehnung an
    if (vorschlag) { const f = await vorschlagNein(a, vorschlag, S.A, wer); if (f.nein) { nicht.push([id, f.nein]); continue; } grund = f.frage; }
    try {
      const nein = await einwand(x, vorschlag ? "rueckfrage" : status); if (nein) { nicht.push([id, nein]); continue; } const v = txt(a.von).slice(0, 10) || berlinTag(wer.jetzt);
      const ruf = x.eigen ? { porte: "sonstigenAntragEntscheiden", zurueck: "sonstigenAntragZurueck", args: { id: a.id, status, grund, erwartet: a.status, profil: wer.drole, name } } : { porte: "abwesenheitEntscheiden", zurueck: "abwesenheitEntscheidenZurueck", args: { status, grund, ...(vorschlag ? { vorschlag } : {}), profil: wer.drole, faelle: [{ id: a.id, erwartet: a.status, name, ab: v, bis: txt(a.bis).slice(0, 10) || v }] } };
      const r = await T[ruf.porte](ruf.args); if (!r || !r.ok) { nicht.push([id, txt(r && r.text) || "Nicht geändert."]); continue; } getan.push(id); namen.push(name); if (status === "genehmigt" && !x.eigen && r.hinweis) worte.push(klarZahl(txt(r.hinweis))); rueck.push({ ding: id, porte: ruf.zurueck, args: { ...ruf.args, ergebnis: r } });
    } catch (e) { nicht.push([id, wort(e)]); }
  }
  return fertig(getan, nicht, `${vorschlag ? "Neue Tage vorgeschlagen" : viele(getan.length, ...WORT[status])}, ${uhr(wer.jetzt)}${worte.length ? `. ${worte.slice(0, 2).join(" · ")}` : ""}`, { namen, zurueck: rueck.length ? { porte: "vwAntragZurueck", args: { rueck } } : null });
}
/** Andere Tage für einen Urlaub : was dagegen spricht, sonst die Frage an die Person. */
async function vorschlagNein(a, v, liste, wer) {
  const [{ vorschlagFehler, vorschlagFrage }, { abwesenheitUeberschneidung }] = await Promise.all([import("../../../modules/abwesenheit/datumVorschlag.js"), import("../../../modules/abwesenheit/logic.js")]);
  const nein = vorschlagFehler(a, v, berlinTag(wer.jetzt)) || (abwesenheitUeberschneidung(liste, { typ: a.typ, name: a.name, maId: a.maId, von: v.von, bis: v.bis }, { ignoriereId: a.id }) ? "An diesen Tagen hat die Person schon einen anderen Urlaub oder Antrag." : ""); return { nein, frage: nein ? "" : vorschlagFrage(v.von, v.bis) };
}
const andereTage = ({ dinge, von, bis }, wer, H) => entscheiden({ dinge: L(dinge).slice(0, 1), vorschlag: { von: txt(von), bis: txt(bis) || txt(von) } }, wer, H, "rueckfrage");
async function antragZurueck({ rueck }, wer, H) {
  const T = await H.tueren(), getan = [], nicht = []; for (const r of L(rueck)) { try { const x = await T[r.porte](r.args); if (x && x.ok) getan.push(r.ding); else nicht.push([r.ding, txt(x && x.text) || "Nicht geändert."]); } catch (e) { nicht.push([r.ding, wort(e)]); } }
  return fertig(getan, nicht, `${viele(getan.length, "Entscheidung", "Entscheidungen")} zurückgenommen, ${uhr(wer.jetzt)}`);
}
const DOKUMENT = "Mit Dokument, zuerst ansehen";
/** Die offenen Anträge, die dieses Profil entscheiden darf : zum Wählen ; die Meldung « Schichttausch offen » zeigt nur Tausch. */
/** `frei` : nur, was sich wirklich genehmigen lässt ; ein Tausch wartet zuerst auf das Ja des Kollegen (JUMEAU-2 25.12). */
async function offene({ dinge }, wer, H, frei = false) {
  const { tauschKollegeFehler } = await import("../../../modules/antraege/timeline.js");
  const S = await antraegeVon([], wer, H, { alle: true }), nurTausch = L(dinge).some((d) => /tausch/iu.test(txt(d))), nurAbw = L(dinge).some((d) => /abwesenheit/iu.test(txt(d))), aus = [];
  const nimm = (l, vor, ok) => { for (const a of L(l)) if (!a.deletedAt && ok(a.typ) && S.darfArt(a.typ) && !(frei && tauschKollegeFehler(a, "genehmigt")) && S.Q.antragWartetAufEntscheidung(a.status)) aus.push([`${vor}:${a.id}`, [txt(a.name) || "ohne Namen", ARTWORT[a.typ] || "Antrag", tage(a)].filter(Boolean).join(", "), a.fileId || a.dateiId ? DOKUMENT : a.rueckfrageAntwort && a.datumVorschlag ? txt(a.rueckfrageAntwort) : "", txt(a.von)]); };
  if (!nurTausch) nimm(S.A, "abwesenheit", (t) => !nurAbw || t === "urlaub" || t === "krank"); if (!nurAbw) nimm(S.B, "antrag", (t) => !nurTausch || t === "tausch"); return aus.sort((a, b) => a[3].localeCompare(b[3])).map(([w, t, g]) => (g ? [w, t, g] : [w, t]));
}
/** Lässt sich hier überhaupt ein Antrag wählen ? Sonst geht der Knopf weg, statt eine leere Auswahl zu zeigen. Ungelesen : null, alles bleibt. */
async function wahlKann({ dinge }, wer, H, frei) {
  const S = await antraegeVon([], wer, H, { alle: true }); if (!Array.isArray(S.A) || !Array.isArray(S.B)) return null; const gut = []; for (const id of L(dinge)) if ((await offene({ dinge: [id] }, wer, H, frei)).some((z) => !frei || z[2] !== DOKUMENT)) gut.push(id); return gut;
}
async function ersatzAufgabe({ dinge }, wer, H) {
  const l = await H.abwesenheiten().catch(() => null); if (!Array.isArray(l)) return nichts(dinge, UNGELESEN); const heute = berlinTag(wer.jetzt), getan = [], nicht = [], zeilen = [], namen = [];
  for (const id of dinge) { const x = verwDing(id), a = x && l.find((y) => y && txt(y.id) === x.antrag); if (!a) { nicht.push([id, "Diesen Antrag gibt es nicht mehr."]); continue; } const s = await H.schichtenVon({ ...a, von: txt(a.von) > heute ? txt(a.von).slice(0, 10) : heute }); if (!s) { nicht.push([id, UNGELESEN]); continue; } if (!s.length) { nicht.push([id, `${txt(a.name)} ist an diesen Tagen nicht eingeteilt. Es braucht keinen Ersatz.`]); continue; } getan.push(id); namen.push(txt(a.name)); for (const e of s) zeilen.push([e.iso, `${anzeigeTag(e.iso)}, ${e.ort}: für ${txt(a.name)}`]); }
  if (!getan.length) return fertig(getan, nicht, ""); zeilen.sort((a, b) => a[0].localeCompare(b[0])); const selbst = wer.drole === "einsatzleiter", bis = zeilen[0][0] > berlinTagPlus(heute, 1) ? berlinTagPlus(heute, 1) : heute;
  const t = await (await H.koordination()).todoSpeichern({ titel: `Ersatz einteilen: ${viele(zeilen.length, "Schicht", "Schichten")}, ${[...new Set(namen)].slice(0, 2).join(", ")}${new Set(namen).size > 2 ? " und weitere" : ""}`, beschreibung: zeilen.map(([, z]) => z).join("\n"), besitzerRolle: "einsatzleiter", deadline: bis, prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole, ...relaisFeld(wer) });
  return fertig(getan, nicht, `Ersatz für ${viele(zeilen.length, "Schicht", "Schichten")} ${selbst ? "in deinen Aufgaben" : "bei der Einsatzleitung"}, ${uhr(wer.jetzt)}`, { namen: [...new Set(namen)], zurueck: t && t.id ? { porte: "aufgabeZurueck", args: { id: t.id, dinge: getan } } : null });
}

/** Liest nur, bevor gedrückt wird : Namen für den Knopf, und welche Schritte sicher nein sagen (u-verwaltung.js#verwWissenSetzen). Ungelesen : alles bleibt, wie es ist. */
async function wissen({ dinge }, wer, H) {
  const alle = L(dinge).map((d) => (typeof d === "object" && d ? txt(d.id) : txt(d))), an = alle.filter((i) => /^(?:abwesenheit|antrag)$/u.test((verwDing(i) || {}).art)), nw = alle.filter((i) => !an.includes(i) && (verwDing(i) || /^vorwarnung:/u.test(i))), je = {};
  if (an.length) { const { tauschKollegeFehler } = await import("../../../modules/antraege/timeline.js"), [{ ohneGrundOk }, S] = await Promise.all([import("../../../modules/antraege/ohneGrund.js"), antraegeVon(an, wer, H)]); for (const i of an) { const x = S.finde(i); if (x.grund === UNGELESEN) continue; je[i] = { ...(x.a && !ohneGrundOk(x.a.typ) ? { grundNoetig: true } : {}), zu: x.grund === ANDERE ? ["genehmigen", "ablehnen", "fragen", "tage"] : [...(x.a && x.a.status === "rueckfrage" ? ["fragen", "tage"] : x.a && x.a.typ !== "urlaub" ? ["tage"] : []), ...(x.a && tauschKollegeFehler(x.a, "genehmigt") ? ["genehmigen"] : [])] }; } }
  if (nw.length && darf("verwaltung", wer)) { const S = await stueckeVon(nw, wer, H); if (S) for (const i of nw) { const x = S.aus.get(i); if (!x || x.grund === UNGELESEN) continue; if (x.grund) { je[i] = { zu: ["anfordern"] }; continue; } const m = x.d ? await H.medizin(S.typen.get(x.d.typId), wer.drole) : { darf: true }; je[i] = { namen: [...new Set(x.l.map((s) => txt(s.ma.name)))], zu: x.d ? [...(txt(x.d.pruefung && x.d.pruefung.status) === "geprueft" || !m.darf ? ["pruefen"] : []), ...(m.darf ? [] : ["datum"])] : [] }; } }
  verwWissenSetzen(je); return { gelesen: Object.keys(je).length };
}

export const verwLoesenTueren = (H = VERW_HAUS) => ({
  [VERW_TUER.ANFORDERN]: (a, w) => anfordern(a, w, H), vwAnforderungZurueck: (a, w) => anfordernZurueck(a, w, H), [VERW_TUER.STUECKE]: (a, w) => stuecke(a, w, H), [VERW_TUER.DATUM]: (a, w) => datum(a, w, H), vwDatumZurueck: (a, w) => datumZurueck(a, w, H),
  [VERW_TUER.GEPRUEFT]: (a, w) => pruefen(a, w, H), vwGeprueftKann: async ({ dinge }, w) => { const S = await stueckeVon(dinge, w, H); return S && dinge.filter((id) => { const x = S.aus.get(id); return !x.grund && txt(x.d && x.d.pruefung && x.d.pruefung.status) !== "geprueft"; }); }, vwGeprueftZurueck: ({ dinge, vorher }, w) => pruefen({ dinge }, w, H, "", vorher),
  [VERW_TUER.GENEHMIGEN]: (a, w) => entscheiden(a, w, H, "genehmigt"), [VERW_TUER.ABLEHNEN]: (a, w) => entscheiden(a, w, H, "abgelehnt"), [VERW_TUER.FRAGEN]: (a, w) => entscheiden(a, w, H, "rueckfrage"), [VERW_TUER.TAGE]: (a, w) => andereTage(a, w, H), vwAntragZurueck: (a, w) => antragZurueck(a, w, H),
  [VERW_TUER.ANTRAEGE]: (a, w) => offene(a, w, H), [VERW_TUER.FREI]: (a, w) => offene(a, w, H, true), vwWahlJaKann: (a, w) => wahlKann(a, w, H, true), vwWahlNeinKann: (a, w) => wahlKann(a, w, H, false), [VERW_TUER.ERSATZ]: (a, w) => ersatzAufgabe(a, w, H), [VERW_TUER.WISSEN]: (a, w) => wissen(a, w, H),
});
export const TUEREN = verwLoesenTueren();
