// ZWILLING NACH PLANSPIEL 1223 · Z1-MEIN — les ordres du Zwilling : groupés par sujet, un geste par groupe, et ce qui a été fait aujourd'hui. PUR.
// Deux sources, une seule forme : la lecture unique de Z5 (server/schirm.js, « mein » : vrais nombres, profils, tous les ids) ; tant qu'elle n'est pas
// posée, zwilling_auftraege_lesen : 200 ordres au plus, sans profil ; à 200, le nombre est un minimum (« mindestens »), jamais un total.
import { nurVorschlagAn, PLANUNG } from "../../../lib/vernetzung/nurVorschlag1225.js";
import { rueckMoeglich } from "../../../lib/vernetzung/gesten.js";
export const LESE_GRENZE = 200;
export const OFFEN = Object.freeze(["vorschlag", "wartet_ja", "einspruch_frist"]);
const L = (x) => (Array.isArray(x) ? x : []);
const teile = (iso) => {
  const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return null;
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map((p) => [p.type, p.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, um: `${t.hour}:${t.minute}` };
};

/** Le geste commun d'un groupe. « ja » seulement si chaque ordre attend un Ja et si le geste sait se défaire ; sinon la liste s'ouvre, un par un.
 *  `vorJa` (P4) : une question à lire avant chaque Ja ; elle ne se pose pas trente fois de suite, donc un par un. */
const sammelVon = (status, g) => (status === "vorschlag" ? "nein" : status === "einspruch_frist" ? "stopp" : status === "wartet_ja" && g && g.ausfuehren && g.rueckgaengig && !g.vorJa ? "ja" : null);
const gruppe = (geste, status, gesteVon) => { const g = gesteVon(geste); return { id: `${status}:${geste}`, geste, status, thema: (g && g.text) || "Vorschlag ohne Beschreibung", sammel: sammelVon(status, g), bis: null, meins: true }; };
// ce qui part seul d'abord (la fin du délai la plus proche), puis ce qui attend un Ja, puis les simples propositions ; le plus grand groupe avant
const RANG = { einspruch_frist: 0, wartet_ja: 1, faellig: 2, fehler: 3, vorschlag: 4 };
const reihen = (l) => l.sort((a, b) => RANG[a.status] - RANG[b.status] || String(a.bis || "").localeCompare(String(b.bis || "")) || b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de"));

/** Qui décide (zwilling:ja_nur_zustaendige_1223, migration 662000) : le SERVEUR l'écrit sur chaque ordre, `darf_entscheiden` et `entscheidet` ; rien n'est jugé ici.
 *  → {} clé éteinte (les champs n'existent pas) · darf true | false, seulement si les ordres vus valent pour tout le groupe (`ganz`) · « teils » : la liste le dira, ordre par ordre. */
export function entscheidungVon(zeilen, ganz) {
  const l = L(zeilen).filter((a) => a && typeof a.darf_entscheiden === "boolean"); if (!l.length) return {};
  const nein = l.filter((a) => !a.darf_entscheiden), wer = [...new Set(nein.map((a) => a.entscheidet).filter(Boolean))];
  const darf = !ganz || (nein.length && nein.length < l.length) ? "teils" : !nein.length;
  return { darf, ...(darf === false ? { entscheidet: wer.length === 1 ? wer[0] : NICHT_DU } : {}) };
}
export const NICHT_DU = "Dein Profil entscheidet das nicht.";
export const darfEntscheiden = (a) => !(a && a.darf_entscheiden === false);
/** Un groupe par sujet ET par état : un Ja ne vaut jamais pour un ordre qui n'en attend pas. → { gruppen, mindestens } | null : nicht gelesen */
export function auftraegeGruppieren(liste, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  const m = new Map();
  for (const a of liste) {
    if (!a || !OFFEN.includes(a.status)) continue;
    const k = `${a.status}:${a.geste}`; if (!m.has(k)) m.set(k, { ...gruppe(a.geste, a.status, gesteVon), auftraege: [] });
    m.get(k).auftraege.push(a);
  }
  const mindestens = liste.length >= LESE_GRENZE;
  return { mindestens, gruppen: reihen([...m.values()].map((g) => ({ ...g, ...nurWer(entscheidungVon(g.auftraege, true)), anzahl: g.auftraege.length, ids: g.auftraege.map((a) => a.id), bis: g.status === "einspruch_frist" ? g.auftraege.map((a) => a.einspruch_bis).filter(Boolean).sort()[0] || null : null }))) };
}
/** Un groupe qu'on ne peut pas décider n'est pas « pour toi ». */
const nurWer = (e) => (e.darf === false ? { ...e, meins: false } : e);
/** Les Abläufe d'un métier ; table pas chargée : aucun. */
const traegt = (zustaendig, profil) => new Set([...L(zustaendig && zustaendig[profil]), ...(profil === "einsatzleiter" && nurVorschlagAn() ? PLANUNG : [])]);   // 25.12. (ordre du Chef) : toute la planification attend le Ja de l'Einsatzleitung, elle est donc chez elle
/** La même forme depuis la lecture de Z5. `auftraege` null : la liste d'un groupe se lit quand on l'ouvre. `meins` : un des Abläufe du groupe est au métier de cette personne —
 *  d'après le serveur, ou d'après `zustaendig` (zustaendig.gen.json : le serveur ne reconnaît pas les ids du code, « D4.phasec.lnBuero »). */
export function gruppenAusServer(teil, gesteVon = () => null, { profil = null, leitung = false, zustaendig = null } = {}) {
  const mein = traegt(zustaendig, profil);
  if (!teil || !Array.isArray(teil.gruppen)) return null;
  return { mindestens: false, gruppen: reihen(teil.gruppen.filter((g) => g && g.status in RANG).map((g) => ({ ...gruppe(g.geste, g.status, gesteVon), anzahl: g.anzahl, ids: L(g.ids), auftraege: null, bis: g.status === "einspruch_frist" ? g.einspruch_bis || null : null, ...(g.angehalten === undefined ? {} : { angehalten: g.angehalten }),
    meins: leitung || L(g.ablaeufe).some((a) => L(a && a.profile).includes(profil) || mein.has(a && a.ablauf)),
    // trois exemples par groupe : ils valent pour tout le groupe s'il n'y en a pas d'autres, ou si tout vient du même Ablauf
    ...nurWer(entscheidungVon(g.muster, g.anzahl <= L(g.muster).length || L(g.ablaeufe).length === 1)) }))) };
}

/** Ce qui a été exécuté aujourd'hui (jour de Berlin), le plus récent d'abord. null : nicht gelesen. */
export function getanHeute(liste, heute, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((a) => a && a.status === "ausgefuehrt").map((a) => ({ a, t: teile(a.ausgefuehrt_am) })).filter((x) => x.t && x.t.tag === heute)
    .sort((x, y) => String(y.a.ausgefuehrt_am).localeCompare(String(x.a.ausgefuehrt_am)))
    .map(({ a, t }) => { const g = gesteVon(a.geste); return { id: a.id, um: t.um, was: (g && g.text) || "Schritt ohne Beschreibung", rueck: rueckMoeglich(g, a) && !(a.ergebnis && a.ergebnis.geklaert) && a.darf_rueckgaengig !== false, ...(g && g.rueckgaengig && a.darf_rueckgaengig === false ? { entscheidet: a.entscheidet || NICHT_DU } : {}), geklaert: !!(a.ergebnis && a.ergebnis.geklaert), auftrag: a }; });
}
/** Avec Z5 : ce qui touche cette personne, puis le reste du bureau, chacun avec son vrai nombre. → { zeilen, andere, mehr } ; mehr = faits aujourd'hui mais pas dans les 50 lus */
export function getanAusServer(teil, heute, gesteVon, { profil = null, leitung = false, zustaendig = null } = {}) {
  const meine = traegt(zustaendig, profil), alle = teil ? getanHeute(teil.zeilen, heute, gesteVon) : null; if (!alle) return null;
  const mein = (x) => leitung || meine.has(x.auftrag.ablauf) || (typeof x.auftrag.fuer_dich === "boolean" ? x.auftrag.fuer_dich : L(x.auftrag.profile).includes(profil));   // fuer_dich : le serveur (20261223207000) connaît tous ses profils
  return { zeilen: alle.filter(mein), andere: alle.filter((x) => !mein(x)), mehr: Math.max(0, (teil.anzahl || 0) - alle.length) };
}

/** Un geste pour plusieurs ordres : par petits paquets, s'arrête au premier échec et dit exactement où il en est. `weiter(fertig)` : l'avancement.
 *  Un Ja donné pendant un Stopp (grund « stopp ») est enregistré et attend : pas un échec, les autres continuent ; `gehalten` les compte. */
export async function fuerAlle(liste, f, { gleichzeitig = 1, weiter = null } = {}) {
  const alle = L(liste); let fertig = 0, gehalten = 0;
  for (let i = 0; i < alle.length; i += gleichzeitig) {
    const r = await Promise.all(alle.slice(i, i + gleichzeitig).map(async (x) => { try { const y = await f(x); return y && y.lief ? true : y && y.grund === "stopp" ? "stopp" : false; } catch { return false; } }));
    fertig += r.filter((x) => x === true).length; gehalten += r.filter((x) => x === "stopp").length; if (weiter) weiter(fertig + gehalten);
    if (r.includes(false)) return { fertig, ...(gehalten ? { gehalten } : {}), offen: alle.length - fertig - gehalten, gestoppt: true };
  }
  return { fertig, ...(gehalten ? { gehalten } : {}), offen: 0, gestoppt: false };
}
/** Ce qui part seul : un Stopp du Bereich le retient. */
export const PARTENT = Object.freeze(["faellig", "einspruch_frist"]);
/** La lecture du Stopp (zwilling_bereich_stopp_lesen) → les Bereiche arrêtés ; fonction absente ou éteinte : aucun ne peut l'être ; null : nicht gelesen. */
export function gestopptAus(r) {
  if (r && (r.an === false || (r.fehler && ["PGRST202", "42883", "55000"].includes(r.code)))) return new Set();
  return !r || r.fehler || !r.gestoppt || typeof r.gestoppt !== "object" ? null : new Set(Object.keys(r.gestoppt));
}
/** Ajoute à chaque groupe `angehalten` : combien de ses ordres attendent que leur Bereich redémarre (la paie ne se gouverne pas par le Stopp) ; null : nicht gelesen. */
export function mitStopp(teil, gestoppt, domaeneVon) {
  if (!teil || gestoppt === undefined) return teil;
  const steht = (a) => { const d = domaeneVon(a && a.ablauf); return !!d && d !== "lohn" && gestoppt.has(d); };
  return { ...teil, gruppen: L(teil.gruppen).map((g) => (!PARTENT.includes(g.status) ? g : { ...g, angehalten: gestoppt ? L(g.ablaeufe).filter(steht).reduce((n, a) => n + (a.anzahl || 0), 0) : null })) };
}

// Où vérifier : le module de l'Ablauf (2e mot de son id) → l'écran et son nom. Un module sans écran sûr n'est pas ici : la carte le dit sans bouton.
const ORT = Object.freeze({ ln: ["ln", "Leistungsnachweise"], projektierung: ["projekte", "Projekte"], projekte: ["projekte", "Projekte"], datencenter: ["datencenter", "Datencenter"], dateien: ["datencenter", "Datencenter"], antraege: ["antr", "Anträge"],
  todo: ["todosall", "Aufgaben"], zeitbefund: ["durchfuehrung", "Durchführung"], zeitMeldung: ["durchfuehrung", "Durchführung"], notation: ["notation", "Notation"], dokumentation: ["dokumentation", "Dokumentation"], stammdaten: ["stamm", "Stammdaten"], papierkorb: ["speicher", "Papierkorb"], bestaetigung: ["plan", "Wochenplan"] });
export function ortVon(ablauf) {
  const [, modul = "", was = ""] = String(ablauf || "").split("."), o = was === "qmNachfassen" ? ["fuel", "Kraftstoff"] : modul === "audit" ? (/^nk/.test(was) ? ["abweichungen", "Abweichungen"] : ["auditmappe", "Audit"]) : Object.prototype.hasOwnProperty.call(ORT, modul) ? ORT[modul] : null;
  return o && { pfad: `/${o[0]}`, name: o[1] };
}
/** Ce qu'un brouillon dit en mots. Un nom en minuscules est un mot du code (« fakt ») : la valeur seule, si elle parle ; un numéro interne ne sert pas à vérifier. */
export const inhaltVon = (entwurf) => Object.entries(entwurf || {}).map(([k, v]) => {
  const t = v == null || typeof v === "object" ? "" : String(v).trim(); if (!t || /^(id|.*_id|.*Id)$/.test(k) || /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(t)) return "";
  const wert = /^\d{4}-\d{2}(-\d{2})?$/.test(t) ? t.split("-").reverse().join(".") : t;
  return /^[A-ZÄÖÜ]/.test(k) ? `${k}: ${wert}` : typeof v !== "string" || /[_:]/.test(t) ? "" : wert;
}).filter(Boolean).join(" · ");
/** Les ordres dont personne ne sait s'ils sont faits (zwilling_auftrag_unklar_lesen). null : nicht gelesen. */
export function unklareVon(teil, gesteVon = () => null) {
  if (!teil || !Array.isArray(teil.zeilen)) return null;
  return { anzahl: teil.anzahl, zeilen: teil.zeilen.map((a) => { const g = gesteVon(a.geste), t = teile(a.ausgefuehrt_am || a.entschieden_am || a.erstellt_am); return { id: a.id, was: (g && g.text) || "Schritt ohne Beschreibung", worauf: inhaltVon(a.entwurf), wann: t ? `${t.tag.split("-").reverse().join(".")}, ${t.um} Uhr` : null, ort: ortVon(a.ablauf), auftrag: a, ...(darfEntscheiden(a) ? {} : { entscheidet: a.entscheidet || NICHT_DU }) }; }) };
}
/** Un nombre avec son mot : « 1 Fall », « 13 Fälle ». */
export const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** Un LN, un document : son lieu, son numéro et sa période, jamais son numéro interne. "" : rien à dire. */
export function dokumentWorte(d) {
  if (!d) return ""; const de = (t) => String(t || "").slice(0, 10).split("-").reverse().join("."), z = d.zeitraum || {}, nr = String(d.lnNummer || d.nummer || "").trim();
  const f = (d.felder || {}).baustelle, ort = String((f && typeof f === "object" ? f.wert : f) || "").trim();
  return [ort, nr ? `Nr. ${nr}` : "ohne Nummer", z.von ? `${de(z.von)}${z.bis && z.bis !== z.von ? ` bis ${de(z.bis)}` : ""}` : ""].filter(Boolean).join(" · ");
}
