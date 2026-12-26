// ============================================================
//  Repository Notifications — point de passage unique de la cloche
//  (PLAN-V2 §2.8 / §5, phase P2 front).
//
//  Interface : list(who) / markGelesen(who, id) / markAlleGelesen(who)
//              / bestaetigen(who, id)
//  `who` identifie le destinataire côté client :
//    { art:'dispo', drole }  — un accès Disposition (cloche du Cockpit)
//    { art:'ma', id }        — un Mitarbeiter (cloche de la barre MA)
//    …+ `kontoId` OPTIONNEL sur l'un ou l'autre (Q21, 03.09.2026) : l'id du
//      COMPTE, seul à recevoir les avis adressés `an:'konto:<id>'`.
//
//  Backends :
//    'demo'   → in-memory seedé (le banc de recette : cloche vivante).
//    'kv'     → adapter minimal LECTURE SEULE sur state:hinweise existant
//               (aucune écriture sur les clés v1 — l'état lu/accusé vit
//               dans une clé À PART, state:notifstatus). Ne casse rien.
//    'tables' → table P2 `notifications` via supabase-js (RLS empfänger).
//  Sélection : DEMO → 'demo' ; sinon flag localStorage 'v2:read_from'
//  ('tables' → tables, tout le reste → kv, comme le repository planung).
// ============================================================
import { sGet, sSet, sSeriell, DEMO, dualSchreiben, KOLLISION_MELDUNG } from "../../lib/storage.js";
import { torWache, mitWache } from "../../lib/torwache.js";
import { backendFuer, edgeFehler, kvAus, konfigWarten } from "../../data/backendFlag.js"; const konfigBereit = () => { try { return konfigWarten(); } catch { return null; /* banc sans konfigWarten : comme avant */ } };   // PERF-0311 (ligne neutre)
import { notifyKoerper, notifyKoerperFehler, notifyAbweisungMelden } from "./notifyForm.js"; import { glockeErledigtRaeumtAn, stabileGlockeId } from "./erledigtRaeumt.js"; import { spiegelSammler, voruebergehend, WARTEN_MS } from "./spiegelSammler.js"; import { buendler } from "./buendeln.js";   // n°1061-a
import { DISPO_ALLOW, ansichtenVon } from "../../lib/roles.js";
import { queryClient } from "../../data/queryClient.js"; import { glockeZeilen, zeilenSeit, LESESTAND_EINBETTUNG } from "./glockeZeilen.js";   // W2 P14 — lecture incrémentale de la table
// 04.09.2026 - R6 : le motif obligatoire d une correction se nettoie comme partout.
import { clean } from "../../lib/format.js"; import { schalterAn as schalterKarteAn } from "../../lib/schalterKarte.js"; import { zielFehler } from "./absender.js"; import { kommWelt } from "../../lib/demo/kommWelt.js";   /* 08.11 KOMM-DESIGN-3 : monde « komm » (DEV) */   /* QCM 30.10.2026 · E1 — wer darf wem eine Glocke schicken */
// 04.09.2026 - K-0318 : la garde de pose lit la cellule, donc elle doit savoir
// quel homme un NOM designe (les semaines anciennes n'ont pas d'identifiant).
import { maByName } from "../../lib/lohn.js"; import { postfachBaustelleName } from "./postfachBaustelleName.js";   // n°156c : la cloche du Postfach nomme la Baustelle (clé AUS) — même ligne, fichier cité par numéro
import { tt } from "../../i18n.js";
import { hinweiseZuNotifications, wendeStatusAn, wirdGeliefert, nochGeplant, istKontoZiel, kontoAdresse, SIEHT_ALLE_DISPO } from "./logic.js";
import { hinfaelligeMeldungIds, beantworteteSchichtNotifs, SCHICHT_ANTWORT_TYPEN } from "./ereignisse.js";
import { ANRUFEN_MA, ohneAnrufFelder, melderAusDaten } from "./anrufMa.js"; import { eskalationZeile } from "./eskalationKlartext.js";   // JUMEAU-2 24.12 : le métier par son nom
import { wochenEintrag } from "../../lib/wochenEintrag.js";   // notif-bout-en-bout A12 : la clé de semaine de state:conf2 (HF 19.11 : maId d'abord sous A22, le nom sinon — wKey)
import { vorabAnbringen, VORGEMERKT, ERFUNDENE_ID } from "./vorabDepot1226.js"; import { schalterWertGemerkt } from "../../lib/schalterKarte.js"; import { vorabMerken, vorabWeg } from "./warteschlange.js"; import { istVorlaeufig, merken as warteschlangeMerken, abspielen as warteschlangeAbspielen, anzahl as warteschlangeAnzahl, vergessen as warteschlangeVergessen, vergessenGleiche as warteschlangeVergessenGleiche, nachgespielt as warteschlangeNachgespielt, mitStatus, enthaelt as warteschlangeEnthaelt, gesteMerken, gestenLesen, gesteErledigt, gestenRueckzugVergessen } from "./warteschlange.js"; import { rueckzugAn, rueckzugAnzahl, rueckzugMerken, rueckzugVergessen, rueckzugAbspielen } from "./warteschlange.js";   /* n°188 E (21.11) : le retrait hors réseau gardé, sous notifications:rueckzug_warteschlange_1121 */   // notif-bout-en-bout A5   // 06.11.2026 · anrufen-glocke (B)

/** notif-bout-en-bout A5 — spielt die ohne Netz gemerkten Glocken DIESES
 *  Kontos nach. Ein Lauf zugleich ; ohne Sitzung, in der Demo : nichts. */
let nachholenLaeuft = null; const nachholPause = { n: 0, bis: 0, uhr: null };   // 23.12.2026 (A5) : fällt ein Durchgang, wartet der nächste 2, 6, 18, 54, dann 120 s (wie spiegelSammler)
export function glockenNachholen({ sofort = false } = {}) {
  if (DEMO) return Promise.resolve(null); if (karteNichtGelesen()) { nachDerKarte(); return Promise.resolve(null); }   // 23.12.2026 : app_config pas lue = le magasin de la cloche n'est pas connu ; la file part avec la carte (fin du fichier)
  if (nachholenLaeuft) return nachholenLaeuft; if (!sofort && Date.now() < nachholPause.bis) return Promise.resolve(null);
  nachholenLaeuft = (async () => {
    await schichtSoldeNachholen().catch(() => {}); if (!warteschlangeAnzahl() && !rueckzugAnzahl() && !gestenLesen().length) return null;   // n°199 (bestaetigung:gehalten_glocke_erledigt_1121, AUS : rien) : d'abord les soldes « bitte bestätigen » tombés faute de réseau (fin du fichier)
    const uid = await eigeneId();
    if (!uid) return null;
    const supabase = await sb();
    const r = await warteschlangeAbspielen({ uid, senden: (liste, e) => (e && e.vorab ? vorabNachspielen(liste) : e && e.karte ? nachDerKarteSenden(supabase, liste) : supabase.rpc("glocke_senden", { p_liste: liste })) }); const rz = await rueckzugAbspielen({ uid, ruecknehmen: (ids) => supabase.rpc("glocke_zurueckziehen", { p_ids: ids }) }); const gn = await gestenNachspielen(uid); nachholTakt(r.offen + rz.offen > 0);
    if (r.gesendet || rz.gesendet || gn) { tabelleGeaendert(); queryClient.invalidateQueries({ queryKey: ["notifications"] }); }
    return r;
  })().finally(() => { nachholenLaeuft = null; });
  return nachholenLaeuft;
}

export function notificationsBackend() {
  if (DEMO) return "demo";
  return backendFuer("notifications"); // levier local OU d'équipe (System-Health)
}

/** 24.09.2026 (chaine push) — l APPAREIL et la chaine d envoi vivent au
 *  serveur, quel que soit le backend de LECTURE de la cloche. */
export function pushBackend() {
  return DEMO ? "demo" : "tables";
}

/** L hote du service push (jamais l adresse entiere : elle est une capacite). */
function pushDienst(endpoint) {
  try { return new URL(String(endpoint || "")).host; } catch { return null; }
}

/** Clé de cache TanStack Query pour un destinataire — par PROFIL côté
 *  Dispo (routage strict Wortlaut 17.07 : chaque drole a SA liste).
 *
 *  Q21 (03.09.2026) — le compte, quand il est connu, entre dans la clé. Deux
 *  personnes peuvent porter le MÊME profil `lohn` : sans ce suffixe, la liste
 *  mise en cache pour l'une servirait à l'autre, et l'avis personnel
 *  « Recht geändert » de l'une s'afficherait chez l'autre — exactement la
 *  diffusion que l'adresse `konto:<id>` existe pour éviter. Le suffixe
 *  n'apparaît QUE si `kontoId` est fourni : les clés d'aujourd'hui
 *  (`dispo:master`, `ma:enno-sandmark`) ne changent pas d'un caractère. */
export const notifKey = (who) => {
  const basis = who && who.art === "ma" ? "ma:" + (who.id || "?") : "dispo:" + ((who && who.drole) || "master");
  return who && who.kontoId ? basis + "|konto:" + who.kontoId : basis;
};

// ============================================================
//  Backend DÉMO — seed réaliste, muté en mémoire (banc de recette).
// ============================================================
let demoStore = null;

const kommGlocke = (n) => String((n && n.id) || "").startsWith("komm-");   // 08.11 KOMM-DESIGN-4 : un avis du monde « komm » (DEV, kommWelt.js)
export function demoSeed(now = new Date()) {
  { const kw = kommWelt(); if (kw) return kw.mitteilungen.map((n) => ({ ...n })); }   // 08.11 KOMM-DESIGN-3 : monde « komm » (DEV)
  const t = now.getTime();
  const vor = (h) => new Date(t - h * 3600000).toISOString();
  const in_ = (h) => new Date(t + h * 3600000).toISOString();
  return [
    // ---- Disposition — an:'dispo' = tronc commun (planning/urgences) ;
    //      an:'dispo:<drole>' = domaine → SEUL ce profil le reçoit
    //      (routage strict Wortlaut 17.07 : Tank→kraftstoff, LN→lnb, Lohn→lohn) ----
    { id: "dn01", an: "dispo", typ: "schicht_kritisch", prioritaet: "kritisch",
      titel: "Kritische Schicht unbesetzt", created_at: vor(1), deadline: in_(9),
      text: "Bf Bruchsal · Mi 22:00–06:00 — SiPO-Besetzung prüfen (kritisch markiert).",
      ziel: { view: "plan" } },
    { id: "dn02", an: "dispo", typ: "bestaetigung_offen", prioritaet: "wichtig",
      titel: "3 Zuweisungen unbestätigt", created_at: vor(3), deadline: in_(6),
      text: "Arvid Brachfeld, Sverre Morgental & Joris Fernbach haben ihre Woche noch nicht bestätigt.",
      ziel: { view: "unbest" } },
    { id: "dn03", an: "dispo", typ: "antrag_krank", prioritaet: "wichtig",
      titel: "Neue Krankmeldung", created_at: vor(2), deadline: in_(4),
      text: "Sverre Morgental hat sich krankgemeldet — Ersatz für Speyer Bf prüfen.",
      ziel: { view: "antr" } },
    { id: "dn04", an: "dispo:lnb", typ: "ln_eskalation", prioritaet: "kritisch",
      titel: "LN zum 2. Mal abgelehnt", created_at: vor(20), deadline: in_(24),
      text: "Linus Tannreich · Mannheim Rbf — Leistungsnachweis unleserlich, Eskalation an Teamleiter.",
      ziel: { view: "ln" } },
    { id: "dn05", an: "dispo:kraftstoff", typ: "tankbeleg_fehlt", prioritaet: "wichtig",
      titel: "Tankbeleg fehlt", created_at: vor(26), deadline: in_(48),
      text: "Transaktion vom Montag (62,40 €) ohne Beleg — Enno Sandmark erinnern.",
      ziel: { view: "fuel" } },
    { id: "dn06", an: "dispo", typ: "whatsapp_rueckmeldung", prioritaet: "info",
      titel: "WhatsApp-Rückmeldung erfasst", created_at: vor(5),
      text: "Linus Tannreich hat per WhatsApp bestätigt — Validierung durch die Einsatzleitung offen.",
      ziel: { view: "unbest" } },
    { id: "dn07", an: "dispo", typ: "dokument_ablauf", prioritaet: "wichtig",
      titel: "Dokument läuft ab", created_at: vor(30), deadline: in_(30 * 24),
      text: "Sehtest G25 von Enno Sandmark läuft in 30 Tagen ab — Verlängerung anstoßen.",
      ziel: { view: "stamm" } },
    { id: "dn08", an: "dispo:lohn", typ: "nachricht", prioritaet: "info",
      titel: "Neue Mitteilung", created_at: vor(7),
      text: "Arvid Brachfeld: Frage zur letzten Abrechnung — Nachtzuschlag fehlt?",
      ziel: { view: "msgs" } },
    { id: "dn09", an: "dispo", typ: "plan_import", prioritaet: "info",
      titel: "Einsatzplan importiert", created_at: vor(50), gelesen_am: vor(48),
      text: "Einsatzplanung_2026_Q3_JulSep.xlsx — 3 Wochen · 5 Mitarbeiter.",
      ziel: { view: "quartal" } },
    { id: "dn10", an: "dispo", typ: "rechnung_bezahlt", prioritaet: "info",
      titel: "Rechnung bezahlt", created_at: vor(52), gelesen_am: vor(48),
      text: "Nr. 26010 · Kaiserslautern Hbf — 3.808 € eingegangen.",
      ziel: { view: "finanzen" } },
    { id: "dn11", an: "dispo:material", typ: "material_bestand_niedrig", prioritaet: "kritisch",
      titel: "Mindestbestand unterschritten", created_at: vor(1), deadline: in_(12),
      text: "Leitkegel 75 cm: Bestand 18, Mindestbestand 40 — bitte nachbestellen.",
      ziel: { view: "material" } },
    { id: "dn12", an: "dispo:material", typ: "material_rueckgabe_faellig", prioritaet: "wichtig",
      titel: "Material-Rückgabe fällig", created_at: vor(3), deadline: in_(8),
      text: "ATWS-Signalgeber · Karlsruhe Gbf · zuletzt bei Enno Sandmark.",
      ziel: { view: "material" } },
    // ---- Mitarbeiter (ma:* = tous, sinon ciblé) ----
    { id: "mn01", an: "ma:*", typ: "schicht_zuweisung", prioritaet: "wichtig",
      titel: "Neue Schicht zugewiesen", created_at: vor(4), deadline: in_(24),
      text: "Dein Wochenplan wurde aktualisiert — bitte bestätigen.",
      ziel: { tab: "plan" } },
    { id: "mn02", an: "ma:*", typ: "schicht_aenderung", prioritaet: "kritisch",
      titel: "Schicht geändert — neu bestätigen", created_at: vor(2), deadline: in_(12),
      text: "Bf Bruchsal · Mittwoch: Uhrzeit jetzt 22:00–06:00. Deine Bestätigung ist erloschen.",
      ziel: { tab: "plan" } },
    { id: "mn03", an: "ma:*", typ: "anschlag", prioritaet: "info",
      titel: "Schwarzes Brett", created_at: vor(28),
      text: "Sicherheitsunterweisung am Montag 08:00 im Lager — Teilnahme Pflicht.",
      ziel: { tab: "chat" } },
    // REFINEMENT #11 — 3 notifs MA ACTIONNABLES pour la recette (?dev=ma, Mitarbeiter
    // par défaut = enno-sandmark) : 1 Schicht à bestätigen (mn01/mn02, ma:*),
    // 1 LN abgelehnt à corriger (mn04), 1 Beleg à uploader (mn11). Chaque notif
    // reste au SEUL profil concerné (Wortlaut l.50) : ciblage ma:<id>.
    { id: "mn04", an: "ma:enno-sandmark", typ: "ln_abgelehnt", prioritaet: "wichtig",
      titel: "Leistungsnachweis abgelehnt", created_at: vor(21), deadline: in_(24),
      text: "Grund: unleserlich — bitte neu fotografieren und hochladen.",
      ziel: { tab: "antr", bereich: "ln" } },
    { id: "mn05", an: "ma:enno-sandmark", typ: "lohn_verfuegbar", prioritaet: "info",
      titel: "Lohnabrechnung verfügbar", created_at: vor(70), gelesen_am: vor(60),
      text: "Deine Abrechnung für den Vormonat liegt im Profil bereit.",
      ziel: { tab: "profil" } },
    { id: "mn11", an: "ma:enno-sandmark", typ: "beleg_fehlt", prioritaet: "wichtig",
      titel: "Tankbeleg fehlt", created_at: vor(6), deadline: in_(36),
      text: "Transaktion Speyer Bf (62,40 €) — bitte Tankbeleg fotografieren und Betrag eintragen.",
      ziel: { tab: "antr", bereich: "kraftstoff" } },
    { id: "mn12", an: "ma:enno-sandmark", typ: "material_rueckgabe_faellig", prioritaet: "wichtig",
      titel: "Material-Rückgabe fällig", created_at: vor(3), deadline: in_(8),
      text: "ATWS-Signalgeber · 1 Stück · Karlsruhe Gbf — bitte ins Lager zurückbringen.",
      ziel: { tab: "material" } },
  ];
}

function demoListe() {
  if (!demoStore) demoStore = demoSeed(new Date());
  return demoStore;
}

/** n°94 (06.08) : « même dans la démo les notifications ne fonctionnent pas ».
 *  LA CAUSE : le banc de démo se charge de DEUX façons.
 *   · interrupteur Master/Chefin → DEMO=true → backend 'demo' (mémoire,
 *     seedé) : la cloche vivait.
 *   · bouton « Demo laden » depuis un compte réel → DEMO reste FALSE →
 *     backend 'kv' → la cloche lisait state:notifv2 (vide) et
 *     state:hinweise (vide) : CLOCHE VIDE, alors que tout le reste de la
 *     démo était rempli.
 *  Ce seed écrit les MÊMES notifications dans le sidecar v2 — la cloche de
 *  chaque profil et de chaque Mitarbeiter est donc pleine dans les deux
 *  mondes. Le statut lu/accusé repart à zéro (sinon d'anciens « lu »
 *  masqueraient le seed neuf). */
export async function seedeDemoNotifications(jetztD = new Date()) {
  await sSet(KV_NOTIF_V2_KEY, demoSeed(jetztD));
  await sSet(KV_STATUS_KEY, {});
  demoStore = demoSeed(jetztD); // le backend mémoire repart sur le même contenu
  try { queryClient.invalidateQueries({ queryKey: ["notifications"] }); } catch { /* hors React */ }
}
// Push démo : endpoints "abonnés" en mémoire (le banc de recette montre le
// flux opt-in complet sans navigateur push ni serveur).
let demoPush = new Map();
// Tests : réinitialiser le seed en mémoire.
export function _resetDemo() { demoStore = null; demoPush = new Map(); }

const demo = {
  // A5 : livraison stricte (wirdGeliefert) — le tronc commun an:'dispo' n'atteint
  // que les profils qui peuvent ouvrir sa cible ; les notifs de domaine restent
  // ciblées. Aucune notif ne mène donc à un clic mort.
  async list(who) { return demoListe().filter((n) => wirdGeliefert(n, who) && !nochGeplant(n) && (!kommWelt() || kommGlocke(n))); },   // KOMM-DESIGN-4 : monde « komm » (DEV)
  async markGelesen(who, id) {
    const jetzt = new Date().toISOString();
    demoStore = demoListe().map((n) =>
      n.id === id && !n.gelesen_am ? { ...n, gelesen_am: jetzt } : n);
  },
  // 05.11.2026 (W6) — LE LOT « ALLES GELESEN » SE DÉFAIT AUSSI EN DÉMO. La
  // démo marquait sans tracer, et les deux retours de la façade partaient au
  // KV (`notificationsBackend() === "tables" ? … : kv`) : en démo, « ↩ » et
  // « Grund korrigieren » répondaient « Keine Lesemarkierung zum
  // Zurücknehmen » / « Diese Meldung wurde nicht abgelehnt » sur une cloche
  // qu'on venait de vider ou de refuser. Même trace que le magasin (le retour
  // relit le lot au journal), même règle : un lot vide n'est pas un acte.
  async markAlleGelesen(who) {
    const jetzt = new Date().toISOString();
    const offen = demoListe().filter((n) => wirdGeliefert(n, who) && !n.gelesen_am).map((n) => n.id);
    demoStore = demoListe().map((n) =>
      wirdGeliefert(n, who) && !n.gelesen_am ? { ...n, gelesen_am: jetzt } : n);
    if (offen.length) await spure({ aktion: "notifications_alle_gelesen", ref: nsVon(who),
      vorher: String(offen.length), nachher: "0",
      details: { anzahl: offen.length, empfaenger: nsVon(who), ids: offen } });
    return { ids: offen };
  },
  async letzteLesemarkierungZuruecknehmen(who, { grund } = {}) {
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const ns = nsVon(who);
    const { verlaufListe } = await import("../../lib/verlauf.js");
    const log = await verlaufListe("notifications");
    const lot = log.find((e) => e && e.aktion === "notifications_alle_gelesen" && e.ref === ns);
    if (!lot) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    if (log.some((e) => e && e.aktion === "notifications_lesemarkierung_zurueckgenommen"
      && e.ref === ns && e.details && e.details.lot === lot.ts))
      throw new Error("Diese Lesemarkierung wurde bereits zurückgenommen");
    const ids = new Set(((lot.details && lot.details.ids) || []).filter(Boolean));
    if (!ids.size) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    demoStore = demoListe().map((n) => (ids.has(n.id) ? { ...n, gelesen_am: null } : n));
    await spure({ aktion: "notifications_lesemarkierung_zurueckgenommen", ref: ns,
      vorher: "0", nachher: String(ids.size), grund: clean(grund),
      details: { anzahl: ids.size, empfaenger: ns, ids: [...ids], lot: lot.ts } });
    return { ok: true, anzahl: ids.size };
  },
  async ablehnungGrundKorrigieren(who, id, { neuerGrund, grund } = {}) {
    if (!id) throw new Error("Meldung fehlt");
    if (!clean(neuerGrund)) throw new Error("Der neue Grund darf nicht leer sein");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const alt = demoListe().find((n) => n && n.id === id);
    if (!alt || !alt.abgelehnt_am) throw new Error("Diese Meldung wurde nicht abgelehnt");
    demoStore = demoListe().map((n) => (n.id === id ? { ...n, ablehnung_grund: clean(neuerGrund) } : n));
    await spure({ aktion: "notification_ablehnung_grund_korrigiert", ref: id,
      vorher: alt.ablehnung_grund || null, nachher: clean(neuerGrund), grund: clean(grund),
      details: { empfaenger: nsVon(who) } });
    return { ok: true };
  },
  async bestaetigen(who, id) {
    const jetzt = new Date().toISOString();
    demoStore = demoListe().map((n) =>
      n.id === id ? { ...n, bestaetigt_am: n.bestaetigt_am || jetzt, gelesen_am: n.gelesen_am || jetzt } : n);
  },
  // REFINEMENT #11 — refus inline (Schicht ablehnen …) : la notif passe erledigt
  // (lue + accusée, elle quitte « Zu erledigen ») et consigne le refus.
  async ablehnen(who, id, grund) {
    const jetzt = new Date().toISOString();
    demoStore = demoListe().map((n) =>
      n.id === id
        ? { ...n, gelesen_am: n.gelesen_am || jetzt, bestaetigt_am: n.bestaetigt_am || jetzt,
            abgelehnt_am: jetzt, ablehnung_grund: grund || null }
        : n);
  },
  // REFINEMENT #11 — « Erinnerung » (snooze) : repousse la Frist et fait
  // ré-émerger la notif en non-lue ; l'accusé kritisch (bestaetigt_am) est préservé.
  async erinnern(who, id, stunden = 3) {
    const bis = new Date(Date.now() + stunden * 3600000).toISOString();
    demoStore = demoListe().map((n) =>
      n.id === id ? { ...n, deadline: bis, gelesen_am: null, erinnerung_am: new Date().toISOString() } : n);
  },
  // §11.1 — retirer la cloche quand le fait est réglé (même règle en démo,
  // sinon le banc de recette ne montrerait pas le vrai comportement).
  async zurueckziehen(id) {
    const avant = demoListe().length;
    demoStore = demoListe().filter((n) => n.id !== id);
    return { entfernt: avant - demoStore.length };
  },
  // n°266 — la SORTIE des sentinelles, même règle en démo (sinon le banc de
  // recette montrerait une cloche qui ne sait qu'entrer).
  async meldungenVomTyp(typen) {
    const arten = typen && typen.length ? new Set(typen) : null;
    return demoListe().filter((n) => n && (!arten || arten.has(n.typ)));
  },
  async zurueckziehenAlle(ids) {
    const weg = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
    if (!weg.size) return { entfernt: 0 };
    const avant = demoListe().length;
    demoStore = demoListe().filter((n) => !weg.has(String(n.id)));
    return { entfernt: avant - demoStore.length };
  },
  async savePushSubscription(sub, userAgent) {
    demoPush.set(sub.endpoint, { ...sub, user_agent: userAgent || null });
  },
  async deletePushSubscription(endpoint) { demoPush.delete(endpoint); },
  async hatPushSubscription(endpoint) { return demoPush.has(endpoint); },
  // 24.09.2026 (chaine push) : la demo n a ni serveur ni horloge ; elle se dit
  // prete, et l appareil simule suit les memes reponses que la base.
  async pushGeraetAbgleichen(sub, userAgent, { einwilligung = false } = {}) {
    if (demoPush.has(sub.endpoint)) return "aktiv";
    if (!einwilligung) return "frei";
    demoPush.set(sub.endpoint, { ...sub, user_agent: userAgent || null });
    return "eingetragen";
  },
  async istPushKetteBereit() { return { bereit: true, eingerichtet: true, demo: true }; },
  async pushProbeAnfordern(endpoint) {
    return demoPush.has(endpoint) ? { ok: true, id: "demo-probe" } : { ok: false, grund: "kein_abo" };
  },
  /** Émission côté client (miroir des benachrichtige_* serveur) — la démo
   *  pousse dans le store en mémoire : la cloche du destinataire la voit. */
  async sende(n) {
    const neu = {
      id: "nx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      created_at: new Date().toISOString(),
      prioritaet: "info",
      ...n,
    };
    if (n && n.id) {
      const vorhanden = demoListe().find((x) => x && x.id === n.id);
      // réémission à l'identique : on garde l'entrée d'origine, et sa date
      if (meldungUnveraendert(vorhanden, neu)) return vorhanden;
    }
    demoStore = n && n.id
      ? [...demoListe().filter((x) => x.id !== n.id), neu]
      : [...demoListe(), neu];
    return neu;
  },
  /** Le lot — même contrat que le backend KV (une seule photo de la liste). */
  async sendeAlle(liste) {
    if (!Array.isArray(liste) || !liste.length) return [];
    const out = [];
    for (const n of liste) out.push(await this.sende(n));
    return out;
  },
};

