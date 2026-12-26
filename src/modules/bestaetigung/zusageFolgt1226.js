// ============================================================
//  26.12.2026 · JUMEAU-2 — UNE ZUSAGE NE SE PERD PLUS QUAND LE PLAN BOUGE, ET QUI SORT DU PLAN L'APPREND.
//
//  La Zusage est rangée sous la PLACE (`b<Kasten>:t<Tag>:p<Zeile>`). Une personne glissée d'une ligne à l'autre, un
//  Kasten refait : elle est au même endroit, le même jour, à la même heure, et son oui a disparu, donc sa paie aussi.
//  Et seul le retrait à la main envoyait l'avis « nicht mehr eingeplant ».
//  Ici on compare les Zusagen de la semaine au plan du moment, quel que soit le geste qui l'a changé :
//   · `folgt` : même personne, même jour, même heure, même Baustelle, place neuve sans réponse → le oui suit ;
//   · `weg`   : la personne ne travaille plus du tout ce jour-là, le jour n'est pas passé, aucun avis reçu → avis ;
//   · sinon (elle est ailleurs ce jour-là) : « Plan senden » lui redemande, comme aujourd'hui. Rien de plus.
//  L'avis part AVEC « Plan senden » (ordre du Chef du 24.10. : planifier est silencieux), jamais avant.
//
//  Clé `planung:zusage_folgt_1226`, AUS par défaut. Fiche : docs/schalter/planung-zusage-folgt-1226.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";
import { DAYS_S, dayDate, heuteIso, isoDay } from "../../lib/dates.js";
import { normZeit } from "../../lib/schichtNorm.js";
import { tt } from "../../i18n.js";
import { eintragDerSchicht, entzugMeldung, schichtOrt, zieleImKasten } from "../../lib/planung/bestaetigteSchichtSchutz.js";

