// ============================================================
//  TB C2 · 26.11.2026 — LES SOURCES DES RÈGLES NEUVES, POUR LE MONDE DE LA FILE (menueWelt de la coque).
//  Branché par UNE ligne de la coque (docs/tagesbericht/C2-APP-PATCH.md) : `...c2Menue` dans menueWeltBau.
//  CHAQUE CLÉ ÉTEINTE = RIEN : aucune requête montée (ni observer ni entrée de cache), aucune clé dans le monde ; toutes éteintes = LE MÊME
//  objet gelé vide à chaque rendu → menueWelt identique à hier, au bit près (banc c2-quellen.test.jsx).
//  Les requêtes réutilisent les clés de cache des modules (react-query : un seul appel réseau pour tous les lecteurs) ;
//  la nouvelle est celle des Anforderungen (team_anforderungen_lesen), seulement sous sa clé.
//  Pas encore lu → `undefined` (la règle se tait, nurWennGefragt) ; refusé/illisible → `null` (« nicht gemessen »).
// ============================================================
import { useSpaeter } from "../lib/start1223/spaeter.js";
import { useEffect } from "react"; import { useQueries } from "@tanstack/react-query";
import { readFromKarte } from "../data/backendFlag.js";
import { C2_SCHALTER, WIRD_GELESEN } from "../lib/entscheidungen.js";
import { anforderungQuellen, tauschOffenQuelle, lvAlarmQuelle, bestandNiedrigQuelle, fahrzeugBedarfQuelle, rechnungFehltQuelle } from "../lib/c2Quellen.js";
import { istProfil } from "../lib/roles.js";
import { berlinTag } from "../lib/dates.js";
import { rechteDienst } from "../lib/dienste.js";
import { anforderungenRepository } from "../modules/anforderungen/anforderungen.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { kannBearbeiten } from "../modules/antraege/logic.js";
import { lvCockpitLesen, LV_COCKPIT_QK } from "../modules/projekte/lvCockpit.js";
import { lvAlarme } from "../modules/projekte/lvLose.js";
import { lvAlarmeTracker } from "../modules/projekte/alarmZentrale.js";
import { trackerAn } from "../modules/projekte/trackerEinstellungen.js";
import { materialRepository } from "../modules/material/repository.js";
import { artikelStand } from "../modules/material/logic.js";
import { bestandNiedrigNotifikationen, BESTAND_NIEDRIG_PRAEFIX } from "../modules/notifications/ereignisse.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { fahrzeugBedarf, bedarfWochen } from "../modules/fuhrpark/planBedarf.js";
import { rechnungOffenListe } from "../modules/todo/logic.js"; import { rechnungWoche } from "../lib/hotfixChiffresEinsatz1215.js"; import { weekIndexForDate } from "../lib/woche.js";   // hotfix:chiffres_einsatz_1215
import { lvUrsacheAn, lvUrsachen } from "../lib/lvUrsache1220.js"; const lvKarte = () => { try { return readFromKarte() || {}; } catch { return {}; } };   import { lvReichweite, lvReichweiteAn, mitReichweite, reichweiteMerken } from "../lib/lvReichweite1222.js"; import { geplanteSchicht } from "../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js"; import { einsatzProjektLos } from "../modules/projekte/einsatzProjekt.js"; import { dayDate, isoDay } from "../lib/dates.js"; const LV_REGELN = { weekEinsaetze, geplanteSchicht, einsatzProjektLos, tagIso: (m, d) => { const x = m ? dayDate(m, d) : null; return x && !isNaN(x) ? isoDay(x) : ""; } };   // lot 20 (concept:v2_lv_ursache_1220, §4.2) : AUS = lvAlarmQuelle d'hier ; P1 22.12 (concept:v2_lv_ursache_reichweite_1222) : + la portée sur les Schichten, AUS = rien
import { mitVerbrauch } from "../modules/projekte/lvVerbrauch1213.js"; import { N3_SCHALTER, n3An } from "../lib/business1213.js";   // Z1 N3 (13.12)
import { ansichtenVon } from "../lib/roles.js"; import { sGet, sGetStand } from "../lib/storage.js"; import { lnRepository } from "../modules/ln/repository.js"; import { rechnungRepository, RECHNUNG_QK } from "../modules/ln/rechnungRepository.js"; import { dokumenteListeAbfrage } from "../lib/dokument/listenLeser.js"; import { arbeitsunfallRepository } from "../modules/arbeitsunfall/repository.js";
import { q2An } from "../modules/zwillingRegler/q2/schalter.js"; import { problemGemeldetQuelle } from "../modules/zwillingRegler/q2/chatProblem.js"; import { themenVon } from "../lib/roles.js"; import { zeitbefundLnAn, zeitbefundStatusAus, lnZeitbefundOffenQuelle } from "../modules/ln/zeitbefundLn1214.js";   /* MANQUE n°282 (14.12) */   // Z1 Q2 6.K2
import { zwillingEinsAn } from "../modules/planspielFassung/josan/schalter.js"; import { rechnungFehltMerken } from "../modules/ln/rechnungFehltStand.js"; import { rechnungFehltAlleWochen, rechnungUeberfaelligListe, wocheDerRechnung } from "../modules/ln/rechnungKreis1213.js"; import { bgFristListe } from "../modules/arbeitsunfall/bgFrist1213.js"; import { stundenOhneLvPosition } from "../modules/projekte/ohneLvPosition1213.js"; import { nachtragWartetListe } from "../modules/projekte/nachtragWartet1226.js"; import { torDarf, TOR_QK, traegerOhneRechtLesen, traegerOhneRechtListe, traegerRechtZeilen } from "../lib/n3TraegerOhneRecht1213.js"; import { genauMerken } from "../modules/zwillingNeu/kern/zielOrt.js"; import { kwSegment } from "../lib/navigation/adresse.js";   // Z1 N3 Q2 (13.12) · 6.V5