// ============================================================
//  Backend KV — v1 réel : les Baustellen-Hinweise deviennent des
//  notifications 'info' pour la Disposition. state:hinweise n'est
//  JAMAIS écrit ici ; l'état lu/accusé vit dans state:notifstatus.
// ============================================================
// ------------------------------------------------------------
//  RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE (mesuré en production 08.08).
//
//  Les Wächter (Material, Kraftstoff, Fuhrpark, Fahrgemeinschaft) renvoient
//  leurs constats À CHAQUE OUVERTURE de l'app, avec un identifiant fixe pour
//  ne pas spammer. `sende` remplaçait alors l'entrée — donc réécrivait TOUTE
//  la liste des notifications de l'entreprise, dix fois par chargement.
//  Mesure sur josan-cockpit.de : `state:notifv2` passait de la version 18 à
//  la 27 en ouvrant une seule page.
//
//  Et ce n'était pas qu'une dépense : `created_at` repartait à zéro à chaque
//  fois. Un « Tankbeleg fehlt » ouvert depuis trois semaines s'affichait
//  « à l'instant », indéfiniment — la cloche ne pouvait plus vieillir.
//
//  Une réémission strictement identique ne touche donc plus rien : l'entrée
//  d'origine est rendue telle quelle, avec sa date de naissance.
// ------------------------------------------------------------
const NICHT_VERGLEICHEN = new Set(["created_at"]);
export function meldungUnveraendert(alt, neu) {
  if (!alt || !neu) return false;
  const kA = Object.keys(alt).filter((k) => !NICHT_VERGLEICHEN.has(k));
  const kN = Object.keys(neu).filter((k) => !NICHT_VERGLEICHEN.has(k));
  if (kA.length !== kN.length) return false;
  return kA.every((k) => JSON.stringify(alt[k]) === JSON.stringify(neu[k]));
}

export const KV_STATUS_KEY = "state:notifstatus";
// Sidecar v2 : notifications émises PAR l'app (relances Tankbeleg, Freigaben …)
// — jamais dans state:hinweise, qui reste la clé v1 intouchée.
export const KV_NOTIF_V2_KEY = "state:notifv2";

// 03.09.2026 — banc SPUR (A10, « une suppression sans procès verbal ») :
// `zurueckziehen` / `zurueckziehenAlle` retiraient des cloches sans une ligne
// au Verlauf. Import DYNAMIQUE : ce repository est chargé par presque tous les
// autres (fuhrpark, ln, material…), on ne lui ajoute pas d'arête statique.
/** Trace best-effort : un journal muet ne fait jamais échouer l'action. */
async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    const lauf = logEreignis({ domaene: "notifications", ...e }); await ohneWarten(lauf);
  } catch (err) { console.warn("[notifications] Verlauf", err); }
}

// Statut lu/accusé PAR DESTINATAIRE (mode Team : window.storage est partagé —
// sans namespace, le « lu » d'un profil effacerait le badge de tous les autres).
// state:notifstatus = { "ma:<id>"|"dispo:<drole>": { notifId: {g,b} }, …ancien format global toléré }.
const nsVon = (who) => (who ? (who.art === "ma" ? "ma:" + (who.id || "?") : "dispo:" + (who.drole || "master")) : "global");
const istNsKey = (k) => /^(ma:|dispo:|global$)/.test(String(k));
const statusFuer = (raw, ns) => {
  const legacy = {}; // ancien format (id → {g,b}) : sert de base migrée pour tous
  for (const [k, v] of Object.entries(raw || {})) if (!istNsKey(k)) legacy[k] = v;
  return { ...legacy, ...((raw || {})[ns] || {}) };
};

/** S-085 : efface l'accusé (lu / pris connaissance) d'UNE notification, dans
 *  tous les espaces de destinataires. Le statut est indexé par id ; quand le
 *  contenu de cet id change, l'ancien accusé ne dit plus rien de vrai. */
async function statusVergessen(id) {
  try {
    await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      if (!raw || typeof raw !== "object") return;
      let geaendert = false;
      const neu = {};
      for (const [k, v] of Object.entries(raw)) {
        if (istNsKey(k) && v && typeof v === "object" && id in v) {
          const kopie = { ...v }; delete kopie[id]; neu[k] = kopie; geaendert = true;
        } else if (!istNsKey(k) && k === id) {
          geaendert = true; // ancien format global (id → {g,b})
        } else neu[k] = v;
      }
      if (geaendert) await sSet(KV_STATUS_KEY, neu);
    });
  } catch (e) { console.warn("[notif] Status-Reset", e); }
}

/** 05.09.2026, S73 — même chose POUR UN LOT, en UNE lecture-écriture. Le
 *  retrait en lot existe justement pour n'écrire qu'une fois (n°266) :
 *  appeler `statusVergessen` vingt fois de suite annulerait ce gain. */
async function statusVergessenAlle(ids) {
  const weg = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
  if (!weg.size) return;
  try {
    await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      if (!raw || typeof raw !== "object") return;
      let geaendert = false;
      const neu = {};
      for (const [k, v] of Object.entries(raw)) {
        if (istNsKey(k) && v && typeof v === "object") {
          const kopie = { ...v };
          for (const id of Object.keys(kopie)) if (weg.has(String(id))) { delete kopie[id]; geaendert = true; }
          neu[k] = kopie;
        } else if (!istNsKey(k) && weg.has(String(k))) {
          geaendert = true; // ancien format global (id → {g,b})
        } else neu[k] = v;
      }
      if (geaendert) await sSet(KV_STATUS_KEY, neu);
    });
  } catch (e) { console.warn("[notif] Status-Reset (Lot)", e); }
}

const kv = {
  async list(who) {
    const [v2, statusRaw] = await Promise.all([
      kvAus("notifications") ? [] : sGet(KV_NOTIF_V2_KEY, []),   // K4-NOTIF-KV-AUS : unter kvAus (nur aus tables.markAlleGelesen/Hinweise erreicht) keine Kopie — die Glocken stehen in der Tabelle
      sGet(KV_STATUS_KEY, {}),
    ]);
    const status = statusFuer(statusRaw, nsVon(who));
    // Routage strict (Wortlaut 17.07) + A5 : chaque notification v2 porte son
    // destinataire ('ma:<id>' ou 'dispo:<drole>') ; wirdGeliefert écarte en plus
    // le tronc commun dont la cible n'est pas ouvrable par ce profil (pas de clic mort).
    const eigene = wendeStatusAn((v2 || []).filter((n) => wirdGeliefert(n, who) && !nochGeplant(n)), status);
    if (!who || who.art !== "dispo") return eigene; // MA : seulement le sidecar v2
    if (kommWelt()) return eigene.filter(kommGlocke);   // 08.11 KOMM-DESIGN-3/4 : monde « komm » (DEV) — la cloche des images seule : ni Hinweise v1, ni les avis que les sentinelles du plan de démo posent au démarrage
    // Baustellen-Hinweise v1 = domaine Planung — seuls les profils qui voient
    // le Plan les reçoivent, pas tous.
    if (!ansichtenVon(who.drole || "master").includes("plan")) return eigene;   // W4 · 27.10.2026 : `ansicht.plan`
    const hinweise = await sGet("state:hinweise", {});
    return [...eigene, ...wendeStatusAn(hinweiseZuNotifications(hinweise, null), status)];
  },
  // n°85 / audit 06.08 : lire-modifier-écrire SANS file = deux clics
  // rapprochés (ou deux onglets) et l'un des deux « lu » disparaissait — le
  // badge de la cloche restait faux, une notification déjà lue revenait.
  // sSeriell sérialise sur LA clé du statut : chaque écriture relit ce que la
  // précédente a posé.
  // 03.09.2026 : variante qui ÉCRASE toujours. Depuis que `markGelesen` est
  // passé à `_setStatusErstmals` (A6/A13), plus aucun geste du backend KV ne
  // l'appelle — elle reste comme le patch générique du même journal, et parce
  // que la garde n158 la nomme (BEKANNT.notifications) : la trace, si elle
  // manque, se pose chez l'appelant, pas ici. Un geste qui doit RÉÉCRIRE une
  // date déjà posée est ici — un geste qui la POSE va chez Erstmals.
  async _setStatus(who, id, patch) {
    return sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      const ns = nsVon(who);
      const eigen = { ...((raw || {})[ns] || {}) };
      eigen[id] = { ...(eigen[id] || {}), ...patch };
      await sSet(KV_STATUS_KEY, { ...raw, [ns]: eigen });
    });
  },
  // A6 / A13 — 03.09.2026 (banc r17-schlummern-und-quittung) : mesuré, deux
  // `markGelesen` à 13 ms d'écart posaient DEUX dates de lecture, la seconde
  // écrasant la première (…043Z → …056Z). Le double-clic sur la cloche part
  // avant que `refresh()` ait reposé `gelesen_am` — la garde de l'écran
  // (NotificationBell l.54/67, `!n.gelesen_am`) laisse donc passer le rejeu.
  // Même helper que `bestaetigen` : la date appartient au geste qui l'a posée,
  // comme la démo (`!n.gelesen_am`) et les tables (`.is("gelesen_am", null)`)
  // le font depuis toujours. Après « Erinnerung » le journal porte `g: null` —
  // falsy, donc la relecture se date de nouveau : c'est tout le sens du snooze.
  async markGelesen(who, id) { await this._setStatusErstmals(who, id, { g: new Date().toISOString() }); },
  // 03.09.2026 — banc SPUR (A13, dette des écritures muettes). « Alles als
  // gelesen markieren » N'EST PAS la lecture que Q8 exempte : un clic éteint
  // le badge de TOUT ce qui restait, y compris ce que personne n'a ouvert.
  // C'est le geste qu'on relit plus tard — « qui a vidé la cloche, et
  // combien y avait-il dedans ». UNE ligne pour le lot (jamais une par
  // cloche : le journal en deviendrait illisible, exactement ce que Q8
  // refuse pour `markGelesen`), et seulement quand il marque vraiment.
  // BUGS-947 S181-5 — `spur: false` laisse l'APPELANT ecrire la ligne. En mode
  // tables, `markAlleGelesen` marque les deux mondes (les lignes de la table,
  // puis les Hinweise du Planning qui vivent au magasin) et DEUX lignes
  // « notifications_alle_gelesen » naissaient sous le meme `ref`. Le retour du
  // lot relit la plus recente — donc celle du magasin, qui ne nomme que des
  // ids de Hinweis — et il ne rendait ni les lignes de la table du premier
  // lot, ni le statut KV. Une seule ligne, donc, avec les ids des DEUX mondes.
  // Et on rend les ids marques pour que l'appelant puisse les y mettre.
  async markAlleGelesen(who, { spur = true } = {}) {
    const liste = await this.list(who);
    const jetzt = new Date().toISOString();
    const offen = liste.filter((n) => n && !n.gelesen_am).map((n) => n.id);
    // 23.09.2026 (Gate Sweep ⑦) — UNE CLOCHE DÉJÀ VIDE NE SE VIDE PAS DEUX
    // FOIS. La trace le savait déjà (« un deuxième clic sur une cloche déjà
    // vide n'est pas un second acte ») ; l'écriture, elle, repassait.
    if (!offen.length) return { ids: [] };
    const r = await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      const ns = nsVon(who);
      const eigen = { ...((raw || {})[ns] || {}) };
      for (const n of liste) if (!n.gelesen_am) eigen[n.id] = { ...(eigen[n.id] || {}), g: jetzt };
      await sSet(KV_STATUS_KEY, { ...raw, [ns]: eigen });
    });
    // la trace APRÈS l'écriture réussie, et jamais pour un lot vide (un
    // deuxième clic sur une cloche déjà vide n'est pas un second acte).
    // 04.09.2026 — R7 : LE LOT COMPLET, PAS LES VINGT PREMIERS.
    // `ids` était borné à 20 « pour ne pas gonfler le journal ». Tant que
    // personne ne pouvait DÉFAIRE le geste, la borne ne coûtait qu'un peu de
    // détail ; depuis que `letzteLesemarkierungZuruecknehmen` existe, elle
    // coûtait la moitié du retour : un clic sur 34 cloches n'en aurait rendu
    // que 20 aux non-lues, et les 14 autres seraient restées lues sans que
    // personne puisse dire lesquelles. Une ligne de journal qui sert à
    // REVENIR doit porter tout ce qu'il faut pour revenir.
    if (spur && offen.length) await spure({ aktion: "notifications_alle_gelesen", ref: nsVon(who),
      vorher: String(offen.length), nachher: "0",
      details: { anzahl: offen.length, empfaenger: nsVon(who), ids: offen } });
    return { ...(r && typeof r === "object" ? r : {}), ids: offen };
  },
  // ------------------------------------------------------------
  //  04.09.2026 — R7 · « ALLE ALS GELESEN MARKIEREN » SE DÉFAIT.
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.298 : un clic éteint le badge de
  //  TOUT ce qui restait, y compris ce que personne n'a ouvert, et rien ne
  //  le rend. Le geste le plus large de la cloche était le seul sans retour.)
  //
  //  On ne devine pas le lot : on le RELIT dans le journal, à la ligne que
  //  `markAlleGelesen` vient d'écrire pour CE destinataire. C'est la seule
  //  source qui sache ce qui était non-lu AVANT le clic — le sidecar, lui,
  //  ne garde qu'un « lu » sans mémoire de ce qu'il a recouvert.
  //
  //  Un lot déjà rendu ne se rend pas deux fois : la ligne de retrait nomme
  //  l'horodatage du lot (`details.lot`), et un second appel le reconnaît et
  //  refuse au lieu de re-défaire des lectures posées depuis.
  // ------------------------------------------------------------
  async letzteLesemarkierungZuruecknehmen(who, { grund } = {}) {
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const ns = nsVon(who);
    const { verlaufListe } = await import("../../lib/verlauf.js");
    const log = await verlaufListe("notifications"); // plus récent d'abord
    const lot = log.find((e) => e && e.aktion === "notifications_alle_gelesen" && e.ref === ns);
    if (!lot) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    const schonZurueck = log.some((e) => e && e.aktion === "notifications_lesemarkierung_zurueckgenommen"
      && e.ref === ns && e.details && e.details.lot === lot.ts);
    if (schonZurueck) throw new Error("Diese Lesemarkierung wurde bereits zurückgenommen");
    const ids = ((lot.details && lot.details.ids) || []).filter(Boolean);
    if (!ids.length) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    // Une seule écriture pour tout le lot — même file que `_setStatus`, donc
    // même garantie : rien de ce qui a été posé entre-temps ne se perd.
    await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      const eigen = { ...((raw || {})[ns] || {}) };
      for (const id of ids) eigen[id] = { ...(eigen[id] || {}), g: null };
      await sSet(KV_STATUS_KEY, { ...raw, [ns]: eigen });
    });
    await spure({ aktion: "notifications_lesemarkierung_zurueckgenommen", ref: ns,
      vorher: "0", nachher: String(ids.length), grund: clean(grund),
      details: { anzahl: ids.length, empfaenger: ns, ids, lot: lot.ts } });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return { ok: true, anzahl: ids.length };
  },
  // ------------------------------------------------------------
  //  04.09.2026 — R6 · L'ENVELOPPE PUBLIQUE DE LA PORTE DE CORRECTION.
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.304 : « `_setStatus` — la porte de
  //  correction DÉBRANCHÉE · aucun appelant depuis le passage à
  //  `_setStatusErstmals` · RÉVISABLE SANS ÉCRAN — la mécanique existe,
  //  privée et orpheline » ; la recommandation nomme exactement cette
  //  enveloppe : « `statusKorrigieren(who, id, patch, {grund})` : celle qui
  //  porterait `markUngelesen` ET `quittungZuruecknehmen` ».)
  //
  //  `_setStatusErstmals` POSE une date et ne la réécrit jamais — c'est la
  //  doctrine « une date déjà posée appartient au geste qui l'a posée »
  //  (l.420-425), et elle ne bouge pas. `_setStatus`, lui, ÉCRASE : c'est le
  //  seul chemin qui puisse défaire. Il était privé et sans appelant depuis
  //  trois jours, ce qui revient à ne pas exister.
  //
  //  LA RÈGLE DU 04.09 : toute décision tranchée reste révisable, avec MOTIF
  //  et ligne de Verlauf avant → après. Le motif est ici obligatoire, parce
  //  que défaire une quittance, c'est rouvrir une question qu'on avait
  //  déclarée close devant quelqu'un.
  async statusKorrigieren(who, id, patch, { grund, aktion } = {}) {
    if (!id) throw new Error("Meldung fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const raw = await sGet(KV_STATUS_KEY, {});
    const vorher = (((raw || {})[nsVon(who)] || {})[id]) || {};
    await this._setStatus(who, id, patch);
    // §1 : ancien → nouveau. Les DEUX états du sidecar, pas le patch seul :
    // un lecteur doit pouvoir dire ce qui était posé avant le geste.
    await spure({ aktion: aktion || "notification_status_korrigiert", ref: id,
      vorher: JSON.stringify({ g: vorher.g || null, b: vorher.b || null }),
      nachher: JSON.stringify({ g: patch.g === undefined ? (vorher.g || null) : patch.g,
        b: patch.b === undefined ? (vorher.b || null) : patch.b }),
      grund: clean(grund),
      details: { empfaenger: nsVon(who), felder: Object.keys(patch || {}) } });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return { ok: true };
  },
  //  L'INVERSE DE `markGelesen` (audit l.297 : « RÉVISABLE SANS ÉCRAN pour
  //  wichtig/info · `markUngelesen(who, id)` + action `{key:"unread"}` »).
  //  ⏰ Erinnerung était le seul inverse, et sa garde (`logic.js:364`) le
  //  fait disparaître dès qu'une `wichtig`/`info` est lue : une notification
  //  ouverte par erreur ne pouvait plus revenir, pour personne.
  async markUngelesen(who, id, { grund } = {}) {
    return this.statusKorrigieren(who, id, { g: null },
      { grund, aktion: "notification_ungelesen" });
  },
  //  L'INVERSE DE `bestaetigen` (audit l.299 : « À DESSEIN — une date déjà
  //  posée appartient au geste qui l'a posée »). LA DOCTRINE EST RESPECTÉE :
  //  la date n'est pas RÉÉCRITE par un rejeu — `bestaetigen` continue de
  //  passer par `_setStatusErstmals`, et un second clic n'écrit toujours
  //  rien. Ce que cette porte-ci ouvre est autre chose : le RETRAIT explicite
  //  d'une quittance, motivé et tracé, par celui qui l'a posée. Un accusé de
  //  réception donné à la mauvaise cloche n'était réparable par personne.
  async quittungZuruecknehmen(who, id, { grund } = {}) {
    // AUDIT-1111 komm N3 : parité avec le mode tables (bestaetigt_am, abgelehnt_am, ablehnung_grund → null) :
    // retirer l'accusé d'un refus efface aussi la marque du refus (`a`) et son motif (`ag`).
    return this.statusKorrigieren(who, id, { b: null, a: null, ag: null },
      { grund, aktion: "notification_quittung_zurueckgenommen" });
  },

  // « L'accusé recule la date de lecture, et le rejeu redate l'accusé »
  // (A6 / A13 — 02.09.2026, agents). Le même patch, mais POSÉ SEULEMENT LÀ OÙ
  // RIEN N'EST ÉCRIT : une date déjà posée appartient au geste qui l'a posée.
  // Les deux autres backends le font depuis toujours (démo : `n.gelesen_am ||
  // jetzt` ; tables : `.is("bestaetigt_am", null)`) — le KV, celui qui tourne
  // en production, écrasait.
  // 03.09.2026 — `markGelesen` a rejoint le même helper : mesuré, deux clics
  // à 13 ms d'écart posaient deux dates de lecture, la seconde écrasant la
  // première. `erinnern` reste seul à pouvoir REMETTRE `g` à null : il écrit
  // le journal EN DIRECT, hors des deux helpers. « Première fois » se mesure
  // sur une valeur posée (`!neu[k]`) et non sur la présence de la clef — le
  // `g: null` du snooze est donc bien re-datable par la relecture suivante.
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q8) : ce helper ne TRACE pas, et il rend
  // désormais ce que ses appelants doivent savoir pour tracer JUSTE — `true`
  // quand il a réellement posé quelque chose, `false` quand tout était déjà
  // écrit. Sans ce retour, un double-clic sur « Zur Kenntnis genommen »
  // écrirait DEUX lignes de Verlauf pour un seul geste, ce que la clause ③ de
  // la garde n158 interdit (« aucune action n'est écrite DEUX fois »). Le
  // comportement d'écriture, lui, ne change pas d'une virgule.
  async _setStatusErstmals(who, id, patch) {
    let gesetzt = false;
    await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      const ns = nsVon(who);
      const eigen = { ...((raw || {})[ns] || {}) };
      const neu = { ...(eigen[id] || {}) };
      for (const [k, v] of Object.entries(patch)) if (!neu[k]) { neu[k] = v; gesetzt = true; }
      // 23.09.2026 (Gate Sweep ⑦) — RIEN À POSER, RIEN À ÉCRIRE. Le second
      // clic sur « gelesen » ou « erledigt » trouve ses dates déjà posées (la
      // date appartient au geste qui l'a posée) ; il réécrivait pourtant tout
      // le sidecar de statut de l'entreprise, version comprise — la famille
      // exacte de l'écriture inutile mesurée le 08.08 sur `state:notifv2`.
      if (!gesetzt) return;
      eigen[id] = neu;
      await sSet(KV_STATUS_KEY, { ...raw, [ns]: eigen });
    });
    return gesetzt;
  },
  /** La date de lecture peut vivre à DEUX endroits : le journal de statut
   *  (markGelesen) et la notification elle-même (le sidecar v2 en est plein —
   *  le seed pose `gelesen_am`). L'accusé ne date la lecture que si AUCUN des
   *  deux ne la porte déjà : `wendeStatusAn` fait gagner `s.g` sur
   *  `n.gelesen_am`, un `g` posé ici reculerait donc la vraie heure. */
  async _schonGelesen(id) {
    const posee = kvAus("notifications") ? [] : ((await sGet(KV_NOTIF_V2_KEY, [])) || []);   // K4-NOTIF-KV-AUS : eine Hinweis-Id steht nie in der Kopie
    const eigen = posee.find((n) => n && n.id === id);
    return !!(eigen && eigen.gelesen_am);
  },
  // ------------------------------------------------------------
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q8) : LA TRACE VIT ICI, PAS DANS LES
  //  DEUX HELPERS.
  //
  //  La garde n158 nomme `_setStatus` et `_setStatusErstmals` dans la dette
  //  connue (BEKANNT.notifications) avec cette phrase exacte : « la trace, si
  //  elle manque, se pose chez leurs appelants (bestaetigen, ablehnen) ».
  //  VÉRIFIÉ le 03.09 : elle manquait. Les deux appelants écrivaient un accusé
  //  — « Zur Kenntnis genommen » (§5, l'accusé de lecture OBLIGATOIRE d'une
  //  notification kritisch) et un REFUS (Schicht ablehnen) — et le Verlauf
  //  n'en portait pas une ligne. Deux décisions durables, muettes.
  //
  //  Ce qui est tracé, et rien de plus :
  //   · `markGelesen` NE trace pas. Lire n'est pas décider ; tracer chaque
  //     ouverture de cloche noierait le journal sous des non-actes.
  //   · seule la PREMIÈRE pose écrit (le retour de `_setStatusErstmals`) :
  //     un rejeu n'ajoute pas une ligne (clause ③ du n158).
  //   · trace best-effort (`spure`) : un journal muet ne doit jamais empêcher
  //     quelqu'un d'accuser réception de ce qu'on lui demande d'accuser.
  //   · le destinataire est nommé par SON espace (`nsVon`) — c'est lui qui
  //     répond, et le cahier §1 exige de savoir QUI a agi.
  //  Les backends `demo` et `tables` ne tracent pas, même précédent que
  //  `zurueckziehen` : la démo est un banc de recette, et la table P2 tiendra
  //  son journal côté serveur à la bascule.
  // ------------------------------------------------------------
  async bestaetigen(who, id) {
    const jetzt = gesteZeit();
    const gelesen = await this._schonGelesen(id);
    const neu = await this._setStatusErstmals(who, id, gelesen ? { b: jetzt } : { b: jetzt, g: jetzt });
    if (neu) await spure({ aktion: "notification_bestaetigt", ref: id,
      vorher: null, nachher: jetzt, details: { empfaenger: nsVon(who) } });
  },
  // REFINEMENT #11 — refus : marqué erledigt via le sidecar de statut (lu + accusé).
  async ablehnen(who, id, grund) {
    const jetzt = gesteZeit(); { const vor = statusFuer(await sGet(KV_STATUS_KEY, {}), nsVon(who))[id]; if (vor && vor.b) throw new Error("Bereits bestätigt"); }   // audit 11.11, TRANCHÉ comme la table (BUGS-947 S181-8) : un refus après un accusé ne s'écrit pas, et il le DIT
    const gelesen = await this._schonGelesen(id);
    const neu = await this._setStatusErstmals(who, id, gelesen ? { b: jetzt, a: jetzt } : { b: jetzt, a: jetzt, g: jetzt });   // `a` : le refus est noté comme tel (avant : indiscernable d'un accusé)
    // 04.09.2026 — R7 : LE MOTIF SE RELIT SUR LA CLOCHE, PLUS SEULEMENT AU
    // JOURNAL. (audit l.300 / SZENARIEN S63 : « `ablehnen(who,id,grund)`
    // accepte un 3ᵉ argument qu'AUCUN écran ne fournit, et le motif ne vit
    // que dans le Verlauf : personne ne le relit ».) Le Verlauf est la
    // mémoire de la maison, pas l'écran de celui qui a refusé — un refus dont
    // on ne peut plus dire POURQUOI à l'endroit où il se voit se transforme
    // en caprice trois jours plus tard. Le sidecar porte donc `ag`, à côté de
    // ses deux dates, et `wendeStatusAn` le rend à la liste.
    // Écrit HORS de `_setStatusErstmals` : ce helper ne pose que ce qui est
    // vide, et le motif d'un refus corrigé doit pouvoir écraser le précédent.
    if (neu && clean(grund)) await this._setStatus(who, id, { ag: clean(grund) });
    // Q8 — un refus porte un MOTIF quand l'appelant en a un : le cahier §1
    // demande « motif lorsqu'il est obligatoire », et le jeter ici le perdrait
    // définitivement (le sidecar de statut ne garde que deux dates).
    if (neu) await spure({ aktion: "notification_abgelehnt", ref: id,
      vorher: null, nachher: jetzt, grund: grund || null,
      details: { empfaenger: nsVon(who) } });
  },
  //  04.09.2026 — R7 · LE MOTIF ENVOYÉ SE CORRIGE (audit l.300, SZENARIEN
  //  S63 : « `ablehnungGrundKorrigieren` pour corriger un motif envoyé »).
  //  Le refus lui-même ne bouge pas — c'est un fait daté, il reste. Ce qui se
  //  corrige, c'est la PHRASE qui l'explique : une faute de frappe, un motif
  //  copié depuis la mauvaise ligne. L'ancienne phrase n'est pas gommée : le
  //  journal porte `vorher` → `nachher`, et le motif du geste de correction
  //  dit pourquoi elle a changé.
  async ablehnungGrundKorrigieren(who, id, { neuerGrund, grund } = {}) {
    if (!id) throw new Error("Meldung fehlt");
    if (!clean(neuerGrund)) throw new Error("Der neue Grund darf nicht leer sein");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const raw = await sGet(KV_STATUS_KEY, {});
    const alt = (((raw || {})[nsVon(who)] || {})[id]) || {};
    if (!(alt.a || alt.ag)) throw new Error("Diese Meldung wurde nicht abgelehnt");   // audit 11.11 : `b` seul est un ACCUSÉ ; un refus porte `a` (ou, avant ce jour, son motif `ag`)
    await this._setStatus(who, id, { ag: clean(neuerGrund) });
    await spure({ aktion: "notification_ablehnung_grund_korrigiert", ref: id,
      vorher: alt.ag || null, nachher: clean(neuerGrund), grund: clean(grund),
      details: { empfaenger: nsVon(who) } });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return { ok: true };
  },
  // REFINEMENT #11 — snooze : repousse la Frist ET remet la notif en NON-LUE
  // (sinon elle resterait dans « Infos » et ne réémergerait jamais).
  async erinnern(who, id, stunden = 3) {
    // n°85 (synchronisation) : cette méthode ÉCRIT state:notifv2 comme sende().
    // Hors de la file sérielle, un snooze et une émission simultanés se
    // marchaient dessus (lost update). Même file, donc même garantie.
    const bis = new Date(Date.now() + stunden * 3600000).toISOString();
    // 03.09.2026 — banc SPUR (A13) : on relit la Frist AVANT de la repousser,
    // sinon le journal ne pourrait dire que le « après » (n°129 : l'acte
    // nomme son objet, et le cahier §1 veut « ancien ET nouveau statut »).
    let alteFrist = null;
    let titel = null;
    // BUGS-947 S182-1 — UN MAILLON TOMBE EMPORTAIT LE SUIVANT. La forme
    // `then(travail, () => {})` branche le travail sur la voie de SUCCES et un
    // NO-OP sur la voie d'echec : si le maillon precedent de la file a ete
    // rejete (une ecriture `sende`/`zurueckziehenAlle` qui a echoue), le
    // travail n'est jamais execute. Ici cela voulait dire : la Frist n'est PAS
    // repoussee, et pourtant la suite ecrit au journal « notification_erinnerung »
    // avec la nouvelle date, et rend `r`. Un report annonce, inscrit, et qui
    // n'a pas eu lieu.
    // `sende` possede deja l'idiome juste (l.870, `then(schreiben, schreiben)`,
    // « survit a un echec ») : on NOMME le travail et on le branche sur les
    // DEUX voies. La file reste serielle, elle cesse d'etre contagieuse.
    const frist = async () => {
      const alt = await sGet(KV_NOTIF_V2_KEY, []);
      const vorhanden = (alt || []).find((n) => n && n.id === id) || null;
      if (vorhanden) { alteFrist = vorhanden.deadline || null; titel = vorhanden.titel || null; }
      if (vorhanden && !kvAus("notifications")) await sSet(KV_NOTIF_V2_KEY, (alt || []).map((n) => (n.id === id ? { ...n, deadline: bis } : n)));   // PERF-0311 : sans l'entrée (une Hinweis-Id n'est jamais dans la copie) ou sous kvAus, rien à réécrire
    };
    kvSendeKette = kvSendeKette.then(frist, frist); // survit à un échec
    await kvSendeKette;
    // Le statut passe par SA file — même garantie que _setStatus.
    const r = await sSeriell(KV_STATUS_KEY, async () => {
      const raw = await sGet(KV_STATUS_KEY, {});
      const ns = nsVon(who);
      const eigen = { ...((raw || {})[ns] || {}) };
      eigen[id] = { ...(eigen[id] || {}), g: null }; // b (accusé kritisch) reste
      const neu = { ...raw, [ns]: eigen };
      // Ancien format global : retirer aussi le flag hérité, sinon il re-marquerait lu.
      if (neu[id] && !istNsKey(id)) { const kopie = { ...neu[id] }; delete kopie.g; neu[id] = kopie; }
      await sSet(KV_STATUS_KEY, neu);
    });
    // 03.09.2026 — banc SPUR (A13) : « Erinnerung » est une DÉCISION, pas une
    // lecture — quelqu'un repousse une échéance et se remet la cloche en
    // non-lue. Sans cette ligne, une Frist reculée de trois heures en trois
    // heures ne laissait rien derrière elle : le journal montrait la première
    // date, l'écran la dernière, et personne ne pouvait dire QUI avait décalé.
    await spure({ aktion: "notification_erinnerung", ref: id,
      vorher: alteFrist, nachher: bis,
      details: { stunden, empfaenger: nsVon(who), titel } });
    return r;
  },
  /**
   * §11.1 (Konzept Optimierung 08.08) — « la notification disparaît quand
   * le problème est RÉSOLU ». Pas quand elle a été LUE : une cloche qu'on
   * ferme d'un clic sans rien corriger apprend à fermer sans corriger.
   * L'émetteur du fait est celui qui la retire, avec l'id déterministe
   * qu'il avait utilisé pour l'envoyer.
   */
  async zurueckziehen(id) {
    if (!id) return { entfernt: 0 };
    let entfernt = 0;
    let weg = null;
    // BUGS-947 S182-1 — meme tort, meme remede qu'a `erinnern` : sur un
    // maillon precedent rejete, le retrait etait saute et la porte rendait
    // « entfernt: 0 » comme si la cloche n'existait pas — alors qu'elle est
    // toujours la, et que l'ecran annonce un retrait fait.
    const entfernen = async () => {
      const alt = await sGet(KV_NOTIF_V2_KEY, []);
      const bleibt = (alt || []).filter((n) => n.id !== id);
      entfernt = (alt || []).length - bleibt.length;
      weg = (alt || []).find((n) => n && n.id === id) || null;
      if (entfernt) await sSet(KV_NOTIF_V2_KEY, bleibt);
    };
    kvSendeKette = kvSendeKette.then(entfernen, entfernen); // survit à un échec
    await kvSendeKette;
    // ------------------------------------------------------------
    //  05.09.2026, S73 — LA CLOCHE RETIRÉE LAISSAIT SON ACCUSÉ DERRIÈRE ELLE.
    //  Le statut lu/accusé vit dans un sidecar INDEXÉ PAR ID
    //  (`state:notifstatus`) ; le retrait, lui, ne touchait que la liste. Les
    //  ids des sentinelles sont DÉTERMINISTES (`fz-tuev:<fzId>:<stufe>:<an>`,
    //  S73) : le jour où le fait revient — TÜV repoussé puis remis, véhicule
    //  remis en service — la sentinelle repose EXACTEMENT le même id. `sende`
    //  n'efface l'accusé que d'une entrée EXISTANTE dont le contenu a changé
    //  (S-085) ; celle-ci n'existait plus, donc rien n'était effacé, et
    //  `wendeStatusAn` recollait le `gelesen_am` de la cloche d'AVANT :
    //  l'avertissement neuf naissait DÉJÀ LU, hors de « Zu erledigen », sans
    //  bouger le badge. Personne n'était prévenu, et tout paraissait marcher.
    //  Le retrait efface donc l'accusé de ce qu'il retire — même geste, même
    //  raison que S-085, best-effort comme lui (un sidecar récalcitrant ne
    //  doit jamais faire échouer une sortie de sentinelle).
    // ------------------------------------------------------------
    if (entfernt) await statusVergessen(id);
    // 03.09.2026 — banc SPUR (A10). Un retrait de cloche dit « le problème est
    // RÉSOLU » : c'est une affirmation, pas un ménage. Elle s'écrit au Verlauf
    // — et seulement quand elle retire vraiment, sinon le journal se remplit
    // des passages à vide des sentinelles (elles appellent à chaque page).
    if (entfernt) await spure({ aktion: "notification_zurueckgezogen", ref: id,
      vorher: weg ? (weg.typ || weg.titel || null) : null, nachher: null,
      details: { typ: (weg && weg.typ) || null, titel: (weg && weg.titel) || null, entfernt } });
    return { entfernt };
  },
  // 24.09.2026 (chaine push) — LES TROIS NO-OP SONT PARTIS. « Elle sera
  // enregistree des la bascule » n avait aucun declencheur : un appareil
  // abonne en mode kv n etait enregistre NULLE PART, et la carte disait
  // « aktiv ». L appareil s enregistre desormais toujours au serveur
  // (facade : `pushBackend`), quel que soit le backend de LECTURE de la cloche.
  /** Émission côté client → sidecar state:notifv2 (les clés v1 restent intactes).
   *  Audit 23.07 : le read-modify-write était une RACE quand plusieurs notifs
   *  partent en parallèle (storno d'un jour → N notifs via forEach : les
   *  premières étaient écrasées par les dernières). File d'attente sérielle —
   *  chaque sende relit l'état APRÈS l'écriture du précédent. */
  async sende(n) {
    const schreiben = async () => {
      const neu = {
        id: "nx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        created_at: new Date().toISOString(),
        prioritaet: "info",
        ...ohneAnrufFelder(n),   // 06.11.2026 · anrufen-glocke (B) : jamais dans state:notifv2
      };
      if (/^dokument_(ablauf|geloescht|unklar|ungueltig|wiederhergestellt)$/.test(String(neu.typ || "")) || /^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht):|^dokument-zurueck-/.test(String(neu.id || ""))) return neu; const alt = await sGet(KV_NOTIF_V2_KEY, []);   // DROITS-FUITES tour 3 (M-2) : la cloche d'une pièce ne part jamais dans la copie KV (lue en entier) — table seule ; le serveur la retire aussi (trg_13_notifv2_ohne_stueck)
      let vorhandenGeaendert = false;
      let vorhanden = null;
      if (n && n.id) {
        vorhanden = (alt || []).find((x) => x && x.id === n.id) || null;
        // Réémission à l'identique (le cas normal des Wächter à l'ouverture) :
        // aucune écriture, et la notification garde son âge réel.
        if (meldungUnveraendert(vorhanden, neu)) { FRISCH.delete(vorhanden); return vorhanden; }
        vorhandenGeaendert = !!vorhanden;
      }
      const basis = n && n.id ? (alt || []).filter((x) => x.id !== n.id) : (alt || []);
      await sSet(KV_NOTIF_V2_KEY, await kuerzen([...basis, neu]));
      // ------------------------------------------------------------
      //  Test final 10.08 · S-085 — UN MESSAGE REMPLACÉ N'EST PAS UN
      //  MESSAGE DÉJÀ LU.
      //
      //  Le statut lu/accusé vit dans un sidecar INDEXÉ PAR ID
      //  (`state:notifstatus`). Les ids déterministes — voulus, pour que
      //  ré-émettre remplace au lieu d'empiler — font alors hériter la
      //  nouvelle consigne du « déjà lu » de l'ancienne.
      //
      //  Mesuré en production : le LN-Management ouvre « Leistungsnachweis
      //  eingereicht », le Sakra corrige, et la relecture — « korrigiert —
      //  2. Prüfung », même id — arrive dans **INFOS**, marquée lue, au lieu
      //  de **ZU ERLEDIGEN**. Le deuxième contrôle que le Wortlaut réclame
      //  pouvait ne jamais avoir lieu.
      //
      //  Une réémission À L'IDENTIQUE garde son statut (elle est sortie plus
      //  haut, sans écriture). Ici le CONTENU a changé : c'est autre chose à
      //  faire, donc l'accusé de l'ancien ne vaut plus. Best-effort — un
      //  sidecar récalcitrant ne doit jamais avaler la notification.
      // ------------------------------------------------------------
      if (n && n.id && vorhandenGeaendert) await statusVergessen(n.id);
      FRISCH.add(neu); // 24.09 : neuf ou change, donc a pousser (chaine push)
      // ------------------------------------------------------------
      //  03.09.2026 — banc SPUR (A13). ÉMETTRE EST L'AFFIRMATION SYMÉTRIQUE
      //  DU RETRAIT. `zurueckziehen` dit « le problème est RÉSOLU » et
      //  l'écrit au Verlauf depuis ce matin ; `sende` dit « il y a quelque
      //  chose à faire, et voici à qui je le demande » — et ne le disait à
      //  personne. Les sentinelles (Material, Kraftstoff, Fuhrpark,
      //  Fahrgemeinschaft) n'ont AUCUNE autre trace : leur constat naissait
      //  et mourait dans la cloche.
      //  Ce qui garde le journal lisible : une réémission À L'IDENTIQUE est
      //  sortie plus haut SANS écrire — elle n'arrive donc jamais ici. Seuls
      //  un avis NEUF et un avis dont le CONTENU a changé laissent une ligne,
      //  et ce second cas est justement celui qui efface l'accusé de lecture
      //  (statusVergessen, S-085) : la ligne dit pourquoi la cloche a resonné.
      // ------------------------------------------------------------
      await spure({
        aktion: vorhandenGeaendert ? "notification_geaendert" : "notification_gesendet",
        ref: neu.id,
        vorher: vorhandenGeaendert ? (vorhanden.titel || vorhanden.typ || null) : null,
        nachher: neu.titel || neu.typ || null,
        details: { typ: neu.typ || null, an: neu.an || null, prioritaet: neu.prioritaet || null },
      });
      return neu;
    };
    kvSendeKette = kvSendeKette.then(schreiben, schreiben); // survit à un échec
    return kvSendeKette;
  },

  /** UN LOT, UNE LECTURE, UNE ÉCRITURE AU PLUS (mesuré en production 08.08).
   *
   *  Les sentinelles émettent en boucle : `for (const n of notifs) await
   *  sende(n)`. Chaque tour relisait la liste entière — 26 lectures de
   *  `state:notifv2` par ouverture de page, pour une seule photo de la
   *  situation. Le lot lit une fois, compare tout, et n'écrit que si quelque
   *  chose a réellement bougé. Rien d'autre ne change : mêmes règles de
   *  remplacement, même respect de l'âge d'une notification inchangée. */
  async sendeAlle(liste) {
    if (!Array.isArray(liste) || !liste.length) return [];
    const schreiben = async () => {
      let aktuell = (await sGet(KV_NOTIF_V2_KEY, [])) || [];
      const anfang = aktuell.length;
      const ergebnis = [];
      const geschrieben = []; const ersetzt = []; // ce qui a RÉELLEMENT été posé (banc SPUR A13) ; n°88 (nuit 21.11) : `ersetzt` = les ids dont le CONTENU a changé — leur accusé de lecture ne vaut plus (parité avec sende, S-085)
      let geaendert = false;
      for (const n of liste) {
        const neu = {
          id: "nx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
          created_at: new Date().toISOString(),
          prioritaet: "info",
          ...ohneAnrufFelder(n),   // anrufen-glocke (B)
        };
        if (n && n.id) {
          const vorhanden = aktuell.find((x) => x && x.id === n.id);
          if (meldungUnveraendert(vorhanden, neu)) { FRISCH.delete(vorhanden); ergebnis.push(vorhanden); continue; }
          if (vorhanden) ersetzt.push(String(n.id)); aktuell = aktuell.filter((x) => x.id !== n.id);
        }
        aktuell = [...aktuell, neu];
        ergebnis.push(neu);
        geschrieben.push(neu);
        geaendert = true;
      }
      if (geaendert) await sSet(KV_NOTIF_V2_KEY, await kuerzen(aktuell)); if (ersetzt.length) await statusVergessenAlle(ersetzt);   // n°88 : UN effacement pour le lot, après l'écriture (best-effort, comme sende)
      for (const x of geschrieben) FRISCH.add(x); // 24.09 : seuls les ecrits partent au miroir push
      // 03.09.2026 — banc SPUR (A13) : même règle qu'à l'émission unitaire,
      // UNE seule ligne pour le LOT (le lot existe pour n'écrire qu'une fois ;
      // vingt lignes de Verlauf annuleraient ce gain — même arbitrage qu'au
      // retrait en lot). Les réémissions à l'identique n'y figurent pas :
      // elles n'ont rien écrit.
      if (geschrieben.length) await spure({ aktion: "notifications_gesendet",
        ref: geschrieben[0].id, vorher: String(anfang), nachher: String(aktuell.length),
        details: { anzahl: geschrieben.length,
          ids: geschrieben.map((x) => x.id).slice(0, 20),
          typen: [...new Set(geschrieben.map((x) => x.typ || "?"))].slice(0, 10),
          an: [...new Set(geschrieben.map((x) => x.an || "?"))].slice(0, 10) } });
      return ergebnis;
    };
    kvSendeKette = kvSendeKette.then(schreiben, schreiben);
    return kvSendeKette;
  },
  /** n°266 — L'ÉMETTEUR DOIT POUVOIR SE RELIRE POUR SORTIR (§11.1).
   *  `list(who)` filtre par DESTINATAIRE : une sentinelle qui écrit au porteur
   *  ET à la Disposition ne se retrouve dans aucune des deux listes, donc ne
   *  peut pas savoir ce qu'elle a laissé derrière elle. Cette lecture-ci est
   *  celle de l'émetteur, pas d'un écran : aucun statut lu/accusé n'y est
   *  appliqué, et rien n'en sort vers la cloche. */
  async meldungenVomTyp(typen) {
    const v2 = (await sGet(KV_NOTIF_V2_KEY, [])) || [];
    const arten = typen && typen.length ? new Set(typen) : null;
    return v2.filter((n) => n && (!arten || arten.has(n.typ)));
  },
  /** Retrait EN LOT — une seule lecture-écriture pour tout le paquet. Le
   *  retrait un-par-un réécrivait la liste entière autant de fois qu'il y
   *  avait d'ids, et deux retraits concurrents se perdaient : même file
   *  sérielle que l'émission. N'écrit que s'il retire vraiment. */
  async zurueckziehenAlle(ids) {
    const weg = new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String));
    if (!weg.size) return { entfernt: 0 };
    let entfernt = 0;
    let typen = [];
    const schreiben = async () => {
      const alt = (await sGet(KV_NOTIF_V2_KEY, [])) || [];
      const bleibt = alt.filter((n) => !(n && weg.has(String(n.id))));
      entfernt = alt.length - bleibt.length;
      typen = alt.filter((n) => n && weg.has(String(n.id))).map((n) => n.typ || "?");
      if (entfernt) await sSet(KV_NOTIF_V2_KEY, bleibt);
      // 05.09.2026, S73 — même règle qu'au retrait unitaire : ce qui part
      // emporte son accusé de lecture, sinon la même sentinelle, reposant
      // demain son id déterministe, ferait naître son avertissement DÉJÀ LU.
      // Seuls les ids RÉELLEMENT retirés (pas tout le paquet demandé).
      if (entfernt) await statusVergessenAlle(
        alt.filter((n) => n && weg.has(String(n.id))).map((n) => n.id));
      // 03.09.2026 — banc SPUR (A10) : même règle qu'au retrait unitaire, une
      // seule ligne pour le LOT (le lot existe justement pour n'écrire qu'une
      // fois ; vingt lignes de Verlauf annuleraient ce gain).
      // BUGS-947 S182-2 — LE JOURNAL NOMMAIT LE PAQUET DEMANDE, PAS CE QUI
      // EST PARTI. `ref` et `details.ids` venaient de `weg`, l'ensemble des
      // ids DEMANDES ; `entfernt` comptait, lui, les ids reellement retires.
      // Une demande de dix retraits dont deux seulement existaient ecrivait
      // donc « entfernt: 2 » a cote de dix identifiants, et `ref` pouvait
      // designer un id qui n'a jamais ete retire — une trace qui accuse ce
      // qu'elle n'a pas touche. On nomme ce qui est parti.
      const weggenommen = alt.filter((n) => n && weg.has(String(n.id))).map((n) => n.id);
      if (entfernt) await spure({ aktion: "notifications_zurueckgezogen",
        ref: weggenommen[0] || null, vorher: String(alt.length), nachher: String(bleibt.length),
        details: { entfernt, ids: weggenommen.slice(0, 20), typen: [...new Set(typen)] } });
      return { entfernt };
    };
    kvSendeKette = kvSendeKette.then(schreiben, schreiben);
    return kvSendeKette;
  },
};

