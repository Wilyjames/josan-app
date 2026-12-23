// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LA LECTURE DES ENTSCHEIDUNGEN.
//   ⓪ rien de gardé : les Schichten où il manque quelqu'un, tout de suite, puis leurs Wege cas par cas (schnell.js) ;
//   ① les cas ouverts : le calcul du socle (kern/faelle.js), UN SEUL pour tous les écrans ; ce qui est gardé d'abord, avec son heure, puis le frais ;
//   ② ce qui a été décidé : le Teil « entschieden » du Planspiel. L'issue mesurée demande l'état du plan : lue après, et seulement s'il y a une décision ;
//   ③ les Mehrkosten : en dernier. Sans le droit aux montants, elles ne sont pas lues du tout.
//   ④ les dossiers du bureau : une lecture du serveur (server/schirm.js), refaite quand « entschieden » bouge.
//  Une décision prise dans le Planspiel change une clé, la clé sonne ici, et l'inverse. Une partie tombée garde sa dernière valeur ; jamais lue, elle vaut null.
//  Lecture seule. Sans le droit aux montants, aucun euro ne sort d'ici (ohneBetraege.js, la règle de la ville).
// ============================================================
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { horchen, ALLES } from "../../planspielFassung/host/horchen.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { texteOhne } from "../../planspielFassung/direkt/ohneBetraege.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";
import { berechnetGeteilt } from "../kern/faelle.js";
import { schirmLesen } from "../server/schirm.js";
import { schnellNeu } from "./schnell.js";

const lade = (l) => Promise.all(l).then((m) => m.map((x) => x.teil));
/** Ce qui a été décidé ; puis la même chose avec l'issue (STUNDE vient de `graph`, qui demande `quellen` et `appstand`). */
export const entschiedenLaden = () => lade([import("../../planspielFassung/direkt/teile/entschieden.js")]);
export const ausgangLaden = () => lade([import("../../planspielFassung/direkt/teile/quellen.js"), import("../../planspielFassung/direkt/teile/appstand.js"), import("../../planspielFassung/direkt/teile/graph.js"), import("../../planspielFassung/direkt/teile/entschieden.js")]);
/** Les entrées des Mehrkosten : le Teil « kosten » du Planspiel et le seuil où une nuit est à prévoir (Unterkunft, Regeln). */
export async function kostenLaden() {
  const [{ teil }, { magasin }, UR, FZ] = await Promise.all([import("../../planspielFassung/direkt/teile/kosten.js"), import("../../planspielFassung/direkt/schluessel.js"), import("../../unterkunft/repository.js"), import("../../fahrgemeinschaft/fahrzeit.js")]);
  return [teil, { name: "bettregel", braucht: [], liefert: ["BETTREGEL"], tabellen: magasin(["state:unterkunft_entscheidung_regeln"]), rechne: async () => { const r = await UR.unterkunftEntscheidungRegelnRepository.lesen(); return { BETTREGEL: { km: Number(r.kandidatAbKm), min: Number(r.kandidatAbMinuten), fahrMinuten: FZ.fahrMinuten } }; } }];
}

/** « Entschieden » et Mehrkosten de CETTE session, pour rouvrir l'écran tout de suite. Au compte et au profil ; quelqu'un d'autre l'efface. Jamais sur le disque. */
let SITZUNG = null;
export const sitzungVergessen = () => { SITZUNG = null; };

const PORTEN = {
  konto: () => { try { return window.storage.kontoId() || null; } catch { return null; } }, geld: (profil) => ichVon(profil).geld,
  rechnung: async (profil) => berechnetGeteilt((await import("../kern/anschluss.js")).berechnetPorten(profil)),
  schnell: schnellNeu, dossiers: () => schirmLesen("entscheidungen"), entschieden: entschiedenLaden, ausgang: ausgangLaden, kosten: kostenLaden,
  kontext: async (profil, alt) => { const { supabase } = await import("../../../supabase.js"); return kontextNeu({ sb: supabase, profil, alt }); },
  horcher: async (o) => { const { zwillingEchtzeit } = await import("../../zwillingZustand/echtzeit.js"); return horchen({ ...o, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }); },
};

/**
 * @param o.profil le profil de la session ; @param o.zeige ({ FAELLE, DRAN, ENTSCHIEDEN, KOSTEN, DOSSIERS, gelesen, alt }) => void
 *   undefined = on lit encore ; null = nicht gelesen ; `gelesen` : l'heure des cas ; `alt` : ils sont d'avant, leur heure est à dire.
 *   KOSTEN : false = pas le droit aux montants ; sinon { welt, regel }.
 * @returns { neu(), stop() }
 */
