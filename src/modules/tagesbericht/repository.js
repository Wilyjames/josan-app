// ============================================================
//  TAGESBERICHT — LA PORTE CLIENT (lot A3, 24.11.2026, SUIVI 1065n).
//  Le serveur (20261124210000_tagesbericht_basis.sql) porte tout : l'interrupteur, qui lit et
//  qui écrit, les tâches permises, la version, « nachgetragen ». Ce fichier appelle ses RPC
//  (contrat §2), sur le modèle de bautagebuch/repository.js.
//
//  CE QUE REND CHAQUE MÉTHODE : la forme du serveur (Bericht, Tag, Team, Stamm, { angewendet }),
//  ou, sur un refus, `{ fehler, code }` — jamais une exception :
//    · `fehler` : le message allemand du serveur (22023 « saisie invalide », 42501, 40001), à
//      montrer tel quel ; un texte générique quand le serveur n'en dit rien de lisible ;
//    · `code`   : le SQLSTATE (null sans réponse du serveur). 40001 (« Ein anderes Gerät war
//      schneller — bitte neu laden ») est rendu TEL QUEL : l'écran recharge, il n'écrase jamais ;
//    · `ohneNetz: true` quand la requête n'a reçu aucune réponse (rien n'est mis en file : un
//      rapport se réécrit, il ne part pas en différé).
//  `istFehler(r)` dit lequel des deux est revenu.
//
//  DÉMO : sous le mode démo de la maison (DEMO de lib/storage.js, ou le harnais ?demo= / ?dev=
//  en DEV), aucune requête ne part — demo.js répond, aux mêmes formes, avec les mêmes règles.
//  Une panne simulée en démo (`demoStoerungSetzen`, ou `?tb_fehler=42501|40001|offline`) est
//  rendue ici exactement comme le serveur ou le réseau la rendraient.
//  PAIE : aucun lien (aucun import de lohn/, abwesenheit/, zeitbefund/, du Stundenzettel).
//
//  LOT 5 (A12, ordre direct du propriétaire 24.11.2026) — Erfassungsstand & Erinnerung
//  (20261124230000_tagesbericht_erinnerung.sql, clés tagesbericht:modul ET tagesbericht:erinnerung) :
//    · standLesen({ von, bis })  → Stand { heute, von, bis, personen:[{ profil_id, email, offen, erfasst, soll,
//      letzter_tag, letzte_erinnerung, heute_erinnert }] } (QM et leitung ; ≤ 62 jours) ;
//    · erinnern({ profil, email, tage, absender }) : ① tagesbericht_erinnern écrit la ligne et rend { id, text } ;
//      ② le CLIENT envoie `text` par le Dispo-Team, AU NOM DE L'EXPÉDITEUR (dispoNachrichtenRepository.senden →
//      la geste serveur existante dispo_nachricht_senden, avec sa cloche) ; ③ tagesbericht_erinnerung_kanal note
//      le canal réel : "team", ou "fehlgeschlagen" (la ligne est archivée : le rappel peut repartir).
//      Rend { id, text, kanal } ou { fehler, code } (et `id`, `kanal` quand le Team a échoué).
//      FIX5 (C2) : le canal se tente deux fois (un second essai). Team en échec ET canal manqué deux fois : la
//      ligne resterait « ausstehend » et bloquerait le jour → { fehler: VERMERK_NICHT…, id, kanal, vermerkFehlt }
//      et l'écran offre « Erneut versuchen » = erinnerungVermerken({ id, kanal }) avec l'issue de l'envoi.
//
//  A+2 (fiche TB.2 FICHE 2) — Datenschutz (20261125100000, clés tagesbericht:modul ET tagesbericht:datenschutz ;
//  l'une absente = 42501 « Datenschutz-Funktionen sind ausgeschaltet ») :
//    · hinweisLesen()                    → Hinweis { aktuell, fassung, am } ;
//    · hinweisBestaetigen(fassung)       → Hinweis (fassung ≠ celle du serveur → 22023 « Veraltete Fassung … ») ;
//    · auskunft({ jahr })                → Auskunft (jahr null : le sommaire) | AuskunftJahr — TOUJOURS soi :
//      aucun paramètre de profil n'existe, ni ici ni au serveur ;
//    · schwaerzen({ profil, datum, thema_id, feld, version }) → Tag (version + 1) ; profil null = soi, un autre :
//      la leitung seule (42501) ; feld "verlauf" sans thema, un texte avec thema (22023) ; 40001 tel quel.
//
//  A+2b (20261125330000, clé tagesbericht:modul SEULE — la GF remplit avant l'allumage de tagesbericht:datenschutz) :
//    · hinweisAngabenLesen()                 → Angaben { felder, version, fassung, vollstaendig, geaendert_am } (tout compte
//      du module) ;
//    · hinweisAngabenSchreiben({ felder, version }) → Angaben (la leitung ; 42501 sinon) ; 22023 saisie ; version dépassée =
//      PT409 au serveur = KONFLIKT_CODE ici (« Neu laden ») ; un rejeu identique rend la ligne telle quelle.
//  A+2b r2 (verdict k97p) — la Fassung EFFECTIVE = le couple (fassung en base, version du texte) :
//    · hinweisLesen() → Hinweis { aktuell, text_aktuell, fassung, text, am, vollstaendig } ;
//    · hinweisBestaetigen(fassung, text = HINWEIS_TEXT_FASSUNG) → tagesbericht_hinweis_bestaetigen(p_fassung, p_textfassung)
//      (l'un ou l'autre ≠ le courant → 22023 « Veraltete Fassung … » ; Angaben incomplètes → 22023 « Der
//      Datenschutzhinweis ist noch nicht vollständig »).
//
//  G3 (Lernen, 20261125230000, clés tagesbericht:modul ET tagesbericht:lernen) — `lernenRepository` :
//    · quellen({ von, bis }) → { berichte } (tagesbericht_team, puis tagesbericht_lesen par personne : la leitung lit
//      tout ; les profil_id ne servent qu'au calcul pur de lernen.js et n'en sortent jamais) ;
//    · lesen() → { darf_entscheiden, entscheide } ; annehmen({ funktion_id, schluessel, titel, gueltig_ab }) ;
//      ablehnen({ funktion_id, schluessel, grund }) — décide qui tient le droit sonder.tagesbericht_lernen_entscheiden (GF + Administrator semés ; 42501 sinon, Teamleiter compris).
//  D2 (étape D « fonctions vivantes », clés tagesbericht:modul ET tagesbericht:vertretung ; l'une absente = 42501
//  « Vertretungs-Funktionen sind ausgeschaltet ») — CONTRAT D1 CONFIRMÉ (migration 20261125200000,
//  docs/tagesbericht/VERTRAG-STUFE-A.md §D) : noms et paramètres sont écrits UNE fois, dans `vertretungRpc` ci-dessous ;
//  la démo rend les mêmes formes et les mêmes refus, dans le même ordre. C'est le SEUL adaptateur de l'étape D
//  (D3 n'en a pas d'autre ; vertretungQuelle.js ne garde que des projections pures).
//  Version dépassée : D1 lève PT409 (jamais le code de sérialisation) ; fehlerAus (et la démo, par `demo`) le rendent KONFLIKT_CODE.
//    · vertretungLesen({ von, bis })  → Vertretung (soi ; ≤ 62 jours) :
//        { von, bis, fenster:[Fenster], zu_vertreten:[{ funktion_id, datum, rang }], kann_nicht:[{ funktion_id, datum }],
//          vertreter:[{ funktion_id, profil_id, rang }] }   // vertreter : qui remplace MES fonctions de titulaire
//        NON-FUITE (T3 §2.6) : jamais un statut, une `quelle`, la fenêtre ni l'identité d'un titulaire ;
//    · vertretungsplanLesen({ von, bis }) → Vertretungsplan (leitung seule ; ≤ 62 jours) :
//        { von, bis, funktionen:[{ id, name, position, geteilt }], tage:[{ funktion_id, datum, traeger, art, rang,
//          werktag, konflikt }], fenster:[Fenster & { quelle }], raenge:[{ zuordnung_id, funktion_id,
//          profil_id, rang, gueltig_ab, gueltig_bis }], kann_nicht:[{ funktion_id, datum, profil_id }] } ;
//    · fensterSchreiben({ fenster:{ id, profil_id, von, bis, archiviert }, version }) → Fenster
//        { id, profil_id, von, bis|null, version, archiviert, rueckwirkend } — soi (profil null) ; un autre : la
//        leitung seule ; un compte bureau et la fenêtre d'un autre : 42501 ; sans motif ; von ≥ 2026-01-01 et
//        ≤ heute + 400, ≤ 400 jours ; RÉTROACTIVE permise, marquée `rueckwirkend` (l'écran demande confirmation) ;
//        rejeu identique et archiver à nouveau = la fenêtre telle quelle ; 22023 (dates, chevauchement), PT409 → KONFLIKT_CODE ;
//    · kannNicht({ funktion_id, datum, zurueck }) → { funktion_id, datum, kann_nicht } — `p_funktion_id` est un TEXTE
//        (code de fonction) ; le remplaçant appelé ce jour seulement (42501), de heute à heute + 90 (22023) ; sans
//        motif ; rejeu = la même réponse ; `zurueck: true` (« Doch vertreten ») ARCHIVE l'absage, jamais un DELETE ;
//    · rangSetzen(zuordnung, rang) / geteiltSetzen(funktion, geteilt) : une op de tagesbericht_stamm_schreiben
//        (T3 §4 : op « zuordnung » + rang, op « funktion » + geteilt) bâtie sur la ligne du Stamm, tout le reste
//        inchangé → { angewendet: 1 } ; 22023 « Rang schon vergeben », « Zwei Hauptverantwortliche … ».
//  G1 (Auftrag, 20261125260000, clés tagesbericht:modul ET tagesbericht:auftrag ; l'une absente = 42501
//  « Aufträge sind ausgeschaltet ») — le todo lui-même s'écrit par la porte existante des todos (auftragDienst.js) :
//    · auftragAbteilungSetzen({ funktion, rolle })  → { funktion_id, rolle } (leitung)
//    · auftragAnlegen({ id, funktion, frist })        → Auftrag (leitung ; porte e18_01 non scharf → 42501)
//    · auftraegeLesen({ datum })                      → { datum, quittung_stunden, auftraege, abteilungen? }
//    · auftragUebernehmen({ id })                     → Auftrag (PT409 « Schon übernommen » → KONFLIKT_CODE)
//  Conflit : le serveur G1 lève PT409 (HTTP 409, jamais rejoué ; règle 20261021225500) ; le mappage PT409 → KONFLIKT_CODE
//  (message du serveur gardé) est celui de FIX6 dans fehlerAus — aucun mappage local à G1.
//    · auftragAuskunft()                              → { quittungen } (Art. 15, toujours soi)
//  DÉMO : aucune requête ; la lecture rend une liste vide, une écriture un refus lisible (auftragDemo.js).
//
//  F2 (concept v7 §4 F2+) — Vorschlag (20261125280000, clés tagesbericht:modul ET tagesbericht:vorschlag ; l'une absente
//  = 42501 « Der Vorschlag ist ausgeschaltet » ; la leitung = 42501) — TOUJOURS soi, aucun paramètre de profil :
//    · vorschlagLesen({ datum })                         → Vorschlag { datum, abgewaehlt, gesperrt, letzter_tag?, verlauf?,
//      auftragsbuch? } (comptes seulement ; null = « nicht gelesen ») ; datum hors [heute − 7 ; heute] → 22023 ;
//    · herkunftLesen({ datum })                          → { datum, herkunft: { <thema_id>: { feld: wert } } } ;
//    · herkunftSetzen({ datum, thema_id, feld, wert })   → { datum, thema_id, herkunft } (wert null = retirer) ;
//    · vorschlagAbwahl(aus)                              → { abgewaehlt } (Art. 21).
//  Rien de ces appels n'envoie un texte du rapport : ni au serveur (les textes partent par tagSchreiben, comme hier),
//  ni à un modèle de langue (décision du propriétaire Q7).
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { harnischOhneNetz } from "../../lib/demoWeltNetz.js";
import { istNetzAusfall, rpcPanne } from "../../lib/netzAusfall.js";
import { demoTagesbericht, demoStoerung } from "./demo.js";
import { demoAuftrag } from "./auftragDemo.js"; import { vorabRpc, REGEL } from "../../lib/refusVorab1218.js"; import { v2BueroRelais } from "./v2BueroRelais.js"; import { vertretungAntwortMerken } from "../v2/anschluss/vertretungErlaubt1221.js";   /* fix:v2_vertretung_nicht_erlaubt_1221 : la V2 garde le refus 42501 (AUS : sans effet) */   // A52 (b) : concept:v2_buero_listen_1219 (AUS : rien)
import { HINWEIS_TEXT_FASSUNG } from "./konstanten.js"; import { heuteIso } from "../../lib/dates.js";
import { schalterAn } from "../../lib/schalterKarte.js";   // M9 (02.12) netz-cockpit-1202 r3 : les deux 55000 du réseau seulement sous netz:cockpit_1202 (hier : sans)
import { vorabGesperrt, refusMerken, bueroSitzung, NICHT_FREIGEGEBEN } from "../zwillingRegler/freigabe1216.js"; import { mzGeteilt } from "./mzGeteilt1218.js";   // FIX-SERVEUR 16.12 B1 : zwilling:freigabe_vorab_1216 (AUS : jamais gesperrt)

