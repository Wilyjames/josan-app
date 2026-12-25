// DER ZWILLING LÖST · STAMMDATEN, DIE TÜREN (JUMEAU-3, 25.12.2026) — dieselbe Schreibstelle wie der Schirm « Baustellen-Adressen » (mitBaustellenAdresse) und wie Wily an der Personalakte (akteTueren).
//  Vor dem Schreiben frisch gelesen, danach noch einmal : der Server darf eine Adresse still weglassen (20261111428800), dann heißt es hier nicht « eingetragen ».
import { adresseZerlegen, adresseZusammensetzen, baustellenAdresse, baustellenAdresseFelder, mitBaustellenAdresse } from "../../baustellen-adresse.js"; import { plzVon } from "../../geoNaehe.js";
import { nichts, uhr } from "./vertrag.js";
import { adressDing, orte, planAdressenSetzen } from "./u-stamm.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), KEIN = "Dein Profil darf keine Adresse einer Baustelle schreiben. Es wurde nichts geändert.";
const UNGELESEN = "Der Plan ist gerade nicht gelesen. Es wurde nichts geändert.", SCHON = "Hier steht inzwischen eine vollständige Adresse.", GEAENDERT = "Das wurde inzwischen geändert. Es wird nichts überschrieben.", vollstaendig = (a) => { const z = adresseZerlegen(a); return !!(a && z.plz && z.ort); };
const warum = (r, sonst) => (r && r.refus && r.refus.code === "recht" ? KEIN : txt(r && r.refus && r.refus.text) || sonst);
/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const STAMM_HAUS = Object.freeze({
  async wochen() { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), w = await planungRepository.listWeeks().then((t) => wochenLesen(L(t), { basis: false })); return L(w).length ? L(w) : null; },
  async stamm() { return (await import("../../lohnsaetze.js")).stammdatenLesen(); },
  async aendern(profil, f) { const [{ stammAendern }, { darfBaustellenAdresseBearbeiten }] = await Promise.all([import("../../../modules/assistent/voll1224/personalAkte.js"), import("../../../modules/stammdaten/baustellenAdressen.js")]); return stammAendern(profil, () => darfBaustellenAdresseBearbeiten(profil), f); },
  async feld(args) { const { akteTueren, AKTE_TUER } = await import("../../../modules/assistent/voll1224/personalAkte.js"); return akteTueren()[AKTE_TUER.FELD](args); },
  /** Die Strecken der alten Adresse aufräumen : nur, wer den Plan schreiben darf (die Tür der Distanzen lehnt die anderen ab, gesehen am Bank als Verwaltung). Falsch wird ohne das Aufräumen nichts : jede Strecke liegt unter dem Wortlaut beider Adressen, die neue Adresse findet die alte Zahl nicht. */
  async strecken(alt, neu, profil) { try { const { darfSchreiben, schreibRechteAktuell } = await import("../../roles.js"); if (!darfSchreiben("plan", profil, schreibRechteAktuell())) return; const { distanzRepository } = await import("../../../modules/einsatzsteuerung/repository.js"); await distanzRepository.adresseGeaendert({ alt, neu }, null); } catch (e) { console.warn("[distanz] invalidierung", e); } },
  async spur(baustelle, grund = "") { try { const { logEreignis } = await import("../../verlauf.js"); await logEreignis({ domaene: "stammdaten", aktion: "baustellen_adresse_geaendert", ref: { baustelle }, ...(grund ? { grund } : {}), details: { feld: baustelle } }); } catch { /* die Änderung steht */ } },
});

/** Vollständige Adressen aus dem Plan, je Baustelle ; zwei verschiedene : keine, da entscheidet ein Mensch. */
export function adressenImPlan(wochen, namen) {
  const je = new Map(namen.map((n) => [n, new Set()])), klein = (v) => txt(v).toLowerCase().replace(/\s+/gu, " ");
  for (const w of L(wochen)) for (const b of L(w.blocks)) if (vollstaendig(txt(b.addr))) { const t = new Set(L(b.titles).map(klein).filter((x) => x && x !== "—")); if (t.size === 1) for (const n of namen) if (t.has(klein(n))) je.get(n).add(txt(b.addr)); }   // ein Kasten mit zwei Baustellen sagt nicht, zu welcher seine Adresse gehört
  return Object.fromEntries([...je].filter(([, s]) => s.size === 1).map(([n, s]) => [n, [...s][0]]));
}
const nachOrt = (dinge) => { const je = new Map(); for (const id of L(dinge)) { const x = adressDing(id); if (x) je.set(x.ort, [...(je.get(x.ort) || []), id]); } return je; };

