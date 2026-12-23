// ============================================================
//  K4 · 22.12.2026 — LES LECTURES des Belege d'un bâtiment (H.4). Les mêmes magasins et les mêmes portes que les écrans de l'app, une fois
//  par magasin ; une source n'est lue que si le profil ouvre un écran qui la montre, et le serveur garde ses propres droits.
//  Refusée, tombée ou illisible → null → « nicht gelesen », jamais 0. LECTURE SEULE : rien n'est écrit, aucun fichier ouvert.
//  Jamais lu : state:personalakte, state:lohn.
// ============================================================
import { ansichtenVon } from "../../../../../lib/roles.js";
import { ziel } from "../../../lesen/innen/modell1222/domaenen/_w3.js";
import { haus } from "./haeuser.js";
import { LESER, OHNE_LISTE } from "./stuecke.js";
import { belegeModell, deDatum, lageVon } from "./modell.js";

/** Un magasin clé-valeur lu pour de vrai ; `leer` s'il n'existe pas encore ; null si la lecture n'a pas abouti. */
async function magasin(k, leer) {
  const [S, F] = await Promise.all([import("../../../../../lib/storage.js"), import("../../../../../lib/leseFehler.js")]);
  const aus = { gefallen: null }, v = await S.sGet(k, null, aus);
  return (aus.gefallen && v == null) || !S.frischGelesen(k) || F.leseFehlerFuer(k) ? null : v ?? leer;
}
const kv = (name, leer) => () => magasin(`state:${name}`, leer);
const tagVor = (heute, n) => new Date(Date.parse(`${heute}T12:00:00Z`) - n * 86400000).toISOString().slice(0, 10);

export const QUELLEN = Object.freeze({
  fuelreq: kv("fuelreq", {}), tankbelegzuordnung: kv("tankbelegzuordnung", {}), ln: kv("ln", {}), baustellenfotos: kv("baustellenfotos", {}), antraege: kv("antraege", []),
  sonstige_antraege: kv("sonstige_antraege", {}), qualis: kv("qualis", []), verwaltung: kv("verwaltung", {}), fuhrpark: kv("fuhrpark", {}), material: kv("material", {}),
  unterkunft_vertraege: kv("unterkunft_vertraege", {}), nachtraege: kv("nachtraege", []), mehrleistungen: kv("mehrleistungen", []), dispomsgs: kv("dispomsgs", []),
  anschlaege: kv("anschlaege", {}), koordination: kv("koordination", {}),
  // la même liste que le Datencenter
  async dokumente() {
    const [D, F] = await Promise.all([import("../../../../../lib/dokument/listenLeser.js"), import("../../../../../lib/leseFehler.js")]);
    const l = await D.dokumenteListeAbfrage().queryFn();
    return Array.isArray(l) && !F.leseFehlerFuer("state:dokumente") ? l : null;
  },
  async abweichungen() {
    const [N, F] = await Promise.all([import("../../../../../lib/audit/nichtkonformitaeten.js"), import("../../../../../lib/leseFehler.js")]);
    const l = await N.nichtkonformitaetenRepository.liste();
    return Array.isArray(l) && !F.leseFehlerFuer(N.NK_KEY) ? l.map((n) => ({ ...n, status: N.nkStatus(n) })) : null;
  },
  verbandbuch: async () => { const { arbeitsunfallRepository } = await import("../../../../arbeitsunfall/repository.js"); return arbeitsunfallRepository.verbandbuch(); },
  // les 60 derniers jours (la lecture du bureau est bornée)
  bautagebuch: async ({ heute }) => { const { bautagebuchRepository } = await import("../../../../bautagebuch/repository.js"); return bautagebuchRepository.liste(tagVor(heute, 60), heute); },
  async lnMail() {
    const { supabase } = await import("../../../../../supabase.js");
    const { data, error } = await supabase.from("ln_mail_eingang").select("id,status,empfangen_am").order("id", { ascending: false }).limit(100);
    return error || !Array.isArray(data) ? null : data;
  },
});

