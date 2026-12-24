// ============================================================
//  07.11.2026 · TEAM-CHAT · ÉTAPE 5 — LES GROUPES (client).
//  Le serveur juge TOUT (20261108203200_team_gruppen.sql) : qui crée
//  (schreiben.chat_gruppen), qui verwaltet (Verwalter de CE groupe ET le
//  droit), qui lit et écrit (membres), qui confirme (soi-même). Ici : les
//  règles d'affichage (pures) et le chemin vers le serveur, ou vers le magasin
//  de démonstration (?demo=…, aucune donnée réelle, rien écrit au serveur).
// ============================================================
import { DEMO } from "../../lib/storage.js"; import { vorabRuf, REGEL } from "../../lib/refusVorab1218.js"; import { schalterAn } from "../../data/backendFlag.js";   // P101 A21 : l'interrupteur chat:teamchat_id_drossel
import { geteiltLesen, geteiltSchreiben, LESE_FRISCH_MS } from "../../data/leseGeteilt.js";
import { paletteLaden } from "../maTeamB1/paletteLaden.js";   // B1-r5 : import DYNAMIQUE sous DEV (le seed n'entre pas dans le bundle de prod)
import { kommWelt } from "../../lib/demo/kommWelt.js"; import { gruppenMeineSchlank, gruppeLesenSchlank } from "./bilderSchlank.js"; import { gruppeAnlegenEinmal } from "./gruppeAnlegen.js"; import { erstesZeichen } from "./zeichen.js";

export const GRUPPEN_TYPEN = Object.freeze([
  { id: "allgemein", label: "Allgemein", hinweis: "Austausch im Team" },
  { id: "unterweisung", label: "Unterweisung", hinweis: "Nachrichten mit Lesebestätigung, Nachweis im Profil" },
  { id: "projekt", label: "Projekt", hinweis: "Alles zu einem Projekt oder einer Baustelle" },
]);
export const gruppenTypLabel = (typ) => (GRUPPEN_TYPEN.find((t) => t.id === typ) || { label: "Gruppe" }).label;
export const GRUPPE_NAME_MAX = 80;
export const GRUPPE_TEXT_MAX = 4000;

