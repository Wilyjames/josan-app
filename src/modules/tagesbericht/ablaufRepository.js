// ============================================================
//  TAGESBERICHT · G2 — ABLAUF : LA PORTE CLIENT ET LES GESTES (clé tagesbericht:ablauf).
//  Serveur : 20261125270000_tagesbericht_ablauf.sql (modèles, porteur du jour). Dossiers : state:ketten
//  (code générique `funktion_folge`, src/lib/ketten). Tâches : state:koordination.todos.
//
//  ablaufRepository (RPC ; rend la donnée du serveur ou `{ fehler, code }`, jamais une exception) :
//    · lesen()                       → [Ablauf]                     (leitung)
//    · schreiben(ablauf)             → Ablauf (version + 1)         (leitung ; PT409 → KONFLIKT_CODE)
//    · empfaenger({ funktion, datum })→ { funktion_id, datum, besetzt, empfaenger:[id] }   (leitung, bureau)
//    · weitergabeEintragen({ ketteId, nr }) → le porteur de l'étape nr inscrit le relais de SON étape au dossier
//                                     (jugé au serveur : tagesbericht_ablauf_weitergabe_eintragen ; aucun droit neuf)
//
//  ablaufGesten (chaque geste rend `{ … }` ou `{ refus: { code, text } }` / `{ fehler }`, jamais une exception) :
//    · starten({ modell, funktionen, anlass, ich })   GF : ouvrir le dossier (copie FIGÉE du modèle), le oui de
//      l'étape 1 (le bouton unique ne couvre QUE l'étape 1 : SAMMEL_JA_ERLAUBT = false), poser sa tâche ;
//    · weitergeben({ aufgabeId, ich, heute, mitWeitergabe })   la personne qui porte l'étape n : « Erledigt
//      melden » (mitWeitergabe faux) ou « Erledigt melden und an ‹Funktion› weitergeben » — UN geste : sa tâche
//      faite, puis la tâche de l'étape n + 1 chez qui porte la fonction aujourd'hui. Le porteur suivant est lu
//      AVANT toute écriture : fonction non couverte ou ambiguë → refus, rien n'est écrit. Écrit dans
//      state:koordination (droit `koordination`, tous les profils), puis demande au SERVEUR d'inscrire le relais
//      de son étape au dossier (weitergabeEintragen : porteur du jour seulement) — aucun droit neuf ;
//    · leitungWeitergeben({ ketteId, nr, ich })   la GF relaie une étape qui attend (oui + exécution par le
//      moteur : le refus `vorgaenger_offen` y garde l'ordre) ;
//    · nachziehen({ ketteId })                    inscrire au dossier les relais faits par geste (le oui reste
//      celui de la personne qui a relayé : son nom et son profil, lus sur la tâche qu'elle a posée) ;
//    · abbrechen({ ketteId, grund, ich })         interrompre (motif obligatoire ; rien n'est effacé) ;
//    · liste() / meine({ kontoId })               les dossiers et l'état vivant ; mes étapes ouvertes.
//  PAIE : aucun lien. Une étape vers la fonction Lohn reste un TEXTE de tâche (P5).
// ============================================================
import { ohneZusatz } from "../../lib/ablaufZusatz.js"; import { DEMO } from "../../lib/storage.js";
import { fehlerAus, istFehler } from "./repository.js";
import {
  FOLGE_KETTE, folgeSchrittCode, ablaufRefus, ablaufPruefen, ablaufKopie, ablaufNutzlast, folgeKontextFehler,
  folgeAufgabeId, folgeAufgabeEntwurf, empfaengerAus, aufgabeFertig, weitergabePruefen, folgeLage,
  meineFolgeAufgaben, folgeNrVonAufgabe, folgeSchritt,
  imProfilErledigt, schrittMitProfil, profilEmpfaengerAus,   // PROFIL lot 1 (clé netz:profil_empfang_1206 ; AUS : jamais atteints)
  schrittTeile, teilAufgabeId, teilNrVonAufgabe, teileOffen,   // M3-P2 lot 2 (clé netz:profil_teile_1206 ; AUS : jamais atteints)
} from "./ablauf.js";
import { empfaengerLesen, profilEmpfangLesen } from "./ablaufKette.js";
import { ketteAktuell, dossierModellLesen } from "./ablaufKette.js";   // lot DP (08.12) : clé netz:dossier_profil_aktuell_1208 (AUS : jamais atteints)
import { dossierProfilAn, ketteMitModell } from "./dossierProfil.js";   // lot DP
import { profilEmpfangAn, rollenVon } from "./profilEmpfang.js";
import { ablaufSichtAn, anlassText, meldeRolle } from "./ablaufSicht.js"; import { anlassBrauchtNamen, anlassKlar, anlassNamenLesen } from "./anlassName.js"; import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js";   // M3-AS (07.12) : clé tagesbericht:ablauf_sicht_1207 (AUS : rien ne change)
import { berlinTagPlus } from "../../lib/dates.js"; import { altWegAn, istAltAblauf } from "../../lib/altWeg1217.js";
import { schliessenKatalogAn, katalogDarfSchliessen } from "../zwillingRegler/schliessen.js";   // Z1 (13.12) : clé zwilling:schliessen_katalog_1213 (AUS : jamais appelé)
import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { fehlerKlartext } from "../../lib/fehlerKlartext.js";   // N1 (13.12)

