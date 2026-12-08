// ============================================================
//  08.11.2026 · KOMM-DESIGN-9 — B4 « Postfach › Aktionen » sur le serveur de B.ks2 (20261108270100, contrat POSTFACH
//  de _vertrag.js) avec les surcharges « p_ma » de 20261108270700 (contrat POSTFACH_MA, posé au staging : coord/komm-serveur-2 d87177b967) (A : la personne est désignée par « ma:<mitarbeiter_id> »,
//  résolue CÔTÉ SERVEUR avec les mêmes gardes ; le client ne connaît jamais le profil).
//  Ce qui est branché : le Check-in-Protokoll, la correction À QUATRE YEUX (une correction est un VORSCHLAG ; un Prüfer
//  l'übernimmt ou la verwirft ; la valeur affichée = la dernière übernommen), les Schulungen (zuweisen / archivieren).
//  Gardes : Nur-Ansicht → rien n'est lu ni écrit (kommServer.nurAnsicht). Monde « komm » (DEV) : le seed, en mémoire, AUCUN appel.
//  Lecture : null quand le serveur refuse ou manque ; écriture : lève (l'écran dit l'échec, message du serveur).
// ============================================================
import { kommWelt } from "../../../lib/demo/kommWelt.js";
import { berlinTeile, berlinInstant } from "../../../lib/dates.js";
import { nurAnsicht } from "../kommServer.js"; import { schulungZuweisungGlockeAn, schulungZugewiesenLaeuten } from "./schulungZuweisungGlocke.js";   // M8 nuit 21.11 · n°105 (clé AUS)

/** Les RPC et le nom de l'argument « personne » (270700). UN seul endroit à ajuster si B nomme autrement. */
export const B4 = Object.freeze({
  PERSON: "p_ma",
  PROTOKOLL: "team_checkin_protokoll", KORRIGIEREN: "team_checkin_korrigieren",
  PRUEFUNG_OFFEN: "team_checkin_pruefung_offen", ENTSCHEIDEN: "team_checkin_pruefung_entscheiden",
  SCHULUNG_ZUWEISEN: "team_schulung_zuweisen", SCHULUNG_ARCHIVIEREN: "team_schulung_archivieren", SCHULUNGEN: "team_schulungen_lesen",
});
export const KORREKTUR_FELDER = Object.freeze([["vor_ort", "Vor Ort"], ["unterwegs", "Unterwegs"], ["feierabend", "Feierabend"]]);
const FELD_SPALTE = { unterwegs: "unterwegsAm", vor_ort: "vorOrtAm", feierabend: "feierabendAm" };

/** « ma:<mitarbeiter_id> » ; sans id, null (pas d'action possible). */
export const maSchluessel = (maId) => { const s = String(maId || "").trim(); return s ? "ma:" + s : null; };
const neueId = (p) => p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Nicht gespeichert");
  return data;
};
const lesen = async (name, args) => { try { return await rpc(name, args); } catch (e) { console.warn("[komm] " + name, e); return null; } };

// ---- monde komm : une copie du seed, les gestes de la séance y vivent ----
let demo = null;
const D = (kw) => { if (!demo) demo = JSON.parse(JSON.stringify(kw.postfachAktionen || { protokoll: {}, pruefung: [], schulungen: [] })); return demo; };
export const _demoVergessen = () => { demo = null; };
const DU = "Du";