export const ZUSAGE_FOLGT_SCHALTER = "planung:zusage_folgt_1226";
const forciert = new Map();
export function zusageFolgtAn() {
  if (forciert.has(ZUSAGE_FOLGT_SCHALTER)) return forciert.get(ZUSAGE_FOLGT_SCHALTER);
  try { return schalterAn(ZUSAGE_FOLGT_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function zusageFolgtSetzen(an) { if (an == null) forciert.delete(ZUSAGE_FOLGT_SCHALTER); else forciert.set(ZUSAGE_FOLGT_SCHALTER, !!an); }

const PLATZ = /^b(\d+):t([0-6])(?::p(\d+))?$/;
const AVIS = ["schicht_entfernt", "baustelle_storniert"];

/** Qui est derrière la clé de semaine : son maId, sinon son nom. Deux fiches du même nom : on ne devine pas (`maId` vide). */
function werHinter(suffix, mitarbeiter) {
  const liste = mitarbeiter || [], perId = liste.find((m) => m && clean(m.id) === suffix);
  if (perId) return { name: clean(perId.name), maId: clean(perId.id) };
  const n = liste.filter((m) => m && namensSchluessel(m.name) === namensSchluessel(suffix));
  return { name: clean((n[0] || {}).name) || suffix, maId: n.length === 1 ? clean(n[0].id) : "" };
}
const dieselbe = (p, wer) => (p.maId && wer.maId ? p.maId === wer.maId : gleicherName(p.name, wer.name));

/** Pur. { folgt: [{ wk, von, nach, name, d, ort }], weg: [{ name, maId, bi, pi, d, ort, am }] } */
export function zusagenAbgleich({ week, conf2, mitarbeiter = [], heute = heuteIso() }) {
  const aus = { folgt: [], weg: [] };
  if (!week || !week.tag || !conf2 || typeof conf2 !== "object") return aus;
  const praefix = `${week.tag}_`, zellen = (week.blocks || []).flatMap((_, bi) => zieleImKasten({ week, bi })), belegt = new Set(), gesagt = new Set();
  for (const wk of Object.keys(conf2)) {
    const sch = wk.startsWith(praefix) && conf2[wk] && conf2[wk].schichten;
    if (!sch || typeof sch !== "object") continue;
    const wer = werHinter(wk.slice(praefix.length), mitarbeiter), ihre = zellen.filter((z) => dieselbe(z.person, wer));
    for (const [von, e] of Object.entries(sch)) {
      const m = PLATZ.exec(von);
      if (!m || !e || e.st !== "bestaetigt" || !e.snap) continue;
      const bi = +m[1], d = +m[2], pi = m[3] == null ? null : +m[3], amTag = ihre.filter((z) => z.d === d);
      if (amTag.some((z) => z.bi === bi && (pi == null || z.pi === pi))) continue;   // sa place est toujours à elle
      const ort = schichtOrt({ week, bi, d, eintrag: e });
      if (e.snap.d && clean(e.snap.d) !== isoDay(dayDate(week.monday, d))) continue;           // une réponse d'un autre jour ne prouve rien ici
      const ziel = amTag.find((z) => {
        const b = week.blocks[z.bi], tag = (b.days && b.days[d]) || {}, name = clean((b.titles && (b.titles[d] || b.titles.find(Boolean))) || "");
        return !belegt.has(`${z.bi}:${z.pi}:${d}`) && !eintragDerSchicht(conf2, week.tag, z.person, z.bi, d, z.pi)
          && !!clean(e.snap.u) && normZeit(e.snap.u) === normZeit(tag.uhrzeit) && !!name && gleicherName(e.snap.b, name);
      });
      if (ziel) { belegt.add(`${ziel.bi}:${ziel.pi}:${d}`); aus.folgt.push({ wk, von, nach: `b${ziel.bi}:t${d}:p${ziel.pi}`, name: wer.name, d, ort }); continue; }
      const k = `${wer.maId || namensSchluessel(wer.name)}:${d}`;
      if (amTag.length || !ort.datum || ort.datum < heute || gesagt.has(k)) continue;
      gesagt.add(k); aus.weg.push({ name: wer.name, maId: wer.maId, bi, pi: pi ?? 0, d, ort, am: clean(e.ts) });
    }
  }
  return aus;
}

/** Pur. L'avis est-il déjà chez la personne (même semaine, même jour, après sa Zusage) ? */
export const schonGesagt = (avise, weekTag, x) => (avise || []).some((n) => n && AVIS.includes(n.typ) && !n.zurueckgezogen_am && n.an === `ma:${x.maId}`
  && n.ziel && String(n.ziel.weekTag) === String(weekTag) && Number(n.ziel.tag) === x.d && (!x.am || String(n.created_at || "") > x.am));

/** Relit réponses et avis, puis compare. AUS ou réponses illisibles : null (rien à dire, rien à faire).
 *  Avis illisibles : `weg` reste vide et `ungelesen` le dit, sinon la même personne serait prévenue deux fois. */
export async function zusagenLesen({ week, mitarbeiter = [], conf2 = undefined, heute = undefined, lesen = null, aviseLesen = null }) {
  if (!zusageFolgtAn() || !week || !week.tag) return null;
  let c2 = conf2;
  if (c2 === undefined) try { c2 = (await (lesen || (async (t) => (await import("./repository.js")).bestaetigungRepository.list(t)))(week.tag)).conf2; } catch (e) { console.warn("[plan] Zusagen", e); return null; }
  const l = zusagenAbgleich({ week, conf2: c2, mitarbeiter, ...(heute ? { heute } : {}) });
  if (!l.weg.length) return l;
  try {
    const avise = await (aviseLesen || (async (t) => (await import("../notifications/repository.js")).notificationsRepository.meldungenVomTyp(t)))(AVIS);
    if (!Array.isArray(avise)) throw new Error("Hinweise nicht gelesen");
    return { ...l, weg: l.weg.filter((x) => !x.maId || !schonGesagt(avise, week.tag, x)) };
  } catch (e) { console.warn("[plan] Hinweise", e); return { ...l, weg: [], ungelesen: l.weg.length }; }
}

/** Les réponses d'une semaine, places changées. Pur ; ne touche que ce qui est encore comme lu. Rend { conf2, zahl }. */
export function zusagenUmhaengen(conf2, folgt, am) {
  const neu = { ...(conf2 || {}) }; let zahl = 0;
  for (const f of folgt || []) {
    const alt = neu[f.wk], e = alt && alt.schichten && alt.schichten[f.von];
    if (!e || e.st !== "bestaetigt" || alt.schichten[f.nach]) continue;
    const schichten = { ...alt.schichten }; delete schichten[f.von]; schichten[f.nach] = { ...e, platzVorher: f.von, platzSeit: am };
    const g = alt.gedeckt; neu[f.wk] = { ...alt, schichten, ...(g && Array.isArray(g.schluessel) ? { gedeckt: { ...g, schluessel: g.schluessel.map((k) => (k === f.von ? f.nach : k)) } } : {}) };
    zahl += 1;
  }
  return { conf2: neu, zahl };
}

/** « Alba Testmann (Mo 28.12., Di 29.12.) » : je Person einmal. */
const jePerson = (l) => { const m = new Map(); for (const x of l) m.set(x.name, [...(m.get(x.name) || []), x]); return [...m].map(([n, t]) => `${n} (${t.sort((a, b) => a.d - b.d).map((x) => `${tt(DAYS_S[x.d])} ${x.ort.datumKurz}`).join(", ")})`); };
/** Les phrases de la ligne et de la boîte. */
export function zusagenSaetze(l) {
  if (!l) return [];
  const s = [];
  if (l.folgt.length) s.push({ art: "folgt", text: l.folgt.length === 1 ? tt("Eine Zusage gilt weiter: gleicher Tag, gleiche Uhrzeit, gleiche Baustelle, nur der Platz im Plan ist neu.") : `${l.folgt.length} ${tt("Zusagen gelten weiter: gleicher Tag, gleiche Uhrzeit, gleiche Baustelle, nur der Platz im Plan ist neu.")}`, wer: jePerson([...l.folgt]) });
  if (l.weg.length) s.push({ art: "weg", text: l.weg.length === 1 ? tt("Eine zugesagte Schicht steht nicht mehr im Plan. Die Person weiß es noch nicht.") : `${l.weg.length} ${tt("zugesagte Schichten stehen nicht mehr im Plan. Die Personen wissen es noch nicht.")}`, wer: jePerson([...l.weg]) });
  if (l.ungelesen) s.push({ art: "ungelesen", text: tt("Zugesagte Schichten stehen nicht mehr im Plan. Ob die Personen schon Bescheid haben, ist gerade nicht lesbar."), wer: [] });
  return s;
}

/** Après le oui : le oui suit, les avis partent. Rend { gefolgt, gesagt, ohneAkte: [name], nicht: [name] }. */
export async function zusagenErledigen({ week, wi, l, nurFolgen = false, folgen = null, sende = null }) {
  const aus = { gefolgt: 0, gesagt: 0, ohneAkte: [], nicht: [] };
  if (!l) return aus;
  if (l.folgt.length) try { aus.gefolgt = await (folgen || (async (t, f) => (await import("./zusagenUmzug1226.js")).zusagenUmzug.zusagenFolgen(t, f)))(week.tag, l.folgt); } catch (e) { console.warn("[plan] Zusage folgt", e); aus.nicht.push(...l.folgt.map((x) => x.name)); }
  if (nurFolgen) return aus;
  const tun = sende || (async (n) => (await import("../notifications/repository.js")).notificationsRepository.sende(n));
  for (const x of l.weg) {
    if (!x.maId) { aus.ohneAkte.push(x.name); continue; }
    try { await tun({ id: `schicht-entfernt:${week.tag}:${x.bi}:${x.d}:${x.pi}:${x.maId}:${x.am}`, ...entzugMeldung({ maId: x.maId, ort: x.ort, wi, weekTag: week.tag, bi: x.bi }, tt) }); aus.gesagt += 1; } catch (e) { console.warn("[plan] Bescheid", e); aus.nicht.push(x.name); }
  }
  return aus;
}

/** La phrase d'après ; "" quand rien ne s'est passé. */
export function zusagenDanach(r) {
  if (!r) return "";
  const namen = (l) => [...new Set(l)].join(", ");
  return [r.gefolgt ? `${r.gefolgt} ${tt(r.gefolgt === 1 ? "Zusage übernommen" : "Zusagen übernommen")}` : "", r.gesagt ? `${r.gesagt} ${tt(r.gesagt === 1 ? "Bescheid gegeben" : "Bescheide gegeben")}` : "",
    r.ohneAkte.length ? `${tt("ohne Mitarbeiter-Akte, bitte selbst anrufen")}: ${namen(r.ohneAkte)}` : "", r.nicht.length ? `${tt("nicht geschafft, bitte noch einmal")}: ${namen(r.nicht)}` : ""].filter(Boolean).join(" · ");
}
