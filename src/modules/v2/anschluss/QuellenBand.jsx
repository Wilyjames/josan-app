// ============================================================
//  V2 · ANSCHLUSS · QuellenBand.jsx (V2-RACCORD LOT 4) — clé concept:v2_echte_daten_1217 AN : à la place du bandeau
//  « Kopie · alle Daten erfunden », l'état des sources réellement lues (gelesen / nicht gelesen) et ce qui n'est pas
//  vérifié. Rien n'est écrit ni envoyé : le bandeau le redit. Monté par ansicht/Teile.jsx (KopieBand, ligne complétée).
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js"; import { datumDe } from "../ansicht/datum1219.js";   /* fix:v2_r2_datum_1219 (AUS : la valeur inchangée) */
import { appStand, appStandAbonnieren, appStandZeiten } from "./appStand.js";
import { echtLesen, echtLesenVorabSchritte, laufBereit } from "./echt.js"; import { laufWorkerAn } from "./laufHintergrund.js";   // PERF-LAUF (clé perf:lauf_worker_1218, AUS)
import { pflichtQuellen } from "./quellen.js"; import { quelleVerweigert, NICHT_ERLAUBT, vertretungHoeren, vertretungStand } from "./vertretungErlaubt1221.js";   // fix:v2_vertretung_nicht_erlaubt_1221 (AUS : rien de changé)
import { tagVon } from "../kern/zeit.js";
import { v2ZusatzMelden, zusatzZuletzt } from "./zusatz.js";
import { quellenZeit, v2QuellenZeitAn, uhrText } from "./quellenZeit.js"; import { maxAlterFuer } from "./maxAlter.js"; import { quellenZeitVollAn, datumText } from "./quellenZeitVoll.js"; import { QuellenZeitVoll } from "./QuellenZeitVoll.jsx";   // K-R3 C3 (clé concept:v2_quellen_zeit_voll_1219 AUS : jamais monté) ; R3 (clé AUS : rien de changé) ; C2-BESOINS maxAlter (clé AUS : {})
import { appTorTeil } from "../kern/appTor.js";   // A61 (C) : la Zufuhr hors V2 (src/lib/v2Zufuhr.js), déposée par le module client de la base (hors V2)
import { v2EchteDatenAn } from "./schalter.js";
import { useLeser } from "./leserHook.js"; import { domaenenAlleAn, domaenenUebersicht } from "./domaenenAlle1219.js"; import { DomaenenZeilen } from "./DomaenenZeilen1219.jsx"; import { v2Werkzeuge } from "./werkzeugTor.js";   // LOT 4f : le hook vit dans un .js (react-refresh) ; K-R5 (concept:v2_domaenen_alle_1219, AUS : jamais monté)
import { quellenSicht, verweigertText } from "./sicht.js"; import { useSelbstStand } from "./selbstHook.js"; import { NICHT_SELBST } from "./selbstLesen.js";   /* fix:v2_selbst_lesen_1219 (AUS : null, rien lu) */ import { schalterAn } from "../../../lib/schalterKarte.js"; import { VOREINSTELLUNG } from "../zeit/voreinstellung.js"; export const V2_QUELLEN_ZUSTAENDIG = "fix:v2_quellen_zustaendig_1219"; const zustaendigAn = () => { try { return schalterAn(V2_QUELLEN_ZUSTAENDIG) === true; } catch { return false; } };   // BESOIN I120 (02) : 13.6 service responsable, clé fix:v2_quellen_zustaendig_1219 AUS = rien

/** LOT 4b (décision coordination 18.12) : LECTURE DÉDIÉE côté anschluss par la porte storage EXISTANTE (lib/storage.js
 *  `sGet`) et la file du catalogue (zwillingRegler/stand.js), chargées à la demande HORS V2 (A61 : src/lib/v2Zufuhr.js) : les modules
 *  .js de la V2 n'importent rien qui tire la paie (keine-paie). Clé AUS : rien chargé, rien lu. Aucune ligne dans les hôtes. */
export function zusatzAnstossen({ an = v2EchteDatenAn, sofort = false } = {}) {
  if (!an()) return null;
  // A61 (C, 19.12) : plus AUCUN import dynamique ici. Les règles des métiers, la réponse V1 (Machbarkeit), storage, le catalogue du
  // Regler et l'urteil médical se chargent HORS V2 (src/lib/v2Zufuhr.js, même corps qu'hier), déposé dans kern/appTor.js par
  const laden = appTorTeil("v2Zufuhr");   // le module client de la base, hors V2 (ligne A61 complétée) — la V2 ne voit que la porte.
  // Porte vide (banc, app pas encore chargée) : rien n'est lu, les outils restent absents → « nicht gelesen », comme un échec.
  if (typeof laden !== "function") return null;
  return Promise.resolve()
    .then(() => laden())
    .then((m) => m.v2ZusatzLaden({ an, sofort }))
    // même résultat qu'hier : la promesse de v2ZusatzMelden, ou null sur tout échec (« nicht gelesen »)
    .catch(() => null);
  // Vers la V2 : les outils des métiers par werkzeugTor.js et les RÉSULTATS de l'app (catalogue lu, urteil médical) par
  // zusatz.js — portes existantes, mêmes noms. QuellenBand n'atteint plus la paie (keine-paie : cliquet rétréci).
}

