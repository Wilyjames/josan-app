// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · V1 ET V5 (ZWILLING-SMART-2, 25.12.2026 ; DOSSIER-SMART-1225.md). PUR.
//  V1 « Déjà résolu, il ne manque que l'appui » : la meilleure solution et deux autres, chacune avec son effet réel (« Samstag besetzt · Fahrt und Bett dabei · 1 Person informiert »).
//  V5 « Ce que coûte l'attente » : jusqu'à quand la solution reste possible. Trois faits seulement, lus dans l'app : la Schicht commence, la voiture part, le lit de cette nuit ne se réserve plus d'ici.
//  Pas de donnée : null, et l'écran se tait. Aucune limite inventée.
// ============================================================
import { berlinInstant, berlinTag, berlinTageDiff, berlinTagPlus, DAYS } from "../dates.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`), einmal = (l) => [...new Set(l)];
/** Un moment de Berlin : le jour, et l'heure « 05:30 ». → ISO | "" */
export function momentVon(iso, zeit = "00:00") { const d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(txt(iso)), z = /^(\d{1,2}):(\d\d)/.exec(txt(zeit)); if (!d || !z) return ""; const t = berlinInstant(+d[1], +d[2], +d[3], +z[1], +z[2]); return t instanceof Date && !Number.isNaN(t.getTime()) ? t.toISOString() : ""; }
/** « heute », « morgen », « Samstag », puis « 09.01. » */
export function tagWort(iso, jetzt) { const n = berlinTageDiff(berlinTag(jetzt), `${iso}T12:00:00Z`); return n === 0 ? "heute" : n === 1 ? "morgen" : n > 1 && n < 7 ? DAYS[(new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7] : `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`; }

const DABEI = { fahrgemeinschaft: "Fahrt", unterkunft: "Bett", fuhrpark: "Fahrzeug" };
/**
 * L'effet d'une solution « une personne vient », en trois morceaux. `folgen` : les phrases déjà montrées, pour ce que le moteur confie à un service. @param wege [{ namen, schichten: [id], tage: { [id]: iso }, rest, begleit, fahrzeug }] : un chemin par chose choisie
 * @param ziel combien de Schichten sont ouvertes, quand on le sait
 */
export function effektVon(wege, { jetzt = new Date(), ziel = 0 } = {}) {
  const l = L(wege).filter(Boolean); if (!l.length) return ""; const tage = Object.assign({}, ...l.map((w) => w.tage || {})), ids = einmal(l.flatMap((w) => L(w.schichten))), rest = l.reduce((a, w) => a + (w.rest || 0), 0), voll = Math.max(0, ids.length - rest), alle = Math.max(ziel, ids.length);
  const namen = einmal(l.flatMap((w) => L(w.namen))), b = l.flatMap((w) => L(w.begleit)), gut = einmal(b.filter((x) => !x.nurAufgabe && x.wort).map((x) => DABEI[x.profil])).filter(Boolean), weiter = einmal([...b.filter((x) => x.nurAufgabe).map((x) => DABEI[x.profil]), ...l.flatMap((w) => L(w.folgen)).flatMap((f) => { const m = /^(.+): Aufgabe an die Abteilung$/.exec(f); return m ? m[1].split(" und ") : /^Fahrzeug und Unterkunft bleiben/.test(f) ? ["Fahrzeug", "Bett"] : []; })]).filter((x) => x && !gut.includes(x));
  if (l.some((w) => w.fahrzeug) && !gut.includes("Fahrzeug")) gut.push("Fahrzeug"); const tag = ids.length === 1 && tage[ids[0]] ? tagWort(tage[ids[0]], jetzt) : "";
  const wort = alle === 1 ? (voll ? `${tag ? tag[0].toUpperCase() + tag.slice(1) : "Schicht"} besetzt` : `${tag ? tag[0].toUpperCase() + tag.slice(1) : "Schicht"}: danach fehlt noch jemand`) : voll === alle ? `${alle} Schichten besetzt` : `${voll} von ${alle} Schichten besetzt`;
  return [wort, gut.length ? `${und(gut)} dabei` : "", weiter.length ? `${und(weiter)} als Aufgabe` : "", namen.length ? `${namen.length} ${namen.length === 1 ? "Person" : "Personen"} informiert` : ""].filter(Boolean).join(" · ");
}

/** La limite la plus proche encore devant nous. @param punkte [{ am: ISO, warum }] → { am, warum } | null */
export function fristAus(punkte, jetzt = new Date()) { const t = new Date(jetzt).getTime(), l = L(punkte).filter((p) => p && p.am && p.warum && Date.parse(p.am) > t).sort((a, b) => Date.parse(a.am) - Date.parse(b.am)); return l.length ? { am: l[0].am, warum: l[0].warum } : null; }
const NUR_TAG = /^\d{4}-\d\d-\d\d$/, ARBEIT = /^An dem Tag beginnt die Arbeit/u;
/** Die Stadt schreibt immer eine Uhrzeit dazu. Aus einem bloßen Tag wird darum der wahre Zeitpunkt : der Beginn der frühesten Schicht dieses Tages, wenn die Machbarkeit ihn gelesen hat ; sonst Mitternacht in Berlin (bei Arbeit der Anfang des Tages, bei « bis dahin gilt … » sein Ende). */
export function fristGenau(frist, machbar = null) {
  if (!frist || !frist.am) return frist || null; const arbeit = ARBEIT.test(txt(frist.warum)), tag = NUR_TAG.test(txt(frist.am)) ? frist.am : arbeit ? berlinTag(new Date(frist.am)) : ""; if (!tag) return frist;
  if (arbeit) { const l = Object.values((machbar && machbar.je) || {}).filter((x) => x.iso === tag).map((x) => ({ am: momentVon(tag, txt(x.uhrzeit).split(/[-–]/)[0]), ort: txt(x.ort) })).filter((x) => x.am).sort((a, b) => Date.parse(a.am) - Date.parse(b.am)); if (l.length) return { am: l[0].am, warum: `danach hat die Schicht${l[0].ort ? ` ${l[0].ort}` : ""} schon begonnen` }; }
  const am = momentVon(arbeit ? tag : berlinTagPlus(tag, 1)); return am ? { ...frist, am } : frist;
}
/** « Nur bis heute 18:00: danach beginnt die Schicht. » ; plus de limite, ou elle est passée : "" */
export function fristText(frist, jetzt = new Date()) {
  if (frist && NUR_TAG.test(txt(frist.am))) return frist.warum && frist.am >= berlinTag(new Date(jetzt)) ? `Nur bis ${tagWort(frist.am, jetzt)}: ${frist.warum.replace(/\.$/, "")}.` : "";   // nur ein Tag : keine erfundene Uhrzeit (« 01:00 » war Mitternacht in London)
  if (!frist || !frist.am || !frist.warum || !(Date.parse(frist.am) > new Date(jetzt).getTime())) return ""; const d = new Date(frist.am), zeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  const nacht = zeit === "00:00", tag = berlinTag(nacht ? new Date(d.getTime() - 60000) : d); return `Nur bis ${tagWort(tag, jetzt)} ${nacht ? "24:00" : zeit}: ${frist.warum.replace(/\.$/, "")}.`;
}
/** Ce que le registre montre → les solutions du dossier : la meilleure, et deux autres. « Aufgabe an … » seulement quand il n'y a rien de mieux à côté. @param knoepfe [KNOPF] ; effekt : { [id]: texte } */
export function loesungenAus(knoepfe, effekt = {}) {
  const l = L(knoepfe).filter((k) => k && k.id), erste = l.find((k) => k.haupt) || l[0]; if (!erste) return []; const aufgabe = (k) => /^aufgabe-/.test(k.id), rest = l.filter((k) => k !== erste), andere = [...rest.filter((k) => !aufgabe(k)), ...rest.filter(aufgabe)].slice(0, 2);
  return [erste, ...andere].map((k, i) => ({ id: k.id, knopf: k.knopf, wirkung: effekt[k.id] || k.wirkung, beste: i === 0 }));
}
