// ============================================================
//  08.11.2026 · KOMM-DESIGN-3 — les RPC Team de la Disposition POSÉES EN STAGING
//  (coord/hotfix-accueil 3b406fa50c) : l'épinglé (20261108240000) et les Termine
//  (20261108240400). Décision de A : option (a), on branche affichage ET gestes.
//
//  Lecture : rend `null` quand le serveur refuse ou que la migration manque —
//  l'écran n'affiche alors RIEN (pas de démo, pas de remplacement). Écriture :
//  lève, l'écran dit l'échec (« Nicht gespeichert »). Aucune écriture de secours.
//  Le monde « komm » (DEV, ?welt=komm) répond à la place du serveur.
// ============================================================
import { kommWelt } from "../../lib/demo/kommWelt.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { teamBuendelEinbauen } from "./teamBuendel.js";

// 11.11 · M3.perf-team : les lectures de l'ouverture Team partent en UNE requête (team_buendel_lesen) quand read_from["lesen:team_buendel"]
// est allumé ; éteint, rien ne change. Posé dès que l'écran Team est chargé (hors bancs unitaires).
if (import.meta.env?.MODE !== "test") teamBuendelEinbauen();

/** Le fil « Ganzes Team » côté serveur (`_dispo_chat_faden_form`). */
export const FADEN_GRUPPE = "dispo:gruppe";

const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const f = new Error(error.message || "Team nicht erreichbar"); if (error.code) f.code = error.code; throw f; }   // 18.11 (Alle/Testkonto) : le code (42501) suit l'erreur
  return data;
};
const still = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { console.warn("[komm]", name, e); return null; }
};

// KOMM-DESIGN-6 · une RPC de B.k7-s pas encore posée (PGRST202 / 42883 « function … does not exist ») : repli SILENCIEUX, rien d'affiché.
const fehlt = (e) => /PGRST202|42883|does not exist|Could not find the function/i.test(String((e && (e.code || "")) + " " + ((e && e.message) || "")));
const leise = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { if (!fehlt(e)) console.warn("[komm]", name, e); return null; }
};

// KOMM-DESIGN-7 · écriture vers une RPC de B.k7-s : absente → `undefined` sans bruit ; tout autre refus lève (l'écran dit l'échec).
const leiseSchreiben = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { if (fehlt(e)) return undefined; throw e; }
};

// KOMM-DESIGN-7 · condition de C.aud-droits (eb0130cc3b) : sous « Nur-Ansicht » (viewAs), les appels de B.k7-s (f, g, c, b, a, d, 260970)
// ne lisent ni n'écrivent RIEN — pas même le monde komm — et l'écran n'en montre rien. UNE seule garde, que le banc mute.
export const nurAnsicht = (o) => !!(o && o.nurLesen);
const nichts = () => Promise.resolve(null);

// API c · le fil Alle typé. Tant que team_alle_senden(p_id, p_inhalt) manque, l'écran n'offre ni Erinnerung ni Dringend (rien qui partirait
// faux par l'ancienne RPC). Le serveur typé se reconnaît : un envoi typé a réussi, ou team_alle_lesen rend un champ de c/a/d.
const ALLE_NEU = ["art", "dringend", "frist", "erledigt", "drole", "funktion", "leser"];
let alleNeuGesehen = false;
const alleInhaltTypisiert = (i) => !!(i && (i.art && i.art !== "nachricht" || i.dringend || i.frist));

/** Le serveur sait-il le fil Alle typé (260600) ? Monde komm : oui. */
export function alleTypisiert(antwort) {
  if (kommWelt()) return true;
  if (!alleNeuGesehen && antwort && Array.isArray(antwort.nachrichten)) alleNeuGesehen = antwort.nachrichten.some((n) => n && ALLE_NEU.some((k) => k in n));
  return alleNeuGesehen;
}
/** Pour les bancs. */
export const _alleTypisiertVergessen = () => { alleNeuGesehen = false; };