// ------------------------------------------------------------
//  LE PLAFOND, VERSION PROTECTRICE (audit 06.08, sonde A).
//  Avant : `.slice(-200)` — un plafond GLOBAL pour toute l'entreprise. Avec
//  200 Mitarbeiter (GE-05 : « le systeme doit s optimiser pour recevoir au
//  moins 200 mitarbeiter »), assigner une Schicht à chacun effaçait la
//  notification du PREMIER — jamais lue. Quelqu'un n'était donc jamais
//  prévenu de son Schicht, sans le moindre signe.
//  Maintenant : on ne rogne QUE ce que son destinataire a déjà traité (lu ou
//  accusé). Une notification non traitée ne disparaît jamais — sauf butée
//  dure très haute, garde-fou mémoire.
// ------------------------------------------------------------
const NOTIF_WEICH = 2000;   // au-delà : on rogne, mais seulement le traité
const NOTIF_HART = 8000;    // butée absolue (mémoire) — rogne le plus ancien
async function kuerzen(liste) {
  if (liste.length <= NOTIF_WEICH) return liste;
  const statusRaw = await sGet(KV_STATUS_KEY, {});
  const behandelt = new Set();
  const merke = (id, s) => { if (s && (s.g || s.b)) behandelt.add(id); };
  for (const [k, v] of Object.entries(statusRaw || {})) {
    if (istNsKey(k)) { for (const [id, s] of Object.entries(v || {})) merke(id, s); }
    else merke(k, v); // ancien format global (id → {g,b})
  }
  const zuViel = liste.length - NOTIF_WEICH;
  const weg = new Set();
  for (const x of nachAlter(liste)) {         // du plus ancien au plus récent — K1-UMZUG-U3 Delta 2 : mit EIN nach created_at (Dateiende)
    if (weg.size >= zuViel) break;
    if (behandelt.has(x.id)) weg.add(x.id);
  }
  const gekuerzt = liste.filter((x) => !weg.has(x.id));
  // Tout non traité et déjà au-delà de la butée dure : là seulement, on cède.
  return gekuerzt.length > NOTIF_HART ? gekuerzt.slice(-NOTIF_HART) : gekuerzt;
}
// File sérielle des émissions KV (même client) — les écritures croisées entre
// NAVIGATEURS restent best-effort tant que le backend tables n'est pas actif.
let kvSendeKette = Promise.resolve();
// 24.09.2026 (chaine push) — CE QUE LE KV A REELLEMENT ECRIT. `kv.sende` rend
// l entree EXISTANTE, telle quelle, pour une reemission identique (le cas
// normal des sentinelles a chaque ouverture de page) ; rien ne la distinguait
// d un avis neuf. Le miroir push ne part que pour ce qui est dans cet
// ensemble : sinon chaque page ouverte par un Dispo repoussait le meme rappel.
// Mesure au banc : le magasin en memoire rend les MEMES objets d une lecture a
// l autre ; une entree marquee resterait donc marquee a la reemission. D ou
// les deux gestes : le miroir CONSOMME la marque, et une reemission identique
// l efface.
const FRISCH = new WeakSet();

// ============================================================
//  Backend TABLES — table P2 `notifications` (RLS : l'empfänger seul).
// ============================================================
// 26.10.2026 (perf WP1) : UN import partagé — les lectures simultanées ne
// relancent pas chacune le chargement du client (un échec se retente).
let sbLaden = null;
async function sb() {
  if (!sbLaden) sbLaden = import("../../supabase.js").then((m) => m.supabase, (e) => { sbLaden = null; throw e; });
  return sbLaden;
}

/** L'identifiant du compte connecté, ou null.
 *  26.10.2026 (perf WP1) — la SESSION LOCALE, plus `auth.getUser()` : celui-ci
 *  est une requête /auth/v1/user à CHAQUE lecture de la cloche (mesure staging :
 *  139 en 4 min de repos chez l'Admin, 90 en 2 min chez un Mitarbeiter). L'id
 *  ne sert ici que de FILTRE ; la RLS juge côté serveur avec le jeton. */
async function eigeneId() {
  const supabase = await sb();
  const { data } = supabase && supabase.auth ? await supabase.auth.getSession() : {};   // A5 (23.12.2026) : sans client, pas de compte — « null », jamais une erreur de programme
  return (data && data.session && data.session.user && data.session.user.id) || null;
}
// 26.10.2026 (perf WP1) — LECTURE PARTAGÉE, LE TEMPS D'UNE REQUÊTE. Des
// appels simultanés pour le même compte (react-query + sentinelles) lançaient
// chacun leurs 2-3 pages de ~1 700 lignes (418 GET en 4 min). Ils partagent
// désormais la lecture EN COURS, jamais un résultat terminé ; et toute
// écriture de ce backend change `tabellenStand`, si bien qu'une lecture
// partie AVANT une écriture n'est jamais rendue à un appelant venu APRÈS.
let tabellenStand = 0;
const laufendeLesungen = new Map();
const tabelleGeaendert = () => { tabellenStand += 1; };
// AUD-D19-G1-012 (04.11.2026) — le lot de lecture de la cloche (tabelleMeldungen)
// et les questions « unverändert » en vol (tabelleUnveraendert).
let MELDUNGEN_LOT = null;
const UNVERAENDERT_IM_FLUG = new Map();
async function meldungenLotLesen(lot) {
  if (MELDUNGEN_LOT === lot) MELDUNGEN_LOT = null;
  try {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("glocke_meldungen", { p_typen: lot.alle ? null : [...lot.typen] });
    if (error) throw new Error("glocke_meldungen: " + error.message);
    const alle = (Array.isArray(data) ? data : []).map(zeileAlsMeldung);
    for (const w of lot.warten) w.resolve((w.t ? alle.filter((m) => m && w.t.includes(m.typ)) : alle).map((m) => (m ? { ...m } : m)));   // chaque appelant SA copie
  } catch (e) {
    for (const w of lot.warten) w.reject(e);
  }
}
// r33 · Inhaber-Entscheid — DER LESESTAND GILT JE PROFIL (Migration
// 20261029130200). Fehlt sie auf dem Server (RPC/Beziehung unbekannt), fällt
// der Client EINMAL auf das alte gelesen_am der Zeile zurück — nie stumm auf
// « nichts geschrieben ».
let lesestandJeProfil = true;
// Nur « gibt es nicht » (Funktion/Beziehung/Tabelle unbekannt) — ein
// verweigertes Recht (42501) ist KEIN Rückfall-Grund und JETTET.
const fehltLesestand = (error) => !!error && String(error.code || "") !== "42501"
  && (/^(PGRST200|PGRST202|42883|42P01)$/.test(String(error.code || ""))
    || /could not find (the function|a relationship)|schema cache/i.test(String(error.message || "")));
