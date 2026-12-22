// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — QU'EST-CE QUI VIENT DE CHANGER ? PUR (l'heure est passée par l'appelant).
//  Un mouvement sur la carte n'existe que pour un FAIT nouveau de cette liste : relu → rien ; reçu deux fois → une fois ; première
//  lecture → rien (on ouvre, rien n'arrive). Deux sources, déjà lues par la ville :
//   · les Vorgänge (ablaeufe/, `punkte`) : gestartet, weiter, angehalten, geht weiter, beendet, Frist geändert ;
//   · le journal de l'app (app.fluss.betrieb.ereignisse, 7 jours) : chaque entrée a l'heure du fait. Ses lignes « Vorgang geöffnet /
//     erledigt » du moteur redisent les Vorgänge : écartées, un fait ne passe pas deux fois.
//  form (ce que le trait raconte) : weiter = passe à quelqu'un · start · schranke = arrêté · uhr = attend · frei = la porte s'ouvre ·
//   ende = fermé, avec sa preuve · korrektur = ancienne → nouvelle valeur · brief = envoyé à · antwort = réponse · hand = le Zwilling a agi
// ============================================================
import { datumText } from "../ablaeufe/worte.js";
import { ereignisse } from "../ablaeufe/ereignisse.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const UHR = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const TAG = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" });
export const uhrText = (ms) => UHR.format(new Date(ms));
/** « 11:42 Uhr », ou « 21.12.2026, 11:42 Uhr » si ce n'est pas aujourd'hui. */
export const zeitText = (ms, jetzt) => (TAG.format(new Date(ms)) === TAG.format(new Date(jetzt)) ? `${uhrText(ms)} Uhr` : `${TAG.format(new Date(ms))}, ${uhrText(ms)} Uhr`);

export const NACHTRAG_MS = 10 * 60000;   // un fait plus vieux que cela à son arrivée : « nachgetragen »
const haus = (p) => (p && p.schritt.profile.find((x) => x !== "lohn")) || null;
const quelle = (p) => (p.kettenCode ? "ketten" : "dossiers");

export const speicherNeu = () => ({ da: new Map(), weg: new Map(), gelesen: new Set(), journal: null, nr: 0, letzt: new Map(), fort: new Map() });
export const ENDE_MS = 8000;   // deux lectures peuvent se croiser, l'ancienne arrive après la nouvelle : une fin n'est dite que si elle tient
export const NACHLESEN_MS = 15000;   // Vorgang et tâche sont deux lectures : l'une peut arriver une lecture après l'autre

