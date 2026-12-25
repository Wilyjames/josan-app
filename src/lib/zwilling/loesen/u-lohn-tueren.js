// ============================================================
//  DER ZWILLING LÖST · LOHN, DIE TÜREN (Z4, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : Anforderungen, Lohn-Klärung, Sammelfreigabe, Zeitbefund (Abrechnung), Koordination.
//  tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, zurueck: { porte, args } | null, oeffnen? } ; wer = { drole, name, schreibRechte }
//  `oeffnen` : { text, view, lohnSeg?, anker? } — hier entscheidet nur ein Mensch im Lohn ; die App öffnet genau diese Stelle.
//  Gelesen wird frisch, mit der Rechnung des Bildschirms Lohn-Monat (kette1223). Nichts Gelesenes ist « nichts offen » : dann wird nichts geändert.
// ============================================================
import { relaisFeld } from "./relais.js";
import { darfSchreiben } from "../../roles.js"; import { berlinTag, berlinTagPlus } from "../../dates.js"; import { darfLohnKette } from "../../lohnRecht1223.js";
import { LOHN_LOESEN_TUER as T, lohnDing, schichtDing } from "./u-lohn.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim();
const wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`, uhr = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const KEIN_RECHT = "Dein Profil darf das im Lohn nicht. Gib es als Aufgabe weiter.", UNGELESEN = "Der Lohn-Monat ist gerade nicht gelesen. Es wurde nichts geändert.", RUECK = "Im Zwilling zurückgenommen";
const nichts = (dinge, grund, mehr = {}) => ({ getan: [], nicht: L(dinge).map((id) => [id, grund]), text: grund, zurueck: null, ...mehr });
const darf = (wer, bereich = "lohn") => { try { return darfLohnKette(wer && wer.drole) && darfSchreiben(bereich, wer.drole, wer.schreibRechte || undefined); } catch { return false; } };
const kurz = (l, max = 6) => l.slice(0, max).join(", ") + (l.length > max ? ` und ${l.length - max} weitere` : "");
const monatWort = (m) => `${txt(m).slice(5, 7)}.${txt(m).slice(0, 4)}`;

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const LOHN_HAUS = Object.freeze({
  jetzt: () => Date.now(),
  async monat(drole) { const [{ lohnKetteLesen }, { lohnKette }] = await Promise.all([import("../../../modules/lohn/kette1223/lesen.js"), import("../../../modules/lohn/kette1223/kette.js")]), jetztMs = Date.now(), heute = berlinTag(new Date(jetztMs)), D = await lohnKetteLesen({ profil: drole, heute, jetztMs }); return D.darf === false ? null : { D, kette: lohnKette(D, { monat: D.monat, heute, profil: drole }) }; },
  /** Beendete Schichten ohne Ist-Zeit, wie Wily sie anfordert (planenSmart/planung/luecken.js) ; `gilt(woche, einsatz)` wählt die Schichten. null : nicht gelesen. */
  async istLuecken(gilt) {
    const [{ sGetStand }, P, { weekEinsaetze }, D, { istLuecken }, { befundKarte }, { maByName }] = await Promise.all([import("../../storage.js"), import("../../../data/repositories/planung.js"), import("../../woche.js"), import("../../dates.js"), import("../../../modules/planenSmart/planung/luecken.js"), import("../../../modules/zeitbefund/leser.js"), import("../../lohn.js")]);
    const lies = async (k, sonst) => { const r = await sGetStand(k, null); if (r.gefallen) throw new Error("Die Ist-Zeiten sind gerade nicht gelesen. Es wurde nichts geändert."); return r.wert ?? sonst; }, [ist, antraege, anwesen, durchfuehrung, sd, tags] = await Promise.all([lies("state:ist", {}), lies("state:antraege", []), lies("state:anwesen", {}), lies("state:durchfuehrung", {}), lies("app:stammdaten", { mitarbeiter: [] }), P.planungRepository.listWeeks()]);
    const weeks = await P.wochenLesen(L(tags), { basis: false }); if (!weeks || weeks.some((w) => !w)) return null;
    return istLuecken({ einsaetze: weeks.flatMap((w) => weekEinsaetze(w).map((e) => ({ ...e, date: D.dayDate(w.monday, e.tag) })).filter((e) => gilt({ tag: w.tag, montag: D.isoDay(D.dayDate(w.monday, 0)) }, e))), ist, befund: befundKarte({ ist, antraege, anwesen, durchfuehrung }), maIdVon: (n) => { const m = maByName(sd, n); return m ? m.id : null; }, jetztMs: Date.now() }).personen;
  },
  async ohneKonto(maIds) { const { supabase } = await import("../../../supabase.js"), { DEMO } = await import("../../storage.js"); if (DEMO) return null; const { data, error } = await supabase.rpc("team_anforderung_ohne_konto", { p_an: maIds.slice(0, 200).map((x) => `ma:${x}`) }); return !error && Array.isArray(data) ? data.map((x) => txt(x).replace(/^ma:/u, "")) : null; },
  async anforderungen() { return (await import("../../../modules/anforderungen/anforderungen.js")).anforderungenRepository; },
  async klaerung() { return (await import("../../../modules/lohn/klaerung.js")).lohnKlaerungRepository; },
  async freigaben() { return (await import("../../../modules/assistent/voll1224/geldLohnA5.js")).lohn5Tueren(); },
  async abrechnen(p) { return (await import("../../../modules/lohn/stunden1224/setzen.js")).gruppeAbrechnen(p); },
  async zeitbefund() { return (await import("../../../modules/zeitbefund/repository.js")).zeitbefundRepository; },
  /** Die Person dieser Lohn-Zeile, wenn sie heute im Personal steht ; sonst null. */
  async person(sd, A) { const st = (await import("../../../modules/lohn/lohnGruppeMaId.js")).lohnStammZeile(sd, A); return st && st.ma && st.ma.id && !st.ausgeschieden ? st.ma : null; },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
});
export async function lohnLesen(H, wer) { let M; try { M = await H.monat(wer.drole); } catch (e) { console.warn("[loesen-lohn]", wort(e).slice(0, 160)); return null; } return M && M.D && M.D.darf !== false && M.kette ? M : null; }

// ---------- Anfragen an die Personen ----------
/** Eine Anfrage je Person, mit ihren eigenen Schichten. `schichten` : [{ maId, name, datum, baustelle }]. → { gesendet, schon, offen: [[name, grund]], ids } */
async function anfragen(H, art, schichten) {
  const { bittenBauen, bittenSenden } = await import("../../../modules/planenSmart/gemeinsam/bitte.js"), je = new Map();
  for (const s of schichten) { const k = txt(s.maId) || `?${txt(s.name)}`; if (!je.has(k)) je.set(k, { maId: txt(s.maId), name: txt(s.name), schichten: [] }); je.get(k).schichten.push({ datum: s.datum, baustelle: s.baustelle }); }
  const l = [...je.values()], ohne = await Promise.resolve().then(() => H.ohneKonto(l.map((p) => p.maId).filter(Boolean))).catch(() => null) || [];
  const b = bittenBauen({ art, personen: l.filter((p) => !ohne.includes(p.maId)), jetztMs: H.jetzt() }), repo = await H.anforderungen(), neu = [];
  const r = await bittenSenden(b.bitten, async (a) => { const x = await repo.stellen(a); if (!(x && x.neu === false)) neu.push(a.id); return x; });
  const keinKonto = [...l.filter((p) => ohne.includes(p.maId)).map((p) => p.name), ...r.ohneKonto];
  return { gesendet: r.gesendet, schon: r.schon, ids: neu, offen: [...b.ohneAkte.map((n) => [n, "keine eindeutige Person gefunden"]), ...keinKonto.map((n) => [n, "hat kein Konto in der App"]), ...r.fehler.map((f) => [f.name, f.text]), ...r.unklar.map((n) => [n, "nicht bestätigt"])] };
}
const offenText = (o) => { const je = new Map(); for (const [n, g] of o) je.set(g, [...(je.get(g) || []), n]); return [...je].map(([g, n]) => `${kurz(n)}: ${g}`).join(". "); };
/** Das Ergebnis der Anfragen : getan heißt « jede dieser Personen ist gefragt » ; `dinge` stehen für alle zusammen. */
function gefragt(dinge, r, was) {
  const da = r.gesendet.length + r.schon.length, rest = offenText(r.offen); if (!da) return nichts(dinge, rest || "Es wurde niemand gefragt.");
  return { getan: L(dinge), nicht: [], text: [r.gesendet.length ? `${viele(r.gesendet.length, "Person", "Personen")} nach ${was} gefragt, ${uhr()}: ${kurz(r.gesendet)}` : "", r.schon.length ? `Heute schon gefragt: ${kurz(r.schon)}` : "", rest ? `Nicht gefragt: ${rest}` : ""].filter(Boolean).join(". "), zurueck: r.ids.length ? { porte: "lohnAnfragenZurueck", args: { ids: r.ids, dinge: L(dinge) } } : null };
}
async function anfragenZurueck({ ids, dinge }, wer, H) {
  const repo = await H.anforderungen(); let offen = 0; for (const id of L(ids)) { try { await repo.zurueckziehen(id); } catch { offen += 1; } }
  return offen ? nichts(dinge, `${offen} von ${viele(L(ids).length, "Anfrage ließ", "Anfragen ließen")} sich nicht zurückziehen.`) : { getan: L(dinge), nicht: [], text: `Anfragen zurückgezogen, ${uhr()}`, zurueck: null };
}
/** Nur die gezeigten Personen ; ein Monat oder ein Schritt meint alle seine Personen. */
const nurDiese = (dinge, l) => { const p = L(dinge).map(lohnDing); return p.length && p.every((x) => x.art === "person") ? l.filter((s) => p.some((x) => x.schluessel === txt(s.maId))) : l; };

async function istAnfordern({ dinge }, wer, H, M0 = null) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const M = M0 || await lohnLesen(H, wer), fehlt = M && M.D.offen && M.D.offen.istFehlt; if (!Array.isArray(fehlt)) return nichts(dinge, UNGELESEN);
  const l = nurDiese(dinge, fehlt); return l.length ? gefragt(dinge, await anfragen(H, "ist", l), "der Ist-Zeit") : { getan: L(dinge), nicht: [], text: "Zu jeder beendeten Schicht ist die Ist-Zeit da.", zurueck: null };
}

/** Für genau diese Schichten : wer keine Ist-Zeit hat, wird gefragt. */
async function schichtIst({ dinge }, wer, H) {
  if (!["lohn", "plan"].some((b) => { try { return darfSchreiben(b, wer.drole, wer.schreibRechte || undefined); } catch { return false; } })) return nichts(dinge, KEIN_RECHT);
  const p = L(dinge).map((id) => [id, schichtDing(id)]), heute = berlinTag(new Date(H.jetzt())), diese = montagVon(heute), trifft = (x, w, e) => x && x.block === Number(e.block) && x.tag === Number(e.tag) && (x.montag ? [w.montag, w.tag].some((t) => txt(t).toLowerCase() === x.montag.toLowerCase()) : w.montag === diese);
  const l = await H.istLuecken((w, e) => p.some(([, x]) => trifft(x, w, e))); if (!Array.isArray(l)) return nichts(dinge, "Die Ist-Zeiten sind gerade nicht gelesen. Es wurde nichts geändert.");
  return l.length ? gefragt(dinge, await anfragen(H, "ist", l.flatMap((x) => x.schichten.map((s) => ({ maId: x.maId, name: x.name, ...s })))), "der Ist-Zeit") : { getan: L(dinge), nicht: [], text: "Hier fehlt keine Ist-Zeit einer beendeten Schicht.", zurueck: null };
}
const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

// ---------- der nächste Schritt ----------
const BEI = { abwesenheit: ["verwaltung", "die Verwaltung"], stunden: ["einsatzleiter", "die Einsatzleitung"] };
const hin = (geste, monat) => (geste ? { ...geste, monat } : null);
/** Wem in diesem Lohn-Monat der Stundensatz fehlt, die meisten Schichten zuerst ; das Ding ist das der Statistik (u-lohn-schritte.js#satzDing) : ein Knopf je Person. */
async function ohneSatz(H, D) {
  const da = [], fremd = []; for (const A of L(D.res && D.res.rows).filter((x) => +x.ohneSatz > 0).sort((a, b) => b.ohneSatz - a.ohneSatz || txt(a.name).localeCompare(txt(b.name), "de"))) { const m = await H.person(D.sd, A); if (m) da.push({ id: `lohnschritt:satz:${m.id}:${D.monat}-01`, name: txt(m.name || A.name), grund: "Stundensatz fehlt" }); else fremd.push(txt(A.name)); }
  return { da, fremd };
}
async function schritt({ dinge }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const M = await lohnLesen(H, wer); if (!M) return nichts(dinge, UNGELESEN);
  const gewaehlt = L(dinge).map(lohnDing).find((x) => x.art === "schritt"), K = M.kette, akt = K.aktuell && typeof K.aktuell === "object" ? K.aktuell.id : K.aktuell, s = L(K.schritte).find((x) => x.id === (gewaehlt ? gewaehlt.schluessel : akt)), mt = monatWort(M.D.monat);
  if (!s) return gewaehlt ? nichts(dinge, "Diesen Schritt gibt es in diesem Monat nicht.") : { getan: L(dinge), nicht: [], text: `Im Lohn-Monat ${mt} ist gerade nichts zu tun.`, zurueck: null };
  if (s.stand === "nicht_gelesen") return nichts(dinge, `${s.name}: nicht gelesen. Es wurde nichts geändert.`); if (s.stand === "fertig") return { getan: L(dinge), nicht: [], text: `${s.name}: schon fertig.`, zurueck: null };
  if (s.id === "stunden" && M.D.offen) {
    const O = M.D.offen, heute = berlinTag(new Date(H.jetzt())), best = L(O.bestaetigung).filter((x) => !x.abgelehnt && x.datum < heute);
    if (L(O.istFehlt).length) return istAnfordern({ dinge }, wer, H, M);
    if (best.length) return gefragt(dinge, await anfragen(H, "bestaetigung", best), "der Bestätigung");
  }
  const an = BEI[s.id]; if (an) return aufgabeGeben(H, wer, dinge, { an: an[0], dienst: an[1], titel: `Lohn-Monat ${mt}: ${s.id === "abwesenheit" ? "Anträge auf Urlaub, Krankheit und Abwesenheit entscheiden" : "offene Stunden und Leistungsnachweise entscheiden"}` });
  if (s.id === "pruefung") { const { da: l, fremd } = await ohneSatz(H, M.D), n = l.length + fremd.length; if (n) return { getan: [], nicht: [], text: `${viele(n, "Person hat", "Personen haben")} im Lohn-Monat ${mt} keinen Stundensatz (Stand ${uhr()}).${l.length ? " Trag ihn hier ein." : ""}${fremd.length ? ` Nicht im Personal: ${kurz(fremd, 3)}.` : ""}`, zurueck: null, weiter: { ursache: "lohn", dinge: l }, oeffnen: hin(s.geste, M.D.monat) }; }
  return { getan: [], nicht: [], text: `Als Nächstes: ${s.name}. ${L(s.grund)[0] || ""}`.trim(), zurueck: null, oeffnen: hin(s.geste, M.D.monat) };
}

/** Wo « Nächsten Schritt erledigen » nur einen Satz sagen würde : der Monat wartet auf Stundensätze (eigener Knopf « lohn-satz-monat ») oder ist fertig. null : nicht gelesen, der Knopf bleibt. */
async function schrittKann({ dinge }, wer, H) {
  if (!darf(wer)) return null; const M = await lohnLesen(H, wer); if (!M) return null; const K = M.kette, akt = K.aktuell && typeof K.aktuell === "object" ? K.aktuell.id : K.aktuell, s = L(K.schritte).find((x) => x.id === akt), da = !!s && !(s.id === "pruefung" && /Stundensatz/u.test(L(s.grund)[0] || ""));
  return L(dinge).filter((id) => lohnDing(id).art === "schritt" || da);
}

// ---------- Freigabe ----------
/** Beim Druck auf « freigeben » fragt die Stadt zuerst, ob das Netz trägt (warten1225.js) : in derselben Zeit liest der Lohn schon den Monat (nur lesen). Er gilt für diesen einen Druck, höchstens zehn Sekunden ; sonst wird neu gelesen. Auch wenn die Stadt den Knopf zeigt, wird schon einmal gelesen (COORD, 25.12.) : der erste Druck findet alles warm. */
let VORAB = null;
async function freigebenVorab(_a, wer, H) { if (!darf(wer)) return; if (VORAB && VORAB.H === H && VORAB.drole === wer.drole && Date.now() - VORAB.am < 5000) return void await VORAB.M; const v = VORAB = { H, drole: wer.drole, am: Date.now(), M: lohnLesen(H, wer) }; await v.M; }
const vorabOderJetzt = async (H, wer) => {
  const v = VORAB; VORAB = null; const M = v && v.H === H && v.drole === wer.drole && Date.now() - v.am < 10000 ? await v.M : null;
  return M && L(M.kette.schritte).some((x) => x.id === "freigabe" && x.stand !== "nicht_gelesen") ? M : lohnLesen(H, wer);
};
/** Ein Gang durch den Monat (Z4, 25.12.2026) : die Tür des Lohns liest ihre Prüfungen, während `wahl` den Monat liest und sagt, wer fertig ist. */
async function freigeben({ dinge }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); let l = [], monat = "";
  const wahl = async () => {
    const M = await vorabOderJetzt(H, wer), s = M && L(M.kette.schritte).find((x) => x.id === "freigabe"), abbruch = (text) => ({ abbruch: { eigen: nichts(dinge, text) } }); if (!s || s.stand === "nicht_gelesen") return abbruch(UNGELESEN);
    const p = L(dinge).map(lohnDing), nur = p.length && p.every((x) => x.art === "person") ? p.map((x) => x.schluessel) : null; l = L(s.bereite).filter((x) => !nur || nur.includes(txt(x.mitarbeiterId))); monat = M.D.monat;
    if (!l.length) return abbruch(s.stand === "fertig" ? "Alle Löhne sind schon freigegeben." : `Noch kein Lohn ist fertig. ${L(s.grund).slice(1)[0] || L(s.grund)[0] || ""}`.trim());
    if (l.some((x) => x.brutto == null)) return abbruch("Das kann nur, wer die Beträge je Person sieht.");
    return { D: M.D, ids: l.map((x) => x.mitarbeiterId), bruttos: Object.fromEntries(l.map((x) => [x.mitarbeiterId, x.brutto])) };
  };
  const r = await (await H.freigaben()).loehneFreigeben({ wahl, profil: wer.drole, schreibRechte: wer.schreibRechte, von: wer.name });
  if (r && r.eigen) return r.eigen; if (!r || !r.ok) return nichts(dinge, txt(r && r.refus && r.refus.text) || "Es wurde nichts freigegeben."); const neu = L(r.neu), da = neu.map(([id]) => txt((l.find((x) => x.mitarbeiterId === id) || {}).name)).filter(Boolean);
  return { getan: L(dinge), nicht: [], text: [neu.length ? `${viele(neu.length, "Lohn", "Löhne")} für ${monatWort(monat)} freigegeben, ${uhr()}` : "", txt(r.hinweis)].filter(Boolean).join(". ") || "War schon freigegeben.", namen: da, zurueck: neu.length ? { porte: "lohnFreigabenZurueck", args: { monat, neu, dinge: L(dinge) } } : null };
}
async function freigabenZurueck({ monat, neu, dinge }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const r = await (await H.freigaben()).loehneFreigebenZurueck({ monat, profil: wer.drole, schreibRechte: wer.schreibRechte, von: wer.name, ergebnis: { neu } });
  return r && r.ok ? { getan: L(dinge), nicht: [], text: `Freigabe zurückgenommen, ${uhr()}`, zurueck: null } : nichts(dinge, txt(r && r.refus && r.refus.text) || "Nicht zurückgenommen.");
}

// ---------- Klärung ----------
const FRAGE = "Bitte prüf diesen Fall und antworte hier: Ist die Schicht so gearbeitet worden?", GELD = /€|\beuro\b|\d,\d{2}\b/iu;
/** Die offenen Klärungen : die gezeigten, oder alle des Monats. */
async function faelle(dinge, wer, H) {
  const p = L(dinge).map((id) => [id, lohnDing(id)]), repo = await H.klaerung(), alle = L(await repo.liste()), { offeneFaelle } = await import("../../../modules/lohn/klaerung.js"), da = offeneFaelle(alle), { leseFehlerFuer } = await import("../../leseFehler.js"); if (leseFehlerFuer("state:lohnklaerung")) throw new Error(UNGELESEN);
  const einzel = p.filter(([, x]) => x.art === "klaerung"); if (einzel.length) return { repo, l: einzel.map(([id, x]) => [id, da.find((f) => f.id === x.schluessel) || null]) };
  const M = await lohnLesen(H, wer); if (!M) throw new Error(UNGELESEN); return { repo, ganz: true, l: da.filter((f) => f.monat === M.D.monat).map((f) => [L(dinge)[0], f]) };
}
async function klaerungFragen({ dinge, frage }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const { repo, ganz, l } = await faelle(dinge, wer, H), getan = [], nicht = [], tag = berlinTag(new Date(H.jetzt())); let n = 0, schon = 0;
  for (const [id, f] of l) {
    if (!f) { nicht.push([id, "Diese Klärung ist nicht mehr offen."]); continue; }
    if (f.status !== "Klärung erforderlich" && !txt(frage)) { schon += 1; if (!ganz) nicht.push([id, f.status === "Frage gesendet" ? "Schon gefragt, die Antwort fehlt noch." : f.status === "Antwort erhalten" ? "Die Antwort ist schon da." : "Schon geklärt."]); continue; }
    const grund = txt(f.grund), text = txt(frage) || (grund && !GELD.test(grund) ? `${grund}\n${FRAGE}` : FRAGE);
    try { await repo.fragen(f.id, text, wer.name, `zwilling:${f.id}:${tag}`); n += 1; getan.push(id); } catch (e) { nicht.push([id, wort(e)]); }
  }
  const text = n ? `Einsatzleitung zu ${viele(n, "Klärung", "Klärungen")} gefragt, ${uhr()}` : ganz && !nicht.length ? (schon ? "Zu jeder Klärung ist schon gefragt." : "Es gibt keine offene Klärung.") : (nicht[0] || [])[1];
  return { getan: n || (ganz && !nicht.length) ? [...new Set(ganz ? L(dinge) : getan)] : [], nicht, text, zurueck: null };
}
async function geklaert({ dinge, entscheidung }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); if (!txt(entscheidung)) return nichts(dinge, "Bitte schreib, wie es entschieden ist."); const { repo, l } = await faelle(L(dinge).slice(0, 1), wer, H), f = l[0] && l[0][1]; if (!f) return nichts(dinge, "Diese Klärung ist nicht mehr offen.");
  await repo.geklaert(f.id, txt(entscheidung), wer.name); await repo.freigeben(f.id, wer.name);
  return { getan: L(dinge), nicht: [], text: `Geklärt und für den Lohn freigegeben, ${uhr()}`, zurueck: { porte: "lohnGeklaertZurueck", args: { id: f.id, dinge: L(dinge) } } };
}
async function geklaertZurueck({ id, dinge }, wer, H) { if (!darf(wer)) return nichts(dinge, KEIN_RECHT); await (await H.klaerung()).freigabeZuruecknehmen(id, RUECK, wer.name, wer.drole, wer.schreibRechte || null); return { getan: L(dinge), nicht: [], text: `Die Klärung ist wieder offen, ${uhr()}`, zurueck: null }; }

// ---------- Aufgabe ----------
/** Eine Aufgabe außerhalb des Lohns nennt den Monat, nie eine Person und nie einen Betrag. */
async function aufgabeGeben(H, wer, dinge, { an, dienst, titel }) {
  const t = await (await H.koordination()).todoSpeichern({ titel, besitzerRolle: an, deadline: berlinTagPlus(berlinTag(new Date(H.jetzt())), 1), prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: wer.drole, gesetztVon: wer.drole, ...relaisFeld(wer), clientRequestId: `zwilling-lohn:${an}:${berlinTag(new Date(H.jetzt()))}:${titel}`.slice(0, 180) });
  return { getan: L(dinge), nicht: [], text: `Aufgabe an ${dienst}, ${uhr()}`, zurueck: t && t.id ? { porte: "lohnAufgabeZurueck", args: { id: t.id, dinge: L(dinge) } } : null };
}
async function aufgabeZurueck({ id, dinge }, wer, H) {
  const repo = await H.koordination(), s = await repo.uebersicht({ drole: wer.drole }), t = s.leseFehler ? null : L(s.todos).find((x) => x.id === id); if (s.leseFehler) return nichts(dinge, "Die Aufgaben sind nicht gelesen. Es wurde nichts geändert."); if (!t) return nichts(dinge, "Diese Aufgabe gibt es nicht mehr."); if (!["offen", "zugewiesen"].includes(t.status)) return nichts(dinge, "Diese Aufgabe wird schon bearbeitet.");
  await repo.todoLoeschen(id, RUECK, { rolle: wer.drole, eigene: true }); return { getan: L(dinge), nicht: [], text: `Aufgabe zurückgenommen, ${uhr()}`, zurueck: null };
}

// ---------- andere Stunden als geplant ----------
/** Zu jedem gezeigten Ding seine Schichten, wie die Datei « Stunden anders als geplant » sie kennt. « …:alle » : alle, die sie zeigt. */
async function stundenVon(dinge, wer, H) {
  const M = await lohnLesen(H, wer), l = M && typeof M.D.stunden === "function" ? await M.D.stunden() : null; if (!Array.isArray(l)) throw new Error(UNGELESEN);
  const { entscheidungId, objektSchluessel } = await import("../../entscheidungen.js"), fall = (f) => entscheidungId("lohn_ist_abweichung", objektSchluessel({ id: `ist_abweichung_${f.id}`, sid: f.sid || "", baustelle: f.baustelle, tag: f.tag })).toLowerCase().replace(/^lohn_ist_abweichung:/u, "");   // derselbe Schlüssel wie in der Schlange : eine Schicht, auch mit zwei Personen, ist ein Fall
  const aus = new Map(); for (const id of L(dinge)) { const k = lohnDing(id).schluessel.toLowerCase(), m = /^monat:(.+)$/u.exec(k); for (const f of (lohnDing(id).art === "monat" || ["alle", "gesamt"].includes(k)) ? l : l.filter((x) => (m ? x.monat === m[1] : fall(x) === k))) if (!aus.has(f.id)) aus.set(f.id, [id, f]); }
  const da = new Set([...aus.values()].map(([id]) => id)); return { l: [...aus.values()], weg: L(dinge).filter((id) => !da.has(id)).map((id) => [id, "Diese Abweichung ist schon entschieden."]) };
}
const TEXT = { ist: "Gemeldete Ist-Zeit übernommen (im Zwilling entschieden)", plan: "Geplante Stunden übernommen (im Zwilling entschieden)" };
async function stundenEntscheiden({ dinge, wahl, grund = "" }, wer, H) {
  if (!darf(wer) || !darf(wer, "zeitbefund")) return nichts(dinge, KEIN_RECHT); const { l, weg } = await stundenVon(dinge, wer, H), nicht = [...weg], gut = [], plan = wahl === "plan";
  for (const [id, f] of l) {
    if (f.zu === null) nicht.push([id, "Ob der Monat abgeschlossen ist, ist nicht gelesen."]); else if (f.zu) nicht.push([id, "Der Monat ist abgeschlossen. Das geht nur als Nachtrag der Geschäftsführung."]);
    else if (plan) { const m = f.vorschlag == null ? null : f.vorschlag - f.diff; if (m > 0) gut.push([id, { ...f, minuten: m }]); else nicht.push([id, "Die geplanten Stunden sind nicht gelesen."]); }
    else if (f.einzeln && !(f.minuten > 0 && (l.length === 1 || txt(grund)))) nicht.push([id, f.einzeln]); else gut.push([id, f]);   // genau eine gezeigte Schicht : das ist die Einzelentscheidung ; unter 8 Stunden verlangt die Tür selbst den Grund
  }
  if (!gut.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || "Hier ist nichts mehr zu entscheiden.", zurueck: null };
  const posten = [], r = await H.abrechnen({ faelle: gut.map(([, f]) => f), kategorie: plan ? "sonstiges" : "schicht_vor_ort_geaendert", text: TEXT[plan ? "plan" : "ist"], mindestGrund: txt(grund), geschrieben: (f, e) => { if (e && e.id) posten.push([f.id, e.id]); } }); if (r.fehler) return nichts(dinge, r.fehler);
  const von = new Map(gut.map(([id, f]) => [f.id, id])); for (const x of r.nicht) nicht.push([von.get(x.id), x.text]);
  const offen = new Set(nicht.map(([id]) => id)), n = r.fertig.length;   // eine Zeile, die für viele steht, ist erst getan, wenn alle ihre Schichten entschieden sind
  return { getan: [...new Set(r.fertig.map((x) => von.get(x)))].filter((id) => !offen.has(id)), nicht, text: n ? `Bei ${viele(n, "Schicht", "Schichten")} die ${plan ? "geplanten " : "Ist-"}Stunden übernommen, ${uhr()}${nicht.length ? `. ${viele(nicht.length, "Schicht bleibt", "Schichten bleiben")} offen: ${kurz([...new Set(nicht.map(([, g]) => g))], 2)}` : ""}` : (nicht[0] || [])[1] || "Nichts übernommen.", zurueck: posten.length ? { porte: "lohnStundenZurueck", args: { posten, dinge: L(dinge) } } : null };
}
async function stundenZurueck({ posten, dinge }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const repo = await H.zeitbefund(), offen = [];
  for (const [id, abrechnungId] of L(posten)) { try { await repo.abrechnungZuruecknehmen({ id, abrechnungId, akteur: wer.name, rolle: wer.drole, grund: RUECK }); } catch (e) { offen.push(wort(e)); } }
  return offen.length ? nichts(dinge, `${offen.length} von ${L(posten).length} ließen sich nicht zurücknehmen: ${kurz([...new Set(offen)], 2)}`) : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}
async function stundenNachfragen({ dinge }, wer, H) {
  if (!darf(wer)) return nichts(dinge, KEIN_RECHT); const { l, weg } = await stundenVon(dinge, wer, H); if (!l.length) return { getan: [], nicht: weg, text: (weg[0] || [])[1] || "Hier ist nichts mehr zu entscheiden.", zurueck: null };
  const r = gefragt([...new Set(l.map(([id]) => id))], await anfragen(H, "abweichung", l.map(([, f]) => ({ maId: f.person.maId, name: f.person.name, datum: f.tag, baustelle: f.baustelle }))), "ihren Zeiten"); return { ...r, nicht: [...r.nicht, ...weg] };
}
/** Wo eine Anfrage ankommen kann : mindestens eine der Personen hat ein Konto. null : nicht gelesen, der Knopf bleibt. */
async function nachfragenKann({ dinge }, wer, H) {
  const { l } = await stundenVon(dinge, wer, H), personen = [...new Set(l.map(([, f]) => txt(f.person.maId)).filter(Boolean))], ohne = personen.length ? await Promise.resolve().then(() => H.ohneKonto(personen)).catch(() => null) : [];
  return Array.isArray(ohne) ? [...new Set(l.filter(([, f]) => txt(f.person.maId) && !ohne.includes(txt(f.person.maId))).map(([id]) => id))] : null;
}

const alle = { [T.SCHRITT]: schritt, lohnSchrittKann: schrittKann, [T.SCHICHT]: schichtIst, [T.IST]: (a, w, H) => istAnfordern(a, w, H), lohnAnfragenZurueck: anfragenZurueck, [T.FREI]: freigeben, [`${T.FREI}Vorab`]: freigebenVorab, lohnFreigabenZurueck: freigabenZurueck, [T.FRAGEN]: klaerungFragen, [T.GEKLAERT]: geklaert, lohnGeklaertZurueck: geklaertZurueck, lohnAufgabeZurueck: aufgabeZurueck, [T.STUNDEN]: stundenEntscheiden, lohnStundenZurueck: stundenZurueck, [T.NACHFRAGEN]: stundenNachfragen, lohnNachfragenKann: nachfragenKann };
/** Die Türen, je Name eine ; `H` nur für die Bänke. */
export const lohnLoesenTueren = (H = LOHN_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, async (args, wer) => { try { return await f(args || {}, wer || {}, H); } catch (e) { return nichts((args || {}).dinge, wort(e)); } }]));
export const TUEREN = lohnLoesenTueren();

// ---------- der Beweis (beweis-geld.js) : liest nur ----------
/** Ist es weg ? Dieselbe Rechnung wie die Türen. → Map(id → LAGE | null) ; wirft, wenn eine Quelle nicht gelesen ist. Kein Grund nennt einen Betrag. */
export async function lohnLage(dinge, wer, H = LOHN_HAUS) {
  const l = L(dinge).map((id) => [id, lohnDing(id), schichtDing(id)]), aus = new Map(l.map(([id]) => [id, null]));
  const schichten = l.filter(([, , s]) => s), stunden = l.filter(([, x, s]) => !s && x.art === "stunden"), klaerung = l.filter(([, x, s]) => !s && x.art === "klaerung"), monat = l.filter(([, x, s]) => !s && ["monat", "schritt", "person"].includes(x.art));
  if (schichten.length) {
    const diese = montagVon(berlinTag(new Date(H.jetzt()))); for (const [id, , x] of schichten) { let steht = false; const p = await H.istLuecken((w, e) => { const ja = x.block === Number(e.block) && x.tag === Number(e.tag) && (x.montag ? [w.montag, w.tag].some((t) => txt(t).toLowerCase() === x.montag.toLowerCase()) : w.montag === diese); steht = steht || ja; return ja; }); if (!Array.isArray(p)) throw new Error("Ist-Zeiten nicht gelesen");
      aus.set(id, p.length ? { offen: true, grund: p.length === 1 ? `Die Ist-Zeit von ${p[0].name} fehlt noch.` : `Von ${p.length} Personen fehlt die Ist-Zeit noch.` } : steht ? { offen: false, eingetragen: true } : null); }
  }
  if (stunden.length) { const { l: da } = await stundenVon(stunden.map(([id]) => id), wer, H); for (const [id] of stunden) { const n = da.filter(([d]) => d === id).length; aus.set(id, n ? { offen: true, grund: `Bei ${viele(n, "Schicht", "Schichten")} sind die Stunden noch nicht entschieden.` } : { offen: false, eingetragen: true }); } }
  if (klaerung.length) {
    const { l: f } = await faelle(klaerung.map(([id]) => id), wer, H), alle = L(await (await H.klaerung()).liste());
    for (const [i, [id, x]] of klaerung.entries()) aus.set(id, f[i][1] ? { offen: true, grund: f[i][1].status === "Frage gesendet" ? "Die Antwort der Einsatzleitung fehlt noch." : "Die Klärung ist noch nicht entschieden." } : alle.some((k) => k.id === x.schluessel) ? { offen: false, eingetragen: true } : null);
  }
  if (monat.length) {   // der wahre Grund des Schritts : an ihm hängt sein Knopf (« Stundensatz eintragen » bleibt, solange jemandem einer fehlt)
    const M = await lohnLesen(H, wer); if (!M) throw new Error(UNGELESEN); const S = L(M.kette.schritte), offen = (s) => ({ offen: true, grund: L(s.grund).map(txt).filter(Boolean).join(" · ") || `${s.name} ist noch nicht fertig.` }), urteil = (s) => (!s || s.stand === "nicht_gelesen" ? null : s.stand === "fertig" ? { offen: false, eingetragen: true } : offen(s));
    for (const [id, x] of monat) {
      if (x.art === "schritt") { aus.set(id, urteil(S.find((s) => s.id === x.schluessel))); continue; }
      if (x.art === "monat") { const s = S.find((y) => !["fertig", "nicht_gelesen"].includes(y.stand)); aus.set(id, s ? offen(s) : !S.length || S.some((y) => y.stand === "nicht_gelesen") ? null : { offen: false, eingetragen: true }); continue; }
      const O = M.D.offen, frei = S.find((s) => s.id === "freigabe"); if (!O || !Array.isArray(O.istFehlt) || !frei || frei.stand === "nicht_gelesen") continue;   // eine Person : weg ist es erst, wenn der ganze Schritt fertig ist, sonst kein Urteil
      aus.set(id, O.istFehlt.some((s) => txt(s.maId) === x.schluessel) ? { offen: true, grund: "Eine Ist-Zeit fehlt noch." } : L(frei.bereite).some((b) => txt(b.mitarbeiterId) === x.schluessel) ? { offen: true, grund: "Der Lohn ist noch nicht freigegeben." } : frei.stand === "fertig" ? { offen: false, eingetragen: true } : null);
    }
  }
  return aus;
}
