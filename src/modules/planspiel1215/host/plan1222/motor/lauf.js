// ============================================================
//  PLANSPIEL 1222 · MOTOR ① — le dernier et le prochain passage du moteur : ce qu'il a fait, ce qu'il propose, ce qu'il
//  attend (Einspruch), ce qu'un garde-fou a freiné et pourquoi. PUR.
//  Sources (lues par lesen.js, aucune fonction serveur neuve) :
//   · leitung     netz_leitung_lesen    : letzter_lauf, letzter_modus, testmodus, zaehler, offen[]            (Leitung)
//   · netzVerlauf netz_zwilling_verlauf : aktionen[] (zustand, stufe, gewollt, schutz, grund, erledigt_am)     (Leitung)
//   · auftraege   zwilling_auftraege_lesen : les ordres du Zwilling (vorschlag … ausgefuehrt), einspruch_bis   (Büro)
//  Jamais affichés : entwurf, ergebnis, grund libre d'un ordre (noms ou montants possibles).
// ============================================================
import { MIN, TAG, STUNDE, NICHT_GELESEN, txt, obj, arr, ganz, zeitMs, zeitDe, uhrDe, dauerDe, mehrzahl, schutzWort, AKTION_WORT, PALIER_WORT,
  ablaufName, schrittName, istLohnAblauf, istAbwesenheit } from "./_form.js";
import { STUFEN_WORT } from "./autonomie.js";
import { ABLAUF_DOMAENE } from "../../../../../lib/vernetzung/domaenen.gen.js";

export const TAKT_MIN = 15;              // le serveur passe tous les quarts d'heure (pg_cron « */15 »)
export const UEBERFAELLIG_MIN = 60;      // au-delà : on ne promet plus de prochain passage
export const GEBREMST_TAGE = 7;
const SCHONUNG = "Schritt einer Abwesenheit";

const naechsteViertelstunde = (ms) => Math.floor(ms / (TAKT_MIN * MIN)) * TAKT_MIN * MIN + TAKT_MIN * MIN;

const domaene = (k) => (Object.prototype.hasOwnProperty.call(ABLAUF_DOMAENE, txt(k)) ? ABLAUF_DOMAENE[txt(k)] : null);
/** La paie, partout la même règle : comptée, jamais nommée. Netz : aussi le garde-fou « paie » du serveur (ses noms peuvent être chiffrés). */
export const istLohnAuftrag = (a) => istLohnAblauf(a.ablauf) || domaene(a.ablauf) === "lohn" || domaene(a.geste) === "lohn";
export const istLohnNetz = (a) => istLohnAblauf(a.ablauf_id) || a.schutz === "paie";
/** LA source de ce qui attend encore au Netz (Ja ou Einspruch), pour tous les bâtiments : la Leitung lue, sinon son Verlauf. null = non lu. */
export function offeneNetz(q = {}) {
  const L = obj(q.leitung) && !q.leitung.fehler ? arr(q.leitung.offen) : null, V = obj(q.netzVerlauf) && !q.netzVerlauf.fehler ? arr(q.netzVerlauf.aktionen) : null, l = L || V;
  if (!l) return null;
  const offen = l.filter((a) => obj(a) && a.simuliert !== true && (a.zustand === "vorgeschlagen" || a.zustand === "wartet"));
  return { liste: offen.filter((a) => !istLohnNetz(a)), lohn: offen.filter(istLohnNetz).length, ausLeitung: !!L };
}

export function netzTitel(a, q) {
  const wohin = a.aktion === "erinnern" && PALIER_WORT[a.palier] ? ` (${PALIER_WORT[a.palier]})` : "";
  return `${AKTION_WORT[a.aktion] || "Aktion"}${wohin} · ${ablaufName(a.ablauf_id, q)}${ganz(a.nr) ? ` · Schritt ${a.nr}` : ""}`;
}
export function auftragTitel(a, q) {
  if (istAbwesenheit(a.ablauf, a.schritt, a.geste)) return SCHONUNG;
  const s = schrittName(a.ablauf, a.schritt), n = txt(a.ablauf) ? ablaufName(a.ablauf, q) : null;
  return s && n && s !== n ? `${s} · ${n}` : s || n || "Auftrag des Zwillings";
}
const zeile = (o) => ({ id: o.id, von: o.von, titel: o.titel, ablauf: txt(o.ablauf) || null, stufe: ganz(o.stufe), zeit: o.zeit ?? null, zeitText: o.zeit == null ? NICHT_GELESEN : zeitDe(o.zeit), ...o.mehr });

