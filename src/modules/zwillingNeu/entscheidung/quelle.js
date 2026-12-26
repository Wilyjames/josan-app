// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LA LECTURE DES ENTSCHEIDUNGEN.
//   ⓪ rien de gardé : les Schichten où il manque quelqu'un, tout de suite, puis leurs Wege cas par cas (schnell.js) ;
//   ① les cas ouverts : le calcul du socle (kern/faelle.js), UN SEUL pour tous les écrans ; ce qui est gardé d'abord, avec son heure, puis le frais ;
//   ② ce qui a été décidé : le Teil « entschieden » du Planspiel. L'issue mesurée demande l'état du plan : lue après, et seulement s'il y a une décision ;
//   ③ les Mehrkosten : en dernier. Sans le droit aux montants, elles ne sont pas lues du tout.
//   ④ les dossiers du bureau : une lecture du serveur (server/schirm.js), refaite quand « entschieden » bouge.
//  Une décision prise dans le Planspiel change une clé, la clé sonne ici, et l'inverse. Une partie tombée garde sa dernière valeur ; jamais lue, elle vaut null.
//  Lecture seule. Sans le droit aux montants, aucun euro ne sort d'ici (ohneBetraege.js, la règle de la ville) ; le nom d'un examen médical non plus (privat.js).
// ============================================================
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { horchen, ALLES } from "../../planspielFassung/host/horchen.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { texteOhne } from "../../planspielFassung/direkt/ohneBetraege.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";
import { berechnetGeteilt } from "../kern/faelle.js";
import { schirmLesen } from "../server/schirm.js";
import { schnellNeu } from "./schnell.js";
import { ausgangLaden, kostenLaden, lade, NACH } from "./laden.js";
import { gruppeNeu } from "./arbeiter.js";
import { dossiersOhne, ohneMedizin } from "./privat.js"; import { aufTabellen } from "../../../data/tabellenRuf1226.js";

/** Ce qui a été décidé : petit, donc ici. Le reste (laden.js) va au Worker. */
export const entschiedenLaden = () => lade([import("../../planspielFassung/direkt/teile/entschieden.js")]);
export { ausgangLaden, kostenLaden };
/** « Entschieden » et Mehrkosten de CETTE session, pour rouvrir l'écran tout de suite. Au compte et au profil ; quelqu'un d'autre l'efface. Jamais sur le disque. */
let SITZUNG = null;
export const sitzungVergessen = () => { SITZUNG = null; };