export const KONFLIKT_CODE = "40001";
export const OHNE_NETZ_TEXT = "Keine Verbindung — bitte später erneut versuchen.";
const GELESEN_NICHT = "Tagesbericht konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
const KONFLIKT_TEXT = "Ein anderes Gerät war schneller — bitte neu laden";
const KEIN_RECHT_TEXT = "Keine Berechtigung";
// M9 (02.12) netz-cockpit-1202 r2 : deux refus 55000 du réseau dits en mots simples, reconnus au message du serveur (hier : le
// texte générique de l'appel pour tout 55000). Tout autre 55000 garde le texte générique, à l'identique.
export const PROBELAUF_TEXT = "Dafür braucht es zuerst einen Probelauf (Simulation).";
export const STEUERUNG_AUS_TEXT = "Die Steuerung ist ausgeschaltet.";
const PROBELAUF = /nur mit Simulation|Ohne aktuelle Simulation/;   // netz_steuerung_zurueck (remonte), netz_steuerung_simulation_pruefen
const STEUERUNG_AUS = /^Die Steuerung des Netzes ist ausgeschaltet/;   // netz_steuerung_leitung, netz_echt_anwenden
// r3 (M3) : derrière la clé du Cockpit — clé AUS, tout 55000 garde le texte générique d'hier (l'écran AUS à l'identique)
const cockpitTexte = () => { try { return schalterAn("netz:cockpit_1202") === true; } catch { return false; } };
// Les messages que Postgres ou PostgREST écrivent eux-mêmes (anglais) : jamais montrés tels quels.
const TECHNIK = /^(permission denied|function .* does not exist|could not find|invalid input syntax|new row violates|null value in column|duplicate key|JWT|relation .* does not exist)/i;