export const postfachAktionen = {
  /** PROTOKOLL_ZEILE[] de la personne (31 jours), ou null. */
  protokoll: async (maId, o) => {
    const ma = maSchluessel(maId); if (!ma || nurAnsicht(o)) return null;
    const kw = kommWelt(); if (kw) return JSON.parse(JSON.stringify(D(kw).protokoll[maId] || []));
    const r = await lesen(B4.PROTOKOLL, { [B4.PERSON]: ma, p_seit: null }); return Array.isArray(r) ? r : null;
  },
  /** Propose une correction (VORSCHLAG) : p_neu = la date du check-in à l'heure donnée. Grund obligatoire. */
  korrigieren: async (maId, { ref, feld, neu, grund }, o) => {
    const ma = maSchluessel(maId); if (!ma || nurAnsicht(o)) return null;
    if (!FELD_SPALTE[feld]) throw new Error("Feld unbekannt");
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    if (!neu || Number.isNaN(new Date(neu).getTime())) throw new Error("Bitte eine Uhrzeit angeben");
    const id = neueId("korr");
    const kw = kommWelt();
    if (kw) {
      const d = D(kw); const z = (d.protokoll[maId] || []).find((x) => x.ref === ref); if (!z) throw new Error("Check-in nicht gefunden");
      const alt = z[FELD_SPALTE[feld]] || null;
      z.vorschlag = { ...(z.vorschlag || {}), [feld]: { korrektur: id, neu, wer: DU, am: new Date().toISOString() } };
      d.pruefung.unshift({ korrektur: id, ref, feld, alt, neu, grund: String(grund).trim(), wer: DU, am: new Date().toISOString(), ma_name: z.ma_name || "", maId, status: "offen", entschieden_am: null, entschieden_von: null, notiz: null });
      return { id, neu: true, zeile: JSON.parse(JSON.stringify(z)) };
    }
    return rpc(B4.KORRIGIEREN, { p_id: id, [B4.PERSON]: ma, p_ref: ref, p_feld: feld, p_neu: neu, p_grund: String(grund).trim() });
  },
  /** PRUEFUNG_ZEILE[] « zu prüfen » (offen), ou null. */
  pruefungOffen: async (o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt(); if (kw) return JSON.parse(JSON.stringify(D(kw).pruefung.filter((p) => p.status === "offen")));
    const r = await lesen(B4.PRUEFUNG_OFFEN, { p_alle: false }); return Array.isArray(r) ? r : null;
  },
  /** übernommen | verworfen. Jamais par l'auteur de la correction (le serveur : 42501 ; la démo dit pareil). */
  entscheiden: async (korrektur, ergebnis, notiz = null, o) => {
    if (nurAnsicht(o)) return null;
    if (!["uebernommen", "verworfen"].includes(ergebnis)) throw new Error("Ergebnis unbekannt");
    const kw = kommWelt();
    if (kw) {
      const d = D(kw); const p = d.pruefung.find((x) => x.korrektur === korrektur && x.status === "offen"); if (!p) throw new Error("Korrektur nicht offen");
      if (p.wer === DU) throw new Error("Eine eigene Korrektur prüft ein anderer Prüfer.");
      p.status = ergebnis; p.entschieden_von = DU; p.entschieden_am = new Date().toISOString(); p.notiz = notiz;
      const z = (d.protokoll[p.maId] || []).find((x) => x.ref === p.ref);
      if (z) {
        if (z.vorschlag) z.vorschlag[p.feld] = null;
        if (ergebnis === "uebernommen") { z[FELD_SPALTE[p.feld]] = p.neu; z.korrigiert = true; }
        z.korrekturen = (z.korrekturen || []).concat({ id: korrektur, feld: p.feld, alt: p.alt, neu: p.neu, grund: p.grund, wer: p.wer, am: p.am, pruefung: ergebnis });
      }
      return { korrektur, ergebnis, neu: p.neu, am: p.entschieden_am };
    }
    return rpc(B4.ENTSCHEIDEN, { p_korrektur: korrektur, p_ergebnis: ergebnis, p_notiz: notiz });
  },
  /** SCHULUNG_VERWALTUNG[] de la personne (non archivées), ou null. */
  schulungen: async (maId, o) => {
    if (!maSchluessel(maId) || nurAnsicht(o)) return null;
    const kw = kommWelt(); if (kw) return JSON.parse(JSON.stringify(D(kw).schulungen.filter((s) => s.mitarbeiter_id === maId && !s.archiviert_am)));
    const r = await lesen(B4.SCHULUNGEN, { [B4.PERSON]: maSchluessel(maId) });   // 270700 : team_schulungen_lesen(p_ma text) — la Dispo y voit aussi l'archive
    return Array.isArray(r) ? r.filter((s) => s && !s.archiviert_am) : null;
  },
  schulungZuweisen: async (maId, { thema, datum = null, notiz = null }, o) => {
    const ma = maSchluessel(maId); if (!ma || nurAnsicht(o)) return null;
    if (!String(thema || "").trim()) throw new Error("Bitte ein Thema eingeben");
    const id = neueId("schul");
    const kw = kommWelt();
    if (kw) { D(kw).schulungen.unshift({ id, mitarbeiter_id: maId, ma_name: "", thema: String(thema).trim(), datum: datum || null, notiz: notiz || null, am: new Date().toISOString(), archiviert_am: null, von_name: DU }); return { id, neu: true }; }
    const r = rpc(B4.SCHULUNG_ZUWEISEN, { p_id: id, [B4.PERSON]: ma, p_thema: String(thema).trim(), p_datum: datum || null, p_notiz: notiz || null }); if (schulungZuweisungGlockeAn()) void r.then(() => schulungZugewiesenLaeuten(maId, { schulId: id, thema, datumText: schulDatum(datum || "") }), () => {}); return r;   // M8 nuit 21.11 · n°105 : sous la clé schulung:zuweisung_glocke_1121 (AUS), la cloche part après le OUI du serveur, sans être attendue
  },
  schulungArchivieren: async (id, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) { const s = D(kw).schulungen.find((x) => x.id === id); if (!s) throw new Error("Schulung nicht gefunden"); s.archiviert_am = new Date().toISOString(); return { id, archiviert_am: s.archiviert_am }; }
    return rpc(B4.SCHULUNG_ARCHIVIEREN, { p_id: id });
  },
};

