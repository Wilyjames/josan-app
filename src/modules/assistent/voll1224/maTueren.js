// ============================================================
//  JOSAN HANDELN 12 (24.12.2026) — LES PORTES DU MITARBEITER : celles que ses écrans utilisent déjà, avec leurs juges, leurs cloches et leur
//  Verlauf. `K` vient du montage de Josan dans l'app du Mitarbeiter (App.jsx, `tueren.maKern`) : { name, me, nurLesen, data, submit, setIst, setConf, material }.
//  Tout se charge au « Ja » ; clé éteinte, rien n'est appelé. Chaque aller a son retour (widerruf1224/ma.js), sauf l'envoi d'un Tankbeleg.
// ============================================================
import { nein, RUECKNAHME, txt } from "../handelnBueroHilfe.js";
import { meine } from "./ma.js"; import { ma2Tueren } from "./ma2Tueren.js"; import { ma3Tueren } from "./ma3Tueren.js"; import { ma4Tueren, wortAnsBuero } from "./ma4Tueren.js"; import { ma9Tueren } from "./ma9.js"; import { ma5Tueren } from "./ma5Tueren.js"; import { ma6Tueren } from "./ma6Tueren.js";

const ZU = nein("nur_lesen", "Du siehst hier die App einer anderen Person. Wily schreibt in dieser Ansicht nichts.");
const WEG = nein("schicht_weg", "Diese Schicht steht nicht mehr so in deinem Plan. Es ist nichts gesendet.");
const melden = (fn) => Promise.resolve().then(fn).catch((e) => console.warn("[josan] ma", e));