const stufeWort = (n) => (STUFEN_WORT[n] ? STUFEN_WORT[n].name : NICHT_GELESEN);
/** Pourquoi un geste du Netz n'est pas parti ; null = rien ne l'a freiné. */
export function bremse(a) {
  if (!obj(a) || a.simuliert === true) return null;
  if (txt(a.schutz) && (a.gewollt == null ? a.stufe < 3 : a.gewollt > a.stufe)) {
    return { art: "schutz", wort: `Schutz: ${schutzWort(a.schutz)}`, text: `Schutz: ${schutzWort(a.schutz)}. Der Motor bleibt bei „${stufeWort(a.stufe)}“${ganz(a.gewollt) != null ? ` statt „${stufeWort(a.gewollt)}“` : ""}.` };
  }
  if (a.zustand === "kein_empfaenger") {
    return a.grund === "ohne_glocke" ? { art: "empfaenger", wort: "Glocke nicht zugestellt", text: "Die Glocke konnte nicht zugestellt werden. Der Motor versucht es wieder." }
      : { art: "empfaenger", wort: "niemand zuständig", text: "Für diesen Schritt war an dem Tag niemand zuständig oder erreichbar." };
  }
  return null;
}

/** @returns le passage du moteur ; voir l'en-tête. `q` = { leitung, netzVerlauf, auftraege, modelle, elemente } */
export function laufModell(q = {}, { jetzt } = {}) {
  const L = obj(q.leitung) && !q.leitung.fehler ? q.leitung : null;
  const V = obj(q.netzVerlauf) && !q.netzVerlauf.fehler ? arr(q.netzVerlauf.aktionen) : null;
  const A = arr(q.auftraege);
  const nichtGelesen = [];
  if (!L) nichtGelesen.push({ id: "leitung", text: "Letzter Durchgang des Motors" });
  if (!V) nichtGelesen.push({ id: "netzVerlauf", text: "Verlauf des Motors" });
  if (!A) nichtGelesen.push({ id: "auftraege", text: "Aufträge des Zwillings" });

  // le dernier et le prochain passage
  const t = L ? zeitMs(L.letzter_lauf) : null;
  const test = L && typeof L.testmodus === "boolean" ? L.testmodus : null;
  const ueberfaellig = t == null ? null : jetzt - t > UEBERFAELLIG_MIN * MIN;
  const letzter = t == null ? null : { zeit: t, zeitText: zeitDe(t), vor: dauerDe(jetzt - t), modus: L.letzter_modus === "test" ? "test" : L.letzter_modus === "echt" ? "echt" : null, ueberfaellig };
  const naechster = t == null || ueberfaellig ? null : { zeit: naechsteViertelstunde(jetzt), geschaetzt: true, herkunft: `Takt: alle ${TAKT_MIN} Minuten` };
  if (naechster) { naechster.zeitText = `${uhrDe(naechster.zeit)} Uhr`; naechster.in = dauerDe(naechster.zeit - jetzt); }

  // les ordres du Zwilling, sans la paie (elle reste manuelle : comptée, jamais nommée)
  const auftraege = A ? A.filter((a) => obj(a) && txt(a.id)) : [];
  const lohn = auftraege.filter(istLohnAuftrag).length;
  const mein = auftraege.filter((a) => !istLohnAuftrag(a));
  const ausAuftrag = (a, zeit, mehr = {}) => zeile({ id: `auftrag:${a.id}`, von: "zwilling", titel: auftragTitel(a, q), ablauf: a.ablauf, stufe: a.stufe, zeit, mehr });
  const ausNetz = (a, zeit, mehr = {}) => zeile({ id: `netz:${a.ref || a.id}`, von: "netz", titel: netzTitel(a, q), ablauf: a.ablauf_id, stufe: a.stufe, zeit, mehr });
  const neu = (a, b) => (b.zeit ?? 0) - (a.zeit ?? 0) || a.id.localeCompare(b.id);   // garde:null-ok tri seulement

  // fait : les dernières 24 h ; `imLauf` = pendant le dernier passage (le quart d'heure qui y mène)
  const getan = [];
  for (const a of V || []) { const z = zeitMs(a.erledigt_am); if (a.zustand === "ausgefuehrt" && a.durch_motor === true && !a.simuliert && z != null && z <= jetzt && jetzt - z <= TAG) getan.push(ausNetz(a, z, { imLauf: t != null && z > t - TAKT_MIN * MIN && z <= t + TAKT_MIN * MIN })); }
  for (const a of mein) { const z = zeitMs(a.ausgefuehrt_am); if (a.status === "ausgefuehrt" && z != null && z <= jetzt && jetzt - z <= TAG) getan.push(ausAuftrag(a, z, { imLauf: false })); }

  // propose, attend un Ja, attend la fin du délai d'Einspruch : les gestes ouverts du Netz (Leitung lue, sinon son Verlauf)
  const offenNetz = (offeneNetz(q) || { liste: [] }).liste;
  // `einspruch` : la Frist court ENCORE (fin strictement à venir ; à la fin exacte le serveur la tient pour passée) ; `vorbei` : passée ou non lue, pas encore exécuté
  const schlaegtVor = [], einspruch = [], vorbei = [], legen = (x) => (x.rest ? einspruch : vorbei).push(x);
  const frist = (z) => ({ bis: z, bisText: z == null ? NICHT_GELESEN : zeitDe(z), rest: z == null ? null : z > jetzt ? dauerDe(z - jetzt) : null, abgelaufen: z == null ? null : z <= jetzt });
  for (const a of offenNetz) {
    if (a.zustand === "vorgeschlagen") schlaegtVor.push(ausNetz(a, zeitMs(a.erstellt_am), { braucht: "dein Ja", schutz: txt(a.schutz) ? schutzWort(a.schutz) : null }));
    if (a.zustand === "wartet") legen(ausNetz(a, zeitMs(a.erstellt_am), frist(zeitMs(a.faellig_ab))));
  }
  for (const a of mein) {
    if (a.status === "vorschlag" || a.status === "wartet_ja") schlaegtVor.push(ausAuftrag(a, zeitMs(a.erstellt_am), { braucht: a.status === "vorschlag" ? "deine Auswahl" : "dein Ja", schutz: null }));
    if (a.status === "einspruch_frist") legen(ausAuftrag(a, zeitMs(a.erstellt_am), frist(zeitMs(a.einspruch_bis))));
    if (a.status === "faellig") vorbei.push(ausAuftrag(a, zeitMs(a.erstellt_am), { ...frist(zeitMs(a.einspruch_bis)), rest: null, abgelaufen: true }));
  }

  // freiné : les 7 derniers jours, regroupé par Ablauf et par raison
  const gruppen = new Map();
  const dazu = (k, o, z) => { const g = gruppen.get(k) || { ...o, n: 0, zeit: null }; g.n += 1; if (z != null && (g.zeit == null || z > g.zeit)) g.zeit = z; gruppen.set(k, g); };
  for (const a of V || []) {
    const z = zeitMs(a.erstellt_am), b = bremse(a);
    if (b && z != null && z <= jetzt && jetzt - z <= GEBREMST_TAGE * TAG) dazu(`netz|${a.ablauf_id}|${b.text}`, { id: `bremse:netz:${a.ablauf_id}:${b.wort}`, titel: ablaufName(a.ablauf_id, q), ablauf: txt(a.ablauf_id), art: b.art, wort: b.wort, warum: b.text }, z);
  }
  for (const a of mein) {
    const z = zeitMs(a.ausgefuehrt_am) ?? zeitMs(a.erstellt_am);
    if (a.status === "fehler" && z != null && z <= jetzt && jetzt - z <= GEBREMST_TAGE * TAG) dazu(`auftrag|${a.ablauf}|fehler`, { id: `bremse:auftrag:${txt(a.ablauf)}`, titel: auftragTitel(a, q), ablauf: txt(a.ablauf) || null, art: "fehler", wort: "Ausführung fehlgeschlagen", warum: "Der Zwilling hat es versucht. Die Ausführung ist fehlgeschlagen, nichts wurde als erledigt gezählt." }, z);
  }
  const gebremst = [...gruppen.values()].map((g) => ({ ...g, zeitText: zeitDe(g.zeit) })).sort((a, b) => b.n - a.n || neu(a, b));

  const zaehl = L && obj(L.zaehler) ? L.zaehler : null;
  const eineQuelle = !!(V || A), offenQuelle = !!((L && arr(L.offen)) || V || A);
  const nie = !!L && L.letzter_lauf === null;   // lu, et aucun passage noté
  const satz = nie ? "Noch kein Durchgang aufgezeichnet." : t == null ? "Letzter Durchgang: nicht gelesen."
    : ueberfaellig ? `Seit ${dauerDe(jetzt - t)} kein Durchgang. Letzter: ${zeitDe(t)}.`
      : `Letzter Durchgang vor ${dauerDe(jetzt - t)}, nächster um ${naechster.zeitText}.`;
  return {
    letzter, nie, naechster, testmodus: test, satz,
    imLauf: t == null || !V ? null : getan.filter((x) => x.imLauf).length,
    vorgeschlagenImLauf: zaehl ? ganz(zaehl.vorgeschlagen) : null, glockenImLauf: zaehl ? ganz(zaehl.glocken) : null,
    getan: eineQuelle ? getan.sort(neu) : null,
    schlaegtVor: offenQuelle ? schlaegtVor.sort(neu) : null,
    einspruch: offenQuelle ? einspruch.sort((a, b) => (a.bis ?? Infinity) - (b.bis ?? Infinity) || a.id.localeCompare(b.id)) : null,
    vorbei: offenQuelle ? vorbei.sort((a, b) => (a.bis ?? Infinity) - (b.bis ?? Infinity) || a.id.localeCompare(b.id)) : null,
    gebremst: eineQuelle ? gebremst : null,
    lohnManuell: A ? lohn : null, unvollstaendig: nichtGelesen.length > 0, nichtGelesen,
    fenster: { getanStunden: TAG / STUNDE, gebremstTage: GEBREMST_TAGE },
    ueberschrift: getan.length || !eineQuelle ? null : `In den letzten 24 Stunden hat der Zwilling ${mehrzahl(0, "Aktion", "Aktionen")} selbst ausgeführt.`,
  };
}