const PORTEN = {
  konto: () => { try { return window.storage.kontoId() || null; } catch { return null; } }, geld: (profil) => ichVon(profil).geld,
  rechnung: async (profil) => berechnetGeteilt((await import("../kern/anschluss.js")).berechnetPorten(profil), { vorn: true }),   // auch über der offenen Stadt
  schnell: schnellNeu, dossiers: () => schirmLesen("entscheidungen"), entschieden: entschiedenLaden, ausgang: ausgangLaden, kosten: kostenLaden, tabellen: aufTabellen,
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
  const ohne = (v) => ohneMedizin(geld ? v : texteOhne(v), profil);
  // le compte a changé dans un autre onglet : rien de lu avant ne se montre ni ne se garde
  const setz = (x) => { if (!lebt || p.konto() !== konto) return; B = { ...B, ...x }; if (wer) SITZUNG = { wer, bild: { ENTSCHIEDEN: B.ENTSCHIEDEN || undefined, KOSTEN: B.KOSTEN || (geld ? undefined : false) } }; zeige(B); };
  /** Un petit moteur de plus, pour des Teile à nous. `gib(werte, stand)` à la fin de chaque passage. */
  const motor = async (laden, gib, gruppe = null) => {
    // Mehrkosten et issue relisent tout le plan : dans le Worker de la liste, une fois qu'elle est là ; il ne tourne pas : dans la page
    const A = gruppe && R && R.nebenan ? R.nebenan() : null, G = A ? await gruppeNeu(A, gruppe, gib) : null, teile = G ? [G] : await laden(); if (!lebt) { if (G) G.halt(); return null; }
    const D = G || dauerlaufNeu({ ...NACH[gruppe || "entschieden"], ...dauer, teile, kontext: (alt) => p.kontext(profil, alt), fertig: (s) => gib((s.K && s.K.werte) || new Map(), s) });
    const M = { D, H: null, halt() { zu.delete(M); D.halt(); if (M.H) M.H.stop(); } }; zu.add(M);
    M.H = await p.horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))].filter((t) => t !== "uhr"), wecken: (s) => (s.has(ALLES) ? Promise.resolve(D.start()).catch(melde) : D.geaendert([...s])) }); if (!lebt) { M.halt(); return null; }
    await D.start(); return M;
  };
  const gesperrt = (s, n) => (s.nichtGelesen || []).some((x) => x.zustand === "gesperrt" && x.liefert.includes(n));   // le droit retiré emporte aussi l'ancienne valeur
  const melde = (e) => console.warn("[entscheidungen]", String((e && e.message) || e).slice(0, 200));
  let dran = null; const dossiers = () => (dran ||= Promise.resolve().then(p.dossiers).then((r) => setz({ DOSSIERS: dossiersOhne(ohne(r), profil) }), melde).finally(() => { dran = null; }));
  // une décision plus récente que les cas montrés (prise ici, dans le Planspiel ou sur un autre appareil) : ils sont refaits, sans attendre leurs cinq minutes
  const nachEntschieden = () => { const l = (B.ENTSCHIEDEN && B.ENTSCHIEDEN.wahlen) || [], ms = Math.max(-Infinity, ...l.flatMap((x) => [Date.parse(x.um), Date.parse((x.zurueck || {}).um)]).filter(Number.isFinite)); if (lebt && R && R.nach) R.nach(ms); };
  const gibEntschieden = (w, s) => { dossiers(); const v = w.get("ENTSCHIEDEN"); setz({ ENTSCHIEDEN: v ? ohne(v) : gesperrt(s, "ENTSCHIEDEN") ? null : B.ENTSCHIEDEN || null }); nachEntschieden(); };
  const gibKosten = (w) => { const welt = w.get("KOSTENWELT"), regel = w.get("BETTREGEL"); setz({ KOSTEN: welt && regel ? { welt, regel } : B.KOSTEN || null }); };

  const faelle = Promise.resolve(p.rechnung(profil)).then((r) => {
    if (!lebt) { r.halt(); return null; } R = r;
    return new Promise((ok) => {
      let da = null, roh = null; const zeig = () => { const s = r.stand(); if (s === da) return; const erst = !!s.FAELLE && !(da && da.FAELLE); da = s; if (erst) queueMicrotask(nachEntschieden);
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
    if (geld) try { await motor(p.kosten, gibKosten, "kosten"); } catch (e) { melde(e); setz({ KOSTEN: B.KOSTEN || null }); }
    if (lebt && B.ENTSCHIEDEN && (B.ENTSCHIEDEN.wahlen || []).length) try { const M = await motor(p.ausgang, (w, s) => { if (w.get("ENTSCHIEDEN")) gibEntschieden(w, s); }, "ausgang"); if (M) { if (E) E.halt(); E = M; } } catch (e) { melde(e); }
  })();
  const abTab = p.tabellen ? p.tabellen(/^zwilling_(entscheidung|bereich_stopp$)/, () => { if (lebt) dossiers(); }) : null;   // ④ aussi quand un dossier est décidé ailleurs (echtzeit:tabellen_1226)
  if (SITZUNG) zeige(B);
  return { fertig: los, neu: () => (E ? E.D.start() : los), stop() { lebt = false; if (abTab) abTab(); if (S) S.stop(); if (R) R.halt(); for (const M of [...zu]) M.halt(); } };
}
