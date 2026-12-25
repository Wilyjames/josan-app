// JOSAN HANDELN 15 (A4, 24.12.2026, N3) — Fuhrpark : reprendre un véhicule, noter une panne, remettre un véhicule en service. Appelé par handelnRessourcen.js ; les portes sont celles des écrans.
import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js"; import { fahrzeugeImSatz, fahrzeugWort } from "../../../lib/assistent/fahrzeugImSatz.js";
import { txt, nein, maVon, rufNeu, RUECKNAHME, datumZahlen, tagLesen } from "../handelnBueroHilfe.js";
import { personenImSatz } from "../handelnEmpfaenger.js"; import { holen, frisch, schreiben, recht, GEAENDERT, oeffnen } from "./rsLesen.js";

export const FZ_TUER = Object.freeze({ WEG: "fahrzeugWegnehmen", PANNE: "panneEintragen", GANZ: "fahrzeugWiederDa", SPERREN: "fahrzeugSperren" });
const repo = async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository; const logik = () => import("../../fuhrpark/logic.js");
const nameVon = (o, id) => txt((maVon(o.welt).find((m) => txt(m.id) === txt(id)) || {}).name) || "Name fehlt";
/** Qui a le véhicule aujourd'hui : l'attribution datée, sinon la fiche. Une période fermée aujourd'hui par un retrait ne compte plus. */
export function halter(L, q, f, heute) { const z = L.mitarbeiterFuerFahrzeugAm((q.zuordnungen || []).filter((x) => x && !(x.bis && x.beendetAm)), f.id, heute); return z && txt(z.mitarbeiterId) ? { maId: txt(z.mitarbeiterId), z } : txt(f.mitarbeiterId) ? { maId: txt(f.mitarbeiterId), z: null } : null; }
export function autoIm(satz, l) { const f = fahrzeugeImSatz(satz, l); return f.length === 1 ? { f: f[0] } : { halt: f.length ? `Mehrere Fahrzeuge passen: ${f.slice(0, 5).map(fahrzeugWort).join(" · ")}. Nenn bitte das Kennzeichen.` : "Welches Fahrzeug? Nenn bitte das Kennzeichen oder den Namen aus der Fahrzeugliste." }; }
/** S2 25.12 : « Sperr den Wagen von Elif » : steht kein Fahrzeug im Satz, ist es das, das diese eine Person heute hat. Wily liest es selbst nach. */
export async function autoVon(o, q) {
  const alle = (q.fahrzeuge || []).filter((x) => x && !x.deletedAt), a = autoIm(o.satz, alle); if (!a.halt || fahrzeugeImSatz(o.satz, alle).length) return a; const P = personenImSatz(txt(o.satz).split(/:\s/u)[0], maVon(o.welt)); if (P.mehrdeutig.length || P.personen.length !== 1) return a;
  const L = await logik(), heute = berlinTag(o.jetzt), [p] = P.personen, l = alle.filter((f) => (halter(L, q, f, heute) || {}).maId === txt(p.maId)); return l.length === 1 ? { f: l[0] } : { halt: l.length ? `${p.name} hat heute mehrere Fahrzeuge: ${l.map(fahrzeugWort).join(" · ")}. Nenn bitte das Kennzeichen.` : `${p.name} hat heute kein Fahrzeug. Nenn bitte das Kennzeichen.` };
}
function kopfVon(L, o, q, f, heute) { const h = halter(L, q, f, heute); return [["Fahrzeug", fahrzeugWort(f)], ["Status", L.statusInfo(f.status).label], ["Fährt heute", h ? nameVon(o, h.maId) : "niemand"]]; }
export const offenePannen = (q, id) => (q.ereignisse || []).filter((e) => e && !e.deletedAt && e.typ === "panne" && e.fahrzeugId === id && e.panneStatus !== "erledigt" && e.status !== "erledigt");
const zu = (s) => ["werkstatt", "stillgelegt"].includes(s);

