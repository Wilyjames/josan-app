// ============================================================
//  Z2-STEUERUNG — CE QUE L'ÉCRAN DIT, calculé depuis le Steuerpult du Planspiel (lesen/pupitre.js) : aucun deuxième calcul des niveaux.
//  daten : { pult, stopp, woche, heute, verlauf, gelesenAm } (lesen.js). Une part à null = « nicht gelesen », jamais 0. PUR.
// ============================================================
import { gesteVon } from "../../../lib/vernetzung/gesten.js";   // JUMEAU-2 24.12 : un Ablauf hors du Steuerpult garde le nom de son geste, comme chez Wily
import { BEREICH_VON, BEREICH_MAX, bereichPlan, einzelPlan, stufenWahl } from "../../planspiel1215/host/pupitre/regeln.js";
import { probeBereich, probeAblauf, probeStopp } from "../../planspiel1215/host/pupitre/probe.js";
import { STOPP_BEREICHE, AUFTRAEGE_HALTEN } from "../../planspiel1215/host/pupitre/stopp.js";
import { BEREICH_NAME, REIHENFOLGE, TUT, satzVon } from "./namen.js";
import { selbstVon } from "./beginn.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { ablaufName } from "../../planspielFassung/direkt/ablaufNamen.js";
import { tagVon, datum } from "./zeit.js";

const L = (x) => (Array.isArray(x) ? x : []);
const kappt = (n) => Math.max(0, Math.min(n, BEREICH_MAX));
/** Ce que l'Ablauf fait vraiment : son niveau, borné par ses pas. null = pas lu. */
export const tutVon = (a) => (Number.isInteger(a.wirksam) ? kappt(Math.min(a.wirksam, a.deckel)) : null);
/** Tous les Bereiche, le Lohn compris (le Steuerpult le tient à part). */
const alleGruppen = (pult) => [...L(pult && pult.domaenen), ...(pult && pult.lohn && L(pult.lohn.ablaeufe).length ? [pult.lohn] : [])];
/** VITESSE (24.12., ordre du Chef) : un index par lecture du Steuerpult, fait une seule fois ; la réponse est celle de la recherche ligne à ligne (le premier trouvé). */
const INDEX = new WeakMap();
function indexVon(pult) {
  if (!pult || typeof pult !== "object") return null;
  let m = INDEX.get(pult);
  if (!m) { m = { g: new Map(), a: new Map() }; for (const g of alleGruppen(pult)) { if (!m.g.has(g.id)) m.g.set(g.id, g); for (const x of g.ablaeufe) if (!m.a.has(x.id)) m.a.set(x.id, x); } INDEX.set(pult, m); }
  return m;
}
export const gruppeVon = (pult, id) => { const m = indexVon(pult); return (m && m.g.get(id)) || null; };
export const ablaufVon = (pult, id) => { const m = indexVon(pult); return (m && m.a.get(id)) || null; };

/** Les cas de la semaine d'un Bereich ; null si la semaine n'est pas lue. */
export function faelleVon(woche, gruppe) {
  if (!woche || !Array.isArray(woche.faelle) || !gruppe) return null;
  if (gruppe.ablaeufe.length === 1) return [...(faelleJe(woche.faelle).get(gruppe.ablaeufe[0].id) || [])];   // un seul Ablauf : ses cas, rangés une fois par lecture, dans le même ordre
  const ids = new Set(gruppe.ablaeufe.map((a) => a.id));
  return woche.faelle.filter((f) => ids.has(f.ablauf));
}
const FAELLE = new WeakMap();
function faelleJe(faelle) {
  let m = FAELLE.get(faelle);
  if (!m) { m = new Map(); for (const f of faelle) { const l = m.get(f.ablauf); if (l) l.push(f); else m.set(f.ablauf, [f]); } FAELLE.set(faelle, m); }
  return m;
}
const summe = (l) => l.reduce((n, f) => n + (Number(f.n) || 0), 0);

/** Ce qu'il fait vraiment de lui-même dans un Bereich, en une phrase : « Macht 6 von 94 allein, fragt dich bei 13, schlägt 6 vor ». */
export function tutSatz(selbst, alle) {
  const t = [selbst[4] ? `macht ${selbst[4]} von ${alle} allein` : "", selbst[3] ? `fragt dich bei ${selbst[3]}${selbst[4] ? "" : ` von ${alle}`}` : "", selbst[2] ? `schlägt ${selbst[2]}${selbst[4] || selbst[3] ? "" : ` von ${alle}`} vor` : ""].filter(Boolean).join(", ");
  return t ? t[0].toUpperCase() + t.slice(1) : "Er meldet hier nur";
}
/** Une ligne par Bereich, dans l'ordre de l'écran.
 *  `wartend` : tout ce qui attend encore un Ja, comme le nombre du haut (`heute.wartet_je`), pas seulement ce qui est né cette semaine : 18 en haut faisaient 15 dessous (JUMEAU-2, 26.12.). Le jour du serveur est sans le Lohn. */