/** C2-BLOCKADEN (23.12) : un dossier d'un Ablauf supprimé le 17.12. (même clé, hotfix:alt_weg_1217) n'attend plus personne : il ne se montre ni ne se compte. Le Monatsabschluss (paie) reste comme hier ; rien n'est effacé. */
const AUFGABE_ZU = Object.freeze(["erledigt", "geprueft", "storniert", "verworfen"]);   // JUMEAU-2 24.12 : une tâche fermée ne se referme pas
const alterDossier = (k) => { const id = k.kontext && k.kontext.folge && k.kontext.folge.modell && k.kontext.folge.modell.id; return altWegAn() && istAltAblauf(id) && !/lohn/i.test(String(id)); };

export const GELESEN_NICHT = "Abläufe konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Ablauf nicht gespeichert — bitte erneut versuchen.";
const EMPFAENGER_NICHT = "Wer die Funktion trägt, konnte nicht gelesen werden.";
const EINGETRAGEN_NICHT = "Die Weitergabe ist gesetzt, aber noch nicht im Ablauf eingetragen.";
export const DEMO_TEXT = "Abläufe sind in der Demo nicht verfügbar.";
const QE_NICHT = "Q-E nicht angelegt — bitte erneut versuchen.";   // M9 (02.12) netz-qe-saisie (hier : rien)
/** Les clés lues par `liste()` : la chute de l'une d'elles est une erreur de lecture, pas une liste vide. */
const LISTE_QUELLEN = Object.freeze(["state:ketten", "state:koordination"]);

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancClientSetzen(c) { bancClient = c || null; }

function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }

async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}