/** Nur für Tests : den Rückfall wieder zurücksetzen. */
export function _lesestandZuruecksetzen() { lesestandJeProfil = true; mitSichtbarAb = true; }
// 06.11 (relecture finale m1) : la lecture COMPLÈTE demande aussi sichtbar_ab (20261106140000) ; un serveur sans la colonne (42703) → une fois sans elle, comme le Lesestand.
let mitSichtbarAb = true;
function zeilenGeteilt(uid, lesen) {
  const k = uid + "|" + tabellenStand;
  const laufend = laufendeLesungen.get(k);
  if (laufend) return laufend;
  const p = lesen().finally(() => { if (laufendeLesungen.get(k) === p) laufendeLesungen.delete(k); });
  laufendeLesungen.set(k, p);
  return p;
}
/** Die Adressen (`an`), die `passtZuWho` diesem Leser zustellt — dieselbe
 *  Regel als Liste, für Schreibfilter auf der Tabelle (R33 · Etappe 3). */
function adressenVon(who) {
  if (!who) return [];
  const konto = who.kontoId ? [kontoAdresse(who.kontoId)] : [];
  if (who.art === "dispo") {
    if (who.drole === SIEHT_ALLE_DISPO)
      return ["dispo", ...Object.keys(DISPO_ALLOW).map((d) => "dispo:" + d), ...konto];
    return ["dispo", "dispo:" + (who.drole || ""), ...konto];
  }
  return ["ma:*", "ma:" + who.id, ...konto];
}
/** Une cloche dérivée du Planning (state:hinweise) : pas de ligne en table. */
const istHinweis = (id) => String(id || "").startsWith("hinweis:");
/** Wortlaut 532 : une ligne de la table rendue dans la forme de la cloche du
 *  magasin. L'id est celui de l'ÉMETTEUR (quelle_id) : c'est lui que les
 *  écrans, les retraits et les sentinelles connaissent ; les champs propres
 *  reviennent à plat depuis `daten`, et les colonnes nommées gagnent. */
// Une page de lecture de la table : sous le plafond de PostgREST (1 000).
const LISTE_SEITE = 1000;
/** Der Lesestand der Zeile für EIN Profil (ns), wenn der Server ihn je Profil
 *  liefert ; sonst das gelesen_am der Zeile (alter Server, Teilnachlesung). */
function gelesenFuer(z, profil) {
  if (typeof profil === "string" && Array.isArray(z.notification_gelesen)) {
    const g = z.notification_gelesen.find((x) => x && x.profil === profil);
    return (g && g.gelesen_am) || null;
  }
  return z.gelesen_am || null;
}
export function zeileAlsMeldung(z, profil = null) {
  if (!z) return null;
  const daten = z.daten && typeof z.daten === "object" ? z.daten : {};
  // 06.11.2026 · anrufen-glocke (B) : le Melder posé par le serveur ne revient
  // pas à plat ; il passe sous un Symbol, que nul JSON (copie KV, payload) ne
  // peut produire. `anrufen` (ancien champ à numéro) ne revient jamais.
  const melder = melderAusDaten(daten);
  return {
    ...ohneAnrufFelder(daten),
    ...(melder ? { [ANRUFEN_MA]: melder } : {}),
    id: z.quelle_id || z.id, an: z.an || null, typ: z.typ, prioritaet: z.prioritaet,
    titel: ohneZusatz(z.titel), text: ohneZusatz(z.text) || "", ziel: z.ziel || null, deadline: z.deadline || null,
    created_at: z.created_at, gelesen_am: gelesenFuer(z, profil), bestaetigt_am: z.bestaetigt_am || null,
    ...(z.abgelehnt_am ? { abgelehnt_am: z.abgelehnt_am } : {}),
    ...(z.ablehnung_grund ? { ablehnung_grund: z.ablehnung_grund } : {}),
    // 06.11 (relecture P2C, mn4) : die Spalte zählt, auch wenn `daten` leer ist (Weg notify).
    ...(z.sichtbar_ab ? { sichtbarAb: z.sichtbar_ab } : {}),
  };
}

