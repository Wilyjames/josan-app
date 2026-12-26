// ============================================================
//  PLANSPIEL-FASSUNG · GESTE — LE MESSAGE « In der App übernehmen » (page → app) et sa réponse (app → page). PUR.
//  La page n'écrit rien : elle dit seulement QUEL chemin la personne a choisi. L'app relit tout, montre sa liste, un humain dit Ja.
//
//    page → app : { kanal, v: 1, art: "uebernehmen", ruf, titel, grund?, stand?, fall?, schichten: [SCHICHT], faelltAus?: [AUSFALL], offen?: [OFFEN] }
//      ruf       : un identifiant du geste, choisi par la page ; la réponse le répète
//      fall      : l'id du cas (Entscheidungen) : une seule décision par cas (einmal.js) ; absent : la feuille d'hier
//      weg       : le titre du chemin seul, avec `fall` (jamais celui du cas : il peut nommer un document)
//      SCHICHT   : { id: "<week.tag>|<block>|<tag 0–6>", bau, von?, personen: [{ name, id?, funktion }], bleiben?: [Name], platzWeg?: [Funktion], fahrzeug?: { name, id?, fahrer?, fahrerId? } }
//      AUSFALL   : { name, id?, von: "JJJJ-MM-TT", bis }   qui manque dans la Probe sans absence enregistrée
//      OFFEN     : { profil, text, z?, name?, titel?, ids? }   ce que la Probe laisse ouvert (lit, trajet, véhicule, qualification, matériel, début)
//                  z : "w" à confirmer · "f" manque · "x" impossible (NEHMEN.bedingungen de la page) ; sans z : un travail à la main du moteur (Bett : "f")
//                  Dit avant le Ja, point par point. "f" et le travail à la main deviennent UNE Aufgabe par profil ; "f" et "x" d'un lit, d'un véhicule
//                  ou d'un trajet sont dits à côté de « Plan senden » (`ids` : les Schichten ; absent : toutes). Rien n'est retenu (24.12).
//      kurz      : true, la page montre elle-même le résultat, pas après pas (« Vom Ziel zum Plan ») : tout est fait → la feuille se ferme d'elle-même, et son Ja vaut aussi pour « Plan senden » (la liste nomme déjà qui le reçoit)
//      frist     : avec `kurz` seulement, en minutes comme `von` : jusqu'à quand le but peut encore être atteint ; la date d'une Aufgabe quand les Schichten ont déjà commencé
//      nurSenden : avec `kurz` seulement, [week.tag] : le plan de ces semaines part encore une fois (après un retour, l'envoi d'avant disait autre chose)
//    page → app : { kanal, v: 1, art: "uebernehmen-zurueck", ruf, nur?: [id du pas] }   le même retour que « Rückgängig » de la feuille ; réponse « zurueck », « teilweise » ou « zurueckfehlt »
//      la réponse d'un résultat porte aussi schritte: [{ id, text, stand, grund, zurueck }] : ce que l'app a relu, jamais ce que la page croit
//    app → page : { kanal, v: 1, art: "stand", ruf, stand: "offen"|"zu"|"ganz"|"teilweise"|"nichts"|"zurueck"|"entschieden"|"abgelehnt", satz }   („entschieden“: jemand anderes war schneller, alles ist getan; die Seite geht auf „Jetzt“)
//  AN_MARKE = "1" dans sessionStorage : l'app écoute ; sans elle la page ne montre pas le bouton (clé AUS : la page d'hier).
//  Le vrai résultat (qui est inscrit où) arrive dans la ville par le direct, jamais par ce message.
//  Une page pleine (pas dans l'app) pose { am: ms, geste: le même objet } sous ABLAGE dans sessionStorage, puis ouvre ZIEL ; l'app le prend une fois.
// ============================================================
import { alsGetan } from "../vorschlagWort.js";
export const KANAL = "josan-planspiel", VERSION = 1, ABLAGE = "josan-planspiel-geste", AN_MARKE = "josan-planspiel-geste-an", ZIEL = "/?ort=%2Fmein_zwilling", ALT_NACH_MS = 10 * 60000;
export const PROFILE = Object.freeze(["einsatzleiter", "teamleiter", "projektmanager", "fuhrpark", "fahrgemeinschaft", "material", "lnb", "verwaltung", "qm", "unterkunft", "kraftstoff", "statistiker", "chefin"]);   // jamais la paie
const MAX = 60, MAX_OFFEN = 300, NOETIG = ["unterkunft", "fuhrpark", "fahrgemeinschaft"], TAG = /^\d{4}-\d{2}-\d{2}$/;
const text = (v, n = 200) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
/** Trop long : coupé entre deux mots, et on le voit (« … » ; avant : « Mitarbei »). */
export const ganzeWorte = (t, n) => (t.length <= n ? t : `${t.slice(0, n - 2).replace(/[\s,;:(]*\S*$/, "")} …`);
const liste = (v, n = MAX) => (Array.isArray(v) ? v.slice(0, n) : []);
const nein = (grund) => ({ ok: false, grund });

