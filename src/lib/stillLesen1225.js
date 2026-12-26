// ============================================================
//  Z1 · 25.12.2026 — CE QUI N'A PAS BOUGÉ NE SE RELIT PAS. Clé read_from["lesen:still_1225"] = "an" (AUS : rien de gardé, chaque lecture part).
//
//  MESURÉ (banc, page ouverte sans y toucher, Geschäftsführung au bureau) : 2 300 appels par heure ; deux sur trois relisent une clé d'app_state
//  dont la réponse est la même, au caractère. Or le canal temps réel (app_state_rt) dit chaque clé qui change : le déclencheur
//  trg_90_app_state_signal écrit une ligne pour TOUTE écriture d'app_state, quel que soit le chemin (portes par lignes comprises : elles
//  montent la version de la clé).
//
//  LA RÈGLE. Une réponse gardée sert à la place de la même demande (adresse, corps, en-têtes de lecture, même session) seulement si TOUT tient :
//   ① toutes les clés qu'elle nomme sont attestées : canal vivant depuis avant le départ de cette lecture, aucun signal de la clé depuis (stillSeit) ;
//   ② aucune écriture de ce client depuis : toute écriture vide tout, à son départ et à son retour (sauf OHNE_KV, qui ne touche pas app_state) ;
//   ③ moins de STILL_MS ; ④ pas de retour au premier plan après plus de 15 s caché (le canal d'un appareil endormi ment) ;
//   ⑤ le relevé des versions (« updated_at=gt. », toutes les deux minutes) n'a pas nommé la clé avec une autre version.
//  LE WORKER (la liste, la ville) n'a ni canal ni écriture : avant chaque passage, la page lui remet son attestation (stillZeugnis, lib/frische.js) : canal
//  vivant depuis quand, dernier signal de chaque clé, dernier « tout oublier ». Elle vaut ZEUGNIS_MS ; sans elle, il relit tout, comme avant.
//  Un doute, une clé sans nom, un canal fermé : la demande part, comme avant. Mémoire de l'onglet seulement.
//  Banc : src/__tests__/serveur-1225/still-lesen.test.js
// ============================================================
export const STILL_SCHALTER = "lesen:still_1225";
export const STILL_MS = 20 * 60 * 1000, ZEUGNIS_MS = 90 * 1000, VERSTECKT_MS = 15 * 1000, MAX_ZEICHEN = 8 * 1024 * 1024, MAX_EINZELN = 1024 * 1024;