export function bereiche({ pult, stopp, woche, heute, netzMotor } = {}) {
  const jeAblauf = heute && heute.wartet_je && typeof heute.wartet_je === "object" ? heute.wartet_je : null;
  return REIHENFOLGE.map((id) => {
    const g = gruppeVon(pult, id); if (!g) return null;
    const gestoppt = !!(stopp && stopp.gelesen && stopp.gestoppt.has(id)), aus = g.wirkungAn === false;
    const selbst = { 1: 0, 2: 0, 3: 0, 4: 0 }; let ungelesen = 0, nicht = 0;
    for (const a of g.ablaeufe) { const n = selbstVon(a, pult.schluessel, aus); if (n == null) ungelesen += 1; else if (!n) nicht += 1; else selbst[n] += 1; }
    const stufe = Number.isInteger(g.autopilot) ? g.autopilot : null, eigene = g.ablaeufe.filter((a) => a.quelle && a.quelle !== "domaene" && a.quelle !== "standard").length;
    const faelle = faelleVon(woche, g), warten = faelle ? summe(faelle.filter((f) => f.status === "wartet_ja")) : null;
    const alle = jeAblauf && id !== "lohn" ? g.ablaeufe.reduce((n, a) => n + (Number(jeAblauf[a.id]) || 0), 0) : null;
    const zustand = gestoppt ? "gestoppt" : aus ? "aus" : stufe == null ? "einzeln" : "laeuft";
    const satz = gestoppt ? "Angehalten: er beginnt hier nichts Neues" : aus ? "Er meldet hier nur: das Ausführen ist für diesen Bereich ausgeschaltet"
      : ungelesen || (stufe == null && BEREICH_VON[id]) ? "nicht gelesen" : `${tutSatz(selbst, g.ablaeufe.length)}${id === "netz" && netzMotor ? ". Tages-Abläufe beginnen von selbst" : ""}`;
    return { id, name: BEREICH_NAME[id], stufe, zustand, satz, seit: gestoppt ? stopp.seit[id] : null, selbst, nicht, ungelesen, eigene, ablaeufe: g.ablaeufe.length,
      faelle: faelle ? summe(faelle) : null, wartend: alle == null ? warten : alle, aelter: alle != null && warten != null ? Math.max(0, alle - warten) : 0, einstellbar: !!BEREICH_VON[id] && stufe != null, stoppbar: STOPP_BEREICHE.includes(id) && !!(stopp && stopp.gelesen) };
  }).filter(Boolean);
}

/** Le plan d'un choix. nach 0 pour un Bereich = le vrai Stopp ; sorti d'un Stopp, un Bereich reprend son réglage gardé. */
export function planFuer({ pult, stopp }, ziel, nach) {
  if (!ziel || !Number.isInteger(nach)) return null;
  if (ziel.ablauf) { const a = ablaufVon(pult, ziel.ablauf), p = einzelPlan(a, nach); return p ? { art: "ablauf", plan: p } : null; }
  const g = gruppeVon(pult, ziel.bereich); if (!g) return null;
  const steht = !!(stopp && stopp.gestoppt.has(g.id));
  if (nach === 0) return steht || !(stopp && stopp.gelesen) || !STOPP_BEREICHE.includes(g.id) ? null : { art: "stopp", bereich: g.id };
  const p = bereichPlan(g, nach);
  return steht ? { art: "start", bereich: g.id, plan: p } : p ? { art: "bereich", plan: p } : null;
}
/** Les niveaux qu'un Ablauf peut prendre (0 … ce que ses pas permettent). */
export const wahlFuer = (pult, ablauf) => stufenWahl(ablaufVon(pult, ablauf));

/**
 * L'EFFET, avant d'enregistrer : les cas de CETTE semaine, joués avec le nouveau niveau.
 *  · Ce qui change par pas vient de la Probe du pupitre (probeBereich, probeAblauf, probeStopp) : mêmes règles que le Planspiel.
 *  · Un cas a été traité plus bas que son pas ne le permettait : une limite plus stricte le tenait, elle tient encore. Sauf si le réglage a
 *    bougé cette semaine (`umgestellt`) : alors on ne sait plus laquelle des deux raisons, et l'écran le dit.
 *  · Un Ablauf qui ne faisait que « melden » ne laisse pas de cas : son nombre n'est pas lu, il n'est jamais compté 0.
 * → { gelesen, gesamt, geaendert, gruppen: [{ von, nach, n }], ablaeufe, ungezaehlt, umgestellt, wartend } | null
 */