/** Le droit manque (réponse 42501 du serveur, ou la garde de l'app devant lui) : ce n'est pas une panne, l'écran dit « nicht freigegeben » (AU-5.7). */
const VERBOTEN = Object.freeze({ verboten: true });
export const istVerboten = (e) => !!e && (e.code === "42501" || e.code === "FREIGABE" || /nicht freigegeben|keine berechtigung/i.test(String(e.message || "")));

const FRIST = 12000, FRISCH = 60000;
let GELESEN = new Map();
/** Oublier le tampon : tout, ou seulement ces sources. */
export function belegeVergessen(nur = null) { if (!Array.isArray(nur)) { GELESEN = new Map(); return; } for (const k of [...GELESEN.keys()]) if (nur.includes(k.split("|")[0])) GELESEN.delete(k); }
/** Une clé de l'app qui a changé → la source des Belege qu'elle nourrit, ou null. */
export function quelleVon(key) { const k = String(key || "").replace(/^state:/, "").split("/")[0]; if (k === String(key || "")) return null; return k === "nichtkonformitaeten" ? "abweichungen" : Object.hasOwn(QUELLEN, k) ? k : null; }
/** Une lecture par magasin et par minute, 12 s au plus ; tombée : null, et relue à la prochaine ouverture. */
function einmal(name, opt, leser, uhr) {
  const k = `${name}|${opt.profil}|${opt.heute}`, da = GELESEN.get(k);
  if (da && uhr() - da.um < FRISCH) return da.p;
  let t; const p = Promise.race([Promise.resolve().then(() => leser[name](opt)), new Promise((r) => { t = setTimeout(() => r(null), FRIST); })]).then((v) => v ?? null, (e) => (istVerboten(e) ? VERBOTEN : null))
    .then((v) => { clearTimeout(t); if (v == null && GELESEN.get(k) && GELESEN.get(k).p === p) GELESEN.delete(k); return v; });
  GELESEN.set(k, { um: uhr(), p });
  return p;
}

const norm = (v) => String(v || "").normalize("NFC").trim().toLowerCase().replace(/\s+/g, " "), gleich = (a, b) => norm(a) === norm(b);
/**
 * Le bâtiment d'un lieu, prêt à dessiner. `baustelle` : le nom de la maison touchée → seulement ses pièces ; `weeks` : le Wochenplan déjà lu.
 */
export async function belegeHausLesen(ort, { profil = null, heute = null, baustelle = null, weeks = null, leser = QUELLEN, uhr = Date.now, rechte = ansichtenVon(profil) } = {}) {
  const H = haus(ort); if (!H || !heute) return null;
  const darf = (w) => LESER[w.id] && LESER[w.id].sicht.some((v) => rechte.includes(v)), brauche = H.wege.filter((w) => w.bleibt && darf(w));
  const namen = [...new Set(brauche.flatMap((w) => LESER[w.id].quellen))], q = Object.fromEntries(await Promise.all(namen.map(async (n) => [n, await einmal(n, { profil, heute }, leser, uhr)])));
  q.weeks = weeks;   // le Wochenplan que la ville a déjà lu : la Baustelle d'un Leistungsnachweis ou d'une photo y est
  const gelesen = {}, keinRecht = [], ohneListe = [], nichtFrei = [];
  for (const w of H.wege) {
    if (!w.bleibt) continue;
    if (!LESER[w.id]) { ohneListe.push({ name: w.name, grund: OHNE_LISTE[w.id] || "die App führt darüber keine Liste" }); continue; }
    if (!darf(w)) { keinRecht.push(w.name); continue; }
    if (LESER[w.id].quellen.some((n) => q[n] === VERBOTEN)) { nichtFrei.push(w.name); continue; }
    let l = null; if (LESER[w.id].quellen.every((n) => q[n] != null)) { try { l = LESER[w.id].stuecke(q); } catch { l = null; } }
    // une maison ne montre que ses pièces ; celles dont la Baustelle n'est pas lue sont dites, jamais attribuées ni tues
    if (l && baustelle) { const ohne = l.filter((s) => !s.bau).length; if (ohne) ohneListe.push({ name: w.name, grund: `bei ${ohne.toLocaleString("de-DE")} ist die Baustelle hier nicht gelesen` }); if (ohne && ohne === l.length) continue; l = l.filter((s) => gleich(s.bau, baustelle)); }
    gelesen[w.id] = l;
  }
  const geste = (w) => { const v = LESER[w.id] && LESER[w.id].sicht.find((x) => rechte.includes(x)), z = v ? ziel(v) : null; return z ? { id: "pruefen", name: w.prueft.length ? "Belege prüfen" : "Im Bildschirm ansehen", ziel: z } : null; };
  return belegeModell({ wege: H.wege, gelesen, heute, geste, titel: H.name, keinRecht, ohneListe, nichtFrei });
}

