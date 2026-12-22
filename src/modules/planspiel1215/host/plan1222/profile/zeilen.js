// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/zeilen.js — les 1535 lignes comme actionneurs (concept §9, ch. 9, 10, 14).
//  Pour une ligne : son niveau d'autonomie, qui la reçoit et PAR QUELLE des 11 règles, ses effets sur les autres maillons.
//  Pour un profil : sa charge ; quand il est absent, ses lignes passent à la Vertretung puis reviennent.
//  La source de vérité est la colonne « v » du catalogue lu (zwilling_katalog) : ici on EXPLIQUE la distribution, on n'en
//  décide aucune. Même règle que zwilling_verteilung() : un seul pas de Vertretung, jamais une chaîne. PUR.
// ============================================================
import { PROFILE, TERRAIN, COCKPIT, NICHT_GELESEN, GLIEDER, BEDINGUNGEN, haeltVon, nameVon, liste, txt, istZahl } from "./daten.js";
import { fachprofile, modulVon, ausserhalbVon } from "./module.js";

const f = Object.freeze;
/** Les 11 règles du concept (ch. 10). */
export const REGELN = f([
  { nr: 1, label: "Fachprofil", satz: "Die Zeile geht an das Profil, dessen Arbeit sie ist." },
  { nr: 2, label: "Betroffene Profile", satz: "Das Profil bekommt sie, weil sie seine Arbeit in einem anderen Modul berührt." },
  { nr: 3, label: "Lohnbuchhaltung", satz: "Sie ändert Stunden, eine Abwesenheit oder Geld eines Mitarbeiters." },
  { nr: 4, label: "Geschäftsführung", satz: "Sie braucht eine Entscheidung der Leitung oder muss gesehen werden." },
  { nr: 5, label: "Teamleiter", satz: "Sie gehört zur Organisation: Aufgaben, Ziele, Schritte." },
  { nr: 6, label: "Administrator", satz: "Sie betrifft das System: Rechte, Konten, Daten, Einstellungen." },
  { nr: 7, label: "Qualitätsmanagement", satz: "Sie gehört zu einer Kontrolle oder ihrer Folge." },
  { nr: 8, label: "Arbeitsunfall", satz: "Ein Arbeitsunfall geht an Fuhrpark und Verwaltung, dazu Einsatzleitung und Qualitätsmanagement." },
  { nr: 9, label: "Kommunikation", satz: "Nachrichten und Anforderungen gehen an alle Büroprofile." },
  { nr: 10, label: "Terrain", satz: "Was der Mitarbeiter oder Sakra selbst tut, bleibt bei ihm." },
  { nr: 11, label: "Vertretung", satz: "Der Träger ist nicht da: die Zeile geht an seine Vertretung und kommt danach zurück." },
].map(f));
const REGEL_JE_PROFIL = f({ lohn: 3, chefin: 4, teamleiter: 5, master: 6, qm: 7 });
const UNFALL = f(["fuhrpark", "verwaltung", "einsatzleiter", "qm"]);

/** La règle qui explique pourquoi `profil` reçoit `zeile` (1 à 10) ; `alle` : reçu par « cockpit ». */
export function regelFuer(zeile, profil, { alle = false } = {}) {
  if (TERRAIN.includes(profil)) return 10;
  if (alle) return 9;
  if (txt(zeile && zeile.m) === "arbeitsunfall" && UNFALL.includes(profil)) return 8;
  if (fachprofile(zeile && zeile.m).includes(profil)) return 1;
  return REGEL_JE_PROFIL[profil] || 2;
}