export const ablaufRepository = Object.freeze({
  /** Les modèles (leitung), archivés compris. → [Ablauf] */
  lesen() {
    return aufruf(GELESEN_NICHT, (supabase) => supabase.rpc("tagesbericht_ablaeufe_lesen", {}));
  },
  /** Créer / modifier / archiver un modèle (leitung). `version` = la version lue (null pour un neuf). → Ablauf */
  schreiben(ablauf) {
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_ablauf_schreiben", { p_ablauf: ablaufNutzlast(ablauf) }));
  },
  /** Qui porte `funktion` le `datum` (règle de D1 côté serveur ; leitung : heute − 7 … heute + 7). Jamais le statut. → { besetzt, empfaenger } */
  empfaenger({ funktion, datum } = {}) {
    return aufruf(EMPFAENGER_NICHT, (supabase) => supabase.rpc("tagesbericht_ablauf_empfaenger", { p_funktion: funktion || null, p_datum: datum || null }));
  },
  /** Le PORTEUR de l'étape `nr` (ce jour-là, jugé au serveur) inscrit au dossier le relais de SON étape — rien
   *  d'autre (décision du propriétaire du 25.11 ; aucun droit neuf). → { kette_id, nr, eingetragen, unveraendert } */
  weitergabeEintragen({ ketteId, nr } = {}) {
    return aufruf(EINGETRAGEN_NICHT, (supabase) => supabase.rpc("tagesbericht_ablauf_weitergabe_eintragen", { p_kette_id: ketteId || null, p_nr: Number(nr) || null }));
  },
  /** M9 (02.12) netz-qe-saisie : la fiche Q-E écrite UNE fois par le serveur (20261202000100), au clic de la Leitung (son JWT),
   *  aucun argument. → { aufgaben, fristen, ablaeufe, ergaenzt, offen } | { fehler, code } (hier : rien) */
  /** PROFIL lot 1 : le profil a-t-il un membre actif ? (clé AUS : 55000 au serveur) → { profil, anzahl, besetzt } — un nombre, jamais un nom */
  profilEmpfang({ profil } = {}) {
    return aufruf(EMPFAENGER_NICHT, (supabase) => supabase.rpc("netz_profil_empfang", { p_profil: profil || null }));
  },
  /** lot DP : ce que le modèle à jour ajoute aux étapes figées (un dossier, ou tous : null). Clé AUS : 55000 au serveur (jamais appelé). */
  dossierProfil({ ketteId = null } = {}) {
    return aufruf(GELESEN_NICHT, (supabase) => supabase.rpc("netz_dossier_profil_lesen", { p_kette_id: ketteId || null }));
  },
  qeAnlegen() {
    return aufruf(QE_NICHT, (supabase) => supabase.rpc("netz_qe_saisie_1202", {}));
  },
});

// ---- les gestes ----
const txt = (v) => (v == null ? "" : String(v).trim());
let bancTore = null;
/** Bancs : poser `{ ketten, todos }` (sinon kettenRepository et todoRepository de la maison). */
export function _bancToreSetzen(t) { bancTore = t || null; }
async function tore() {
  if (bancTore) return bancTore;
  const [{ kettenRepository }, { todoRepository }] = await Promise.all([
    import("../../lib/ketten/repository.js"), import("../todo/repository.js")]);
  return { ketten: kettenRepository, todos: todoRepository };
}
const alsFehler = (e) => ({ fehler: (txt(e && e.message) && fehlerKlartext(txt(e.message))) || "Nicht gespeichert — bitte erneut versuchen." });   // N1 : jamais le texte technique brut
async function todosLesen(todos) {
  const u = await todos.uebersicht();
  return u && Array.isArray(u.todos) ? u.todos : [];
}