/** Z1 N3 (13.12) — les lectures des règles N3 : chacune sous SA clé ET pour un profil qui a la vue de la règle (sinon rien monté). */
export function n3Abfragen(drole = null) {
  const profil = istProfil(drole);
  const sicht = profil ? new Set(ansichtenVon(drole)) : new Set();
  const fehlt = profil && n3An(N3_SCHALTER.rechnungFehltAlle) && sicht.has("ln") && sicht.has("plan");
  const ueber = profil && n3An(N3_SCHALTER.rechnungUeberfaellig) && sicht.has("finanzen");
  const bg = profil && n3An(N3_SCHALTER.bgFrist) && sicht.has("medizinisch");
  const ohneLv = profil && n3An(N3_SCHALTER.ohneLv) && sicht.has("projekte"), ntWartet = profil && n3An(N3_SCHALTER.nachtragWartet) && sicht.has("projekte");
  const traeger = profil && torDarf(drole);   // Z1 N3 Q2 · 6.V5 : clé n3:q2_reste_1213, Administrator / GF (profil principal) seulement
  return { fehlt, ueber, bg, ohneLv, ...(traeger ? { traeger } : {}), ...(ntWartet ? { ntWartet } : {}), sig: [fehlt && "f", ueber && "u", bg && "b", ohneLv && "o", traeger && "t", ntWartet && "n"].filter(Boolean).join("") };
}
/** Le registre, et si on l'a vraiment lu : clé absente (`ungelesen`) n'est pas « leer » ; lecture tombée sans copie : null. */ const registerLesen = async () => { const r = await sGetStand("state:rechnreg", null); return r.wert || (r.gefallen ? null : { rows: [], ungelesen: true }); };
export const C2_LEER = Object.freeze({});

/** Les clés C2 allumées (« an » seulement ; carte illisible = rien). */
export function c2An() {
  let k;
  try { k = readFromKarte() || {}; } catch { k = {}; }
  const an = {};
  for (const [regel, schalter] of Object.entries(C2_SCHALTER)) if (k[schalter] === "an") an[regel] = true;
  return an;
}

/** Quelles lectures partent (k97p R4) : chaque requête n'est activée que sous SA clé ET pour un profil qui a le droit de lire
 *  ce qu'elle rapporte — le magasin des Anträge (Vorschuss compris) seulement pour qui décide un Tausch
 *  (`kannBearbeiten(drole, "tausch")`), le LV-Cockpit seulement avec le droit `projekte`. */
export function c2Abfragen(an = {}, drole = null) {
  const profil = istProfil(drole);
  const lvDarf = !!an.lv_alarm && profil && (() => { try { return !!rechteDienst.darf("projekte", drole); } catch { return false; } })();
  return {
    anforderungen: !!an.anforderung_ueberfaellig && profil,
    tausch: !!an.tausch_offen && profil && kannBearbeiten(drole, "tausch"),
    lv: lvDarf,
    material: !!an.bestand_niedrig && profil,
    fuhrpark: !!an.fahrzeug_bedarf && profil,
  };
}