/** L'état des profils aujourd'hui : [{ profil, vertretung, abwesend }] (zwilling_katalog_lesen.vertretungen ou regler.matrix). */
export function vertretungStand(roh) {
  if (!Array.isArray(roh)) return null;
  const je = {};
  for (const x of liste(roh)) if (PROFILE.includes(x.profil)) je[x.profil] = { abwesend: typeof x.abwesend === "boolean" ? x.abwesend : null, vertretung: PROFILE.includes(x.vertretung) && x.vertretung !== x.profil ? x.vertretung : null, bis: x.bis || null };
  return Object.keys(je).length ? je : null;
}
/** Copie de jeu : ce profil absent (ou de retour). N'écrit rien, ne change pas l'original. */
export function mitAbwesenheit(stand, profil, abwesend = true) {
  if (!stand || !stand[profil]) return stand;
  return { ...stand, [profil]: { ...stand[profil], abwesend } };
}

/**
 * Qui reçoit la ligne aujourd'hui. → [{ profil, name, regeln:[nr], fuer:[profil], stand: "bekommt"|"vertritt"|"abwesend"|"ohne_vertretung"|"unbekannt" }]
 * Un profil absent reste dans la liste (ses lignes lui reviennent), marqué ; sa Vertretung y entre avec la règle 11.
 */
export function empfaenger(zeile, stand = null) {
  const v = Array.isArray(zeile && zeile.v) ? zeile.v : [], alle = v.includes(COCKPIT);
  const out = new Map();
  for (const p of [...PROFILE, ...TERRAIN]) {
    const direkt = v.includes(p), ueberAlle = alle && PROFILE.includes(p);
    if (!direkt && !ueberAlle) continue;
    const s = stand && stand[p];
    out.set(p, { profil: p, name: nameVon(p), regeln: [regelFuer(zeile, p, { alle: !direkt })], fuer: [],
      stand: TERRAIN.includes(p) ? "bekommt" : !s || s.abwesend == null ? "unbekannt" : !s.abwesend ? "bekommt" : s.vertretung ? "abwesend" : "ohne_vertretung" });
  }
  for (const e of [...out.values()]) {
    if (e.stand !== "abwesend") continue;
    const ziel = stand[e.profil].vertretung;
    const z = out.get(ziel) || { profil: ziel, name: nameVon(ziel), regeln: [], fuer: [], stand: "vertritt" };
    z.fuer.push(e.profil); if (!z.regeln.includes(11)) z.regeln.push(11);
    out.set(ziel, z);
  }
  return [...out.values()];
}

/** Les ancres d'une ligne : ce que son module fait avancer, puis ce que ses autres destinataires tiennent. */
const EREIGNIS = f([   // concept ch. 13 : un geste de ce type touche aussi ces maillons et conditions
  { wort: /krank/i, name: "Jemand fällt aus", trifft: ["geplant", "freigegeben", "fahrt", "unterkunft", "nachgewiesen"] },
  { wort: /ersatz|ersetzen/i, name: "Ersatz", trifft: ["geplant", "unterkunft", "fahrt", "bilanz"] },
  { wort: /plan (senden|ändern)|umplanen|verschieben/i, name: "Planänderung", trifft: ["geplant", "unterkunft", "material", "fahrt", "fahrzeug", "bilanz"] },
  { wort: /baustellenende|baustelle (beenden|abschließen)/i, name: "Baustellenende", trifft: ["material", "unterkunft", "nachgewiesen", "beauftragt"] },
  { wort: /neue baustelle|neuer auftrag/i, name: "Neuer Auftrag", trifft: ["beauftragt", "geplant", "material", "unterkunft"] },
  { wort: /mitarbeiter anlegen|neueinstellung/i, name: "Aufnahme", trifft: ["person_regel", "material", "einweisung", "freigegeben"] },
  { wort: /tüv|führerschein/i, name: "TÜV oder Führerschein", trifft: ["fahrzeug", "geplant"] },
  { wort: /nachweis (erneuern|läuft)|läuft ab/i, name: "Nachweis läuft ab", trifft: ["person_regel", "geplant"] },
  { wort: /rücklauf|ln (abgelehnt|ablehnen)/i, name: "Rücklauf", trifft: ["nachgewiesen", "einweisung", "bilanz"] },
  { wort: /arbeitsunfall|unfall/i, name: "Arbeitsunfall", trifft: ["fahrzeug", "person_regel", "geplant", "einweisung"] },
].map(f));
const PUNKT = new Map([...GLIEDER.map((g) => [g.key, { art: "glied", key: g.key, label: g.label, nr: g.nr }]), ...BEDINGUNGEN.map((b) => [b.key, { art: "bedingung", key: b.key, label: b.label }])]);
/**
 * Les effets : { eigen:[point], kreuz:[{ …point, grund }], herkunft }. `eigen` = ce que le métier de la ligne tient ;
 * `kreuz` = les autres, avec leur raison (« Konzept: Jemand fällt aus », jamais le motif, ou « bekommt die Zeile: Unterkunft »).
 */