/** API a/b/c/d · ce que la bulle d'un message Alle montre en plus. Sous nurLesen : rien de plus (étiquette de côté seulement, comme avant). */
export function alleAnzeige(n, { nurLesen = false, zaehler = null, reaktionen = null, ordnung = [] } = {}) {
  const alt = { rolle: n && n.seite === "dispo" ? "Dispo" : "", art: "nachricht", frist: "", erledigt: false, erledigbar: false, dringend: false, stand: null, reacts: [] };
  if (!n || nurLesen) return alt;
  const rolle = n.drole ? DROLE_LABEL[n.drole] || alt.rolle : n.funktion ? String(n.funktion) : alt.rolle;
  const erinnerung = n.art === "erinnerung";
  const gesamt = zaehler ? (Number(zaehler.dispo) || 0) + (Number(zaehler.baustelle) || 0) : 0;
  const leser = Number(n.leser);
  const stand = n.mein && "leser" in n && Number.isFinite(leser) && gesamt > 0 ? (leser >= gesamt - 1 ? "gelesen" : "zugestellt") : null;
  const rang = (e) => { const i = ordnung.indexOf(e); return i < 0 ? 99 : i; };
  const reacts = (Array.isArray(reaktionen) ? reaktionen : []).filter((r) => r && r.nachricht_id === n.id && r.emoji && Number(r.anzahl) > 0)
    .map((r) => ({ emoji: r.emoji, zahl: Number(r.anzahl), mein: !!r.meine, namen: Array.isArray(r.namen) ? r.namen : [] })).sort((p, q) => rang(p.emoji) - rang(q.emoji));
  return {
    rolle, art: erinnerung ? "erinnerung" : "nachricht", frist: erinnerung && n.frist ? String(n.frist) : "",
    erledigt: erinnerung && !!n.erledigt, erledigbar: erinnerung && !n.erledigt && !n.zurueckgezogen, dringend: !!n.dringend, stand, reacts,
  };
}

/** Le contenu d'un envoi Alle : { text, art?, frist?, dringend? } (frist seulement pour une Erinnerung). */
export function alleInhalt(text, { art = "nachricht", frist = "", dringend = false } = {}) {
  return { text, ...(art === "erinnerung" ? { art, frist } : {}), ...(dringend ? { dringend: true } : {}) };
}

/** 260970 (B.k7-s) : « Als erledigt markieren » sur une Erinnerung du groupe « Ganzes Team ». La même migration fait rendre à
 *  dispo_gruppe_lesen un booléen `erledigt` sur chaque Erinnerung vivante : sa PRÉSENCE dit que la RPC est posée. Sans lui (serveur
 *  d'avant 260970, monde komm), aucun bouton — consigne de A, sans drapeau à basculer à la pose. Sous nurLesen, aucun bouton. */
export function gruppeErledigbar(m, { nurLesen = false } = {}) {
  return !nurLesen && !!m && m.art === "erinnerung" && typeof m.erledigt === "boolean" && !m.erledigt && !m.zurueckgezogen;
}

/** BANC DE CONTRAT (C.rel-k4) : les champs EXACTS que le client KOMM lit dans les réponses des RPC de B.k7-s, et leur type quand le
 *  client en dépend. komm-vertrag.test.js les confronte au SQL de coord/team-dispo-server-k7 (ou des migrations posées) et à _vertrag.js
 *  de B ; un champ renommé d'un côté ou de l'autre le met au rouge. */
