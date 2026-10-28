// ============================================================
//  28.10.2026 · R3.4 Q2 + Q3 (Zwischenbericht ECRAN-TEST, 4) — LA MAPPE
//  LISAIT UN SEUL ÉCRAN.
//
//  Q2 — le périmètre ne venait que des PROJETS (`baustellenAusProjekten`) :
//  un chantier planifié au Wochenplan sans projet (ECRAN-TEST) n'existait
//  pas pour l'audit. Il entre désormais, une fois, sous son A-Nummer (ou son
//  titre quand le plan n'en porte pas), et le projet garde la main quand les
//  deux le nomment.
//
//  Q3 — la chaîne de preuve ne mesurait qu'UN maillon sur douze (l'Auftrag ;
//  la Gleissicherung quand quelqu'un l'a saisie). Quatre maillons ont une
//  source réelle dans l'app, et ils se mesurent ici, sur les jours PASSÉS du
//  chantier (jusqu'au Stichtag), jamais sur une promesse :
//    · `leistungsnachweis` — chaque jour a son LN (croix du plan, LN accepté
//      ou Leistungszeitraum accepté : `lnTagGedeckt`, la règle de S5) ;
//    · `besetzung` — chaque Schicht a son constat de Durchführung
//      (`state:durchfuehrung`, « durchgefuehrt » ou « nicht_durchgefuehrt ») ;
//    · `kontrolle` — chaque jour est confirmé par l'Einsatzleitung
//      (`state:elkontrolle`, « bestaetigt » ou « abgeschlossen ») ;
//    · `abweichungen` — les NK du chantier sont closes ou vérifiées
//      efficaces ; aucune NK : rien ne manque, et on le DIT.
//  TROIS ÉTATS TOUJOURS : une source non lue (`null`) laisse le maillon
//  « nicht gemessen » ; un chantier sans jour passé aussi.
//
//  LECTURE SEULE. Le chargeur ne fait que des `sGet` / `readWeek` : ouvrir la
//  Mappe n'écrit rien (règle « ohne Geste »).
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import { blockDays, weekEinsaetze } from "../../lib/woche.js";
import { MAILLON_STAND } from "../../lib/audit/auditMappe.js";
import { nkFuerBaustellen } from "../../lib/audit/nichtkonformitaeten.js";
import { lnTagGedeckt } from "../ln/dossier.js";

const txt = (v) => clean(v);
const schluesselVon = (anr, titel) => txt(anr) || txt(titel);

/** Q2 — les chantiers PLANIFIÉS : une ligne par A-Nummer (sinon par titre),
 *  avec sa période de plan. `null` tant que le plan n'est pas lu. */
export function baustellenAusWochen(weeks) {
  if (!Array.isArray(weeks)) return null;
  const vu = new Map();
  for (const w of weeks) {
    if (!w || !w.blocks) continue;
    for (const x of blockDays(w)) {
      const key = schluesselVon(x.anr, x.name);
      if (!key || key === "—") continue;
      const d = dayDate(w.monday, x.tag);
      const tag = d ? isoDay(d) : null;
      const alt = vu.get(key);
      if (!alt) {
        vu.set(key, { aNummer: key, name: txt(x.name) || null, kunde: txt(x.kunde) || null,
          von: tag, bis: tag, quelle: "wochenplan" });
        continue;
      }
      if (!alt.kunde && txt(x.kunde)) alt.kunde = txt(x.kunde);
      if (tag && (!alt.von || tag < alt.von)) alt.von = tag;
      if (tag && (!alt.bis || tag > alt.bis)) alt.bis = tag;
    }
  }
  return [...vu.values()];
}

/** Q2 — projets d'abord, puis le plan, SANS doublon (même A-Nummer). */
export function mappeBaustellen(ausProjekten, ausWochen) {
  if (!Array.isArray(ausProjekten) && !Array.isArray(ausWochen)) return null;
  const vu = new Map();
  for (const b of ausProjekten || []) if (b && txt(b.aNummer) && !vu.has(txt(b.aNummer))) vu.set(txt(b.aNummer), b);
  for (const b of ausWochen || []) if (b && txt(b.aNummer) && !vu.has(txt(b.aNummer))) vu.set(txt(b.aNummer), b);
  return [...vu.values()];
}

/** Les jours PASSÉS (≤ Stichtag) d'un chantier dans le plan, avec leurs
 *  Schichten. Un jour storniert n'exige rien. */
function tageDerBaustelle(weeks, aNummer, stichtag) {
  const out = [];
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    const einsaetze = weekEinsaetze(w);
    for (const x of blockDays(w)) {
      if (schluesselVon(x.anr, x.name) !== aNummer) continue;
      if (txt(x.status) === "Storniert") continue;
      const d = dayDate(w.monday, x.tag);
      const tag = d ? isoDay(d) : null;
      if (!tag || (stichtag && tag > stichtag)) continue;
      out.push({ weekTag: w.tag, bi: x.block, d: x.tag, tag, titel: txt(x.name), planLn: !!x.ln,
        schichten: einsaetze.filter((e) => e.block === x.block && e.tag === x.tag) });
    }
  }
  return out;
}

const anteil = (n, m, wort) => `${n} von ${m} ${wort}`;