export const heuteIso = () => tagVon(Math.floor(Date.now() / 60000));
export const useAppStand = () => { useWocheSelbst(); return useSyncExternalStore(appStandAbonnieren, appStand, appStand); };   // fix:v2_wochenplan_selbst_1221 : AUS → useWocheSelbst ne fait rien
/** LOT 4e : le refus (sans profil, sans droit plan, ou droits pas lus) : une phrase, aucun chiffre, aucun lieu. */
export const Verweigert = ({ L }) => <p className="v2e-leise" data-v2-verweigert="">{tt(verweigertText(L))}</p>; const SELBST_SATZ = `Noch kein Wochenplan geöffnet: Wochenplan nicht gelesen (${NICHT_SELBST[0].grund}) Die übrigen Quellen liest die V2 selbst, nur lesend.`;   // fix:v2_selbst_lesen_1219
import { wocheSelbstAn, wocheSelbstAnstossen, NEU_LESEN_MS as WOCHE_NEU_MS } from "./wocheSelbst1221.js"; const useWocheSelbst = () => useEffect(() => { if (!wocheSelbstAn()) return undefined; wocheSelbstAnstossen({ abstand: 60000 }); const t = setInterval(() => wocheSelbstAnstossen({ abstand: 60000 }), WOCHE_NEU_MS); return () => clearInterval(t); }, []); const SELBST_SATZ_1221 = "Wochenplan noch nicht gelesen: die App lädt die Woche. Die übrigen Quellen liest die V2 selbst, nur lesend.";   /* fix:v2_wochenplan_selbst_1221 AN : la V2 fait lire le Wochenplan par l app (porte v2Zufuhr) ; plus de « bitte die Woche öffnen » ; AUS : rien */ const ZEIGEN = [...pflichtQuellen(["personal"]), "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"];   // les deux dernières : lues par le relais (LOT 4c) ; non lues, elles empêchent « bereit »

/** PERF-LAUF (clé perf:lauf_worker_1218 AN) : tant que le calcul n'est pas en cache, le bandeau se lit en deux tranches
 *  (echtLesenVorabSchritte) au lieu de tout calculer pendant le rendu. Clé AUS : rien (null), jamais appelé à vide. */
function useVorab(stand, L, q0) {
  const [x, setX] = useState(null);
  const an = laufWorkerAn();
  useEffect(() => {
    if (!an || !L.darf.plan || q0) return undefined;
    let lebt = true;
    echtLesenVorabSchritte(stand, { heute: heuteIso() }).then((q) => { if (lebt) setX({ stand, q }); }, () => {});
    return () => { lebt = false; };
  }, [an, stand, L, q0]);
  return an && x && x.stand === stand ? x.q : null;
}

