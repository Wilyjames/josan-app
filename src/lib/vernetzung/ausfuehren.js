// ============================================================
//  VERNETZUNG V5 (17.12.2026, B5) — LES EXÉCUTEURS COMMUNS (clé vernetzung:ausfuehrer_1217, avec la maîtresse).
//  stufeHandeln() agit selon le niveau « wirksam » du lecteur unique (stufe.js), plafonné par le geste (gesten.js) :
//    0 rien · 1 signal (l'appelant garde sa cloche ou sa ligne d'aujourd'hui) · 2 brouillon (ordre « vorschlag », aucune
//    écriture métier) · 3 brouillon + Ja (ordre « wartet_ja » ; ausfuehren SEULEMENT après le Ja) · 4 ordre au serveur
//    (« einspruch_frist ») exécuté après le délai d'Einspruch, avec Rückgängig · 5 : V12.
//  Le serveur (migration 20261217120400) revérifie le niveau et garde l'ordre ; vernetzung_tick le rend « faellig » ; le
//  client l'exécute (faelligeAusfuehren, à l'ouverture de « Mein Zwilling ») et le marque ausgefuehrt / fehler.
//  Clé AUS : stufeHandeln ne lit rien, n'appelle rien et rend { lief: false, grund: "aus" } — l'appelant fait comme hier.
// ============================================================
import { stufeFuer } from "./stufe.js"; import { sicherNichtBuero } from "./bueroTor1222.js";   /* fix:auftrag_nur_buero_1222 (AUS : rien) */
import { ausfuehrerAn, vernetzungQuellen, ereignisAn } from "./leser.js";
import { gesteVon, gesteDeckel, rueckMoeglich } from "./gesten.js"; import { INZWISCHEN } from "../rueckweg.js"; import { ich } from "./ich.js"; import { alsZwilling } from "./pontHoerer.js"; import { hebungHalt } from "./plafonds1223.js"; import { gruppeAusfuehren, sammelGruppen } from "./sammeln.js";   // LOT 56
import { stufe5An, stufe5Pruefen, stufe5Messen, STUFE5_TEXT } from "./stufe5.js";   // concept:v2_stufe5_messung_1220 (AUS : rien)
import { jaVeraltetAn, entwurfGleich, JA_VERALTET_TEXT, OHNE_MIGRATION } from "./jaVeraltet1220.js";   // fix:v2_ja_veraltet_1220 (AUS : rien)
import { schalterAn } from "../schalterKarte.js"; import { istNurVorschlag, nurVorschlagAn, PLANUNG } from "./nurVorschlag1225.js"; import { ABLAUF_DOMAENE } from "./domaenen.gen.js";   // fix:vernetzung_einmal_1223 · Stopp (Z2, 23.12)
import { urteil, ANTWORT_FEHLT, WARTET_AUF_NETZ, ausstandBild, neuImAusstand } from "../assistent/antwortFehlt.js"; import { spurJetzt, codeIstUrteil } from "../antwortSpur.js"; import { ablaufEndeMelden } from "./ereignis.js"; import { vernetzungRueckReserviertAn } from "../zweiTabs1218/schalter.js"; import { rueckVerweigert } from "../zweiTabs1218/rueckRecht.js";   /* A44 */   // RACCORD C1 §2 (fix:vernetzung_rueckgaengig_1218)   // V7 : import statique (règle de la pose : aucun import dynamique)

