// ============================================================
//  DER ZWILLING LÖST · NACHWEISE UND PROJEKTE, DIE TÜREN (S2, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : LN-Anforderung, LNW-Vorbereitung, Tagesbericht-Erinnerung, Durchführung, Projekte, Koordination.
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch, und sagt für jedes, was nicht ging. Rechte : dieselben wie auf dem Schirm.
//  tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, zurueck: { porte, args } | null } ; wer = { drole, name, schreibRechte }
// ============================================================
import { darfSchreiben } from "../../roles.js"; import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek, isoDay, dayDate } from "../../dates.js"; import { weekEinsaetze } from "../../woche.js";
import { LN_GRUND, NACHWEIS_TUER, dingLesen, nachweisWissenSetzen } from "./u-nachweise.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler";
const viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`, uhr = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }), nichts = (dinge, grund) => ({ getan: [], nicht: L(dinge).map((id) => [id, grund]), text: grund, zurueck: null });
const darf = (bereiche, wer) => bereiche.some((b) => { try { return darfSchreiben(b, wer && wer.drole, (wer && wer.schreibRechte) || undefined); } catch { return false; } });
const KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", RUECK = "Im Zwilling zurückgenommen", WEG = "Das steht nicht mehr im Plan.";
/** `gut` : je Ding, was gelang ; jedes Ding einzeln, ein Fehler hält die anderen nicht auf. */
async function einzeln(dinge, tun) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }
const fertig = (r, text, zurueck = null) => ({ ...r, text: r.getan.length ? `${text}, ${uhr()}` : (r.nicht[0] || [])[1] || "Es wurde nichts geändert.", zurueck: r.getan.length ? zurueck : null });

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const NACHWEIS_HAUS = Object.freeze({
  jetzt: () => new Date(),
  async plan() { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), { sGet } = await import("../../storage.js"), [w, sd] = await Promise.all([planungRepository.listWeeks().then((t) => wochenLesen(L(t), { basis: false })), sGet("app:stammdaten", null)]); return w && w.some(Boolean) && sd ? { weeks: w.filter(Boolean), sd } : null; },
  async ln() { return (await import("../../../modules/ln/repository.js")).lnRepository.list(); },
  async blatt(id) { const l = await (await import("../../dokument/ablage.js")).dokumentAblage.liste(); return L(l).find((x) => x.id === id) || null; },
  async zuordnen(id, a) { return (await import("../../dokument/ablage.js")).dokumentAblage.zuordnen(id, a); },
  async blattZurueck() { return (await import("../../dokument/rueckweg1224.js")).dokumentRueckweg; },
  async anfragen() { return (await import("../../../modules/ln/anfrageRepository.js")).lnAnfrageRepository; },
  async lnVorbereiten() { const [{ LN_GESTEN, lnTueren }, { PROJEKT_LESEN }] = await Promise.all([import("../../../modules/assistent/voll1224/projektLn.js"), import("../../../modules/assistent/voll1224/projekt.js")]); return { lesen: LN_GESTEN[0].lesen, tueren: lnTueren(), quellen: PROJEKT_LESEN }; },
  async lnPruefen() { return (await import("../../../modules/assistent/voll1224/lnPruefen.js")).lnpTueren(); },
  async zeigen(blaetter) { return (await import("../../../modules/ln/components/LnBlattZeigen.jsx")).lnBlattZeigen(blaetter); },
  async tagesbericht() { return (await import("../../../modules/tagesbericht/repository.js")).tagesberichtRepository; },
  async darfStand(drole) { return (await import("../../../modules/tagesbericht/schalter.js")).darfTagesberichtStand(drole); },
  async konto() { const { supabase } = await import("../../../supabase.js"), { data } = await supabase.auth.getSession(), u = data && data.session && data.session.user; return u ? { id: u.id, email: u.email || "" } : null; },
  async durch() { return (await import("../../../modules/durchfuehrung/repository.js")).durchfuehrungRepository; },
  /** Wer abgesagt hat, wie im Schirm « Bestätigung » : Einsatz → { st }. */
  async zusagen(week) { const [{ bestaetigungRepository }, { wochenStatus }] = await Promise.all([import("../../../modules/bestaetigung/repository.js"), import("../../../modules/bestaetigung/logic.js")]), d = await bestaetigungRepository.list(week.tag); return wochenStatus(week, d.conf, d.conf2); },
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
async function lnVorbereitenZurueck({ dinge, neu }, wer, H) {
  // Wer ausfüllen darf, nimmt sein eigenes, noch unberührtes Blatt auch wieder weg : es geht in den Papierkorb, denn archivieren darf nur die Leitung (dokument/rueckweg1224.js). Ein fremdes oder schon bearbeitetes bleibt (JUMEAU-3, 25.12.)
  if (!darf(["dokument_archivieren"], wer)) { const R = await H.blattZurueck(); let weg = 0, grund = ""; for (const x of L(neu)) try { await R.unberuehrtesInDenPapierkorb({ id: x.id, am: x.am, akteur: wer.name, grund: "Im Zwilling zurückgenommen" }); weg += 1; } catch (e) { grund = wort(e); } return weg && weg === L(neu).length ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, grund || "Daran wurde inzwischen gearbeitet."); }
  const a = await (await H.lnVorbereiten()).tueren.lnVorbereitetWeg({ ergebnis: { neu }, von: wer.name }); return a.ok ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, a.refus.text); }

/** Die eingereichten Blätter hinter einem Ding : ein Tag, eine Woche einer Baustelle, oder genau ein Blatt (« ln:kl:… »). → posten, oder ein Grund */
async function eingereicht(H, stand = "eingereicht", leer = "Hier wartet kein eingereichter Leistungsnachweis mehr.") {
  const [P, st, { lnManagementListe }] = await Promise.all([H.plan(), H.ln(), import("../../../modules/ln/management.js")]); if (!P || !st) return null;
  return (id) => {
    const x = dingLesen(id), w = x && (x.art === "beleg" ? P.weeks.find((y) => y.tag === x.woche) : x.montag && wocheVon(P, x.montag)); if (!w) return WEG; const blatt = (e) => txt(e.rec.fileId) === x.rec || txt(e.gedecktVon || e.key).split("|")[2] === x.rec;
    const l = lnManagementListe(w, st, P.sd).filter((e) => e.bi === x.bi && (x.d == null || e.d === x.d) && e.rec && (Array.isArray(stand) ? stand.includes(e.lnStatus) : e.lnStatus === stand) && (x.art !== "beleg" || blatt(e))), je = [...new Map(l.map((e) => [e.gedecktVon || e.key, e])).entries()]; if (!je.length) return leer;
    return je.map(([key, e]) => ({ key, st: e.rec.st || "", ts: txt(e.rec.ts), fileId: e.rec.fileId || null, fname: txt(e.rec.fname), titel: e.title, iso: isoDay(e.dd), weekTag: w.tag, bi: e.bi, d: e.d }));
  };
}
const KEIN_ZURUECK = "Dieser Nachweis ist nicht mehr zurückgegeben.";
/** Zurückgegeben und doch gut (die Seite kam per Post, der Grund war ein Irrtum) : dieselbe Tür wie das Annehmen. Zurück heißt : er wartet wieder auf die Prüfung. */
async function lnDochAnnehmen({ dinge }, wer, H) { const r = await lnAnnehmen({ dinge, stand: "abgelehnt", leer: KEIN_ZURUECK }, wer, H); return r.zurueck ? { ...r, zurueck: { ...r.zurueck, args: { ...r.zurueck.args, doch: true } } } : r; }
/** Genau dieses Blatt auf dem Schirm, über der Stadt ; nichts wird geschrieben, die Knöpfe bleiben stehen. Mehrere Blätter einer Woche : eins nach dem anderen. */
async function lnAnsehen({ dinge }, wer, H) {
  const S = dingLesen(L(dinge)[0]), scan = !!S && S.art === "scan"; if (!darf(["ln", "ln_anforderung", ...(scan ? ["dateien"] : [])], wer)) return nichts(dinge, KEIN_RECHT);
  if (scan) { const b = await H.blatt(S.schluessel), f = b && b.rueckgabe && txt(b.rueckgabe.dateiId), n = b ? "Zu diesem Blatt liegt keine Datei." : "Dieses Blatt gibt es nicht mehr.", fehlt = f ? await H.zeigen([{ id: f, name: txt(b.rueckgabe.name) || "Leistungsnachweis" }]) : n; return fehlt ? { getan: [], nicht: [[L(dinge)[0], fehlt]], text: fehlt, zurueck: null, oeffnen: { text: "Im LN-Management öffnen", view: "ln" } } : { getan: [], nicht: [], angesehen: true, text: "", zurueck: null }; }
  const E = await eingereicht(H, ["eingereicht", "abgelehnt"], "Hier liegt kein Nachweis."); if (!E) return nichts(dinge, "Gerade nicht gelesen."); const id = L(dinge)[0], l = E(id); if (typeof l === "string") return nichts([id], l);
  const mit = [...new Map(l.filter((p) => p.fileId).map((p) => [p.fileId, p])).values()], hin = { oeffnen: { text: "Im LN-Management öffnen", view: "ln" } }; if (!mit.length) return { getan: [], nicht: [[id, "In der App geschrieben, ohne Datei."]], text: "In der App geschrieben, ohne Datei.", zurueck: null, ...hin };
  const fehlt = await H.zeigen(mit.map((p, i) => ({ id: p.fileId, name: `${p.titel}, ${anzeigeTag(p.iso)}${mit.length > 1 ? ` (${i + 1} von ${mit.length})` : ""}` }))); return fehlt ? { getan: [], nicht: [[id, fehlt]], text: fehlt, zurueck: null, ...hin } : { getan: [], nicht: [], angesehen: true, text: "", zurueck: null };
}
/** Der eingereichte Nachweis dieses Tages gilt ; die Tür ist die von Wily (Haken im Plan, genau zurücknehmbar). */
async function lnAnnehmen({ dinge, stand, leer }, wer, H) {
  if (!darf(["ln"], wer)) return nichts(dinge, KEIN_RECHT); const E = await eingereicht(H, stand, leer); if (!E) return nichts(dinge, UNGELESEN); const t = await H.lnPruefen(), neu = [], schon = new Set();
  const r = await einzeln(dinge, async (id) => {
    const alle = E(id); if (typeof alle === "string") return alle; const l = alle.filter((p) => !schon.has(p.key)); if (!l.length) return "";   // zwei Tage auf einem Blatt : einmal angenommen gilt für beide
    const a = await t.lnAnnehmen({ posten: l, von: wer.name }); if (!a.ok) return a.refus.text; neu.push(...a.neu); a.neu.forEach((p) => schon.add(p.key)); return "";
  });
  return fertig(r, neu.length === 1 ? "Leistungsnachweis angenommen" : r.getan.length > 1 && neu.length > r.getan.length ? `${r.getan.length} Rückläufe angenommen, zusammen ${neu.length} Leistungsnachweise` : `${neu.length} Leistungsnachweise angenommen`, { porte: "nwLnAnnehmenZurueck", args: { dinge: r.getan, neu } });
}
/** Zurück an den, der ihn geschickt hat : die Tür des LN-Managements, mit Grund. Zurück heißt : er wartet wieder auf die Prüfung, und wer die Nachricht bekam, erfährt es. */
async function lnZurueckgeben({ dinge, grund, notiz = "" }, wer, H) {
  if (!darf(["ln"], wer)) return nichts(dinge, KEIN_RECHT); if (!LN_GRUND.some(([k]) => k === grund)) return nichts(dinge, "Bitte wählen, was nicht stimmt."); if (grund === "sonstiges" && !txt(notiz)) return nichts(dinge, "Bitte in die Notiz schreiben, was nicht stimmt.");
  const E = await eingereicht(H); if (!E) return nichts(dinge, UNGELESEN); const t = await H.lnPruefen(), neu = []; let hinweis = "";
  const r = await einzeln(L(dinge).slice(0, 1), async (id) => { const l = E(id); if (typeof l === "string") return l; if (l.length > 1) return "Hier warten mehrere Leistungsnachweise. Bitte den einzelnen Tag wählen."; const a = await t.lnZurueckgeben({ posten: l, grundId: grund, note: txt(notiz), von: wer.name }); if (!a.ok) return a.refus.text; neu.push(...L(a.neu)); hinweis = txt(a.hinweis); return ""; });
  return { ...fertig(r, "Leistungsnachweis zurückgegeben", neu.length ? { porte: "nwLnRueckgabeZurueck", args: { dinge: r.getan, neu } } : null), ...(hinweis ? { hinweis } : {}) };
}
async function lnRueckgabeZurueck({ dinge, neu }, wer, H) { const a = await (await H.lnPruefen()).lnRueckgabeZurueck({ ergebnis: { neu }, von: wer.name }); return a.ok ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}. Er wartet wieder auf die Prüfung`, ...(a.hinweis ? { hinweis: a.hinweis } : {}), zurueck: null } : nichts(dinge, a.refus.text); }