/** Les Vorgänge lus maintenant contre ceux qu'on connaissait. Change `sp`. `lesung` = { dossiers, ketten } : quelle source est lue. */
export function ausVorgaengen(sp, punkte, { jetzt, lesung = { dossiers: true, ketten: true } }) {
  if (!Array.isArray(punkte)) return [];
  const aus = [];
  for (const q of ["dossiers", "ketten"]) {
    if (!lesung[q]) continue;
    const alt = [...sp.da.values()].filter((p) => quelle(p) === q), erst = !sp.gelesen.has(q);
    // une étape qui recule juste après avoir avancé : la lecture d'avant, arrivée en retard → on garde ce qu'on savait
    const neu = punkte.filter((p) => quelle(p) === q && !p.lohn).map((p) => { const l = sp.letzt.get(p.id), v = sp.da.get(p.id); return l && v && p.schritt.nr < l.nr && jetzt - l.fakt.gesehen < NACHLESEN_MS ? v : p; });
    const hier = new Set(neu.map((p) => p.id));
    for (const p of neu) sp.fort.delete(p.id);
    if (!erst) for (const p of alt) if (!hier.has(p.id)) { if (!sp.fort.has(p.id)) sp.fort.set(p.id, jetzt); if (jetzt - sp.fort.get(p.id) < ENDE_MS) neu.push(p); else sp.fort.delete(p.id); }
    sp.gelesen.add(q);
    if (!erst) {
      const je = new Map(neu.map((p) => [p.id, p])), vor = new Map(alt.map((p) => [p.id, p]));
      for (const e of ereignisse(alt, neu)) {
        const p = je.get(e.id) || null, v = vor.get(e.id) || null, w = sp.weg.get(e.id);
        if (e.art === "neu" && w && w.schritt.nr === p.schritt.nr) continue;   // disparu d'une lecture puis revenu tel quel : ce n'est pas un départ
        if (e.art === "frei" || e.art === "weiter" || (e.art === "haengt" && !p.alarm)) {   // la suite de la même lecture : le fait déjà montré est complété, pas un deuxième
          const l = sp.letzt.get(e.id); if (l && (l.nr === p.schritt.nr || l.fakt.form === "start") && jetzt - l.fakt.gesehen < NACHLESEN_MS) { l.nr = p.schritt.nr; Object.assign(l.fakt, { schritt: p.schritt.nr, zustand: p.zustand, grund: grund(l.fakt.form, p, v, l.grund), text: l.fakt.form === "weiter" ? `${p.name}: weiter an ${p.traeger.name}` : l.fakt.form === "start" ? `${p.name}: gestartet, jetzt bei ${p.traeger.name}` : l.fakt.text }); sp.ergaenzt = true; continue; }
        }
        const form = { neu: "start", weiter: "weiter", frei: "frei", fertig: "ende" }[e.art] || (p.motive[0].key === "wartet_fakt" || p.motive[0].key === "verspaetet" ? "uhr" : "schranke");
        const neuF = fakt(sp, { form, vorgang: e.id, name: e.name, schritt: p ? p.schritt.nr : null, von: v ? haus(v) : null, nach: p ? haus(p) : null, zustand: p ? p.zustand : "gruen", kritisch: !!(p || v).alarm, zeit: null, jetzt,
          text: e.text, grund: grund(form, p, v), bereich: "ablauf" });
        aus.push(neuF); if (p && (form === "start" || form === "weiter")) sp.letzt.set(e.id, { fakt: neuF, nr: p.schritt.nr, grund: neuF.grund }); else sp.letzt.delete(e.id);
      }
      for (const p of neu) {
        const v = vor.get(p.id); if (!v || v.schritt.nr !== p.schritt.nr || !v.frist.tag || !p.frist.tag || v.frist.tag === p.frist.tag) continue;
        aus.push(fakt(sp, { form: "korrektur", vorgang: p.id, name: p.name, von: null, nach: haus(p), zustand: p.zustand, kritisch: !!p.alarm, zeit: null, jetzt, text: `${p.name}: Frist geändert`, grund: `Vorher ${datumText(v.frist.tag)}, jetzt ${datumText(p.frist.tag)}.`, bereich: "ablauf" }));
      }
    }
    const da = new Set(neu.map((p) => p.id));
    for (const p of alt) if (!da.has(p.id)) { sp.da.delete(p.id); sp.weg.set(p.id, p); }
    for (const p of neu) { sp.da.set(p.id, p); sp.weg.delete(p.id); }
  }
  return aus;
}
function grund(form, p, v, ruhig = null) {
  if (form === "ende") return `Letzter Schritt: ${v.schritt.titel}. Fertig, wenn: ${v.schritt.ende.text}.`;
  if (p && p.motive.length) return p.motive.map((m) => m.text).join(" ");
  if (form === "weiter" && ruhig && v.schritt.nr === p.schritt.nr) return `Der Schritt davor ist fertig. Jetzt: ${p.schritt.titel}.`;
  if (form === "weiter" && v) return `Schritt ${v.schritt.nr} ist fertig: ${v.schritt.titel}.`;
  if (form === "start") return `Offen ist Schritt ${p.schritt.position}: ${p.schritt.titel}.`;
  return "Nichts hält den Schritt mehr auf.";
}

const DOPPELT = new Set(["Vorgang geöffnet", "Vorgang erledigt"]);
const formVon = (e) => (e.wort === "Aktion ausgeführt" ? "hand" : /bestätigt|abgelehnt|angenommen|zugesagt|abgesagt|freigegeben|unterschrieben/i.test(e.wort) ? "antwort" : /korrig|geändert|berichtigt/i.test(e.wort) ? "korrektur" : "brief");
/** Les entrées du journal arrivées depuis la lecture d'avant. `betrieb` = app.fluss.betrieb ; pas lu → [] et on retient qu'on n'a rien lu. */
export function ausJournal(sp, betrieb, { jetzt }) {
  if (!betrieb || betrieb.gelesen !== true || betrieb.liest) return [];
  const satz = new Map(liste(betrieb.zeilen).map((z) => [z.k, z])), zahl = new Map(), alle = [];
  for (const e of liste(betrieb.ereignisse)) {
    if (DOPPELT.has(e.wort)) continue;
    const k0 = `${e.t}|${e.zeile}|${e.wort}`, n = (zahl.get(k0) || 0) + 1; zahl.set(k0, n); alle.push([`${k0}|${n}`, e]);
  }
  const erst = !sp.journal, neu = erst ? [] : alle.filter(([k]) => !sp.journal.has(k));
  if (erst) sp.journal = new Set();
  for (const [k] of alle) sp.journal.add(k);
  return neu.map(([, e]) => { const z = satz.get(e.zeile) || {}, form = formVon(e);
    return fakt(sp, { form, vorgang: null, name: e.wort, von: e.von, nach: e.nach, zustand: "gruen", kritisch: false, zeit: e.t, jetzt, text: form === "hand" ? "Der Zwilling hat eine Aktion ausgeführt" : e.wort, grund: z.bereichName ? `Eintrag im Verlauf der App, Bereich ${z.bereichName}.` : "Eintrag im Verlauf der App.", bereich: e.bereich, view: z.view || null }); });
}