export const KOMM_LIEST = Object.freeze({
  // e · 260500 + 260970 : le fil du groupe Dispo (gruppeNormalisieren)
  dispo_gruppe_lesen: { nachricht: ["id", "von", "ts", "inhalt", "zurueckgezogen_am", "erledigt"], typ: { erledigt: "boolean" } },
  dispo_gruppe_senden: { inhalt: ["antworten", "faellig", "sichtbarAb", "dringend"] },
  // f · 260950 : la liste des groupes (chatZeilen) et « lu » à l'ouverture
  team_gruppen_meine: { gruppe: ["id", "name", "offen", "ungelesen", "letzte"], letzte: ["text", "am", "wer", "mein"], typ: { ungelesen: "number", offen: "number", mein: "boolean" } },
  team_gruppe_gelesen_setzen: { args: ["p_gruppe"] },
  // g · 260960 : le statut « Info » (statusAusServer)
  dispo_status_lesen: { zeile: ["id", "wer", "status"], status: ["text", "emoji", "bis"], typ: { wer: "string" } },
  // c, a, d · 260600 / 260800 / 260900 : le fil Alle (alleAnzeige)
  team_alle_lesen: { nachricht: ["id", "mein", "seite", "art", "frist", "erledigt", "dringend", "drole", "funktion", "leser"], zaehler: ["dispo", "baustelle"],
    typ: { mein: "boolean", erledigt: "boolean", frist: "string", leser: "number", dispo: "number", baustelle: "number" } },
  team_alle_senden: { args: ["p_id", "p_inhalt"] },
  // KOMM-12 · lot ② · 20261109111000 : répondre à un message précis d'Alle (le serveur bâtit la citation)
  team_alle_zitat_senden: { args: ["p_id", "p_inhalt", "p_zitat"] },
  team_alle_zitate: { args: ["p_seit"] },
  team_alle_erledigt_setzen: { args: ["p_id"] },
  // b · 260700 : les réactions d'Alle
  team_reaktionen_lesen: { spalten: ["nachricht_id", "emoji", "anzahl", "meine", "namen"], args: ["p_schluessel"] },
  team_reaktion_setzen: { args: ["p_schluessel", "p_nachricht", "p_emoji"] },
  dispo_gruppe_erledigt_setzen: { args: ["p_id"] },
  // B12 · 240400 : les Umfragen des fils Dispo (umfrageAnzeige)
  dispo_chat_umfragen_lesen: { spalten: ["id", "frage", "optionen", "mehrfach", "von_name", "eigene", "am", "geschlossen", "stimmen", "meine", "waehler", "namen"], args: ["p_faden"] },
  dispo_chat_umfrage_anlegen: { args: ["p_faden", "p_id", "p_frage", "p_optionen", "p_mehrfach"] },
  dispo_chat_umfrage_abstimmen: { args: ["p_id", "p_optionen"] },
  dispo_chat_umfrage_schliessen: { args: ["p_id"] },
});

