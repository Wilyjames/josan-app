// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — WAS DIE APP VON EINER PERSON WEISS UND DIE STADT NICHT ZEIGTE : Vertragsstunden, Urlaub, PSA.
//  Relevé ANSCHLUSS-1223 (lignes 9, « Urlaub », « PSA ») : 59 personnes avec un contrat, 17 comptes de congé, 17 PSA confirmées, 0 sur les cartes.
//  Aucune règle ici : les heures du contrat (lib/vertragsWochen.js, la règle du Stundenkonto et du Wochenplan), le reste de congé
//  (abwesenheit/resturlaub.js, la colonne de l'écran Abwesenheiten), la confirmation de PSA (state:psaq, posée dans l'app du Mitarbeiter).
//  LES DROITS sont ceux de l'app : sans le droit, la valeur n'est pas lue et la ligne dit « zu » (« für dein Profil nicht freigegeben »).
//  Quatre réponses, jamais mélangées : « da » (la valeur), « leer » (rien d'écrit dans l'app), « zu » (pas ce profil), « ng » (lecture tombée).
//  Ne sort jamais : un montant, un taux, la Steuerklasse, un motif d'absence, un jour d'absence. LECTURE SEULE.
// ============================================================
import { isoTag, liste, istObj, txt } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { feldZu, serverZu } from "./serverSicht1223.js";
import { idVonNameEindeutig } from "../lesen/innen/_schichten.js";

/** Un seul de ces droits ouvre les heures du contrat : la règle du serveur (app_state_eigen_spec, migration 20261124130000). */
export const VERTRAG_RECHTE = Object.freeze(["lohn.betraege_lesen", "personal.select", "mitarbeiter.write", "plan.anlegen"]);
/** L'écran qui montre les comptes de congé (abwesenheit/resturlaub.js#RESTURLAUB_ANSICHT). */
export const URLAUB_ANSICHT = "urlaubverw";
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");

/** PUR : state:psaq ({ « tag_bi_d_pi »: { ts, name } }) → [{ ma, montag, bi, d, pi, am }]. Une confirmation au nom d'un autre (la case a changé de personne) ne compte pas. */
export function psaFlach(weeks, roh, mitarbeiter = null) {
  if (!Array.isArray(weeks) || !istObj(roh)) return null;
  const aus = [], idVon = idVonNameEindeutig(mitarbeiter);
  for (const w of weeks) {
    const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null; if (!g) continue;
    liste(w.blocks).forEach((b, bi) => liste(b && b.pers).forEach((r, pi) => liste(r && r.perDay).forEach((p, d) => {
      const q = roh[`${txt(w.tag)}_${bi}_${d}_${pi}`]; if (!istObj(q) || !istObj(p)) return;
      const ab = txt(p.abgerechnet), namen = [ab, p.gemeldet].map(norm).filter(Boolean), ma = (ab ? txt(p.abMaId) : txt(p.maId)) || idVon.get(namen[0]) || null;
      if (ma && (!txt(q.name) || namen.includes(norm(q.name)))) aus.push({ ma, montag: g.von, bi, d, pi, am: isoTag(q.ts) || null });
    })));
  }
  return aus;
}

/**
 * PUR : une ligne par personne { ma, vertrag: { st, je: { montag: stunden } }, urlaub: { st, jahr, anspruch, rest }, psa: [{ ma, montag, bi, d, pi, am }] | null }.
 * `darf` { vertrag, urlaub } ; `sd`, `urlaubKonto`, `psaq` : null = pas lu. `regeln` : les fonctions de l'app.
 */