/** « 21.12-27.12.26|3|1 » → { weekTag, block, tag } ; sinon null. */
export function ort(id) {
  const m = /^([^|]{3,40})\|(\d{1,3})\|([0-6])$/.exec(typeof id === "string" ? id : "");
  return m ? { weekTag: m[1], block: Number(m[2]), tag: Number(m[3]) } : null;
}
const person = (p) => (p && typeof p === "object" && text(p.name) ? { name: text(p.name), id: text(p.id), funktion: text(p.funktion) } : null);

/** Le message, relu champ par champ : rien d'inconnu ne passe. → { ok: true, wahl } | { ok: false, grund } */
export function wahlLesen(roh) {
  if (!roh || typeof roh !== "object" || roh.kanal !== KANAL || roh.art !== "uebernehmen") return nein("Das ist keine Übernahme.");
  if (roh.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = text(roh.ruf, 80);
  if (!ruf) return nein("Die Übernahme hat keine Kennung.");
  if (Array.isArray(roh.schichten) && roh.schichten.length > MAX) return nein(`Zu viele Schichten auf einmal (${roh.schichten.length}, höchstens ${MAX}).`);   // jamais une moitié en silence
  const schichten = [];
  for (const s of liste(roh.schichten)) {
    const o = ort(s && s.id), personen = liste(s && s.personen, 40).map(person);
    if (!o || personen.includes(null)) return nein("Eine Schicht der Übernahme ist nicht lesbar. Nichts wurde geöffnet.");
    const f = s.fahrzeug && typeof s.fahrzeug === "object" && text(s.fahrzeug.name) ? { name: text(s.fahrzeug.name), id: text(s.fahrzeug.id), fahrer: text(s.fahrzeug.fahrer), fahrerId: text(s.fahrzeug.fahrerId) } : null;
    schichten.push({ id: s.id, ...o, bau: text(s.bau), von: Number.isFinite(s.von) ? s.von : null, personen, bleiben: Array.isArray(s.bleiben) ? s.bleiben.map((x) => text(x)).filter(Boolean) : null, fahrzeug: f, ...(Array.isArray(s.platzWeg) ? { platzWeg: liste(s.platzWeg, 40).map((x) => text(x)).filter(Boolean) } : null) });   // platzWeg (T2, 24.12) : les fonctions des places dont la ligne vient d'être supprimée
  }
  const faelltAus = liste(roh.faelltAus).filter((x) => x && text(x.name) && TAG.test(x.von) && TAG.test(x.bis)).map((x) => ({ name: text(x.name), id: text(x.id), von: x.von, bis: x.bis }));
  if (Array.isArray(roh.offen) && roh.offen.length > MAX_OFFEN) return nein(`Zu viele offene Punkte auf einmal (${roh.offen.length}). Bitte einen kleineren Vorschlag wählen.`);   // jamais une moitié en silence
  const offen = liste(roh.offen, MAX_OFFEN).filter((x) => x && PROFILE.includes(x.profil) && text(x.text)).map((x) => {
    const hand = !["w", "f", "x"].includes(x.z), z = hand ? (x.profil === "unterkunft" ? "f" : "w") : x.z;
    return { profil: x.profil, text: text(x.text, 500), z, hand, name: text(x.name, 60), titel: text(x.titel, 160), ids: Array.isArray(x.ids) ? x.ids.filter((i) => ort(i)) : null, vorSenden: z === "x" || (z === "f" && NOETIG.includes(x.profil)) };
  });
  const nurSenden = roh.kurz === true ? liste(roh.nurSenden, 4).filter((t) => typeof t === "string" && ort(`${t}|0|0`)) : [];
  if (!schichten.length && !offen.length && !nurSenden.length) return nein("Dieser Vorschlag hat keinen Schritt, den die App machen kann.");
  return { ok: true, wahl: { ruf, titel: text(roh.titel, 120) || "Vorschlag aus dem Digitalen Zwilling", grund: ganzeWorte(text(roh.grund, 2000), 400), stand: text(roh.stand, 60), ...(roh.kurz === true ? { kurz: true, frist: Number.isFinite(roh.frist) ? roh.frist : null, nurSenden } : null), ...(text(roh.fall, 200) ? { fall: text(roh.fall, 200), weg: text(roh.weg, 160) } : null), schichten, faelltAus, offen } };
}
/** Le message d'une page pleine, gardé dans sessionStorage : pris UNE fois, et seulement s'il est récent (dix minutes). Le trouver dit toujours ce qu'il en est. */
export function ablageNehmen(sp, jetzt = Date.now()) {
  let t; try { t = sp.getItem(ABLAGE); if (t) sp.removeItem(ABLAGE); } catch { return null; }
  if (!t) return null;
  let o; try { o = JSON.parse(t); } catch { return nein("Die Übernahme aus dem Digitalen Zwilling ist nicht lesbar."); }
  if (!o || !(jetzt - o.am >= 0 && jetzt - o.am < ALT_NACH_MS)) return nein("Die Übernahme aus dem Digitalen Zwilling ist älter als zehn Minuten. Bitte wähle den Vorschlag dort noch einmal.");
  const r = wahlLesen(o.geste), weg = typeof o.zurueck === "string" && /^\/[a-z][a-z0-9_/-]{0,80}$/.test(o.zurueck) ? o.zurueck : null;
  return weg ? { ...r, zurueck: weg } : r;   // l'écran de l'app d'où vient le choix (« Entscheidungen ») : la feuille fermée, on y revient
}
/** Vient-il de NOTRE page, dans un cadre de cette fenêtre ? Même origine, et le chemin de la page. */
export function vonDerSeite(e, w = window) {
  if (!e || !e.source || e.origin !== w.location.origin) return false;
  const r = [...w.document.querySelectorAll("iframe")].find((x) => x.contentWindow === e.source);
  try { return !!r && /^\/planspiel-fassung(\/|$)/.test(r.contentWindow.location.pathname); } catch { return false; }
}
export const antwort = (ruf, stand, satz = "", schritte = null) => ({ kanal: KANAL, v: VERSION, art: "stand", ruf: text(ruf, 80), stand, satz, ...(schritte ? { schritte } : null) });
/** Les phrases entières au début d'un texte ; « Std. » n'en finit pas une. Sans regard en arrière (lookbehind) : un iPhone d'avant iOS 16.4 ne lirait plus ce fichier du tout. */
const ganzeSaetze = (t) => { const e = [...t.matchAll(/\.(?=\s+[A-ZÄÖÜ])/g)].map((m) => m.index).filter((i) => t.slice(Math.max(0, i - 3), i) !== "Std"); return e.length ? t.slice(0, e[e.length - 1] + 1) : ""; };
/** Le chemin choisi et sa raison pour le journal des décisions (Verlauf) : les phrases avant la première énumération (« Davon … : Anna …, Ben … »), et le nom d'aucune personne. */
export function wegFuerVerlauf(wahl) {
  const namen = [...new Set([...wahl.schichten.flatMap((s) => [...s.personen.map((p) => p.name), ...(s.fahrzeug ? [s.fahrzeug.fahrer] : [])]), ...wahl.faelltAus.map((x) => x.name)])].filter((n) => n.length > 2).sort((a, b) => b.length - a.length);
  const rein = (t) => namen.reduce((s, n) => s.split(n).join("die Person"), t);
  const g = wahl.grund, k = g.indexOf(":"), kopf = k < 0 ? g : ganzeSaetze(g.slice(0, k));
  return { titel: rein(alsGetan(wahl.titel)), grund: rein(kopf), ...(wahl.fall ? { nur: rein(alsGetan(wahl.weg)) } : null) };
}
