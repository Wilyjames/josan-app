// ============================================================
//  V2 · ANSCHLUSS · QuellenBand.jsx (V2-RACCORD LOT 4) — clé concept:v2_echte_daten_1217 AN : à la place du bandeau
//  « Kopie · alle Daten erfunden », l'état des sources réellement lues (gelesen / nicht gelesen) et ce qui n'est pas
//  vérifié. Rien n'est écrit ni envoyé : le bandeau le redit. Monté par ansicht/Teile.jsx (KopieBand, ligne complétée).
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js"; import { datumDe } from "../ansicht/datum1219.js";   /* fix:v2_r2_datum_1219 (AUS : la valeur inchangée) */
import { appStand, appStandAbonnieren, appStandZeiten } from "./appStand.js";
import { echtLesen, echtLesenVorabSchritte, laufBereit } from "./echt.js"; import { laufWorkerAn } from "./laufHintergrund.js";   // PERF-LAUF (clé perf:lauf_worker_1218, AUS)
import { pflichtQuellen } from "./quellen.js";
import { tagVon } from "../kern/index.js";
import { v2ZusatzMelden, zusatzZuletzt } from "./zusatz.js";
import { quellenZeit, v2QuellenZeitAn, uhrText } from "./quellenZeit.js";   // R3 (clé AUS : rien de changé)
import { v2WerkzeugeSetzen } from "./werkzeugTor.js";
import { v2EchteDatenAn } from "./schalter.js";
import { useLeser } from "./leserHook.js";   // LOT 4f : le hook vit dans un .js (react-refresh)
import { quellenSicht, verweigertText } from "./sicht.js";
import { useSelbstStand, selbstAnstossen } from "./selbstHook.js"; import { selbstAn, NICHT_SELBST } from "./selbstLesen.js";   // fix:v2_selbst_lesen_1219 (AUS : null, rien lu)

/** LOT 4b (décision coordination 18.12) : LECTURE DÉDIÉE côté anschluss par la porte storage EXISTANTE (lib/storage.js
 *  `sGet`) et la file du catalogue (zwillingRegler/stand.js), chargées à la demande ici (composant d'écran) : les modules
 *  .js de la V2 n'importent rien qui tire la paie (keine-paie). Clé AUS : rien chargé, rien lu. Aucune ligne dans les hôtes. */
export function zusatzAnstossen({ an = v2EchteDatenAn, sofort = false } = {}) {
  if (!an()) return null;
  // LOT 4f : les règles des métiers (véhicule, places, stock, plan matériel, recherche de logement) et la réponse V1
  // (Machbarkeit) — chargées ici, à la demande, déposées dans werkzeugTor.js ; un échec laisse l'outil absent (« nicht gelesen »).
  const werkzeuge = Promise.all([import("../../fuhrpark/logic.js"), import("../../fahrgemeinschaft/logic.js"), import("../../material/logic.js"),
    import("../../unterkunft/entscheidung.js"), import("../../einsatzsteuerung/wochePruefen.js")])
    .then(([fp, fg, mat, uk, wp]) => v2WerkzeugeSetzen({ fahrzeugNutzungssperre: fp.fahrzeugNutzungssperre, fuehrerscheinStatus: fp.fuehrerscheinStatus,
      sitzplaetze: fg.sitzplaetze, artikelStand: mat.artikelStand, materialVerlauf: mat.materialVerlauf, suchLinks: uk.suchLinks, suchFiche: uk.suchFiche,
      wochePruefen: wp.wochePruefen }))
    .catch(() => null);
  return Promise.all([import("../../../lib/storage.js"), import("../../zwillingRegler/stand.js"), import("../../verwaltung/medizinUrteil.js"), werkzeuge])
    .then(([st, ks, mz]) => v2ZusatzMelden(st.sGet, { an, sofort, katalog: () => { const k = ks.verteilungStand(); return k ? [...k.zeilen].map(([id, profile]) => ({ id, profile })) : null; },
      dossierSichtbar: () => !mz.medizinVerdeckt() }))   // LOT 4c : pièces médicales masquées → dossier non passé
    .catch(() => null);
}