/** Vrai si `r` est un refus `{ fehler, code }` (et non une donnée du serveur). */
export const istFehler = (r) => !!r && typeof r === "object" && !Array.isArray(r) && typeof r.fehler === "string";

/** Le mode démo de la maison est-il actif ? (relu à chaque appel : la bascule se fait dans la page) */
export function demoAktiv() {
  try { return !!DEMO || harnischOhneNetz(); } catch { return !!DEMO; }
}

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancClientSetzen(c) { bancClient = c || null; }

/** Un refus du serveur (ou une chute du réseau) → `{ fehler, code }`. */
export function fehlerAus(error, generisch = GELESEN_NICHT) {
  if (istNetzAusfall(error)) return { fehler: OHNE_NETZ_TEXT, code: (error && error.code) || null, ohneNetz: true };
  const roh0 = error && error.code != null && String(error.code) !== "" ? String(error.code) : null;
  // FIX6 (20261125120000) : le serveur dit « version dépassée » par PT409 (HTTP 409, jamais rejoué), plus par 40001
  // (PostgREST 14 rejoue 40001 sans fin, cf. 20261021225500). Pour les écrans, c'est le même conflit (KONFLIKT_CODE).
  const code = roh0 === "PT409" ? KONFLIKT_CODE : roh0;
  const roh = error && typeof error.message === "string" ? error.message.trim() : "";
  const lesbar = roh && !TECHNIK.test(roh) ? roh : "";
  if (code === KONFLIKT_CODE) return { fehler: lesbar || KONFLIKT_TEXT, code };
  if (code === "42501") return { fehler: lesbar || KEIN_RECHT_TEXT, code };
  if (code === "22023") return { fehler: lesbar || generisch, code };
  // P0001 (raise sans code) : le message est celui d'une RPC de la maison ; le reste (PGRST…, 42883) reste générique.
  if (code === "P0001" && lesbar) return { fehler: lesbar, code };
  if (code === "55000" && cockpitTexte() && PROBELAUF.test(roh)) return { fehler: PROBELAUF_TEXT, code, probelauf: true, ...(/\bhebt\b/.test(roh) ? { hebt: true } : {}) };   // M9 (02.12) netz-cockpit-1202 r2/r3, clé netz:cockpit_1202 AN seulement (hier : generisch)
  if (code === "55000" && cockpitTexte() && STEUERUNG_AUS.test(roh)) return { fehler: STEUERUNG_AUS_TEXT, code, steuerungAus: true };   // M9 (02.12) netz-cockpit-1202 r2/r3, clé netz:cockpit_1202 AN seulement (hier : generisch)
  return { fehler: generisch, code };
}

/** Un appel au serveur. Chaque méthode écrit `supabase.rpc("tagesbericht_…", …)` avec le nom EN LITTÉRAL :
 *  les relevés de la maison (appels rpc contre les migrations, audits de portes) le lisent dans le code. */
async function aufruf(generisch, rufen) {
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) {
    return fehlerAus(e, generisch);
  }
  const { data, error } = res || {};
  if (rpcPanne(res)) return { fehler: OHNE_NETZ_TEXT, code: error.code || null, ohneNetz: true, serverPanne: true };   // MA-3 24.12 : rien n'est jugé, l'éditeur garde le jour et réessaie
  if (error) return fehlerAus(error, generisch);
  return data;
}

/** Démo : la panne simulée (demo.js, `demoStoerung`) rendue comme le serveur la rendrait, ou null. */
export function demoStoerungAntwort(art, { schreibt = false } = {}) {
  if (art === "offline") return { fehler: OHNE_NETZ_TEXT, code: null, ohneNetz: true };
  if (art === "42501") return { fehler: "Keine Berechtigung — der Tagesbericht gehört zu einem Büro-Konto", code: "42501" };
  if (art === KONFLIKT_CODE && schreibt) return { fehler: KONFLIKT_TEXT, code: KONFLIKT_CODE };
  return null;
}
/** Démo : le magasin répond (copie), en asynchrone comme la porte réelle. Un refus PT409 (version dépassée, D1)
 *  devient KONFLIKT_CODE, comme fehlerAus le fait pour le serveur. */
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn())
  .then((r) => (istFehler(r) && r.code === "PT409" ? { ...r, code: KONFLIKT_CODE } : r));

/** Le jour envoyé : seulement les champs du contrat ; un texte vide vaut null. */
export function tagNutzlast(tag) {
  const t = tag && typeof tag === "object" ? tag : {};
  const text = (v) => { if (v == null) return null; const s = String(v); return s.trim() === "" ? null : s; };
  const leer = (v) => (v == null || String(v).trim() === "" ? null : v);
  return {
    status: leer(t.status),
    von: leer(t.von),
    bis: leer(t.bis),
    eintraege: (Array.isArray(t.eintraege) ? t.eintraege : []).map((e) => ({
      thema_id: e && e.thema_id != null ? e.thema_id : null,
      erledigt: text(e && e.erledigt),
      geplant: text(e && e.geplant),
      zielbezug: text(e && e.zielbezug),
    })),
    // Kompakt (clé tagesbericht:kompakt) : le « Geplant » du jour, SEULEMENT s'il est dans le jour envoyé — absent, le
    // corps d'hier au bit près (le serveur garde alors la valeur du jour telle quelle).
    ...(Object.prototype.hasOwnProperty.call(t, "geplant") ? { geplant: text(t.geplant) } : {}),
  };
}