// AUDIT-FIX modB 08.12 (B10) : l'heure MURALE de Berlin (lib/dates.js berlinTeile / berlinInstant), jamais celle de l'appareil.
const zw = (n) => String(n).padStart(2, "0");
const uhrzeit = (iso) => { if (!iso) return "–"; const t = berlinTeile(new Date(iso)); return !t ? "–" : zw(t.stunde) + ":" + zw(t.minute); };
const tag = (iso) => { const t = berlinTeile(new Date(iso || "")); return !t ? "" : ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][new Date(Date.UTC(t.jahr, t.monat - 1, t.tag)).getUTCDay()] + ", " + zw(t.tag) + "." + zw(t.monat) + "."; };
/** Une ligne du protocole : « BS-014 · Fr., 06.11. » puis « Unterwegs 06:40 · Vor Ort 07:24 · Feierabend 16:02 » ;
 *  les valeurs sont les EFFECTIVES (dernière übernommen) ; un Vorschlag ouvert se dit à part, il ne remplace rien. */
export function protokollZeile(z) {
  const werte = KORREKTUR_FELDER.map(([f, l]) => l + " " + uhrzeit(z && z[FELD_SPALTE[f]])).join(" · ");
  const offen = KORREKTUR_FELDER.filter(([f]) => z && z.vorschlag && z.vorschlag[f]).map(([f, l]) => l + " → " + uhrzeit(z.vorschlag[f].neu));
  return { ref: z && z.ref, titel: [z && z.baustelle, tag(z && (z.startAm || z.vorOrtAm || z.unterwegsAm))].filter(Boolean).join(" · "),
    werte, korrigiert: !!(z && z.korrigiert), vorschlag: offen.length ? "Vorschlag zur Prüfung: " + offen.join(", ") : "" };
}
/** La valeur ISO de « p_neu » : l'heure « HH:MM » saisie, au jour le plus proche de la valeur actuelle du champ corrigé (11.11, audit D7 : une équipe de nuit finit le lendemain) ; sans champ : le jour du check-in. */
export function neuAm(z, hhmm, feld = "") {
  const basis = new Date((z && (z.startAm || z.vorOrtAm || z.unterwegsAm)) || "");
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ""));
  if (Number.isNaN(basis.getTime()) || !m) return null;
  const b = berlinTeile(basis);   // AUDIT-FIX modB 08.12 (B10) : le jour et l'heure saisis sont ceux de BERLIN (avant : l'appareil)
  const ref = new Date((z && FELD_SPALTE[feld] && z[FELD_SPALTE[feld]]) || basis).getTime(), am = (n) => berlinInstant(b.jahr, b.monat, b.tag + n, Number(m[1]), Number(m[2]), 0, 0);
  return (FELD_SPALTE[feld] && !Number.isNaN(ref) ? [-1, 0, 1] : [0]).map(am).sort((a, b) => Math.abs(a - ref) - Math.abs(b - ref))[0].toISOString();
}
export { uhrzeit as aktionUhr }; /** 11.11 (audit D8) : l'heure actuelle du champ choisi, pour préremplir le formulaire ; vide si le champ n'a pas de valeur (jamais « – »). */ export const korrekturVorgabe = (z, feld) => uhrzeit(z && z[FELD_SPALTE[feld]]).replace("–", "");

/** KOMM-11 · inventaire 38 : la date d'une Schulung se lit « Do., 12.11.2026 » (comme DatumFeld), jamais en ISO brut.
 *  ISO lue à midi local (pas de recul d'un jour à l'ouest) ; illisible → la valeur telle quelle. */
export function schulDatum(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return iso || "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return isNaN(d) ? iso : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

// 09.11 · KOMM-12 : les écrans de prod d'un Mitarbeiter proposés dans « Aktionen » (PostfachAktionen.jsx), si le profil y a accès.
export const SCHNELL = Object.freeze([
  ["plan", "cal", "Einsätze im Plan"], ["abwesenheiten", "sun", "Abwesenheiten"], ["stamm", "person", "Stammdaten"],
  ["ln", "doc", "Leistungsnachweise"], ["dokumente", "clip", "Dokumente"], ["schulungen", "shield", "Schulungen"],
]);