export function wirkung(zeile) {
  const v = (Array.isArray(zeile && zeile.v) ? zeile.v : []).filter((p) => p !== COCKPIT);
  const fach = fachprofile(zeile && zeile.m).filter((p) => PROFILE.includes(p) || TERRAIN.includes(p));
  const kern = fach.filter((p) => v.includes(p)); const start = kern.length ? kern : v.slice(0, 1);
  const eigen = new Map(), kreuz = new Map();
  for (const p of start) for (const x of haeltVon(p)) eigen.set(x.key, x);
  const dazu = (key, grund) => { if (!eigen.has(key) && PUNKT.has(key) && !kreuz.has(key)) kreuz.set(key, { ...PUNKT.get(key), grund }); };
  const text = `${txt(zeile && zeile.e)} ${txt(zeile && zeile.a)}`;
  for (const e of EREIGNIS) if (e.wort.test(text)) for (const k of e.trifft) dazu(k, `Konzept: ${e.name}`);
  for (const p of v) if (!start.includes(p)) for (const x of haeltVon(p)) dazu(x.key, `${nameVon(p)} bekommt die Zeile auch`);
  return { eigen: [...eigen.values()], kreuz: [...kreuz.values()] };
}

/** Le niveau d'une ligne (zwilling_autonomie_lesen : { id, stufe, grenze, gesetzt }) ; pas lu → null, jamais un niveau supposé. */
export const STUFEN = f({ 1: "Informieren", 2: "Vorschlagen", 3: "Nach Ja ausführen", 4: "Selbst in Grenzen", 5: "Lernt selbst" });
export function stufeVon(zeile, autonomie) {
  const a = autonomie && typeof autonomie.get === "function" ? autonomie.get(zeile.id) : null;
  if (!a || !istZahl(a.stufe)) return { stufe: null, grenze: null, text: NICHT_GELESEN, gesetzt: null };
  const g = istZahl(a.grenze) ? a.grenze : null;
  return { stufe: a.stufe, grenze: g, gesetzt: a.gesetzt === true, text: `Stufe ${a.stufe} · ${STUFEN[a.stufe] || NICHT_GELESEN}${g != null ? ` (höchstens ${g})` : ""}` };
}
export const autonomieNach = (r) => (r && Array.isArray(r.zeilen) ? new Map(r.zeilen.filter((z) => z && z.id).map((z) => [z.id, z])) : null);

const ART = f({ aktion: "Aktion", entscheidung: "Entscheidung", meldung: "Meldung" });
/** La fiche d'une ligne, telle qu'on la touche. */
export function zeileFiche(zeile, { stand = null, autonomie = null } = {}) {
  if (!zeile) return null;
  const mo = modulVon(zeile.m);
  return { id: zeile.id, titel: txt(zeile.e) || NICHT_GELESEN, art: ART[zeile.art] || NICHT_GELESEN, wo: txt(zeile.b) || NICHT_GELESEN,
    modul: mo ? { id: mo.id, label: mo.label, ansicht: mo.ansicht } : { id: null, label: (ausserhalbVon(zeile.m) || {}).label || NICHT_GELESEN, ansicht: null },
    lohn: (zeile.v || [])[0] === "lohn" || /lohn/i.test(txt(zeile.m)), inhaberin: zeile.eig === true || zeile.herkunft === "inhaberin",
    stufe: stufeVon(zeile, autonomie), empfaenger: empfaenger(zeile, stand).map((e) => ({ ...e, warum: e.regeln.map((n) => REGELN[n - 1]) })), wirkung: wirkung(zeile) };
}