export async function wegnehmenLesen(o, { person }) {
  const p = person(o); if (p.halt || p.neu) return { halt: p.halt || p.neu }; const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, L = await logik(), heute = berlinTag(o.jetzt); const alle = q.fahrzeuge.filter((f) => f && !f.deletedAt); const genannt = fahrzeugeImSatz(o.satz, alle);
  if (!p.person && !genannt.length) return { halt: "Wem soll das Fahrzeug weggenommen werden? Sag bitte den Namen oder das Fahrzeug." };
  const da = (genannt.length ? genannt : alle).map((f) => ({ f, h: halter(L, q, f, heute) })).filter((x) => x.h && (!p.person || x.h.maId === txt(p.person.maId)));
  if (!da.length) return { halt: p.person ? `${p.person.name} hat heute ${genannt.length === 1 ? "dieses" : "kein"} Fahrzeug${genannt.length === 1 ? " nicht" : ""}.` : "Dieses Fahrzeug hat heute niemand." };
  if (da.length > 1) return { halt: "Welches Fahrzeug? Nenn bitte das Kennzeichen.", zeilen: da.slice(0, 8).map(({ f, h }) => [nameVon(o, h.maId), fahrzeugWort(f)]) };
  const [{ f, h }] = da, wer = nameVon(o, h.maId), bis = h.z && h.z.bis ? txt(h.z.bis).slice(0, 10) : "";
  return { zeilen: [["Fahrzeug", fahrzeugWort(f)], ["Bisher bei", wer], ...(bis ? [["Eingetragen bis", anzeigeTag(bis)]] : []), ["Ab jetzt", "bei niemandem"]], offen: [`${wer} bekommt eine Nachricht. Schlüssel und Protokoll holst du selbst zurück.`],
    schritt: { porte: FZ_TUER.WEG, args: { fahrzeugId: f.id, maId: h.maId, name: wer, zId: h.z ? h.z.id : null, zVon: h.z ? h.z.von : null, zBis: h.z ? h.z.bis || null : null, ...recht(o) }, text: `${fahrzeugWort(f)} bei ${wer} wegnehmen` } };
}

export async function kaputtLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, a = await autoVon(o, q); if (a.halt) return a; const { f } = a; const [L, { fahrzeugFrei }] = await Promise.all([logik(), import("../../fuhrpark/planBedarf.js")]); const heute = berlinTag(o.jetzt); const text = txt(o.sache || o.satz).replace(/[.!]+$/u, "");
  const frei = q.fahrzeuge.filter((x) => x && !x.deletedAt && x.id !== f.id && !zu(x.status) && !L.fahrzeugNutzungssperre(x, new Date(`${heute}T12:00:00`)) && fahrzeugFrei({ fahrzeug: x, zuordnungen: q.zuordnungen, von: heute, bis: heute }));
  const da = offenePannen(q, f.id); const zeilen = [...kopfVon(L, o, q, f, heute), ["Panne", text], ["Heute frei", frei.length ? frei.slice(0, 5).map(fahrzeugWort).join(" · ") : "kein anderes Fahrzeug"]];
  if (da.some((e) => txt(e.beschreibung) === text)) return { halt: "Diese Panne ist schon eingetragen.", zeilen };
  return { zeilen, offen: da.length ? [`Für dieses Fahrzeug ${da.length === 1 ? "ist schon eine Panne" : `sind schon ${da.length} Pannen`} offen. Es kommt eine dazu.`] : [], schritt: { porte: FZ_TUER.PANNE, args: { fahrzeugId: f.id, beschreibung: text, ruf: rufNeu(), ...recht(o) }, text: `Die Panne für ${fahrzeugWort(f)} eintragen` } };
}

