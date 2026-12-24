// ============================================================
//  P-INNEN-BAU-LESEN · 20.12.2026 (ordre COORD2 n°99) — LES TAGESBERICHTE ET LES LN D'UNE BAUSTELLE, passés à l'intérieur Baustelle
//  (lesen/innen/baustelle.js : tagesberichte [{ baustelle, datum, status }], ln [{ baustelle, datum, status }]). Deux clés PROPRES, AUS :
//   A. fix:planspiel_innen_bau_tagesberichte_1220 (fiche docs/schalter/fix-planspiel-innen-bau-tagesberichte-1220.md)
//      Aucune lecture de l'app ne rend un Tagesbericht AVEC sa Baustelle (RPC tagesbericht_team : profil_id × tage). Le lien, par ids :
//      tagesberichtRepository.team (profil_id, datum, status) × admin-accounts « list » (profiles.mitarbeiter_id → la fiche, kontoZuMa de
//      P-INNEN-LIEN-MA) × les Schichten de l'hôte (ma, datum → baustelle id). Un MA avec des Schichten sur DEUX Baustellen ce jour-là :
//      ce Tagesbericht ne sort pas (rien n'est deviné). Le lecteur filtre ensuite par l'id de LA Baustelle (baustelle.js, meine()).
//   B. fix:planspiel_innen_bau_ln_1220 (fiche docs/schalter/fix-planspiel-innen-bau-ln-1220.md)
//      state:ln (sGet, la clé de l'écran LN ; ln/repository.js n'est PAS importé : il tire lib/lohn.js). La CLÉ d'une fiche est
//      « <woche>|<bi>|<tag> » = un Kasten du Wochenplan un jour donné ; la semaine de l'hôte (weeks[].tag) et les Schichten (kasten = bi,
//      datum) donnent l'id de la Baustelle. Jamais le nom (`wer`, `baustelle` texte) ni le motif (`motiv`) ni un fichier : seulement st.
//  Les deux : seulement le domaine « baustelle » ; une lecture tombée, refusée ou illisible → null → « <source>: nicht gelesen ».
//  Aucune écriture, aucune minuterie, aucune paie (src/modules/lohn** et lib/lohn.js jamais importés), aucun nom de salarié.
//  Clés AUS : jeBau1220 rend l'objet reçu lui-même (le même objet) → le point d'accroche est celui de 9d60604025.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { standFenster, kontoZuMa } from "./innenQuellen1220.js";

export const BAU_TB_SCHALTER = "fix:planspiel_innen_bau_tagesberichte_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const BAU_LN_SCHALTER = "fix:planspiel_innen_bau_ln_1220";   // littérale
export const LN_KEY = "state:ln";   // = ln/repository.js#LN_KEY (comparée au banc ; le module n'est pas importé)

const an1 = (k, an) => { try { return an(k) === true; } catch { return false; } };
export const bauTbAn = (an = schalterAn) => an1(BAU_TB_SCHALTER, an);
export const bauLnAn = (an = schalterAn) => an1(BAU_LN_SCHALTER, an);

const t = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const tagVon = (v) => (TAG.test(t(v)) ? t(v).slice(0, 10) : null);

/** Les Schichten de l'hôte → Map « ma|datum » → Set des ids de Baustelle (une Schicht absente, sans ma ou sans Baustelle ne compte pas). */
function maTagBaustellen(schichten) {
  const m = new Map();
  for (const s of schichten) {
    if (!istObj(s) || s.abwesend === true || !t(s.ma) || !t(s.baustelle) || !tagVon(s.datum)) continue;
    const k = `${t(s.ma)}|${tagVon(s.datum)}`;
    if (!m.has(k)) m.set(k, new Set());
    m.get(k).add(t(s.baustelle));
  }
  return m;
}

/** A. team (personen[].{ profil_id, tage[].{ datum, status } }) × zuMa (Map profil → fiche) × schichten → [{ baustelle, datum, status }].
 *  JAMAIS repris : email, person, funktionen, von/bis, les comptes, la personne (ni id ni nom ne sortent). null si illisible. */
export function tagesberichteBaustelleFlach(team, zuMa, schichten) {
  if (!istObj(team) || !Array.isArray(team.personen) || !(zuMa instanceof Map) || !Array.isArray(schichten)) return null;
  const bau = maTagBaustellen(schichten);
  const aus = [];
  for (const p of team.personen) {
    if (!istObj(p)) continue;
    const ma = zuMa.get(t(p.profil_id));
    if (!ma) continue;
    for (const g of Array.isArray(p.tage) ? p.tage : []) {
      if (!istObj(g) || !tagVon(g.datum)) continue;
      const b = bau.get(`${ma}|${tagVon(g.datum)}`);
      if (!b || b.size !== 1) continue;   // aucune Schicht ce jour-là, ou deux Baustellen : rien n'est deviné
      aus.push({ baustelle: [...b][0], datum: tagVon(g.datum), status: g.status == null ? null : String(g.status) });
    }
  }
  return aus;
}

/** B. state:ln ({ « woche|bi|tag »: { st, … } }) × weeks de l'hôte ([{ tag, monday }]) × schichten → [{ baustelle, datum, status }].
 *  Un Kasten qui ce jour-là n'a aucune Schicht avec une Baustelle connue, ou plusieurs Baustellen : la fiche ne sort pas. null si illisible. */