export const kommServer = {
  /** API g (B.k7-s, 260960) : les statuts Dispo vivants [{ id, wer, status:{ text, emoji, bis } }] ; `null` hors Dispo ou tant que la RPC
   *  n'existe pas (l'écran garde alors le statut de l'annuaire). Monde komm : null (l'annuaire de la démo le porte). nurLesen : rien. */
  statusLesen: (o) => (nurAnsicht(o) || kommWelt() ? nichts() : leise("dispo_status_lesen", {})),
  /** API f (B.k7-s) : à l'ouverture d'un groupe Team, mes non-lus tombent à 0. `null` tant que la RPC n'existe pas. nurLesen : rien. */
  gruppeGelesen: (gruppeId, o) => (nurAnsicht(o) ? nichts() : kommWelt() ? Promise.resolve(new Date().toISOString()) : leise("team_gruppe_gelesen_setzen", { p_gruppe: gruppeId })),
  /** API c : envoyer dans Alle. Essaie team_alle_senden(p_id, p_inhalt) ; absente, un texte simple part par l'ancienne (p_id, p_text) ;
   *  un contenu typé ne part JAMAIS amputé (il lève : « nicht gesendet »). nurLesen : rien. */
  alleSenden: async (id, inhalt, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) {
      const zc = inhalt.zitat ? kw.alle.nachrichten.find((n) => n.id === inhalt.zitat && !n.zurueckgezogen) : null;   // 09.11 KOMM-12 : la citation, comme au serveur
      if (inhalt.zitat && !zc) throw new Error("Zitierte Nachricht unbekannt");
      if (!kw.alle.nachrichten.some((n) => n.id === id)) kw.alle.nachrichten.push({ id, ts: new Date().toISOString(), wer: "Du", seite: "dispo", mein: true, gelesen: true, text: inhalt.text, leser: 0,
        ...(zc ? { zitat: { id: zc.id, name: zc.wer, text: String(zc.text || "").replace(/\s+/g, " ").trim().slice(0, 140) } } : {}),
        ...(inhalt.art === "erinnerung" ? { art: "erinnerung", frist: inhalt.frist, erledigt: false } : {}), ...(inhalt.dringend ? { dringend: true } : {}) });
      return { id, neu: true };
    }
    // 09.11 KOMM-12 · lot ② (20261109111000) : une réponse citée part par la nouvelle RPC (l'id du cité seulement) — jamais amputée.
    if (inhalt && inhalt.zitat) {
      const { zitat, ...rest } = inhalt;
      const z = await leiseSchreiben("team_alle_zitat_senden", { p_id: id, p_inhalt: rest, p_zitat: zitat });
      if (z === undefined) throw new Error("Alle: Antworten nicht verfügbar");
      alleNeuGesehen = true; return z;
    }
    const r = await leiseSchreiben("team_alle_senden", { p_id: id, p_inhalt: inhalt });
    if (r !== undefined) { alleNeuGesehen = true; return r; }
    if (alleInhaltTypisiert(inhalt)) throw new Error("Alle: typisiertes Senden nicht verfügbar");
    return rpc("team_alle_senden", { p_id: id, p_text: inhalt.text });
  },
  /** 09.11 KOMM-12 · lot ② : les citations du fil Alle { id : citation } (team_alle_zitate). `null` si la RPC manque ; nurLesen : rien.
   *  Monde komm : celles que porte la démo. */
  alleZitate: (o) => {
    if (nurAnsicht(o)) return nichts();
    const kw = kommWelt();
    if (kw) return Promise.resolve(Object.fromEntries((kw.alle.nachrichten || []).filter((n) => n.zitat).map((n) => [n.id, n.zitat])));
    return leise("team_alle_zitate", { p_seit: null });
  },
  /** API c : « Als erledigt markieren » sur une Erinnerung d'Alle (personnel). `null` si la RPC manque ; lève sur refus. nurLesen : rien. */
  alleErledigt: async (id, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) { for (const n of kw.alle.nachrichten) if (n.id === id && n.art === "erinnerung") n.erledigt = true; return true; }
    const r = await leiseSchreiben("team_alle_erledigt_setzen", { p_id: id });
    return r === undefined ? null : r;
  },
  /** API b : les réactions d'Alle [{ nachricht_id, emoji, anzahl, meine, namen }] ; `null` si la RPC manque ou refuse. nurLesen : rien. */
  alleReaktionenLesen: (o) => {
    if (nurAnsicht(o)) return nichts();
    const kw = kommWelt();
    return kw ? Promise.resolve(kw.alleReaktionen || []) : leise("team_reaktionen_lesen", { p_schluessel: "team:alle" });
  },
  /** API b : poser (emoji) ou retirer (null) ma réaction sur un message Alle. `null` si la RPC manque ; lève sur refus. nurLesen : rien. */
  alleReagieren: async (id, emoji, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) {
      const l = (kw.alleReaktionen = (kw.alleReaktionen || []).map((r) => (r.nachricht_id === id && r.meine ? { ...r, meine: false, anzahl: r.anzahl - 1, namen: r.namen.filter((x) => x !== "Du") } : r)).filter((r) => r.anzahl > 0));
      if (emoji) { const r = l.find((x) => x.nachricht_id === id && x.emoji === emoji); if (r) Object.assign(r, { meine: true, anzahl: r.anzahl + 1, namen: [...r.namen, "Du"] }); else l.push({ nachricht_id: id, emoji, anzahl: 1, meine: true, namen: ["Du"] }); }
      return true;
    }
    const r = await leiseSchreiben("team_reaktion_setzen", { p_schluessel: "team:alle", p_nachricht: id, p_emoji: emoji || null });
    return r === undefined ? null : true;
  },
  /** 260970 : une Erinnerung du groupe Ganzes Team, erledigt. `null` si la RPC manque ; lève sur refus. nurLesen : rien. */
  gruppeErledigt: async (id, o) => {
    if (nurAnsicht(o)) return null;
    if (kommWelt()) { const { gruppeDemoErledigt } = await import("./gruppe.js"); return gruppeDemoErledigt(id); }   // B11 : le seed porte erledigt:false
    const r = await leiseSchreiben("dispo_gruppe_erledigt_setzen", { p_id: id });
    return r === undefined ? null : r;
  },
  /** [{ quelle: 'gruppe'|'dm', id, am, von }] — les messages épinglés que je vois. */
  angeheftetLesen: () => { const kw = kommWelt(); return kw ? Promise.resolve(kw.angeheftet) : still("dispo_chat_angeheftet_lesen", {}); },
  /** Épingler / détacher : `quelle` 'gruppe' (Ganzes Team) ou 'dm'. Lève sur refus. */
  anheften: (quelle, id, an) => {
    const kw = kommWelt();
    if (kw) { kw.angeheftet = an ? [{ quelle, id, am: new Date().toISOString(), von: "Du" }, ...kw.angeheftet.filter((x) => x.id !== id)] : kw.angeheftet.filter((x) => x.id !== id); return Promise.resolve({ id }); }
    return rpc(quelle === "gruppe" ? "dispo_gruppe_anheften" : "dispo_nachricht_anheften", { p_id: id, p_an: !!an });
  },
  /** Les Termine d'un fil : [{ id, titel, beginn, ort, von_name, eigene, abgesagt, zusagen, meine, namen }]. */
  termineLesen: (faden) => { const kw = kommWelt(); return kw ? Promise.resolve(kw.termine[faden] || []) : still("dispo_chat_termine_lesen", { p_faden: faden }); },
  // B12 (inventaire) · Umfragen des fils Dispo (240400) : DM, groupe Dispo, groupes team_gruppen. Lecture silencieuse ; écritures qui lèvent.
  /** [{ id, frage, optionen, mehrfach, von_name, eigene, am, geschlossen, stimmen, meine, waehler, namen }] */
  umfragenLesen: (faden) => { const kw = kommWelt(); return kw ? Promise.resolve(((kw.umfragen || {})[faden] || []).map((u) => ({ ...u }))) : still("dispo_chat_umfragen_lesen", { p_faden: faden }); },
  // U2 (C, KOMM-DESIGN-10) : les trois écritures portent aussi la garde du compte en lecture seule (comme gruppeErledigt), pas seulement l'écran.
  umfrageAnlegen: (faden, id, frage, optionen, mehrfach, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) {
      const l = ((kw.umfragen = kw.umfragen || {})[faden] = kw.umfragen[faden] || []);
      l.push({ id, frage, optionen: [...optionen], mehrfach: !!mehrfach, von_name: "Du", eigene: true, am: new Date().toISOString(), geschlossen: false,
        stimmen: optionen.map(() => 0), meine: [], waehler: 0, namen: optionen.map(() => []) });
      return Promise.resolve(id);
    }
    return rpc("dispo_chat_umfrage_anlegen", { p_faden: faden, p_id: id, p_frage: frage, p_optionen: optionen, p_mehrfach: !!mehrfach });
  },
  umfrageAbstimmen: (id, wahl, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) {
      for (const l of Object.values(kw.umfragen || {})) for (const u of l) if (u.id === id) {
        const vorher = u.meine.length > 0;
        u.stimmen = u.stimmen.map((n, i) => n - (u.meine.includes(i) ? 1 : 0) + (wahl.includes(i) ? 1 : 0));
        u.namen = (u.namen || u.optionen.map(() => [])).map((ns, i) => [...ns.filter((x) => x !== "Du"), ...(wahl.includes(i) ? ["Du"] : [])]);
        u.waehler += (wahl.length > 0 ? 1 : 0) - (vorher ? 1 : 0); u.meine = [...wahl];
      }
      return Promise.resolve(null);
    }
    return rpc("dispo_chat_umfrage_abstimmen", { p_id: id, p_optionen: wahl });
  },
  umfrageSchliessen: (id, o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) { for (const l of Object.values(kw.umfragen || {})) for (const u of l) if (u.id === id && u.eigene) u.geschlossen = true; return Promise.resolve(null); }
    return rpc("dispo_chat_umfrage_schliessen", { p_id: id });
  },
  /** Zusagen (ja) / zurückziehen (nein). Lève sur refus. */
  terminZusagen: (id, ja) => {
    const kw = kommWelt();
    if (kw) { for (const l of Object.values(kw.termine)) for (const t of l) if (t.id === id && t.meine !== !!ja) { t.meine = !!ja; t.zusagen += ja ? 1 : -1; } return Promise.resolve(null); }
    return rpc("dispo_chat_termin_zusagen", { p_id: id, p_ja: !!ja });
  },
};