/** Le nom tel que le serveur le gardera (espaces resserrés), ou "" s'il ne passe pas. */
export function gruppenName(roh) {
  const n = String(roh || "").replace(/\s+/g, " ").trim();
  return n.length >= 1 && n.length <= GRUPPE_NAME_MAX ? n : "";
}
export function gruppenText(roh) {
  const t = String(roh || "").trim();
  return t.length >= 1 && t.length <= GRUPPE_TEXT_MAX ? t : "";
}
// ============================================================
//  P3 P101 (part CLIENT de P2 A21), 14.11.2026 — L'ID D'UNE ENTRÉE DU CHAT
//  D'ÉQUIPE COMMENCE PAR L'ID DU COMPTE, DERRIÈRE SON INTERRUPTEUR.
//
//  La migration 20261113433740 (A21, A.mig) pose un déclencheur BEFORE INSERT
//  sur `team_gruppen_nachrichten` : sous `read_from["chat:teamchat_id_drossel"]
//  = "an"`, un id qui ne commence pas par `auth.uid()::text` est refusé
//  (42501), et plus de N envois par minute aussi. Son en-tête nomme la part
//  qui reste au client : l'id doit être « <uuid>_<temps>_<hasard> », ≤ 80
//  signes. Sans elle, l'allumage refuserait TOUS les envois du chat d'équipe.
//
//  SOUS AUS (la clé est absente de read_from aujourd'hui) : la forme
//  d'aujourd'hui, au signe près, « g_<temps>_<hasard> ». Les ids déjà en base
//  ne changent pas, et l'écran ne change pas d'un signe.
//  SANS SESSION, même sous EIN : la forme d'aujourd'hui aussi. Le déclencheur
//  rend `new` sans juger quand `auth.uid()` est null, et fabriquer
//  « null_… » écrirait un faux compte dans la clé primaire.
//  LA LIMITE DE DÉBIT N'EST PAS ICI : elle est entière au serveur
//  (edge_drossel_zaehlen). Le client ne la devine ni ne la compte.
//  Banc : src/__tests__/rappels-1114/p101-a21-client-id-prefixee.test.js.
//  Fiche : docs/schalter/chat-teamchat-id-drossel.md.
// ============================================================
export const TEAMCHAT_ID_SCHALTER = "chat:teamchat_id_drossel";
/** Ce que le check de la colonne permet (migration 433740, en-tête). */
export const GRUPPE_NACHRICHT_ID_MAX = 80;
function teamchatIdAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(TEAMCHAT_ID_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** Le compte connecté MAINTENANT, synchrone (src/supabase.js#kontoId, = auth.uid()). */
function kontoIdJetzt() {
  try {
    const f = typeof window !== "undefined" && window.storage && window.storage.kontoId;
    return typeof f === "function" ? window.storage.kontoId() || null : null;
  } catch { return null; }
}
export const neueGruppenNachrichtId = (opts) => {
  const schwanz = Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  if (!teamchatIdAn(opts)) return "g_" + schwanz;
  const konto = opts && "konto" in opts ? opts.konto : kontoIdJetzt();
  return konto ? String(konto) + "_" + schwanz : "g_" + schwanz;
};
/** Les initiales d'un groupe sans image (deux lettres au plus). */
export const gruppenKuerzel = (name) => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(erstesZeichen).join("").toUpperCase() || "?";

/** Ce que l'écran montre d'une Nachricht à confirmer. */
export function bestaetigungZustand(n) {
  if (!n || !n.bestaetigung || n.zurueckgezogen) return null;
  if (n.mein) return { art: "autor", zahl: n.bestaetigt_zahl || 0, namen: n.bestaetigt_von || [] };
  if (n.bestaetigt) return { art: "erledigt", zahl: n.bestaetigt_zahl || 0, namen: n.bestaetigt_von || null };
  return { art: "offen", zahl: n.bestaetigt_zahl || 0, namen: n.bestaetigt_von || null };
}
/** L'envoi « mit Lesebestätigung » n'est offert qu'au Verwalter d'une Unterweisung (le serveur le refuse ailleurs). */
export const darfBestaetigungVerlangen = (g) => !!(g && g.verwalter && g.typ === "unterweisung");

const BILD_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
export const bildGueltig = (b) => b == null || (typeof b === "string" && b.length <= 400000 && BILD_RE.test(b));

// ------------------------------------------------------------
// Serveur
// ------------------------------------------------------------
const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Gruppen nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};
const server = {
  // B1-r6 (M13, M24) : monde palette (DEV, ?dev=ma&welt=palette, DEMO faux) : la ligne de team.png, AUCUN appel serveur ; ailleurs le RPC
  meine: async () => { const pm = await paletteLaden(); const pal = pm && pm.paletteGruppenMeine(); return pal || gruppenMeineSchlank(rpc); },   // TEAM CONFORT 1 : sans les photos si le serveur le sait (20261110111000), team_gruppen_meine sinon
  lesen: (g) => gruppeLesenSchlank(rpc, g),   // SERVEUR RAPIDE : le fil sans la photo si le serveur le sait (20261110110900), team_gruppe_lesen sinon
  kandidaten: (g = null) => rpc("team_gruppe_kandidaten", { p_gruppe: g }),
  anlegen: (name, typ, mitglieder) => gruppeAnlegenEinmal(rpc, name, typ, mitglieder),   // audit2 restes R9 : une clé par tentative — réponse perdue puis nouvel essai = le MÊME groupe (team_gruppe_anlegen_einmal, 20261110110500) ; sinon team_gruppe_anlegen, comme avant
  umbenennen: (g, name) => rpc("team_gruppe_umbenennen", { p_gruppe: g, p_name: name }),
  bildSetzen: (g, bild) => rpc("team_gruppe_bild_setzen", { p_gruppe: g, p_bild: bild }),
  mitgliederSetzen: (g, hinzu, weg, verwalter = null) => rpc("team_gruppe_mitglieder_setzen", { p_gruppe: g, p_hinzu: hinzu, p_weg: weg, p_verwalter: verwalter }),
  // 09.11 KOMM-12 · lot ② (20261109111000) : avec une citation (l'id du message cité), la nouvelle RPC ; sans, celle d'avant.
  senden: (g, id, text, bestaetigung, zitat = null, dringend = false) => (dringend   // rev-chat F20-H3 : « Dringend » (Verwalter, 20261108270300) — sans citation ni Bestätigung au serveur : refus dit, jamais un message ordinaire
    ? (zitat || bestaetigung ? Promise.reject(Object.assign(new Error("Dringend geht nicht mit Zitat oder Bestätigung"), { code: "22023" })) : rpc("team_gruppe_dringend_senden", { p_gruppe: g, p_id: id, p_text: text }))
    : zitat ? rpc("team_gruppe_zitat_senden", { p_gruppe: g, p_id: id, p_text: text, p_zitat: zitat, p_bestaetigung: !!bestaetigung }) : rpc("team_gruppe_senden", { p_gruppe: g, p_id: id, p_text: text, p_bestaetigung: !!bestaetigung })),
  /** { id : citation } du groupe ; null si la RPC manque ou refuse (l'écran montre alors les messages sans citation). */
  zitate: async (g) => { try { return await rpc("team_gruppe_zitate", { p_gruppe: g }); } catch { return null; } },
  zurueckziehen: (id) => rpc("team_gruppe_zurueckziehen", { p_id: id }),
  verlassen: (g) => rpc("team_gruppe_verlassen", { p_gruppe: g }),
  nachrichtInfo: (id) => rpc("team_gruppe_nachricht_info", { p_nachricht: id }),   // KOMM-12 ⑤b (migration 20261109112100) : « vu par », l'auteur seul   // KOMM-12 ③ (Proprietaire) : quitter un groupe — le serveur garde l'historique (ausgetreten_am)
  bestaetigen: (id) => geteiltSchreiben(["team", "nachweise"], () => rpc("team_gruppe_bestaetigen", { p_nachricht: id })),   // LOT M (11.11) : la seule écriture des Nachweise (20261108203200) — elle oublie la liste gardée, avant et après
  nachweise: () => geteiltLesen(["team", "nachweise"], () => rpc("team_gruppen_meine_nachweise", {}), { frischMs: LESE_FRISCH_MS }),   // LOT M : le retour sur le Profil ne relit pas (30 s ; oubli : bestaetigen, cloche, compte)
  // Z1 F5b (13.12, tableau C l. 104, 20261213730800) : pour le bureau (schreiben.plan), je Mitarbeiter-ID le nombre de Lesebestätigungen
  // d'Unterweisung encore ouvertes — [{ mitarbeiter_id, offen }], rien d'autre (ni texte, ni groupe). Refus / panne : l'erreur monte.
  unterweisungOffenBuero: () => vorabRuf("team_unterweisung_offen_buero", REGEL.PLAN_SCHREIBEN, () => rpc("team_unterweisung_offen_buero", {}), { warten: true }),
};

// ------------------------------------------------------------
// Démonstration : un magasin en mémoire, mêmes règles que le serveur.
// Personnes et textes ERFUNDEN.
// ------------------------------------------------------------
const ICH = "demo-ich";
const LEUTE = [
  { id: ICH, name: "Ich", seite: "dispo" },
  { id: "demo-eva", name: "Eva Einsatz", seite: "dispo" },
  { id: "demo-tim", name: "Tim Teamleiter", seite: "dispo" },
  { id: "demo-anna", name: "Anna Arndt", seite: "baustelle" },
  { id: "demo-ben", name: "Ben Bauer", seite: "baustelle" },
  { id: "demo-cem", name: "Cem Cakir", seite: "baustelle" },
];
const leute = () => { const kw = kommWelt(); return kw ? kw.gruppen.leute : LEUTE; };   // 08.11 KOMM-DESIGN-2 : monde « komm » (DEV)
const nameVon = (id) => (leute().find((p) => p.id === id) || { name: "Kollege" }).name;
let demoStand = null;
function demoStart() {
  const kw = kommWelt();
  if (kw) return JSON.parse(JSON.stringify({ gruppen: kw.gruppen.gruppen, nachrichten: kw.gruppen.nachrichten, bestaetigungen: kw.gruppen.bestaetigungen }));
  const t = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  return {
    gruppen: [
      { id: "demo-g1", name: "Sicherheitsunterweisung Halle 3", typ: "unterweisung", bild: null,
        mitglieder: [{ id: ICH, verwalter: true }, { id: "demo-eva", verwalter: false }, { id: "demo-anna", verwalter: false }, { id: "demo-ben", verwalter: false }] },
      { id: "demo-g2", name: "Projekt Brückensanierung Nord", typ: "projekt", bild: null,
        mitglieder: [{ id: ICH, verwalter: true }, { id: "demo-tim", verwalter: false }, { id: "demo-cem", verwalter: false }] },
    ],
    nachrichten: [
      { id: "demo-n0", gruppe: "demo-g1", von: "demo-eva", text: "Neue Absperrregel am Bahnübergang Süd: Schranke nur mit zweitem Posten öffnen. Bitte bestätigen.", bestaetigung: true, am: t(70), zurueckgezogen: false },
      { id: "demo-n1", gruppe: "demo-g1", von: ICH, text: "Ab Montag gilt in Halle 3 Helmpflicht auch im Lagerbereich. Bitte lesen und bestätigen.", bestaetigung: true, am: t(20), zurueckgezogen: false },
      { id: "demo-n2", gruppe: "demo-g1", von: "demo-anna", text: "Verstanden, Helme liegen am Eingang.", bestaetigung: false, am: t(18), zurueckgezogen: false },
      { id: "demo-n3", gruppe: "demo-g2", von: "demo-tim", text: "Gerüst steht, Abnahme morgen 7:30 Uhr.", bestaetigung: false, am: t(3), zurueckgezogen: false },
    ],
    bestaetigungen: [{ nachricht: "demo-n1", profil: "demo-anna", am: t(17) }, { nachricht: "demo-n0", profil: ICH, am: t(66) }],
  };
}
const st = () => (demoStand || (demoStand = demoStart()));
const verweigert = () => { const e = new Error("Keine Berechtigung"); e.code = "42501"; return e; };
const mitglied = (g, p = ICH) => g.mitglieder.some((m) => m.id === p);
const verwalter = (g, p = ICH) => g.mitglieder.some((m) => m.id === p && m.verwalter);
const gruppe = (id) => { const g = st().gruppen.find((x) => x.id === id); if (!g || !mitglied(g)) throw verweigert(); return g; };
const demo = {
  async meine() {
    const pm = await paletteLaden(); const pal = pm && pm.paletteGruppenMeine(); if (pal) return pal;   // B1-r5 : monde palette seulement (DEV, ?welt=palette) — team.png ligne pour ligne
    const s = st();
    return { darf_anlegen: true, gruppen: s.gruppen.filter((g) => mitglied(g)).map((g) => {
      const ns = s.nachrichten.filter((n) => n.gruppe === g.id);
      const l = ns[ns.length - 1];
      return { id: g.id, name: g.name, typ: g.typ, bild: g.bild, verwalter: verwalter(g), mitglieder: g.mitglieder.length,
        letzte: l ? { text: l.zurueckgezogen ? null : l.text.slice(0, 160), am: l.am } : null,
        offen: ns.filter((n) => n.bestaetigung && !n.zurueckgezogen && n.von !== ICH && !s.bestaetigungen.some((b) => b.nachricht === n.id && b.profil === ICH)).length };
    }).sort((a, b) => a.name.localeCompare(b.name)) };
  },
  async lesen(id) {
    const s = st(); const g = gruppe(id); const v = verwalter(g);
    return { id: g.id, name: g.name, typ: g.typ, bild: g.bild, verwalter: v,
      mitglieder: g.mitglieder.map((m) => ({ id: m.id, name: nameVon(m.id), verwalter: m.verwalter, ich: m.id === ICH })),
      nachrichten: s.nachrichten.filter((n) => n.gruppe === id).map((n) => {
        const bs = s.bestaetigungen.filter((b) => b.nachricht === n.id);
        return { id: n.id, am: n.am, mein: n.von === ICH, dringend: !!n.dringend, wer: nameVon(n.von), text: n.zurueckgezogen ? null : n.text, zurueckgezogen: n.zurueckgezogen,
          bestaetigung: n.bestaetigung, bestaetigt: bs.some((b) => b.profil === ICH), bestaetigt_zahl: bs.length,
          bestaetigt_von: v || n.von === ICH ? bs.map((b) => nameVon(b.profil)) : null };
      }) };
  },
  async kandidaten(id = null) {
    const g = id ? gruppe(id) : null; if (g && !verwalter(g)) throw verweigert();
    return leute().filter((p) => p.id !== ICH && !(g && mitglied(g, p.id))).map(({ id: pid, name, seite }) => ({ id: pid, name, seite }));
  },
  async anlegen(name, typ, mitglieder = []) {
    const id = "demo-g" + (st().gruppen.length + 1) + "-" + Date.now().toString(36);
    st().gruppen.push({ id, name, typ, bild: null, mitglieder: [{ id: ICH, verwalter: true }, ...[...new Set(mitglieder)].filter((m) => m !== ICH).map((m) => ({ id: m, verwalter: false }))] });
    return id;
  },
  // KOMM-12 ⑤b : « vu par » — mêmes règles que team_gruppe_nachricht_info (l'auteur seul ; message retiré → 22023).
  // La démo n'a pas de repère « lu jusqu'à » : a lu qui a écrit après le message ou l'a confirmé.
  async nachrichtInfo(nid) {
    const s = st(); const n = s.nachrichten.find((x) => x.id === nid);
    if (!n || n.von !== ICH) throw verweigert();
    const g = gruppe(n.gruppe); if (!mitglied(g, ICH)) throw verweigert();
    if (n.zurueckgezogen) { const e = new Error("Nachricht zurückgezogen"); e.code = "22023"; throw e; }
    const andere = g.mitglieder.filter((m) => m.id !== ICH);
    const hat = (m) => s.bestaetigungen.some((b) => b.nachricht === nid && b.profil === m.id) || s.nachrichten.some((x) => x.gruppe === g.id && x.von === m.id && x.am > n.am);
    return { id: nid, gelesen: andere.filter(hat).map((m) => ({ name: nameVon(m.id) })), offen: andere.filter((m) => !hat(m)).map((m) => ({ name: nameVon(m.id) })) };
  },
  async verlassen(id) {
    const g = gruppe(id); if (!mitglied(g, ICH)) throw verweigert();
    const rest = g.mitglieder.filter((x) => x.id !== ICH);
    if (rest.length && !rest.some((x) => x.verwalter)) { const e = new Error("Eine Gruppe braucht mindestens einen Verwalter"); e.code = "22023"; throw e; }
    g.mitglieder = rest;
  },
  async umbenennen(id, name) { const g = gruppe(id); if (!verwalter(g)) throw verweigert(); g.name = name; },
  async bildSetzen(id, bild) { const g = gruppe(id); if (!verwalter(g)) throw verweigert(); g.bild = bild; },
  async mitgliederSetzen(id, hinzu = [], weg = [], vw = null) {
    const g = gruppe(id); if (!verwalter(g)) throw verweigert();
    let m = [...g.mitglieder, ...hinzu.filter((h) => !mitglied(g, h)).map((h) => ({ id: h, verwalter: false }))].filter((x) => !weg.includes(x.id));
    if (vw) m = m.map((x) => ({ ...x, verwalter: vw.includes(x.id) }));
    if (!m.some((x) => x.verwalter)) { const e = new Error("Eine Gruppe braucht mindestens einen Verwalter"); e.code = "22023"; throw e; }
    g.mitglieder = m;
  },
  async senden(id, nid, text, bestaetigung, zitat = null, dringend = false) {
    const g = gruppe(id); if (bestaetigung && !(verwalter(g) && g.typ === "unterweisung")) throw verweigert(); if (dringend && (!verwalter(g) || zitat || bestaetigung)) throw verweigert();   // F20-H3 : comme team_gruppe_dringend_senden
    // 09.11 KOMM-12 : la citation, comme au serveur — depuis le message cité du MÊME groupe, vivant
    const c = zitat ? st().nachrichten.find((n) => n.id === zitat && n.gruppe === id && !n.zurueckgezogen) : null;
    if (zitat && !c) { const e = new Error("Zitierte Nachricht unbekannt"); e.code = "22023"; throw e; }
    if (!st().nachrichten.some((n) => n.id === nid)) st().nachrichten.push({ id: nid, gruppe: id, von: ICH, text, bestaetigung: !!bestaetigung, dringend: !!dringend, am: new Date().toISOString(), zurueckgezogen: false,
      ...(c ? { zitat: { id: c.id, name: nameVon(c.von), text: String(c.text).replace(/\s+/g, " ").trim().slice(0, 140) } } : {}) });
  },
  async zitate(id) {
    const ns = st().nachrichten.filter((n) => n.gruppe === id && n.zitat && !n.zurueckgezogen);
    return Object.fromEntries(ns.map((n) => { const c = st().nachrichten.find((x) => x.id === n.zitat.id); return [n.id, c && !c.zurueckgezogen ? n.zitat : { id: n.zitat.id, name: n.zitat.name, zurueckgezogen: true }]; }));
  },
  async zurueckziehen(nid) { const n = st().nachrichten.find((x) => x.id === nid && x.von === ICH); if (!n) throw verweigert(); n.zurueckgezogen = true; },
  async bestaetigen(nid) {
    const n = st().nachrichten.find((x) => x.id === nid); if (!n) throw verweigert(); gruppe(n.gruppe);
    if (!n.bestaetigung || n.zurueckgezogen || n.von === ICH) { const e = new Error("Keine Bestätigung möglich"); e.code = "22023"; throw e; }
    if (!st().bestaetigungen.some((b) => b.nachricht === nid && b.profil === ICH)) st().bestaetigungen.push({ nachricht: nid, profil: ICH, am: new Date().toISOString() });
  },
  async nachweise() {
    const s = st();
    return s.bestaetigungen.filter((b) => b.profil === ICH).map((b) => {
      const n = s.nachrichten.find((x) => x.id === b.nachricht) || {}; const g = s.gruppen.find((x) => x.id === n.gruppe) || {};
      return { nachricht_id: b.nachricht, gruppe: g.name || "", text: String(n.text || "").slice(0, 300), gesendet: n.am, bestaetigt: b.am };
    });
  },
  /** Démonstration : aucune lecture du bureau (null = « nicht gemessen »), jamais un compte inventé. */
  async unterweisungOffenBuero() { return null; },
};
/** Pour les bancs : repart du magasin de démonstration initial. */
export const _demoZuruecksetzen = () => { demoStand = null; };

/** Le chemin : démonstration si l'app est en ?demo=…, sinon le serveur. */
export const gruppenServer = new Proxy({}, { get: (_t, k) => (DEMO ? demo : server)[k] });
export { demo as _gruppenDemo, server as _gruppenRpc };