export function wirkung({ pult, woche, verlauf }, p) {
  if (!p) return null;
  const probe = p.art === "ablauf" ? probeAblauf(pult, p.plan) : p.art === "bereich" ? probeBereich(pult, p.plan) : p.art === "stopp" ? probeStopp(pult, p.bereich) : null;
  if (!probe) return null;
  const dom = p.bereich || (p.plan.bereiche[0] || p.plan.ablaeufe[0]).domaene, g = gruppeVon(pult, dom), aus = !!g && g.wirkungAn === false;
  const alle = faelleVon(woche, p.art === "ablauf" ? { ablaeufe: [{ id: p.plan.ablaeufe[0].id }] } : g), umgestellt = !!woche && wurdeUmgestellt(verlauf, p, dom, woche.von);
  const zeilen = new Map(aus ? [] : probe.zeilen.map((z) => [z.id, z])), zahl = new Map();
  let geaendert = 0;
  for (const f of alle || []) {
    const z = zeilen.get(f.ablauf); if (!z) continue;
    const a = ablaufVon(pult, f.ablauf), kennt = f.schritt && L(a && a.schritte).some((s) => s.id === f.schritt), s = kennt ? z.schritte.find((x) => x.id === f.schritt) : z;
    if (!s || s.nachher == null) continue;
    const nach = kappt(!umgestellt && s.vorher != null && f.stufe < s.vorher ? Math.min(s.nachher, f.stufe) : s.nachher);
    if (nach === f.stufe) continue;
    geaendert += Number(f.n) || 0; const k = `${f.stufe}>${nach}`; zahl.set(k, (zahl.get(k) || 0) + (Number(f.n) || 0));
  }
  return {
    gelesen: !!alle, gesamt: alle ? summe(alle) : null, geaendert: alle ? geaendert : null, aus, umgestellt, ablaeufe: zeilen.size,
    gruppen: [...zahl].map(([k, n]) => ({ von: +k.split(">")[0], nach: +k.split(">")[1], n })).sort((x, y) => y.n - x.n),
    ungezaehlt: [...zeilen.values()].filter((z) => z.vorher != null && z.vorher <= 1).length,
    wartend: p.art === "stopp" && alle ? summe(alle.filter((f) => ["wartet_ja", "einspruch_frist", "faellig"].includes(f.status))) : null,
  };
}
function wurdeUmgestellt(verlauf, p, dom, von) {
  const ids = p.art === "ablauf" ? [`ablauf:${p.plan.ablaeufe[0].id}`] : [], b = BEREICH_VON[dom];
  return L(verlauf).some((v) => v && tagVon(v.am) >= tagVon(von) && (ids.includes(v.ziel) || v.ziel === `bereich:${b}` || v.ziel === "bereich:global" || v.ziel === `stopp:${dom}`));
}

const f1 = (n) => (n === 1 ? "Fall" : "Fälle");
/** L'effet en phrases. La première répond à la question du Chef ; les autres disent quoi et les limites. */
export function wirkungSaetze(w) {
  if (!w) return [];
  if (w.aus) return ["Im Moment ändert das nichts: das Ausführen ist für diesen Bereich ausgeschaltet."];
  if (!w.ablaeufe) return ["Das ändert hier nichts: mehr lassen die Schritte nicht zu, oder sie sind einzeln eingestellt."];
  const s = [];
  if (!w.gelesen) s.push("Wie viele Fälle das diese Woche geändert hätte, ist gerade nicht gelesen.");
  else if (!w.gesamt) s.push("Diese Woche gab es hier noch keinen Fall, den der Zwilling bearbeitet hat.");
  else if (!w.geaendert) s.push(`Diese Woche wäre alles gleich gelaufen: ${w.gesamt === 1 ? "der eine Fall" : `alle ${w.gesamt} Fälle`}.`);
  else s.push(`Diese Woche wären ${w.geaendert} von ${w.gesamt} ${w.gesamt === 1 ? "Fall" : "Fällen"} anders gelaufen.`.replace("wären 1 ", "wäre 1 "));
  for (const g of w.gruppen) s.push(`${g.n} ${f1(g.n)}: „${TUT[g.nach]}“ statt „${TUT[g.von]}“.`);
  if (w.wartend) s.push(`${w.wartend} davon ${w.wartend === 1 ? "wartet" : "warten"} noch. ${AUFTRAEGE_HALTEN ? "Sie bleiben liegen, bis du den Bereich wieder startest." : "Der Stopp hält sie nicht auf."}`);
  if (w.ungezaehlt) s.push(`${w.ungezaehlt === 1 ? "Ein Ablauf meldet" : `${w.ungezaehlt} Abläufe melden`} bisher nur. Wie viele Fälle das waren, ist nicht gelesen.`);
  if (w.umgestellt) s.push("Hier wurde diese Woche schon umgestellt: die Zahl ist ungenau.");
  return s;
}