/** Les portes de lecture dont la réponse ne dépend que de lignes d'app_state : versions comparées au serveur, ou lignes tirées de la clé. */
const TUEREN = new Set(["kv_zeilen_lesen", "kv_zeilen_neu_lesen", "kv_tabellen_lesen", "kv_tabellen_lesen_versioniert", "app_state_eigen_viele_lesen"]);   // kv_tabellen_lesen : le serveur lui-même tient la version d'app_state pour l'état des tables (sa porte versionnée répond « unveraendert » là-dessus)
/** Des écritures fréquentes qui n'écrivent pas app_state (lues dans la base, 25.12.) : elles ne vident rien. */
export const OHNE_KV = Object.freeze(["zwilling_fakten_melden", "verlauf_anhaengen", "glocke_senden", "zwilling_auftrag_anlegen", "zwilling_mein_zwilling_spiegeln", "zwilling_ausfall_melden", "client_fehler_melden", "zwilling_neu_berechnet_ablegen", "kv_tabellen_lesen_versioniert", "planspiel_buendel_lesen_1223", "josan_band_zaehlen", "zwilling_tueren_anfang", "zwilling_auftraege_gesehen", "planspiel_fassung_ablegen"]);
/** Des lectures dont le nom ne suit pas la règle de la maison (« …_lesen ») : STABLE dans la base, elles ne peuvent rien écrire (le banc le vérifie). */
export const NUR_LESEND = Object.freeze(`
  adressen_gemerkt_1224 app_state_datei_meta app_state_datei_meta_kopf app_state_ist_lohn app_state_praefix_schluessel app_state_schreibbar
  arbeitsunfaelle_eigene arbeitsunfall_darf arbzg_ausnahmen_tage_bs audit_probe_lage autopilot_planung_heute autopilot_terrain_1214_heute bautagebuch_liste
  bestaetigung_erinnerungen_woche c15_tuer_zu client_fehler_meldungen client_fehler_uebersicht dispo_gruppe_lesen_schlank
  dok_ablauf_gesagt_lesen_1224 dokumente_ketten_der_ids dokumente_koepfe_stand_seit dokumente_kopf_stand_fiche dokumente_ma_koepfe_seit
  dokumente_vorversionen_plan_text dokumente_vorversionen_vorschau dokumente_wahlkoepfe_seit fuhrpark_abzug_entscheid_status fuhrpark_abzuege_bestaetigt material_abzuege_bestaetigt material_lohnabzug_liste vernetzung_naechste_frist fuhrpark_fs_voll
  funktions_code geld_autopilot_heute gespraech_termin_ma_konten gespraech_termine_lesen_2 hat_recht josan_band_messung josan_dauer_lage
  josan_relais_lage komm_autopilot_1214_heute konzept_auftrag_je_projekt lexoffice_schluessel_status lies_zeile_an ln_ma_digital_an
  ln_mail_absender_heute_1223 lohn_freigegeben_frage lohnkosten_je_baustelle ma_chat_status_meiner n3_engpass_traeger n3_traeger_ohne_recht
  netz_automatik_heute netz_cockpit_teil netz_echt_status netz_leitstand netz_messung netz_pause_fragt_status netz_profil_empfang
  netz_reglage_versionen netz_schritt_ende_meine netz_schutz_einstufung netz_schutz_liste netz_signal_einmal_von netz_signal_regler_lage
  netz_signal_regler_waechter_tage netz_steuerung_versionen plan_da plan_kasten_hash planbar_medizinisch planspiel_buchung_stand_1223
  planspiel_fassung_fakten planspiel_fassung_fakten_meine_1223 planspiel_gedaechtnis_zahlen planspiel_lese_sicht_1223 planspiel_motoren_lesen_1223
  planspiel_regler_zahlen planspiel_signale_zahlen planspiel_tagesberichte_kurz_1223 planspiel_zeit_lesen_1223 push_abdeckung push_erreichbarkeit
  rolle_aus_drole schreib_zeile_an sd_datum sd_text smart_relais_lage tagesbericht_ablauf_empfaenger tagesbericht_auftrag_auskunft
  tagesbericht_auskunft tagesbericht_frist_regeln tagesbericht_fristen_woche tagesbericht_hindernis_auszuege tagesbericht_konten_namen
  tagesbericht_netz_stand tagesbericht_stand tagesbericht_team tagesbericht_vertretungsplan tagesbericht_vorrat_ruhe tagesbericht_ziele_jauge
  tagesbericht_zielgespraeche_uebersicht team_anforderung_ohne_konto team_checkin_protokoll team_checkin_pruefung_offen team_faden_runde
  team_gruppe_kandidaten team_gruppe_nachricht_info team_gruppe_zitate team_gruppen_meine_nachweise team_unterweisung_offen_buero
  v2_baustelle_rechte_lesen_1222 v2_erinnerungen_zurueckgezogen v2_messen_lesen_1219 v2_selbst_faelle v2_sichtbare_baustellen_1220 verlauf_gezielt
  verlauf_nutzung verlauf_richtigstellungen verlauf_seite_brut verlauf_zu_refs zwilling_ablauf_kontrolle zwilling_automatik_alle_heute
  zwilling_autonomie_einheitlich zwilling_darf_schliessen zwilling_entscheidungen_meine zwilling_erinnert_lesen_1224 zwilling_ersatz_fuer_fakt
  zwilling_ersatz_offene zwilling_ersatz_optionen zwilling_frist_rejeu zwilling_frist_wirkung zwilling_fristen_wirksam zwilling_glocke_ziele
  zwilling_hebel_rejeu zwilling_katalog_stand zwilling_kette_woche_spanne zwilling_meine_ablaeufe zwilling_messung_im_spiel
  zwilling_messung_ln_stufen zwilling_q3_netz_wirkung zwilling_q6_titulare zwilling_regler_titulare zwilling_regler_ziel zwilling_szenario_vorschau
  zwilling_ueberwachung_stand zwilling_verteilung zwilling_verteilung_stempel zwilling_vorausblick_fakten`.trim().split(/\s+/));
const HARMLOS = new Set([...OHNE_KV, ...NUR_LESEND]);

const teileDerListe = (roh) => { const aus = []; let i = 0; while (i < roh.length) { if (roh[i] === '"') { const e = roh.indexOf('"', i + 1); if (e < 0) return null; aus.push(roh.slice(i + 1, e)); i = e + 1; if (i < roh.length && roh[i] !== ",") return null; i += 1; } else { let e = roh.indexOf(",", i); if (e < 0) e = roh.length; aus.push(roh.slice(i, e)); i = e + 1; } } return aus; };