export function personalAus(weeks, { sd, urlaub = null, psaq = null, darf, heute, regeln }) {
  if (!Array.isArray(weeks) || !istObj(sd) || !Array.isArray(sd.mitarbeiter)) return null;
  const montage = [...new Set(weeks.map((w) => (istObj(w) ? kwGrenzen(isoTag(w.monday)) : null)).filter(Boolean).map((g) => g.von))], psa = psaFlach(weeks, psaq, sd.mitarbeiter);
  const jahr = Number(String(heute || "").slice(0, 4)) || null;
  return sd.mitarbeiter.filter((m) => istObj(m) && txt(m.id)).map((m) => {
    const id = txt(m.id), je = {};
    if (darf.vertrag) for (const t of montage) { const v = regeln.vertragsWochenstunden(sd, m, t); if (v && !v.fehlt && Number(v.stunden) > 0) je[t] = Number(v.stunden); }
    let u = { st: darf.urlaub ? "ng" : "zu" };
    if (darf.urlaub && istObj(urlaub)) {
      const r = regeln.urlaubStand(m, urlaub);
      u = r && r.anspruch != null && !r.unbekannt ? { st: "da", jahr, anspruch: r.anspruch, rest: r.rest } : { st: "leer", jahr };
    }
    return { ma: id, vertrag: { st: !darf.vertrag ? "zu" : Object.keys(je).length ? "da" : "leer", je }, urlaub: u, ...(darf.psa === false ? { psa: null, psaZu: true } : { psa: psa ? psa.filter((x) => x.ma === id) : null }) };
  });
}

/** Le droit et le reste d'une personne, par les fonctions des deux écrans qui les montrent. */
async function regelnLaden() {
  const [V, R, U, F, S] = await Promise.all([import("../../../lib/vertragsWochen.js"), import("../../abwesenheit/resturlaub.js"), import("../../verwaltung/logic.js"), import("../../verwaltung/urlaubSaisieFest.js"), import("../../../lib/vertrag.js")]);
  const G = await import("../../../lib/urlaubRegel.js");
  return {
    vertragsWochenstunden: V.vertragsWochenstunden,
    urlaubStand(m, u) {
      const k = (u.konto || {})[m.id] || {}, standard = G.urlaubRegelAn() ? F.urlaubAnspruchStandardFest(m, k.jahr) : S.urlaubsAnspruchStandard(m, k.jahr);
      // resturlaub.js range par nom : une personne à la fois, deux homonymes ne se mélangent pas
      const r = R.resturlaubJeName({ mitarbeiter: [m], urlaubKonto: u.konto || {}, antraege: u.antraege, buero: u.buero, schulungen: u.schulungen, sd: u.sd, now: u.jetzt }).get(m.name);
      return r ? { anspruch: U.urlaubAnspruchAnzeige(k, standard).wert, rest: r.wert, unbekannt: r.unbekannt } : null;
    },
  };
}
const kv = (key, leer) => import("../../../lib/storage.js").then((m) => m.sGetStand(key, leer)).then((r) => (istObj(r) && !r.gefallen ? r.wert : null), () => null);

/** La lecture : les clés que l'app lit déjà (Stammdaten, Verwaltung, Anträge, Büro) et UNE clé de plus, state:psaq. `ports` pour les bancs. */
export async function personalLesen({ weeks, ...basis }, rechte, profil, { lesen = kv, recht = null, regeln = null, jetzt = new Date() } = {}) {
  if (!Array.isArray(weeks)) return null;
  const hat = recht || (await import("../../../lib/rechte.js")).hatRecht, ja = (r) => { try { return hat(r, profil) === true; } catch { return false; } };
  const darf = { vertrag: VERTRAG_RECHTE.some(ja), urlaub: Array.isArray(rechte) && rechte.includes(URLAUB_ANSICHT) };
  const [sd, psaq, V, antraege, buero, R, D] = await Promise.all([lesen("app:stammdaten", null), lesen("state:psaq", {}), ...(darf.urlaub ? [lesen("state:verwaltung", {}), lesen("state:antraege", []), lesen("state:buero", [])] : [null, null, null]), regeln || regelnLaden(), import("../../../lib/dates.js")]);
  // le serveur peut donner la clé sans ce champ : « zu », jamais « nicht eingetragen »
  if (feldZu(basis, "app:stammdaten", sd, "vertragsWochenstunden")) darf.vertrag = false;
  if (feldZu(basis, "state:verwaltung", V, "urlaubKonto") || serverZu(basis, "state:antraege") || serverZu(basis, "state:buero")) darf.urlaub = false;
  darf.psa = !serverZu(basis, "state:psaq");
  const urlaub = darf.urlaub && istObj(V) && Array.isArray(antraege) && Array.isArray(buero) ? { konto: istObj(V.urlaubKonto) ? V.urlaubKonto : {}, schulungen: liste(V.schulungen), antraege, buero, sd, jetzt } : null;
  return personalAus(weeks, { sd, urlaub, psaq, darf, heute: D.berlinTag(jetzt), regeln: R });
}