/** Le nom de bureau d'un Ablauf : la même table que le Planspiel et l'écran « Abläufe ». */
export const nameVon = (a) => ablaufName(a.titel, a.id);
/** Sur quoi il a agi : le nom que le serveur donne (`objekt`), sinon ce que le brouillon dit en clair. Une Kennung n'est jamais montrée. */
export function objektVon(a) {
  const e = (a && a.entwurf) || {}, w = [a && a.objekt, e.titel, e.name, e.thema, e.beschreibung].map((x) => (typeof x === "string" ? x.trim() : "")).find((x) => x && !/^[\w:-]*\d[\w:-]*$/.test(x)) || "";
  const t = [e.datum, e.tag, e.deadline].find((x) => /^\d{4}-\d{2}-\d{2}/.test(String(x || "")));
  return [w.length > 60 ? `${w.slice(0, 59)}…` : w, t ? datum(t) : ""].filter(Boolean).join(", ");
}
/** « Heute » : ce qui a été fait, ce qui attend, ce qui a été repris. null = pas lu. */
export function heuteSicht(heute, pult) {
  if (!heute || !heute.zahl) return null;
  const z = (k) => Number(heute.zahl[k]) || 0;
  return {
    getan: z("ausgefuehrt"), zurueck: z("rueckgaengig"), fehler: z("fehler"), wartet: heute.wartet_ja == null ? null : Number(heute.wartet_ja) || 0,
    liste: L(heute.liste).filter((a) => ["ausgefuehrt", "rueckgaengig", "fehler"].includes(a.status)).map((a) => {
      const ab = ablaufVon(pult, a.ablauf), s = ab && L(ab.schritte).find((x) => x.id === a.schritt);
      return { id: a.id, um: a.rueckgaengig_am || a.ausgefuehrt_am, was: (s && s.text && ablaufName(s.text, ab.id)) || (ab && nameVon(ab)) || (gesteVon(a.geste) || {}).text || "Schritt ohne Namen", objekt: objektVon(a), bereich: ab ? BEREICH_NAME[ab.domaene] : "", status: a.status, stufe: a.stufe, ja: typeof a.entschieden_name === "string" ? a.entschieden_name.trim() : "", auftrag: a };
    }),
  };
}

const VON_BEREICH = Object.fromEntries(Object.entries(BEREICH_VON).map(([d, b]) => [b, d]));
/** « Zuletzt umgestellt » : les réglages, du plus récent au plus ancien, avec le retour quand il rend EXACTEMENT la valeur d'avant. */
export function verlaufSicht(verlauf, pult) {
  if (!Array.isArray(verlauf)) return null;
  const gesehen = new Set();
  return [...verlauf].sort((a, b) => String(b.am).localeCompare(String(a.am))).map((v) => {
    const [art, ...r] = String(v.ziel || "").split(":"), id = r.join(":"), neu = !gesehen.has(v.ziel); gesehen.add(v.ziel);
    const vor = v.vorher || {}, nach = v.nachher || {}, basis = { am: v.am, grund: v.grund || "", ziel: v.ziel, wer: DROLE_LABEL[v.von_profil] || "" };
    if (art === "stopp") return { ...basis, fuer: [id], name: BEREICH_NAME[id] || id, von: vor.gestoppt ? "Angehalten" : "In Betrieb", nach: nach.gestoppt ? "Angehalten" : "In Betrieb", zurueck: neu ? { art: nach.gestoppt ? "start" : "stopp", bereich: id } : null };
    const wort = (n) => (n == null ? "wie überall" : satzVon(n)), a = art === "ablauf" ? ablaufVon(pult, id) : null, dom = VON_BEREICH[id];
    const name = art === "bereich" ? (id === "global" ? "Alle Bereiche" : BEREICH_NAME[dom] || BEREICH_NAME[id] || (id === "zentral" ? "Zentrale" : id)) : a ? nameVon(a) : null;
    if (!name) return null;   // une ligne du catalogue sans nom lisible : elle reste dans « Verlauf » des anciennes pages
    let zurueck = null, warum = "";
    if (neu && art === "ablauf") { if (Number.isInteger(vor.stufe)) zurueck = { art: "ablauf", id, titel: name, von: nach.stufe, nach: vor.stufe }; else warum = "Nicht rücknehmbar: vorher galt die Stufe des Bereichs."; }
    if (neu && art === "bereich" && dom && Number.isInteger(nach.stufe)) zurueck = { art: "bereich", domaene: dom, bereich: id, von: nach.stufe, nach: Number.isInteger(vor.stufe) ? vor.stufe : null };
    return { ...basis, fuer: [a ? a.domaene : id === "global" ? id : dom || id], name, von: art === "ablauf" && vor.stufe == null ? "wie der Bereich" : wort(vor.stufe), nach: wort(nach.stufe), zurueck, warum };
  }).filter(Boolean);
}