/** Rein : les clés d'app_state que cette lecture nomme, ou null (pas une lecture d'ici). */
export function schluesselDer(t) {
  let u; try { u = new URL(t.url, "http://x"); } catch { return null; }
  const m = /\/rest\/v1\/(.+)$/.exec(u.pathname); if (!m) return null;
  if (m[1] === "app_state") {
    if (t.methode !== "GET") return null;
    const k = u.searchParams.getAll("key"); if (k.length !== 1) return null;
    if (k[0].startsWith("eq.")) return k[0].length > 3 ? [k[0].slice(3)] : null;
    const l = /^in\.\((.*)\)$/.exec(k[0]), aus = l && teileDerListe(l[1]); return aus && aus.length && aus.every(Boolean) ? aus : null;
  }
  const r = /^rpc\/([a-z0-9_]+)$/.exec(m[1]); if (!r || t.methode !== "POST" || (r[1] !== "app_state_eigen_lesen" && !TUEREN.has(r[1])) || typeof t.body !== "string") return null;
  let b; try { b = JSON.parse(t.body); } catch { return null; }
  if (r[1] === "app_state_eigen_lesen") return b && Object.keys(b).join() === "p_key" && typeof b.p_key === "string" && b.p_key ? [b.p_key] : null;
  if (!b || !Array.isArray(b.p_keys) || !b.p_keys.length || Object.keys(b).some((x) => !["p_keys", "p_versionen", "p_staende"].includes(x))) return null;
  return b.p_keys.every((k) => typeof k === "string" && k) ? b.p_keys : null;
}

export function stillLesen({ an, still, uhr = () => Date.now() }) {
  const lager = new Map(), gesehen = new Map(), fahrt = new Map(); let zeichen = 0, stand = 0, leerAm = -Infinity;   // lager : demande → { keys, ab, abbild } ; stand monte à chaque « tout oublier »
  const weg = (n) => { const e = lager.get(n); if (e) { zeichen -= e.abbild.text.length; lager.delete(n); } };
  const leeren = () => { stand += 1; leerAm = uhr(); lager.clear(); fahrt.clear(); zeichen = 0; };
  const schluesselWeg = (key) => { for (const [n, e] of [...lager]) if (e.keys.includes(key)) weg(n); for (const [n, e] of [...fahrt]) if (e.keys.includes(key)) fahrt.delete(n); };
  return {
    leeren, schluesselWeg, /** Le dernier « tout oublier » (écriture, réveil, réseau revenu). */ leerAm: () => leerAm, zahl: () => lager.size,
    /** Une réponse gardée et attestée, ou null. */
    holen(name) {
      const e = lager.get(name); if (!e) return null;
      const jetzt = uhr(); if (!an() || jetzt < e.ab || jetzt - e.ab > STILL_MS || !e.keys.every((k) => still(k, e.ab))) { weg(name); return null; }
      lager.delete(name); lager.set(name, e); return e.abbild;
    },
    /** À prendre AVANT le départ de la lecture. */
    marke: () => ({ ab: uhr(), stand }),
    legen(name, keys, marke, abbild) {
      if (!abbild || abbild.status !== 200 || marke.stand !== stand || !an() || abbild.text.length > MAX_EINZELN || !keys.every((k) => still(k, marke.ab))) return;
      weg(name); lager.set(name, { keys, ab: marke.ab, abbild }); zeichen += abbild.text.length;
      while (zeichen > MAX_ZEICHEN && lager.size > 1) weg(lager.keys().next().value);
    },
    /** La même demande est déjà en route, et rien n'a bougé depuis son départ : sa réponse (promesse, null si elle tombe), sinon null. */
    mitfahren(name) { const e = fahrt.get(name); return e && an() && e.keys.every((k) => still(k, e.ab)) ? e.p : null; },
    unterwegs(name, keys, marke, p) { const e = { keys, ab: marke.ab, p }; fahrt.set(name, e); p.finally(() => { if (fahrt.get(name) === e) fahrt.delete(name); }); },
    /** Une écriture part ou revient. */
    schreibt(url, body) { const r = /\/rest\/v1\/rpc\/([a-z0-9_]+)/.exec(url); if (r && HARMLOS.has(r[1])) return; if (/\/auth\/v1\//.test(url) || (/\/functions\/v1\/admin-accounts$/.test(url) && body === '{"action":"list"}')) return; leeren(); },
    /** Le relevé des versions : une clé vue avec une autre version que la dernière fois est oubliée. */
    releve(text) { let l; try { l = JSON.parse(text); } catch { return; } if (!Array.isArray(l)) return; for (const z of l) if (z && typeof z.key === "string") { const v = z.version + "|" + z.updated_at; if (gesehen.get(z.key) !== v) { gesehen.set(z.key, v); schluesselWeg(z.key); } } },
  };
}
/** Rein : la question « rien depuis ab ? » d'après l'attestation de la page { am, seit, leer, keys: [[clé, ms]] }. */
export function stillNachZeugnis(z, uhr = () => Date.now()) {
  const m = new Map((z && z.keys) || []); return (k, ab) => !!z && Number.isFinite(z.seit) && Math.abs(uhr() - z.am) <= ZEUGNIS_MS && z.seit <= ab && !(z.leer >= ab) && !(m.get(k) >= ab);
}
export const istReleve = (t) => t.methode === "GET" && /\/rest\/v1\/app_state\?/.test(t.url) && /[?&]updated_at=gt\./.test(t.url);