async function rpc(name, args) {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc(name, args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** Les portes du serveur (bancs : un objet de même forme). */
export const AUFTRAG_PORTEN = Object.freeze({
  anlegen: (a) => (sicherNichtBuero() ? Promise.resolve({ fehler: true, code: "FREIGABE" }) : rpc("zwilling_auftrag_anlegen", a)),
  lesen: (a = {}) => (sicherNichtBuero() ? Promise.resolve({ fehler: true, code: "FREIGABE" }) : rpc("zwilling_auftraege_lesen", a)),
  bekannt: (a) => (sicherNichtBuero() ? Promise.resolve([]) : rpc("zwilling_auftraege_schluessel_lesen", a)),   // 23.12. : quels ordres existent déjà, en une fois (lauf.js)
  ja: (a) => rpc("zwilling_auftrag_ja", a),
  gesehen: (a) => (sicherNichtBuero() ? Promise.resolve({ fehler: true, code: "FREIGABE" }) : rpc("zwilling_auftraege_gesehen", a)),   // C2-BLOCKADEN 23.12. (pflege1223.js) : appelées seulement clé AN
  heben: (a) => rpc("zwilling_auftraege_heben", a),   // C2-PLAFONDS 23.12. (plafonds1223.js) : appelée seulement clé AN
  hebungHalt: (a) => rpc("zwilling_auftrag_hebung_halt", a),
  vorschlagJa: (a) => rpc("zwilling_auftrag_vorschlag_ja", a),
  fehlerKlaeren: (a) => rpc("zwilling_auftrag_fehler_klaeren", a),
  nein: (a) => rpc("zwilling_auftrag_nein", a),
  erledigt: (a) => rpc("zwilling_auftrag_erledigt", a),
  rueckgaengig: (a) => rpc("zwilling_auftrag_rueckgaengig", a),
  rueckReservieren: (a) => rpc("zwilling_auftrag_rueckgaengig_reservieren", a),   // RACCORD C1 §2 : appelées seulement clé AN
  rueckAbschliessen: (a) => rpc("zwilling_auftrag_rueckgaengig_abschliessen", a),
  jaVersion: (a) => rpc("zwilling_auftrag_ja_version", a),   // fix:v2_ja_veraltet_1220 : appelées seulement clé AN (migration écrite)
  jaEntwerten: (a) => rpc("zwilling_auftrag_ja_entwerten", a),
  reservieren: (a) => rpc("zwilling_auftrag_einmal_reservieren", a),   // fix:vernetzung_einmal_1223 : appelées seulement clé AN (20261223205000)
  abschliessen: (a) => rpc("zwilling_auftrag_einmal_abschliessen", a),
  stopp: () => rpc("zwilling_bereich_stopp_lesen", {}),   // Z2 (23.12) : relu juste avant d'exécuter, clé AN et réservation absente du serveur
});
const EFFEKT = Object.freeze({ 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" });
const flach = (o) => (o && typeof o === "object" && !Array.isArray(o)
  ? Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v)))
  : {});

/**
 * Agit pour un geste, au niveau réglé. Jamais d'exception.
 * @returns {Promise<{ lief: boolean, grund?: string, stufe?: number, effekt?: string, auftrag?: object, deckel?: number, code?: string }>}
 */
export async function stufeHandeln({ geste, ablauf = null, schritt = null, ausgeloestVon = null, ctx = {}, schluessel = "", deckel: extraDeckel = null } = {}, quellen = null, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  const g = gesteVon(geste);
  if (!g) return { lief: false, grund: "ohne_geste" };
  const a = ablauf || g.ablauf; const s = schritt || g.schritt;
  const r = stufeFuer({ ablauf: a, schritt: s, ausgeloestVon }, quellen || vernetzungQuellen());
  const deckel = Math.min(gesteDeckel(g, ctx), Number.isInteger(extraDeckel) && extraDeckel >= 0 ? extraDeckel : 4);   // V7 : plafond de l'appelant (suite « kreis » : 3)
  const stufe = Math.min(r.wirksam, deckel, g.vierAugen ? 3 : 4);
  if (stufe <= 0) return { lief: true, stufe: 0, effekt: "nichts", deckel, grund: r.grund };
  if (stufe === 1) return { lief: true, stufe: 1, effekt: "signal", deckel, grund: r.grund };
  if (!String(schluessel || "").trim()) return { lief: false, grund: "ohne_schluessel", stufe };
  let entwurf;
  try { entwurf = flach(g.entwurf(ctx)); } catch { return { lief: false, grund: "entwurf", stufe }; }
  let stunden = g.einspruchStunden;
  if (stufe === 4 && g.einspruchFuer) { try { stunden = g.einspruchFuer(ctx); } catch { stunden = null; } if (!Number.isInteger(stunden) || stunden < 1 || stunden > 168) return { lief: false, grund: "frist_zu_kurz", stufe }; }   // T5 lot 6c : le délai suit le fait ; trop court = une personne décide
  const s5 = stufe === 4 && r.wirksam >= 5 && stufe5An() ? stufe5Pruefen({ r, g, gesteDeckel: gesteDeckel(g, ctx), extraDeckel, ablauf: a, ausgeloestVon, quellen }) : null;   // concept:v2_stufe5_messung_1220 : clé AUS → null, rien ne change
  const vorher = s5 && s5.verfuegbar ? await stufe5Messen(porten, g.id) : null;   // mesure AVANT, lecture seule
  const fragen = (p_stufe) => porten.anlegen({ p_geste: g.id, p_ablauf: a, p_schritt: s, p_entwurf: entwurf, p_stufe, p_schluessel: String(schluessel).trim(), p_einspruch_stunden: stunden });
  let auftrag = await fragen(stufe);
  if (stufe === 4 && auftrag && auftrag.fehler && auftrag.code === "22023" && nurVorschlagAn()) { auftrag = await fragen(3); if (auftrag && !auftrag.fehler) return { lief: true, stufe: 3, effekt: EFFEKT[3], auftrag, deckel, grund: r.grund }; }   // 25.12. : le serveur borne à 3 (planification, paie) → une proposition, jamais rien
  if (!auftrag || auftrag.fehler) return mitStufe5({ lief: false, grund: "server", code: auftrag ? auftrag.code : "", stufe }, s5, vorher, null);
  if (jaVeraltetAn() && auftrag.neu === false && auftrag.status === "wartet_ja" && !entwurfGleich(auftrag.entwurf, entwurf)) return jaFaellt(auftrag, entwurf, porten, { stufe, deckel, grund: r.grund });   // fix:v2_ja_veraltet_1220 (AUS : rien)
  return mitStufe5({ lief: true, stufe, effekt: EFFEKT[stufe], auftrag, deckel, grund: r.grund }, s5, vorher, s5 && s5.verfuegbar ? await stufe5Messen(porten, g.id) : null);
}
/** concept:v2_stufe5_messung_1220 : sans contrôle de niveau 5 (clé AUS, niveau < 5) → l'objet tel quel. Sinon le contrôle, la version
 *  antérieure et la mesure avant / après (« nicht gemessen » si illisible). L'ordre au serveur reste celui du niveau 4. */
function mitStufe5(o, s5, vorher, nachher) {
  if (!s5) return o;
  const stufe5 = { stufe: 5, verfuegbar: s5.verfuegbar, gruende: s5.gruende, bereich: s5.bereich, schwellen: s5.schwellen, vorVersion: s5.vorVersion, anpassung: s5.anpassung };
  if (s5.verfuegbar) Object.assign(stufe5, { server: STUFE5_TEXT.server, messung: { vorher: vorher || "nicht gemessen", nachher: nachher || "nicht gemessen" } });
  return { ...o, stufe5 };
}

/** fix:vernetzung_einmal_1223 (AUS : rien) : réserver au serveur AVANT d'écrire ; une seule session gagne. RPC absente : le chemin d'hier. */
export const EINMAL_SCHALTER = "fix:vernetzung_einmal_1223";
const einmalAn = () => { try { return schalterAn(EINMAL_SCHALTER) === true; } catch { return false; } };
const NICHT_DRAN = Object.freeze(["laeuft", "schon", "stopp", "andere_person", "nicht_bereit"]);   // une autre session l'a, il est déjà fait, il attend la personne du Ja (Vier Augen), ou le Bereich est arrêté : rien d'écrit, pas une erreur
/**
 * Z2 (23.12.2026) — UN STOPP RETIENT AUSSI L'ORDRE DÉJÀ PRÉPARÉ (clé zwilling:nach_planspiel_1223, AUS : hier).
 * La réservation du serveur (20261223205000) relit le Stopp dans la même transaction et ne laisse passer qu'une session : elle est donc toujours
 * demandée sous cette clé. Fonction absente du serveur : le Stopp est relu ici. Retenu = rien d'écrit, l'ordre reste « faellig » et repart au passage
 * suivant après « Wieder starten ». Stopp illisible = pas exécuté, et dit.
 */
export const STOPP_HAELT_SCHALTER = "zwilling:nach_planspiel_1223";
const haltAn = () => { try { return schalterAn(STOPP_HAELT_SCHALTER) === true; } catch { return false; } };
export const HALT_TEXT = Object.freeze({
  stopp: "Angehalten: Der Bereich ist gestoppt. Der Auftrag läuft nach „Wieder starten“ weiter.",
  ja: "Dein Ja ist gespeichert. Der Bereich ist gestoppt: Ausgeführt wird erst nach „Wieder starten“.",
  ungelesen: "Nicht gelesen, ob der Bereich gestoppt ist. Noch nicht ausgeführt, der Auftrag bleibt liegen.",
});
/** null = pas de Stopp, continuer. `an` faux, fonction absente (OHNE_MIGRATION) ou éteinte (55000) : aucun Stopp ne peut être posé. */
async function stoppFragen(auftrag, porten) {
  let r; try { r = await porten.stopp(); } catch { r = null; }
  if (r && (r.an === false || (r.fehler && (r.code === "55000" || OHNE_MIGRATION.includes(r.code))))) return null;
  if (!r || r.fehler || !r.gestoppt || typeof r.gestoppt !== "object") return { lief: false, grund: "stopp_ungelesen", text: HALT_TEXT.ungelesen };
  const d = ABLAUF_DOMAENE[auftrag.ablauf];
  return d && d !== "lohn" && Object.hasOwn(r.gestoppt, d) ? { lief: false, grund: "stopp", text: HALT_TEXT.stopp } : null;
}
/** Le Ja d'une personne pendant un Stopp : enregistré au serveur, exécuté plus tard ; l'écran le dit. */
const jaWartet = (r) => (!r.text || r.lief ? r : r.grund === "stopp" ? { ...r, text: HALT_TEXT.ja } : r.grund === "stopp_ungelesen" ? { ...r, text: `Dein Ja ist gespeichert. ${HALT_TEXT.ungelesen}` } : r);
/** Vier Augen : ce qu'on dit quand personne ne répond de la validation. */
export const PERSON_TEXT = Object.freeze({
  ohne: "Diese Prüfung braucht eine Person, die Ja sagt. Nichts geprüft: bitte selbst prüfen.",
  andere: "Diese Prüfung wartet auf die Person, die Ja gesagt hat. Hier wurde nichts geprüft.",
});
/** 24.12 (S2-HANDELN) : jamais « nicht ausgeführt » ni « ausgeführt » quand le serveur n'a pas répondu. `code` vide ou de connexion = pas de réponse. */
export const STUMM_TEXT = Object.freeze({
  ja: "Der Server hat nicht geantwortet. Vielleicht ist dein Ja schon gespeichert: bitte lies den Stand neu, bevor du es noch einmal sagst.",
  ergebnis: "Der Schritt ist gemacht, aber der Server hat das Ergebnis nicht bestätigt. Bitte prüfen, bevor du es noch einmal machst.",
  rueck: "Der Server hat nicht geantwortet. Bitte prüfen, ob es zurückgenommen ist.",
  wartet: `${WARTET_AUF_NETZ.text} Bitte danach prüfen.`,
  rueckWartet: "Das Zurücknehmen ist noch nicht auf dem Server. Es wartet auf diesem Gerät und geht von selbst raus, sobald wieder Netz da ist. Bitte danach prüfen.",
});
const stumm = (r) => !r || (r.fehler && !codeIstUrteil(r.code) && r.code !== "FREIGABE");
const beimServer = (r, text) => ({ lief: false, grund: "server", code: r ? r.code : "", ...(stumm(r) ? { text } : {}) });
/** 24.12 (essai monté) : beaucoup de gestes écrivent par la file de l'appareil (storage.js). En panne ils ne lèvent rien : la saisie attend ici, et l'ordre
 *  se disait « ausgeführt ». On compare la file avant et après ; une saisie neuve a un court délai pour partir. Bancs : porten.ausstand. */
const PAUSE = 700, schlaf = (ms) => new Promise((ja) => { setTimeout(ja, ms); });
const ausstandVon = async (porten) => { try { return ausstandBild(porten && porten.ausstand ? porten.ausstand : porten === AUFTRAG_PORTEN ? (await import("../storage.js")).ausstehendeSchreibungen : null); } catch { return new Map(); } };
async function wartetHier(vor, porten) {
  for (let i = 0; i < 3; i += 1) { if (!neuImAusstand(vor, await ausstandVon(porten))) return false; await schlaf(PAUSE); }
  return neuImAusstand(vor, await ausstandVon(porten));
}
/** Le résultat n'a pas de réponse : la même annonce une seconde fois, puis le serveur dit s'il la tenait déjà. Sans cela l'ordre restait « faellig » et repartait seul. */
async function sicherMelden(melden, auftrag, porten) {
  const r = await melden(); if (!stumm(r)) return r;
  await schlaf(PAUSE); const zwei = await melden(); if (zwei && !zwei.fehler) return zwei;
  const l = typeof porten.lesen === "function" ? await Promise.resolve(porten.lesen({ p_status: ["ausgefuehrt"] })).catch(() => null) : null;
  return (Array.isArray(l) && l.find((x) => x && x.id === auftrag.id && x.status === "ausgefuehrt")) || r;
}
/** Qui a dit Ja à cet ordre : cette session (`mensch`), une autre (`person`, nommée par le serveur), ou personne. */
const mitPerson = (a, ctx) => (ctx && ctx.mensch === true ? ctx : a.stufe !== 3 ? ctx : a.entschieden_ich === true ? { ...ctx, mensch: true } : a.entschieden_name ? { ...ctx, person: String(a.entschieden_name) } : ctx);
/** null = ce geste peut s'exécuter ici. « andere_person » : rien d'écrit, l'ordre attend sa session. « ohne_person » : personne n'en répond, refusé. */
function vierAugenHalt(g, ctx) {
  if (!g || !g.vierAugen || (ctx && ctx.mensch === true && ich())) return null;
  return ctx && ctx.person ? { lief: false, grund: "andere_person", text: PERSON_TEXT.andere } : { lief: false, grund: "ohne_person", text: PERSON_TEXT.ohne };
}
/** VITESSE (24.12., ordre du Chef ; mesuré : un appel perdu par ordre, 30 pour 30 ordres) : un serveur qui n'a pas la fonction de réservation ne la reçoit
 *  pas entre deux ordres. Sa réponse « fonction absente » est gardée une minute pour ces portes ; la suite est exactement celle d'hier (Stopp relu ici). */
export const RESERVIEREN_FEHLT_MS = 60000;
const reservierenFehlt = new WeakMap();
async function reservierenEinmalFragen(porten, p_id) {
  const f = porten.reservieren, m = reservierenFehlt.get(f);   // gardé pour CETTE fonction : d'autres portes ne s'en souviennent pas
  if (m && Date.now() - m.am < RESERVIEREN_FEHLT_MS) return { fehler: true, code: m.code };
  const r = await f.call(porten, { p_id });
  if (r && r.fehler && OHNE_MIGRATION.includes(r.code)) reservierenFehlt.set(f, { am: Date.now(), code: r.code }); else reservierenFehlt.delete(f);
  return r;
}
/** T5 lot 6b (24.12.) : cette page tient-elle ce dont le geste a besoin ? Une question qui échoue = pas encore. */
const bereitFragen = async (g, auftrag) => { try { return (await g.bereit((auftrag && auftrag.entwurf) || {})) === true; } catch { return false; } };
/** Exécute un ordre « faellig » par le geste enregistré, puis le marque. → { lief, status, grund? } */
export async function auftragAusfuehren(auftrag, ctx = {}, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" }; const halt1223 = await hebungHalt(auftrag, { porten }); if (halt1223) return halt1223;   // C2-PLAFONDS : fait relu, droit de la session ; seulement les sept pas relevés
  if (!auftrag || auftrag.status !== "faellig") return { lief: false, grund: "nicht_faellig" };
  if (auftrag.stufe === 4 && nurVorschlagAn() && istNurVorschlag(auftrag.ablauf, ABLAUF_DOMAENE[auftrag.ablauf] || null)) return { lief: false, grund: "nur_vorschlag", text: "Planung und Lohn gehen nur nach einem Ja." };   // un ordre d'avant le 25.12.
  const g = gesteVon(auftrag.geste);
  if (g && g.darf && !g.darf()) return { lief: false, grund: "kein_recht" };   // P3 : l'ordre reste « faellig » pour une session qui a le droit ; AVANT de réserver
  if (g && g.bereit && !(await bereitFragen(g, auftrag))) return { lief: false, grund: "nicht_bereit", text: "Es läuft, sobald die App im Büro den Wochenplan geladen hat." };   // T5 lot 6b : l'ordre reste « faellig », jamais « nicht gelungen »
  ctx = mitPerson(auftrag, ctx); const halt4 = vierAugenHalt(g, ctx); if (halt4 && halt4.grund === "andere_person") return halt4;   // Vier Augen : AVANT de réserver, l'ordre attend sa session
  const pflicht = !!(g && g.reservieren);   // P3 : ce geste ne s'exécute JAMAIS sans réservation, même clé éteinte
  const halt = haltAn();
  const res = (pflicht || halt || einmalAn()) && typeof porten.reservieren === "function" ? await reservierenEinmalFragen(porten, auftrag.id) : null;
  if (res && res.fehler && !OHNE_MIGRATION.includes(res.code)) return { lief: false, grund: "server", code: res.code, ...(halt ? { text: HALT_TEXT.ungelesen } : {}) };
  if (res && !res.fehler && !res.reserviert) return { lief: false, grund: res.grund, ...(halt && res.grund === "stopp" ? { text: HALT_TEXT.stopp } : {}) };
  const marke = res && !res.fehler ? res.marke : null;
  if (pflicht && !marke) return { lief: false, grund: "vergeben", code: res ? res.code : "" };   // migration absente : l'ordre reste « faellig »
  if (halt && !marke) { const st = await stoppFragen(auftrag, porten); if (st) return st; }
  const melden = (p_ok, p_ergebnis) => (marke ? porten.abschliessen({ p_id: auftrag.id, p_marke: marke, p_ok, p_ergebnis }) : porten.erledigt({ p_id: auftrag.id, p_ok, p_ergebnis }));
  // un appareil l'avait pris et n'a rien dit : il a peut-être déjà écrit. Pas une seconde fois tout seul : une personne regarde. `wiederholbar` : le geste supporte d'être répété.
  if (marke && res.wiederholt && !(g && g.wiederholbar)) { await melden(false, { fehler: "unklar" }); return { lief: false, grund: "unklar" }; }
  if (!g || !g.ausfuehren) { await melden(false, { fehler: "ohne_ausfuehrer" }); return { lief: false, grund: "ohne_ausfuehrer" }; }
  if (halt4) { await melden(false, { fehler: halt4.grund, text: halt4.text }); return halt4; }
  let ergebnis; const vorher = await ausstandVon(porten), ab = spurJetzt();
  try { ergebnis = await alsZwilling(() => (ctx.sammelnMit ? ctx.sammelnMit(auftrag.entwurf || {}) : g.ausfuehren(auftrag.entwurf || {}, ctx))); }   // sammelnMit : sammeln.js ; LOT 56 : ce que fait le Zwilling ne repasse pas par le pont
  catch (x) { if (urteil(x, ab).art !== "nein") { await melden(false, { fehler: "unklar" }); return { lief: false, grund: "unklar", text: ANTWORT_FEHLT.text }; }   // 24.12 : peut-être fait → la liste « unklar », une personne regarde
    const warum = (g.vierAugen || (x && x.sagbar === true)) && x && x.message ? { text: String(x.message) } : {};   /* T5 lot 6 (24.12.) : `sagbar` = une phrase fixe, sans nom, que le geste donne lui-même */ await melden(false, { fehler: "ausfuehren", ...warum }); return { lief: false, grund: "fehler", ...warum }; }   // Vier Augen : la porte dit pourquoi
  if (await wartetHier(vorher, porten)) { await melden(false, { fehler: "unklar" }); return { lief: false, grund: "wartet", text: STUMM_TEXT.wartet }; }   // la saisie part plus tard de cet appareil : pas « ausgeführt », et jamais refaite toute seule
  const r = await sicherMelden(() => melden(true, flach(ergebnis)), auftrag, porten);
  if (r && !r.fehler) endeMelden(auftrag, porten);   // V7 : clé vernetzung:ereignis_1217 AUS → rien
  return r && !r.fehler ? { lief: true, status: r.status } : { lief: false, grund: "server", ...(stumm(r) ? { text: STUMM_TEXT.ergebnis } : {}) };
}
/** V7 (17.12) : le pas exécuté était-il le dernier de son Ablauf ? Alors son signal de fin lance les suites (ereignis.js,
 *  importé statiquement). Sans attendre, sans changer le résultat ; clé AUS : rien. */
function endeMelden(auftrag, porten) {
  if (!ereignisAn()) return;
  Promise.resolve().then(() => ablaufEndeMelden(auftrag, porten)).catch(() => {});
}
/** Le geste demande-t-il à être lu avant le Ja ? null = continuer ; sinon le Ja ne part pas. Une lecture qui tombe = pas de Ja. */
async function vorJaFragen(auftrag, ctx) {
  const g = gesteVon(auftrag && auftrag.geste);
  if (!g || !g.vorJa) return null;
  let r; try { r = await g.vorJa((auftrag && auftrag.entwurf) || {}, ctx); } catch { r = null; }
  if (r && r.ja === true) return null;
  return { lief: false, grund: (r && r.grund) || "nicht_gelesen", text: (r && r.text) || "Nicht gelesen, was freigegeben würde: nichts ausgeführt." };
}
/** zwilling:ja_nur_zustaendige_1223 (Server, 662000) : die gelesene Zeile sagt, ob diese Person entscheiden darf, und sonst wer. Schalter AUS : die Felder fehlen → null. */
export function nichtZustaendig(auftrag) {
  if (!auftrag || auftrag.darf_entscheiden !== false) return null;
  return { lief: false, grund: "nicht_zustaendig", text: auftrag.entscheidet || "Dein Profil entscheidet das nicht." };
}
/** 25.12. (ordre du Chef) : la planification attend le Ja de l'Einsatzleitung, même là où elle n'écrit pas elle-même (Fuhrpark, Unterkunft …).
 *  Son Ja est gardé au serveur ; l'app l'exécute dans la première session qui a le droit d'écrire. */
const planungJa = (a) => nurVorschlagAn() && !!a && PLANUNG.includes(a.ablauf);
export const JA_SPAETER_TEXT = "Dein Ja ist gespeichert. Eingetragen wird es, sobald die zuständige Stelle die App öffnet.";
const jaSpaeter = (auftrag, r) => (r && r.grund === "kein_recht" && planungJa(auftrag) ? { lief: true, spaeter: true, text: JA_SPAETER_TEXT } : r);
/** « Ja » sur un ordre de niveau 3 : le serveur le rend « faellig », puis le geste s'exécute. */
export async function jaSagen(auftrag, ctx = {}, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  const zu = nichtZustaendig(auftrag); if (zu) return zu;
  const g = auftrag && gesteVon(auftrag.geste); if (g && g.darf && !g.darf() && !planungJa(auftrag)) return { lief: false, grund: "kein_recht" };   // P3 : le Ja reste ouvert
  ctx = { ...ctx, mensch: true };   // la trace nomme cette personne (wer.js)
  const ohne = vierAugenHalt(g, ctx); if (ohne) return ohne;   // le Ja reste ouvert pour quelqu'un dont on sait le nom
  const vor = await vorJaFragen(auftrag, ctx); if (vor) return vor;   // P4 (23.12) : rien n'est écrit au serveur avant cette réponse
  if (jaVeraltetAn()) return jaMitVersion(auftrag, ctx, porten);   // fix:v2_ja_veraltet_1220 (AUS : le Ja d'hier)
  const r = await porten.ja({ p_id: auftrag && auftrag.id });
  if (!r || r.fehler) return beimServer(r, STUMM_TEXT.ja);
  return jaSpaeter(auftrag, jaWartet(await auftragAusfuehren(r, ctx, porten)));
}
/** fix:v2_ja_veraltet_1220 (clé AN) : le Ja porte la version vue (auftrag.entwurf) ; le serveur le refuse (PT409) si le brouillon a
 *  changé ou si le Ja a été déclaré caduc. RPC absente (migration non posée) : le Ja d'hier. */
async function jaMitVersion(auftrag, ctx, porten) {
  const id = auftrag && auftrag.id;
  let r = typeof porten.jaVersion === "function" ? await porten.jaVersion({ p_id: id, p_entwurf: (auftrag && auftrag.entwurf) || {} }) : { fehler: true, code: OHNE_MIGRATION[0] };
  if (r && r.fehler && OHNE_MIGRATION.includes(r.code)) r = await porten.ja({ p_id: id });
  else if (r && r.fehler && r.code === "PT409") return { lief: false, grund: "veraltet", text: JA_VERALTET_TEXT, code: r.code };
  if (!r || r.fehler) return beimServer(r, STUMM_TEXT.ja);
  return jaSpaeter(auftrag, jaWartet(await auftragAusfuehren(r, ctx, porten)));
}
/** fix:v2_ja_veraltet_1220 (clé AN) : le même ordre redemandé avec un AUTRE brouillon → le Ja en attente tombe (au serveur si la
 *  migration est posée) ; l'appelant reçoit l'ordre et `veraltet` (rien n'est exécuté, aucun second ordre). */
async function jaFaellt(auftrag, entwurf, porten, { stufe, deckel, grund }) {
  let gespeichert = false;
  if (typeof porten.jaEntwerten === "function") {
    const e = await porten.jaEntwerten({ p_id: auftrag.id, p_entwurf: entwurf });
    gespeichert = Boolean(e && !e.fehler);
  }
  return { lief: true, stufe, effekt: EFFEKT[stufe], auftrag, deckel, grund, veraltet: { text: JA_VERALTET_TEXT, gespeichert } };
}
/** C2-BLOCKADEN 23.12. (clé zwilling:vorschlag_ja_1223) : une personne prend un Vorschlag ; le serveur le rend « faellig », puis le geste s'exécute. */
export async function vorschlagAnnehmen(auftrag, ctx = {}, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  const zu = nichtZustaendig(auftrag); if (zu) return zu;
  const r = await porten.vorschlagJa({ p_id: auftrag && auftrag.id });
  return !r || r.fehler ? beimServer(r, STUMM_TEXT.ja) : auftragAusfuehren(r, ctx, porten);
}
/** Un ordre en erreur : « noch_einmal » l'exécute de nouveau, « verwerfen » le ferme. */
export async function fehlerKlaeren(auftrag, wie, ctx = {}, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  const zu = nichtZustaendig(auftrag); if (zu) return zu;
  const r = await porten.fehlerKlaeren({ p_id: auftrag && auftrag.id, p_wie: wie });
  if (!r || r.fehler) return beimServer(r, STUMM_TEXT.ja);
  return wie === "noch_einmal" ? auftragAusfuehren(r, ctx, porten) : { lief: true, status: r.status };
}
/** « Nein » / Einspruch / verwerfen (selon l'état, jugé au serveur). Aucune écriture métier. */
export async function neinSagen(auftrag, grund = "", porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  const zu = String((auftrag && auftrag.schluessel) || "").startsWith("v2dossier:") ? null : nichtZustaendig(auftrag); if (zu) return zu;   // un dossier retire son propre ordre : le serveur juge
  const r = await porten.nein({ p_id: auftrag && auftrag.id, p_grund: grund || null });
  return r && !r.fehler ? { lief: true, status: r.status } : { lief: false, grund: "server", code: r ? r.code : "" };
}
/** Le refus dit pourquoi quand la porte a une phrase fixe à montrer (`sagbar`). */
const sagt = (x) => (x && x.message && (x.sagbar === true || x.message === INZWISCHEN) ? { text: String(x.message) } : {});
/** Rückgängig d'un ordre exécuté : le geste défait son écriture, puis le serveur note « rueckgaengig ». */
export async function rueckgaengigMachen(auftrag, ctx = {}, porten = AUFTRAG_PORTEN) {
  if (!ausfuehrerAn()) return { lief: false, grund: "aus" };
  if (!auftrag || auftrag.status !== "ausgefuehrt") return { lief: false, grund: "nicht_ausgefuehrt" };
  ctx = { ...ctx, mensch: true };   // défaire est toujours le geste d'une personne
  const g = gesteVon(auftrag.geste);
  if (!rueckMoeglich(g, auftrag)) return { lief: false, grund: "ohne_rueckweg" };
  if (g.darf && !g.darf()) return { lief: false, grund: "kein_recht" };   // P3
  if (vernetzungRueckReserviertAn() && typeof porten.rueckReservieren === "function" && typeof porten.rueckAbschliessen === "function") return rueckgaengigReserviert(auftrag, ctx, porten, g);   // RACCORD C1 §2
  const vorher = await ausstandVon(porten), ab = spurJetzt(); try { await alsZwilling(() => g.rueckgaengig(auftrag.entwurf || {}, ctx, auftrag.ergebnis || {})); } catch (x) { return urteil(x, ab).art !== "nein" ? { lief: false, grund: "unklar", text: STUMM_TEXT.rueck } : { lief: false, grund: "fehler", ...sagt(x) }; }
  if (await wartetHier(vorher, porten)) return { lief: false, grund: "wartet", text: STUMM_TEXT.rueckWartet };
  const r = await porten.rueckgaengig({ p_id: auftrag.id, p_grund: null });
  return r && !r.fehler ? { lief: true, status: r.status } : { lief: false, grund: "server", ...(stumm(r) ? { text: STUMM_TEXT.rueck } : {}) };
}
/** RACCORD C1 §2 (clé fix:vernetzung_rueckgaengig_1218) : RÉSERVER d'abord (ausgefuehrt → rueckgaengig_laeuft, verrouillé au
 *  serveur), défaire ensuite, puis conclure (rueckgaengig ; si le geste échoue : l'ordre redevient ausgefuehrt). Le second
 *  onglet est refusé AVANT toute écriture métier : { lief: false, grund: "vergeben" }. */
async function rueckgaengigReserviert(auftrag, ctx, porten, g) {
  if (rueckVerweigert()) return { lief: false, grund: "kein_recht" };   // A44 : compte sans profil de bureau → aucun appel (zwilling_regler_garde)
  const res = await porten.rueckReservieren({ p_id: auftrag.id });
  if (!res || res.fehler) return { lief: false, grund: res && res.code === "42501" ? "kein_recht" : "vergeben", code: res ? res.code : "", ...(stumm(res) ? { text: "Der Server hat nicht geantwortet. Nichts wurde zurückgenommen." } : {}) };
  const vorher = await ausstandVon(porten), ab = spurJetzt(); try { await alsZwilling(() => g.rueckgaengig(auftrag.entwurf || {}, ctx, auftrag.ergebnis || {})); }
  catch (x) { await porten.rueckAbschliessen({ p_id: auftrag.id, p_ok: false, p_grund: null }); if (urteil(x, ab).art !== "nein") return { lief: false, grund: "unklar", text: STUMM_TEXT.rueck }; return { lief: false, grund: "fehler", ...sagt(x) }; }
  if (await wartetHier(vorher, porten)) { await porten.rueckAbschliessen({ p_id: auftrag.id, p_ok: false, p_grund: null }); return { lief: false, grund: "wartet", text: STUMM_TEXT.rueckWartet }; }
  const r = await porten.rueckAbschliessen({ p_id: auftrag.id, p_ok: true, p_grund: null });
  return r && !r.fehler ? { lief: true, status: r.status } : { lief: false, grund: "server", ...(stumm(r) ? { text: STUMM_TEXT.rueck } : {}) };
}
/** Exécute tous les ordres « faellig » (niveau 4 après le délai). → { gelesen, ausgefuehrt, fehler } */
let faelligeLaufen = null;
/** 23.12.2026 : dans l'app, un seul passage à la fois — le battement et « Mein Zwilling » ouverts ensemble partagent le même. */
export function faelligeAusfuehren(ctx = {}, porten = AUFTRAG_PORTEN) {
  if (porten !== AUFTRAG_PORTEN) return faelligeEinmal(ctx, porten);
  if (!faelligeLaufen) faelligeLaufen = faelligeEinmal(ctx, porten).finally(() => { faelligeLaufen = null; });
  return faelligeLaufen;
}
async function faelligeEinmal(ctx, porten) {
  if (!ausfuehrerAn()) return { gelesen: 0, ausgefuehrt: 0, fehler: 0 };
  const l = await porten.lesen({ p_status: ["faellig"] });
  if (!Array.isArray(l)) return { gelesen: 0, ausgefuehrt: 0, fehler: 0 };
  let ok = 0; let ko = 0; let weg = 0; const angehalten = [];
  for (const gr of sammelGruppen(l, gesteVon)) { const R = await gruppeAusfuehren(gr, gesteVon(gr[0] && gr[0].geste), ctx, (a, sammelnMit) => auftragAusfuehren(a, sammelnMit ? { ...ctx, sammelnMit } : ctx, porten)); R.forEach((r, i) => { if (r.lief) ok += 1; else if (r.grund === "stopp" && r.text) angehalten.push(gr[i].id); else if (!NICHT_DRAN.includes(r.grund)) ko += 1; if (r.grund === "fakt_weg") weg += 1; }); }
  return { gelesen: l.length, ausgefuehrt: ok, fehler: ko, ...(angehalten.length ? { angehalten } : {}), ...(weg ? { fakt_weg: weg } : {}) };   // angehalten : clé Stopp AN seulement · fakt_weg : retenus, leur fait manque (laufTakt1221.js)
} import { appTorSetzen } from "../../modules/v2/kern/appTor.js"; appTorSetzen({ vernetzungGesten: Object.freeze({ stufeHandeln, jaSagen: (a, ctx = {}) => jaSagen(a, ctx, AUFTRAG_PORTEN), neinSagen: (a, grund = "") => neinSagen(a, grund, AUFTRAG_PORTEN), rueckgaengigMachen: (a, ctx = {}) => rueckgaengigMachen(a, ctx, AUFTRAG_PORTEN), auftraegeLesen: (f = {}) => AUFTRAG_PORTEN.lesen(f) }) });   // A61 (DOSSIER) : les gestes de l'exécuteur unique déposés pour la V2 (kern/appTor.js) — A2 et Lot E n'importent plus ce fichier