export async function ganzLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, a = await autoVon(o, q); if (a.halt) return a; const { f } = a; const [L, G] = await Promise.all([logik(), import("../../fuhrpark/reparaturFreigabe.js")]); const heute = berlinTag(o.jetzt), da = offenePannen(q, f.id);
  const zeilen = [...kopfVon(L, o, q, f, heute), ["Offene Pannen", da.length ? String(da.length) : "keine"]]; if (!da.length && !zu(f.status)) return { halt: "Dieses Fahrzeug ist in der App schon verfügbar. Es ist nichts zu ändern.", zeilen };
  const sperre = da.map((e) => G.reparaturFreigabeFehler(e, { panneStatus: "erledigt", rolle: o.kontext.drole })).find(Boolean); if (sperre) return { zeilen, offen: [`${sperre}. Danach macht Wily den Rest.`], schritt: oeffnen("fzereignis", "Die Panne öffnen; dort wird die Reparatur freigegeben") };
  const tuev = L.fahrzeugNutzungssperre({ ...f, status: "verfuegbar" }, new Date(`${heute}T12:00:00`));
  return { zeilen: [...zeilen, ...(zu(f.status) ? [["Neuer Status", L.statusInfo("verfuegbar").label]] : [])], offen: [...(tuev ? [`${tuev} Fahren darf es noch nicht.`] : []), ...(da.some((e) => e.panneStatus === "freigegeben") ? ["Zurücknehmen lässt sich das nur im Fuhrpark, weil die Reparatur schon freigegeben war."] : [])],
    schritt: { porte: FZ_TUER.GANZ, args: { fahrzeugId: f.id, status: f.status || "verfuegbar", pannen: da.map((e) => ({ id: e.id, stand: e.panneStatus || "gemeldet" })), ...recht(o) }, text: [da.length ? (da.length === 1 ? "Die Panne abschließen" : `${da.length} Pannen abschließen`) : "", zu(f.status) ? `${fahrzeugWort(f)} auf „verfügbar“ setzen` : ""].filter(Boolean).join(" und ") } };
}

/** « Sperr den Bus 6 », « … bis Freitag », « … Bremse schleift » : das Fahrzeug steht dann auf Werkstatt oder stillgelegt, und niemand kann es bekommen. */
export async function sperrenLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, a = await autoVon(o, q); if (a.halt) return a; const { f } = a, L = await logik(), heute = berlinTag(o.jetzt), zeilen = kopfVon(L, o, q, f, heute), h = halter(L, q, f, heute);
  if (zu(f.status)) return { halt: `Dieses Fahrzeug ist schon gesperrt (${L.statusInfo(f.status).label}).`, zeilen, fertig: true }; const status = /still\s?ge?leg|abgemeldet|außer\s+betrieb/iu.test(o.satz) ? "stillgelegt" : "werkstatt", b = /\bbis\s+(?:einschließlich\s+)?(?:zum\s+)?(\S+)/iu.exec(datumZahlen(o.satz)), bis = b ? tagLesen(b[1].replace(/[,!]+$/u, ""), o.jetzt) : null;
  const grund = txt((/(?:[:,]\s+|\s)(?:weil|denn|wegen)\s+(\S.{2,})$/iu.exec(o.satz) || /:\s+(\S.{2,})$/u.exec(o.satz) || [])[1]).replace(/[.!]+$/u, ""), notiz = grund && !txt(f.notiz).includes(grund) ? { notizAlt: f.notiz || null, notizNeu: [txt(f.notiz), `Gesperrt: ${grund}`].filter(Boolean).join(" · ") } : {};
  return { zeilen: [...zeilen, ["Neuer Status", L.statusInfo(status).label], ...(grund ? [["Grund", grund]] : []), ...(bis ? [["Gesperrt bis", anzeigeTag(bis)], ["Wieder frei ab", anzeigeTag(berlinTagPlus(bis, 1))]] : [])], offen: ["Niemand kann es dann übernehmen.", ...(h ? [`${nameVon(o, h.maId)} hat es heute und braucht ein anderes.`] : []), bis ? `Von selbst geht es nicht wieder auf. Sag am ${anzeigeTag(bis)}: ${fahrzeugWort(f)} ist wieder da.` : `Zum Freigeben sag: ${fahrzeugWort(f)} ist wieder da.`],
    schritt: { porte: FZ_TUER.SPERREN, args: { fahrzeugId: f.id, alt: f.status || "verfuegbar", neu: status, ...notiz, ...recht(o) }, text: `${fahrzeugWort(f)} sperren` } };
}