/** neu : Map Baustelle → Felder oder Text. Jede einzeln ; steht schon eine vollständige da, bleibt sie. */
async function schreiben(neu, dinge, wer, H) {
  const je = nachOrt(dinge), nicht = [], getan = [], vorher = {}, alt = {}; let soll = {};
  for (const [id] of L(dinge).map((d) => [d]).filter(([d]) => !neu.has((adressDing(d) || {}).ort))) nicht.push([id, "Für diese Baustelle ist noch keine Adresse da."]);
  const r = await H.aendern(wer.drole, (sd) => { soll = {}; for (const k of Object.keys(vorher)) delete vorher[k]; let s = sd; for (const [ort, f] of neu) { const da = baustellenAdresseFelder(s, ort); if (vollstaendig(da.text)) continue; alt[ort] = da.text; s = mitBaustellenAdresse(s, ort, f); vorher[ort] = da.text ? { strasse: da.strasse, plz: da.plz, ort: da.ort, land: da.land } : ""; soll[ort] = baustellenAdresse(s.baustellenAdr, ort); } return Object.keys(soll).length ? s : { ok: false, refus: { code: "schon", text: SCHON } }; });
  if (!r || !r.ok) return nichts(dinge, warum(r, "Die Adresse ist nicht gespeichert."));
  const ist = await H.stamm().catch(() => null), steht = (ort) => baustellenAdresse((ist && ist.baustellenAdr) || {}, ort);
  for (const [ort, l] of je) { if (!neu.has(ort)) continue; if (!(ort in soll)) nicht.push(...l.map((id) => [id, SCHON])); else if (steht(ort) !== soll[ort]) nicht.push(...l.map((id) => [id, "Der Server hat die Adresse nicht angenommen."])); else getan.push(...l); }
  const fertig = [...new Set(getan.map((id) => adressDing(id).ort))]; for (const ort of fertig) { await H.spur(ort); await H.strecken(alt[ort], soll[ort], wer.drole); }
  return { getan, nicht, namen: fertig, text: getan.length ? `${fertig.length === 1 ? `Adresse von ${fertig[0]} eingetragen` : `${fertig.length} Adressen eingetragen`}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Nichts geändert.", zurueck: getan.length ? { porte: "stammAdresseZurueck", args: { dinge: getan, orte: fertig.map((o) => ({ ort: o, vorher: vorher[o], alt: alt[o], neu: soll[o] })) } } : null };
}
const plzOk = ({ plz, ort }) => (!/^\d{5}$/u.test(plz) ? "Die Postleitzahl hat fünf Ziffern." : !ort ? "Es fehlt: Ort." : "");

export const stammTueren = (H = STAMM_HAUS) => ({
  async stammWissen({ dinge }) { const w = await H.wochen().catch(() => null); if (!w) return { gelesen: false }; planAdressenSetzen(adressenImPlan(w, orte(dinge))); return { gelesen: true }; },
  async stammAdressePlan({ dinge }, wer) { const w = await H.wochen(); if (!w) return nichts(dinge, UNGELESEN); return schreiben(new Map(Object.entries(adressenImPlan(w, [...nachOrt(dinge).keys()]))), dinge, wer, H); },
  async stammAdresse({ dinge, baustelle, ...f }, wer) {
    const je = nachOrt(dinge), fehler = plzOk(f); if (!je.has(baustelle)) return nichts(dinge, "Bitte wähle die Baustelle."); if (fehler) return nichts(dinge, fehler);
    const r = await schreiben(new Map([[baustelle, { strasse: f.strasse, plz: f.plz, ort: f.ort }]]), je.get(baustelle), wer, H), rest = [...je].filter(([o]) => o !== baustelle).flatMap(([, l]) => l), leute = new Set(rest.map((id) => adressDing(id).person)).size;
    return { ...r, nicht: [...r.nicht, ...rest.map((id) => [id, `Bei ${leute === 1 ? "einer Person" : `${leute} Personen`} fehlt noch die Adresse einer anderen Baustelle.`])] };
  },
  async stammAdresseZurueck({ dinge, orte: l }, wer) {
    const r = await H.aendern(wer.drole, (sd) => (L(l).some((o) => baustellenAdresse(sd.baustellenAdr, o.ort) !== o.neu) ? { ok: false, refus: { code: "geaendert", text: GEAENDERT } } : L(l).reduce((s, o) => mitBaustellenAdresse(s, o.ort, o.vorher), sd)));
    if (!r || !r.ok) return nichts(dinge, warum(r, GEAENDERT)); for (const o of L(l)) { await H.spur(o.ort, "Im Zwilling zurückgenommen"); await H.strecken(o.neu, o.alt, wer.drole); }
    return { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null };
  },
  async stammStartadresse({ dinge, person, zurueck = null, ...f }, wer) {
    const sd = await H.stamm().catch(() => null), m = L(sd && sd.mitarbeiter).find((x) => x.id === person); if (!m) return nichts(dinge, "Diese Person steht gerade nicht in den Stammdaten. Es wurde nichts geändert.");
    const fehler = zurueck ? "" : plzOk(f); if (fehler) return nichts(dinge, fehler); const neu = zurueck ? zurueck.vorher : adresseZusammensetzen(f), vorher = zurueck ? zurueck.neu : txt(m.start); if (!zurueck && vorher && plzVon(vorher)) return nichts(dinge, "Hier steht inzwischen eine Startadresse.");   // ein Ort ohne Postleitzahl ist noch keine : er wird ergänzt, « Rückgängig » bringt ihn zurück
    const r = await H.feld({ maId: person, name: txt(m.name), feld: "start", vorher, neu, profil: wer.drole, ...(zurueck ? { grund: "Im Zwilling zurückgenommen" } : {}) }); if (!r || !r.ok) return nichts(dinge, warum(r, "Die Adresse ist nicht gespeichert."));
    return { getan: L(dinge), nicht: [], namen: [txt(m.name)], text: `${zurueck ? "Zurückgenommen" : "Startadresse eingetragen"}, ${uhr(wer.jetzt)}`, zurueck: zurueck ? null : { porte: "stammStartadresse", args: { dinge, person, zurueck: { vorher, neu } } } };
  },
});
export const TUEREN = stammTueren();