export const ablaufGesten = Object.freeze({
  /** GF : démarrer une chaîne depuis un modèle. → { kette, art } | { refus } | { fehler } */
  async starten({ modell, funktionen = null, anlass, ich = {} } = {}) {
    try {
      if (modell && modell.archiviert) return ablaufRefus("archiviert");
      const p = ablaufPruefen({ id: modell && modell.id, name: modell && modell.name, schritte: modell && modell.schritte }, { funktionen });
      if (p.refus) return p;
      const kontext = { folge: ablaufKopie(modell, funktionen), anlass: txt(anlass) };
      const f = folgeKontextFehler(kontext);
      if (f) return ablaufRefus(f);
      const { ketten } = await tore();
      const von = txt(ich.name) || null, drole = txt(ich.drole) || null;
      const v = await ketten.vorbereiten({ kette: FOLGE_KETTE, kontext, von, drole });
      if (!v || v.refus) return v || { fehler: "Kette nicht geöffnet." };
      const id = v.kette.id;
      const st = await ketten.starten({ ketteId: id, von, drole });
      if (st && st.refus) return st;
      const x = await ketten.schrittAusfuehren({ ketteId: id, schritt: folgeSchrittCode(1), von, drole });
      return x;
    } catch (e) { return alsFehler(e); }
  },

  /**
   * Le porteur de l'étape n : « Erledigt melden » (mitWeitergabe faux) ou « … und an ‹Funktion› weitergeben ».
   * → { erledigt, weitergegeben, unveraendert? } | { refus } | { fehler }
   */
  async weitergeben({ aufgabeId, ich = {}, heute, mitWeitergabe = true } = {}) {
    try {
      const { ketten, todos } = await tore();
      const alle = await todosLesen(todos);
      const aufgabe = alle.find((t) => t && t.id === txt(aufgabeId)) || null;
      if (!aufgabe || aufgabe.refTabelle !== "ketten") return ablaufRefus("nicht_dein_schritt");
      const kette = await ketteAktuell(await ketten.holen(aufgabe.refId));   // lot DP : étape figée sans profil ni parties → ceux du modèle à jour (clé AUS : le dossier tel quel ; hier : await ketten.holen(…))
      let p = weitergabePruefen({ kette, aufgabe, kontoId: ich.kontoId, rollen: rollenVon(ich) });   // PROFIL lot 1 : `rollen` (lu seulement clé AN)
      // Z1 (13.12, clé zwilling:schliessen_katalog_1213) : refusé comme « pas ton étape » → le serveur dit si le catalogue me la
      //  donne (profil nommé ou Vertretung du jour ; jamais paie/geld). AUS : schliessenKatalogAn() faux, la règle d'hier.
      if (p.refus && p.refus.code === "nicht_dein_schritt" && kette && schliessenKatalogAn()) {
        const d = await katalogDarfSchliessen(kette.id, folgeNrVonAufgabe(aufgabe));
        if (d.darf) p = weitergabePruefen({ kette, aufgabe, kontoId: ich.kontoId, rollen: rollenVon(ich), katalogDarf: true });
      }
      if (p.refus) return p;
      // M3-P2 lot 2 : une partie faite alors que d'autres parties de l'étape restent ouvertes → pas de relais (clé AUS : [])
      const nochOffen = p.teil != null ? teileOffen(kette, p.nr, alle, aufgabe.id) : [];
      const naechster = mitWeitergabe && !nochOffen.length ? p.naechster : null;
      const nextTeile = naechster ? schrittTeile(naechster) : null;   // M3-P2 lot 2 : l'étape suivante à parties (clé AUS : null)
      const nextId = naechster ? (nextTeile ? teilAufgabeId(kette.id, naechster.nr, 1) : folgeAufgabeId(kette.id, naechster.nr)) : null;   // M3-P2 lot 2 (hier : folgeAufgabeId seul)
      const schonDa = nextId ? alle.find((t) => t && t.id === nextId) || null : null;
      // le porteur suivant AVANT toute écriture : rien n'est écrit si la fonction n'est pas couverte
      let empf = null;
      const teilEmpf = [];   // M3-P2 lot 2 : un destinataire par partie, tous lus avant d'écrire
      if (naechster && !schonDa && nextTeile) {
        for (const t of nextTeile) {
          const e = profilEmpfaengerAus(await profilEmpfangLesen(t.profil), t.profil);
          if (e.refus) return e;
          teilEmpf.push(e);
        }
      } else if (naechster && !schonDa) {
        empf = schrittMitProfil(naechster)   // PROFIL lot 1 : étape à profil → le profil (ou la Leitung s'il est vide) ; sinon la règle d'hier
          ? profilEmpfaengerAus(await profilEmpfangLesen(naechster.profil), naechster.profil)
          : empfaengerAus(await empfaengerLesen(naechster.funktion_id, heute));
        if (empf.refus) return empf;
      }
      const vorher = aufgabeFertig(aufgabe);
      const alsRolle = ablaufSichtAn() ? meldeRolle(aufgabe, ich, rollenVon(ich)) : txt(ich.drole);   // M3-AS : le profil du compte qui porte la tâche (AUS : le profil courant, hier)
      // M3 audit-fix 08.12 (10) : l'étape SUIVANTE se pose d'abord, la mienne se ferme ensuite. Dans l'ordre d'hier, un
      // échec entre les deux laissait ma tâche « erledigt » et aucune suivante — plus de bouton pour reprendre. Ici, un
      // échec laisse ma tâche ouverte : le même geste se rejoue (la suivante déjà posée est reconnue, `schonDa`).
      for (const [i, e] of teilEmpf.entries()) {   // M3-P2 lot 2 : une tâche par partie de l'étape suivante
        await todos.todoSpeichern(folgeAufgabeEntwurf({ kette, nr: naechster.nr, empfaengerId: e.id, teil: i + 1,
          von: txt(ich.name) || null, drole: alsRolle || null, heute, vorgaengerId: aufgabe.id, ...(e.rolle ? { rolle: e.rolle } : {}) }));
      }
      if (naechster && !schonDa && !nextTeile) {
        await todos.todoSpeichern(folgeAufgabeEntwurf({ kette, nr: naechster.nr, empfaengerId: empf.id,
          von: txt(ich.name) || null, drole: alsRolle || null, heute, vorgaengerId: aufgabe.id, ...(empf.rolle ? { rolle: empf.rolle } : {}) }));
      }
      if (!vorher) {
        await todos.todoStatus({ id: aufgabe.id, status: "erledigt", wer: txt(ich.name) || null,
          rolle: alsRolle || undefined, konto: txt(ich.kontoId) });
      }
      // puis le serveur inscrit le relais au dossier — SEULEMENT si l'appelant porte l'étape ce jour-là (sinon
      // refus nommé ; la tâche reste posée et « Weitergaben eintragen » de la GF reste le rattrapage)
      let eingetragen = null;
      if (naechster) {
        const r = await ablaufRepository.weitergabeEintragen({ ketteId: kette.id, nr: naechster.nr - 1 });
        eingetragen = !istFehler(r) && !!r && r.eingetragen === naechster.nr;
      }
      return { erledigt: aufgabe.id, weitergegeben: nextId, ...(naechster ? { eingetragen } : null),
        ...(vorher && (!naechster || schonDa) ? { unveraendert: true } : null),
        ...(nochOffen.length ? { wartetAufTeile: nochOffen } : null) };   // M3-P2 lot 2 (clé AUS : jamais)
    } catch (e) { return alsFehler(e); }
  },

  /** GF : relayer une étape qui attend (le moteur garde l'ordre par `vorgaenger_offen`). */
  async leitungWeitergeben({ ketteId, nr, ich = {} } = {}) {
    try {
      const { ketten } = await tore();
      const von = txt(ich.name) || null, drole = txt(ich.drole) || null;
      const code = folgeSchrittCode(nr);
      const f = await ketten.freigeben({ ketteId, schritte: [code], von, drole });
      if (f && f.refus) return f;
      return await ketten.schrittAusfuehren({ ketteId, schritt: code, von, drole });
    } catch (e) { return alsFehler(e); }
  },

  /** Inscrire au dossier les relais faits par geste : le oui de la personne qui a relayé (nom, profil lus sur
   *  la tâche qu'elle a posée), puis l'étape (la tâche déjà posée n'est jamais réécrite). → { eingetragen:[nr] } */
  async nachziehen({ ketteId } = {}) {
    try {
      const { ketten, todos } = await tore();
      const kette = await ketteAktuell(await ketten.holen(ketteId));   // lot DP (clé AUS : le dossier tel quel ; hier : await ketten.holen(ketteId))
      if (!kette) return ablaufRefus("kette_unbekannt");
      if (kette.abgebrochen) return ablaufRefus("kette_abgebrochen");
      const lage = folgeLage(kette, await todosLesen(todos));
      const eingetragen = [], blieb = [];
      for (const z of lage) {
        if (!z.nachziehen) continue;
        const code = folgeSchrittCode(z.nr);
        const von = txt(z.aufgabe.gesetztVon) || null, drole = txt(z.aufgabe.zugewiesenVon) || null;
        if (!von) { blieb.push({ nr: z.nr, code: "ohne_person" }); continue; }
        const f = await ketten.freigeben({ ketteId, schritte: [code], von, drole });
        if (f && f.refus) { blieb.push({ nr: z.nr, code: f.refus.code }); continue; }
        const x = await ketten.schrittAusfuehren({ ketteId, schritt: code, von, drole });
        if (x && x.art === "erledigt") eingetragen.push(z.nr); else blieb.push({ nr: z.nr, code: (x && x.refus && x.refus.code) || (x && x.fehler && x.fehler.code) || "unbekannt" });
      }
      return { eingetragen, blieb };
    } catch (e) { return alsFehler(e); }
  },

  /** Interrompre une chaîne (motif obligatoire ; ce qui est fait reste fait). */
  async abbrechen({ ketteId, grund, ich = {} } = {}) {
    try {
      const { ketten, todos } = await tore();
      const r = await ketten.abbrechen({ ketteId, grund, von: txt(ich.name) || null, drole: txt(ich.drole) || null });
      if (!r || r.art !== "abgebrochen") return r;
      // JUMEAU-2 24.12 : un dossier arrêté ne laisse plus sa tâche ouverte chez son porteur — chaque tâche encore ouverte du dossier
      // passe à « storniert » par la porte des tâches (ses gardes décident ; le motif reste dans le dossier arrêté) ; ce qui est fait reste fait.
      const blieb = [];
      for (const t of (await todosLesen(todos)).filter((x) => x && String(x.id || "").startsWith(`kette:${ketteId}:folge_`) && !AUFGABE_ZU.includes(x.status))) {
        try { await todos.todoStatus({ id: t.id, status: "storniert", wer: txt(ich.name) || null, rolle: txt(ich.drole) || null, grund: `Ablauf abgebrochen: ${txt(grund)}` }); } catch { blieb.push(t.id); }
      }
      return blieb.length ? { ...r, aufgabenOffen: blieb } : r;
    } catch (e) { return alsFehler(e); }
  },

  /** Les dossiers `funktion_folge` et l'état vivant de leurs étapes. → { ketten:[{ kette, lage }] } | { fehler }
   *  R1-bis (verdict k97p G2 r4) : `sGet` ne lève jamais — une lecture RÉSEAU tombée de state:ketten ou de
   *  state:koordination sert le miroir ou le repli (`[]`) et se note dans lib/leseFehler.js. Ce n'est ni « aucun
   *  dossier » ni « toutes les étapes attendent » : on rend l'erreur, l'écran dit « Erneut laden » (qui relit).
   *  Banc : __tests__/ablauf-lesefehler.test.jsx. */
  async liste() {
    try {
      const { ketten, todos } = await tore();
      const [alle, ts] = await Promise.all([ketten.liste(), todosLesen(todos)]);
      if (leseFehlerFuer(LISTE_QUELLEN)) return { fehler: GELESEN_NICHT };
      const dm = dossierProfilAn() ? await dossierModellLesen(null) : null;   // lot DP : une lecture pour tous les dossiers (clé AUS : null → ketteMitModell rend le dossier tel quel)
      return { ketten: (Array.isArray(alle) ? alle : []).filter((k) => k && k.kette === FOLGE_KETTE && !alterDossier(k))
        .map((k) => ketteMitModell(k, dm))   // lot DP (hier : —)
        .map((k) => ({ kette: k, lage: folgeLage(k, ts) })) };
    } catch (e) { return alsFehler(e); }
  },

  /** Mes étapes ouvertes : la tâche, le dossier, le numéro, l'étape suivante (sans jamais nommer ses porteurs). */
  async meine({ kontoId, rollen = null, heute = null } = {}) {   // PROFIL lot 1 : `rollen` (clé AN : les tâches de mon profil aussi)
    try {
      const { ketten, todos } = await tore();
      const alleTodos = await todosLesen(todos);
      if (leseFehlerFuer(LISTE_QUELLEN)) return { fehler: GELESEN_NICHT };   // M3 audit-fix 08.12 (9) : une lecture tombée n'est pas « aucune étape »
      const mein = meineFolgeAufgaben(alleTodos, kontoId, rollen);
      const raus = [], neu = ablaufSichtAn() && zwillingNeuAn(); let namen = null;
      const dm = dossierProfilAn() && mein.length ? await dossierModellLesen(null) : null;   // lot DP : une lecture pour tous mes dossiers (clé AUS : null)
      for (const aufgabe of mein) {
        const kette = ketteMitModell(await ketten.holen(aufgabe.refId), dm);   // lot DP (clé AUS : le dossier tel quel ; hier : await ketten.holen(aufgabe.refId))
        if (!kette || kette.abgebrochen || alterDossier(kette)) continue;
        const nr = folgeNrVonAufgabe(aufgabe);
        const schritt = folgeSchritt(kette, nr);
        if (!schritt) continue;
        if (neu && !namen && anlassBrauchtNamen([kette])) namen = await anlassNamenLesen([kette]) || new Map();   // M5 (Z4 23.12, clé zwilling:nach_planspiel_1223) : une lecture au plus, seulement si un événement attend son nom
        const sicht = ablaufSichtAn() ? { anlass: (neu ? anlassKlar(kette.kontext && kette.kontext.anlass, namen) : null) || anlassText(kette) } : null;   // M3-AS : l'Anlass de la chaîne (AUS : null → l'entrée d'hier)
        const k = teilNrVonAufgabe(aufgabe);   // M3-P2 lot 2 : la tâche d'une partie (clé AUS : null → l'entrée d'hier)
        if (k != null) {
          const tt = schrittTeile(schritt);
          if (!tt || !tt[k - 1]) continue;
          const offen = teileOffen(kette, nr, alleTodos, aufgabe.id);
          raus.push({ aufgabe, nr, anzahl: kette.kontext.folge.schritte.length, name: ohneZusatz(kette.kontext.folge.modell.name),
            schritt, naechster: offen.length ? null : folgeSchritt(kette, nr + 1),
            teil: { k, anzahl: tt.length, profil: tt[k - 1].profil, titel: tt[k - 1].titel }, ...(offen.length ? { wartetAufTeile: offen } : {}), ...sicht });
          continue;
        }
        raus.push({ aufgabe, nr, anzahl: kette.kontext.folge.schritte.length, name: ohneZusatz(kette.kontext.folge.modell.name),
          schritt, naechster: folgeSchritt(kette, nr + 1), ...sicht });
      }
      if (leseFehlerFuer(LISTE_QUELLEN)) return { fehler: GELESEN_NICHT };   // M3 audit-fix 08.12 (9) : state:ketten tombé pendant la boucle (holen) — pas une liste tronquée
      if (!profilEmpfangAn()) return { schritte: raus };   // la réponse d'hier, à l'octet
      // PROFIL lot 1 : ce que le profil a déjà fait ces 7 derniers jours (sans nom) — « les autres la voient close »
      const erledigt = [];
      for (const aufgabe of imProfilErledigt(alleTodos, rollen, heute ? berlinTagPlus(heute, -7) : null)) {
        const kette = await ketten.holen(aufgabe.refId);
        const nr = folgeNrVonAufgabe(aufgabe);
        const schritt = kette ? folgeSchritt(kette, nr) : null;
        if (!schritt) continue;
        erledigt.push({ aufgabe, nr, anzahl: kette.kontext.folge.schritte.length, name: ohneZusatz(kette.kontext.folge.modell.name), schritt });
      }
      return { schritte: raus, imProfilErledigt: erledigt };
    } catch (e) { return alsFehler(e); }
  },
});

export { istFehler };