function fakt(sp, d) {
  sp.nr += 1;
  const spaet = d.zeit != null && d.jetzt - d.zeit > NACHTRAG_MS;
  return { ...d, id: `f${sp.nr}`, gesehen: d.jetzt, nachgetragen: spaet, wann: d.zeit != null ? `${zeitText(d.zeit, d.jetzt)}${spaet ? ", nachgetragen" : ""}` : `erkannt um ${uhrText(d.jetzt)} Uhr` };
}

export const MAX_EINZELN = 3;
/**
 * Beaucoup de faits d'un coup : les urgences une par une et d'abord ; le reste un par un jusqu'à MAX_EINZELN, sinon regroupé par cause
 * (même forme, même texte, même destination). La somme des `anzahl` est toujours le nombre exact de faits.
 */
export function buendeln(fakten) {
  const einzeln = (f) => ({ ...f, anzahl: 1, teile: [f] });
  const dringend = fakten.filter((f) => f.kritisch), rest = fakten.filter((f) => !f.kritisch);
  if (rest.length <= MAX_EINZELN) return [...dringend, ...rest].map(einzeln);
  const je = new Map();
  for (const f of rest) { const k = f.vorgang ? `${f.form}|${f.nach}` : `${f.form}|${f.nach}|${f.text}`; if (!je.has(k)) je.set(k, []); je.get(k).push(f); }
  const RANG = { schranke: 0, uhr: 1, korrektur: 2, antwort: 3, hand: 4 };
  const g = [...je.values()].map((l) => (l.length === 1 ? einzeln(l[0]) : { ...l[l.length - 1], id: `b${l[0].id}`, anzahl: l.length, teile: l, text: `${l.length} × ${l[0].vorgang ? GRUPPE[l[0].form] : l[0].text}`, vorgang: null }));
  return [...dringend.map(einzeln), ...g.sort((a, b) => (RANG[a.form] ?? 9) - (RANG[b.form] ?? 9) || b.anzahl - a.anzahl)];
}
const GRUPPE = { start: "Ablauf gestartet", weiter: "Schritt weitergegeben", schranke: "Ablauf angehalten", uhr: "Ablauf in Verzug", frei: "Ablauf geht weiter", ende: "Ablauf beendet", korrektur: "Frist geändert" };

const FARBE = { gruen: "ok", orange: "zb", rot: "eng" };
/** Un paquet dans la forme que la ville sait déjà dessiner (PL.karte.fakt) : d'où, vers où, une étiquette courte avec l'heure. `ort` = PL.flussOrt. */
export function signal(f, ort = null) {
  const o = (b) => (b && ort ? ort(b) : null), von = o(f.von), nach = f.form === "ende" ? "org.gedaechtnis" : o(f.nach) || von || "netz";   // personne ne porte l'étape : le réseau, comme les petits trains
  const kern = f.anzahl > 1 || !f.vorgang ? f.text : `${f.name} · ${f.form === "ende" ? "beendet" : f.form === "korrektur" ? "Frist geändert" : f.form === "schranke" || f.form === "uhr" ? (f.form === "uhr" ? "in Verzug" : "angehalten") : f.form === "frei" ? "geht weiter" : `Schritt ${f.schritt}`}`;
  return { leben: true, id: f.id, vonOrt: von || (f.form === "start" ? "org.haende" : nach), nachOrt: nach, z: { zustand: FARBE[f.zustand] || "ok" }, text: `${kern} · ${f.wann}` };
}