export const tagesberichtRepository = Object.freeze({
  /** Le rapport d'une période (≤ 400 jours) : le sien (`profil` null), ou celui d'un autre (GF). → Bericht */
  lesen({ profil = null, von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().lesen({ profil, von, bis }));
    return aufruf(GELESEN_NICHT, (supabase) => supabase.rpc("tagesbericht_lesen", { p_profil: profil || null, p_von: von, p_bis: bis }));
  },
  /** Écrire SON jour. `version` = la version lue (null pour un jour neuf). → Tag (version neuve) */
  tagSchreiben({ datum, tag, version = null } = {}) {
    const p_tag = tagNutzlast(tag);
    const p_version = version == null ? null : Number(version);
    if (demoAktiv()) return demo(() => demoTagesbericht().tagSchreiben({ datum, tag: p_tag, version: p_version }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_tag_schreiben", { p_datum: datum, p_tag, p_version }));
  },
  /** Le tableau d'équipe (GF). → Team */
  team({ von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().team({ von, bis }));
    return aufruf(GELESEN_NICHT, (supabase) => vorabRpc("tagesbericht_team", REGEL.LEITUNG, () => supabase.rpc("tagesbericht_team", { p_von: von, p_bis: bis })));   // C2-PROFILE13 (23.12.) : tagesbericht_konto = « leitung » ; le QM (tagesbericht_stand) recevait 403
  },
  /** Le référentiel entier (GF). → Stamm */
  stammLesen() {
    if (demoAktiv()) return demo(() => demoTagesbericht().stammLesen());
    return aufruf("Stammdaten des Tagesberichts konnten nicht geladen werden.", (supabase) => supabase.rpc("tagesbericht_stamm_lesen", {}));
  },
  /** Tenir le référentiel (GF) : 1 à 500 opérations, tout ou rien. → { angewendet: n } */
  stammSchreiben(ops) {
    if (!Array.isArray(ops) || ops.length === 0 || ops.length > 500) return Promise.resolve({ fehler: "Eingabe ungültig — 1 bis 500 Änderungen", code: "22023" });
    if (demoAktiv()) return demo(() => demoTagesbericht().stammSchreiben(ops));
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_stamm_schreiben", { p_ops: ops }));
  },
  /** Lot 5 · le stand de saisie (QM, leitung) sur la période (≤ 62 jours). → Stand */
  standLesen({ von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().standLesen({ von, bis }));
    return aufruf(STAND_NICHT, (supabase) => supabase.rpc("tagesbericht_stand", { p_von: von, p_bis: bis }));
  },
  /** Lot 5 · rappeler à `profil` (e-mail `email`) ses jours `tage` : la ligne au serveur, puis le message par le
   *  Dispo-Team au nom de `absender` ({ id, email, name }), puis le canal noté. → { id, text, kanal } | { fehler, code } */
  async erinnern({ profil, email = null, tage, absender = null } = {}) {
    const liste = Array.isArray(tage) ? [...tage] : [];
    const demoAn = demoAktiv();
    const r = demoAn
      ? await demo(() => demoTagesbericht().erinnern({ profil, tage: liste }), { schreibt: true })
      : await aufruf(ERINNERT_NICHT, (supabase) => supabase.rpc("tagesbericht_erinnern", { p_profil: profil, p_tage: liste }));
    if (istFehler(r)) return r;
    let kanal = "team";
    let teamFehler = null;
    try {
      const senden = bancTeam || (demoAn ? (n) => demoTagesbericht().teamSenden(n) : teamSendenEcht);
      await senden({ id: TEAM_ID_PREFIX + r.id, absender, an: { id: profil, email }, text: r.text });
    } catch (e) {
      kanal = "fehlgeschlagen";
      teamFehler = e;
    }
    const k = await kanalVermerken(demoAn, r.id, kanal);
    if (teamFehler) {
      const grund = teamFehler && typeof teamFehler.message === "string" && teamFehler.message.trim() ? teamFehler.message.trim() : "";
      // FIX5 (C2) : canal manqué deux fois — la ligne reste « ausstehend » (le jour est bloqué) : le dire, et garder
      // de quoi vermerker plus tard (« Erneut versuchen »)
      if (istFehler(k)) return { fehler: VERMERK_NICHT + (grund ? ` (${grund})` : ""), code: null, id: r.id, kanal, vermerkFehlt: true };
      return { fehler: TEAM_NICHT + (grund ? ` (${grund})` : ""), code: null, id: r.id, kanal };
    }
    // le message est parti : un vermerk manqué n'en fait pas un échec (la ligne reste « ausstehend » et compte
    // pour le jour — personne ne rappelle deux fois) ; l'écran dit « gesendet »
    if (istFehler(k)) return { id: r.id, text: r.text, kanal, vermerkFehlt: true };
    return { id: r.id, text: r.text, kanal };
  },
  /** FIX5 (C2) · « Erneut versuchen » : vermerker le canal d'un rappel déjà écrit, avec l'issue de l'envoi
   *  ("team" | "fehlgeschlagen"), un second essai compris. → { id, kanal } | { fehler, code } */
  erinnerungVermerken({ id, kanal } = {}) {
    return kanalVermerken(demoAktiv(), id, kanal);
  },
  /** C1 · la réserve de la KW en cours, de SOI (aucun paramètre ; clés tagesbericht:modul ET tagesbericht:vorrat).
   *  → { von, bis, heute, traeger:[{funktion_id, datum, art}], signale:[{typ, funktion_id, thema_id}] } */
  vorratLesen() {
    if (demoAktiv()) return demo(() => demoTagesbericht().vorratLesen());
    return aufruf(VORRAT_NICHT, (supabase) => supabase.rpc("tagesbericht_vorrat_lesen", {}));
  },
  /** A+2 · le Datenschutzhinweis : la Fassung en vigueur et celle que la personne a confirmée. → Hinweis */
  hinweisLesen() {
    if (demoAktiv()) return demo(() => demoTagesbericht().hinweisLesen());
    return aufruf(HINWEIS_NICHT, (supabase) => supabase.rpc("tagesbericht_hinweis_lesen", {}));
  },
  /** A+2 · « Verstanden » : la personne a lu la Fassung `fassung` (une information, pas un consentement). r2 : avec la
   *  version du texte `text` (défaut : celle du code, le texte que ce client montre) — le couple. → Hinweis */
  hinweisBestaetigen(fassung, text = HINWEIS_TEXT_FASSUNG) {
    const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));
    const args = { p_fassung: zahl(fassung), p_textfassung: zahl(text) };
    if (demoAktiv()) return demo(() => demoTagesbericht().hinweisBestaetigen(args.p_fassung, args.p_textfassung), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_hinweis_bestaetigen", args));
  },
  /** A+2b · les Angaben du Datenschutzhinweis (Art. 13) que la GF remplit (clé tagesbericht:modul seule). → Angaben */
  hinweisAngabenLesen() {
    if (demoAktiv()) return demo(() => demoTagesbericht().hinweisAngabenLesen());
    return aufruf(ANGABEN_NICHT, (supabase) => supabase.rpc("tagesbericht_hinweis_angaben_lesen", {}));
  },
  /** A+2b · écrire les Angaben (la leitung) : `felder` = les champs changés (une clé absente garde sa valeur ; "" vide le
   *  champ) ; `version` = la version LUE (0 tant que rien n'est rempli). → Angaben */
  hinweisAngabenSchreiben({ felder, version } = {}) {
    const args = {
      p_felder: felder && typeof felder === "object" && !Array.isArray(felder) ? felder : null,
      p_version: version == null || version === "" || !Number.isFinite(Number(version)) ? null : Number(version),
    };
    if (demoAktiv()) return demo(() => demoTagesbericht().hinweisAngabenSchreiben(args), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_hinweis_angaben_schreiben", args));
  },
  /** A+2 · l'Auskunft (Art. 15) de SOI : `jahr` null = le sommaire, sinon les jours de l'année, korrekturen comprises.
   *  Aucun profil ne se passe : c'est toujours le compte connecté. → Auskunft | AuskunftJahr */
  auskunft({ jahr = null } = {}) {
    const p_jahr = jahr == null || jahr === "" || !Number.isFinite(Number(jahr)) ? null : Number(jahr);
    if (demoAktiv()) return demo(() => demoTagesbericht().auskunft(p_jahr));
    return aufruf(AUSKUNFT_NICHT, (supabase) => supabase.rpc("tagesbericht_auskunft", { p_jahr }));
  },
  /** A+2 · Schwärzen (Art. 17) : un texte (feld erledigt|geplant|zielbezug, avec sa tâche) ou le Verlauf d'un jour
   *  (feld "verlauf", sans tâche). `profil` null = soi ; `version` = la version LUE. → Tag (version + 1) */
  schwaerzen({ profil = null, datum, thema_id = null, feld, version } = {}) {
    const args = {
      p_profil: profil || null, p_datum: datum == null ? null : datum, p_thema_id: thema_id || null,
      p_feld: feld == null ? null : String(feld), p_version: version == null ? null : Number(version),
    };
    if (demoAktiv()) return demo(() => demoTagesbericht().schwaerzen(args), { schreibt: true });
    return aufruf(SCHWAERZEN_NICHT, (supabase) => supabase.rpc("tagesbericht_text_schwaerzen", args));
  },
  /** G1 · l'Abteilung d'une fonction (leitung ; rolle null = aucune). → { funktion_id, rolle } */
  auftragAbteilungSetzen({ funktion, rolle = null } = {}) {
    const args = { p_funktion: funktion == null ? null : String(funktion), p_rolle: rolle == null || rolle === "" ? null : String(rolle) };
    if (demoAktiv()) return demo(() => demoAuftrag().abteilungSetzen(args), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_auftrag_abteilung_setzen", args));
  },
  /** G1 · un Auftrag naît au serveur (leitung) ; le todo du même id s'écrit ensuite. → Auftrag */
  auftragAnlegen({ id, funktion, frist } = {}) {
    const args = { p_id: id == null ? null : String(id), p_funktion: funktion == null ? null : String(funktion), p_frist: frist || null };
    if (demoAktiv()) return demo(() => demoAuftrag().anlegen(args), { schreibt: true });
    return aufruf(AUFTRAG_NICHT, (supabase) => supabase.rpc("tagesbericht_auftrag_anlegen", args));
  },
  /** G1 · les Aufträge d'un jour (datum null = aujourd'hui) : la leitung tout, un bureau ce qu'il porte. */
  auftraegeLesen({ datum = null } = {}) {
    const args = { p_datum: datum || null };
    if (demoAktiv()) return demo(() => demoAuftrag().lesen(args));
    return aufruf(AUFTRAEGE_NICHT, (supabase) => supabase.rpc("tagesbericht_auftraege_lesen", args));
  },
  /** Mein digitaler Zwilling (clé zwilling:mein_zwilling_1205) : la part de la personne, filtrée AU SERVEUR. Démo : non lue. */
  meinZwillingLesen() {
    if (demoAktiv()) return Promise.resolve({ fehler: "In der Demo nicht verfügbar.", code: null });
    if (vorabGesperrt("tagesbericht_mein_zwilling_lesen", {}, bueroSitzung)) return Promise.resolve({ fehler: NICHT_FREIGEGEBEN, code: "FREIGABE", nichtFreigegeben: true });   // FIX-SERVEUR 16.12 B1
    return mzGeteilt(() => aufruf("Mein digitaler Zwilling konnte nicht geladen werden.", (supabase) => supabase.rpc("tagesbericht_mein_zwilling_lesen", {}))   // VITESSE 4 (perf:mz_schnell_1218 ; AUS : l'appel d'hier) : une lecture en vol partagée
      .then((r) => { if (r && r.fehler) refusMerken("tagesbericht_mein_zwilling_lesen", {}, r.code); return r; }));
  },
  /** Z1 · t7 lignes 144/188 (clé zwilling:q2_konzept_1213 + ein_zustand) : la même part, servie par la file PAR PROFIL. */
  meinZwillingProfilLesen() {
    if (demoAktiv()) return Promise.resolve({ fehler: "In der Demo nicht verfügbar.", code: null });
    // INV (13.12, décision Z1) : le miroir de la file d'abord (écrit, même garde), puis la lecture PURE. Un refus du miroir
    // ne se dit pas ici : la lecture rend le même refus (mêmes gardes), et le client retombe sur la lecture d'hier.
    return aufruf("Mein digitaler Zwilling konnte nicht geladen werden.", async (supabase) => {
      try { await supabase.rpc("zwilling_mein_zwilling_spiegeln", {}); } catch { /* la lecture dit le refus */ }
      return supabase.rpc("zwilling_mein_zwilling_profil_lesen", {});
    });
  },
  /** G1 · « Übernehmen » : la quittance (une seule par Auftrag). → Auftrag */
  auftragUebernehmen({ id } = {}) {
    const args = { p_id: id == null ? null : String(id) };
    if (demoAktiv()) return demo(() => demoAuftrag().uebernehmen(args), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_auftrag_uebernehmen", args));
  },
  /** G1 · Art. 15 : ses propres quittances. → { quittungen } */
  auftragAuskunft() {
    if (demoAktiv()) return demo(() => demoAuftrag().auskunft());
    return aufruf(AUSKUNFT_NICHT, (supabase) => supabase.rpc("tagesbericht_auftrag_auskunft", {}));
  },
  /** F2 · les sources du brouillon de SOI pour `datum` (heute … heute − 7), en COMPTES seulement. Aucun profil ne se
   *  passe : c'est toujours le compte connecté. → Vorschlag */
  vorschlagLesen({ datum } = {}) {
    const p_datum = datum == null ? null : String(datum);
    if (demoAktiv()) return demo(() => demoTagesbericht().vorschlagLesen(p_datum));
    return aufruf(VORSCHLAG_NICHT, (supabase) => supabase.rpc("tagesbericht_vorschlag_lesen", { p_datum }));
  },
  /** F2 · la provenance de SES champs ce jour-là. → { datum, herkunft: { <thema_id>: { feld: wert } } } */
  herkunftLesen({ datum } = {}) {
    const p_datum = datum == null ? null : String(datum);
    if (demoAktiv()) return demo(() => demoTagesbericht().herkunftLesen(p_datum));
    return aufruf(VORSCHLAG_NICHT, (supabase) => supabase.rpc("tagesbericht_herkunft_lesen", { p_datum }));
  },
  /** F2 · poser (ou retirer : `wert` null) la marque « aus Vorschlag » d'UN champ enregistré de son jour. Ni version
   *  ni korrektur au serveur. → { datum, thema_id, herkunft } */
  herkunftSetzen({ datum, thema_id, feld, wert = null } = {}) {
    const args = { p_datum: datum == null ? null : String(datum), p_thema_id: thema_id || null,
      p_feld: feld == null ? null : String(feld), p_wert: wert == null ? null : String(wert) };
    if (demoAktiv()) return demo(() => demoTagesbericht().herkunftSetzen(args), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_herkunft_setzen", args));
  },
  /** F2 · l'opposition (DSGVO Art. 21) : `aus` vrai = plus de Vorschlag ; faux = de nouveau. → { abgewaehlt } */
  vorschlagAbwahl(aus) {
    const p_aus = typeof aus === "boolean" ? aus : null;
    if (demoAktiv()) return demo(() => demoTagesbericht().vorschlagAbwahl(p_aus), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_vorschlag_abwahl", { p_aus }));
  },
});

// ---- G3 · Lernen (20261125230000, clés tagesbericht:modul ET tagesbericht:lernen) ----
const LERNEN_NICHT = "Lernvorschläge konnten nicht geladen werden.";
const ENTSCHEID_NICHT = "Nicht entschieden — bitte erneut versuchen.";
const LERN_SCHLUESSEL = /^[0-9a-z]{1,7}$/;

/** Démo : les décisions de l'onglet (aucun serveur). Mêmes règles que tagesbericht_lernen_* : une décision par
 *  fonction et schluessel, motif 3–300, pas de montant dans le titre ; la tâche passe par l'op « thema » du magasin. */
let demoEntscheide = [];
/** Bancs, et sortie du mode démo : aucune décision de démo. */
export function _demoLernenZuruecksetzen() { demoEntscheide = []; }
const demoRefus = (fehler, code = "22023") => ({ fehler, code });
function demoEntscheidPruefen(funktion_id, schluessel) {
  if (!LERN_SCHLUESSEL.test(String(schluessel || ""))) return demoRefus("Vorschlag ungültig");
  const e = demoEntscheide.find((x) => x.funktion_id === funktion_id && x.schluessel === schluessel);
  if (e) return demoRefus(e.art === "abgelehnt" ? "Vorschlag wurde abgelehnt — er kommt nicht wieder" : "Vorschlag schon übernommen");
  return null;
}

/** G3 · les sources d'une période (≤ 400 jours) pour le calcul des propositions (lernen.js) : le tableau d'équipe,
 *  puis le rapport de chaque personne (tagesbericht_lesen, la leitung lit tout). → { berichte:[Bericht] } | { fehler } */
async function lernQuellenLesen({ von, bis } = {}) {
  const team = await tagesberichtRepository.team({ von, bis });
  if (istFehler(team)) return team;
  const ids = [...new Set((team && Array.isArray(team.personen) ? team.personen : []).map((p) => p && p.profil_id).filter(Boolean))];
  const berichte = [];
  for (const profil of ids) {
    const b = await tagesberichtRepository.lesen({ profil, von, bis });
    if (istFehler(b)) return b;
    berichte.push(b);
  }
  return { berichte };
}

/** G3 · la porte de l'apprentissage (la leitung lit ; le droit sonder.tagesbericht_lernen_entscheiden décide ; le serveur juge). */
export const lernenRepository = Object.freeze({
  /** Les sources (équipe + rapports) des `von`–`bis`. → { berichte } */
  // méthode abrégée (et non `quellen: lernQuellenLesen`) : le banc de la maison interaktion.repository-methodes ne lit
  // que les formes `nom(…) {`, `async nom(`, `nom: (`, `nom: async (` — une référence nue y passait pour un fantôme
  quellen({ von, bis } = {}) { return lernQuellenLesen({ von, bis }); },
  /** Les décisions déjà prises. → { darf_entscheiden, entscheide:[{ funktion_id, schluessel, art, grund, thema_id, am, rolle }] } */
  lesen() {
    if (demoAktiv()) return demo(() => ({ darf_entscheiden: true, entscheide: demoEntscheide.map((e) => ({ ...e })) }));
    return aufruf(LERNEN_NICHT, (supabase) => supabase.rpc("tagesbericht_lernen_lesen", {}));
  },
  /** « Als Thema übernehmen » : l'op « thema » existante, puis la décision (tout ou rien, au serveur). */
  annehmen({ funktion_id, schluessel, titel, gueltig_ab = null } = {}) {
    const args = { p_funktion_id: funktion_id || null, p_schluessel: schluessel || null, p_titel: titel == null ? null : String(titel), p_gueltig_ab: gueltig_ab || null };
    if (demoAktiv()) {
      return demo(() => {
        const r = demoEntscheidPruefen(args.p_funktion_id, args.p_schluessel);
        if (r) return r;
        const t = String(args.p_titel || "").trim();
        if (t.length < 1 || t.length > 120) return demoRefus("Titel: 1 bis 120 Zeichen");
        if (/€|\d\s*(eur|euro)\b|\b(eur|euro)\s*\d|\d,\d{2}(?!\d)/i.test(t)) return demoRefus("Titel mit Betrag — nicht als feste Aufgabe");
        const stamm = demoTagesbericht().stammLesen();
        if (istFehler(stamm)) return stamm;
        const themen = (stamm.themen || []).filter((x) => x.funktion_id === args.p_funktion_id && !x.archiviert);
        const position = Math.min(999, themen.reduce((m, x) => Math.max(m, Number(x.position) || 0), 0) + 1);
        const thema_id = globalThis.crypto.randomUUID();
        const ab = args.p_gueltig_ab || heuteIso();   // M3 c3ox (29.11) : le JOUR DE BERLIN (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
        const w = demoTagesbericht().stammSchreiben([{ art: "thema", id: thema_id, funktion_id: args.p_funktion_id, titel: t, position, gueltig_ab: ab }]);
        if (istFehler(w)) return w;
        demoEntscheide.push({ funktion_id: args.p_funktion_id, schluessel: args.p_schluessel, art: "angenommen", grund: null, thema_id, am: new Date().toISOString(), rolle: "leitung" });
        return { funktion_id: args.p_funktion_id, schluessel: args.p_schluessel, art: "angenommen", thema_id, titel: t, gueltig_ab: ab, position };
      }, { schreibt: true });
    }
    return aufruf(ENTSCHEID_NICHT, (supabase) => supabase.rpc("tagesbericht_lernen_annehmen", args));
  },
  /** « Ablehnen » : motif obligatoire (3 à 300 caractères) ; la proposition ne revient jamais. */
  ablehnen({ funktion_id, schluessel, grund } = {}) {
    const args = { p_funktion_id: funktion_id || null, p_schluessel: schluessel || null, p_grund: grund == null ? null : String(grund) };
    if (demoAktiv()) {
      return demo(() => {
        const r = demoEntscheidPruefen(args.p_funktion_id, args.p_schluessel);
        if (r) return r;
        const g = String(args.p_grund || "").trim();
        if (g.length < 3 || g.length > 300) return demoRefus("Grund ist Pflicht (3 bis 300 Zeichen)");
        const e = { funktion_id: args.p_funktion_id, schluessel: args.p_schluessel, art: "abgelehnt", grund: g, thema_id: null, am: new Date().toISOString(), rolle: "leitung" };
        demoEntscheide.push(e);
        return { funktion_id: e.funktion_id, schluessel: e.schluessel, art: e.art, grund: g, am: e.am, rolle: e.rolle };
      }, { schreibt: true });
    }
    return aufruf(ENTSCHEID_NICHT, (supabase) => supabase.rpc("tagesbericht_lernen_ablehnen", args));
  },
});

// ---- D2 · Vertretung (contrat D1 confirmé, 20261125200000) ----
const VERTRETUNG_NICHT = "Vertretung konnte nicht geladen werden.";
const PLAN_NICHT = "Vertretungsplan konnte nicht geladen werden.";

/** Les RPC de l'étape D (D1, 20261125200000). Le banc les compare à la migration. */
export const VERTRETUNG_RPC = Object.freeze(["tagesbericht_fenster_schreiben", "tagesbericht_kann_nicht", "tagesbericht_vertretung_lesen", "tagesbericht_vertretungsplan"]);

const datumOderNull = (v) => (v == null || String(v).trim() === "" ? null : String(v).trim().slice(0, 10));
const zahlOderNull = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/** La fenêtre envoyée : seulement les champs du contrat — AUCUN motif (un champ glissé n'est jamais transmis). */
export function fensterNutzlast(fenster) {
  const f = fenster && typeof fenster === "object" ? fenster : {};
  return { id: f.id || null, profil_id: f.profil_id || null, von: datumOderNull(f.von), bis: datumOderNull(f.bis), archiviert: f.archiviert === true };
}

/** L'op du référentiel qui pose le rang d'une affectation `vertretung` : la ligne du Stamm telle quelle, + rang.
 *  (D1 : op « zuordnung » + rang 1…20 ; rang null = sans rang ; absent = gardé) */
export function rangOp(zuordnung, rang) {
  const z = zuordnung && typeof zuordnung === "object" ? zuordnung : {};
  return { art: "zuordnung", id: z.id, profil_id: z.profil_id, funktion_id: z.funktion_id, rolle: z.rolle ?? z.art,
    gueltig_ab: z.gueltig_ab, gueltig_bis: datumOderNull(z.gueltig_bis), archiviert: z.archiviert === true, rang: zahlOderNull(rang) };
}

/** L'op du référentiel qui pose la case « geteilte Funktion » (Q6) : la ligne du Stamm telle quelle, + geteilt.
 *  (D1 : op « funktion » + geteilt ; absent = gardé) */
export function geteiltOp(funktion, geteilt) {
  const f = funktion && typeof funktion === "object" ? funktion : {};
  return { art: "funktion", id: f.id, name: f.name, position: f.position ?? 0, archiviert: f.archiviert === true, geteilt: geteilt === true };
}

/** LES ADAPTATEURS : un par RPC de D1, le seul endroit où son nom et ses paramètres sont écrits.
 *  Les noms restent EN LITTÉRAL (relevés de la maison). */
const vertretungRpc = Object.freeze({
  lesen: (supabase, { von, bis }) => supabase.rpc("tagesbericht_vertretung_lesen", { p_von: von ?? null, p_bis: bis ?? null }),
  plan: (supabase, { von, bis }) => supabase.rpc("tagesbericht_vertretungsplan", { p_von: von ?? null, p_bis: bis ?? null }),
  fenster: (supabase, { p_fenster, p_version }) => supabase.rpc("tagesbericht_fenster_schreiben", { p_fenster, p_version }),
  kannNicht: (supabase, { p_funktion_id, p_datum, p_zurueck }) => supabase.rpc("tagesbericht_kann_nicht", { p_funktion_id, p_datum, p_zurueck }),
});

/** D2 · la porte de l'étape D. Mêmes règles que le reste de la porte : la forme du serveur, ou `{ fehler, code }`. */
export const vertretungRepository = Object.freeze({
  /** Mes jours « Funktion zu vertreten », mes fenêtres, mes « Kann nicht », qui remplace mes fonctions. → Vertretung */
  lesen({ von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().vertretungLesen({ von, bis }));
    return aufruf(VERTRETUNG_NICHT, (supabase) => vertretungRpc.lesen(supabase, { von, bis }));
  },
  /** Le Vertretungsplan de la leitung : porteur de chaque fonction chaque jour, fenêtres, rangs. → Vertretungsplan */
  planLesen({ von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoTagesbericht().vertretungsplan({ von, bis }));
    return aufruf(PLAN_NICHT, (supabase) => vorabRpc("tagesbericht_vertretungsplan", REGEL.LEITUNG, () => vertretungRpc.plan(supabase, { von, bis }), { warten: true })).then(v2BueroRelais("vertretungsplanServer")).then((r) => { vertretungAntwortMerken(r); return r; });   // A52 (b) : concept:v2_buero_listen_1219 (AUS : la même réponse, rien de déposé)
  },
  /** Poser, déplacer ou archiver une fenêtre d'absence (« Ich bin abwesend » ; la leitung pour quiconque). → Fenster */
  fensterSchreiben({ fenster, version = null } = {}) {
    const p_fenster = fensterNutzlast(fenster);
    const p_version = zahlOderNull(version);
    if (demoAktiv()) return demo(() => demoTagesbericht().fensterSchreiben({ fenster: p_fenster, version: p_version }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => vertretungRpc.fenster(supabase, { p_fenster, p_version }));
  },
  /** « Kann nicht vertreten » : la fonction passe au rang suivant ce jour-là, sans motif ; `zurueck` (« Doch
   *  vertreten ») retire l'absage en l'ARCHIVANT. → { funktion_id, datum, kann_nicht } */
  kannNicht({ funktion_id, datum, zurueck = false } = {}) {
    const args = { p_funktion_id: funktion_id == null || funktion_id === "" ? null : String(funktion_id), p_datum: datumOderNull(datum), p_zurueck: zurueck === true };
    if (demoAktiv()) return demo(() => demoTagesbericht().kannNicht({ funktion_id: args.p_funktion_id, datum: args.p_datum, zurueck: args.p_zurueck }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => vertretungRpc.kannNicht(supabase, args));
  },
  /** Le rang (1, 2, 3… ; null = sans rang) d'une affectation `vertretung` du Stamm. → { angewendet: 1 } */
  rangSetzen(zuordnung, rang) {
    return tagesberichtRepository.stammSchreiben([rangOp(zuordnung, rang)]);
  },
  /** La case « geteilte Funktion » (deux titulaires en même temps, Q6). → { angewendet: 1 } */
  geteiltSetzen(funktion, geteilt) {
    return tagesberichtRepository.stammSchreiben([geteiltOp(funktion, geteilt)]);
  },
});

// ---- G1 · Auftrag ----
const AUFTRAG_NICHT = "Auftrag nicht gesendet — bitte erneut versuchen.";
const AUFTRAEGE_NICHT = "Aufträge konnten nicht geladen werden.";

// ---- F2 · Vorschlag ----
const VORSCHLAG_NICHT = "Vorschlag konnte nicht geladen werden.";

// ---- A+2 · Datenschutz ----
const HINWEIS_NICHT = "Datenschutzhinweis konnte nicht geladen werden.";
const ANGABEN_NICHT = "Angaben des Datenschutzhinweises konnten nicht geladen werden.";
const AUSKUNFT_NICHT = "Meine Daten konnten nicht geladen werden.";
const SCHWAERZEN_NICHT = "Nicht geschwärzt — bitte erneut versuchen.";
const VORRAT_NICHT = "Wochenvorrat konnte nicht geladen werden.";   // C1 (tagesbericht_vorrat_lesen)

// ---- lot 5 · le canal Team ----
const STAND_NICHT = "Tagesbericht-Stand konnte nicht geladen werden.";
const ERINNERT_NICHT = "Erinnerung nicht gesendet — bitte erneut versuchen.";
export const TEAM_NICHT = "Über Team nicht gesendet — bitte erneut versuchen.";
/** FIX5 (C2) : Team en échec ET le canal non vermerké après deux essais — la ligne bloque encore le jour. */
export const VERMERK_NICHT = "Über Team nicht gesendet, und der Fehlschlag ist noch nicht vermerkt — bis dahin gilt „Heute schon erinnert“. Bitte „Erneut versuchen“.";
/** Le canal d'un rappel : deux essais (un second essai après un échec). */
const KANAL_VERSUCHE = 2;
async function kanalVermerken(demoAn, id, kanal) {
  let k = null;
  for (let i = 0; i < KANAL_VERSUCHE; i += 1) {
    k = demoAn
      ? await demo(() => demoTagesbericht().erinnerungKanal({ id, kanal }))
      : await aufruf(ERINNERT_NICHT, (supabase) => supabase.rpc("tagesbericht_erinnerung_kanal", { p_id: id, p_kanal: kanal }));
    if (!istFehler(k)) return k;
  }
  return k;
}
/** L'identifiant du message dans le Team : le même rappel envoyé deux fois = un seul message (la maison dédoublonne). */
export const TEAM_ID_PREFIX = "tb-erinnerung-";
/** Le lien du message : il ouvre « Mein Tagesbericht » chez la personne. */
export const TEAM_BEZUG = Object.freeze({ view: "tagesbericht", titel: "Mein Tagesbericht" });

let bancTeam = null;
/** Bancs : poser un canal Team simulé (fn({ id, absender, an, text })), sinon le Dispo-Team réel. */
export function _bancTeamSetzen(fn) { bancTeam = typeof fn === "function" ? fn : null; }

/** Le message direct du Dispo-Team, au nom de l'expéditeur (la geste serveur dispo_nachricht_senden pose
 *  l'expéditeur = auth.uid() ; la cloche part comme pour tout message direct). Lève si le Team refuse. */
async function teamSendenEcht({ id, absender, an, text }) {
  const { dispoNachrichtenRepository } = await import("../dispoteam/nachrichtenRepository.js");
  const ich = absender && typeof absender === "object" ? absender : {};
  let kontoId = ich.id || "";
  if (!kontoId) { try { kontoId = (await import("../../lib/storage.js")).kontoAktuell() || ""; } catch { kontoId = ""; } }
  const r = await dispoNachrichtenRepository.senden({
    id, von: { id: kontoId, email: ich.email || "" }, vonName: ich.name || "",
    an: [{ id: an.id, email: an.email || "" }], text, art: "nachricht", bezug: TEAM_BEZUG,
  });
  if (!r || !r.nachricht) throw new Error("Team hat die Nachricht nicht angenommen");
  return r;
}

// ============================================================
//  SECTION E · ZIELE (étape E1–E3, 25.11.2026 ; serveur 20261125240000_tagesbericht_ziele.sql, clé
//  tagesbericht:ziele EN PLUS de tagesbericht:modul). Mêmes formes de retour que plus haut : la donnée du
//  serveur, ou `{ fehler, code }` (jamais une exception). En démo : demo.js, section E (demoZiele).
//    · zieleLesen({ von, bis })                 → { heute, hindernis_arten, ziele:[Ziel], bezuege:[{ datum, thema_id, ziel_id, hindernis_art }] }
//    · zieleSchreiben(ops)                      → { angewendet, ziele:[Ziel] }   (1 à 50 ops, tout ou rien)
//    · messpunktSchreiben({ ziel_id, datum, wert, notiz }) → [{ datum, wert, notiz }]
//    · zielbezugSchreiben({ datum, bezuege })   → { datum, bezuege:[…] }  (la version du jour ne change pas)
//    · zieleJauge({ von, bis })                 → { von, bis, ziele:[{ ziel_id, funktion_id, klein, n_bezuege, letzte_hindernisse }],
//                                                   tafel:[{ funktion_id, art, klein, n_tage, wiederkehrend }], team:{ n_bezuege, hindernis_tage } }
//    · hindernisAuszuege({ funktion, art, von, bis }) → { klein, auszuege:[{ datum, thema_id, thema, text }] }
//  Aucune de ces formes ne porte un profil_id, sauf un Entwicklungsziel (lu par la personne et la leitung).
// ============================================================
const ZIELE_NICHT = "Ziele konnten nicht geladen werden.";
let demoZieleModul = null;
/** Démo : le magasin E (chargé à la demande, comme la porte réelle). */
const demoZ = (fn, art = {}) => Promise.resolve()
  .then(async () => { if (!demoZieleModul) demoZieleModul = await import("./demo.js"); return demoStoerungAntwort(demoStoerung(), art) || fn(demoZieleModul.demoZiele()); });

export const zieleRepository = Object.freeze({
  zieleLesen({ von, bis } = {}) {
    if (demoAktiv()) return demoZ((d) => d.zieleLesen({ von, bis }));
    return aufruf(ZIELE_NICHT, (supabase) => supabase.rpc("tagesbericht_ziele_lesen", { p_von: von, p_bis: bis }));
  },
  zieleSchreiben(ops) {
    if (!Array.isArray(ops) || ops.length === 0 || ops.length > 50) return Promise.resolve({ fehler: "Eingabe ungültig — 1 bis 50 Änderungen", code: "22023" });
    if (demoAktiv()) return demoZ((d) => d.zieleSchreiben(ops), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_ziele_schreiben", { p_ops: ops }));
  },
  messpunktSchreiben({ ziel_id, datum, wert = null, notiz = null } = {}) {
    const w = wert == null || wert === "" ? null : Number(wert);
    if (demoAktiv()) return demoZ((d) => d.messpunktSchreiben({ ziel_id, datum, wert: w, notiz }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_messpunkt_schreiben",
      { p_ziel_id: ziel_id, p_datum: datum, p_wert: w, p_notiz: notiz == null || String(notiz).trim() === "" ? null : String(notiz) }));
  },
  zielbezugSchreiben({ datum, bezuege } = {}) {
    const liste = (Array.isArray(bezuege) ? bezuege : []).map((b) => ({
      thema_id: b && b.thema_id != null ? b.thema_id : null,
      ziel_id: b && b.ziel_id ? b.ziel_id : null,
      hindernis_art: b && b.hindernis_art ? b.hindernis_art : null,
    }));
    if (demoAktiv()) return demoZ((d) => d.zielbezugSchreiben({ datum, bezuege: liste }), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_zielbezug_schreiben", { p_datum: datum, p_bezuege: liste }));
  },
  zieleJauge({ von, bis } = {}) {
    if (demoAktiv()) return demoZ((d) => d.zieleJauge({ von, bis }));
    return aufruf(ZIELE_NICHT, (supabase) => supabase.rpc("tagesbericht_ziele_jauge", { p_von: von, p_bis: bis }));
  },
  hindernisAuszuege({ funktion, art, von, bis } = {}) {
    if (demoAktiv()) return demoZ((d) => d.hindernisAuszuege({ funktion, art, von, bis }));
    return aufruf(ZIELE_NICHT, (supabase) => supabase.rpc("tagesbericht_hindernis_auszuege", { p_funktion: funktion, p_art: art, p_von: von, p_bis: bis }));
  },
});

// ============================================================
//  SECTION A+3 · DSGVO DES ÉTAPES (20261125310000, clé tagesbericht:datenschutz ET la clé de l'étape :
//  tagesbericht:dialog pour B, tagesbericht:ziele pour E ; aucune clé neuve). Mêmes formes de retour que plus haut.
//    · stufenSchwaerzen({ objekt, id, feld, version }) → { objekt, id, feld, geschwaerzt: true, durch, version }
//      objekt "rueckmeldung" (feld "text"), "weitergabe" ("notiz"), "ziel" ("titel" | "beschreibung" | "warum" |
//      "stand_notiz"), "schritt" ("titel"), "messpunkt" ("notiz") ; `version` = celle rendue par l'Auskunft
//      (tagesbericht_auskunft : sections dialog / ziele). Refus : 42501 (droit, clé), 22023 (rien à schwärzen,
//      objet ou champ inconnu), PT409 → KONFLIKT_CODE (version dépassée : relire l'Auskunft).
//  L'Auskunft (auskunft({ jahr }) plus haut) rend en plus, sous la clé de chaque étape : `dialog`, `ziele`,
//  `vertretung` (sommaire) et `zielbezuege` (une année). En démo : aucune étape n'est servie — refus 42501.
// ============================================================
const STUFEN_SCHWAERZEN_NICHT = "Nicht geschwärzt — bitte erneut versuchen.";
export const STUFEN_SCHWAERZEN_FELDER = Object.freeze({
  rueckmeldung: Object.freeze(["text"]), weitergabe: Object.freeze(["notiz"]),
  ziel: Object.freeze(["titel", "beschreibung", "warum", "stand_notiz"]), schritt: Object.freeze(["titel"]), messpunkt: Object.freeze(["notiz"]),
});

export const dsgvoStufenRepository = Object.freeze({
  /** A+3 · Schwärzen (Art. 17) d'un texte de B ou E. → { objekt, id, feld, geschwaerzt, durch, version } */
  stufenSchwaerzen({ objekt, id, feld, version } = {}) {
    const felder = STUFEN_SCHWAERZEN_FELDER[objekt];
    if (!felder || !felder.includes(feld) || !id) return Promise.resolve({ fehler: "Schwärzen: Objekt oder Feld ungültig", code: "22023" });
    if (demoAktiv()) return demo(() => ({ fehler: "In der Demo nicht verfügbar", code: "42501" }), { schreibt: true });
    return aufruf(STUFEN_SCHWAERZEN_NICHT, (supabase) => supabase.rpc("tagesbericht_stufen_schwaerzen",
      { p_objekt: objekt, p_id: id, p_feld: feld, p_version: version == null ? null : Number(version) }));
  },
});