/**
 * La charge de chaque profil. `eigen` = lignes nommées (les nombres du concept : Geschäftsführung 275, Statistiker 22) ;
 * `alle` = lignes « à tous les profils » (76) ; `uebernommen` = lignes d'un absent qu'il ne recevait pas déjà ; `abgegeben` =
 * lignes parties chez la Vertretung ; `heute` = ce qui est vraiment chez lui. zeilen null → null partout.
 */
export function lastJeProfil(zeilen, stand = null) {
  if (!Array.isArray(zeilen)) return null;
  const je = Object.fromEntries([...PROFILE, ...TERRAIN].map((p) => [p, { profil: p, name: nameVon(p), eigen: 0, alle: 0, uebernommen: 0, abgegeben: 0, heute: 0, von: [], an: null, stand: "unbekannt" }]));
  for (const z of liste(zeilen)) {
    for (const e of empfaenger(z, stand)) {
      const o = je[e.profil], selbst = e.regeln.some((n) => n !== 11);
      if (selbst) { if (e.regeln.includes(9)) o.alle += 1; else o.eigen += 1; }
      if (e.stand === "abwesend") o.abgegeben += 1;
      else { o.heute += 1; if (!selbst) o.uebernommen += 1; }
    }
  }
  for (const p of PROFILE) {
    const s = stand && stand[p]; if (!s || s.abwesend == null) continue;
    je[p].stand = !s.abwesend ? "da" : s.vertretung ? "abwesend" : "ohne_vertretung";
    je[p].an = s.abwesend ? s.vertretung : null; je[p].bis = s.bis || null;
    if (s.abwesend && s.vertretung) je[s.vertretung].von.push(p);
  }
  return je;
}

/** Le passage des lignes entre deux états : [{ von, nach, zeilen, schonDort }] ; l'aller et le retour sont symétriques. */
export function uebergang(zeilen, vorher, nachher) {
  if (!Array.isArray(zeilen) || !vorher || !nachher) return null;
  const out = [];
  for (const p of PROFILE) {
    const a = vorher[p], b = nachher[p]; if (!a || !b || a.abwesend === b.abwesend) continue;
    const geht = b.abwesend === true, durch = geht ? b.vertretung : a.vertretung;
    const seine = liste(zeilen).filter((z) => (z.v || []).includes(p) || (z.v || []).includes(COCKPIT));
    const schon = durch ? seine.filter((z) => z.v.includes(durch) || z.v.includes(COCKPIT)).length : 0;
    out.push({ von: geht ? p : durch, nach: geht ? durch : p, profil: p, richtung: geht ? "geht" : "kommt_zurueck", zeilen: seine.length, schonDort: schon, neu: durch ? seine.length - schon : 0 });
  }
  return out;
}

/** Un filtre simple pour la liste à toucher. */
export function zeilenFiltern(zeilen, { profil = null, modul = null, domaene = null, art = null, suche = "" } = {}) {
  if (!Array.isArray(zeilen)) return null;
  const s = txt(suche).toLowerCase();
  return liste(zeilen).filter((z) => (!profil || (z.v || []).includes(profil) || (PROFILE.includes(profil) && (z.v || []).includes(COCKPIT))) && (!modul || z.m === modul)
    && (!domaene || z.d === domaene) && (!art || z.art === art) && (!s || `${z.e} ${z.b}`.toLowerCase().includes(s)));
}