/**
 * LES PIÈCES d'un Einsatz pour « Beleg · Stand » (v2, concept 4.2) : seulement les chemins qui ont les quatre étapes dans l'app et dont la
 * Baustelle est lue ; les autres sont comptées, jamais rangées de force. Attente d'abord, la plus ancienne en tête.
 * → { belege: [{ name, erhalten, zuordnung, kandidaten, pruefung, annahme }], nichtGelesen: [nom], keinRecht: [nom], ohneEinsatz: n } | null
 */
export async function belegeFuerEinsatz({ profil = null, heute = null, weeks = null, leser = QUELLEN, uhr = Date.now, rechte = ansichtenVon(profil) } = {}) {
  if (!heute) return null;
  const alle = haus("alle").wege.filter((w) => w.stufen === "eza" && LESER[w.id]), wege = alle.filter((w) => LESER[w.id].sicht.some((v) => rechte.includes(v)));
  const namen = [...new Set(wege.flatMap((w) => LESER[w.id].quellen))], q = Object.fromEntries(await Promise.all(namen.map(async (n) => [n, await einmal(n, { profil, heute }, leser, uhr)])));
  q.weeks = weeks;
  const zeilen = [], nichtGelesen = [], verboten = []; let ohneEinsatz = 0;
  for (const w of wege) {
    if (LESER[w.id].quellen.some((n) => q[n] === VERBOTEN)) { verboten.push(w.name); continue; }
    let l = null; if (LESER[w.id].quellen.every((n) => q[n] != null)) { try { l = LESER[w.id].stuecke(q); } catch { l = null; } }
    if (!l) { nichtGelesen.push(w.name); continue; }
    for (const s of l) {
      if (s.zugeordnet !== false && !s.bau) { ohneEinsatz += 1; continue; }
      const L = lageVon(w, s);
      zeilen.push({ rang: { blockiert: 0, offen: 1 }[L.zustand] ?? 2, am: s.am || "9999", b: { name: [w.name, deDatum(s.am), s.bau].filter(Boolean).join(" · "), erhalten: true, kandidaten: [],
        zuordnung: s.zugeordnet === false ? null : { engagementId: s.bau, bestaetigt: true }, pruefung: s.angenommen === true ? true : s.geprueft ?? null, annahme: s.angenommen === true ? true : null } });
    }
  }
  if (nichtGelesen.length + verboten.length === wege.length) return null;
  zeilen.sort((a, b) => a.rang - b.rang || (a.rang === 2 ? b.am.localeCompare(a.am) : a.am.localeCompare(b.am)));
  return { belege: zeilen.map((z) => z.b), nichtGelesen, keinRecht: [...alle.filter((w) => !wege.includes(w)).map((w) => w.name), ...verboten], ohneEinsatz };
}