/** « Do., 14. Nov. · 07:00 Uhr · Halle 1 » et la pastille (NOV / 14) d'un Termin. */
export function terminAnzeige(t) {
  const d = new Date(String((t && t.beginn) || ""));
  if (Number.isNaN(d.getTime())) return null;
  const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
  const MO = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
  const MK = ["JAN", "FEB", "MÄR", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"];
  const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  return {
    monat: MK[d.getMonth()], tag: String(d.getDate()),
    zeile: [WT[d.getDay()] + ", " + d.getDate() + ". " + MO[d.getMonth()], hm + " Uhr", t.ort || ""].filter(Boolean).join(" · "),
    zusagen: (Number(t.zusagen) || 0) + " " + ((Number(t.zusagen) || 0) === 1 ? "Zusage" : "Zusagen"),
  };
}

/** Pièce jointe dans un groupe : le serveur 240500 n'est pas livré (B.k7). Tant que c'est `false`, le bouton
 *  reste visible et dit « bald » — aucun envoi, aucun faux envoi. */
export const GRUPPE_ANHANG_SERVER = false;

/** B12 · la clé du fil pour les Umfragen (240400) : groupe Dispo, groupe team, DM (les deux profils, ids triés). "" = pas de sondage ici. */
export function umfrageFaden({ cur = "", gruppeId = "", ichId = "", kollegeId = "" } = {}) {
  if (cur === "team") return FADEN_GRUPPE;
  if (gruppeId) return "team:gruppe:" + gruppeId;
  if (cur.startsWith("dm:") && ichId && kollegeId && ichId !== kollegeId) return "dispo:dm:" + [ichId, kollegeId].sort().join(":");
  return "";
}

/** B12 · la carte poll de la palette : options, nombre, part (de ceux qui ont voté), la mienne. */
export function umfrageAnzeige(u) {
  if (!u || !Array.isArray(u.optionen)) return null;
  const stimmen = Array.isArray(u.stimmen) ? u.stimmen : [];
  const meine = Array.isArray(u.meine) ? u.meine : [];
  const tot = Math.max(1, Number(u.waehler) || 0);
  return { id: u.id, frage: u.frage || "", mehrfach: !!u.mehrfach, geschlossen: !!u.geschlossen, eigene: !!u.eigene,
    optionen: u.optionen.map((t, i) => { const n = Number(stimmen[i]) || 0; return { t, n, mein: meine.includes(i), pct: Math.round((n / tot) * 100) }; }) };
}

/** B12 · ma nouvelle sélection après un tap sur l'option i (une seule : remplace ou retire ; plusieurs : bascule). */
export function umfrageWahl(meine, i, mehrfach) {
  const m = Array.isArray(meine) ? meine : [];
  if (mehrfach) return m.includes(i) ? m.filter((x) => x !== i) : [...m, i].sort((a, b) => a - b);
  return m.length === 1 && m[0] === i ? [] : [i];
}