/** Wohin ein Blatt ohne Baustelle gehören kann : die Kästen des Plans, mit den Tagen, an denen dort Leute stehen. Zuerst, was seine Schicht, seine Nummer oder sein Zeitraum schon nennt ; dann die jüngste Woche. */
async function scanZiele(id, H) {
  const [P, d] = await Promise.all([H.plan(), H.blatt((dingLesen(id) || {}).schluessel)]); if (!P) return null; if (!d) return { d: null, l: [] };
  const z = d.zeitraum && d.zeitraum.von ? d.zeitraum : null, sids = new Set(L(d.sids).map(klein)), anr = klein(d.anr), heute = berlinTag(H.jetzt()), l = [];
  for (const w of P.weeks) L(w.blocks).forEach((b, bi) => {
    const tage = [0, 1, 2, 3, 4, 5, 6].filter((t) => { const o = txt(L(b.titles)[t] ?? ""), D = (b.days || [])[t] || {}; return (o && o !== "—") || txt(D.uhrzeit); }).map((t) => isoDay(dayDate(w.monday, t))).filter(Boolean); if (!tage.length) return;
    const trifft = !!z && tage.some((t) => t >= z.von && t <= z.bis), seins = L(b.days).some((D) => D && ((txt(D.sid) && sids.has(klein(D.sid))) || (anr && klein(D.anr) === anr))); if (z ? !trifft : tage[0] > heute) return;
    l.push({ wert: `${montagVon(w)}|${bi}`, key: `${txt(w.tag)}|${bi}`, ort: ortVon(w, bi, null), woche: kw(montagVon(w)), zeit: z || { von: tage[0], bis: tage[tage.length - 1] }, kunde: txt((L(b.days).find((D) => D && txt(D.kunde)) || {}).kunde), rang: seins ? 0 : 1, tag: tage[0] });
  });
  return { d, l: l.sort((a, b) => a.rang - b.rang || b.tag.localeCompare(a.tag) || a.ort.localeCompare(b.ort, "de")) };
}
const vonBis = (z) => (z.von === z.bis ? anzeigeTag(z.von) : `${anzeigeTag(z.von)} bis ${anzeigeTag(z.bis)}`);
async function scanWahl({ dinge }, wer, H) { const x = await scanZiele(L(dinge)[0], H); return { wahl: L(x && x.l).map((k) => [k.wert, `${k.ort}, KW ${k.woche}`, `${vonBis(k.zeit)}${k.rang === 0 ? ", passt zum Blatt" : ""}`, `Zu ${k.ort} legen`]) }; }
async function scanZuordnen({ dinge, kasten }, wer, H) {
  if (!darf(["dateien"], wer)) return nichts(dinge, KEIN_RECHT); const id = L(dinge)[0], x = await scanZiele(id, H); if (!x) return nichts([id], UNGELESEN); if (!x.d) return nichts([id], "Dieses Blatt gibt es nicht mehr."); const k = x.l.find((y) => y.wert === kasten); if (!k) return nichts([id], "Bitte eine Baustelle wählen.");
  const r = await H.zuordnen(x.d.id, { baustelle: k.key, zeitraum: k.zeit, kunde: k.kunde || null, grund: "Im Zwilling zugeordnet", revision: x.d.geaendertAm || x.d.erstelltAm || null, von: wer.name, schirm: "zwilling" });
  if (!r || r.refus) return nichts([id], r && r.refus && r.refus.code === "revision_kollision" ? "Das Blatt wurde inzwischen geändert. Bitte noch einmal wählen." : txt(r && r.refus && (r.refus.text || r.refus.grund)) || "Die Zuordnung ist nicht gespeichert."); if (r.unveraendert) return nichts([id], "Das Blatt liegt schon dort.");
  return { getan: [id], nicht: [], text: `Zugeordnet: ${k.ort}, KW ${k.woche}, ${uhr()}`, zurueck: { porte: "nwLnZuordnenZurueck", args: { dinge: [id], blatt: x.d.id, am: r.dokument.geaendertAm } } };
}
async function scanZurueck({ dinge, blatt, am }, wer, H) { try { await (await H.blattZurueck()).zuordnungZuruecknehmen({ id: blatt, am, akteur: wer.name, grund: "Im Zwilling zurückgenommen" }); return { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null }; } catch (e) { return nichts(dinge, wort(e)); } }
async function lnAnnehmenZurueck({ dinge, neu, doch = false }, wer, H) { const a = await (await H.lnPruefen()).lnAnnahmeZurueck({ ergebnis: { neu }, profil: wer.drole, schreibRechte: wer.schreibRechte, von: wer.name }); return a.ok ? { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}${doch ? ". Er wartet jetzt wieder auf die Prüfung" : ""}`, zurueck: null } : nichts(dinge, a.refus.text); }

// ---------- Tagesberichte ----------
async function berichtErinnern({ dinge }, wer, H) {
  if (!(await H.darfStand(wer.drole))) return nichts(dinge, KEIN_RECHT); const repo = await H.tagesbericht(), ich = await H.konto(), heute = berlinTag(H.jetzt()), s = await repo.standLesen({ von: berlinTagPlus(heute, -30), bis: heute }); if (!s || s.fehler) return nichts(dinge, (s && s.fehler) || UNGELESEN);
  const { standListe } = await import("../../../modules/tagesbericht/erinnerung.js"), { verzug } = standListe(s), namen = [];
  const r = await einzeln(dinge, async (id) => { const t = dingLesen(id), z = verzug.find((x) => t && x.profil_id === t.schluessel); if (!z) return "Hier ist kein Tag mehr offen."; if (ich && z.profil_id === ich.id) return "Das ist dein eigener Bericht."; if (z.heute_erinnert) return "Heute schon erinnert."; const e = await repo.erinnern({ profil: z.profil_id, email: z.email, tage: z.offen, absender: { id: (ich && ich.id) || null, email: (ich && ich.email) || "", name: wer.name || "" } }); if (e && e.fehler) return e.fehler; namen.push(z.name); return ""; });
  return { ...fertig(r, `${viele(namen.length, "Person", "Personen")} erinnert`), namen };
}

// ---------- Durchführung ----------
async function schichtZeilen(dinge, H) {
  const [P, D, antraege] = await Promise.all([H.plan(), H.durch(), H.antraege()]); if (!P || !antraege) return null; const state = await D.list(), [{ arbeitsliste }, { abwesenheitsPruefer }, { planRefVon }] = await Promise.all([import("../../../modules/durchfuehrung/logic.js"), import("../../../modules/abwesenheit/deckung.js"), import("../../../modules/durchfuehrung/planTor.js")]), je = new Map(), wochen = [...new Set(L(dinge).map((id) => { const t = dingLesen(id); return t && wocheVon(P, t.montag); }).filter(Boolean))], antwort = new Map(await Promise.all(wochen.map(async (w) => [w.tag, await H.zusagen(w)])));   // JUMEAU-2 25.12. : wer abgesagt hat, war nicht einfach da
  const maId = (n) => (L(P.sd.mitarbeiter).find((m) => klein(m.name) === klein(n)) || {}).id || null;
  const liste = (w) => { if (!je.has(w.tag)) { const weg = abwesenheitsPruefer({ antraege, monday: w.monday }); je.set(w.tag, arbeitsliste(w, state || {}, H.jetzt(), weekEinsaetze(w)).map((z) => ({ ...z, weg: !!weg(z), nein: ((antwort.get(w.tag) || new Map()).get(z.id) || {}).st === "abgelehnt", planRef: planRefVon(z), maId: maId(z.name), gesehen: z.status }))); } return je.get(w.tag); };
  return { D, von: (id) => { const t = dingLesen(id), w = t && wocheVon(P, t.montag); if (!w || !L(w.blocks)[t.bi]) return { grund: WEG }; const l = liste(w).filter((z) => z.block === t.bi && z.tag === t.d); if (!l.length) return { grund: "Diese Schicht ist noch nicht vorbei, oder es steht niemand darin." }; const offen = l.filter((z) => z.status === "offen"); return offen.length ? { w, offen } : { grund: "Hier ist schon alles eingetragen.", fertig: true }; } };
}
const nichtDa = (z) => z.weg || z.nein, NUR_WEG = "Hier sind nur Personen offen, die abwesend gemeldet sind oder abgesagt haben. Bitte einzeln eintragen.", wer2 = (l) => [...new Set(l.map((z) => z.name))].join(", ");
/** `doch` : die Person war trotz Absage oder Abwesenheit da ; nur sie, nur auf ihren eigenen Knopf. */
async function durchgefuehrt({ dinge, doch = false }, wer, H) {
  if (!darf(["durchfuehrung"], wer)) return nichts(dinge, KEIN_RECHT); const S = await schichtZeilen(dinge, H); if (!S) return nichts(dinge, UNGELESEN); const posten = [], ohne = [], abgesagt = []; let weg = 0;
  const r = await einzeln(dinge, async (id) => {
    const x = S.von(id); if (x.grund) return x.grund; const da = x.offen.filter((z) => nichtDa(z) === doch); if (!da.length) return doch ? "Hier ist niemand mehr offen, der abwesend gemeldet ist oder abgesagt hat." : NUR_WEG;
    const e = await S.D.alleDurchgefuehrt({ tag: x.w.tag, eintraege: da, akteur: wer.name, ...(doch ? { trotzAbsage: true } : {}) }), zu = new Set([...L(e.uebersprungen), ...L(e.abgesagt)].map((z) => `${z.name}|${z.schichtKey}`)), gut = da.filter((z) => !zu.has(`${z.name}|${z.schichtKey}`)); if (!gut.length) return L(e.abgesagt).length ? NUR_WEG : "Dieser Monat ist abgeschlossen. Bitte einzeln mit Grund eintragen."; if (!doch) { weg += x.offen.filter((z) => z.weg).length; abgesagt.push(...x.offen.filter((z) => z.nein && !z.weg)); } ohne.push(...gut.filter((z) => z.unbestaetigt)); posten.push(...gut.map((z) => ({ tag: x.w.tag, name: z.name, maId: z.maId, schichtKey: z.schichtKey, schichtDatum: isoDay(z.datum), baustelle: z.baustelle, planRef: z.planRef }))); return "";
  });
  return fertig(r, `${viele(posten.length, "Arbeitstag", "Arbeitstage")} eingetragen${weg ? `, ${viele(weg, "abwesende Person bleibt", "abwesende Personen bleiben")} offen` : ""}${abgesagt.length ? `, abgesagt und noch offen: ${wer2(abgesagt)}` : ""}${ohne.length ? `. Lohn erst nach Bestätigung: ${wer2(ohne)}` : ""}`, { porte: "nwDurchZurueck", args: { dinge: r.getan, posten } });
}
/** `nurWeg` : die Schicht fand statt, nur wer abwesend gemeldet ist oder abgesagt hat, war nicht da. */
async function nichtStattgefunden({ dinge, grund, nurWeg = false }, wer, H) {
  if (!darf(["durchfuehrung"], wer)) return nichts(dinge, KEIN_RECHT); if (!grund) return nichts(dinge, "Bitte einen Grund wählen."); const S = await schichtZeilen(dinge, H); if (!S) return nichts(dinge, UNGELESEN); const posten = [];
  const r = await einzeln(dinge, async (id) => { const x = S.von(id); if (x.grund) return x.grund; const l = nurWeg ? x.offen.filter(nichtDa) : x.offen; if (!l.length) return "Hier ist niemand mehr offen, der abwesend gemeldet ist oder abgesagt hat."; for (const z of l) { const p = { tag: x.w.tag, name: z.name, maId: z.maId, schichtKey: z.schichtKey, schichtDatum: isoDay(z.datum), baustelle: z.baustelle, planRef: z.planRef }; const a = await H.durchBefehl({ ...p, status: "nicht_durchgefuehrt", grundId: grund, akteur: wer.name, drole: wer.drole, overrides: wer.schreibRechte || null, datumLabel: anzeigeTag(p.schichtDatum) }); if (a && a.ok === false) return txt(a.fehler) || "Nicht eingetragen."; posten.push(p); } return ""; });
  const aus = fertig(r, nurWeg ? `Nicht da: ${wer2(posten)}. ${posten.length === 1 ? "Die Person bekommt" : "Die Personen bekommen"} Bescheid` : `Hat nicht stattgefunden, ${viele(posten.length, "Person bekommt", "Personen bekommen")} Bescheid`); return { ...aus, zurueck: posten.length ? { porte: "nwDurchZurueck", args: { dinge: L(dinge), posten } } : null };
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
  if (!darf(["nachtrag"], wer)) return nichts(dinge, KEIN_RECHT); const [P, repo] = await Promise.all([H.plan(), H.projekte()]); if (!P) return nichts(dinge, UNGELESEN); const [{ projektIst, nachtragKandidaten }, alle, kataloge] = await Promise.all([import("../../../modules/projekte/logic.js"), repo.nachtraege(), repo.kataloge()]), neu = [], orte = new Set();   // die Nummern zählen je Projekt
 
  const r = await einzeln(dinge, async (id) => {
    const p = L(await repo.liste()).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) return "Dieses Projekt gibt es nicht mehr."; const katalogKunde = (kataloge || {})[p.kunde] || {}, ist = projektIst({ weeks: P.weeks, projekt: p, katalogKunde, heute: berlinTag(H.jetzt()) });
    const l = nachtragKandidaten({ projekt: p, ist, katalogKunde, vorhandene: L(alle) }).filter((k) => NT_ARTEN.includes(k.typ)); if (!l.length) return "Hier liegt nichts über dem Vertrag. Es fehlt eher eine Angabe im Projekt.";
    for (const k of l) { const n = await repo.nachtragErfassen({ projektId: p.id, ref: k.ref, typ: k.typ, betreff: k.betreff, menge: k.menge, einheit: k.einheit, betrag: k.betrag, begruendung: k.detail || "" }, wer.name); if (!n.schonVorhanden) { neu.push({ id: n.id, nr: n.nr }); orte.add(p.id); } } return "";
  });
  return fertig(r, `${viele(neu.length, "Nachtrag", "Nachträge")} erfasst${!neu.length ? "" : orte.size > 1 ? ` bei ${orte.size} Projekten` : `: ${neu.map((n) => n.nr).filter(Boolean).join(", ")}`}`, neu.length ? { porte: "nwNachtragWeg", args: { dinge: r.getan, neu } } : null);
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
  } else if (ursache === "durch") {
    const S = await schichtZeilen(l, H); if (!S) return { gelesen: 0 };
    for (const id of l) { const o = L(S.von(id).offen), nur = o.length > 0 && o.every(nichtDa); je[id] = { zu: nur ? ["durch-ja", "durch-nein"] : ["durch-nicht-da", "durch-doch-da"], leute: nur ? [...new Set(o.map((z) => z.name))] : [] }; }
  } else {
    const meine = l.filter((id) => (dingLesen(id) || {}).art === "projekt"); if (!meine.length) return { gelesen: 0 }; const [P, repo] = await Promise.all([H.plan(), H.projekte()]); if (!P) return { gelesen: 0 }; const [{ projektIst, nachtragKandidaten, gehoertZuProjekt }, alle, kataloge, da] = await Promise.all([import("../../../modules/projekte/logic.js"), repo.nachtraege(), repo.kataloge(), repo.liste()]);
    for (const id of meine) { const p = L(da).find((x) => txt(x.id) === dingLesen(id).schluessel); if (!p) continue; const neu = projektNeu(P, p, gehoertZuProjekt), katalogKunde = (kataloge || {})[p.kunde] || {}, ist = projektIst({ weeks: P.weeks, projekt: p, katalogKunde, heute: berlinTag(H.jetzt()) }), n = nachtragKandidaten({ projekt: p, ist, katalogKunde, vorhandene: L(alle) }).filter((k) => NT_ARTEN.includes(k.typ)).length;
      je[id] = { zu: [...(neu && Object.keys(neu).length ? [] : ["projekt-ergaenzen"]), ...(n ? [] : ["projekt-nachtrag"])], n: { "projekt-nachtrag": n } }; }
  }
  nachweisWissenSetzen(je); return { gelesen: Object.keys(je).length };
}

const N = NACHWEIS_TUER, alle = { [N.WISSEN]: wissen, [N.LN_PLAN]: lnVorbereiten, [N.LN_JA]: lnAnnehmen, [N.LN_NEIN]: lnZurueckgeben, [N.LN_DOCH]: lnDochAnnehmen, [N.LN_SEHEN]: lnAnsehen, nwLnAnnehmenZurueck: lnAnnehmenZurueck, nwLnRueckgabeZurueck: lnRueckgabeZurueck, [N.LN_SCAN]: scanZuordnen, nwLnZuordnenWahl: scanWahl, nwLnZuordnenZurueck: scanZurueck, nwLnVorbereitenZurueck: lnVorbereitenZurueck, [N.BERICHT]: berichtErinnern, [N.DURCH]: durchgefuehrt, [N.NICHT]: nichtStattgefunden, nwDurchZurueck: durchZurueck, [N.PROJEKT_NEU]: projektAnlegen, nwProjektWeg: projektWeg, [N.PROJEKT_ZU]: projektZuordnen, [N.PROJEKT_PLAN]: projektErgaenzen, nwProjektZurueck: projektZurueck, [N.NACHTRAG]: nachtrag, nwNachtragWeg: nachtragWeg, [N.WERT]: projektWert, nwProjektWahl: async (_, wer, H) => ({ wahl: (await projektWahl(H)).map((p) => [p.id, p.name]) }) };
/** Die Türen, je Name eine ; `H` nur für die Bänke. */
export const nachweisTueren = (H = NACHWEIS_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, (args, wer) => f(args || {}, wer || {}, H)]));
export const TUEREN = nachweisTueren();
/** Die Projekte zur Wahl, wie im Schirm Projekte : [{ id, name }]. */
export const projektWahl = async (H = NACHWEIS_HAUS) => L(await (await H.projekte()).liste()).filter((p) => !p.archiviert && !p.geloescht).map((p) => ({ id: txt(p.id), name: [txt(p.titel) || txt(p.pnr), txt(p.kunde)].filter(Boolean).join(", ") })).sort((a, b) => a.name.localeCompare(b.name, "de"));

/** Der Beweis (beweis-geld.js) : ist eingetragen, was in diesen Schichten geschah ? Liest nur. null : nicht gelesen. */
export async function durchLage(dinge, H = NACHWEIS_HAUS) {
  const S = await schichtZeilen(dinge, H); if (!S) return null;
  return new Map(L(dinge).map((id) => { const x = S.von(id), n = L(x.offen).length; return [id, n ? { offen: true, grund: n === 1 ? `Bei ${x.offen[0].name} ist noch offen, ob gearbeitet wurde.` : `Bei ${n} Personen ist noch offen, ob gearbeitet wurde.` } : x.fertig ? { offen: false, eingetragen: true } : null]; }));
}