/** Q3 — les maillons mesurés depuis le plan et ses magasins. Retour : la
 *  forme de `befunde` (code → stand, `code_hinweis`), rien pour un maillon
 *  dont la source manque. */
export function wochenBefunde({ aNummer, weeks = null, lnState = null, durchfuehrung = null,
  elkontrolle = null, nks = null, stichtag = null } = {}) {
  const out = {};
  if (!Array.isArray(weeks) || !txt(aNummer)) return out;
  const tage = tageDerBaustelle(weeks, txt(aNummer), stichtag);
  if (!tage.length) return out;

  if (lnState && typeof lnState === "object") {
    const ohne = tage.filter((t) => !lnTagGedeckt(lnState, t.weekTag, t.bi, t.d, { planX: t.planLn }));
    out.leistungsnachweis = ohne.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    out.leistungsnachweis_hinweis = ohne.length
      ? `${anteil(ohne.length, tage.length, "Tagen ohne angenommenen LN")}: ${ohne.map((t) => t.tag).join(", ")}`
      : anteil(tage.length, tage.length, "Tagen mit LN");
  }

  if (durchfuehrung && typeof durchfuehrung === "object") {
    const schichten = tage.flatMap((t) => t.schichten.map((e) => ({ t, e })));
    if (schichten.length) {
      const offen = schichten.filter(({ t, e }) => {
        const w = durchfuehrung[`${t.weekTag}_${namensSchluessel(e.name)}`];
        const z = w && w.schichten && w.schichten[`b${e.block}:t${e.tag}:p${e.pi}`];
        const st = z && z.st;
        return st !== "durchgefuehrt" && st !== "nicht_durchgefuehrt";
      });
      out.besetzung = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
      out.besetzung_hinweis = offen.length
        ? anteil(offen.length, schichten.length, "Schichten ohne Durchführungs-Feststellung")
        : anteil(schichten.length, schichten.length, "Schichten festgestellt");
    }
  }

  if (elkontrolle && typeof elkontrolle === "object") {
    const offen = tage.filter((t) => {
      const k = elkontrolle[`${t.weekTag}|${t.bi}|${t.d}`];
      return !(k && (k.status === "bestaetigt" || k.status === "abgeschlossen"));
    });
    out.kontrolle = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    out.kontrolle_hinweis = offen.length
      ? anteil(offen.length, tage.length, "Tagen ohne Kontrolle der Einsatzleitung")
      : anteil(tage.length, tage.length, "Tagen kontrolliert");
  }

  if (Array.isArray(nks)) {
    const namen = [...new Set([txt(aNummer), ...tage.map((t) => t.titel)].filter(Boolean))];
    const eigene = nkFuerBaustellen(nks, { namen });
    // `nkFuerBaustellen` rend des fiches projetées qui portent DÉJÀ `status`.
    const offen = eigene.filter((n) => !["geschlossen", "wirksamkeit_geprueft"].includes(n.status));
    out.abweichungen = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    out.abweichungen_hinweis = !eigene.length ? "Keine Abweichung erfasst"
      : offen.length ? anteil(offen.length, eigene.length, "Abweichungen ohne Abschluss oder Wirksamkeit")
        : anteil(eigene.length, eigene.length, "Abweichungen abgeschlossen");
  }
  return out;
}

/** Le texte mesuré d'un maillon voyage avec lui — seulement là où la MESURE
 *  a tranché (la main garde son propre hinweis). */
export function mitMessHinweisen(befunde, gemessen = {}) {
  const out = { ...(befunde || {}) };
  for (const k of Object.keys(gemessen || {}))
    if (k.endsWith("_hinweis") && out[k.replace(/_hinweis$/, "_quelle")] === "gemessen") out[k] = gemessen[k];
  return out;
}

/** Le chargeur des sources — LECTURE SEULE (`sGet`, `readWeek`), une source
 *  illisible rend `null` et son maillon reste « nicht gemessen ». */
export async function mappeQuellenLaden() {
  const { sGet } = await import("../../lib/storage.js");
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const { LN_KEY } = await import("../ln/repository.js");
  const { DURCH_KEY } = await import("../durchfuehrung/logic.js");
  const { KONTROLLE_KEY } = await import("../durchfuehrung/kontrolle.js");
  const { NK_KEY } = await import("../../lib/audit/nichtkonformitaeten.js");
  const sicher = async (fn) => { try { return await fn(); } catch { return null; } };
  const weeks = await sicher(async () => {
    const tags = await planungRepository.listWeeks();
    if (!Array.isArray(tags)) return null;
    const out = [];
    for (const tag of tags) {
      const w = await sicher(() => planungRepository.readWeek(tag, { basis: false }));
      if (w) out.push(w);
    }
    return out;
  });
  const [lnState, durchfuehrung, elkontrolle, nks] = await Promise.all([
    sicher(() => sGet(LN_KEY, {})), sicher(() => sGet(DURCH_KEY, {})),
    sicher(() => sGet(KONTROLLE_KEY, {})), sicher(() => sGet(NK_KEY, [])),
  ]);
  return { weeks, lnState, durchfuehrung, elkontrolle, nks: Array.isArray(nks) ? nks : null };
}