export function lnBaustelleFlach(ln, weeks, schichten) {
  if (!istObj(ln) || !Array.isArray(weeks) || !Array.isArray(schichten)) return null;
  const montagVon = new Map();
  for (const w of weeks) if (istObj(w) && t(w.tag) && tagVon(w.monday)) montagVon.set(t(w.tag), tagVon(w.monday));
  const kastenBau = new Map();
  for (const s of schichten) {
    if (!istObj(s) || !t(s.baustelle) || !tagVon(s.datum) || s.kasten == null || !Number.isInteger(Number(s.kasten))) continue;
    const k = `${Number(s.kasten)}|${tagVon(s.datum)}`;
    if (!kastenBau.has(k)) kastenBau.set(k, new Set());
    kastenBau.get(k).add(t(s.baustelle));
  }
  const aus = [];
  for (const [key, rec] of Object.entries(ln)) {
    if (!istObj(rec)) continue;
    const teile = String(key).split("|");
    if (teile.length < 3) continue;
    const d = Number(teile.pop()), bi = Number(teile.pop());
    if (!Number.isInteger(d) || d < 0 || d > 6 || !Number.isInteger(bi)) continue;
    const g = kwGrenzen(montagVon.get(teile.join("|")) || null);
    const datum = g ? g.tage[d] : null;
    const b = datum ? kastenBau.get(`${bi}|${datum}`) : null;
    if (!b || b.size !== 1) continue;
    aus.push({ baustelle: [...b][0], datum, status: t(rec.st) || null });
  }
  return aus.sort((x, y) => x.baustelle.localeCompare(y.baustelle) || x.datum.localeCompare(y.datum));
}

/** Une lecture du magasin : null si la lecture de `key` est tombée (lib/leseFehler.js, la règle de l'écran). */
async function ohneLeseFehler(key, wert) {
  try { const m = await import("../../../lib/leseFehler.js"); return m.leseFehlerFuer(key) ? null : wert; } catch { return null; }
}

/** Les entrées, par clé. Chacune vérifie elle-même l'écran (rechte) ; basis = l'objet de l'hôte (schichten, weeks, mitarbeiter). */
export const JE_BAU_TB_1220 = Object.freeze({
  // = tagesberichtRepository.team(standFenster()) (RPC tagesbericht_team : Leitung seulement, le serveur refuse les autres) × admin-accounts
  // « list » (l'écran Konten prüfen) ; vues « berichte » ET « stamm » (les mêmes que fix:planspiel_innen_lien_ma_1220)
  tagesberichte: async ({ rechte = null, basis = null } = {}) => {
    if (!Array.isArray(rechte) || !rechte.includes("berichte") || !rechte.includes("stamm")) return null;
    const fiches = istObj(basis) && Array.isArray(basis.mitarbeiter) ? basis.mitarbeiter : null;
    const sch = istObj(basis) && Array.isArray(basis.schichten) ? basis.schichten : null;
    if (!fiches || !sch) return null;
    const [T, S] = await Promise.all([import("../../tagesbericht/repository.js"), import("../../../supabase.js")]);
    const [team, konten] = await Promise.all([
      T.tagesberichtRepository.team(standFenster()),
      import("../../../lib/kontenListe1223.js").then((m) => m.kontenListeRufen(S.supabase)).then(({ data, error } = {}) => (error || !istObj(data) || !Array.isArray(data.profiles) ? null
        : data.profiles.filter(istObj).map((p) => ({ id: p.id, mitarbeiter_id: p.mitarbeiter_id })))),
    ]);
    if (!istObj(team) || T.istFehler(team)) return null;
    return tagesberichteBaustelleFlach(team, kontoZuMa(konten, fiches), sch);
  },
});
export const JE_BAU_LN_1220 = Object.freeze({
  // = state:ln par sGet (la clé de l'écran LN-Management, ln/repository.js#kv.list) ; vue « ln » ; seulement st sort
  ln: async ({ rechte = null, basis = null } = {}) => {
    if (!Array.isArray(rechte) || !rechte.includes("ln")) return null;
    const weeks = istObj(basis) && Array.isArray(basis.weeks) ? basis.weeks : null;
    const sch = istObj(basis) && Array.isArray(basis.schichten) ? basis.schichten : null;
    if (!weeks || !sch) return null;
    const S = await import("../../../lib/storage.js");
    const roh = await S.sGet(LN_KEY, null);
    return ohneLeseFehler(LN_KEY, lnBaustelleFlach(roh, weeks, sch));
  },
});

/** Le point d'accroche + les entrées Baustelle des clés AN. Les deux AUS → `je` lui-même (le même objet). */
export function jeBau1220(je, an = schalterAn) {
  const tb = bauTbAn(an), ln = bauLnAn(an);
  if ((!tb && !ln) || !istObj(je)) return je;
  const zu = { ...(tb ? JE_BAU_TB_1220 : {}), ...(ln ? JE_BAU_LN_1220 : {}) };
  return Object.freeze({ ...je, baustelle: Object.freeze({ ...(istObj(je.baustelle) ? je.baustelle : {}), ...zu }) });
}