export const heuteIso = () => tagVon(Math.floor(Date.now() / 60000));
export const useAppStand = () => useSyncExternalStore(appStandAbonnieren, appStand, appStand);
/** LOT 4e : le refus (sans profil, sans droit plan, ou droits pas lus) : une phrase, aucun chiffre, aucun lieu. */
export const Verweigert = ({ L }) => <p className="v2e-leise" data-v2-verweigert="">{tt(verweigertText(L))}</p>;
const SELBST_SATZ = `Noch kein Wochenplan geöffnet: Wochenplan nicht gelesen (${NICHT_SELBST[0].grund}) Die übrigen Quellen liest die V2 selbst, nur lesend.`;   // fix:v2_selbst_lesen_1219
const ZEIGEN = [...pflichtQuellen(["personal"]), "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"];   // les deux dernières : lues par le relais (LOT 4c) ; non lues, elles empêchent « bereit »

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

export function QuellenBand() {
  const stand = useAppStand();
  const L = useLeser();
  useEffect(() => { if (stand && L.darf.plan) zusatzAnstossen(); }, [stand, L]);
  const selbst = useSelbstStand(stand, L);   // fix:v2_selbst_lesen_1219 AN, sans plan : les sources lues par la V2 elle-même (le Wochenplan reste non lu)
  const q0 = useMemo(() => (selbst ? { ...echtLesen(selbst, { heute: heuteIso() }), gelesen: false, selbst: true } : L.darf.plan && (!laufWorkerAn() || laufBereit(stand, { heute: heuteIso() })) ? echtLesen(stand, { heute: heuteIso() }) : null), [stand, L, selbst]);
  const vorab = useVorab(stand, L, q0);   // PERF-LAUF AN : la lecture sans le gros calcul, en tranches, hors du rendu
  const q = q0 || vorab;
  if (!q && L.darf.plan && laufWorkerAn()) return <div className="v2e-kopie" role="note" data-v2-quellen="" data-gelesen="nein" data-v2-liest=""><p>{tt("Die Woche wird gelesen …")}</p></div>;
  if (!q) return <div className="v2e-kopie" role="note" data-v2-quellen="" data-gelesen="nein"><Verweigert L={L} /></div>;
  const qs = quellenSicht(q.a.quellen, L);
  return (
    <div className="v2e-kopie" role="note" style={{ flexDirection: "column", alignItems: "flex-start" }} data-v2-quellen="" data-gelesen={q.gelesen ? "ja" : "nein"}>
      <p><b>{tt("Echte Daten · nur lesen")}</b> · {tt("nichts wird gespeichert, niemand wird benachrichtigt")}{q.von ? datumDe(` · ${q.von} – ${q.bis}`) : ""}</p>
      {q.gelesen ? null : <p>{tt(q.selbst ? SELBST_SATZ : "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.")}</p>}
      {v2QuellenZeitAn() ? <QuellenZeit q={q} stand={stand} L={L} /> : <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {ZEIGEN.map((k) => { const s = qs[k] === "gelesen" ? "gelesen" : "nicht gelesen"; return <span key={k} className="v2e-chip" data-quelle={k} data-gelesen={s === "gelesen" ? "ja" : "nein"}>{tt(k)}: {tt(s)}</span>; })}
      </div>}
      <p className="v2e-leise" data-v2-nicht-geprueft="">{tt(q.nichtGeprueft)}</p>
      <p className="v2e-leise" data-v2-v1="">{tt(q.v1)}</p>
    </div>
  );
}

/** R3 (concept:v2_quellen_zeit_1218 AN) : chaque source avec son état (6 états), son heure de lecture, les semaines voisines,
 *  et « Neu lesen » (les sources que la V2 lit elle-même ; le Wochenplan, l'app le relit en ouvrant la semaine). */
function QuellenZeit({ q, stand, L }) {
  const [liest, setLiest] = useState(false);
  const [versuch, setVersuch] = useState(() => zusatzZuletzt());
  const z = useMemo(() => quellenZeit(q.a, { zeiten: appStandZeiten(), weeks: stand ? stand.weeks : null, von: q.von, L }), [q, stand, L]);
  const neuLesen = () => {
    setLiest(true);
    Promise.all([zusatzAnstossen({ sofort: true }), !stand && selbstAn() ? selbstAnstossen({ sofort: true }) : null]).finally(() => { setLiest(false); setVersuch(zusatzZuletzt()); });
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
      </p>
    </div>
  );
}