/** Trois états d'une requête : pas lue → undefined, refusée → null, lue → la donnée. */
const stand = (q) => (!q ? undefined : q.isError ? null : q.isSuccess ? q.data : undefined);

export function useC2Quellen({ drole = null, week = null, data = null } = {}) {
  const an = c2An();
  const n3 = n3Abfragen(drole);   // Z1 N3 (13.12) : toutes clés N3 AUS → sig inchangé, aucune requête
  const q2p = istProfil(drole) && q2An() && themenVon(drole).includes("problem"); const zbLn = istProfil(drole) && zeitbefundLnAn() && ansichtenVon(drole).includes("ln");   /* MANQUE n°282 : concept:zeitbefund_ln_1214 AUS → sig inchangé, aucune requête */   // Z1 Q2 6.K2 : AUS → sig inchangé, aucune requête
  const sig = Object.keys(an).sort().join(",") + (n3.sig ? "|n3:" + n3.sig : "") + (q2p ? "|q2:p" : "") + (zbLn ? "|zb" : "");
  const profil = istProfil(drole);
  const ab = c2Abfragen(an, drole);
  // Réserve m3/tb-app2 (bus n1ik) : seules les requêtes ALLUMÉES sont montées (tableau filtré pour useQueries). Une clé
  // AUS ne monte AUCUN observer : les clés de cache partagées avec les modules (material, fuhrpark, sonstige_antraege,
  // LV) gardent leur cycle d'hier (la donnée inutilisée est effacée après gcTime).
  const lvDarf = ab.lv;
  const defs = [
    ab.anforderungen && { name: "anf", queryKey: ["c2", "anforderungen"], queryFn: () => anforderungenRepository.lesen(), retry: false, staleTime: 60000 },
    ab.tausch && { name: "tausch", queryKey: ["sonstige_antraege", "uebersicht"], queryFn: () => sonstigeAntraegeRepository.uebersicht() },
    (lvDarf || n3.ohneLv || n3.ntWartet) && { name: "lv", queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen },   // Z1 N3 MOYEN : la même lecture sert « Stunden ohne LV-Position »
    ab.material && { name: "mat", queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() },
    ab.fuhrpark && { name: "fp", queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht() },
    n3.fehlt && { name: "ln", queryKey: ["ln", "state"], queryFn: () => lnRepository.list() },   // Z1 N3 : mêmes clés de cache que le module LN
    n3.fehlt && { name: "dok", ...dokumenteListeAbfrage() },
    (n3.fehlt || n3.ueber) && { name: "reg", queryKey: ["n3", "rechnreg"], queryFn: registerLesen, staleTime: 60000 },
    n3.ueber && { name: "zuo", queryKey: RECHNUNG_QK, queryFn: () => rechnungRepository.list() },
    n3.traeger && { name: "tor", queryKey: TOR_QK, queryFn: () => traegerOhneRechtLesen(), retry: false, staleTime: 60000 },   // Z1 N3 Q2 · 6.V5
    n3.bg && { name: "vb", queryKey: ["n3", "verbandbuch"], queryFn: () => arbeitsunfallRepository.verbandbuch(), retry: false, staleTime: 60000 },
    q2p && { name: "msgs", queryKey: ["q2", "msgs"], queryFn: () => sGet("state:msgs", []), staleTime: 30000 }, zbLn && { name: "zbIst", queryKey: ["zb-ln-1214", "ist-status"], queryFn: async () => { const r = await sGetStand("state:ist", null); return r && !r.gefallen ? zeitbefundStatusAus(r.wert) : null; }, retry: false, staleTime: 60000 }, zbLn && { name: "zbLn", queryKey: ["ln", "zwilling-verhalten"], queryFn: () => sGet("state:ln", {}), staleTime: 60000 },   /* MANQUE n°282 : de state:ist, le statut seul (aucune heure) ; state:ln sous la clé de cache d'AlarmZwilling */   // Z1 Q2 6.K2
  ].filter(Boolean);
  const ergebnisse = useQueries({ queries: defs.map(({ name, ...q }) => q) });   // eslint-disable-line no-unused-vars
  const q = {};
  defs.forEach((d, i) => { q[d.name] = ergebnisse[i]; });
  const tag = sig ? berlinTag(new Date()) : "";
  const anfD = stand(q.anf), tauschD = stand(q.tausch), lvD = stand(q.lv), matD = stand(q.mat), fpD = stand(q.fp); const zbIstD = stand(q.zbIst), zbLnD = stand(q.zbLn);
  const lnD = stand(q.ln), dokD = stand(q.dok), regD = stand(q.reg), zuoD = stand(q.zuo), vbD = q.vb && q.vb.isError ? undefined : stand(q.vb); const torD = q.tor && q.tor.isError && q.tor.error && q.tor.error.code === "42501" ? undefined : stand(q.tor); const msgsD = stand(q.msgs);   // 6.V5 : un compte dont le profil PRINCIPAL n'est ni Administrator ni GF se tait (le serveur juge)   // Z1 N3 : un Verbandbuch refusé se tait (jamais « nicht gemessen » chez un profil sans lesen.verbandbuch)
  const laeuft = ergebnisse.some((e) => e.isPending);
  const c2W = useSpaeter(() => {
    if (!sig || !profil) return C2_LEER;
    const w = {}; const rfWoche = rechnungWoche(week, data && data.weeks, weekIndexForDate);   // hotfix:chiffres_einsatz_1215 : « Rechnung fehlt » mesurée sur la semaine EN COURS, pas sur celle ouverte à l'écran (AUS : `week`)
    if (an.anforderung_ueberfaellig) Object.assign(w, anforderungQuellen(anfD));
    if (ab.tausch) w.tauschOffen = tauschOffenQuelle(tauschD === undefined ? undefined : tauschD && tauschD.antraege);
    if (an.lv_alarm && lvDarf) {
      if (lvD === undefined || lvD === null) w.lvAlarm = lvD;
      else { const tr = trackerAn(); const basis = (tr ? lvAlarmeTracker : lvAlarme)(lvD.projekte, { reg: lvD.reg, zuordnung: lvD.zuordnung, nachtraege: lvD.nachtraege, trackerAn: tr, heute: tag }); const lvM = (n3An(N3_SCHALTER.lvVerbrauch) ? mitVerbrauch(basis, lvD.projekte, { nachtraege: lvD.nachtraege }) : basis).meldungen; w.lvAlarm = lvUrsacheAn(lvKarte()) ? lvUrsachen(lvM, lvD.projekte) : lvAlarmQuelle(lvM); if (lvUrsacheAn(lvKarte()) && lvReichweiteAn(lvKarte())) { const re = lvReichweite({ weeks: data && data.weeks, projekte: (lvD.projekte || []).filter((p) => p && !p.geloescht), heute: tag }, LV_REGELN); reichweiteMerken(re); w.lvAlarm = mitReichweite(w.lvAlarm, re); } }   // Z1 N3 HAUT 2 : + la consommation (AUS : hier)
    }
    if (an.bestand_niedrig) {
      w.bestandNiedrig = matD === undefined || matD === null || !Array.isArray(matD.inventar) ? (matD === undefined ? undefined : null)
        : bestandNiedrigQuelle(bestandNiedrigNotifikationen(matD.inventar, (a) => artikelStand(a, matD.bewegungen || []).imLager), BESTAND_NIEDRIG_PRAEFIX);
    }
    if (an.fahrzeug_bedarf) {
      w.fahrzeugBedarf = fpD === undefined || !data ? undefined : fpD === null ? null
        : fahrzeugBedarfQuelle(fahrzeugBedarf({ data, montage: bedarfWochen(new Date(`${tag}T12:00:00`)), mitarbeiter: (data.stammdaten && data.stammdaten.mitarbeiter) || [],
          fahrzeuge: fpD.fahrzeuge || [], zuordnungen: fpD.zuordnungen || [], fuehrerscheine: fpD.fuehrerscheine || {}, vorschlagMax: 0 }), tag);
    }
    if (an.rechnung_fehlt && !n3An(N3_SCHALTER.rechnungFehltAlle)) w.rechnungFehlt = rfWoche ? rechnungFehltQuelle(rechnungOffenListe(rfWoche), tag, { nurVergangen: zwillingEinsAn() }) : undefined;   // C2-UEBUNG M4 : la règle d’hier seulement sans la clé ; sans droit LN, un profil ne mesure rien
    if (n3.fehlt) w.rechnungFehlt = !data || lnD === undefined || dokD === undefined || regD === undefined ? undefined : lnD === null ? null   // Z1 N3 HAUT 6 + storno : toutes les semaines à LN accepté
      : rechnungFehltQuelle(rechnungFehltAlleWochen(data.weeks || [], { lnState: lnD || {}, dokumente: dokD, rechnreg: regD, heute: tag, fensterTage: rechnungFehltFenster() }), tag, { nurVergangen: zwillingEinsAn(), rechnreg: regD });   // C2-UEBUNG M4 : sans la semaine en cours
    if (n3.ueber) w.rechnungUeberfaellig = regD === undefined || zuoD === undefined ? undefined : regD === null || zuoD === null ? null : rechnungUeberfaelligListe(regD, zuoD, tag); if (n3.ueber) genauMerken("rechnung_ueberfaellig", w.rechnungUeberfaellig, (x) => { const wo = data ? wocheDerRechnung(x.id, data.weeks, regD) : null; return { view: "ln", such: [`rechnung:${x.id}`], ...(wo ? { weekTag: wo.tag, pfad: `/ln/${kwSegment(wo.monday)}` } : {}) }; });   // Z1 N3 HAUT 5 · MA-2 23.12 : la semaine de la facture, pour son bouton
    if (n3.bg) w.bgAnzeigeFrist = vbD === undefined ? undefined : bgFristListe(vbD, tag);   // Z1 N3 HAUT 9
    if (n3.ohneLv) w.stundenOhneLv = !data || lvD === undefined ? undefined : lvD === null ? null : stundenOhneLvPosition(lvD.projekte, { weeks: data.weeks || [], nachtraege: lvD.nachtraege, heute: tag });   // Z1 N3 MOYEN : heures sans position au LV
    if (n3.ntWartet) { w.nachtragWartet = lvD === undefined ? undefined : lvD === null ? null : nachtragWartetListe(lvD.projekte, lvD.nachtraege, tag); genauMerken("nachtrag_wartet", w.nachtragWartet, (x) => ({ view: "projekte", such: [`nachtrag:${x.id}`], projektId: x.projektId })); } if (n3.traeger) w.traegerOhneRecht = torD === undefined ? undefined : torD === null ? null : traegerOhneRechtListe(torD); if (n3.traeger) genauMerken("traeger_ohne_recht", traegerRechtZeilen(torD), (z) => ({ view: "stamm", such: [`recht.${z.recht}.${z.rolle}`] }));   // Z1 N3 Q2 · 6.V5 · MA-2 23.12 : le droit et la rôle, pour « Rechte öffnen »
    if (q2p) w.problemGemeldet = problemGemeldetQuelle(msgsD, data); if (zbLn) w.lnZeitbefundOffen = lnZeitbefundOffenQuelle({ weeks: data && data.weeks, status: zbIstD, ln: zbLnD, heute: tag });   /* MANQUE n°282 */   // Z1 Q2 6.K2 : le problème déclaré, lié à sa Schicht
    const laden = laeuft ? Object.keys(w).filter((k) => w[k] === undefined) : []; for (const k of Object.keys(w)) if (w[k] === undefined) delete w[k]; if (laden.length) w[WIRD_GELESEN] = Object.freeze(laden);   // P1 23.12 : demandée, pas encore arrivée — la bande ne dit plus « 0, ruhig »
    return Object.keys(w).length ? Object.freeze(w) : C2_LEER;
  }, [sig, profil, drole, ab.tausch, anfD, tauschD, lvD, lvDarf, matD, fpD, data, week, tag, lnD, dokD, regD, zuoD, vbD, torD, msgsD, zbIstD, zbLnD, laeuft], { leer: C2_LEER, bereit: !!(sig && profil), wer: drole }); useEffect(() => { rechnungFehltMerken(n3.fehlt ? c2W.rechnungFehlt : null); }, [c2W, n3.fehlt]); useChatEreignisse(c2W.problemGemeldet); return c2W;   /* V2 F16 · zwilling:chat_ereignis_1219 (AUS : aucun effet) */   // eslint-disable-line react-hooks/exhaustive-deps
}

/** Z1 N3 : la fenêtre de « Rechnung fehlt » en jours (read_from["business:rechnung_fehlt_fenster_tage"], 7 à 730 ; défaut 90). */
export function rechnungFehltFenster() {
  try { const v = +((readFromKarte() || {})["business:rechnung_fehlt_fenster_tage"]); return Number.isFinite(v) && v >= 7 && v <= 730 ? Math.round(v) : 90; } catch { return 90; }
} import { useChatEreignisse } from "../modules/v2/ansicht/kanal/chatHost.js"; import "./einmalTor1224.js";   /* C2-RELECTURE : la porte réseau de v2/kanal/einmal.js, posée ici hors v2 (= laden.js echtesRpc + zustandNeuLesen) ; AUS : jamais appelée */   // V2 F16 (19.12) : import en bas, sur la dernière ligne existante (aucune ligne décalée ni ajoutée ; C2-ROUGES-POSE-N)
