// ============================================================
//  UNE ABSENCE DÉCIDÉE OU SAISIE SANS L'ÉCRAN (A6, 24.12.2026) — Josan, après le « Ja » de la personne.
//
//  L'écran « Anträge » (App.jsx : setStatus, telErfassen) garde son code. Ici le MÊME geste, dans le même ordre, par les mêmes portes :
//  le droit, le statut que la personne a vu, le verrou du mois, `abwesenheitTor`, puis `abwesenheitWirkung` (compte de congés, libération des
//  Schichten, cloches, message), la ligne du Verlauf et, pour un refus, le message au demandeur. Rien n'est recalculé ici.
//  Deux différences, dites : les Schichten et les fiches se relisent au magasin (l'écran les a en mémoire) ; un chevauchement né entre la
//  carte et le « Ja » n'écrit rien (l'écran pose alors « Rückfrage » : ce serait un autre ordre que celui montré).
// ============================================================
import { selbstLesen, PAUSE_MS } from "../../lib/assistent/selbstLesen1224.js";
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { sGet, sGetStand, sSet, sSeriell } from "../../lib/storage.js";
import { nachSchreibenNeuLesen } from "../../lib/leseFehler.js";
import { logEreignis, akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { dayDate, isoDay, montagVonWeekTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js";
import { allEinsaetze } from "../../lib/woche.js";
import { tt, ttFor } from "../../i18n.js";
import { abwesenheitTor, ABWESENHEIT_KEY, ANTRAG_FEHLT_MELDUNG, ANTRAG_UEBERHOLT_MELDUNG } from "./repository.js";
import { abwesenheitWirkung, maVonAntrag, nachrichtEinfuegen } from "./wirkung.js";
import { antragEntscheidetWirklich } from "../antraege/logic.js"; import { ueberschneidungWort, ueberschneidungZeitraum } from "./logic.js";
import { ausfallMotiv } from "./regeln.js"; import { krankIstKonflikte, krankIstZuruecksetzen } from "./krankIst.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const tag = (v) => txt(v).slice(0, 10);
const nein = (code, text) => ({ ok: false, code, text });

/** Qui décide, sans réglage de la maison : les listes de l'écran (App.jsx, `darfEntscheiden`), tenues égales par un essai. */
export const ENTSCHEIDER = Object.freeze({
  krank: Object.freeze({ recht: "sonder.antrag_krank", rollen: Object.freeze(["einsatzleiter", "chefin", "teamleiter", "master"]) }),
  urlaub: Object.freeze({ recht: "sonder.antrag_urlaub", rollen: Object.freeze(["chefin", "teamleiter", "master", "lohn", "verwaltung"]) }),
});
/** « Gespräch » et « Sonstiges » : la règle de l'écran (antraege/logic.js, antragEntscheidetWirklich), jamais une seconde liste. */
export const ANDERE_ARTEN = Object.freeze(["gespraech", "sonstige"]);
export const LABEL = Object.freeze({ krank: "Krankmeldung (AU)", urlaub: "Urlaub / Abwesenheit", gespraech: "Mitarbeitergespräch", sonstige: "Sonstiges" });
/** L'absence s'écrit dans `state:antraege` : le serveur demande donc AUSSI le droit « antraege ». Unterkunft et Fahrgemeinschaft ont « abwesenheit » sans lui ;
 *  leur carte promettait l'inscription et le serveur la refusait après le « Ja » (mesuré le 24.12). Sans les deux, la demande part au service qui décide. */
export function darfAbwesenheitErfassen(drole) { return !!drole && ["abwesenheit", "antraege"].every((b) => darfSchreiben(b, drole, schreibRechteAktuell())); }
export function darfAbwesenheitEntscheiden(drole, typ) {
  if (ANDERE_ARTEN.includes(typ)) return !!drole && antragEntscheidetWirklich(drole, typ); const e = ENTSCHEIDER[typ]; return !!e && darfAbwesenheitErfassen(drole) && rechtOderStandard(e.recht, drole, [...e.rollen]);
}
/** À qui passer la demande quand ce profil n'a pas le droit : le service d'abord, la direction ensuite. */
export function werEntscheidet(typ, ausser = null) {
  if (ANDERE_ARTEN.includes(typ)) return ["chefin", "teamleiter"].find((d) => d !== ausser && darfAbwesenheitEntscheiden(d, typ)) || null;
  return (typ === "krank" ? ["einsatzleiter", "teamleiter", "chefin"] : ["verwaltung", "lohn", "teamleiter", "chefin"]).find((d) => d !== ausser && darfAbwesenheitEntscheiden(d, typ)) || null;
}

/** Les fiches et les semaines de la période, relues. Pas lu : on lève, rien ne s'écrit (les suites partiraient fausses). */
/** Beim ersten Ausfall liest Josan selbst noch einmal (N1). */
export const abwesenheitDaten = (von, bis) => datenLesen(von, bis).catch(() => new Promise((r) => { setTimeout(r, PAUSE_MS); }).then(() => datenLesen(von, bis)));
async function datenLesen(von, bis) {
  const [{ stammdatenLesen }, { normSd }, { planungRepository, wochenLesen }] = await Promise.all([import("../../lib/lohnsaetze.js"), import("../../lib/lohn.js"), import("../../data/repositories/planung.js")]);
  const tagsP = planungRepository.listWeeks(); tagsP.catch(() => {});   // A1 26.12 : unabhängige Lesungen gehen zusammen hinaus, nicht nacheinander
  const s = await sGetStand("app:stammdaten", null); if (s.gefallen || !s.wert || !Array.isArray(s.wert.mitarbeiter)) throw new Error("Die Personen sind nicht gelesen. Es wird nichts geändert.");
  const stammdaten = normSd(await stammdatenLesen()), tags = await tagsP;
  const l = (Array.isArray(tags) ? tags : []).filter((t) => { const mo = montagVonWeekTag(t); if (!mo) return true; const a = isoDay(mo); return a <= tag(bis) && berlinTagPlus(a, 6) >= tag(von); });
  const weeks = l.length ? await wochenLesen(l, { basis: false }) : [];
  if (weeks.length !== l.length || weeks.some((w) => !w)) throw new Error("Der Plan ist nicht ganz gelesen. Es wird nichts geändert.");
  return { stammdaten, weeks };
}

const antraegeSchreiben = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };   // une collision lève : `seriellesRepository` relit et rejoue la porte entière
const nachrichtenSchreiben = (f) => sSeriell("state:msgs", async () => { const alt = (await sGet("state:msgs", [])) || [], neu = f(alt); if (neu !== alt) await sSet("state:msgs", neu); return true; });
/** Ce que les suites veulent dire à la personne ; et l'attente du message, pour que « fertig » soit vrai. */
function mitschreiben() {
  const worte = [], offen = [];
  return { sage: (t) => { const w = txt(t).replace(/^[^\p{L}\p{N}]+/u, ""); if (w && !worte.includes(w)) worte.push(w); }, worte, setMsgs: (f) => { const p = nachrichtenSchreiben(f); offen.push(p); return p; },
    fertig: async () => { const r = await Promise.allSettled(offen); if (r.some((x) => x.status === "rejected")) worte.push("Die Nachricht an die Person ist nicht gespeichert"); } };
}
const akteurWort = (drole) => akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Verwaltung";
export async function schirmeNachlesen(mehr = []) {
  nachSchreibenNeuLesen([ABWESENHEIT_KEY, "state:msgs", ...mehr]);
  try { const { queryClient } = await import("../../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["antraege"] }); queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* l'écran se relit seul */ }
}

/** Le mois clos : `null` si le geste est permis, sinon la phrase, et si un motif suffirait. */
export async function monatsFrage({ von, bis, drole, grund = "" }) {
  const { abwesenheitMonatsWache } = await import("../zeitbefund/repository.js");
  try { await abwesenheitMonatsWache({ von: tag(von), bis: tag(bis || von), rolle: drole, grund }); return null; }
  catch (e) { const { korrekturPruefen } = await import("../durchfuehrung/abschluss.js"); return { text: txt(e && e.message), mitGrund: !txt(grund) && korrekturPruefen({ rolle: drole, grund: "x" }).erlaubt }; }
}

/** Le refus : son message et sa cloche, comme `antragAblehnen` → `setStatus` de l'écran (le motif dans la cloche, « Grund steht im Antrag » dans le fil). */
async function ablehnungMelden(a, nachher, grund, sd, setMsgs) {
  const m = maVonAntrag(a, sd); if (!m) return; const L = m.sprache || "de", zeit = `${a.von ? anzeigeTag(tag(a.von)) : ""}${a.bis && tag(a.bis) !== tag(a.von) ? ` → ${anzeigeTag(tag(a.bis))}` : ""}`;
  const kopf = `❌ ${ttFor(L, "Dein Antrag wurde abgelehnt")}`, id = `abw:${a.id}:abgelehnt:${(nachher && nachher.entschieden) || ""}`;
  setMsgs((alt) => nachrichtEinfuegen(alt, { id, maId: m.id, name: a.name, from: "dispo", topic: "antrag", text: `${kopf} · ${zeit}${grund ? ` — ${ttFor(L, "Grund steht im Antrag")}` : ""}`, ts: new Date().toISOString(), rd: true, rm: false }));
  const { notificationsRepository } = await import("../notifications/repository.js");
  notificationsRepository.sende({ an: `ma:${m.id}`, typ: "antrag_entschieden", prioritaet: "wichtig", id, titel: kopf, text: `${kopf} · ${zeit}${grund ? `: ${grund}` : ""}`, ziel: { tab: "antr" } }).catch(() => {});
}

/** Une AU confirmée sur des jours déjà pointés : ces Ist repassent à « offen », comme à l'écran. */
export async function istKonflikte(a, data) {
  const [ist, anwesen] = await Promise.all([sGetStand("state:ist", {}), sGetStand("state:anwesen", {})]); if (ist.gefallen || anwesen.gefallen) return null;
  return krankIstKonflikte({ abwesenheit: a, maId: (maVonAntrag(a, data && data.stammdaten) || {}).id || null, einsaetze: allEinsaetze(data), ist: ist.wert || {}, anwesen: anwesen.wert || {} });
}
async function istOffen(a, data) {
  const kk = (await selbstLesen(() => istKonflikte(a, data))).wert; if (kk === null) return "Die Ist-Zeiten dieser Tage sind nicht gelesen. Bitte prüf sie selbst"; if (!kk.some((k) => k.von)) return null;
  await sSeriell("state:ist", async () => { await sSet("state:ist", krankIstZuruecksetzen((await sGet("state:ist", {})) || {}, kk, { antragId: a.id })); }); nachSchreibenNeuLesen(["state:ist"]);
  return `${kk.filter((k) => k.von).length} Ist-Zeiten sind wieder offen`;
}

/**
 *  LA DÉCISION. `erwartet` : le statut montré sur la carte. `status` : genehmigt, abgelehnt, storniert, eingereicht.
 *  Rend `{ ok, nachher, vorher, worte }` ou `{ ok:false, code, text }` ; une panne du réseau se lève (l'appelant la juge).
 */
export async function entscheideAbwesenheit({ id, status, grund = "", erwartet, drole, data, vorschlag = null }) {
  const alt = (await abwesenheitTor.liste()).find((x) => x && x.id === id);
  if (!alt) return nein("weg", ANTRAG_FEHLT_MELDUNG); if (alt.status !== erwartet) return nein("geaendert", ANTRAG_UEBERHOLT_MELDUNG);
  if (!darfAbwesenheitEntscheiden(drole, alt.typ)) return nein("recht", "Das entscheidet eine andere Abteilung.");
  if (ENTSCHEIDER[alt.typ] && (status === "genehmigt") !== (alt.status === "genehmigt")) { const zu = await monatsFrage({ von: alt.von, bis: alt.bis, drole, grund }); if (zu) return nein("monat_zu", zu.text); }
  const tor = await abwesenheitTor.entscheiden({ id, status, grund, vorschlag, schreibe: antraegeSchreiben }, { vorher: erwartet });
  if (tor.ueberholt || tor.fehlt) return nein("geaendert", tor.meldung);
  if (tor.rueckfrage) return nein("doppelt", `${ueberschneidungZeitraum(tor.konflikt)}: ${ueberschneidungWort(tor.konflikt)}. Es ist nichts geändert.`);
  if (!tor.ok) return nein("nicht_gespeichert", "Der Server hat die Änderung abgelehnt."); if (tor.unveraendert) return { ok: true, vorher: erwartet, nachher: alt, worte: [] };
  const vorher = tor.antrag || alt, nachher = tor.antraege.find((x) => x && x.id === id) || { ...alt, status }, m = mitschreiben();
  try {
    const w = await abwesenheitWirkung({ vorher, nachher, antraege: tor.antraege, data, akteur: akteurWort(drole), sage: m.sage, setMsgs: m.setMsgs, grund, nachricht: status !== "abgelehnt", korrektur: txt(grund) ? { rolle: drole, grund } : null, label: LABEL[alt.typ], schluessel: `${status}:${nachher.entschieden || ""}` });
    if (w.storno && w.storno.ok) m.sage(w.storno.satz.replace(/^Antrag storniert — /u, ""));
    if (status === "abgelehnt") await ablehnungMelden(alt, nachher, grund, data && data.stammdaten, m.setMsgs);
    if (status === "genehmigt" && alt.typ === "krank") { const s = await istOffen(nachher, data); if (s) m.sage(s); }
  } catch (e) { console.warn("[abwesenheit] Folgeschritte", e); m.sage("Gespeichert, aber die Folgeschritte sind nicht vollständig. Bitte prüf das Urlaubskonto"); }   // la décision est écrite : elle ne se dit pas « nicht ausgeführt »
  await logEreignis({ domaene: "antraege", aktion: `antrag_${status}`, vorher: alt.status, nachher: status, ...(grund ? { grund } : {}), ref: { antragId: alt.id, typ: alt.typ, name: alt.name, von: alt.von || null, bis: alt.bis || null }, dateien: alt.fileId ? [alt.fileId] : null }).catch((e) => console.warn("[antraege] Verlauf", e));
  await m.fertig(); return { ok: true, vorher: erwartet, nachher, worte: m.worte };
}

/** LA SAISIE du bureau (« telefonisch gemeldet ») : accordée tout de suite avec le droit de décider, sinon elle attend. Le même `id` deux fois : une seule ligne. */
export async function erfasseAbwesenheit({ id, typ, maId, name, von, bis, notiz = "", art = "", std = null, drole, data }) {
  if (!darfAbwesenheitErfassen(drole)) return nein("recht", "Das trägt eine andere Abteilung ein.");
  const sofort = darfAbwesenheitEntscheiden(drole, typ), jetzt = new Date().toISOString(), basis = `${tt("telefonisch gemeldet")} — ${tt("erfasst von")} ${DROLE_LABEL[drole] || drole}`;
  if (sofort) { const zu = await monatsFrage({ von, bis, drole, grund: notiz }); if (zu) return nein("monat_zu", zu.text); }
  const neu = { id, typ, name, status: sofort ? "genehmigt" : "eingereicht", erstellt: jetzt, von, bis, maId: maId || null, detail: notiz ? `${basis} · ${notiz}` : basis, quelle: "buero", ...(typ === "urlaub" && art ? { art } : {}), ...(ausfallMotiv({ typ, art }) ? { stundenProTag: +std || 8 } : {}), ...(sofort ? { entschieden: jetzt } : {}) };
  const tor = await abwesenheitTor.erfassen({ neu, schreibe: antraegeSchreiben });
  if (tor.datumFehler) return nein("datum", "Das Datum ist nicht gültig."); if (tor.konflikt) return nein("doppelt", `${ueberschneidungZeitraum(tor.konflikt)}: ${ueberschneidungWort(tor.konflikt)}.`);
  if (!tor.ok) return nein("nicht_gespeichert", "Der Server hat die Änderung abgelehnt."); if (tor.doppelt) return { ok: true, nachher: neu, worte: [] };
  await logEreignis({ domaene: "antraege", aktion: "antrag_telefonisch", nachher: neu.status, ref: { antragId: neu.id, typ, name, von, bis }, grund: basis }).catch((e) => console.warn("[antraege] Verlauf", e));
  const m = mitschreiben();
  try { await abwesenheitWirkung({ vorher: null, nachher: neu, antraege: tor.antraege, data, akteur: akteurWort(drole), sage: m.sage, setMsgs: m.setMsgs, herkunft: "telefon", label: ausfallMotiv(neu) || LABEL[typ] }); }
  catch (e) { console.warn("[antraege] Wirkung", e); m.sage("Gespeichert, aber die Folgeschritte sind nicht vollständig. Bitte prüf das Urlaubskonto"); }
  await m.fertig(); return { ok: true, nachher: neu, worte: m.worte };
}
/** Le jour d'une ligne du plan, pour qui lit `allEinsaetze`. */
export const einsatzTag = (e) => isoDay(dayDate(e.monday, e.tag)) || "";