const gleich = (a, b) => txt(a) === txt(b);
async function statusTausch({ fahrzeugId, neu: gesetzt, notizAlt, notizNeu, profil: rolle, schreibRechte } = {}, erwartet, neu) {
  const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); if ((f.status || "verfuegbar") !== erwartet) return nein("geaendert", GEAENDERT);
  return schreiben(async () => { await (await repo()).speichern({ ...f, status: neu, ...(notizNeu ? (neu === gesetzt ? { notiz: notizNeu } : txt(f.notiz) === notizNeu ? { notiz: notizAlt } : {}) : {}), vorher: f, rolle, schreibRechte }); return { ok: true, id: f.id }; });
}
export const fzTueren = () => ({
  [FZ_TUER.WEG]: async ({ fahrzeugId, maId, zId, zVon, zBis, profil: rolle, schreibRechte, von } = {}) => {
    const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); const heute = berlinTag(new Date()), h = halter(await logik(), q, f, heute);
    if (!h || h.maId !== maId || !gleich(h.z && h.z.id, zId) || !gleich(h.z && h.z.bis, zBis)) return nein("geaendert", GEAENDERT); const R = await repo(), grund = "Über Wily weggenommen", Re = { rolle, schreibRechte };
    return schreiben(async () => {
      if (!zBis) { await R.zuordnen({ fahrzeugId, mitarbeiterId: null, akteur: von, erwartetMaId: f.mitarbeiterId || null, grund, ...Re }); return { ok: true, art: "offen", zId }; }
      if (txt(zVon).slice(0, 10) >= heute) { await R.zuordnungPeriodeLoeschen({ id: zId, grund, ...Re }); return { ok: true, art: "geloescht", von: zVon, bis: zBis }; }
      await R.zuordnungPeriodeBearbeiten({ id: zId, bis: berlinTagPlus(heute, -1), ...Re }); return { ok: true, art: "gekuerzt", zId, bis: zBis };
    });
  },
  fahrzeugWegnehmenZurueck: async ({ fahrzeugId, maId, name, profil: rolle, schreibRechte, ergebnis, von } = {}) => {
    const g = ergebnis || {}; const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); const h = halter(await logik(), q, f, berlinTag(new Date())); if (h) return nein("geaendert", `Das Fahrzeug hat inzwischen ${h.maId === maId ? "wieder dieselbe Person" : "eine andere Person"}. Es wird nichts überschrieben.`);
    const R = await repo(), Re = { rolle, schreibRechte };
    return schreiben(async () => {
      if (g.art === "geloescht") await R.zuordnungPeriodeSpeichern({ fahrzeugId, mitarbeiterId: maId, mitarbeiterName: name, von: g.von, bis: g.bis, akteur: von, ...Re }); else if (g.art === "gekuerzt" || (g.art === "offen" && g.zId)) await R.zuordnungPeriodeBearbeiten({ id: g.zId, bis: g.art === "offen" ? "" : g.bis, ...Re });
      else await R.zuordnen({ fahrzeugId, mitarbeiterId: maId, mitarbeiterName: name, akteur: von, erwartetMaId: null, ...Re }); return { ok: true };
    });
  },
  [FZ_TUER.SPERREN]: (a) => statusTausch(a, a.alt, a.neu), fahrzeugSperrenZurueck: (a) => statusTausch(a, a.neu, a.alt),
  [FZ_TUER.PANNE]: async ({ fahrzeugId, beschreibung, ruf, von } = {}) => {
    const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr.");
    return schreiben(async () => { const e = await (await repo()).panneMelden({ fahrzeugId, maId: null, maName: von, beschreibung, fotoId: null, clientRequestId: ruf }); return { ok: true, id: e.id, status: f.status || "verfuegbar" }; });
  },
  panneEintragenZurueck: async ({ fahrzeugId, profil: rolle, schreibRechte, ergebnis } = {}) => {
    const g = ergebnis || {}; const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const e = q.ereignisse.find((x) => x && x.id === g.id); if (!e) return nein("weg", "Diese Panne ist nicht mehr eingetragen."); if ((e.panneStatus && e.panneStatus !== "gemeldet") || Number(e.kosten) > 0) return nein("begonnen", "Diese Panne wird schon bearbeitet. Sie bleibt stehen."); const R = await repo(), Re = { rolle, schreibRechte };
    return schreiben(async () => { await R.ereignisLoeschen({ id: e.id, grund: RUECKNAHME, ...Re }); const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId); if (f && f.status === "werkstatt" && f.panneWerkstatt && f.panneWerkstatt.panneId === e.id && g.status !== "werkstatt") await R.speichern({ ...f, status: g.status, vorher: f, ...Re }); return { ok: true }; });
  },
  [FZ_TUER.GANZ]: async ({ fahrzeugId, status, pannen = [], profil: rolle, schreibRechte, von } = {}) => {
    const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); const da = offenePannen(q, fahrzeugId);
    if ((f.status || "verfuegbar") !== status || da.length !== pannen.length || !pannen.every((p) => da.some((e) => e.id === p.id && (e.panneStatus || "gemeldet") === p.stand))) return nein("geaendert", GEAENDERT); const R = await repo(), Re = { rolle, schreibRechte }; const fertig = [];
    const r = await schreiben(async () => { for (const p of pannen) { await R.panneStatusSetzen(p.id, { panneStatus: "erledigt", akteur: von, ...Re }); fertig.push(p); } const jetzt = (await R.uebersicht()).fahrzeuge.find((x) => x.id === fahrzeugId); if (zu(jetzt.status)) await R.speichern({ ...jetzt, status: "verfuegbar", vorher: jetzt, ...Re }); return { ok: true }; });
    return { ...r, pannen: fertig, status, ...(r.ok ? {} : { teil: fertig.length > 0 }) };
  },
  fahrzeugWiederDaZurueck: async ({ fahrzeugId, profil: rolle, schreibRechte, ergebnis, von } = {}) => {
    const g = ergebnis || {}; const { q, zu: fehlt } = await frisch("rsFuhrpark"); if (fehlt) return fehlt; const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); const l = (g.pannen || []).map((p) => ({ p, e: q.ereignisse.find((x) => x && x.id === p.id) }));
    if (l.some(({ p }) => p.stand === "freigegeben")) return nein("freigabe", "Die Reparatur war freigegeben. Das nimmst du bitte im Fuhrpark zurück."); if (l.some(({ e }) => !e || e.panneStatus !== "erledigt") || offenePannen(q, fahrzeugId).length) return nein("geaendert", "Am Fahrzeug hat sich inzwischen etwas geändert. Es wird nichts überschrieben."); const R = await repo(), Re = { rolle, schreibRechte };
    return schreiben(async () => { for (const { p, e } of l) await R.panneStatusSetzen(p.id, { panneStatus: p.stand, ...(e.kosten == null ? {} : { kosten: e.kosten }), akteur: von, ...Re }); const jetzt = (await R.uebersicht()).fahrzeuge.find((x) => x.id === fahrzeugId); if ((jetzt.status || "verfuegbar") !== g.status) await R.speichern({ ...jetzt, status: g.status, vorher: jetzt, ...Re }); return { ok: true }; });
  },
});