const tables = {
  // ============================================================
  //  10.10.2026 · Wortlaut 532, domaine 2 — LA CLOCHE LUE ET TENUE DANS LA
  //  TABLE `notifications` (migration 20261010110000).
  //
  //  Une ligne par avis ET par destinataire : le « lu », l'accusé, le refus et
  //  le rappel de chacun vivent sur SA ligne, plus dans `state:notifstatus` où
  //  chaque clic réécrivait l'objet de toute la maison. La forme rendue est
  //  celle de la cloche du magasin (l'id d'émetteur, l'adresse, les champs
  //  propres remis à plat depuis `daten`) : aucun écran ne voit la différence.
  //  Les contrats (motif exigé, `{ ok: true }`, noms d'actes au Verlauf) sont
  //  ceux du backend `kv`, mot pour mot. Les cloches dérivées du Planning
  //  (`hinweis:<wi>_<bloc>`, state:hinweise) n'ont pas de ligne : elles restent
  //  calculées à la lecture, et leur statut reste au magasin, comme avant.
  // ============================================================
  async list(who) {
    const uid = await eigeneId();
    // Sans compte, il n'y a pas de cloche à lire : une liste LUE et vide.
    if (!uid) return [];
    const zeilen = await zeilenGeteilt(uid, () => glockeZeilen.lesen(uid, { voll: () => tables._zeilenLesen(uid), seit: async (ab, mitUpd) => zeilenSeit(await sb(), uid, ab, mitUpd, lesestandJeProfil), stand: tabellenStand }));   // W2 P14 : complète la 1re fois / toutes les 10 min / à l'ouverture, sinon seulement le neuf
    const profil = who ? nsVon(who) : null;
    const eigene = zeilen.map((z) => zeileAlsMeldung(z, profil)).filter((n) => wirdGeliefert(n, who) && !nochGeplant(n));
    if (!who || who.art !== "dispo") return eigene;
    // Les cloches dérivées du Planning : même règle que le magasin (kv.list).
    if (!ansichtenVon(who.drole || "master").includes("plan")) return eigene;   // W4 · 27.10.2026 : `ansicht.plan`
    const [hinweise, statusRaw] = await Promise.all([sGet("state:hinweise", {}), sGet(KV_STATUS_KEY, {})]);
    return [...eigene, ...wendeStatusAn(hinweiseZuNotifications(hinweise, null), statusFuer(statusRaw, nsVon(who)))];
  },
  /** Les lignes ouvertes du compte (pages), lues telles quelles — partagées
   *  par `zeilenGeteilt` entre appels simultanés. */
  async _zeilenLesen(uid) {
    const supabase = await sb();
    // TOUT ce qui est ouvert, par pages : le magasin rendait toute la liste, et
    // le staging repris porte 3 162 avis ouverts pour l'Administrator. Une
    // borne fixe (300 le premier jour) cachait les plus anciens, non lus et
    // échéances compris, sans le dire. Une page d'erreur arrête tout et JETTE.
    // EXT-32 P14 (28.10.2026) : la 1re page demande aussi le COMPTE exact ; les pages restantes partent ENSEMBLE, à la taille effective de la 1re (plafond serveur tenu), et la lecture s'arrête au compte — plus de page vide au bout ni de file d'allers-retours. Sans compte, ou pages en deçà du compte : comme avant, jusqu'à une page VIDE.
    const seite = (von, bis, mitStand, zaehlen) => supabase.from("notifications").select("id,quelle_id,an,typ,prioritaet,titel,text,ziel,deadline,daten,created_at,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund" + (mitSichtbarAb ? ",sichtbar_ab" : "") + (mitStand ? LESESTAND_EINBETTUNG : ""), zaehlen ? { count: "exact" } : undefined)
      .eq("empfaenger_id", uid).is("zurueckgezogen_am", null).neq("typ", "push_probe") // la sonde d'un appareil n'est pas un avis
      .order("created_at", { ascending: false }).order("id", { ascending: true }).range(von, bis);
    const OHNE_STAND = Symbol("ohneStand");
    // r33 : ohne Migration 130200 kennt der Server die Einbettung nicht — einmal ohne sie von vorn, mit dem gelesen_am der Zeile. 531 : une erreur JETTE. Rendue vide, elle passerait pour « rien à lire », et la lecture suivante ferait sonner d'un coup toutes les cloches non lues.
    const pruefen = (a, mitStand) => { if (a.error && mitSichtbarAb && String(a.error.code || "") === "42703" && /sichtbar_ab/.test(String(a.error.message || ""))) { mitSichtbarAb = false; return OHNE_STAND; } if (a.error && mitStand && fehltLesestand(a.error)) { lesestandJeProfil = false; return OHNE_STAND; } if (a.error) throw new Error("notifications: " + a.error.message); return a.data || []; };
    for (;;) {
      const mitStand = lesestandJeProfil, erste = await seite(0, LISTE_SEITE - 1, mitStand, true), data = pruefen(erste, mitStand);
      if (data === OHNE_STAND) continue;
      if (!data.length) return [];
      const zeilen = [...data], gesamt = Number.isFinite(erste.count) ? erste.count : null, ab = [];
      for (let von = data.length; gesamt != null && von < gesamt; von += data.length) ab.push(von);
      const seiten = (await Promise.all(ab.map((von) => seite(von, von + data.length - 1, mitStand, false)))).map((x) => pruefen(x, mitStand));
      if (seiten.includes(OHNE_STAND)) continue;
      for (const s of seiten) zeilen.push(...s);
      if (gesamt != null && zeilen.length >= gesamt) return zeilen;
      // On avance de ce qui est revenu et on s'arrête sur une page VIDE : un plafond serveur plus bas que la page ne tronque pas la liste en silence.
      let d;
      for (let von = zeilen.length; (d = pruefen(await seite(von, von + LISTE_SEITE - 1, mitStand, false), mitStand)) !== OHNE_STAND && d.length; von += d.length) zeilen.push(...d);
      if (d !== OHNE_STAND) return zeilen;
    }
  },
  /** Le statut d'UNE cloche de CE compte (RLS : le destinataire seul). Rend
   *  les lignes touchées ; `nurWenn` ne pose que là où rien n'est écrit (« une
   *  date déjà posée appartient au geste qui l'a posée »). */
  // `wennGleich: [spalte, wert]` : la comparaison-échange de la table. La
  // ligne ne s'écrit que si la colonne porte encore la valeur LUE ; une ligne
  // changée entre-temps ne revient pas, et l'appelant refuse (KOLLISION).
  async _setzen(id, patch, { nurWenn = null, wennGleich = null } = {}) {
    const supabase = await sb();
    let anfrage = supabase.from("notifications").update(patch).eq("quelle_id", String(id));
    if (nurWenn) anfrage = anfrage.is(nurWenn, null);
    if (wennGleich) anfrage = wennGleich[1] == null ? anfrage.is(wennGleich[0], null) : anfrage.eq(wennGleich[0], wennGleich[1]);
    const { data, error } = await anfrage.select("quelle_id,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund");
    tabelleGeaendert();
    if (error) throw new Error("notifications (Status): " + error.message);
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return data || [];
  },
  async _lesen(id) {
    const supabase = await sb();
    const { data, error } = await supabase.from("notifications")
      .select("quelle_id,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund,deadline,titel")
      .eq("quelle_id", String(id)).limit(1);
    if (error) throw new Error("notifications (Status): " + error.message);
    return (data && data[0]) || null;
  },
  /** r33 — der Lesestand für das AKTIVE Profil (nsVon(who)), nur auf eigenen
   *  Zeilen (glocke_lesestand). `ids` (quelle_ids) oder `an` (Adressen).
   *  Rückgabe : die getroffenen Zeilen [{ quelle_id, geaendert }]. Ohne die
   *  Migration auf dem Server : das alte gelesen_am der Zeile (ganzes Konto). */
  async _lesestand(who, { ids = null, an = null, gelesen }) {
    const supabase = await sb();
    if (lesestandJeProfil && typeof supabase.rpc === "function") {
      const { data, error } = await supabase.rpc("glocke_lesestand",
        { p_profil: nsVon(who), p_quelle_ids: ids, p_gelesen: !!gelesen, p_an: an });
      if (!error) {
        tabelleGeaendert();
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        return Array.isArray(data) ? data : [];
      }
      if (!fehltLesestand(error)) { tabelleGeaendert(); throw new Error("notifications (Lesestand): " + error.message); }
      lesestandJeProfil = false;
    }
    const wert = gelesen ? new Date().toISOString() : null;
    if (ids) {
      const aus = [];
      for (const id of ids) {
        const z = await tables._setzen(id, { gelesen_am: wert }, gelesen ? { nurWenn: "gelesen_am" } : {});
        aus.push(...z.map((x) => ({ quelle_id: x.quelle_id, geaendert: true })));
      }
      return aus;
    }
    const uid = await eigeneId();
    let anfrage = supabase.from("notifications").update({ gelesen_am: wert }).eq("empfaenger_id", uid)
      .in("an", an).is("zurueckgezogen_am", null);
    if (gelesen) anfrage = anfrage.is("gelesen_am", null);
    const { error, data } = await anfrage.select("quelle_id");
    tabelleGeaendert();
    if (error) throw new Error("notifications (alle gelesen): " + error.message);
    return (data || []).map((z) => ({ quelle_id: z.quelle_id, geaendert: true }));
  },
  async markGelesen(who, id) {
    if (istHinweis(id)) return kv.markGelesen(who, id);
    await tables._lesestand(who, { ids: [String(id)], gelesen: true });
  },
  async markAlleGelesen(who) {
    const uid = await eigeneId();
    if (!uid) return;
    // R33 · Etappe 3 — NUR DIE ADRESSEN DES AKTIVEN PROFILS. Ein Konto mit
    // mehreren Profilen (profiles.droles) bekommt eine Zeile je Profil-Adresse
    // (glocke_empfaenger: `dispo:<d>` für jedes d aus drole+droles);
    // `list(who)` zeigt nur die des aktiven Profils. Ohne diesen Filter
    // markierte „Alle als gelesen“ im Profil Lohn auch die Glocke des Profils
    // Verwaltung — dort nie gezeigt, und ihr Zähler stand danach auf 0.
    // Inhaber-Entscheid (r33) : und der Stand gilt nur für DIESES Profil
    // (glocke_lesestand) — die Zeile an « dispo » bleibt im anderen Profil offen.
    const ids = (await tables._lesestand(who, { an: adressenVon(who), gelesen: true }))
      .filter((z) => z && z.geaendert).map((z) => z.quelle_id).filter(Boolean);
    // ------------------------------------------------------------
    //  BUGS-947 S181-5 — DEUX LOTS POUR UN GESTE, ET UN RETOUR QUI N'EN
    //  RENDAIT QU'UN.
    //
    //  Ce geste marque DEUX mondes : les lignes de la table `notifications`
    //  (ci-dessus) et les Hinweise derives du Planning, qui vivent au magasin
    //  KV. Chacun ecrivait SA ligne « notifications_alle_gelesen », sous le
    //  MEME `ref`. Or `letzteLesemarkierungZuruecknehmen` relit le journal du
    //  plus recent au plus ancien et prend LA PREMIERE : donc le lot du
    //  magasin. Il remettait alors `gelesen_am = null` sur des `quelle_id` qui
    //  sont des ids de Hinweis — ils ne designent aucune ligne de la table —
    //  et ne touchait pas le statut KV. Resultat : le retour ne rendait RIEN
    //  de ce qui avait ete marque, et les lignes du premier lot restaient lues
    //  sans que personne puisse dire lesquelles. C'est exactement ce que le
    //  commentaire du 04.09 (R7) voulait eviter : « une ligne de journal qui
    //  sert a REVENIR doit porter tout ce qu'il faut pour revenir ».
    //
    //  UN geste, UNE ligne : le magasin marque sans tracer (`spur: false`) et
    //  rend ses ids, et la ligne unique porte les ids des deux mondes.
    // ------------------------------------------------------------
    let hinweisIds = [];
    // les cloches dérivées du Planning, au magasin, comme avant
    if (who && who.art === "dispo") {
      try {
        const r = await kv.markAlleGelesen(who, { spur: false });
        // R33 : `kv.list` liest die GANZE KV-Kopie (state:notifv2), deren
        // Lesestatus im Tabellenmodus nicht gepflegt wird — nur die echten
        // Planungs-Hinweise gehören in den Lot, sonst macht das Zurücknehmen
        // vorher einzeln Gelesenes in der Tabelle wieder ungelesen.
        hinweisIds = ((r && r.ids) || []).filter((x) => x && istHinweis(x));
      } catch (e) { console.warn("[notifications] Hinweise gelesen", e); }
    }
    const alleIds = [...ids, ...hinweisIds];
    // Même trace que le magasin : c'est elle que le retour du lot relit.
    if (alleIds.length) await spure({ aktion: "notifications_alle_gelesen", ref: nsVon(who),
      vorher: String(alleIds.length), nachher: "0",
      details: { anzahl: alleIds.length, empfaenger: nsVon(who), ids: alleIds } });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  },
  async bestaetigen(who, id) {
    if (istHinweis(id)) return kv.bestaetigen(who, id);
    const jetzt = gesteZeit();
    const neu = await tables._setzen(id, { bestaetigt_am: jetzt }, { nurWenn: "bestaetigt_am" });
    await tables._lesestand(who, { ids: [String(id)], gelesen: true });
    if (neu.length) await spure({ aktion: "notification_bestaetigt", ref: id,
      vorher: null, nachher: jetzt, details: { empfaenger: nsVon(who) } });
  },
  // REFINEMENT #11 — refus inline : lu + accusé, et le motif sur la ligne.
  async ablehnen(who, id, grund) {
    if (istHinweis(id)) return kv.ablehnen(who, id, grund);
    const jetzt = gesteZeit();
    const neu = await tables._setzen(id, { bestaetigt_am: jetzt, abgelehnt_am: jetzt,
      ablehnung_grund: clean(grund) || null }, { nurWenn: "bestaetigt_am" });
    // BUGS-947 S181-8 — UN REFUS APRES UN ACCUSE N'ECRIVAIT RIEN, EN SILENCE.
    // `nurWenn: "bestaetigt_am"` ne pose que la ou rien n'est ecrit (« une
    // date deja posee appartient au geste qui l'a posee ») : apres un
    // « Bestaetigen », un « Ablehnen » sur la meme cloche ne touchait aucune
    // ligne, ne tracait rien — et resolvait, donc l'ecran affichait un succes.
    // L'ordre est inhabituel, pas impossible : deux appareils, un doigt qui se
    // reprend. La regle de la maison tient dans les deux sens — un geste qui
    // ne s'ecrit pas le DIT.
    if (!neu.length) throw new Error("Bereits bestätigt");
    await tables._lesestand(who, { ids: [String(id)], gelesen: true });
    if (neu.length) await spure({ aktion: "notification_abgelehnt", ref: id,
      vorher: null, nachher: jetzt, grund: grund || null, details: { empfaenger: nsVon(who) } });
  },
  // Le rappel : la Frist repoussée et la cloche remise en non lue, sur SA
  // ligne. Fin du no-op muet du 04.09 (R6) : la colonne `deadline` le porte.
  async erinnern(who, id, stunden = 3) {
    if (istHinweis(id)) return kv.erinnern(who, id, stunden);
    const bis = new Date(Date.now() + stunden * 3600000).toISOString();
    const vorher = await tables._lesen(id);
    // BUGS-947 S181-6 — ZERO LIGNE TOUCHEE N'EST PAS UN SUCCES. `_setzen` rend
    // les lignes qu'il a VRAIMENT ecrites ; les deux portes de cette famille
    // (`bestaetigen`, `ablehnen`) lisent ce retour avant de tracer, celle-ci
    // non. Un id qui ne designe aucune ligne — un avis d'un autre
    // destinataire, une ligne refusee par la RLS, une cloche deja retiree —
    // n'ecrivait donc RIEN et faisait quand meme une ligne de Verlauf
    // « notification_erinnerung » avec la nouvelle echeance, puis rendait
    // `{ ok: true }`. L'ecran annonce un report, le journal l'inscrit, et la
    // Frist n'a pas bouge.
    const geschrieben = await tables._setzen(id, { deadline: bis });
    if (!geschrieben.length) throw new Error("Meldung nicht gefunden");
    await tables._lesestand(who, { ids: [String(id)], gelesen: false });
    await spure({ aktion: "notification_erinnerung", ref: id,
      vorher: (vorher && vorher.deadline) || null, nachher: bis,
      details: { stunden, empfaenger: nsVon(who), titel: (vorher && vorher.titel) || null } });
    return { ok: true, bis };
  },
  // Les retours de la cloche (R6/R7) : motif exigé, ancien → nouveau au Verlauf.
  async _korrigieren(who, id, patch, { grund, aktion }) {
    if (!id) throw new Error("Meldung fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const vorher = await tables._lesen(id);
    // BUGS-947 S181-6 — meme tort, meme remede : une correction qui ne touche
    // aucune ligne ecrivait son motif au journal et rendait `{ ok: true }`.
    // Ce sont les deux retours de la cloche (markUngelesen, quittungZurueck) :
    // annoncer un retour qui n'a pas eu lieu est precisement ce que la regle
    // du 04.09 interdit.
    // r33 : « wieder ungelesen » ist ein Lesestand — der des aktiven Profils.
    const nurLesestand = Object.keys(patch).length === 1 && patch.gelesen_am === null;
    const geschrieben = nurLesestand ? await tables._lesestand(who, { ids: [String(id)], gelesen: false })
      : await tables._setzen(id, patch);
    if (!geschrieben.length) throw new Error("Meldung nicht gefunden");
    await spure({ aktion, ref: id,
      vorher: JSON.stringify({ g: (vorher && vorher.gelesen_am) || null, b: (vorher && vorher.bestaetigt_am) || null }),
      nachher: JSON.stringify({ g: patch.gelesen_am === undefined ? ((vorher && vorher.gelesen_am) || null) : patch.gelesen_am,
        b: patch.bestaetigt_am === undefined ? ((vorher && vorher.bestaetigt_am) || null) : patch.bestaetigt_am }),
      grund: clean(grund), details: { empfaenger: nsVon(who), felder: Object.keys(patch) } });
    return { ok: true };
  },
  async markUngelesen(who, id, { grund } = {}) {
    if (istHinweis(id)) return kv.markUngelesen(who, id, { grund });
    return tables._korrigieren(who, id, { gelesen_am: null }, { grund, aktion: "notification_ungelesen" });
  },
  async quittungZuruecknehmen(who, id, { grund } = {}) {
    if (istHinweis(id)) return kv.quittungZuruecknehmen(who, id, { grund });
    return tables._korrigieren(who, id, { bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: null },
      { grund, aktion: "notification_quittung_zurueckgenommen" });
  },
  // Le lot « alles gelesen » se défait : relu au journal, comme au magasin.
  async letzteLesemarkierungZuruecknehmen(who, { grund } = {}) {
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const ns = nsVon(who);
    const { verlaufListe } = await import("../../lib/verlauf.js");
    const log = await verlaufListe("notifications");
    const lot = log.find((e) => e && e.aktion === "notifications_alle_gelesen" && e.ref === ns);
    if (!lot) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    const schonZurueck = log.some((e) => e && e.aktion === "notifications_lesemarkierung_zurueckgenommen"
      && e.ref === ns && e.details && e.details.lot === lot.ts);
    if (schonZurueck) throw new Error("Diese Lesemarkierung wurde bereits zurückgenommen");
    const ids = ((lot.details && lot.details.ids) || []).filter(Boolean).map(String);
    if (!ids.length) throw new Error("Keine Lesemarkierung zum Zurücknehmen");
    // BUGS-947 S181-5 — LE RETOUR REND LES DEUX MONDES. Le lot porte desormais
    // les ids de la table ET ceux des Hinweise du magasin ; on rend chacun a sa
    // porte. Un `in(...)` sur une liste vide est refuse par le serveur, d'ou
    // les deux gardes.
    const tabellenIds = ids.filter((x) => !istHinweis(x));
    const hinweisIds = ids.filter((x) => istHinweis(x));
    if (tabellenIds.length) {
      try { await tables._lesestand(who, { ids: tabellenIds, gelesen: false }); }
      catch (e) { throw new Error("notifications (Lesestand zurück): " + String((e && e.message) || e).replace(/^notifications \(Lesestand\): /, ""), { cause: e }); }
    }
    if (hinweisIds.length) {
      const nsk = nsVon(who);
      await sSeriell(KV_STATUS_KEY, async () => {
        const raw = await sGet(KV_STATUS_KEY, {});
        const eigen = { ...((raw || {})[nsk] || {}) };
        for (const id of hinweisIds) eigen[id] = { ...(eigen[id] || {}), g: null };
        await sSet(KV_STATUS_KEY, { ...raw, [nsk]: eigen });
      });
    }
    await spure({ aktion: "notifications_lesemarkierung_zurueckgenommen", ref: ns,
      vorher: "0", nachher: String(ids.length), grund: clean(grund),
      details: { anzahl: ids.length, empfaenger: ns, ids, lot: lot.ts } });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return { ok: true, anzahl: ids.length };
  },
  async ablehnungGrundKorrigieren(who, id, { neuerGrund, grund } = {}) {
    if (istHinweis(id)) return kv.ablehnungGrundKorrigieren(who, id, { neuerGrund, grund });
    if (!id) throw new Error("Meldung fehlt");
    if (!clean(neuerGrund)) throw new Error("Der neue Grund darf nicht leer sein");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const alt = await tables._lesen(id);
    if (!alt || !alt.abgelehnt_am) throw new Error("Diese Meldung wurde nicht abgelehnt");
    // Deux appareils de la même personne corrigent la même phrase : le
    // second ne recouvre pas le premier sans l'avoir lu.
    const neu = await tables._setzen(id, { ablehnung_grund: clean(neuerGrund) },
      { wennGleich: ["ablehnung_grund", alt.ablehnung_grund || null] });
    if (!neu.length) throw new Error(KOLLISION_MELDUNG);
    await spure({ aktion: "notification_ablehnung_grund_korrigiert", ref: id,
      vorher: alt.ablehnung_grund || null, nachher: clean(neuerGrund), grund: clean(grund),
      details: { empfaenger: nsVon(who) } });
    return { ok: true };
  },
  /** L'ÉMISSION : la table d'abord (une transaction pour le lot ; routage et
   *  « réémettre à l'identique n'est pas émettre » côté serveur). La copie au
   *  magasin suit dans la façade, pour le temps réel des autres navigateurs et
   *  les lecteurs directs de `state:notifv2`. Un échec JETTE (doctrine B). */
  async tabelleSenden(liste) {
    const lot = (Array.isArray(liste) ? liste : []).filter((n) => n && n.an);
    if (!lot.length) return { geschrieben: 0, empfaenger: 0 }; rueckzugVergessen(lot.map((n) => n && n.id)); gestenRueckzugVergessen(lot.map((n) => n && n.id));   // n°188 E : renvoyée, la cloche est plus neuve que son retrait gardé
    const supabase = await sb();
    const { data, error: roh, status } = await supabase.rpc("glocke_senden", { p_liste: lot }); const error = mitStatus(roh, status);   // 23.12.2026 : un 503 qui porte un code (PGRST002) est une panne, pas un refus
    tabelleGeaendert();
    if (error) {
      // notif-bout-en-bout A5 : ohne Netz bleibt das Lot auf dem Gerät und wird
      // nachgespielt (glockenNachholen) ; eine Abweisung des Servers nie.
      if (istVorlaeufig(error)) { try { const rest = lot.filter((n) => !n[VORGEMERKT]); if (rest.length) warteschlangeMerken(await eigeneId(), rest); } catch { /* ohne Sitzung : nichts zu merken */ } }
      throw Object.assign(new Error("glocke_senden: " + error.message), { vorlaeufig: istVorlaeufig(error) });
    }
    if (warteschlangeAnzahl()) {
      warteschlangeVergessen(lot.map((n) => n && n.id)); try { warteschlangeVergessenGleiche(await eigeneId(), lot); } catch { /* sans session : rien à ranger */ }   // m-A5 : la version envoyée est la plus récente ; audit 11.11 : sans id propre, le même CONTENU envoyé sort aussi de la file (sinon doublon au rejeu)
      if (warteschlangeAnzahl()) glockenNachholen().catch(() => {});
    }
    return data || { geschrieben: 0, empfaenger: 0 };
  },
  /** R3.4 P2 — glocke_senden À BLANC (20261029160400, une lecture) : les clefs
   *  qu'un envoi n'écrirait chez AUCUN destinataire. `null` = la porte manque
   *  (base d'avant). Un autre échec JETTE ; l'appelant envoie alors comme avant. */
  async tabelleUnveraendert(liste) {
    // AUD-D19-G1-012 (04.11.2026) : la MÊME question (même lot, même état
    // local de la table) posée deux fois en rafale partait deux fois
    // (mesuré : glocke_unveraendert_lesen ×2 à 1,3 s). Une question en vol
    // se partage ; rien n'est gardé après la réponse.
    const schluessel = tabellenStand + "|" + JSON.stringify(liste || null);
    const imFlug = UNVERAENDERT_IM_FLUG.get(schluessel);
    if (imFlug) return imFlug;
    const lauf = (async () => {
      const supabase = await sb();
      const { data, error } = await supabase.rpc("glocke_unveraendert_lesen", { p_liste: liste });
      if (error) {
        if (error.code === "PGRST202" || error.code === "42883" || error.status === 404) return null;
        throw new Error("glocke_unveraendert_lesen: " + error.message);
      }
      return data && typeof data === "object" ? data : {};
    })();
    UNVERAENDERT_IM_FLUG.set(schluessel, lauf);
    lauf.then(() => UNVERAENDERT_IM_FLUG.delete(schluessel), () => UNVERAENDERT_IM_FLUG.delete(schluessel));
    return lauf;
  },
  /** Plan KV, étape 3 — la relecture de l'ÉMETTEUR sans `state:notifv2` :
   *  un avis par quelle_id, non retiré, sous la règle de lecture de la clé
   *  (migration 20261026230400). Un échec JETTE. */
  async tabelleMeldungen(typen) {
    // AUD-D19-G1-012 / AUD-D02-G1-001 (04.11.2026) : à l'ouverture d'une vue,
    // quatre sentinelles relisaient la table CHACUNE pour son type
    // (glocke_meldungen ×4, 5,3–5,4 s chacune sur Stammdaten). Les questions
    // posées dans le même tour se regroupent : UNE lecture pour l'union des
    // types (ou tous, si l'une demande tout), puis chaque appelant reçoit SES
    // types — exactement ce que `p_typen` lui aurait rendu (filtre `typ = any`).
    // Une écriture locale (tabelleGeaendert) ouvre un nouveau lot.
    const t = Array.isArray(typen) && typen.length ? typen.map(String) : null;
    return new Promise((resolve, reject) => {
      let lot = MELDUNGEN_LOT;
      if (!lot || lot.stand !== tabellenStand) {
        lot = { stand: tabellenStand, alle: false, typen: new Set(), warten: [] };
        MELDUNGEN_LOT = lot;
        setTimeout(() => meldungenLotLesen(lot), 0);
      }
      if (!t) lot.alle = true; else for (const x of t) lot.typen.add(x);
      lot.warten.push({ t, resolve, reject });
    });
  },
  async tabelleZurueckziehen(ids) {
    const liste = (Array.isArray(ids) ? ids : []).filter(Boolean).map(String);
    if (!liste.length) return 0;
    const supabase = await sb();
    warteschlangeVergessen(liste);   // m-A5 : une cloche retirée ne renaît pas au rejeu
    const { data, error: roh, status } = await supabase.rpc("glocke_zurueckziehen", { p_ids: liste }); const error = mitStatus(roh, status);
    tabelleGeaendert();
    if (error) { if (rueckzugAn() && istVorlaeufig(error)) { try { rueckzugMerken(await eigeneId(), liste); } catch { /* sans session : rien à garder */ } } throw new Error("glocke_zurueckziehen: " + error.message); }   // n°188 E : hors réseau, le retrait est gardé (glockenNachholen le rejoue)
    return data || 0;
  },
  // ------------------------------------------------------------
  //  24.09.2026 (chaine push, decision de Proprietaire) — L APPAREIL PASSE PAR UNE
  //  PORTE SERVEUR, jamais par un upsert sur la table. push_subscriptions ne
  //  laisse plus a un client que LIRE ses propres lignes (migration
  //  20260925090000) ; ecrire passe par deux fonctions security definer qui
  //  savent ce qu un upsert ne savait pas : un appareil qui change de mains
  //  (la ligne de l autre part), un appareil refuse par le service push
  //  (« abgelehnt » : il faut se reabonner), le consentement (« frei » : rien
  //  n est inscrit sans le geste de la personne, ou sans qu elle soit la
  //  derniere a l avoir fait sur cet appareil).
  //  Le droit, l unicite et les refus de ces gestes vivent en SQL (banc
  //  src/__tests__/push-kette-uhr-pglite.test.js) ; ici, la trace au Verlauf
  //  des deux gestes VOULUS (activer, desactiver), pas celle du rappel
  //  silencieux a chaque chargement.
  // ------------------------------------------------------------
  async pushGeraetAbgleichen(sub, userAgent, { einwilligung = false } = {}) {
    const supabase = await sb();
    const keys = (sub && sub.keys) || {};
    const { data, error } = await supabase.rpc("push_geraet_eintragen", {
      p_endpoint: sub && sub.endpoint, p_p256dh: keys.p256dh || null, p_auth: keys.auth || null,
      p_user_agent: userAgent || null, p_einwilligung: !!einwilligung,
    });
    if (error) throw new Error("push_geraet: " + error.message);
    return data;
  },
  async savePushSubscription(sub, userAgent) {
    const zustand = await tables.pushGeraetAbgleichen(sub, userAgent, { einwilligung: true });
    if (zustand === "eingetragen" || zustand === "uebernommen") {
      await spure({ aktion: "push_geraet_eingetragen", ref: null, vorher: null, nachher: zustand,
        details: { dienst: pushDienst(sub && sub.endpoint), uebernommen: zustand === "uebernommen" } });
    }
    return zustand;
  },
  async deletePushSubscription(endpoint) {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("push_geraet_austragen", { p_endpoint: endpoint });
    if (error) throw new Error("push_geraet (löschen): " + error.message);
    if (data) await spure({ aktion: "push_geraet_ausgetragen", ref: null, vorher: "aktiv", nachher: null,
      details: { dienst: pushDienst(endpoint) } });
    return data;
  },
  async hatPushSubscription(endpoint) {
    const supabase = await sb();
    const { data, error } = await supabase.from("push_subscriptions")
      .select("id").eq("endpoint", endpoint).maybeSingle();
    if (error) return false;
    return !!data;
  },
  /** La chaine de CE monde : des booleens et des ages, jamais une valeur.
   *  Une porte absente (migration pas encore posee) ou une panne rend
   *  « pas prete » : l ecran ne dit jamais « aktiv » sur un doute. */
  async istPushKetteBereit() {
    try {
      const supabase = await sb();
      const { data, error, status } = await supabase.rpc("push_kette_bereit");
      if (error || !data || typeof data !== "object") return { bereit: false, eingerichtet: false, fehler: error ? error.message : "leer", ...(voruebergehend(error, status, istVorlaeufig) ? { voruebergehend: true } : {}) };
      return data;
    } catch (e) {
      return { bereit: false, eingerichtet: false, fehler: String((e && e.message) || e) };
    }
  },
  async pushProbeAnfordern(endpoint, titel, text) {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("push_probe_anfordern",
      { p_endpoint: endpoint, p_titel: titel || null, p_text: text || null });
    if (error) throw new Error("push_probe: " + error.message);
    return data || { ok: false, grund: "leer" };
  },
};

// ============================================================
//  Façade
// ============================================================
const backends = { demo, kv, tables };
/** Le backend KV, exposé pour le banc : c'est CE chemin qui tourne en
 *  production (le mode démo garde ses notifications en mémoire). */
export const _kvBackend = kv;
// 04.09.2026 - R6 : le banc doit pouvoir interroger le CONTRAT du repli
// `tables` (l audit l.301 : le no-op muet). Meme convention que _kvBackend,
// et meme raison : c est ce chemin-la qui tourne en mode equipe.
export const _tablesBackend = tables;

/** 15.10.2026 · LAUF 4 (commission COORD, arbitrage du boss) — UN OBJET QUI
 *  N'EST PAS UN AVIS SE REFUSE, AVEC MOTIF NOMMÉ, AU LIEU DE S'ÉCRIRE.
 *
 *  `sende` étale `...n` sur un squelette qui FABRIQUE un id (`nx-<temps>-<hasard>`).
 *  Un objet sans destinataire y entrait donc et SE RANGEAIT comme une cloche :
 *  une entrée que personne ne reçoit, que personne ne peut lire, et que chaque
 *  remise du monde réémet. Mesuré le 26.11 : 4 041 des 4 052 cris
 *  « ohne Empfänger » venaient d'une seule entrée de cette sorte, réémise à
 *  chaque bac à sable.
 *
 *  ET L'OBJET EST TOUJOURS LE MÊME : l'ENVELOPPE D'APPEL, avec le vrai avis
 *  imbriqué sous `n` (`{ n: {…, an: "ma:m03"}, akteur, drole, rolle,
 *  schreibRechte }`). Une porte POSITIONNELLE appelée en MODE OBJET reçoit
 *  l'enveloppe entière dans son premier paramètre. Le motif le DIT, parce que
 *  c'est le diagnostic qui fait gagner l'heure : sans lui on cherche un
 *  destinataire manquant là où c'est l'appel qui est mal formé.
 *
 *  CE QU'ON REFUSE ET CE QU'ON NE REFUSE PAS — la frontière est la FORME :
 *   · PAS D'OBJET DU TOUT, ou AUCUN destinataire → refus. Ce n'est pas un avis.
 *   · UN DESTINATAIRE PRÉSENT MAIS FAUX (`dispo:Teamleiter`) → **on crie, on
 *     ne refuse pas**. Un avis mal adressé EST un avis, et la maison a déjà
 *     tranché cette question juste en dessous : « on ne corrige PAS l'adresse
 *     automatiquement : deviner un destinataire serait pire que de le
 *     signaler ». Refuser ici serait une seconde règle sur la même question.
 *   · UN ÉMETTEUR QUI NE SE NOMME PAS → **passe**. CLAUSE 250 ⑥ : un appelant
 *     muet passe. IDENTITÉ N'EST PAS FORME — refuser remplacerait un défaut de
 *     droits par une panne. Banc `d1-24` ④ est ce garde-fou : si ce correctif
 *     fait refuser un appelant muet, il est trop large et le banc rougit.
 *
 *  Banc : `src/__tests__/rappels-1114/p72-d1-24-un-non-avis-ne-s-ecrit-pas.test.js`. */
export function nichtAvisMotif(n) {   /* 14.11.2026 : EXPORTÉE (le corps n'a pas changé d'un signe) pour que l'outil du banc ne RECOPIE pas la règle — une règle recopiée dérive. Voir sandkasten.mjs#avisAussortieren. */
  if (!n || typeof n !== "object" || Array.isArray(n))
    return "Das ist keine Meldung (ohne Empfänger): nichts wird geschrieben.";
  if (clean(n.an)) return null;
  const umschlag = n.n && typeof n.n === "object" && clean(n.n.an)
    ? " Das Objekt trägt ein verschachteltes `n` mit Empfänger: der ganze"
      + " Aufruf-Umschlag wurde statt der Meldung übergeben."
    : "";
  return "Meldung ohne Empfänger: nichts wird geschrieben." + umschlag;
}

/** AUDIT 24.07 — une notification adressée à un destinataire qui n'existe pas
 *  (« dispo:Teamleiter » au lieu de « dispo:teamleiter », un profil supprimé…)
 *  ne lève aucune erreur : elle est simplement livrée à personne. C'est le pire
 *  cas, parce que tout paraît fonctionner. On la signale donc bruyamment.
 *  On ne corrige PAS l'adresse automatiquement : deviner un destinataire serait
 *  pire que de le signaler. */
function pruefeEmpfaenger(n) {
  const an = n && n.an;
  if (!an) { console.warn("[notif] ohne Empfänger:", n && n.typ); return; }
  if (an === "dispo" || an === "ma:*" || String(an).startsWith("ma:")) return;
  // Q21 (03.09.2026) — la cinquième forme d'adresse. Sans cette ligne, TOUT
  // avis « konto:<id> » partait avec le cri « unbekanntes Adressformat » dans
  // la console, alors qu'il est parfaitement livré : un faux signalement finit
  // par apprendre à ne plus lire les vrais. `konto:` NU (sans identifiant)
  // reste, lui, une faute d'émetteur — et tombe donc dans le warn du bas.
  if (istKontoZiel(an)) return;
  if (String(an).startsWith("dispo:")) {
    const drole = String(an).slice(6);
    if (!DISPO_ALLOW[drole])
      console.warn(`[notif] unbekannter Empfänger „${an}" — diese Nachricht erreicht NIEMANDEN`, n.typ);
    return;
  }
  console.warn(`[notif] unbekanntes Adressformat „${an}"`, n && n.typ);
}

// ============================================================
//  26.10.2026 (perf WP1b) — LA RÉÉMISSION IDENTIQUE NE PART PAS DEUX FOIS.
//  Mesuré (staging, repos) : en mode tables, chaque tour de sentinelle
//  rappelait `glocke_senden` et invalidait toute la cloche pour des avis
//  inchangés — que le serveur absorbait (« réémettre à l'identique n'est pas
//  émettre », 20261023002000). Le client retient ce qu'il a RÉUSSI à envoyer
//  (id déterministe + contenu) et ne renvoie que le neuf ou le changé. Le
//  serveur reste le garant ; la mémoire s'efface au retrait local et après
//  `GESENDET_NACHLAUF_MS` (un retrait fait ailleurs se rattrape), comme la
//  porte des sentinelles (waechterTor.js).
// ============================================================
export const GESENDET_NACHLAUF_MS = 15 * 60_000;
const zuletztGesendet = new Map(), UNTERWEGS = new Map();   // id -> { sig, am, r } ; 25.12.2026 : id -> { sig, p } = parti, pas encore répondu. La mémoire ne se remplit qu'à la RÉPONSE : deux tours rapprochés (la ville relit une source pendant l'envoi) partaient donc deux fois. Le jumeau attend le premier ; s'il a échoué, il part lui-même.
const sendeSignatur = (n) => {
  const o = { prioritaet: "info", ...n };   // le défaut que `kv.sende` pose
  return JSON.stringify(Object.keys(o).filter((k) => !NICHT_VERGLEICHEN.has(k)).sort().map((k) => [k, o[k]]));
};
function schonGesendet(n) {
  if (!n || !n.id) return null;
  const e = zuletztGesendet.get(String(n.id));
  if (!e || Date.now() - e.am >= GESENDET_NACHLAUF_MS || e.sig !== sendeSignatur(n)) return null;
  return e.r;
}
const unterwegs = (lot) => { const w = lot.map((n) => (n && n.id ? UNTERWEGS.get(String(n.id)) : null)).filter((e, i) => e && e.sig === sendeSignatur(lot[i])); return w.length ? Promise.all(w.map((e) => e.p)) : null; }; function belegen(lot) { let frei; const p = new Promise((ok) => { frei = ok; }), mein = []; for (const n of lot) if (n && n.id) { const id = String(n.id), e = { sig: sendeSignatur(n), p }; UNTERWEGS.set(id, e); mein.push([id, e]); } return () => { for (const [id, e] of mein) if (UNTERWEGS.get(id) === e) UNTERWEGS.delete(id); frei(); }; } function merkeGesendet(n, r) {
  if (n && n.id && r) zuletztGesendet.set(String(n.id), { sig: sendeSignatur(n), am: Date.now(), r });
}
/* audit 11.11 (D2) : sous « table seule », une cloche sans id que la file vient de rejouer ne repart pas une 2e fois (warteschlange.js, `nachgespielt`) */ const nachgespieltOhneId = (n) => (n && (!n.id || (n[VORGEMERKT] && ERFUNDENE_ID.test(n.id))) && kvAus("notifications") ? warteschlangeNachgespielt({ prioritaet: "info", ...n }) : null); function vergiss(ids) { for (const id of Array.isArray(ids) ? ids : []) { zuletztGesendet.delete(String(id)); UNTERWEGS.delete(String(id)); ZUSTELLUNG.delete(String(id)); } }
/** Pour les bancs. */
export function _gesendetVergessen() { zuletztGesendet.clear(); UNTERWEGS.clear(); fehlversuche.clear(); unveraendertTuerFehlt = false; ZUSTELLUNG.clear(); }
// ============================================================
//  R3.4 · 28.10.2026 (Écran-Test Staging) — UN ENVOI REFUSÉ NE SE REJOUE PAS À
//  CHAQUE OUVERTURE. Mesuré : unterkunft, 1 à 8 `glocke_senden` à CHAQUE
//  ouverture de la vue, 1 à 2 à chaque changement d'onglet — l'envoi échouait,
//  rien n'était retenu, chaque effet le relançait. La règle de la porte des
//  sentinelles (waechterTor.js), ici pour TOUS les émetteurs : le premier
//  rejeu reste immédiat (BUGS-947 S137-3 : un échec n'endort rien) ; à partir
//  du deuxième échec du même avis (même id, même contenu), il attend 30 s,
//  puis le double, au plus GESENDET_NACHLAUF_MS. Un lot dont TOUS les avis
//  attendent ne part pas : il est refusé sans appel (`pausiert`).
// ============================================================
export const SENDE_PAUSE_MS = 30_000;
const fehlversuche = new Map();   // id -> { sig, n, bis }
function pausiert(n) {
  const e = n && n.id ? fehlversuche.get(String(n.id)) : null;
  return !!e && e.sig === sendeSignatur(n) && Date.now() < e.bis;
}
function merkeFehlversuch(liste) {
  for (const n of liste) {
    if (!n || !n.id) continue;
    const id = String(n.id), sig = sendeSignatur(n), alt = fehlversuche.get(id);
    const zahl = alt && alt.sig === sig ? alt.n + 1 : 1;
    fehlversuche.set(id, { sig, n: zahl, bis: zahl >= 2 ? Date.now() + Math.min(GESENDET_NACHLAUF_MS, SENDE_PAUSE_MS * 2 ** (zahl - 2)) : 0 });
  }
}
// 06.11.2026 · lot notfall-sakra — LE COMPTE RENDU DU SERVEUR, RENDU À
// L'APPELANT. `glocke_senden` dit quels avis il a déviés (`umgeleitet` : un
// `ma:<id>` sans compte part à la Verwaltung) ou n'a remis à personne
// (`ohne_empfaenger`). `sendeAlle` le jetait ; le Notfall en a besoin pour dire
// à l'Einsatzleitung « Sakra ohne App-Konto ». Propriété NON énumérable : le
// tableau rendu reste, pour tout autre lecteur, exactement le même.
//
// Tour 4 (m3) — LE MÉMO NE TAIT PLUS UNE DÉVIATION. Un avis réémis à
// l'identique dans la fenêtre du mémo (`schonGesendet`) ne repart pas, donc le
// serveur ne dit rien de lui. On garde, par id, la dernière déviation qu'il a
// nommée (`umgeleitet` / `ohne_empfaenger`) et on la rend aussi pour un avis
// court-circuité. `gefragt` : les ids que le serveur a vus dans CETTE réponse ;
// ceux qu'il n'a pas nommés sont remis, leur ancienne déviation s'efface.
//
// Tour 5 (m-c1) : une entrée vit comme le mémo d'envoi (GESENDET_NACHLAUF_MS),
// depuis la dernière fois qu'elle a servi ; `vergiss` l'efface aussi. La
// table ne grossit donc plus sans fin.
// Tour 5 (m-c2) : `nennt` = les sortes que CETTE réponse sait nommer. La porte
// à blanc ne sait jamais nommer `umgeleitet` : son silence n'efface donc pas
// une déviation connue (seulement `ohne_empfaenger`). L'envoi réel nomme les deux.
const ZUSTELL_ARTEN = ["umgeleitet", "ohne_empfaenger"];
const ZUSTELLUNG = new Map();   // id → { k: "umgeleitet" | "ohne_empfaenger", am }
function zustellungAufraeumen(jetzt = Date.now()) {
  for (const [id, e] of ZUSTELLUNG) if (jetzt - e.am >= GESENDET_NACHLAUF_MS) ZUSTELLUNG.delete(id);
}
/** Pour les bancs. */
export function _zustellungAnzahl() { return ZUSTELLUNG.size; }
function mitServerBericht(arr, srv, lot = [], gefragt = [], nennt = ZUSTELL_ARTEN) {
  if (!Array.isArray(arr)) return arr;
  const jetzt = Date.now();
  zustellungAufraeumen(jetzt);
  const hat = srv && typeof srv === "object";
  const b = hat ? { ...srv } : {};
  if (hat) {
    const genannt = new Set();
    for (const k of ZUSTELL_ARTEN) for (const id of Array.isArray(b[k]) ? b[k] : []) { ZUSTELLUNG.set(String(id), { k, am: jetzt }); genannt.add(String(id)); }
    for (const n of gefragt) {
      const id = n && n.id ? String(n.id) : "";
      const e = id && ZUSTELLUNG.get(id);
      if (e && !genannt.has(id) && nennt.includes(e.k)) ZUSTELLUNG.delete(id);
    }
  }
  let ergaenzt = false;
  for (const n of lot) {
    const id = n && n.id ? String(n.id) : "";
    const e = id && ZUSTELLUNG.get(id);
    if (!e) continue;
    e.am = jetzt;   // elle a servi : elle vit encore une fenêtre
    const liste = Array.isArray(b[e.k]) ? b[e.k].map(String) : [];
    if (!liste.includes(id)) { b[e.k] = [...liste, id]; ergaenzt = true; }
  }
  if (hat || ergaenzt) Object.defineProperty(arr, "serverBericht", { value: b, enumerable: false });
  return arr;
}
async function senden(offen, fn) {
  if (offen.length && offen.every(pausiert)) {
    const e = new Error("glocke_senden pausiert (wiederholter Fehlversuch)"); e.pausiert = true; throw e;
  }
  try { const r = await fn(); for (const n of offen) if (n && n.id) fehlversuche.delete(String(n.id)); return r; }
  catch (e) { merkeFehlversuch(offen); throw e; }
}
// ============================================================
//  R3.4 · PERF P2 (27.10.2026) — L'OUVERTURE NE SONNE PAS.
//  MESURÉ (Production 3.3, Rundgang 16 rôles, lecture seule) : 422
//  `glocke_senden` au seul ouverture des vues. La mémoire ci-dessus naît vide
//  à chaque démarrage : chaque sentinelle réémettait donc une fois par
//  session ce que le serveur avait déjà, à l'identique — un appel d'écriture
//  (et, refusé, un rejeu). Avant d'envoyer, on DEMANDE au serveur
//  (`glocke_unveraendert_lesen`, glocke_senden à blanc, même règle par
//  destinataire) : ce qu'il absorberait est retenu comme envoyé et ne part
//  pas. Un avis sans destinataire ne part pas non plus quand la table est
//  seule (kvAus) — glocke_senden n'écrirait rien ; avec la copie au magasin,
//  il part comme avant. Lecture refusée ou porte absente : on envoie comme
//  avant — le serveur reste le garant.
// ============================================================
let unveraendertTuerFehlt = false; let ablaufTuerFehlt = false;
const quelleVon = (n) => String((n && n.id) || "").trim().slice(0, 160);
async function serverHatSchon(offen, ablage = null) {   // tour 3 notfall-sakra : `ablage.bericht` = la réponse à blanc
  if (unveraendertTuerFehlt) return 0;
  const mitId = offen.filter((n) => quelleVon(n) && !(n[VORGEMERKT] && ERFUNDENE_ID.test(n.id)));
  if (!mitId.length) return 0;
  let r;
  try { r = await tables.tabelleUnveraendert(mitId); }
  catch (e) { console.warn("[notifications] glocke_unveraendert_lesen", e); return 0; }
  if (!r) { unveraendertTuerFehlt = true; return 0; }
  if (ablage) ablage.bericht = r;
  const da = new Set((Array.isArray(r.unveraendert) ? r.unveraendert : []).map(String));
  // R3.4 · 28.10.2026 : sans destinataire, dans TOUS les modes. glocke_senden
  // n'écrirait rien, et la copie au magasin ne serait lue par personne non
  // plus (les mêmes profils la filtrent par `an`) ; l'envoyer quand même
  // faisait un glocke_senden et une écriture de `state:notifv2` par session.
  for (const id of Array.isArray(r.ohne_empfaenger) ? r.ohne_empfaenger : []) da.add(String(id));
  let n = 0;
  for (const m of mitId) if (da.has(quelleVon(m))) { merkeGesendet(m, m); n++; }
  return n;
}
/** 26.10.2026 (perf WP1c) — LE SERVEUR A-T-IL TOUT ABSORBÉ ? `glocke_senden`
 *  ne répond pas avis par avis, seulement pour le LOT :
 *   · version 20261022223000+ : `geschrieben` (avis écrits ou changés),
 *     `unveraendert` (réémis à l'identique), `ohne_empfaenger` (personne) —
 *     tout absorbé ⇔ geschrieben 0, unveraendert > 0, personne d'oublié ;
 *   · version 20261010110000 : `geschrieben` compte les avis VUS et
 *     `empfaenger` les LIGNES réellement écrites — tout vu, rien écrit ⇔
 *     absorbé (ou sans destinataire : là non plus la cloche de personne ne
 *     bouge).
 *  Une réponse absente (`data` null) n'est jamais lue comme « absorbé ». */
function serverUnveraendert(srv) {
  if (!srv || typeof srv !== "object") return false;
  if (typeof srv.unveraendert === "number")
    return srv.geschrieben === 0 && srv.unveraendert > 0
      && !(Array.isArray(srv.ohne_empfaenger) && srv.ohne_empfaenger.length);
  return srv.geschrieben > 0 && srv.empfaenger === 0;
}
/** Plan KV, étape 3 — l'avis tel que la copie du magasin l'aurait rangé
 *  (même forme d'id, même défauts), sans la copie. */
function ohneKvMeldung(n) {
  return {
    id: (glockeErledigtRaeumtAn() && stabileGlockeId(n)) || "nx-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),   // n°1061-a · glocke:erledigt_raeumt_1123 : sous AN, l'id naît de l'élément (gx:<typ>:<an>:<ref>) — retirable ; sans référence, ou sous AUS, l'id aléatoire d'aujourd'hui
    created_at: new Date().toISOString(),
    prioritaet: "info",
    ...n,
  };
}
/** Quelque chose a-t-il bougé ? Le serveur dit `geschrieben` ; la copie KV
 *  marque ce qu'elle a réellement écrit (FRISCH). */
// (`empfaenger` = lignes réellement écrites, dans les deux versions du RPC.)
const etwasGeschrieben = (srv, kvErgebnis) =>
  !!(srv && (srv.empfaenger > 0 || (typeof srv.unveraendert === "number" && srv.geschrieben > 0))) || (kvErgebnis || []).some((x) => x && FRISCH.has(x));

// ============================================================
//  24.12.2026 · K7 — « BESTÄTIGEN », « ABLEHNEN » UND « ERINNERN » GELTEN FÜR ALLE KOPIEN DERSELBEN MELDUNG (Schlüssel
//  `glocke:kopien_zusammen_1224`, AUS geliefert : wie gestern). Audit 11.11., N1. Nur wer die Kopien gefaltet sieht (Administrator,
//  Wortlaut 477) : dieselbe Regel wie `markGelesen`. Nur Kopien aus der EIGENEN Liste, mit gleichem Inhalt, Vorrang und Ziel.
//  Jede Kopie geht durch dieselbe Tür wie die gezeigte (nur einmal gesetzt, Vergleich, eigene Zeile im Verlauf).
//  Bleibt eine Kopie offen, sagt es ein Fehler : nie ein stilles « erledigt ».
// ============================================================
const KOPIEN_SCHALTER = "glocke:kopien_zusammen_1224";
const kopienAn = () => { try { return schalterKarteAn(KOPIEN_SCHALTER) === true; } catch { return false; } };
const nachgespieltAm = new Map();   // id → wann die Person getippt hat, solange eine wartende Geste nachgespielt wird
/** null = AUS, oder diese Person sieht keine gefalteten Kopien. Die Liste wird gefragt, bevor die Geste schreibt. */
function kopienDazu(who, id) {
  if (!kopienAn() || !(who && who.art === "dispo" && who.drole === SIEHT_ALLE_DISPO)) return null;
  const art = notificationsBackend(), backend = backends[art], zeit = gesteZeit(), am = nachgespieltAm.get(String(id));
  const liste = Promise.resolve(backend.list(who)).then((l) => ({ l }), (fehler) => ({ fehler }));
  return { async mit(lauf, geste, wert) {
    const antwort = await lauf;   // scheitert die gezeigte Meldung, bleibt alles wie bisher : keine Kopie wird berührt
    if (geste === "erinnern" && art === "kv") return antwort;   // im Magazin gehört die Frist allen Lesern der Kopie : nicht verschieben
    const { l, fehler } = await liste;
    if (fehler) throw kopienFehler([fehler]);
    const mich = l.find((n) => n && String(n.id) === String(id)), fehlend = [];
    const ids = new Set(faecherGeschwister(l, id));
    for (const n of mich ? l : []) {
      if (!n || String(n.id) === String(id) || !ids.has(String(n.id)) || !gleicherAuftrag(n, mich)) continue;
      if (n.bestaetigt_am && !(geste === "erinnern" && mich.bestaetigt_am)) continue;   // schon entschieden : bleibt, wie es ist
      if (am && new Date(n.created_at || 0).getTime() > am + GESTE_UHR_MS) continue;    // danach gesendet : hat die Person nicht gesehen
      let einzeln; const vorher = gestenZeit; gestenZeit = zeit;
      try { einzeln = backend[geste](who, n.id, wert); } finally { gestenZeit = vorher; }   // dieselbe Uhrzeit für alle Kopien
      try { await einzeln; } catch (e) { if (!/Bereits bestätigt/.test(String(e && e.message))) fehlend.push(e); }   // inzwischen anderswo entschieden : nichts mehr offen
    }
    if (fehlend.length) throw kopienFehler(fehlend);
    return antwort;
  } };
}
const gleicherAuftrag = (a, b) => (a.prioritaet || "") === (b.prioritaet || "") && JSON.stringify(a.ziel || null) === JSON.stringify(b.ziel || null);
function kopienFehler(gruende) {
  for (const e of gruende) console.warn("[notifications] Kopie nicht gespeichert", e);
  const f = new Error("Nicht für alle Kopien dieser Meldung gespeichert. Bitte noch einmal versuchen.");
  f.kopien = gruende; return f;
}

const _notificationsRepositoryRoh = {
  async list(who) {
    const l = (await gestenAnwenden(await backends[notificationsBackend()].list(who), who)).map(eskalationZeile);   // 23.12.2026 : was ohne Karte getippt wurde, steht schon da ; 24.12. (JUMEAU-2) : das Ressort beim Namen
    // 477 : chez l'Administrator seul, un fait éventaillé se lit une fois.
    return who && who.art === "dispo" && who.drole === SIEHT_ALLE_DISPO ? faecherZusammenfassen(l, glockeSicht(who)) : l;
  },
  // BUGS-947 S181-7 — MARQUER LA COPIE VISIBLE, C'EST MARQUER LE FAIT.
  // Seul le lecteur qui REPLIE (l'Administrator, `SIEHT_ALLE_DISPO`) est
  // concerne : lui seul voit une copie a la place de dix, donc lui seul peut
  // croire avoir tout lu. Pour tous les autres, une copie est une copie et
  // rien ne change. La liste REPLIEE ne suffit pas a trouver les soeurs — on
  // relit la liste BRUTE du backend, celle qui les porte toutes.
  async markGelesen(who, id) {
    { const o = ohneKarte("markGelesen", who, [id]); if (o) return o; } const backend = backends[notificationsBackend()];
    if (!(who && who.art === "dispo" && who.drole === SIEHT_ALLE_DISPO))
      return backend.markGelesen(who, id);
    let geschwister = [String(id)];
    try { geschwister = faecherGeschwister(await backend.list(who), id); }
    catch (e) { console.warn("[notifications] Fächer", e); }
    let r;
    for (const g of geschwister) r = await backend.markGelesen(who, g);
    return r;
  },
  /** @rueckweg letzteLesemarkierungZuruecknehmen — « alles gelesen » se
   *  défait depuis le 04.09 (R7) : le lot est relu au journal et rendu. */
  async markAlleGelesen(who) { { const o = ohneKarte("markAlleGelesen", who, []); if (o) return o; } return backends[notificationsBackend()].markAlleGelesen(who); },
  async bestaetigen(who, id) { { const o = ohneKarte("bestaetigen", who, [id]); if (o) return o; } const k = kopienDazu(who, id); const lauf = backends[notificationsBackend()].bestaetigen(who, id); return k ? k.mit(lauf, "bestaetigen") : lauf; },
  async ablehnen(who, id, grund) { { const o = ohneKarte("ablehnen", who, [id, grund]); if (o) return o; } const k = kopienDazu(who, id); const lauf = backends[notificationsBackend()].ablehnen(who, id, grund); return k ? k.mit(lauf, "ablehnen", grund) : lauf; },
  async erinnern(who, id, stunden) { { const o = ohneKarte("erinnern", who, [id, stunden]); if (o) return o; } { const w = konfigBereit(); if (w) await w; } const k = kopienDazu(who, id); const lauf = backends[notificationsBackend()].erinnern(who, id, stunden); return k ? k.mit(lauf, "erinnern", stunden) : lauf; },
  /** 04.09.2026 — R6. Les trois portes de correction du sidecar de statut.
   *  Elles travaillent TOUJOURS sur le KV — qui reste écrit même en mode
   *  tables (Doppelschreiben 24.07), exactement comme `zurueckziehen` juste
   *  au-dessus : router ailleurs rendrait `undefined` à un écran qui se
   *  croirait corrigé, le tort même que le no-op de `tables.erinnern`
   *  fabriquait. */
  //  04.09.2026 — R7 · LA LIGNE `statusKorrigieren` A ÉTÉ RETIRÉE D'ICI.
  //  La garde G8 la tenait ROUGE : « écriture publique sans appelant
  //  d'écran ». C'est exact, et ce n'est pas un oubli à combler par un
  //  bouton : `statusKorrigieren` est l'ENVELOPPE INTERNE, celle que
  //  `markUngelesen` et `quittungZuruecknehmen` appellent (`this.
  //  statusKorrigieren`, sur le backend KV où elles vivent toutes les trois).
  //  Ce sont ELLES, les deux gestes que quelqu'un peut vouloir faire ; elle,
  //  c'est leur plomberie commune. L'exposer sur la façade offrait au monde
  //  entier un patch arbitraire du sidecar avec un motif libre — la seule
  //  porte du module capable d'écrire n'importe quel champ — sans qu'un seul
  //  écran en ait besoin. Elle reste entièrement testée par le banc de la
  //  ronde 6 (agenten-bau-glocke-mit-rueckweg), à travers ses deux enfants.
  //  « À brancher ou à retirer » : ici, retirer est la bonne réponse.
  //  10.10.2026 · Wortlaut 532 : en mode `tables`, le statut vit sur la ligne
  //  du destinataire ; les quatre retours y travaillent aussi (mêmes contrats).
  async markUngelesen(who, id, opt) { { const o = ohneKarte("markUngelesen", who, [id, opt]); if (o) return o; } return notificationsBackend() === "tables" ? tables.markUngelesen(who, id, opt) : kv.markUngelesen(who, id, opt); },
  async quittungZuruecknehmen(who, id, opt) { { const o = ohneKarte("quittungZuruecknehmen", who, [id, opt]); if (o) return o; } return notificationsBackend() === "tables" ? tables.quittungZuruecknehmen(who, id, opt) : kv.quittungZuruecknehmen(who, id, opt); },
  /** 04.09.2026 — R7. Même famille, même routage : le retour du lot
   *  « alles gelesen », et la correction du motif d'un refus. */
  async letzteLesemarkierungZuruecknehmen(who, opt) { { const o = ohneKarte("letzteLesemarkierungZuruecknehmen", who, [opt]); if (o) return o; } const b = notificationsBackend(); return b === "tables" ? tables.letzteLesemarkierungZuruecknehmen(who, opt) : b === "demo" ? demo.letzteLesemarkierungZuruecknehmen(who, opt) : kv.letzteLesemarkierungZuruecknehmen(who, opt); },
  // Corriger la PHRASE d'un refus ne décide rien de neuf : le refus reste un
  // fait daté. Le lecteur de la phrase est la cloche de celui qui a refusé
  // (R7 : « le motif se relit sur la cloche ») : `wendeStatusAn` la recolle
  // en mode kv, `zeileAlsMeldung` la rend en mode tables.
  //  @leser wendeStatusAn src/modules/notifications/repository.js
  async ablehnungGrundKorrigieren(who, id, opt) { { const o = ohneKarte("ablehnungGrundKorrigieren", who, [id, opt]); if (o) return o; } const b = notificationsBackend(); return b === "tables" ? tables.ablehnungGrundKorrigieren(who, id, opt) : b === "demo" ? demo.ablehnungGrundKorrigieren(who, id, opt) : kv.ablehnungGrundKorrigieren(who, id, opt); },
  // §11.1 — l'émetteur retire sa cloche quand le fait est réglé.
  // « Le retrait d'une cloche n'a pas de place à la table » — 02.09.2026,
  // agents. Le backend `tables` ne déclare AUCUN `zurueckziehen` : en mode
  // équipe (`v2:read_from = tables`) l'appel tombait sur `undefined`, et les
  // onze appelants — tous enveloppés d'un try/catch qui console.warn —
  // laissaient la cloche d'un fait RÉGLÉ sonner pour toujours. Même routage
  // que ses quatre sœurs qui travaillent sur le sidecar KV (lui reste écrit
  // même en mode tables, Doppelschreiben 24.07) : tables → kv.
  // 24.09.2026 (chaine push) : un retrait reel part aussi a la table, pour qu un telephone ne recoive pas un avis deja regle.
  // 10.10.2026 · Wortlaut 532 : en mode `tables`, le retrait part D'ABORD à la
  // table (chez tous les destinataires, une transaction), puis à la copie du
  // magasin. Le push n'a plus de miroir à retirer : la ligne retirée ne part pas.
  async zurueckziehen(id) {
    vergiss([id]); if (karteNichtGelesen()) warteschlangeVergessen([id]); { const o = ohneKarte("zurueckziehen", null, [id]); if (o) return o; }
    { const w = konfigBereit(); if (w) await w; } const be = notificationsBackend();   // PERF-0311 : read_from d'abord (sinon « kv » au démarrage → copie state:notifv2 réécrite)
    if (be === "tables") {
      const n = await tables.tabelleZurueckziehen([id]);
      // Plan KV, étape 3 : la copie du magasin n'est plus tenue.
      if (kvAus("notifications")) { queryClient.invalidateQueries({ queryKey: ["notifications"] }); return { entfernt: Number(n) || 0 }; }
      const r = await kv.zurueckziehen(id);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      return r;
    }
    const r = await backends[be].zurueckziehen(id); if (be !== "demo" && r && r.entfernt) pushRueckzug([id]); return r;
  },
  // n°266 — la SORTIE d'une sentinelle : se relire, puis retirer en lot. Comme
  // `sende`/`sendeAlle`, ces deux-là travaillent TOUJOURS sur le sidecar KV,
  // qui reste écrit même en mode tables (Doppelschreiben 24.07) : lire ailleurs
  // laisserait la sentinelle aveugle sur ce qu'elle a elle-même posé.
  async meldungenVomTyp(typen) {
    { const w = konfigBereit(); if (w) await w; } const be = notificationsBackend();   // PERF-0311 : read_from d'abord (sinon « kv » au démarrage → copie state:notifv2 réécrite)
    if (be === "tables" && kvAus("notifications")) return tables.tabelleMeldungen(typen);
    return backends[be === "tables" ? "kv" : be].meldungenVomTyp(typen);
  },
  /** 24.12.2026 (20261224013700) : was von diesen Papieren und Personen schon gesagt ist, auch Zurückgezogenes und Gelistetes ; `null` = die Tür fehlt. */
  async ablaufGesagt(dok, ma) {
    { const w = konfigBereit(); if (w) await w; } if (ablaufTuerFehlt || notificationsBackend() !== "tables") return null;
    const { data, error } = await (await sb()).rpc("dok_ablauf_gesagt_lesen_1224", { p_dok: dok, p_ma: ma });
    if (error) { if (error.code === "PGRST202" || error.code === "42883") ablaufTuerFehlt = true; return null; }
    return data;
  },
  async zurueckziehenAlle(ids) {
    vergiss(ids); if (karteNichtGelesen()) warteschlangeVergessen(ids); { const o = ohneKarte("zurueckziehenAlle", null, [ids]); if (o) return o; }
    { const w = konfigBereit(); if (w) await w; } const be = notificationsBackend();   // PERF-0311 : read_from d'abord (sinon « kv » au démarrage → copie state:notifv2 réécrite)
    if (be === "tables") {
      const n = await tables.tabelleZurueckziehen(ids);
      if (kvAus("notifications")) { queryClient.invalidateQueries({ queryKey: ["notifications"] }); return { entfernt: Number(n) || 0 }; }
      const r = await kv.zurueckziehenAlle(ids);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      return r;
    }
    const r = await backends[be].zurueckziehenAlle(ids);
    if (r && r.entfernt) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    if (be !== "demo" && r && r.entfernt) pushRueckzug(ids);
    return r;
  },
  /** n°266 — LE GESTE DE SORTIE D'UNE SENTINELLE, EN UN SEUL ENDROIT.
   *  Se relire, comparer au soll, retirer. Les quatre Wächter l'appellent :
   *  quatre copies de ce geste auraient fini par diverger, et c'est cette
   *  divergence-là qui laisse une cloche affirmer un fait périmé.
   *  ⚠ L'appelant garantit que sa source est CHARGÉE — un soll vide sur une
   *  donnée absente ne se distingue pas d'un problème résolu. */
  async raeumeAuf({ praefix, typen, sollIds } = {}) {
    if (!praefix) return { entfernt: 0, ids: [] };
    const posee = await this.meldungenVomTyp(typen);
    const ids = hinfaelligeMeldungIds(posee, sollIds, { praefix, typen });
    if (!ids.length) return { entfernt: 0, ids };
    const r = await this.zurueckziehenAlle(ids);
    return { entfernt: (r && r.entfernt) || 0, ids };
  },
  // ------------------------------------------------------------
  //  T11 · 24.10.2026 — LA PORTE DU DÉPART. Un homme retiré laissait TOUTES
  //  ses cloches personnelles derrière lui, pour toujours.
  //
  //  MESURÉ (docs/RENDUS/divergenzmarken-24-10.md) : deux des cinq cloches
  //  orphelines de production — `funktionen-bestaetigt:<maId>` et
  //  `schicht-zuweisung:<maId>:…` — portent le même `maId`, celui d'un
  //  salarié parti. La cascade de l'Austritt
  //  (`verwaltungRepository.mitarbeiterEntfernt`) couvrait huit domaines et
  //  pas un n'appelait ce repository. Et les deux retraits unitaires qui
  //  existent ne passent jamais au départ : `funktionenZuruecknehmen` n'ôte
  //  la sienne que lorsque TOUTES les fonctions sont reprises, et
  //  `beantworteteSchichtNotifs` attend une réponse à UNE Schicht précise.
  //
  //  C'EST LA LECTURE DE L'ÉMETTEUR, pas celle d'un écran (n°266) :
  //  `list(who)` filtre par destinataire et applique les statuts lus ; ici on
  //  relit le sidecar pour retirer ce qui est adressé à un homme qui n'est
  //  plus là. ÉGALITÉ EXACTE sur l'adresse, jamais un préfixe : `ma:*` est
  //  l'adresse de TOUT LE MONDE, et un `startsWith` l'emporterait avec le
  //  reste — toutes les cloches de la maison pour le départ d'un seul.
  // ------------------------------------------------------------
  async mitarbeiterEntfernt(maId) {
    const id = clean(maId);
    if (!id) return { glocken: 0, ids: [] }; { const o = ohneKarte("mitarbeiterEntfernt", null, [id]); if (o) return o; }
    const posee = await this.meldungenVomTyp();
    const ids = (posee || []).filter((n) => n && n.an === "ma:" + id).map((n) => n.id);
    if (!ids.length) return { glocken: 0, ids: [] };
    const r = await this.zurueckziehenAlle(ids);
    return { glocken: (r && r.entfernt) || 0, ids };
  },
  // 24.09.2026 (chaine push) : l appareil ne suit plus le backend de LECTURE
  // de la cloche (`read_from.notifications` vaut « kv » dans les deux mondes,
  // et le backend kv ne savait rien enregistrer). Il suit `pushBackend` :
  // le serveur, sauf en demonstration.
  async savePushSubscription(sub, userAgent) { return backends[pushBackend()].savePushSubscription(sub, userAgent); },
  async deletePushSubscription(endpoint) { return backends[pushBackend()].deletePushSubscription(endpoint); },
  async hatPushSubscription(endpoint) { return backends[pushBackend()].hatPushSubscription(endpoint); },
  async pushGeraetAbgleichen(sub, userAgent, opt) { return backends[pushBackend()].pushGeraetAbgleichen(sub, userAgent, opt); },
  async istPushKetteBereit() { return backends[pushBackend()].istPushKetteBereit(); },
  async pushProbeAnfordern(endpoint, titel, text) { return backends[pushBackend()].pushProbeAnfordern(endpoint, titel, text); },
  /** @rueckweg zurueckziehen — §11.1 : l'émetteur retire sa cloche quand le
   *  fait est réglé ; c'est le retour exact de l'émission. */
  async sende(n) {
    { const motif = nichtAvisMotif(n); if (motif) throw new Error(motif); }   /* D1 15.10.2026 : ce qui n'est PAS un avis se refuse, avec motif, AVANT la règle E1 (qui juge un avis, lui) */
    pruefeEmpfaenger(n); /* E1 : und WER schickt, wird gefragt — der Entscheid des Inhabers vom 30.10.2026 (absender.js) */ { const e1 = zielFehler(n); if (e1) throw new Error(e1); } // adresse inconnue = notification perdue en silence
    // Bascule 24.07 — Doppelschreiben : le KV reste TOUJOURS écrit (rollback
    // d'équipe possible à tout instant), et en mode équipe chaque émission
    // part AUSSI dans la table `notifications` via l'Edge Function `notify`
    // (service_role : routage an:→profils + remplacement par quelle_id) —
    // quel que soit le backend de LECTURE (tables.sende est un no-op voulu).
    { const w = konfigBereit(); if (w) await w; } if (karteNichtGelesen()) return (await inDieSchlange([n]))[0]; const be = notificationsBackend();   // PERF-0311 : read_from d'abord (sinon « kv » au démarrage → copie state:notifv2 réécrite) · 23.12.2026 : jamais lue = la file de l'appareil
    // 10.10.2026 · Wortlaut 532 : en mode `tables`, la TABLE D'ABORD (elle fait
    // foi, et elle pousse d'elle-même), puis la copie du magasin, pour le temps
    // réel des autres navigateurs et les lecteurs directs de `state:notifv2`.
    if (be === "tables") { if (!ALLEIN.delete(n)) return (pausiert(n) ? buendelnPausiert : buendeln)(n);   // 23.12.2026 (A5) : posées ensemble, elles partent ensemble (buendeln.js) ; seule, elle revient ici
      for (let w; (w = unterwegs([n]));) await w; const frei = belegen([n]); try {   // 26.10.2026 (perf WP1b) : la réémission IDENTIQUE déjà réussie dans
      // cette session ne repart pas (ni RPC, ni copie, ni invalidation).
      const schon = schonGesendet(n) || nachgespieltOhneId(n);
      if (schon) return schon;
      if (await serverHatSchon([n])) return n;   // R3.4 P2 : le serveur l'a déjà, à l'identique
      // Plan KV, étape 3 : sans copie au magasin, l'id (que la copie inventait)
      // naît ici, pour que l'avis reste retirable par son émetteur.
      if (kvAus("notifications")) {
        const m = ohneKvMeldung(n);
        const srvOhne = await senden([n], () => tables.tabelleSenden([m]));
        merkeGesendet(n, m);
        if (etwasGeschrieben(srvOhne, [])) queryClient.invalidateQueries({ queryKey: ["notifications"] });
        return m;
      }
      const srv = await senden([n], () => tables.tabelleSenden([n]));
      if (serverUnveraendert(srv)) { merkeGesendet(n, n); return n; }   // WP1c : ni copie, ni Verlauf, ni invalidation
      const r = await kv.sende(n);
      merkeGesendet(n, r);
      if (etwasGeschrieben(srv, [r])) queryClient.invalidateQueries({ queryKey: ["notifications"] });
      return r;
    } finally { frei(); } }
    const r = await backends[be].sende(n);
    const neu = be !== "kv" || FRISCH.has(r);    // kv : une réémission identique n'a rien écrit
    if (be !== "demo" && dualSchreiben()) sammler.senden({ ...n, id: (r && r.id) || n.id }, true);
    else if (be !== "demo") pushSpiegeln(r);
    if (neu) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return r;
  },

  /** Le LOT — mêmes garde-fous que `sende`, une seule fois pour tout le
   *  paquet : les sentinelles émettaient en boucle et relisaient la liste
   *  complète à chaque tour (26 lectures par ouverture de page, mesuré le
   *  08.08 sur josan-cockpit.de). Et une seule invalidation de la cloche,
   *  au lieu d'une par notification. */
  /** @rueckweg zurueckziehenAlle — le lot émis se retire en lot (§11.1,
   *  n°266 : la sortie d'une sentinelle). */
  async sendeAlle(liste) {
    const lot = Array.isArray(liste) ? liste.filter(Boolean) : [];
    if (!lot.length) return [];
    // LE LOT SE JUGE AVANT D'ÉCRIRE LA PREMIÈRE ENTRÉE : un lot à moitié écrit
    // laisse le monde à moitié vrai, et c'est la moitié muette qu'on
    // retrouverait trois jours plus tard sans savoir d'où elle vient. Même
    // règle que E1 juste en dessous : un refus dans le lot refuse le lot.
    for (const n of lot) { const m = nichtAvisMotif(n); if (m) throw new Error(m); }
    for (const n of lot) { pruefeEmpfaenger(n); const e1 = zielFehler(n); if (e1) throw new Error(e1); }   /* E1 : ein Refus im Lot refuse das Lot — eine verschwiegene Glocke wäre schlimmer (QCM 30.10.2026) */
    { const w = konfigBereit(); if (w) await w; } if (karteNichtGelesen()) return inDieSchlange(lot); const be = notificationsBackend();   // PERF-0311 : read_from d'abord (sinon « kv » au démarrage → copie state:notifv2 réécrite) · 23.12.2026 : idem sende
    if (be === "tables") { for (let w; (w = unterwegs(lot));) await w; const frei = belegen(lot); try {   // Wortlaut 532 : la table d'abord, puis la copie ; 25.12.2026 : un avis identique déjà en route n'est pas renvoyé
      // 26.10.2026 (perf WP1b) : seuls les avis NEUFS ou CHANGÉS (par rapport
      // au dernier envoi réussi de cette session) partent ; l'ordre du retour
      // reste celui du lot.
      const schonDa = (n) => schonGesendet(n) || nachgespieltOhneId(n); let schon = lot.map(schonDa);
      let offen = lot.filter((_, i) => !schon[i]);
      // 06.11.2026 · tour 3 notfall-sakra : la réponse À BLANC compte aussi.
      // Un `ma:<id>` sans compte et sans Verwaltung y est classé
      // `ohne_empfaenger` et ne repart pas — le compte rendu doit donc
      // suivre ce retour-là, sinon l'appelant croit l'avis remis.
      const vorab = {};
      const gefragt = offen;
      if (offen.length && await serverHatSchon(offen, vorab)) { schon = lot.map(schonDa); offen = lot.filter((_, i) => !schon[i]); }   // R3.4 P2
      if (!offen.length) return mitServerBericht(schon, vorab.bericht, lot, vorab.bericht ? gefragt : [], ["ohne_empfaenger"]);
      if (kvAus("notifications")) {   // Plan KV, étape 3 : la table seule
        const ms = offen.map(ohneKvMeldung);
        const srvOhne = await senden(offen, () => tables.tabelleSenden(ms));
        offen.forEach((n, i) => merkeGesendet(n, ms[i]));
        if (etwasGeschrieben(srvOhne, [])) queryClient.invalidateQueries({ queryKey: ["notifications"] });
        let k = 0;
        return mitServerBericht(lot.map((_, i) => schon[i] || ms[k++]), srvOhne, lot, offen);
      }
      const srv = await senden(offen, () => tables.tabelleSenden(offen));
      // WP1c : le serveur dit « rien n'a changé » pour TOUT le paquet → ni
      // copie KV, ni Verlauf, ni invalidation (il ne le dit pas par avis).
      const unveraendert = serverUnveraendert(srv);
      const rOffen = unveraendert ? offen : ((await kv.sendeAlle(offen)) || []);
      offen.forEach((n, i) => merkeGesendet(n, rOffen[i]));
      if (!unveraendert && etwasGeschrieben(srv, rOffen)) queryClient.invalidateQueries({ queryKey: ["notifications"] });
      let j = 0;
      return mitServerBericht(lot.map((_, i) => schon[i] || rOffen[j++]), srv, lot, offen);
    } finally { frei(); } }
    const r = await backends[be].sendeAlle(lot);
    const neu = be !== "kv" || (r || []).some((x) => FRISCH.has(x));
    if (be !== "demo" && dualSchreiben()) lot.forEach((n, i) => sammler.senden({ ...n, id: (r && r[i] && r[i].id) || n.id }, true));
    else if (be !== "demo") for (const x of r || []) pushSpiegeln(x);
    if (neu) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    return r;
  },
}; const ohneHuelle = { sende: _notificationsRepositoryRoh.sende, sendeAlle: _notificationsRepositoryRoh.sendeAlle }; import { signalEinmalAnbringen } from "../../lib/zwilling/signalEinmal.js"; signalEinmalAnbringen(_notificationsRepositoryRoh, schalterKarteAn, gesteHalten, glockeSicht); import { glockeNoetigAn, istNoetig, kontoStrengAn, noetigRolle, vorNoetigAb } from "./glockeNoetig.js"; import { katalogGlockeAnbringen } from "../zwillingRegler/ueberall.js"; katalogGlockeAnbringen(_notificationsRepositoryRoh, { backend: notificationsBackend }); import { glockeKanalAnbringen } from "../signale1216/anbindung.js"; glockeKanalAnbringen(_notificationsRepositoryRoh); const ohneVorab = vorabAnbringen(_notificationsRepositoryRoh, { an: () => schalterWertGemerkt("netz:nicht_warten_1226") === "an" && !karteNichtGelesen() && notificationsBackend() === "tables", uid: () => eigeneId(), merken: vorabMerken, weg: vorabWeg, kennung: ohneKvMeldung, gehen: beimGehenHier, nachher: () => { glockenNachholen().catch(() => {}); } });   /* Z3 26.12 : erst auf dem Gerät, dann ins Netz */   /* SIGNALE 16.12 : canal par type (sofort/digest/still) sous concept:signale_v2_1216 (AUS : rien n'est touché) */   /* Z1 (13.12) : la Glocke suit le catalogue sous zwilling:katalog_ueberall_1213 (AUS : rien n'est touché) */   // lot T3 (M10-A6, 04.12) : un fait = une sonnerie par personne, sous netz:signal_einmal_1204 (AUS = la Glocke d'hier) — même ligne, aucune ligne décalée
// 17.09.2026 — domaine `meldungen` : la cloche appartient a tout le monde,
// et c'est ecrit une fois pour toutes plutot que suppose par chaque module.
// Les trois lectures restent libres — on ne refuse a personne de LIRE ses
// propres notifications.
export const notificationsRepository = mitWache(_notificationsRepositoryRoh, torWache("meldungen"), { nurLesen: ["list", "meldungenVomTyp", "hatPushSubscription", "istPushKetteBereit"] });


// ============================================================
//  03.09.2026, R21 (défaut ⑤) — « CE QUI ENTRE NOTIFIE QUI DOIT LIRE ».
//
//  CE QUI ÉTAIT MESURÉ (banc A4 · l'osmose de l'entrée 36) : une pièce qui
//  entre au Baustellen-Postfach invalidait bien la clé `["dateien","fotos"]`
//  — l'écran DÉJÀ OUVERT se rafraîchissait. Mais un rafraîchissement n'est
//  pas un avis : personne qui ne regardait pas cet écran-là n'apprenait
//  jamais qu'une pièce était arrivée. L'osmose s'arrêtait au cache.
//
//  L'AVIS VA À L'EINSATZLEITUNG — celle du chantier, c'est elle qui tient le
//  dossier (datencenter/logic.js déclare la catégorie « Baustellen-Fotos »
//  `rollen: ["einsatzleiter"]`, et le seed du module attribue le suivi à
//  « Einsatzleitung »). `dispo:einsatzleiter` est l'adresse que
//  `pruefeEmpfaenger` reconnaît, et `ziel` mène au Postfach, jamais au
//  Wochenplan : on ne réclame pas une lecture à quelqu'un qui n'a nulle part
//  où la faire (n°33).
//
//  UNE CLOCHE PAR PIÈCE, JAMAIS DEUX : l'id est DÉRIVÉ de la pièce
//  (`postfach-eingang:<baustelleKey>:<fileId>`), jamais tiré au sort — la
//  garde de répétition de `sende` (« réémettre à l'identique n'est pas
//  émettre », 08.08) rend alors l'entrée d'origine AVEC SA DATE DE NAISSANCE.
//  Le double dépôt de l'A6 ne fait donc pas sonner deux fois.
//
//  LES TEXTES PASSENT PAR tt() et n'utilisent QUE des clés déjà traduites
//  dans les cinq langues (« Baustellen-Postfach », « Foto hinzugefügt »,
//  « Baustelle ») : `src/i18n*.js` est hors propriété aujourd'hui, et une
//  clé neuve serait une phrase allemande de plus à l'écran d'un Polonais.
// ============================================================
// ============================================================
//  08.10.2026 · Wortlaut 477 — LA CLOCHE « BITTE BESTÄTIGEN » TOMBE QUAND
//  LA RÉPONSE EST DONNÉE, OU QUAND LA SCHICHT N'EST PLUS LA SIENNE.
//
//  Le seul chemin qui la soldait était la cloche elle-même (ses boutons
//  « Bestätigen / Ablehnen »). Confirmer depuis la carte du plan, « Ganze
//  Woche bestätigen », ou être retiré de la cellule avant d'avoir répondu la
//  laissaient dans « Zu erledigen », boutons actifs. On relit l'émetteur (le
//  sidecar, `meldungenVomTyp`, la lecture qui ne dépend pas du backend de la
//  cloche), on garde les cloches de CETTE personne pour CETTE Schicht, et on
//  les retire en lot. Best-effort : un retrait raté ne défait jamais la
//  réponse qui vient d'être écrite (doctrine B).
// ============================================================
// ------------------------------------------------------------
//  06.11.2026 · notif-bout-en-bout A12 (audit C.aud-notif, PAIE, Wortlaut
//  167). « Plan senden » plie les Schichten d'un homme en UNE cloche, dont le
//  ziel est la première ; répondre à cette première la soldait, et les
//  autres restaient offen — nom rouge, heures non comptées — sans plus rien
//  pour les rappeler. Désormais la cloche groupée porte ses Schichten
//  (`ziel.schichten`, planStille.js) : on ne la retire que lorsque CHACUNE a
//  une réponse — dans ce geste, ou déjà dans `state:conf2`. Lecture refusée :
//  la cloche RESTE (un rappel de trop vaut mieux qu'une Schicht oubliée).
// ------------------------------------------------------------
const gleicheSchicht = (z, s) => z && s && Number(z.block) === Number(s.block) && Number(z.tag) === Number(s.tag);
async function sammelGlockenPruefen(posee, gueltig, direkt) {
  const raus = new Set();
  let conf2 = null; let conf2Fehlt = false;
  const conf2Lesen = async () => {
    if (conf2 || conf2Fehlt) return conf2;
    try { conf2 = (await sGet("state:conf2", {})) || {}; } catch { conf2Fehlt = true; }
    return conf2;
  };
  for (const n of posee) {
    if (!n || n.zurueckgezogen_am) continue;
    const z = n.ziel || {};
    const liste = Array.isArray(z.schichten) && z.schichten.length > 1 ? z.schichten : null;
    if (!liste) { if (direkt.has(n.id)) raus.add(n.id); continue; }
    const jetzt = gueltig.filter(({ id, z: g }) => n.an === "ma:" + id && String(g.weekTag) === String(z.weekTag));
    if (!jetzt.some(({ z: g }) => liste.some((s) => gleicheSchicht(g, s)))) continue;
    const c = await conf2Lesen();
    if (!c) continue;
    const woche = z.name ? (wochenEintrag(c, z.weekTag, z.name, String(n.an || "").startsWith("ma:") ? String(n.an).slice(3) : null) || {}) : {};   // HF 19.11 (homonym-lesen) : la clé A22 par maId se lit aussi ; AUS : c[wKey(tag, nom)]
    const proSchicht = (woche && woche.schichten) || {};
    const beantwortet = (s) => jetzt.some(({ z: g }) => gleicheSchicht(g, s))
      || [proSchicht[`b${s.block}:t${s.tag}:p${s.pi == null ? 0 : s.pi}`], proSchicht[`b${s.block}:t${s.tag}`]]
        .some((e) => e && e.st && e.st !== "offen");
    if (liste.every(beantwortet)) raus.add(n.id);
  }
  return [...raus];
}

/** Retire les cloches de réponse d'une Schicht pour une personne. Rend le
 *  nombre retiré (0 quand rien ne correspondait ou que le ciblage manque). */
export async function schichtGlockenErledigen(maId, ziel) {
  return schichtenGlockenErledigen([{ maId, ziel }]);
}
/** Le même geste pour un LOT de Schichten (« Ganze Woche bestätigen ») :
 *  UNE lecture du sidecar, UN retrait, quel que soit le nombre de jours. */
export async function schichtenGlockenErledigen(paare) {
  const gueltig = (Array.isArray(paare) ? paare : [])
    .map((p) => ({ id: clean(p && p.maId), z: (p && p.ziel) || {} }))
    .filter((p) => p.id && p.z.weekTag != null && p.z.block != null && p.z.tag != null);
  if (!gueltig.length) return 0; const ohneNetz = soldeOhneNetz(); if (ohneNetz) soldeMerken(gueltig); { const gemerkt = [...zuletztGesendet.values()].map((e) => e && e.r).filter(Boolean); vergiss([...new Set(gueltig.flatMap(({ id, z }) => beantworteteSchichtNotifs(gemerkt.filter((n) => n.an === "ma:" + id), z)))]); }   // AUDIT-2 S6 (07.11) : retirée AILLEURS, la cloche restait dans le mémo d'envoi de CE client et la replanification identique était avalée (schonGesendet) ; la Schicht soldée, ce que le mémo retient pour elle s'oublie
  try {
    const posee = await notificationsRepository.meldungenVomTyp(SCHICHT_ANTWORT_TYPEN);
    const direkt = new Set(gueltig.flatMap(({ id, z }) =>
      beantworteteSchichtNotifs((posee || []).filter((n) => n && n.an === "ma:" + id), z)));
    // A12 (PAIE) : une cloche GROUPÉE (ziel.schichten) est touchée par chacune
    // de ses Schichten, et ne tombe qu'à la dernière encore offen.
    const ids = await sammelGlockenPruefen(posee || [], gueltig, direkt);
    if (!ids.length) return 0;
    const r = await notificationsRepository.zurueckziehenAlle(ids);
    return (r && r.entfernt) || 0;
  } catch (e) {
    console.warn("[notifications] Schicht-Glocke blieb stehen", e); if (!ohneNetz && soldeOhneNetz(e)) soldeMerken(gueltig);   // n°199 : tombé faute de réseau → rejoué au retour (sous la clé, fin du fichier)
    return 0;
  }
}

// ============================================================
//  08.10.2026 · Wortlaut 477 — L'ADMINISTRATOR LISAIT CHAQUE FAIT AUTANT
//  DE FOIS QU'IL AVAIT DE DESTINATAIRES.
//
//  Le n°59 lui donne toute adresse de la Disposition. Or une trentaine
//  d'émetteurs « éventaillent » un même fait vers plusieurs profils, avec un
//  id `<base>:<profil>` par destinataire (aufgabe, bericht, ziel, kette,
//  qm_freigabe, lohn_monat, zeitbefund…). Chaque copie était légitime chez
//  son profil ; chez l'Administrator, elles s'empilaient : un seul fait,
//  trois ou quatre cloches, trois ou quatre dans le compteur.
//
//  Règle de LECTURE, jamais d'émission : chez lui seul, les copies d'un même
//  fait (même type, même titre, même texte, ids qui ne diffèrent que par le
//  suffixe du profil destinataire) se lisent une fois. La copie gardée est
//  la plus en retard (non lue d'abord), pour que le compteur ne mente pas
//  dans l'autre sens.
// ============================================================
/** La BASE d'un avis eventaille : son id prive du suffixe d'adresse. */
const faecherBasis = (n) => {
  const an = String((n && n.an) || ""), id = String((n && n.id) || "");   // parcours 097 (P097-4, tranché) : le profil peut aussi être AU MILIEU de l'id, ou l'id tiré au hasard par `sende`
  if (!an.startsWith("dispo:")) return null;
  const r = an.slice(6), suffix = ":" + r, mitte = ":" + r + ":";
  if (id.endsWith(suffix)) return id.slice(0, -suffix.length);
  //  P71 (train 41) · reprise de l'écriture de M2 (m2/train33-candidat-1111 @5bef8e723a), absente du
  //  candidat — portée ici le 14.11.2026 par RAPPELS. Le profil « au milieu » ne compte que JUSTE
  //  après le préfixe (`<préfixe>:<profil>:<objet>` — uk-leerstand, uk-bedarf), là où il tient la
  //  place du destinataire. `aufgabe:<id>:<rôle>:status` est un id PROPRE à l'Abteilung porteuse
  //  (ereignisse.js l.1391/1413/1426, retiré par ce rôle en koordination/repository.js:931), pas une
  //  copie éventaillée : replié au milieu sans regarder OÙ, deux Abteilungen porteuses d'une même
  //  Aufgabe recevaient la même base et deux dettes se lisaient comme une seule.
  const kopf = id.indexOf(":");
  if (kopf > 0 && id.startsWith(mitte, kopf)) return id.slice(0, kopf) + id.slice(kopf + mitte.length - 1);
  return /^nx-\d+-[a-z0-9]+$/.test(id) ? "nx:" + String(n.created_at || "").slice(0, 16) : null;   // nx : seules les copies du MÊME envoi (même minute) se replient
};

/** La clef de groupe d'un avis eventaille — le MEME fait, dit a plusieurs
 *  services. `null` quand l'avis n'est pas eventaille. */
const faecherSchluessel = (n) => {
  const b = faecherBasis(n);
  return b === null ? null : [b, n.typ || "", n.titel || "", n.text || ""].join("\u0001");
};

// ------------------------------------------------------------
//  BUGS-947 S181-7 — LE FAIT REPLIE RESTAIT NON-LU JUSQU'A LA DERNIERE COPIE.
//
//  Chez l'Administrator seul, un fait eventaille se lit UNE fois
//  (`faecherZusammenfassen`, 477) : des dix copies adressees a dix services,
//  l'ecran n'en montre qu'une, et c'est « la copie encore a traiter » qui
//  passe devant. Mais le clic « lu » ne marquait QUE l'id de cette copie-la.
//  A la relecture suivante, le choix retombait sur une AUTRE copie, non lue —
//  et le fait revenait, identique, dans la liste et dans le compteur de la
//  cloche. L'Administrator devait cliquer dix fois sur la meme phrase pour
//  l'eteindre une fois, sans que rien ne le lui dise.
//
//  On rend donc le GROUPE : marquer la copie visible, c'est marquer le fait.
// ------------------------------------------------------------
/** Tous les ids qui disent LE MEME fait que `id` dans `liste` — `id` compris.
 *  Un avis qui n'est pas eventaille rend son seul id. */
export function faecherGeschwister(liste, id) {
  const ziel = String(id || "");
  const L = Array.isArray(liste) ? liste : [];
  const mich = L.find((n) => n && String(n.id) === ziel) || null;
  const k = mich && faecherSchluessel(mich);
  if (!k) return ziel ? [ziel] : [];
  const ids = L.filter((n) => n && faecherSchluessel(n) === k).map((n) => String(n.id));
  return ids.length ? [...new Set(ids)] : [ziel];
}

// 24.12.2026 (K7) — BEIM ZUSAMMENLEGEN BLEIBT DIE KOPIE STEHEN, DIE DIE PERSON SIEHT. `glocke:noetig_1208` blendet beim Administrator, bei der
// Geschäftsführung und der Teamleitung aus, was an andere Bereiche geht ; zusammengelegt wird VORHER. Lag eine ausgeblendete Kopie vorn
// (gleiche Minute, zufällige Kennung), war die ganze Meldung weg, auch eine kritische. Schlüssel `fix:glocke_eigene_kopie_1224`, AUS geliefert.
export const EIGENE_KOPIE_SCHALTER = "fix:glocke_eigene_kopie_1224";
/** null = AUS oder nichts ausgeblendet ; sonst : sieht diese Person die Meldung ? */
export function glockeSicht(who) {
  try { if (schalterKarteAn(EIGENE_KOPIE_SCHALTER) !== true || !noetigRolle(who) || !glockeNoetigAn()) return null; } catch { return null; }
  const kontoStreng = kontoStrengAn(); return (n) => !!n && istNoetig(n, who, { kontoStreng }) && !vorNoetigAb(n);
}
export function faecherZusammenfassen(liste, sicht = null) {
  const L = Array.isArray(liste) ? liste : [];
  const basis = faecherBasis;
  const gruppen = new Map();
  const aus = [];
  for (const n of L) {
    const b = basis(n);
    if (!b) { aus.push(n); continue; }
    const k = faecherSchluessel(n);
    const vorhanden = gruppen.get(k);
    if (vorhanden === undefined) { gruppen.set(k, aus.length); aus.push(n); continue; }
    const alt = aus[vorhanden];
    if (sicht && sicht(alt) !== sicht(n)) { if (!sicht(alt)) aus[vorhanden] = n; continue; }
    // la copie encore à traiter passe devant la copie déjà traitée
    const zaehlt = (x) => !x.gelesen_am || (x.prioritaet === "kritisch" && !x.bestaetigt_am);
    if (!zaehlt(alt) && zaehlt(n)) aus[vorhanden] = n;
  }
  return aus;
}

export const POSTFACH_EINGANG_PRAEFIX = "postfach-eingang:";
/** L'avis « une pièce est entrée au Postfach », ou `null` si rien à annoncer. */
export function postfachEingangNotif({ baustelleKey, fileId, name = "", von = "", baustelle = "" } = {}) {
  const key = String(baustelleKey || "");
  const datei = String(fileId || "");
  if (!key || !datei) return null;
  const [weekTag, biRoh] = key.split("|");
  const bi = Number(biRoh);
  const stueck = [String(name || "").trim(), String(von || "").trim()].filter(Boolean).join(" · ");
  return {
    an: "dispo:einsatzleiter",
    typ: "postfach_eingang",
    prioritaet: "info",
    id: POSTFACH_EINGANG_PRAEFIX + key + ":" + datei,
    titel: `${tt("Baustellen-Postfach")} — ${tt("Foto hinzugefügt")}`,
    text: `${tt("Baustelle")} ${postfachBaustelleName(baustelle) || ((weekTag || key) + (Number.isFinite(bi) ? ` · ${bi + 1}` : ""))}${stueck ? ` · ${stueck}` : ""}`,
    ziel: { view: "postfach", weekTag: weekTag || null, ...(Number.isFinite(bi) ? { bi } : {}) },
  };
}

// 03.09.2026 (Q21) — LA LIMITE CONNUE, NOMMÉE PLUTÔT QUE CACHÉE. L'Edge
// Function `notify` (supabase/functions/notify/index.ts l.60-69) ne route que
// 'ma:<id>', 'ma:*', 'dispo' et 'dispo:<drole>' ; tout le reste repart en
// `400 an: unbekanntes Format`. Un avis « konto:<id> » n'est donc PAS encore
// miroité dans la table : le `catch` ci-dessous le dira dans la console, et le
// sidecar KV — toujours écrit (Doppelschreiben 24.07) — garde la cloche. Tant
// que la maison lit en KV, personne ne perd rien ; le jour où `v2:read_from`
// passe à `tables`, il faut d'abord apprendre `konto:` à cette fonction.
// Aucune rustine ici : elle survivrait au correctif et il faudrait y penser
// deux fois. La ligne exacte part dans `offen` (fonction Edge = hors propriété,
// et une migration ne s'APPLIQUE jamais depuis un banc).
// ============================================================
//  24.09.2026 — LE MIROIR PUSH (decision de Proprietaire : « Construire la
//  chaine »). La table `notifications` n etait nourrie que sous le drapeau
//  local `v2:write_to = tables` (coupe par defaut depuis le rollback du
//  24.07) : production, 0 ligne ; staging, 67 lignes sporadiques. Or
//  push-dispatch ne lit qu elle. Ce miroir-ci est ETROIT, par construction :
//   ① seulement ce que le KV a REELLEMENT ecrit (neuf ou change : FRISCH),
//     jamais la reemission identique d une sentinelle ;
//   ② seulement les adresses qu un telephone peut recevoir : un salarie
//     (« ma:<id> », « ma:* ») ou un compte nomme (« konto:<id> »). Les profils
//     Disposition n ont pas de carte d abonnement ;
//   ③ seulement dans un build qui porte une cle VAPID, et dans un monde dont
//     la chaine est installee (push_kette_bereit().eingerichtet, relu toutes
//     les cinq minutes au plus). Sinon rien ne part : aucun appel inutile a
//     la fonction notify.
//  Il ne remplace pas le miroir complet du mode equipe (dualSchreiben), qui
//  passe avant lui et couvre deja tout.
// ============================================================
// Wortlaut 526 ② (09.10.2026) : « même sur l'ordi il y a un pb de
// notification ». Le point ② ci-dessus excluait la Disposition parce qu'elle
// n'avait pas de carte d'abonnement ; elle en a une (écran Konto). `notify`
// route déjà « dispo:<drole> » vers les comptes actifs de ce profil
// (supabase/functions/notify/index.ts), et push_geraet_eintragen accepte tout
// profil actif : rien ne change au serveur. « dispo » NU (toute la
// Disposition) reste hors du push : un avis à tous n'est pas un avis à soi.
const PUSH_ADRESSE = /^(ma:.+|konto:.+|dispo:.+)$/;
export const istPushAdresse = (an) => PUSH_ADRESSE.test(String(an || ""));
let pushKetteStand = { bis: 0, eingerichtet: false };
// Wortlaut 526 ② : depuis que la Disposition part aussi au push, un lot porte
// souvent plusieurs avis a pousser, qui arrivent ensemble sur une memoire
// vide ; chacun posait sa propre question au serveur. Une seule question en
// vol, partagee par tout le lot.
let pushKetteFrage = null;
async function pushKetteEingerichtet() {
  const jetzt = Date.now();
  if (pushKetteStand.bis > jetzt) return pushKetteStand.eingerichtet;
  if (!pushKetteFrage) {
    pushKetteFrage = tables.istPushKetteBereit().then((z) => {
      if (z && z.voruebergehend) throw new Error("push_kette_bereit: " + z.fehler); pushKetteStand = { bis: Date.now() + 5 * 60 * 1000, eingerichtet: !!(z && z.eingerichtet === true) };   // 23.12.2026 : une panne n'est pas « keine Kette » (5 min sans push)
      return pushKetteStand.eingerichtet;
    }).finally(() => { pushKetteFrage = null; });
  }
  return pushKetteFrage;
}
/** Le banc remet la memoire a zero. */
export function _pushKetteVergessen() { pushKetteStand = { bis: 0, eingerichtet: false }; pushKetteFrage = null; }
const pushSchluesselImBuild = () => !!(import.meta.env && import.meta.env.VITE_VAPID_PUBLIC_KEY);

function pushSpiegeln(x) {
  if (!x || !FRISCH.has(x)) return;
  FRISCH.delete(x); // consommee : un meme objet ne part qu une fois
  if (!istPushAdresse(x.an) || !pushSchluesselImBuild()) return; if (notifyKoerperFehler(notifyKoerper(x))) { spiegleNotifTabelle(x); return; }   // jamais acceptée : le refus se dit ici, sans appel
  sammler.senden(x);
}

/** Un avis retire de la cloche ne part pas quand meme sur un telephone. */
function pushRueckzug(ids) {
  const liste = (Array.isArray(ids) ? ids : []).filter(Boolean).map(String);
  if (liste.length && pushSchluesselImBuild()) sammler.zurueckziehen(liste);
}

// Lot 522 : `functions.invoke` ne jette pas sur un 400, il rend `{ error }`.
// Ce retour n'était lu nulle part ; le motif de la fonction est désormais
// relu (edgeFehler) et dit (notifyAbweisungMelden, voir notifyForm.js).
async function notifyAntwortLesen(error, data, { typ, an }) {
  const ctx = error && error.context;
  const status = ctx && Number(ctx.status) > 0 ? Number(ctx.status) : 0;
  const grund = await edgeFehler(error, data);
  notifyAbweisungMelden({ grund, status, typ, an });
}

const sammler = spiegelSammler({
  bereit: pushKetteEingerichtet, sonst: istVorlaeufig, melden: (e) => console.warn("[notifications] Spiegel push", e),
  senden: async (liste) => (await sb()).rpc("glocke_senden", { p_liste: liste }),
  zurueck: async (ids) => (await sb()).rpc("glocke_zurueckziehen", { p_ids: ids }),
  einzeln: (n) => spiegleNotifTabelle(n), einzelnZurueck: (ids) => notifyRufen({ aktion: "zurueckziehen", ids: ids.slice(0, 50) }, { typ: "zurueckziehen", an: null }),
  behalten: async (liste) => warteschlangeMerken(await eigeneId(), liste), vergessen: warteschlangeVergessen,
  nachher: () => { if (warteschlangeAnzahl()) glockenNachholen().catch(() => {}); },
});
try { window.addEventListener("pagehide", () => { sammler.sichern(); }); } catch { /* hors navigateur */ }
async function notifyRufen(body, wer) {
  const { data, error } = await (await sb()).functions.invoke("notify", { body });   // rend « vrai » : panne passagère, à rejouer
  if (error && voruebergehend(error, error.context && Number(error.context.status) > 0 ? error.context.status : 0)) return true;
  if (error) await notifyAntwortLesen(error, data, wer);
  return false;
}
async function spiegleNotifTabelle(n) {
  const koerper = notifyKoerper(n);
  const fehler = notifyKoerperFehler(koerper);   // ce que la fonction refuserait en 400 ne part pas : le refus se dit ici, avec son mot
  if (fehler) { notifyAbweisungMelden({ grund: fehler, status: 0, typ: koerper.typ || null, an: koerper.an || null }); return false; }
  return notifyRufen(koerper, { typ: koerper.typ || null, an: koerper.an });
}

// ============================================================
//  04.09.2026 (ronde 9, correcteur app-jsx) — K-0318 : LA GARDE DE
//  DEDUPLICATION DE LA POSE CESSE DE DEPENDRE DU MONTAGE.
//
//  Le rempart contre le doublon de « Neue Schicht zugewiesen » etait un Set
//  porte par un `useRef` (App.jsx l.2802) : il NAIT AVEC LE COMPOSANT. Quitter
//  le Wochenplan et y revenir remonte `PlanEdit` (App.jsx l.2286, sans `key`)
//  et le vide. Mesure du banc `agenten-fix-k0318-…` : `zellenEntscheidung`
//  rend `zugewiesen` des que le champ est un champ de NOM qui resout
//  quelqu'un — SANS exiger que la personne ait change. Une cellule deja
//  occupee qu'on edite (un espace de trop, la forme decoree « Nom · Ville »
//  choisie dans la liste, une casse corrigee) entre donc dans la branche de
//  notification avec `entfernt` VIDE : rien ne rend la clef, et apres un
//  remontage le meme homme reapprend une affectation qu'il connaissait deja.
//
//  LA GARDE LIT LA CELLULE, PAS UN SOUVENIR. Une donnee ne se vide pas au
//  remontage : si la personne assignee tenait DEJA cette cellule (par son
//  identifiant, ou par son nom pour les semaines anciennes qui n'en ont pas),
//  la pose n'est pas neuve et l'avis ne part pas. Le chemin de
//  re-notification du 03.09 (agents R8/A6) reste intact : une cellule videe
//  ne porte plus personne, la repose du meme nom previent de nouveau.
// ============================================================
/** `true` si `zugewiesen` (un identifiant de MA) n'occupait PAS deja la cellule. */
export function zuweisungIstNeuAufDerZelle({ stammdaten = null, zelle = null, zugewiesen = "" } = {}) {
  const ziel = clean(zugewiesen);
  if (!ziel) return false;
  const z = zelle || {};
  const schonDa = new Set();
  for (const roh of [z.maId, z.abMaId]) { const c = clean(roh); if (c) schonDa.add(c); }
  for (const roh of [z.gemeldet, z.abgerechnet]) {
    const name = clean(roh);
    if (!name) continue;
    const ma = maByName(stammdaten, name);
    const id = clean(ma && ma.id);
    if (id) schonDa.add(id);
  }
  return !schonDa.has(ziel);
}

// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DOMÄNE notifv2
//  AM KERN (K1-UMZUG-U1, lib/schreibZeile.js). Gilt NUR für die KV-Kopie
//  (notifications:kv nicht aus) : bei read_from["schreib_zeile.notifv2"] = "ein"
//  (Standard AUS) schreiben sende / sendeAlle / erinnern / zurueckziehen und
//  die Kaskade nur die geänderten Glocken an kv_zeilen_setzen (eine Zeile je
//  id), nicht mehr die ganze Liste. In Prod (tables + notifications:kv = aus)
//  laufen die Glocken schon je Zeile über glocke_senden ; das bleibt.
//  Migration 20261031163340. Ajouté EN FIN DE FICHIER.
// ============================================================
import { u3ZeilenAnmelden } from "../../lib/umzugU3Zeilen.js";
try { u3ZeilenAnmelden({ domaene: "notifv2", re: /^state:notifv2$/, teile: [{ teil: "", pfad: null, form: "liste" }] }); }
catch (e) { console.warn("[umzug-u3] notifv2 nicht an der Zeilen-Tür angemeldet — der heutige Weg gilt", e); }   // Bänke mit gestelltem storage.js : ohne Tür = heutiger Weg

// K1-UMZUG-U3 Delta 2 (Deploy-Urteil U3 @ 7a9136ea3, niedrig) — mit EIN ist
// die Reihenfolge von state:notifv2 die der Zeilen (KERN), nicht die Ankunft :
// `kuerzen` wählt das Älteste dann nach created_at (stabil, Position als
// Gleichstand). Die Liste selbst bleibt in ihrer Reihenfolge. AUS : wie heute.
import { zeileSchreibenAn as notifZeileAn } from "../../lib/schreibZeile.js";
function nachAlter(liste) {
  const an = (() => { try { return notifZeileAn("notifv2"); } catch { return false; } })();
  if (!an) return liste;
  const t = (x) => { const v = Date.parse((x && x.created_at) || ""); return Number.isFinite(v) ? v : -Infinity; };
  return liste.map((x, i) => [x, i]).sort((a, b) => (t(a[0]) - t(b[0])) || (a[1] - b[1])).map(([x]) => x);
}
export const _kuerzenFuerBank = (liste) => kuerzen(liste);

// ============================================================
//  21.11.2026 · M8.planung · lot n°199 — LE SOLDE « bitte bestätigen » TOMBÉ FAUTE DE RÉSEAU EST REJOUÉ.
//  Mesure (monde PGlite, chemin TABLES) : une réponse donnée hors ligne (en file, ou gardée après une Kollision)
//  ne soldait jamais la cloche qui la demandait — la lecture `glocke_meldungen` tombe dans le tunnel, et rien
//  ne la rejouait au retour du réseau : la cloche restait ouverte chez le Mitarbeiter, boutons actifs, après
//  une réponse déjà partie. Sous `bestaetigung:gehalten_glocke_erledigt_1121` (AUS = aujourd'hui, rien n'est
//  retenu ni rejoué), le solde demandé hors ligne est retenu sur l'appareil (Schicht ciblée : maId, semaine,
//  bloc, jour — aucun nom) et rejoué par `glockenNachholen` (montage de la cloche, événement « online »).
//  LIMITE : le solde part au retour du réseau, pas après l'écriture de la réponse ; si la saisie est garée au
//  rejeu, la cloche aura été soldée pour une réponse que le magasin ne porte pas encore (comme la cloche du n°96).
// ============================================================
const SOLDE_MERKER = "josan.schichtGlockeSoldeOffen"; const SOLDE_MERKER_MAX = 200;   // mémo local du solde (n°199) — borne nommée, pas le plafond des notifications
const SOLDE_SCHALTER = "bestaetigung:gehalten_glocke_erledigt_1121";
const soldeAn = () => { try { return schalterKarteAn(SOLDE_SCHALTER) === true; } catch { return false; } };
function soldeOhneNetz(e) {
  try { if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) return true; } catch { /* pas de navigateur */ }
  return !!e && /Failed to fetch|NetworkError|Load failed|Network request failed/i.test(String((e && e.message) || e));
}
function soldeLesen() {
  try { const l = JSON.parse(globalThis.localStorage.getItem(SOLDE_MERKER) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; }
}
function soldeSchreiben(liste) {
  try { if (liste.length) globalThis.localStorage.setItem(SOLDE_MERKER, JSON.stringify(liste.slice(-SOLDE_MERKER_MAX))); else globalThis.localStorage.removeItem(SOLDE_MERKER); } catch { /* stockage plein ou absent : le solde attend la réponse suivante, comme hier */ }
}
function soldeMerken(gueltig) {
  if (!soldeAn()) return;
  const liste = soldeLesen();
  const schluessel = (p) => [p.maId, p.ziel && p.ziel.weekTag, p.ziel && p.ziel.block, p.ziel && p.ziel.tag].join("|");
  const da = new Set(liste.map(schluessel));
  for (const { id, z } of gueltig) { const p = { maId: id, ziel: { weekTag: z.weekTag, block: Number(z.block), tag: Number(z.tag) } }; if (!da.has(schluessel(p))) { da.add(schluessel(p)); liste.push(p); } }
  soldeSchreiben(liste);
}
/** n°199 — rejoue les soldes retenus (en ligne seulement). Un solde qui retombe faute de réseau est retenu de nouveau. */
export async function schichtSoldeNachholen() {
  if (!soldeAn() || soldeOhneNetz()) return 0;
  const paare = soldeLesen();
  if (!paare.length) return 0;
  soldeSchreiben([]);
  return schichtenGlockenErledigen(paare);
}

// ============================================================
//  23.12.2026 · C4-ABNAHME-3 — DIE CLOCHE EINER PERSON, WÄHREND app_config NICHT GELESEN IST.
//  Ohne Karte antwortet `notificationsBackend()` « kv » : die Cloche ging allein nach state:notifv2, das in Produktion (« tables ») niemand
//  liest, und kam nie an. Sie geht jetzt in die Warteschlange des Geräts (warteschlange.js : je Konto, 24 h, nur ein Mal je Kennung) und
//  geht los, sobald die Karte da ist : im selben Fenster (automatikWarten), nach einem Neuladen (glockenNachholen beim Entstehen der Cloche).
//  Die Kennung entsteht HIER : zwei Fenster, die dieselbe Warteschlange spielen, schreiben am Server eine einzige Zeile (quelle_id).
//  Die Wächter kommen nie hierher : ohne Karte laufen sie nicht (lib/automatikTor.js, waechterTor.js).
//  Ohne Sitzung oder ohne Speicher des Geräts : ein Fehler, den der Aufrufer sieht, nie ein stilles « gesendet ».
// ============================================================
import { ohneZusatz } from "../../lib/ablaufZusatz.js"; import * as backendKarte from "../../data/backendFlag.js"; import { automatikWarten } from "../../lib/automatikTor.js";
function karteNichtGelesen() { if (DEMO) return false; try { notificationsBackend(); return backendKarte.karteFehlt() === true; } catch { return false; /* banc sans cette porte : comme avant */ } }
let karteWartet = false;
function nachDerKarte() {
  if (karteWartet) return; karteWartet = true;
  automatikWarten().then(() => { karteWartet = false; return glockenNachholen(); }).catch((e) => { karteWartet = false; console.warn("[notifications] Glocken nach der Karte", e && e.message); });
}
async function inDieSchlange(lot) {
  try { backendKarte.karteNachholen(); } catch { /* der Takt fragt selbst */ }
  const uid = await eigeneId(); if (!uid) throw new Error("Keine Verbindung zum Server: Die Meldung wurde nicht gesendet.");
  const ms = lot.map(ohneKvMeldung); gestenRueckzugVergessen(ms.map((n) => n.id)); warteschlangeMerken(uid, ms, Date.now(), { karte: true });
  if (!warteschlangeEnthaelt(uid, ms)) throw new Error("Keine Verbindung zum Server: Die Meldung wurde nicht gesendet.");
  nachDerKarte(); return ms;
}
/** Die Karte ist da : der Weg, den sie nennt. Die stabile Kennung (glocke:erledigt_raeumt_1123) war ohne Karte nicht bekannt. */
async function nachDerKarteSenden(supabase, liste) {
  const l = liste.map((n) => (glockeErledigtRaeumtAn() && /^nx-\d+-[a-z0-9]+$/.test(String(n.id)) && stabileGlockeId({ ...n, id: undefined }) ? { ...n, id: stabileGlockeId({ ...n, id: undefined }) } : n));
  if (notificationsBackend() === "tables") return supabase.rpc("glocke_senden", { p_liste: l });
  try { await kv.sendeAlle(l); return { data: null, error: null }; } catch (error) { return { error }; }
}

// ============================================================
//  23.12.2026 · C4-ABNAHME-3 (Folge) — GELESEN, QUITTUNG, ABLEHNUNG UND RÜCKZUG, WÄHREND app_config NICHT GELESEN IST.
//  Ohne Karte ging jede dieser Gesten nach state:notifstatus / state:notifv2 ; in Produktion (« tables ») liest das niemand : die Quittung
//  einer kritischen Meldung, der Grund einer Ablehnung waren weg. Sie warten jetzt auf dem Gerät, in der Reihenfolge des Tippens, und gehen
//  mit der Karte durch DIESELBE Tür wie sonst (Regeln, Verlauf). Die Quittung trägt die Zeit des Tippens, nicht die des Nachspielens.
//  · Eine Meldung, die danach NEU gesendet wurde (created_at später als die Geste), hat die Person nicht gesehen : sie bleibt offen.
//  · « Alle gelesen » merkt sich die Meldungen, die zu sehen waren ; was danach ankommt, bleibt ungelesen.
//  · Die Planungs-Hinweise (« hinweis:… ») leben in beiden Welten im Magazin : ihre Gesten gehen sofort dorthin.
//  · Zwei Fenster : ein Schloss (navigator.locks) ; jede Geste verlässt das Gerät erst, wenn der Server sie hat oder endgültig ablehnt.
// ============================================================
let gestenZeit = null;
function gesteZeit() { return gestenZeit || new Date().toISOString(); }
/** 24.12.2026 (K7) : wird eine wartende Geste nachgespielt, hält das die Zeit des Tippens fest, auch wenn vor dem Schreiben noch
 *  gelesen wird (netz:signal_einmal_1204). `lauf` : eine Geste mit dieser Zeit ; `sah` : stand die Meldung beim Tippen schon da. Sonst null. */
function gesteHalten() {
  const z = gestenZeit; if (!z) return null;
  return {
    lauf(f) { const vorher = gestenZeit; gestenZeit = z; try { return f(); } finally { gestenZeit = vorher; } },
    sah: (n) => !(new Date((n && n.created_at) || 0).getTime() > new Date(z).getTime() + GESTE_UHR_MS),
  };
}
const GESTE_OHNE_NETZ = "Keine Verbindung zum Server: Die Eingabe an der Meldung wurde nicht gespeichert.";
/** null = die Karte ist da, weiter wie immer ; sonst die Antwort der Geste. */
function ohneKarte(geste, who, args) {
  if (DEMO) return null;
  const w = konfigBereit(); if (!w && !karteNichtGelesen()) return null;
  return (async () => { if (w) await w; return karteNichtGelesen() ? gesteAufsGeraet(geste, who, args) : _notificationsRepositoryRoh[geste](...(who ? [who, ...args] : args)); })();
}
const VERLANGT_GRUND = new Set(["markUngelesen", "quittungZuruecknehmen", "letzteLesemarkierungZuruecknehmen", "ablehnungGrundKorrigieren"]);
async function gesteAufsGeraet(geste, who, args) {
  if (who && geste !== "markAlleGelesen" && geste !== "letzteLesemarkierungZuruecknehmen" && istHinweis(args[0])) return kv[geste](who, ...args);
  const opt = args[args.length - 1] || {};
  if (geste === "ablehnungGrundKorrigieren" && !clean(opt.neuerGrund)) throw new Error("Der neue Grund darf nicht leer sein");
  if (VERLANGT_GRUND.has(geste) && !clean(opt.grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
  try { backendKarte.karteNachholen(); } catch { /* der Takt fragt selbst */ }
  const uid = await eigeneId(); if (!uid) throw new Error(GESTE_OHNE_NETZ);
  const e = { uid, am: Date.now(), geste, who: who || null, args };
  const meine = gestenLesen(uid).filter((x) => x.who && who && nsVon(x.who) === nsVon(who));
  if (geste === "bestaetigen" || geste === "ablehnen") {
    const letzte = meine.filter((x) => ["bestaetigen", "ablehnen", "quittungZuruecknehmen"].includes(x.geste) && String(x.args[0]) === String(args[0])).pop();
    if (letzte && letzte.geste !== "quittungZuruecknehmen") { if (geste === "ablehnen") throw new Error("Bereits bestätigt"); return undefined; }
  }
  if (geste === "letzteLesemarkierungZuruecknehmen") {
    const lot = meine.filter((x) => x.geste === "markAlleGelesen").pop();
    if (lot) { for (const id of lot.hinweise) await kv._setStatus(who, id, { g: null }); gesteErledigt(lot.k); return { ok: true, anzahl: lot.ids.length + lot.hinweise.length }; }   // noch nicht abgeschickt : das Lot geht gar nicht erst los
  }
  if (geste === "markAlleGelesen") {
    const offen = (await gestenAnwenden(await kv.list(who), who)).filter((n) => n && !n.gelesen_am).map((n) => String(n.id));
    e.hinweise = offen.filter(istHinweis); e.ids = offen.filter((id) => !istHinweis(id)); for (const id of e.hinweise) await kv.markGelesen(who, id);
    if (!offen.length) return undefined;
  }
  if (!gesteMerken(e)) throw new Error(GESTE_OHNE_NETZ);
  nachDerKarte();
  if (geste === "erinnern") return { ok: true, bis: new Date(e.am + (args[1] || 3) * 3600000).toISOString() };
  if (geste === "zurueckziehen") return { entfernt: 1 }; if (geste === "zurueckziehenAlle") return { entfernt: (args[0] || []).length }; if (geste === "mitarbeiterEntfernt") return { glocken: 0, ids: [] };
  return VERLANGT_GRUND.has(geste) ? { ok: true } : undefined;
}
/** Die Liste so, wie die Person sie nach ihren wartenden Gesten sieht. */
async function gestenAnwenden(liste, who) {
  if (DEMO || !Array.isArray(liste) || !gestenLesen().length) return liste;
  let uid = null; try { uid = await eigeneId(); } catch { /* ohne Sitzung : die Liste, wie sie ist */ }
  let l = liste;
  for (const e of uid ? gestenLesen(uid) : []) {
    const z = new Date(e.am).toISOString(), id = String(e.args[0]);
    if (e.geste === "zurueckziehen" || e.geste === "zurueckziehenAlle") { const weg = new Set([].concat(e.args[0]).map(String)); l = l.filter((n) => !weg.has(String(n.id))); continue; }
    if (!who || !e.who || nsVon(e.who) !== nsVon(who)) continue;
    const an = (ids, f) => { l = l.map((n) => (ids.includes(String(n.id)) && !(new Date(n.created_at || 0).getTime() > e.am + GESTE_UHR_MS) ? { ...n, ...f(n) } : n)); };
    if (e.geste === "markGelesen") an([id], (n) => ({ gelesen_am: n.gelesen_am || z }));
    if (e.geste === "markAlleGelesen") an(e.ids, (n) => ({ gelesen_am: n.gelesen_am || z }));
    if (e.geste === "bestaetigen" || e.geste === "ablehnen") an([id], (n) => ({ gelesen_am: n.gelesen_am || z, bestaetigt_am: n.bestaetigt_am || z, ...(e.geste === "ablehnen" && !n.bestaetigt_am ? { abgelehnt_am: z, ablehnung_grund: clean(e.args[1]) || null } : {}) }));
    if (e.geste === "erinnern") an([id], () => ({ gelesen_am: null, deadline: new Date(e.am + (e.args[1] || 3) * 3600000).toISOString() }));
    if (e.geste === "markUngelesen") an([id], () => ({ gelesen_am: null }));
    if (e.geste === "quittungZuruecknehmen") an([id], () => ({ bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: null }));
    if (e.geste === "ablehnungGrundKorrigieren") an([id], () => ({ ablehnung_grund: clean((e.args[1] || {}).neuerGrund) }));
  }
  return l;
}
const GESTE_UHR_MS = 5 * 60_000;   // so weit darf die Uhr des Geräts nachgehen
const SIEHT_DIE_MELDUNG = new Set(["markGelesen", "markAlleGelesen", "bestaetigen", "ablehnen", "erinnern"]);
/** Eine Antwort, die ein zweiter Versuch nicht ändert. Alles andere (Netz, Zeitüberschreitung, 5xx) wartet weiter. */
const ENDGUELTIG = /Bereits bestätigt|nicht gefunden|nicht abgelehnt|Ohne Begründung|nicht leer|Lesemarkierung|Meldung fehlt|permission denied|row-level security/i;
async function gesteSenden(e) {
  const tab = notificationsBackend() === "tables"; let args = e.args, ids = e.geste === "markAlleGelesen" ? e.ids : [String(args[0])];
  if (tab && SIEHT_DIE_MELDUNG.has(e.geste)) {
    const supabase = await sb(), neu = new Set();
    for (let i = 0; i < ids.length; i += 100) {
      const { data, error } = await supabase.from("notifications").select("quelle_id,created_at").in("quelle_id", ids.slice(i, i + 100));
      if (error) throw new Error("notifications (Status): " + error.message);
      for (const z of data || []) if (new Date(z.created_at || 0).getTime() > e.am + GESTE_UHR_MS) neu.add(String(z.quelle_id));
    }
    ids = ids.filter((id) => !neu.has(id)); if (!ids.length) return;
  }
  if (e.geste === "markAlleGelesen") {
    let da = ids; if (tab) da = (await tables._lesestand(e.who, { ids, gelesen: true })).filter((z) => z && z.geaendert).map((z) => z.quelle_id).filter(Boolean); else for (const id of ids) await kv.markGelesen(e.who, id);
    const alle = [...da, ...e.hinweise], ns = nsVon(e.who);
    if (alle.length) await spure({ aktion: "notifications_alle_gelesen", ref: ns, vorher: String(alle.length), nachher: "0", details: { anzahl: alle.length, empfaenger: ns, ids: alle } });
    return;
  }
  if (e.geste === "erinnern") args = [args[0], Math.max(0, (args[1] || 3) - (Date.now() - e.am) / 3600000)];   // die Frist, die die Person gesehen hat
  let lauf; gestenZeit = new Date(e.am).toISOString(); nachgespieltAm.set(String(args[0]), e.am);
  try { lauf = _notificationsRepositoryRoh[e.geste](...(e.who ? [e.who, ...args] : args)); } finally { gestenZeit = null; }   // die Zeit wird im ersten, synchronen Schritt gelesen : keine andere Geste sieht sie
  try { await lauf; } catch (err) {
    if (err && err.kopien && err.kopien.every((x) => ENDGUELTIG.test(String((x && x.message) || x)))) return;   // die Kopien lehnt der Server endgültig ab : sie bleiben offen in der Liste, die Schlange geht weiter
    if (tab && e.geste === "ablehnen" && /Bereits bestätigt/.test(err.message)) { const da = await tables._lesen(args[0]); if (da && da.abgelehnt_am) return; }   // schon angekommen (Antwort verloren)
    throw err;
  } finally { nachgespieltAm.delete(String(args[0])); }
}
async function gestenNachspielen(uid) {
  if (!gestenLesen(uid).length) return 0;
  const lauf = async () => {
    let n = 0;
    for (const e of gestenLesen(uid)) {
      try { await gesteSenden(e); n++; } catch (err) {
        const text = String((err && err.message) || err); if (!ENDGUELTIG.test(text) && text !== KOLLISION_MELDUNG) break;   // die Reihenfolge des Tippens bleibt
        console.warn("[notifications] nachgeholte Geste abgewiesen", e.geste, text);
      }
      gesteErledigt(e.k);
    }
    return n;
  };
  const schloss = typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null;
  return schloss ? schloss.request("josan.glocke.gesten", lauf) : lauf();
}

// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — GEMEINSAM GESETZT, GEMEINSAM GESENDET ; UND EIN NACHSPIELEN, DAS WARTET.
//  · `sende` hundertmal im selben Zug (Einstellungen gelesen) : ein Lot statt hundert Fragen und hundert Sendungen. `ohneHuelle` : die
//    Regeln der Hüllen (Kanal, Katalog, einmal) sind beim Eintritt in `sende` schon gelaufen, sie laufen nicht zweimal.
//  · Was eine Pause absitzt (fehlversuche), geht nicht mit den gesunden Glocken : ein eigenes Bündel, das nur gefragt und dann abgesagt wird.
//  · Ein geteiltes Lot zählt nicht als Fehlversuch jeder Glocke : nur die, die am Ende allein abgelehnt wird.
// ============================================================
const ALLEIN = new WeakSet();
const zusammen = {
  einzeln: (n) => { ALLEIN.add(n); return ohneHuelle.sende(n); }, lot: (liste) => ohneHuelle.sendeAlle(liste),
  spaeter: (e) => !!(e && (e.pausiert || e.vorlaeufig)), gleich: (a, b) => sendeSignatur(a) === sendeSignatur(b),
  vorHalbieren: (liste) => { const ids = liste.filter((n) => n && n.id).map((n) => String(n.id)), alt = ids.map((id) => fehlversuche.get(id)); return () => ids.forEach((id, i) => { if (alt[i]) fehlversuche.set(id, alt[i]); else fehlversuche.delete(id); }); },
};
const buendeln = buendler(zusammen), buendelnPausiert = buendler(zusammen);
function nachholTakt(offen) {
  if (nachholPause.uhr) { clearTimeout(nachholPause.uhr); nachholPause.uhr = null; }
  if (!offen) { nachholPause.n = 0; nachholPause.bis = 0; return; }
  const ms = WARTEN_MS[Math.min(nachholPause.n, WARTEN_MS.length - 1)] * (1 + Math.random() * 0.25);
  nachholPause.n += 1; nachholPause.bis = Date.now() + ms;
  if (nachholPause.n > WARTEN_MS.length) return;   // fünf Versuche von selbst ; danach beim nächsten Anlass (Senden, Netz zurück, Öffnen), höchstens alle zwei Minuten
  nachholPause.uhr = setTimeout(() => { nachholPause.uhr = null; glockenNachholen({ sofort: true }).catch((e) => console.warn("[notifications] Glocken nachholen", e)); }, ms);
  if (nachholPause.uhr && nachholPause.uhr.unref) nachholPause.uhr.unref();
}
/** Z3 26.12 : eine vorgemerkte Glocke geht beim Nachspielen durch dieselbe Tür wie beim Tippen (Empfänger, Regeln). Fällt das Netz wieder, bleibt SIE liegen, nicht eine Kopie. */
async function vorabNachspielen(liste) {
  for (const n of liste) if (n && n.id) fehlversuche.delete(String(n.id));   // das Nachspielen hat seinen eigenen Takt (2, 6, 18 … s, und « online ») ; die Sendepause des Tippens hielt sie nach der Rückkehr des Netzes noch 30 bis 60 s fest (gemessen)
  try { await ohneVorab.sendeAlle.call(_notificationsRepositoryRoh, liste.map((n) => ({ ...n, [VORGEMERKT]: true }))); return { data: null, error: null }; }
  catch (e) { return { error: { message: String((e && e.message) || e), ...(e && (e.pausiert || e.vorlaeufig) ? { status: 503 } : {}) } }; }
}
import * as speicherGehen from "../../lib/storage.js";
function beimGehenHier(f) { try { return speicherGehen.beimGehen(f); } catch { return () => {}; } }