export function quelleNeu({ profil, zeige, porten = {}, dauer = {} }) {
  const p = { ...PORTEN, ...porten }, konto = p.konto(), wer = konto ? `${konto}|${profil}` : null, zu = new Set();
  let lebt = true, geld = false, R = null, E = null, S = null; try { geld = p.geld(profil) === true; } catch { geld = false; }
  if (!wer || !SITZUNG || SITZUNG.wer !== wer) SITZUNG = null;
  let B = { FAELLE: undefined, DRAN: undefined, ENTSCHIEDEN: undefined, KOSTEN: geld ? undefined : false, DOSSIERS: undefined, gelesen: null, alt: false, ...(SITZUNG ? SITZUNG.bild : {}) };
  const ohne = (v) => (geld ? v : texteOhne(v));
  // le compte a changé dans un autre onglet : rien de lu avant ne se montre ni ne se garde
  const setz = (x) => { if (!lebt || p.konto() !== konto) return; B = { ...B, ...x }; if (wer) SITZUNG = { wer, bild: { ENTSCHIEDEN: B.ENTSCHIEDEN || undefined, KOSTEN: B.KOSTEN || (geld ? undefined : false) } }; zeige(B); };
  /** Un petit moteur de plus, pour des Teile à nous. `gib(werte, stand)` à la fin de chaque passage. */
  const motor = async (laden, gib, extra = {}) => {
    const teile = await laden(); if (!lebt) return null;
    const D = dauerlaufNeu({ gleichzeitig: 1, ruheMs: 2000, ruheMaxMs: 10000, ...extra, ...dauer, teile, kontext: (alt) => p.kontext(profil, alt), fertig: (s) => gib((s.K && s.K.werte) || new Map(), s) });
    const M = { D, H: null, halt() { zu.delete(M); D.halt(); if (M.H) M.H.stop(); } }; zu.add(M);
    M.H = await p.horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))].filter((t) => t !== "uhr"), wecken: (s) => (s.has(ALLES) ? D.start() : D.geaendert([...s])) }); if (!lebt) { M.halt(); return null; }
    await D.start(); return M;
  };
  const gesperrt = (s, n) => (s.nichtGelesen || []).some((x) => x.zustand === "gesperrt" && x.liefert.includes(n));   // le droit retiré emporte aussi l'ancienne valeur
  const melde = (e) => console.warn("[entscheidungen]", String((e && e.message) || e).slice(0, 200));
  let dran = null; const dossiers = () => (dran ||= Promise.resolve().then(p.dossiers).then((r) => setz({ DOSSIERS: ohne(r) }), melde).finally(() => { dran = null; }));
  const gibEntschieden = (w, s) => { dossiers(); const v = w.get("ENTSCHIEDEN"); setz({ ENTSCHIEDEN: v ? ohne(v) : gesperrt(s, "ENTSCHIEDEN") ? null : B.ENTSCHIEDEN || null }); };
  const gibKosten = (w) => { const welt = w.get("KOSTENWELT"), regel = w.get("BETTREGEL"); setz({ KOSTEN: welt && regel ? { welt, regel } : B.KOSTEN || null }); };

  const faelle = Promise.resolve(p.rechnung(profil)).then((r) => {
    if (!lebt) { r.halt(); return null; } R = r;
    return new Promise((ok) => {
      let da = null, roh = null; const zeig = () => { const s = r.stand(); if (s === da) return; da = s;
        // rien de gardé : une première liste, que le calcul complet remplace
        if (s.FAELLE || !s.rechnet) { if (S) S.stop(); S = null; } else if (s.leer || s.roh) { S ||= p.schnell({ zeige: (F, um) => { if (lebt && !(r.stand().FAELLE)) setz({ FAELLE: ohne(F), gelesen: um }); } }); if (s.roh && s.roh !== roh) { roh = s.roh; S.frisch(roh); } }
        if (S && !s.FAELLE) return; const l = s.rechnet ? undefined : null; setz({ FAELLE: s.FAELLE ? ohne(s.FAELLE) : l, DRAN: s.DRAN ? ohne(s.DRAN) : l, gelesen: s.gelesen, alt: !!s.FAELLE && !s.frisch }); if (!s.rechnet) ok(); };
      r.abonnieren(zeig); zeig();
    });
  }).catch((e) => { melde(e); setz({ FAELLE: null, DRAN: null }); });
  const los = (async () => {
    // « Entschieden » est petit : il vient pendant que les cas se calculent ; le reste attend la fin de ce calcul
    try { E = await motor(p.entschieden, gibEntschieden); } catch (e) { melde(e); setz({ ENTSCHIEDEN: B.ENTSCHIEDEN || null }); }
    await faelle; if (!lebt) return;
    if (geld) try { await motor(p.kosten, gibKosten, { ruheMs: 5000, ruheMaxMs: 20000 }); } catch (e) { melde(e); setz({ KOSTEN: B.KOSTEN || null }); }
    if (lebt && B.ENTSCHIEDEN && (B.ENTSCHIEDEN.wahlen || []).length) try { const M = await motor(p.ausgang, (w, s) => { if (w.get("ENTSCHIEDEN")) gibEntschieden(w, s); }); if (M) { if (E) E.halt(); E = M; } } catch (e) { melde(e); }
  })();
  if (SITZUNG) zeige(B);
  return { fertig: los, neu: () => (E ? E.D.start() : los), stop() { lebt = false; if (S) S.stop(); if (R) R.halt(); for (const M of [...zu]) M.halt(); } };
}