import { messwertLueckenAn, sollIstAusLauf } from "./messwertLuecken1220.js"; import { MesswertBand } from "./MesswertBand1220.jsx";   /* fix:v2_messwert_luecken_1220 (concept 19.2 ; AUS : le bandeau d'avant, à l'octet) */ export function QuellenBand() {
  const stand = useAppStand();
  const L = useLeser(); useSyncExternalStore(vertretungHoeren, vertretungStand, vertretungStand);   // fix:v2_vertretung_nicht_erlaubt_1221 : le refus du serveur redessine le bandeau
  useEffect(() => { if (stand && L.darf.plan) zusatzAnstossen(); }, [stand, L]); const selbst = useSelbstStand(stand, L);   // fix:v2_selbst_lesen_1219 AN, sans plan : les sources lues par la V2 elle-même (le Wochenplan reste non lu)
  const q0 = useMemo(() => (selbst ? { ...echtLesen(selbst, { heute: heuteIso() }), gelesen: false, selbst: true } : L.darf.plan && (!laufWorkerAn() || laufBereit(stand, { heute: heuteIso() })) ? echtLesen(stand, { heute: heuteIso() }) : null), [stand, L, selbst]);
  const vorab = useVorab(stand, L, q0);   // PERF-LAUF AN : la lecture sans le gros calcul, en tranches, hors du rendu
  const q = q0 || vorab;
  if (!q && L.darf.plan && laufWorkerAn()) return <div className="v2e-kopie" role="note" data-v2-quellen="" data-gelesen="nein" data-v2-liest=""><p>{tt("Die Woche wird gelesen …")}</p></div>;
  if (!q) return <div className="v2e-kopie" role="note" data-v2-quellen="" data-gelesen="nein"><Verweigert L={L} /></div>;
  const qs = quellenSicht(q.a.quellen, L);
  return (
    <div className="v2e-kopie" role="note" style={{ flexDirection: "column", alignItems: "flex-start" }} data-v2-quellen="" data-gelesen={q.gelesen ? "ja" : "nein"}>
      <p><b>{tt("Echte Daten · nur lesen")}</b> · {tt("nichts wird gespeichert, niemand wird benachrichtigt")}{q.von ? (quellenZeitVollAn() && v2QuellenZeitAn() ? ` · ${datumText(q.von)} – ${datumText(q.bis)}` : datumDe(` · ${q.von} – ${q.bis}`)) : ""}</p>
      {q.gelesen ? null : <p>{tt(q.selbst ? (wocheSelbstAn() ? SELBST_SATZ_1221 : SELBST_SATZ) : "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.")}</p>}
      {v2QuellenZeitAn() ? (quellenZeitVollAn() ? <QuellenZeitVoll key={String(quelleVerweigert("Vertretungsplan"))} q={q} stand={stand} L={L} anstossen={zusatzAnstossen} /> : <QuellenZeit key={String(quelleVerweigert("Vertretungsplan"))} q={q} stand={stand} L={L} />) : <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {ZEIGEN.map((k) => { const s = qs[k] === "gelesen" ? "gelesen" : quelleVerweigert(k) ? NICHT_ERLAUBT : "nicht gelesen"; return <span key={k} className="v2e-chip" data-quelle={k} data-gelesen={s === "gelesen" ? "ja" : "nein"} {...(s === NICHT_ERLAUBT ? { "data-zustand": NICHT_ERLAUBT } : {})}>{tt(k)}: {tt(s)}</span>; })}
      </div>}{messwertLueckenAn() && v2QuellenZeitAn() && L.darf.plan && q.von ? <MesswertBand {...sollIstAusLauf(q.gelesen && !q.selbst ? laufBereit(stand, { heute: heuteIso() }) : null, { von: q.von, bis: q.bis, gelesen: ZEIGEN.filter((k) => qs[k] === "gelesen"), wochenplanGelesen: qs.Wochenplan === "gelesen" })} /> : null}
      {domaenenAlleAn() ? null : <p className="v2e-leise" data-v2-nicht-geprueft="">{tt(q.nichtGeprueft)}</p>}{/* K-R5b : AN, les lignes par domaine le disent (dont la V1 Machbarkeit) */}
      {domaenenAlleAn() ? null : <p className="v2e-leise" data-v2-v1="">{tt(q.v1)}</p>}{domaenenAlleAn() ? <DomaenenZeilen zeilen={domaenenUebersicht(laufBereit(stand, { heute: heuteIso() }), { werkzeuge: v2Werkzeuge(), L })} /> : null}{/* K-R5 : clé concept:v2_domaenen_alle_1219, AUS = rien */}
    </div>
  );
}

/** R3 (concept:v2_quellen_zeit_1218 AN) : chaque source avec son état (6 états), son heure de lecture, les semaines voisines,
 *  et « Neu lesen » (les sources que la V2 lit elle-même ; le Wochenplan, l'app le relit en ouvrant la semaine). */
function QuellenZeit({ q, stand, L }) {
  const [liest, setLiest] = useState(false);
  const [versuch, setVersuch] = useState(() => zusatzZuletzt());
  const mA = maxAlterFuer(), z = useMemo(() => quellenZeit(q.a, { zeiten: appStandZeiten(), weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA }), [q, stand, L, mA]);   // I22 : maxAlterFuer() hors du useMemo, dans ses dépendances (bascule à chaud)
  const neuLesen = () => {
    setLiest(true);
    Promise.resolve(zusatzAnstossen({ sofort: true })).finally(() => { setLiest(false); setVersuch(zusatzZuletzt()); });
  };
  return (
    <div data-v2-quellen-zeit="">
      <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {z.zeilen.map((r) => <span key={r.quelle} className="v2e-chip" data-quelle={r.quelle} data-zustand={r.zustand} data-gelesen={r.zustand === "gelesen" ? "ja" : "nein"} title={tt(r.schluss)}>{tt(r.text)}</span>)}
      </div>
      {z.wochen ? <p className="v2e-leise" data-v2-nachbarwochen="">{tt(z.wochen.text)}</p> : null}
      {z.gueltigkeit ? <p className="v2e-leise" data-v2-gueltigkeit="">{tt(z.gueltigkeit)}</p> : null}
      <p className="v2e-leise">
        <button type="button" className="v2e-knopf" data-v2-neu-lesen="" disabled={liest} title={liest ? tt("Die Quellen werden gerade gelesen.") : undefined} onClick={neuLesen}>{tt(liest ? "Wird gelesen …" : "Neu lesen")}</button>
        {" "}{tt("Fuhrpark, Material, Unterkünfte, Verwaltung und Katalog werden neu gelesen; den Wochenplan liest die App beim Öffnen der Woche.")}
        {versuch != null ? ` · ${tt("letzter Versuch")} ${uhrText(Math.floor(versuch / 60000))}` : ""}
      </p>{zustaendigAn() ? <p className="v2e-leise" data-v2-zustaendig="">{tt("Zuständig für den Wochenplan")}: {tt(VOREINSTELLUNG.zustaendig.text)}</p> : null}
    </div>
  );
}