export function maTueren(K) {
  const M = () => ({ weeks: (K.data && K.data.weeks) || null, name: K.name, maId: K.me && K.me.id });
  const finde = (a) => (meine(M()) || []).find((x) => x.week.tag === a.weekTag && x.e.id === a.sid) || null;
  const tuer = (fn) => async (a = {}) => (K.nurLesen ? ZU : fn(a));

  // ---- la réponse à une Schicht : la commande de la carte (befehle.js), puis la projection d'hier et la relecture ----
  const antwort = async (a, status, grund = null) => {
    const x = finde(a); if (!x) return WEG; const [{ schichtBestaetigen, antwortProjektion }, { wKey }, { queryClient }] = await Promise.all([import("../../bestaetigung/befehle.js"), import("../../bestaetigung/logic.js"), import("../../../data/queryClient.js")]);
    const { auswirkungen } = await schichtBestaetigen({ week: x.week, einsatz: x.e, name: x.e.name, status, grund });
    const p = antwortProjektion(auswirkungen, x.e); if (p && K.setConf) { const k = wKey(x.week.tag, p[1] || K.name); K.setConf((alt) => { const c = alt || {}; if (p[0]) return c[k] ? c : { ...c, [k]: new Date().toISOString() }; if (!c[k]) return c; const n = { ...c }; delete n[k]; return n; }); }
    await queryClient.invalidateQueries({ queryKey: ["bestaetigung", x.week.tag] });
    // MA-1 24.12 : « Ausgeführt » erst, wenn die Antwort wieder gelesen ist und so dasteht
    const { MA_LESEN } = await import("./ma.js"), lies = () => MA_LESEN.maBestaetigung([x.week]).catch(() => null), da = (await lies()) || (await new Promise((r) => { setTimeout(r, 1200); }).then(lies));
    if (!da) return nein("nicht_nachgelesen", "Deine Antwort ist abgeschickt, ich konnte sie aber noch nicht im Plan nachlesen. Schau bitte gleich auf die Schicht.");
    return ((da.get(x.week.tag) || new Map()).get(x.e.id) || {}).st === status ? { ok: true } : nein("nicht_da", "Deine Antwort steht noch nicht im Plan. Bitte öffne die Schicht und antworte dort.");
  };

  // ---- les heures réelles : ce que `saveIst` (MaPlan) écrit, après les mêmes contrôles ----
  const istSchreiben = async (x, wert) => {
    const { rueckmeldung } = await import("../../../lib/ehrlicheRueckmeldung.js"); const r = await rueckmeldung(K.setIst((p) => { const n = { ...(p || {}) }; if (wert) n[x.e.id] = wert; else delete n[x.e.id]; return n; }), "state:ist");
    return r && !r.ok ? nein("nicht_gespeichert", "Deine Arbeitszeit (Ist-Zeit) ist nicht gespeichert. Bitte versuch es gleich noch einmal.") : null;
  };
  const ist = async (a) => {
    const x = finde(a); if (!x) return WEG; const [{ istMeldung }, { logEreignis }, { notificationsRepository }, D, { netMinutes }] = await Promise.all([import("../../durchfuehrung/differenz.js"), import("../../../lib/verlauf.js"), import("../../notifications/repository.js"), import("../../../lib/dates.js"), import("../../../lib/lohn.js")]);
    const datum = D.dayDate(x.week.monday, x.e.tag); const m = istMeldung({ vorher: a.alt || null, plan: { von: x.e.von, bis: x.e.bis }, ist: { von: a.ab, bis: a.bis }, datum }); if (!m.neu) return { ok: true, vorher: a.alt || null };
    const weg = await istSchreiben(x, { von: a.ab, bis: a.bis, st: "offen", ts: new Date().toISOString(), plan: x.e.net, ...(K.me && K.me.id ? { maId: K.me.id } : {}), name: K.name }); if (weg) return weg;
    melden(() => logEreignis({ domaene: "durchfuehrung", aktion: "ist_gemeldet", akteur: K.name, vorher: m.vorherText, nachher: m.nachherText, ref: { tag: x.week.tag, bi: x.e.block, d: x.e.tag, schichtDatum: x.tag, baustelle: x.e.baustelle || null, name: K.name }, details: { was: "ist_zeit", st: "offen", differenz: m.abw ? m.abw.text : null } }));
    const t = K.data && K.data.stammdaten && K.data.stammdaten.istToleranz, tol = t === "" || t == null || isNaN(+t) ? 15 : +t;
    if (Math.abs(netMinutes(a.ab, a.bis, datum) - x.e.net) > tol) melden(() => notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "ist_abweichung", prioritaet: "wichtig", id: `ist-abweichung:${x.e.id}`, titel: "Abweichung Ist/Soll", text: `${K.name} · ${x.e.baustelle || "—"}${m.abw ? ` · ${m.abw.text}` : ""}`, ziel: { view: "durchfuehrung" } }));
    return { ok: true, vorher: a.alt || null };
  };
  const istZurueck = async (a) => {
    const x = finde(a); if (!x) return WEG; const alt = (a.ergebnis && a.ergebnis.vorher) || a.alt || null; const { logEreignis } = await import("../../../lib/verlauf.js");
    //  War die alte Zeit schon geprüft, setzt die Datenbank dieses Wort nur für die Einsatzleitung : dann steht die alte ZEIT wieder da und wartet auf ihre Prüfung.
    const warGeprueft = !!(alt && alt.von && alt.st && alt.st !== "offen"), wieder = warGeprueft ? { von: alt.von, bis: alt.bis, st: "offen", ts: new Date().toISOString(), ...(alt.plan === undefined ? {} : { plan: alt.plan }), ...(K.me && K.me.id ? { maId: K.me.id } : {}), name: K.name } : alt;
    let geprueft = false; const { rueckmeldung } = await import("../../../lib/ehrlicheRueckmeldung.js");
    const r = await rueckmeldung(K.setIst((p) => { const da = (p || {})[x.e.id]; if (!da || da.von !== a.ab || da.bis !== a.bis || (da.st && da.st !== "offen")) { geprueft = true; return p || {}; } const n = { ...p }; if (alt) n[x.e.id] = wieder; else delete n[x.e.id]; return n; }), "state:ist");
    if (geprueft) return nein("schon_geprueft", "Die Einsatzleitung hat diese Zeit schon geprüft oder geändert. Sprich bitte mit ihr."); if (r && !r.ok) return nein("nicht_gespeichert", "Deine Arbeitszeit (Ist-Zeit) steht noch so da, wie du sie gemeldet hast. Bitte versuch es gleich noch einmal.");
    melden(() => logEreignis({ domaene: "durchfuehrung", aktion: "ist_gemeldet", akteur: K.name, vorher: `${a.ab}–${a.bis}`, nachher: alt && alt.von ? `${alt.von}–${alt.bis}` : "offen", grund: RUECKNAHME, ref: { tag: x.week.tag, bi: x.e.block, d: x.e.tag, schichtDatum: x.tag, baustelle: x.e.baustelle || null, name: K.name }, details: { was: "ist_zeit" } })); return { ok: true, ...(warGeprueft ? { hinweis: `Deine alte Zeit (${alt.von} bis ${alt.bis}) steht wieder da. Die Einsatzleitung prüft sie noch einmal.` } : {}) };
  };

  // ---- congé, maladie : `submit` de l'app (garde, chevauchement, journal, cloches) ----
  const antrag = async (a) => {
    const id = `a${a.ruf}`; const krank = a.typ === "krank"; const detail = krank ? `Krank ${a.ab}${a.bis !== a.ab ? ` – ${a.bis}` : ""}${a.text ? ` · ${a.text}` : ""}` : `Urlaub${a.text ? ` – ${a.text}` : ""}`;
    const r = await K.submit(a.typ, { entwurfId: id, erstellt: new Date().toISOString(), von: a.ab, bis: a.bis, ...(krank ? {} : { art: "Urlaub" }), detail }); return r && r.ok ? { ok: true, id } : nein("nicht_gesendet", txt(r && r.fehler) || "Der Antrag ist nicht gesendet.");
  };
  const antragZurueck = async (a) => {
    const [{ abwesenheitTor, zeilenSchreiber }, { rueckzugMelden }, { notificationsRepository }] = await Promise.all([import("../../abwesenheit/repository.js"), import("../../abwesenheit/rueckzugGlocke.js"), import("../../notifications/repository.js")]); const id = (a.ergebnis && a.ergebnis.id) || `a${a.ruf}`;
    const r = await abwesenheitTor.zurueckziehen({ id, wer: K.name, grund: RUECKNAHME, schreibe: zeilenSchreiber(id), maId: (K.me && K.me.id) || null });
    if (!r.ok) return nein("nicht_zurueck", r.entschieden ? "Über diesen Antrag ist schon entschieden. Bitte sprich mit der Verwaltung." : r.monatZu || (r.aus ? "Zurückziehen geht in der App noch nicht. Bitte ruf das Büro an." : "Der Antrag ist nicht zurückgezogen. Bitte öffne ihn unter Anträge.")); if (!r.unveraendert) melden(() => rueckzugMelden(r.antrag, { repo: notificationsRepository })); return { ok: true };
  };

  // ---- l'écart : le registre de la qualité ; son retour est un second mot dans le même dossier ----
  const abweichung = async (a, zurueck = false) => {
    const [{ nichtkonformitaetenRepository: R, NK_QK }, { queryClient }] = await Promise.all([import("../../../lib/audit/nichtkonformitaeten.js"), import("../../../data/queryClient.js")]);
    const r = await R.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: a.ort, bezeichnung: a.ort }, titel: a.titel, beschreibung: zurueck ? `Die meldende Person nimmt ihre Meldung zurück (Vorfall am ${a.tag}).` : [a.beschreibung, `Vorfall am ${a.tag}`].filter(Boolean).join("\n"), von: K.name, drole: "mitarbeiter" });
    if (r && r.refus) return { ok: false, refus: r.refus }; await queryClient.invalidateQueries({ queryKey: NK_QK }); return { ok: true, id: r && r.nichtkonformitaet && r.nichtkonformitaet.id };
  };

  // ---- le ticket : le choix de la photo est un second geste de la personne, puis la porte de la feuille Kraftstoff ----
  const beleg = async (a) => {
    const [{ frage }, { dateienVorbereiten }, { saveFile }, { uid }, { kraftstoffRepository }, { erkenneDateien }, { queryClient }] = await Promise.all([import("../../../lib/frage.js"), import("../../kraftstoff/belegAuswahl.js"), import("../../../lib/files.js"), import("../../../lib/format.js"), import("../../kraftstoff/repository.js"), import("../../kraftstoff/ocr.js"), import("../../../data/queryClient.js")]);
    let neue, ids; if (a.fotos) { const { getFile } = await import("../../../lib/files.js"); ids = a.fotos.ids; neue = (await Promise.all(ids.map((x) => getFile(x).catch(() => null)))).filter(Boolean); if (!neue.length) return nein("foto_weg", "Das Foto ist nicht mehr auf dem Telefon. Bitte wähle es noch einmal aus."); } else {
    const j = await frage({ titel: "Tankbeleg", text: "Wähle jetzt das Foto oder die PDF aus.", okLabel: "Foto auswählen", gefahr: false }); if (!j || j.ok === false) return nein("abgebrochen", "Kein Beleg ausgewählt. Es ist nichts gesendet.");
    const dateien = await (K.dateiWaehlen || dateiWaehlen)(); if (!dateien.length) return nein("abgebrochen", "Kein Beleg ausgewählt. Es ist nichts gesendet."); const v = await dateienVorbereiten(dateien); neue = v.neue;
    if (v.abgelehnt.length || !neue.length) return nein("datei", "Diese Datei lässt sich nicht lesen. Es ist nichts gesendet."); ids = neue.map(() => uid()); for (let i = 0; i < ids.length; i += 1) await saveFile(ids[i], neue[i]); }
    const o = await erkenneDateien(neue).catch(() => ({ summe: null, tickets: [], nichtGelesen: [] }));
    await kraftstoffRepository.belegEinreichen({ maId: K.me && K.me.id, transaktionId: a.transaktionId, dateiId: ids[0], dateiIds: ids.slice(1), belegBetrag: a.betrag, ocrBetrag: o.summe, ocrTickets: o.tickets, ocrNichtGelesen: o.nichtGelesen || [], baustellen: a.baustellen || [], trajektReal: "", kmStand: "", clientRequestId: `beleg-${ids[0]}` });
    await queryClient.invalidateQueries({ queryKey: ["kraftstoff"] }); return { ok: true };
  };

  return {
    ...ma3Tueren(K, tuer, finde, WEG), ...ma4Tueren(K, tuer, finde, WEG, antwort), ...ma5Tueren(K, tuer, dateiWaehlen), ...ma6Tueren(K, tuer, finde, WEG, dateiWaehlen, { antragZurueck, wort: wortAnsBuero(K) }), ...ma9Tueren(K, tuer, nein), maSchichtBestaetigen: tuer((a) => antwort(a, "bestaetigt")), maSchichtUnsicher: tuer((a) => antwort(a, "pendeln", RUECKNAHME)),
    maIstZeit: tuer(ist), maIstZeitZurueck: tuer(istZurueck), maAntragSenden: tuer(antrag), maAntragZurueck: tuer(antragZurueck),
    maMaterialFehlt: tuer(async (a) => { const r = await K.material.nichtErhaltenMelden({ sid: a.sid, weekTag: a.weekTag, block: a.block, tag: a.tag, datum: a.datum, beginn: a.beginn, baustelle: a.baustelle, artikel: a.artikel, artikelId: a.artikelId, menge: a.menge, person: K.name, wer: K.name, rolle: "mitarbeiter" }); return { ok: true, id: r && r.id, schon: !!(r && r.wiederholt) }; }),
    maMaterialFehltZurueck: tuer(async (a) => { const e = a.ergebnis || {}; if (!e.id) return nein("unbekannt", "Diese Meldung findet Wily nicht mehr."); if (e.schon) return nein("schon_da", "Diese Meldung stand schon vorher da. Wily nimmt sie nicht zurück."); try { await K.material.nichtErhaltenZuruecknehmen(e.id, RUECKNAHME, K.name, { rolle: "mitarbeiter", nurOffen: true }); } catch (x) { if (/inzwischen ausgegeben/.test(txt(x && x.message))) return nein("schon_bearbeitet", `${txt(x.message)}.`); throw x; } return { ok: true }; }),
    maAbweichung: tuer((a) => abweichung(a)), maAbweichungZurueck: tuer((a) => abweichung(a, true)), maTankbeleg: tuer(beleg), ...ma2Tueren(K, tuer),
    logEreignis: async (e) => { if (K.nurLesen) throw new Error("nur lesen"); const { logEreignis } = await import("../../../lib/verlauf.js"); return logEreignis(e); },   // la trace promise sur la carte (« Den Vorgang im Verlauf eintragen »)
  };
}

/** Le sélecteur de fichiers du téléphone ; [] si la personne ferme sans choisir. */
function dateiWaehlen() {
  return new Promise((fertig) => {
    const el = document.createElement("input"); el.type = "file"; el.multiple = true; el.accept = "image/*,application/pdf"; el.style.display = "none"; let aus = false; const ende = (l) => { if (aus) return; aus = true; el.remove(); fertig(l); };
    el.addEventListener("change", () => ende([...(el.files || [])])); el.addEventListener("cancel", () => ende([])); document.body.appendChild(el); el.click();
  });
}
