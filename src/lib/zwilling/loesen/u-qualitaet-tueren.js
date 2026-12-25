// ============================================================
//  DER ZWILLING LÖST · QUALITÄT, DIE TÜREN (Z3, 24.12.2026 ; Chef 23:08). Dieselben wie auf dem Schirm : Register, Verbandbuch, Schulungen, Benachrichtigungen ; sie refont leurs droits.
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch, und sagt für jedes, was nicht ging. tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, zurueck: { porte, args } | null }
//  Die Verletzung und der Hergang stehen nur im Verbandbuch : keine Nachricht und kein Text von hier nennt sie.
// ============================================================
import { darfSchreiben } from "../../roles.js";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../dates.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), L = (v) => (Array.isArray(v) ? v : []);
const klein = (v) => txt(v).toLowerCase();
/** « abweichung:NK-… » → « NK-… » ; une Glocke « Nichtkonformität zu bewerten » porte le même numéro dans sa Kennung. */
export const nummer = (d, art) => { const s = txt(d && typeof d === "object" ? d.id || d.ref : d); if (s.startsWith(`${art}:`)) return s.slice(art.length + 1); return art === "abweichung" ? (/NK-\d{8}-\d+/u.exec(s) || [s])[0] : s; };
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** La Frist d'une mesure proposée : le grave d'abord. Une gravité pas encore jugée compte comme « mittel ». */
export const FRIST_TAGE = Object.freeze({ hoch: 3, mittel: 7, gering: 14 });
const lebend = (n) => L(n && n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
const ortVon = (n) => txt((n.ziel || {}).bezeichnung || (n.ziel || {}).id || n.baustelle);
const nenn = (n) => [ortVon(n), txt(n.titel)].filter(Boolean).join(": ");

/** La mesure proposée : ce qui manque se remet en ordre. Une Meldung « Der Zaun fehlt » donne « Der Zaun fehlt: in Ordnung bringen ». */
export function massnahmeVorschlag(n, heute) {
  const schwere = txt((n.bewertung || {}).schwere || n.schwere), tage = FRIST_TAGE[schwere] || FRIST_TAGE.mittel;
  return { art: "korrektur", text: `${txt(n.titel).replace(/[.!]+$/u, "")}: in Ordnung bringen`, verantwortlich: "Einsatzleitung", frist: berlinTagPlus(heute, tage) };
}
/** Qui peut dire ce qui s'est passé : sur cette Baustelle, ce jour-là, la Sakra d'abord. Personne au plan : null, jamais un nom deviné. */
export function werWarDa(n, schichten) {
  const tag = txt(n.erfasstAm) ? berlinTag(n.erfasstAm) : "", ort = klein(ortVon(n)); if (!tag || !ort) return null;
  const da = L(schichten).filter((s) => s && s.name && klein(s.baustelle) === ort), am = da.filter((s) => s.datum === tag), vor = da.filter((s) => s.datum < tag).sort((a, b) => b.datum.localeCompare(a.datum));
  const l = am.length ? am : vor.filter((s) => s.datum === (vor[0] || {}).datum); return l.find((s) => /\bsa\b|sakra|aufsicht/iu.test(`${s.funktion} ${s.zweitfunktion}`)) || l[0] || null;
}

const nkRepo = async () => (await import("../../audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository;
const vwRepo = async () => (await import("../../../modules/verwaltung/repository.js")).verwaltungRepository;
const ubRepo = async () => (await import("../../../modules/arbeitsunfall/repository.js")).arbeitsunfallRepository;
const neu = async (key) => { try { const { queryClient } = await import("../../../data/queryClient.js"); await queryClient.invalidateQueries({ queryKey: [key] }); } catch { /* l'écran relit de lui-même */ } };
const fehler = (e) => txt(e && (e.message || (e.refus && e.refus.text))) || "Der Server hat nicht geantwortet";

/** Une boucle pour toutes : `eins(ding)` rend { getan, zurueck } ou { nein: motif }. L'une après l'autre : le registre est un seul document. */
async function jede(dinge, eins) {
  const getan = [], nicht = []; for (const d of L(dinge)) { try { const r = await eins(d); if (r && r.nein) nicht.push([d, r.nein]); else getan.push({ ding: d, ...(r || {}) }); } catch (e) { nicht.push([d, fehler(e)]); } } return { getan, nicht };
}
const wer = (k) => ({ von: (k && k.akteur) || null, drole: (k && k.drole) || null });
async function dossiers(dinge, k, eins) {
  const R = (k && k.nk) || await nkRepo(), alle = await R.liste(), je = new Map(alle.map((n) => [txt(n.id), n]));
  const r = await jede(dinge, async (d) => { const n = je.get(nummer(d, "abweichung")); if (!n) return { nein: "Diese Abweichung steht nicht mehr im Register" }; if (n.abschluss) return { nein: "Schon geschlossen" }; const x = await eins(n, R); return x && x.refus ? { nein: x.refus.text } : x; });
  await neu("nichtkonformitaeten"); return r;
}

/** Eine Maßnahme anlegen : der Vorschlag, oder was der Mensch dafür geschrieben hat (`eingabe`). */
const massnahmeTat = (id) => ({ id, recht: "nichtkonformitaet_massnahme",
    fertig: (n) => `${zahl(n, "Maßnahme", "Maßnahmen")} festgelegt`,
    async tun(dinge, k = {}) { const heute = k.heute || berlinTag(new Date()); return dossiers(dinge, k, async (n, R) => {
      if (lebend(n).some((m) => !m.gemeldetAm)) return { nein: `Hat schon eine offene Maßnahme${txt(lebend(n).find((m) => !m.gemeldetAm).verantwortlich) ? ` (${txt(lebend(n).find((m) => !m.gemeldetAm).verantwortlich)})` : ""}` };
      const e = k.eingabe && typeof k.eingabe === "object" ? k.eingabe : {}, p = massnahmeVorschlag(n, heute), v = { ...p, text: txt(e.text) || p.text, verantwortlich: txt(e.wer) || p.verantwortlich, frist: txt(e.frist) || p.frist }; if (v.frist < heute) return { nein: "Die Frist liegt in der Vergangenheit" };
      const r = await R.massnahmeHinzufuegen({ id: n.id, ...v, ...wer(k), clientRequestId: k.nr ? `${k.nr}:${n.id}` : null }); if (r.refus) return r;
      return { text: `${nenn(n)}: ${v.verantwortlich}, bis ${anzeigeTag(v.frist)}`, zurueck: { id: n.id, massnahmeId: ((r.zusatz || {}).massnahme || r.massnahme || lebend(r.nichtkonformitaet).at(-1) || {}).id } }; }); },
    async zurueck(getan, k = {}) { const R = k.nk || await nkRepo(); const r = await jede(getan, async (g) => { const x = await R.massnahmeZurueckziehen({ ...g.zurueck, grund: "Rückgängig gemacht", ...wer(k) }); return x.refus ? { nein: x.refus.text } : x; }); await neu("nichtkonformitaeten"); return r; } });

export const ABWEICHUNG = Object.freeze([
  massnahmeTat("nk-massnahme"), massnahmeTat("nk-massnahme-eigene"),
  { id: "nk-frist", recht: "nichtkonformitaet_massnahme",
    fertig: (n) => `${zahl(n, "Frist", "Fristen")} verlängert`,
    async tun(dinge, k = {}) { const heute = k.heute || berlinTag(new Date()); return dossiers(dinge, k, async (n, R) => {
      const m = lebend(n).filter((x) => !x.gemeldetAm).sort((a, b) => txt(a.frist).localeCompare(txt(b.frist)))[0]; if (!m) return { nein: "Hier steht keine offene Maßnahme. Leg zuerst eine fest" };
      const alt = txt(m.frist), frist = berlinTagPlus(alt > heute ? alt : heute, 7), r = await R.fristSetzen({ id: n.id, massnahmeId: m.id, frist, ...wer(k) }); return r.refus ? r : { text: `${nenn(n)}: jetzt bis ${anzeigeTag(frist)}`, zurueck: { id: n.id, massnahmeId: m.id, frist: alt } }; }); },
    async zurueck(getan, k = {}) { const R = k.nk || await nkRepo(); const r = await jede(getan, async (g) => { const x = await R.fristSetzen({ ...g.zurueck, grund: "Rückgängig gemacht", ...wer(k) }); return x.refus ? { nein: x.refus.text } : x; }); await neu("nichtkonformitaeten"); return r; } },
  { id: "nk-stellungnahme", recht: "nichtkonformitaet",
    fertig: (n) => `${zahl(n, "Stellungnahme", "Stellungnahmen")} angefordert`,
    async tun(dinge, k = {}) { return dossiers(dinge, k, async (n, R) => {
      const p = werWarDa(n, k.schichten); if (!p) return { nein: "Im Wochenplan steht für diesen Tag niemand auf der Baustelle" };
      if (L(n.erklaerungen).some((e) => e && !e.antwortAm && !e.zurueckgezogenAm && (e.maId === p.maId || klein(e.name) === klein(p.name)))) return { nein: `${p.name} ist schon gefragt` };
      const frage = `Was ist passiert? ${txt(n.titel)}`, r = await R.erklaerungAnfordern({ id: n.id, maId: p.maId, name: p.name, frage, ...wer(k) }); if (r.refus) return r;
      const e = r.erklaerung || (r.zusatz || {}).erklaerung || L((r.nichtkonformitaet || {}).erklaerungen).filter((x) => x && x.name === p.name).at(-1) || {}; return { text: `${ortVon(n)}: ${p.name}`, zurueck: { id: n.id, erklaerungId: e.id } }; }); },
    async zurueck(getan, k = {}) { const R = k.nk || await nkRepo(); const r = await jede(getan, async (g) => { const x = await R.erklaerungZurueckziehen({ ...g.zurueck, grund: "Rückgängig gemacht", ...wer(k) }); return x.refus ? { nein: x.refus.text } : x; }); await neu("nichtkonformitaeten"); return r; } },
  { id: "nk-schliessen", recht: "nichtkonformitaet_abschluss",
    fertig: (n) => `${zahl(n, "Abweichung", "Abweichungen")} geschlossen`,
    async tun(dinge, k = {}) { const { nkFehlendeSchritte, NK_FEHLT_WORT } = await import("../../audit/nichtkonformitaeten.js"); return dossiers(dinge, k, async (n, R) => {
      const f = nkFehlendeSchritte(n).filter((x) => x !== "abschluss"); if (f.length) return { nein: `Noch offen: ${f.map((x) => NK_FEHLT_WORT[x] || x).join(", ")}` };
      const r = await R.schliessen({ id: n.id, text: "Geprüft und geschlossen", ...wer(k) }); return r.refus ? r : { text: nenn(n), zurueck: { id: n.id } }; }); },
    async zurueck(getan, k = {}) { const R = k.nk || await nkRepo(); const r = await jede(getan, async (g) => { const x = await R.wiedereroeffnen({ ...g.zurueck, grund: "Rückgängig gemacht", ...wer(k) }); return x.refus ? { nein: x.refus.text } : x; }); await neu("nichtkonformitaeten"); return r; } },
]);

/** Ce qui manque à une Meldung, sans un mot de santé. La décision BG n'est pas une Angabe de la personne : elle reste à la Verwaltung. */
export const unfallFehlt = (u) => [!txt(u.zeuge) && "ein Zeuge oder „keiner“", !txt(u.hergang) && "was passiert ist", !txt(u.baustelle) && "die Baustelle", !u.foto_datei && !u.foto && "ein Foto der Stelle"].filter(Boolean);
async function meldungen(dinge, k, eins) {
  const R = (k && k.ub) || await ubRepo(), je = new Map((await R.verbandbuch()).map((u) => [txt(u.id), u]));
  const r = await jede(dinge, async (d) => { const u = je.get(nummer(d, "unfall")); return u && !u.archiviert_am ? eins(u, R) : { nein: "Diese Meldung steht nicht mehr im Verbandbuch" }; }); await neu("verbandbuch"); return r;
}
export const UNFALL = Object.freeze([
  { id: "unfall-angaben", recht: "verwaltung",
    fertig: (n) => `Bei ${zahl(n, "Person", "Personen")} angefordert`,
    async tun(dinge, k = {}) { const G = k.glocke || (await import("../../../modules/notifications/repository.js")).notificationsRepository; return meldungen(dinge, k, async (u) => {
      const f = unfallFehlt(u); if (!f.length) return { nein: "Alle Angaben liegen vor. Die Meldung kann bearbeitet werden" }; if (!txt(u.ma_id)) return { nein: "Es steht keine Person an der Meldung" };
      const id = `unfall-angaben:${u.id}`; await G.sende({ id, an: `ma:${txt(u.ma_id)}`, typ: "arbeitsunfall", prioritaet: "wichtig", titel: "Zu deiner Unfallmeldung fehlt noch etwas", text: `Meldung vom ${anzeigeTag(berlinTag(u.unfall_am))}. Es fehlt: ${f.join(", ")}. Bitte schreib es der Verwaltung.`, ziel: { tab: "chat" } });
      return { text: `${txt(u.ma_name) || "Person"}: ${f.join(", ")}`, zurueck: { glocke: id } }; }); },
    async zurueck(getan, k = {}) { const G = k.glocke || (await import("../../../modules/notifications/repository.js")).notificationsRepository; return jede(getan, async (g) => { await G.zurueckziehen(g.zurueck.glocke); return {}; }); } },
  { id: "unfall-fertig", recht: "verwaltung",
    fertig: (n) => `${zahl(n, "Unfallmeldung", "Unfallmeldungen")} bearbeitet`,
    async tun(dinge, k = {}) { return meldungen(dinge, k, async (u, R) => {
      if (u.bearbeitet_am) return { nein: "Schon bearbeitet" }; if (u.arbeitsunfaehig === true && !u.bg_anzeige) return { nein: "Zuerst die BG-Unfallanzeige entscheiden, Frist 3 Tage" };
      await R.bearbeiten(u.id); return { text: [txt(u.baustelle), anzeigeTag(berlinTag(u.unfall_am))].filter(Boolean).join(", ") }; }); } },
]);

/** Le jour proposé : un jour ouvré, au plus tôt dans sept jours, où la personne n'est pas au plan ; au plus tard trois semaines après. */
export function schulungTag(maId, name, schichten, heute) {
  const voll = new Set(L(schichten).filter((s) => s && ((maId && s.maId === maId) || klein(s.name) === klein(name))).map((s) => s.datum));
  for (let i = 7; i <= 28; i += 1) { const t = berlinTagPlus(heute, i), w = new Date(`${t}T12:00:00Z`).getUTCDay(); if (w && w < 6 && !voll.has(t)) return t; } return null;
}
export const SCHULUNG = Object.freeze([
  { id: "schulung-termin", recht: "verwaltung",
    fertig: (n) => `${zahl(n, "Termin", "Termine")} eingetragen`,
    async tun(dinge, k = {}) {
      const R = k.vw || await vwRepo(), heute = k.heute || berlinTag(new Date()), alle = L((await R.uebersicht()).schulungen), namen = new Map(L(k.mitarbeiter).map((m) => [m.id, m.name])), r = await jede(dinge, async (d) => {
        const s = alle.find((x) => x && txt(x.id) === nummer(d, "schulung")); if (!s) return { nein: "Diese Schulung steht nicht mehr in der Liste" };
        const da = alle.find((x) => x && x.id !== s.id && x.mitarbeiterId === s.mitarbeiterId && klein(x.thema) === klein(s.thema) && txt(x.von || x.datum) >= heute); if (da) return { nein: `Der neue Termin steht schon: ${anzeigeTag(txt(da.von || da.datum).slice(0, 10))}` };
        const tag = schulungTag(s.mitarbeiterId, namen.get(s.mitarbeiterId), k.schichten, heute); if (!tag) return { nein: "In den nächsten vier Wochen ist kein freier Tag" };
        const n = await R.schulungSpeichern({ mitarbeiterId: s.mitarbeiterId, thema: s.thema, von: tag, bis: tag }); return { text: `${[txt(s.thema), namen.get(s.mitarbeiterId)].filter(Boolean).join(", ")}: ${anzeigeTag(tag)}`, zurueck: { id: n.id } };
      }); await neu("verwaltung"); return r; },
    async zurueck(getan, k = {}) { const R = k.vw || await vwRepo(); const r = await jede(getan, async (g) => { await R.schulungLoeschen(g.zurueck.id, { grund: "Rückgängig gemacht", akteur: k.akteur || null }); return {}; }); await neu("verwaltung"); return r; } },
]);
const TATEN = new Map([...ABWEICHUNG, ...UNFALL, ...SCHULUNG].map((x) => [x.id, x]));

const idVon = (d) => txt(d && typeof d === "object" ? d.id : d), uhrzeit = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const darf = (bereich, wer) => { try { return darfSchreiben(bereich, wer && wer.drole, (wer && wer.schreibRechte) || undefined) === true; } catch { return false; } };
const KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.";
/** Was die Türen lesen (Bänke : eigene Welt). */
export const QUALITAET_HAUS = Object.freeze({
  async schichten() { const [{ planungRepository, wochenLesen }, { planEinsaetze }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../modules/zwillingRegler/verhalten/PersonalZwilling.jsx")]); const w = await wochenLesen(L(await planungRepository.listWeeks()), { basis: false }); return w ? planEinsaetze(w.filter(Boolean)) : null; },
  async mitarbeiter() { const { sGet } = await import("../../storage.js"); return L((await sGet("app:stammdaten", {})).mitarbeiter); },
});
const PLAN = new Set(["nk-stellungnahme", "schulung-termin"]), LEUTE = new Set(["schulung-termin"]);
export function qualitaetTueren(haus = QUALITAET_HAUS) {
  const k0 = async (id, wer) => ({ ...haus, akteur: (wer && wer.name) || null, drole: (wer && wer.drole) || null, ...(PLAN.has(id) ? { schichten: await haus.schichten() } : {}), ...(LEUTE.has(id) ? { mitarbeiter: await haus.mitarbeiter() } : {}) });
  /* Wo der Druck etwas ausrichtet (LOESUNG.kann): eine Frist nur mit offener Maßnahme, Abschließen nur, wenn nichts mehr fehlt. Nicht gelesen → null: der Knopf bleibt stehen. */
  const kann = (gut) => async ({ dinge } = {}) => { const alle = await (haus.nk || await nkRepo()).liste(); if (!Array.isArray(alle)) return null; const je = new Map(alle.map((n) => [txt(n.id), n])), f = await gut(); return L(dinge).map(idVon).filter((d) => { const n = je.get(nummer(d, "abweichung")); return !!n && !n.abschluss && f(n); }); };
  return {
    qualitaetFristKann: kann(async () => (n) => lebend(n).some((m) => !m.gemeldetAm)),
    qualitaetSchliessenKann: kann(async () => { const { nkFehlendeSchritte } = await import("../../audit/nichtkonformitaeten.js"); return (n) => !nkFehlendeSchritte(n).some((x) => x !== "abschluss"); }),
    /** Liest nur : wo wirklich eine Frist läuft, die man verlängern kann. Nicht gelesen : null, der Knopf bleibt. */
    async qualitaetFristKann({ dinge } = {}) { try { const R = haus.nk || (await nkRepo()), je = new Map((await R.liste()).map((n) => [txt(n.id), n])); return L(dinge).map(idVon).filter((d) => { const n = je.get(nummer(d, "abweichung")); return !!n && !n.abschluss && lebend(n).some((m) => !m.gemeldetAm); }); } catch { return null; } },
    async qualitaetTun({ loesung, dinge, eingabe = "", nr = null } = {}, wer = {}) {
      const x = TATEN.get(txt(loesung)), l = L(dinge), nichts = (g) => ({ getan: [], nicht: l.map((d) => [idVon(d), g]), text: g, zurueck: null }); if (!x) return nichts("Diesen Knopf gibt es nicht."); if (!darf(x.recht, wer)) return nichts(KEIN_RECHT);
      let k; try { k = await k0(x.id, wer); } catch { k = null; } if (!k || (PLAN.has(x.id) && !k.schichten)) return nichts("Der Wochenplan ist gerade nicht gelesen. Es wurde nichts geändert.");
      let r; try { r = await x.tun(l, { ...k, nr, eingabe }); } catch (e) { return nichts(fehler(e)); }
      const zurueck = r.getan.filter((g) => g.zurueck).map((g) => ({ ding: idVon(g.ding), zurueck: g.zurueck }));
      return { getan: r.getan.map((g) => idVon(g.ding)), nicht: r.nicht.map(([d, g]) => [idVon(d), g]), namen: r.getan.map((g) => g.text).filter(Boolean), text: r.getan.length ? `${x.fertig(r.getan.length)}, ${uhrzeit()}` : (r.nicht[0] || [])[1] || "Es war nichts zu tun.",
        zurueck: x.zurueck && zurueck.length ? { porte: "qualitaetZurueck", args: { loesung: x.id, getan: zurueck } } : null };
    },
    async qualitaetZurueck({ loesung, getan } = {}, wer = {}) {
      const x = TATEN.get(txt(loesung)), l = L(getan), nichts = (g) => ({ getan: [], nicht: l.map((y) => [y.ding, g]), text: g, zurueck: null }); if (!x || !x.zurueck) return nichts("Das lässt sich nicht zurücknehmen."); if (!darf(x.recht, wer)) return nichts(KEIN_RECHT);
      const r = await x.zurueck(l, { ...haus, schichten: null, mitarbeiter: null, akteur: (wer && wer.name) || null, drole: (wer && wer.drole) || null });
      return { getan: r.getan.map((g) => idVon(g.ding && g.ding.ding ? g.ding.ding : g.ding)), nicht: r.nicht.map(([g, w]) => [g.ding, w]), text: r.getan.length ? `Zurückgenommen, ${uhrzeit()}` : (r.nicht[0] || [])[1] || "", zurueck: null };
    },
  };
}
export const TUEREN = Object.freeze(qualitaetTueren());
