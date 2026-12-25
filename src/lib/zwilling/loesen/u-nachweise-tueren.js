// ============================================================
//  DER ZWILLING LÖST · NACHWEISE UND PROJEKTE, DIE TÜREN (S2, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : LN-Anforderung, LNW-Vorbereitung, Tagesbericht-Erinnerung, Durchführung, Projekte, Koordination.
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch, und sagt für jedes, was nicht ging. Rechte : dieselben wie auf dem Schirm.
//  tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, zurueck: { porte, args } | null } ; wer = { drole, name, schreibRechte }
// ============================================================
import { darfSchreiben } from "../../roles.js"; import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek, isoDay, dayDate } from "../../dates.js"; import { weekEinsaetze } from "../../woche.js";
import { NACHWEIS_TUER, dingLesen, nachweisWissenSetzen } from "./u-nachweise.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler";
const viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`, uhr = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }), nichts = (dinge, grund) => ({ getan: [], nicht: L(dinge).map((id) => [id, grund]), text: grund, zurueck: null });
const darf = (bereiche, wer) => bereiche.some((b) => { try { return darfSchreiben(b, wer && wer.drole, (wer && wer.schreibRechte) || undefined); } catch { return false; } });
const KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", RUECK = "Im Zwilling zurückgenommen", WEG = "Das steht nicht mehr im Plan.";
/** `gut` : je Ding, was gelang ; jedes Ding einzeln, ein Fehler hält die anderen nicht auf. */
async function einzeln(dinge, tun) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }
const fertig = (r, text, zurueck = null) => ({ ...r, text: r.getan.length ? `${text}, ${uhr()}` : (r.nicht[0] || [])[1] || "Es wurde nichts geändert.", zurueck: r.getan.length ? zurueck : null });
const neueId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16)));

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const NACHWEIS_HAUS = Object.freeze({
  jetzt: () => new Date(),
  async plan() { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), { sGet } = await import("../../storage.js"), [w, sd] = await Promise.all([planungRepository.listWeeks().then((t) => wochenLesen(L(t), { basis: false })), sGet("app:stammdaten", null)]); return w && w.some(Boolean) && sd ? { weeks: w.filter(Boolean), sd } : null; },
  async ln() { return (await import("../../../modules/ln/repository.js")).lnRepository.list(); },
  async anfragen() { return (await import("../../../modules/ln/anfrageRepository.js")).lnAnfrageRepository; },
  async sende(n) { return (await import("../../../modules/notifications/repository.js")).notificationsRepository.sende(n); },
  async erinnern(p) { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc("zwilling_erinnern_1224", p); if (error) throw error; return data; },
  async erinnernZurueck(lauf) { const { supabase } = await import("../../../supabase.js"), { error } = await supabase.rpc("zwilling_erinnern_zurueck_1224", { p_lauf: lauf }); if (error) throw error; },
  async lnVorbereiten() { const [{ LN_GESTEN, lnTueren }, { PROJEKT_LESEN }] = await Promise.all([import("../../../modules/assistent/voll1224/projektLn.js"), import("../../../modules/assistent/voll1224/projekt.js")]); return { lesen: LN_GESTEN[0].lesen, tueren: lnTueren(), quellen: PROJEKT_LESEN }; },
  async lnPruefen() { return (await import("../../../modules/assistent/voll1224/lnPruefen.js")).lnpTueren(); },
  async tagesbericht() { return (await import("../../../modules/tagesbericht/repository.js")).tagesberichtRepository; },
  async darfStand(drole) { return (await import("../../../modules/tagesbericht/schalter.js")).darfTagesberichtStand(drole); },
  async konto() { const { supabase } = await import("../../../supabase.js"), { data } = await supabase.auth.getSession(), u = data && data.session && data.session.user; return u ? { id: u.id, email: u.email || "" } : null; },
  async durch() { return (await import("../../../modules/durchfuehrung/repository.js")).durchfuehrungRepository; },
  async durchBefehl(p) { return (await import("../../befehle.metier.js")).durchfuehrungAbschliessen(p); },
  async antraege() { const [{ sGet }, { leseFehlerFuer }] = await Promise.all([import("../../storage.js"), import("../../leseFehler.js")]), a = await sGet("state:antraege", []); return leseFehlerFuer(["state:antraege"]) ? null : L(a); },
  async projekte() { return (await import("../../../modules/projekte/repository.js")).projekteRepository; },
  async baustellen() { const { supabase } = await import("../../../supabase.js"), aus = []; for (let ab = 0; ; ab += 1000) { const { data, error } = await supabase.from("baustellen").select("id,name").order("id").range(ab, ab + 999); if (error) throw error; aus.push(...L(data)); if (L(data).length < 1000) return aus; } },
});

/** Der Montag einer Woche ist ein Augenblick : sein Tag liest sich in Berlin. */
const montagVon = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; }, wocheVon = (P, montag) => P.weeks.find((w) => montagVon(w) === montag) || null;
const ortVon = (w, bi, d) => { const b = w && L(w.blocks)[bi], t = (b && b.titles) || []; return b ? txt(d != null ? t[d] : "") || txt(t.find(Boolean)) || `Baustelle ${bi + 1}` : ""; };
const kw = (iso) => isoWeek(new Date(`${iso}T12:00:00Z`));

// ---------- Leistungsnachweise ----------
/** Je Ding sein Kasten im Leistungsnachweis-Schirm : { box, w, wann }, oder ein Grund. */
async function kaesten(dinge, H) {
  const [P, ln, repo] = await Promise.all([H.plan(), H.ln(), H.anfragen()]); if (!P || !ln) return null; const { lnBaustellenboxen } = await import("../../../modules/ln/management.js"), je = new Map(), alt = dinge.some((id) => (dingLesen(id) || {}).art === "lnanfrage") ? L(await repo.list()) : [];
  const boxen = (w) => { if (!je.has(w.tag)) je.set(w.tag, lnBaustellenboxen(w, ln, P.sd, null)); return je.get(w.tag); };
  return { P, repo, von: (id) => {
    const t = dingLesen(id); if (!t) return { grund: "Dafür gibt es hier keinen Leistungsnachweis." }; let w, bi;
    if (t.art === "lnanfrage") { const a = alt.find((x) => txt(x.id) === t.schluessel); if (!a) return { grund: "Diese Anforderung gibt es nicht mehr." }; if (a.status !== "offen") return { grund: "Diese Anforderung ist schon erledigt." }; w = P.weeks.find((x) => x.tag === a.tag); bi = a.bi; } else { w = wocheVon(P, t.montag); bi = t.bi; }
    const box = w && boxen(w).find((b) => b.bi === bi); if (!box) return { grund: WEG }; if (!box.needsLn) return { grund: "Dieser Leistungsnachweis ist inzwischen da." };
    return { w, box, wann: t.d != null ? anzeigeTag(isoDay(dayDate(w.monday, t.d))) : `KW ${kw(montagVon(w))}` };
  } };
}
async function lnErinnern({ dinge }, wer, H) {
  if (!darf(["ln", "ln_anforderung"], wer)) return nichts(dinge, KEIN_RECHT); const K = await kaesten(dinge, H); if (!K) return nichts(dinge, UNGELESEN); const { verantwortlicheDerBox } = await import("../../../modules/ln/management.js");
  const vorher = new Set(L(await K.repo.list()).filter((a) => a.status === "offen").map((a) => a.key)), gestellt = new Map(), lauf = neueId(), zeilen = [], namen = new Set();
  const r = await einzeln(dinge, async (id) => {
    const x = K.von(id); if (x.grund) return x.grund; const v = verantwortlicheDerBox(x.w, x.box.bi, K.P.sd), an = v.personen.filter((p) => p.id); if (!an.length) return "Hier ist keine Person mit Akte eingeteilt, die ihn abgeben kann."; const b = x.box;
    if (!gestellt.has(b.key)) gestellt.set(b.key, await K.repo.anfordern({ key: b.key, tag: x.w.tag, bi: b.bi, titel: b.title, anr: b.anr, von: b.von ? isoDay(b.von) : null, bis: b.bis ? isoDay(b.bis) : null, wer: wer.name, empfaenger: an.map(({ id: i, name }) => ({ id: i, name })), ganzesTeam: v.ganzesTeam, clientRequestId: `zwilling:${lauf}:${b.key}`, ohneGlocke: true }));
    for (const p of an) { namen.add(txt(p.name)); zeilen.push({ ding: id, an: `ma:${p.id}`, text: `${b.title}, ${x.wann}`, glocke: `ln-anfrage:${gestellt.get(b.key).id}:${p.id}` }); } return "";
  });
  if (!zeilen.length) return fertig(r, ""); let gemeinsam = true;
  try { await H.erinnern({ p_lauf: lauf, p_ursache: "ln", p_dinge: zeilen, p_meldung: { typ: "ln_angefordert", titel: "Leistungsnachweis fehlt", titel_mehr: "{n} Leistungsnachweise fehlen", kopf: "Bitte Foto hochladen:", prioritaet: "wichtig", ziel: { tab: "antr", bereich: "ln" } } }); }
  catch { // die gemeinsame Erinnerung steht am Server noch nicht : je Person dieselbe eine Glocke von hier
    gemeinsam = false; const je = new Map(); for (const z of zeilen) je.set(z.an, [...new Set([...(je.get(z.an) || []), z.text])]);
    for (const [an, l] of je) { try { await H.sende({ id: `ln-erinnern:${lauf}:${an.slice(3)}`, an, typ: "ln_angefordert", prioritaet: "wichtig", titel: l.length === 1 ? "Leistungsnachweis fehlt" : `${l.length} Leistungsnachweise fehlen`, text: `Bitte Foto hochladen:\n${l.slice(0, 12).map((x) => `• ${x}`).join("\n")}${l.length > 12 ? `\nund ${l.length - 12} weitere` : ""}`, ziel: { tab: "antr", bereich: "ln" } }); } catch (e) { return { getan: [], nicht: L(dinge).map((id) => [id, wort(e)]), text: "Die Nachricht ging nicht hinaus.", zurueck: null }; } }
  }
  const neu = [...gestellt.keys()].filter((k) => !vorher.has(k)); return { ...fertig(r, `${viele(namen.size, "Person", "Personen")} erinnert: ${[...namen].slice(0, 6).join(", ")}${namen.size > 6 ? ` und ${namen.size - 6} weitere` : ""}`, gemeinsam || neu.length ? { porte: "nwLnErinnernZurueck", args: { dinge: r.getan, lauf: gemeinsam ? lauf : null, keys: neu } } : null), namen: [...namen] };
}
async function lnErinnernZurueck({ dinge, lauf, keys }, wer, H) {
  try { if (lauf) await H.erinnernZurueck(lauf); const repo = await H.anfragen(); for (const key of L(keys)) await repo.erledigen({ key, grund: RUECK }); } catch (e) { return nichts(dinge, wort(e)); } return { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}
/** Der Satz, den Wily dafür schon kann, je Baustelle und Woche einmal. */
async function lnVorbereiten({ dinge }, wer, H) {
  if (!darf(["dateien"], wer)) return nichts(dinge, KEIN_RECHT); const K = await kaesten(dinge, H); if (!K) return nichts(dinge, UNGELESEN); const G = await H.lnVorbereiten(), je = new Map(), neu = []; let n = 0;
  const r = await einzeln(dinge, async (id) => {
    const x = K.von(id); if (x.grund) return x.grund; const k = x.box.key; if (je.has(k)) return je.get(k); je.set(k, "Das ließ sich nicht vorbereiten."); const ort = ortVon(x.w, x.box.bi);
    const e = await G.lesen({ satz: `Bereite die Leistungsnachweise der KW ${kw(montagVon(x.w))} für ${ort} vor`, welt: { data: { weeks: K.P.weeks, stammdaten: K.P.sd } }, kontext: { drole: wer.drole, person: { name: wer.name }, schreibRechte: wer.schreibRechte }, jetzt: new Date(`${montagVon(x.w)}T12:00:00Z`), lesen: G.quellen });
    if (e.halt) { je.set(k, e.halt); return e.halt; } const a = await G.tueren[e.schritt.porte]({ ...e.schritt.args, von: wer.name }); neu.push(...L(a.neu)); if (!a.ok) { je.set(k, a.refus.text); return a.refus.text; } n += L(a.neu).length; je.set(k, ""); return "";
  });
  return fertig(r, `${viele(n, "Leistungsnachweis", "Leistungsnachweise")} aus dem Plan ausgefüllt, die Unterschrift fehlt noch`, neu.length ? { porte: "nwLnVorbereitenZurueck", args: { dinge: r.getan, neu } } : null);
}
async function lnVorbereitenZurueck({ dinge, neu }, wer, H) { const a = await (await H.lnVorbereiten()).tueren.lnVorbereitetWeg({ ergebnis: { neu }, von: wer.name }); return a.ok ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, a.refus.text); }

/** Der eingereichte Nachweis dieses Tages gilt ; die Tür ist die von Wily (Haken im Plan, genau zurücknehmbar). */
async function lnAnnehmen({ dinge }, wer, H) {
  if (!darf(["ln"], wer)) return nichts(dinge, KEIN_RECHT); const [P, st, { lnManagementListe }] = await Promise.all([H.plan(), H.ln(), import("../../../modules/ln/management.js")]); if (!P || !st) return nichts(dinge, UNGELESEN); const t = await H.lnPruefen(), neu = [];
  const r = await einzeln(dinge, async (id) => {
    const x = dingLesen(id), w = x && x.montag && wocheVon(P, x.montag); if (!w) return WEG; const l = lnManagementListe(w, st, P.sd).filter((e) => e.bi === x.bi && (x.d == null || e.d === x.d) && e.rec && e.lnStatus === "eingereicht"), je = [...new Map(l.map((e) => [e.gedecktVon || e.key, e])).entries()]; if (!je.length) return "Hier wartet kein eingereichter Leistungsnachweis mehr.";
    const a = await t.lnAnnehmen({ posten: je.map(([key, e]) => ({ key, st: e.rec.st || "", ts: txt(e.rec.ts), fileId: e.rec.fileId || null, titel: e.title, iso: isoDay(e.dd), weekTag: w.tag, bi: e.bi, d: e.d })), von: wer.name }); if (!a.ok) return a.refus.text; neu.push(...a.neu); return "";
  });
  return fertig(r, neu.length === 1 ? "Leistungsnachweis angenommen" : `${neu.length} Leistungsnachweise angenommen`, { porte: "nwLnAnnehmenZurueck", args: { dinge: r.getan, neu } });
}
async function lnAnnehmenZurueck({ dinge, neu }, wer, H) { const a = await (await H.lnPruefen()).lnAnnahmeZurueck({ ergebnis: { neu }, profil: wer.drole, schreibRechte: wer.schreibRechte, von: wer.name }); return a.ok ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, a.refus.text); }

// ---------- Tagesberichte ----------
async function berichtErinnern({ dinge }, wer, H) {
  if (!(await H.darfStand(wer.drole))) return nichts(dinge, KEIN_RECHT); const repo = await H.tagesbericht(), ich = await H.konto(), heute = berlinTag(H.jetzt()), s = await repo.standLesen({ von: berlinTagPlus(heute, -30), bis: heute }); if (!s || s.fehler) return nichts(dinge, (s && s.fehler) || UNGELESEN);
  const { standListe } = await import("../../../modules/tagesbericht/erinnerung.js"), { verzug } = standListe(s), namen = [];
  const r = await einzeln(dinge, async (id) => { const t = dingLesen(id), z = verzug.find((x) => t && x.profil_id === t.schluessel); if (!z) return "Hier ist kein Tag mehr offen."; if (ich && z.profil_id === ich.id) return "Das ist dein eigener Bericht."; if (z.heute_erinnert) return "Heute schon erinnert."; const e = await repo.erinnern({ profil: z.profil_id, email: z.email, tage: z.offen, absender: { id: (ich && ich.id) || null, email: (ich && ich.email) || "", name: wer.name || "" } }); if (e && e.fehler) return e.fehler; namen.push(z.name); return ""; });
  return { ...fertig(r, `${viele(namen.length, "Person", "Personen")} erinnert`), namen };
}

// ---------- Durchführung ----------
async function schichtZeilen(dinge, H) {
  const [P, D, antraege] = await Promise.all([H.plan(), H.durch(), H.antraege()]); if (!P || !antraege) return null; const state = await D.list(), [{ arbeitsliste }, { abwesenheitsPruefer }, { planRefVon }] = await Promise.all([import("../../../modules/durchfuehrung/logic.js"), import("../../../modules/abwesenheit/deckung.js"), import("../../../modules/durchfuehrung/planTor.js")]), je = new Map();
  const maId = (n) => (L(P.sd.mitarbeiter).find((m) => klein(m.name) === klein(n)) || {}).id || null;
  const liste = (w) => { if (!je.has(w.tag)) { const weg = abwesenheitsPruefer({ antraege, monday: w.monday }); je.set(w.tag, arbeitsliste(w, state || {}, H.jetzt(), weekEinsaetze(w)).map((z) => ({ ...z, weg: !!weg(z), planRef: planRefVon(z), maId: maId(z.name), gesehen: z.status }))); } return je.get(w.tag); };
  return { D, von: (id) => { const t = dingLesen(id), w = t && wocheVon(P, t.montag); if (!w || !L(w.blocks)[t.bi]) return { grund: WEG }; const l = liste(w).filter((z) => z.block === t.bi && z.tag === t.d); if (!l.length) return { grund: "Diese Schicht ist noch nicht vorbei, oder es steht niemand darin." }; const offen = l.filter((z) => z.status === "offen"); return offen.length ? { w, offen } : { grund: "Hier ist schon alles eingetragen." }; } };
}
async function durchgefuehrt({ dinge }, wer, H) {
  if (!darf(["durchfuehrung"], wer)) return nichts(dinge, KEIN_RECHT); const S = await schichtZeilen(dinge, H); if (!S) return nichts(dinge, UNGELESEN); const posten = []; let weg = 0;
  const r = await einzeln(dinge, async (id) => {
    const x = S.von(id); if (x.grund) return x.grund; const da = x.offen.filter((z) => !z.weg); weg += x.offen.length - da.length; if (!da.length) return "Hier sind nur Personen offen, die abwesend gemeldet sind. Bitte einzeln eintragen.";
    const e = await S.D.alleDurchgefuehrt({ tag: x.w.tag, eintraege: da, akteur: wer.name }), zu = new Set(L(e.uebersprungen).map((z) => `${z.name}|${z.schichtKey}`)), gut = da.filter((z) => !zu.has(`${z.name}|${z.schichtKey}`)); if (!gut.length) return "Dieser Monat ist abgeschlossen. Bitte einzeln mit Grund eintragen."; posten.push(...gut.map((z) => ({ tag: x.w.tag, name: z.name, maId: z.maId, schichtKey: z.schichtKey, schichtDatum: isoDay(z.datum), baustelle: z.baustelle, planRef: z.planRef }))); return "";
  });
  return fertig(r, `${viele(posten.length, "Arbeitstag", "Arbeitstage")} eingetragen${weg ? `, ${viele(weg, "abwesende Person bleibt", "abwesende Personen bleiben")} offen` : ""}`, { porte: "nwDurchZurueck", args: { dinge: r.getan, posten } });
}
async function nichtStattgefunden({ dinge, grund }, wer, H) {
  if (!darf(["durchfuehrung"], wer)) return nichts(dinge, KEIN_RECHT); if (!grund) return nichts(dinge, "Bitte einen Grund wählen."); const S = await schichtZeilen(dinge, H); if (!S) return nichts(dinge, UNGELESEN); const posten = [];
  const r = await einzeln(dinge, async (id) => { const x = S.von(id); if (x.grund) return x.grund; for (const z of x.offen) { const p = { tag: x.w.tag, name: z.name, maId: z.maId, schichtKey: z.schichtKey, schichtDatum: isoDay(z.datum), baustelle: z.baustelle, planRef: z.planRef }; const a = await H.durchBefehl({ ...p, status: "nicht_durchgefuehrt", grundId: grund, akteur: wer.name, drole: wer.drole, overrides: wer.schreibRechte || null, datumLabel: anzeigeTag(p.schichtDatum) }); if (a && a.ok === false) return txt(a.fehler) || "Nicht eingetragen."; posten.push(p); } return ""; });
  const aus = fertig(r, `Hat nicht stattgefunden, ${viele(posten.length, "Person bekommt", "Personen bekommen")} Bescheid`); return { ...aus, zurueck: posten.length ? { porte: "nwDurchZurueck", args: { dinge: L(dinge), posten } } : null };
}
async function durchZurueck({ dinge, posten }, wer, H) {
  if (!darf(["durchfuehrung"], wer)) return nichts(dinge, KEIN_RECHT); const D = await H.durch(); let weg = 0, grund = ""; for (const p of L(posten)) { try { await D.setzen({ ...p, status: "offen", notiz: RUECK, akteur: wer.name, rolle: wer.drole }); weg += 1; } catch (e) { grund = wort(e); } }
  return weg === L(posten).length ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, `${posten.length - weg} von ${posten.length} ließen sich nicht zurücknehmen. ${grund}`.trim());
}

// ---------- Projekte ----------
const eins = (l) => [...new Set(l.map(txt).filter(Boolean))];
/** Was der Plan von diesen Schichten weiß : Kunde, Nummern, Baustellen, Zeitraum. */
function ausPlan(weeks, passt) {
  const l = weeks.flatMap((w) => weekEinsaetze(w).filter((e) => txt(e.status) !== "Storniert" && passt(e)).map((e) => ({ ...e, datumIso: isoDay(dayDate(w.monday, e.tag)) }))), tage = l.map((e) => e.datumIso).sort();
  return l.length ? { kunden: eins(l.map((e) => e.kunde)), pnrs: eins(l.map((e) => e.pnr)), anrs: eins(l.map((e) => e.anr)), baustellen: eins(l.map((e) => e.baustelle)), von: tage[0], bis: tage[tage.length - 1] } : null;
}
async function baustelleVon(dinge, H) { const B = await H.baustellen().catch(() => []); return (id) => { const k = dingLesen(id).schluessel, b = L(B).find((x) => txt(x.id) === k); return b ? txt(b.name) : k; }; }
async function projektAnlegen({ dinge }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); const [P, repo, ort] = await Promise.all([H.plan(), H.projekte(), baustelleVon(dinge, H)]); if (!P) return nichts(dinge, UNGELESEN); const { gehoertZuProjekt } = await import("../../../modules/projekte/logic.js"), neu = [];
  const r = await einzeln(dinge, async (id) => {
    const name = ort(id), da = L(await repo.liste()), f = ausPlan(P.weeks, (e) => klein(e.baustelle) === klein(name)); if (!f) return WEG; if (da.some((p) => gehoertZuProjekt(p, { baustelle: name, pnr: f.pnrs[0], anr: f.anrs[0] }))) return "Dafür gibt es inzwischen ein Projekt."; if (f.kunden.length > 1) return `Hier stehen mehrere Kunden im Plan: ${f.kunden.join(", ")}. Bitte im Schirm Projekte anlegen.`;
    const p = await repo.anlegen({ titel: f.baustellen[0], kunde: f.kunden[0] || "", pnr: f.pnrs.length === 1 ? f.pnrs[0] : "", anrs: f.anrs, von: f.von, bis: f.bis }, wer.name); if (p.schonVorhanden) return "Dieses Projekt ist gerade angelegt worden."; await repo.aendern(p.id, { baustellen: f.baustellen }, wer.name); neu.push({ id: p.id, titel: p.titel }); return "";
  });
  return fertig(r, `Projekt angelegt: ${neu.map((p) => p.titel).join(", ")}`, { porte: "nwProjektWeg", args: { dinge: r.getan, neu } });
}
async function projektWeg({ dinge, neu }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); const repo = await H.projekte(); let NT; try { NT = L(await repo.nachtraege()); } catch { return nichts(dinge, UNGELESEN); } let grund = ""; for (const x of L(neu)) { if (NT.some((n) => n.projektId === x.id)) { grund = "Dazu gibt es schon einen Nachtrag."; continue; } try { await repo.loeschen(x.id, wer.name, RUECK); } catch (e) { grund = wort(e); } }
  return grund ? nichts(dinge, grund) : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}
/** Ändert und merkt sich genau die Felder von vorher. */
async function patch(repo, id, neu, wer, davor) { await repo.aendern(id, (p) => { const n = neu(p); davor.push({ id, vor: Object.fromEntries(Object.keys(n).map((k) => [k, p[k] === undefined ? null : p[k]])), nach: n }); return n; }, wer.name); }
async function projektZuordnen({ dinge, projekt }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); if (!projekt) return nichts(dinge, "Bitte ein Projekt wählen."); const [P, repo, ort] = await Promise.all([H.plan(), H.projekte(), baustelleVon(dinge, H)]); if (!P) return nichts(dinge, UNGELESEN); const z = L(await repo.liste()).filter((p) => txt(p.id) === projekt || klein(p.titel) === klein(projekt)); if (z.length !== 1) return nichts(dinge, z.length ? "Mehrere Projekte heißen so." : "Dieses Projekt gibt es nicht."); const davor = [];
  const r = await einzeln(dinge, async (id) => { const f = ausPlan(P.weeks, (e) => klein(e.baustelle) === klein(ort(id))); if (!f) return WEG; await patch(repo, z[0].id, (p) => ({ baustellen: eins([...L(p.baustellen), ...f.baustellen]), anrs: eins([...L(p.anrs), ...f.anrs]) }), wer, davor); return ""; });
  return fertig(r, `Gehört jetzt zu ${txt(z[0].titel) || txt(z[0].pnr)}`, { porte: "nwProjektZurueck", args: { dinge: r.getan, davor } });
}
/** Was der Plan einem Projekt noch geben kann ; null : der Plan kennt es nicht, {} : nichts Neues. */
function projektNeu(P, p, gehoertZuProjekt, was = new Set()) {
  const titel = klein(p.titel), f = ausPlan(P.weeks, (e) => gehoertZuProjekt(p, e) || (titel && klein(e.baustelle) === titel)); if (!f) return null; const z = p.zeitraum || {}, n = {};
  if (!z.von || !z.bis) { n.zeitraum = { ...z, von: z.von || f.von, bis: z.bis || f.bis }; was.add("Zeitraum"); } if (!txt(p.kunde) && f.kunden.length === 1) { n.kunde = f.kunden[0]; was.add("Kunde"); } if (!txt(p.pnr) && f.pnrs.length === 1) { n.pnr = f.pnrs[0]; was.add("Projekt-Nr."); }
  if (f.anrs.some((a) => !L(p.anrs).some((b) => klein(b) === klein(a)))) { n.anrs = eins([...L(p.anrs), ...f.anrs]); was.add("A-Nummern"); } if (f.baustellen.some((a) => !L(p.baustellen).some((b) => klein(b) === klein(a)))) { n.baustellen = eins([...L(p.baustellen), ...f.baustellen]); was.add("Baustellen"); }
  return n;
}
async function projektErgaenzen({ dinge }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); const [P, repo] = await Promise.all([H.plan(), H.projekte()]); if (!P) return nichts(dinge, UNGELESEN); const { gehoertZuProjekt } = await import("../../../modules/projekte/logic.js"), davor = [], was = new Set();
  const r = await einzeln(dinge, async (id) => {
    const p = L(await repo.liste()).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) return "Dieses Projekt gibt es nicht mehr."; const n = projektNeu(P, p, gehoertZuProjekt, was); if (!n) return "Im Plan steht nichts zu diesem Projekt. Trag Nummer oder Zeitraum im Schirm Projekte ein.";
    if (!Object.keys(n).length) return "Der Plan weiß hier nichts Neues. Was fehlt, steht im Projekt."; await patch(repo, p.id, () => n, wer, davor); return "";
  });
  return fertig(r, `Ergänzt: ${[...was].join(", ")}`, { porte: "nwProjektZurueck", args: { dinge: r.getan, davor } });
}
async function projektZurueck({ dinge, davor }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); const repo = await H.projekte(), gleich = (a, b) => JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); let grund = "";
  for (const x of [...L(davor)].reverse()) { try { await repo.aendern(x.id, (p) => { if (Object.keys(x.nach).some((k) => !gleich(p[k], x.nach[k]))) throw new Error("Dieses Projekt wurde inzwischen geändert. Es wird nichts überschrieben."); return Object.fromEntries(Object.entries(x.vor).map(([k, v]) => [k, v == null ? (["anrs", "baustellen"].includes(k) ? [] : ["zeitraum", "budget", "sollStunden"].includes(k) ? {} : "") : v])); }, wer.name); } catch (e) { grund = wort(e); break; } }
  return grund ? nichts(dinge, grund) : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}
const NT_ARTEN = ["stunden", "funktion_fremd", "material"];
async function nachtrag({ dinge }, wer, H) {
  if (!darf(["nachtrag"], wer)) return nichts(dinge, KEIN_RECHT); const [P, repo] = await Promise.all([H.plan(), H.projekte()]); if (!P) return nichts(dinge, UNGELESEN); const [{ projektIst, nachtragKandidaten }, alle, kataloge] = await Promise.all([import("../../../modules/projekte/logic.js"), repo.nachtraege(), repo.kataloge()]), neu = [];
  const r = await einzeln(dinge, async (id) => {
    const p = L(await repo.liste()).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) return "Dieses Projekt gibt es nicht mehr."; const katalogKunde = (kataloge || {})[p.kunde] || {}, ist = projektIst({ weeks: P.weeks, projekt: p, katalogKunde, heute: berlinTag(H.jetzt()) });
    const l = nachtragKandidaten({ projekt: p, ist, katalogKunde, vorhandene: L(alle) }).filter((k) => NT_ARTEN.includes(k.typ)); if (!l.length) return "Hier liegt nichts über dem Vertrag. Es fehlt eher eine Angabe im Projekt.";
    for (const k of l) { const n = await repo.nachtragErfassen({ projektId: p.id, ref: k.ref, typ: k.typ, betreff: k.betreff, menge: k.menge, einheit: k.einheit, betrag: k.betrag, begruendung: k.detail || "" }, wer.name); if (!n.schonVorhanden) neu.push({ id: n.id, nr: n.nr }); } return "";
  });
  return fertig(r, `${viele(neu.length, "Nachtrag", "Nachträge")} erfasst${neu.length ? `: ${neu.map((n) => n.nr).filter(Boolean).join(", ")}` : ""}`, neu.length ? { porte: "nwNachtragWeg", args: { dinge: r.getan, neu } } : null);
}
/** Zurück : nur, was seither niemand weitergeführt hat. */
async function nachtragWeg({ dinge, neu }, wer, H) {
  if (!darf(["nachtrag"], wer)) return nichts(dinge, KEIN_RECHT); const repo = await H.projekte(); let alle, grund = "", weg = 0; try { alle = L(await repo.nachtraege()); } catch { return nichts(dinge, UNGELESEN); }
  for (const x of L(neu)) { const n = alle.find((y) => y && y.id === x.id); if (!n || n.status !== "erfasst") { grund = `${txt(x.nr) || "Der Nachtrag"} ist schon weitergeführt.`; continue; } try { await repo.nachtragStatus(x.id, "storniert", wer.name, RUECK); weg += 1; } catch (e) { grund = wort(e); } }
  return weg === L(neu).length ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, `${neu.length - weg} von ${neu.length} ließen sich nicht zurücknehmen. ${grund}`.trim());
}
/** Ein Wert des Vertrags, vor Ort eingegeben : Ende, Stunden oder Betrag. */
async function projektWert({ dinge, feld, wert }, wer, H) {
  if (!darf(["projekte"], wer)) return nichts(dinge, KEIN_RECHT); const zahl = Number(txt(wert).replace(",", ".")), tag = /^\d{4}-\d\d-\d\d$/u.test(txt(wert)); if (feld === "bis" ? !tag : !(txt(wert) && Number.isFinite(zahl) && zahl > 0)) return nichts(dinge, feld === "bis" ? "Bitte einen Tag wählen." : "Bitte eine Zahl über null eintragen.");
  const repo = await H.projekte(), davor = [], P = feld === "stunden" ? await H.plan() : null; if (feld === "stunden" && !P) return nichts(dinge, UNGELESEN); const { projektIst } = await import("../../../modules/projekte/logic.js"), kataloge = feld === "stunden" ? (await repo.kataloge()) || {} : {};
  const r = await einzeln(dinge, async (id) => {
    const p = L(await repo.liste()).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) return "Dieses Projekt gibt es nicht mehr."; const z = p.zeitraum || {};
    if (feld === "bis") { if (z.von && txt(wert) < txt(z.von)) return `Das Projekt beginnt erst am ${anzeigeTag(z.von)}.`; await patch(repo, p.id, (x) => ({ zeitraum: { ...(x.zeitraum || {}), bis: txt(wert) } }), wer, davor); return ""; }
    if (feld === "budget") { await patch(repo, p.id, (x) => ({ budget: { ...(x.budget || {}), gesamt: zahl } }), wer, davor); return ""; }
    const codes = Object.keys(projektIst({ weeks: P.weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute: berlinTag(H.jetzt()) }).stunden || {}); if (codes.length !== 1) return codes.length ? `Hier arbeiten mehrere Funktionen: ${codes.join(", ")}. Trag die Stunden je Funktion im Projekt ein.` : "Im Plan steht noch keine Funktion zu diesem Projekt. Trag die Stunden im Projekt ein.";
    await patch(repo, p.id, (x) => ({ sollStunden: { ...(x.sollStunden || {}), [codes[0]]: zahl } }), wer, davor); return "";
  });
  return fertig(r, feld === "bis" ? `Läuft jetzt bis ${anzeigeTag(txt(wert))}` : feld === "budget" ? "Vertragswert eingetragen" : "Vertragsstunden eingetragen", { porte: "nwProjektZurueck", args: { dinge: r.getan, davor } });
}

/** Liest nur, bevor gedrückt wird : welcher Knopf hier sicher nein sagt, und wie viele Nachträge es werden (u-nachweise.js#nachweisWissenSetzen). */
async function wissen({ ursache, dinge }, wer, H) {
  const l = L(dinge).map((d) => (typeof d === "object" ? txt(d.id) : txt(d))), je = {};
  if (ursache === "bericht") {
    if (!(await H.darfStand(wer.drole))) return { gelesen: 0 }; const repo = await H.tagesbericht(), ich = await H.konto(), heute = berlinTag(H.jetzt()), s = await repo.standLesen({ von: berlinTagPlus(heute, -30), bis: heute }); if (!s || s.fehler) return { gelesen: 0 }; const { standListe } = await import("../../../modules/tagesbericht/erinnerung.js"), { verzug } = standListe(s);
    for (const id of l) { const t = dingLesen(id); if (!t || t.art !== "tagesbericht") continue; const z = verzug.find((x) => x.profil_id === t.schluessel); je[id] = { zu: !z || z.heute_erinnert || (ich && z.profil_id === ich.id) ? ["bericht-erinnern"] : [] }; }
  } else {
    const meine = l.filter((id) => (dingLesen(id) || {}).art === "projekt"); if (!meine.length) return { gelesen: 0 }; const [P, repo] = await Promise.all([H.plan(), H.projekte()]); if (!P) return { gelesen: 0 }; const [{ projektIst, nachtragKandidaten, gehoertZuProjekt }, alle, kataloge, da] = await Promise.all([import("../../../modules/projekte/logic.js"), repo.nachtraege(), repo.kataloge(), repo.liste()]);
    for (const id of meine) { const p = L(da).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) continue; const neu = projektNeu(P, p, gehoertZuProjekt), katalogKunde = (kataloge || {})[p.kunde] || {}, ist = projektIst({ weeks: P.weeks, projekt: p, katalogKunde, heute: berlinTag(H.jetzt()) }), n = nachtragKandidaten({ projekt: p, ist, katalogKunde, vorhandene: L(alle) }).filter((k) => NT_ARTEN.includes(k.typ)).length;
      je[id] = { zu: [...(neu && Object.keys(neu).length ? [] : ["projekt-ergaenzen"]), ...(n ? [] : ["projekt-nachtrag"])], n: { "projekt-nachtrag": n } }; }
  }
  nachweisWissenSetzen(je); return { gelesen: Object.keys(je).length };
}

const N = NACHWEIS_TUER, alle = { [N.LN]: lnErinnern, nwLnErinnernZurueck: lnErinnernZurueck, [N.WISSEN]: wissen, [N.LN_PLAN]: lnVorbereiten, [N.LN_JA]: lnAnnehmen, nwLnAnnehmenZurueck: lnAnnehmenZurueck, nwLnVorbereitenZurueck: lnVorbereitenZurueck, [N.BERICHT]: berichtErinnern, [N.DURCH]: durchgefuehrt, [N.NICHT]: nichtStattgefunden, nwDurchZurueck: durchZurueck, [N.PROJEKT_NEU]: projektAnlegen, nwProjektWeg: projektWeg, [N.PROJEKT_ZU]: projektZuordnen, [N.PROJEKT_PLAN]: projektErgaenzen, nwProjektZurueck: projektZurueck, [N.NACHTRAG]: nachtrag, nwNachtragWeg: nachtragWeg, [N.WERT]: projektWert, nwProjektWahl: async (_, wer, H) => ({ wahl: (await projektWahl(H)).map((p) => [p.id, p.name]) }) };
/** Die Türen, je Name eine ; `H` nur für die Bänke. */
export const nachweisTueren = (H = NACHWEIS_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, (args, wer) => f(args || {}, wer || {}, H)]));
export const TUEREN = nachweisTueren();
/** Die Projekte zur Wahl, wie im Schirm Projekte : [{ id, name }]. */
export const projektWahl = async (H = NACHWEIS_HAUS) => L(await (await H.projekte()).liste()).filter((p) => !p.archiviert && !p.geloescht).map((p) => ({ id: txt(p.id), name: [txt(p.titel) || txt(p.pnr), txt(p.kunde)].filter(Boolean).join(", ") })).sort((a, b) => a.name.localeCompare(b.name, "de"));
