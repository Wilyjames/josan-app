// ============================================================
//  V2 · QUELLEN · LOT H (version VUE) · LageUmfang.jsx — le choix « Umfang » de la Lage, mémorisé par profil (§10.2).
//  Clé concept:v2_lage_umfang_1218 (AUS) : useLageUmfang rend { an: false } et la Lage garde son choix d'aujourd'hui (octet).
//  Filtre d'AFFICHAGE seulement (modell.js) ; aucun droit, aucune écriture serveur.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { lageUmfangAn } from "./schalter.js";
import { umfangErlaubt, umfangLesen, umfangSchreiben, umfangWirksam, umfangQuelle, umfangText, umfangUmschalten, UMFANG_ALLE } from "./modell.js";

const AUS = Object.freeze({ an: false });
const lokal = () => { try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; } };

/** Le choix du profil (clé AN, profil du bureau) : { an, wirksam, gemerkt, setzen, sichtbar }. AUS : { an: false }. */
export function useLageUmfang(profil, sichtbar = [], { an = lageUmfangAn, speicher = lokal } = {}) {
  const ok = an() && umfangErlaubt(profil);
  // F49 (relecture compte 2, B QUELLEN H ; fenêtre DOSSIER) : le choix est mémorisé AVEC son profil ; si le profil change
  // (lecteur pas encore posé → profil connu, ou un autre profil dans le même onglet), le choix de CE profil est relu, jamais
  // celui du précédent, et un clic l'écrit sous la clé du bon profil.
  const [stand, setStand] = useState(() => (ok ? { profil, orte: umfangLesen(speicher(), profil) } : { profil: null, orte: [] }));
  if (!ok) return AUS;
  const gemerkt = stand.profil === profil ? stand.orte : umfangLesen(speicher(), profil);
  if (stand.profil !== profil) setStand({ profil, orte: gemerkt });   // état dérivé du profil (mise à jour pendant le rendu, gardée)
  const setzen = (orte) => { setStand({ profil, orte }); umfangSchreiben(speicher(), profil, orte); };
  return { an: true, gemerkt, setzen, sichtbar, wirksam: umfangWirksam(gemerkt, sichtbar) };
}

/** La source filtrée (AUS : la même source). */
export const umfangQuelleDazu = (quelle, u) => (u && u.an ? umfangQuelle(quelle, u.wirksam) : quelle);
/** Le libellé de l'en-tête (AUS : le libellé d'aujourd'hui, `alt`). */
export const umfangTextDazu = (u, alt) => (u && u.an ? tt(umfangText(u.wirksam)) : alt);

/** Le sélecteur (des boutons, aucune liste déroulante). AUS : `alt` (le choix d'aujourd'hui). */
export function umfangWahlDazu(u, alt) {
  if (!u || !u.an) return alt;
  const w = u.wirksam;
  return (
    <details className="v2l-umfang" data-v2-umfang={w.alle ? "alle" : "diese"}><summary>{tt("Umfang")}: {tt(umfangText(w))}</summary>
      <div className="v2l-chips" role="group" aria-label={tt("Umfang")}>
        <button type="button" className="v2l-chip" aria-pressed={w.alle} data-geste="v2-umfang-alle" onClick={() => u.setzen([])}>{tt(UMFANG_ALLE)}</button>
        {u.sichtbar.map((o) => <button key={o} type="button" className="v2l-chip" aria-pressed={!w.alle && w.orte.includes(o)} data-geste="v2-umfang-ort" data-ort={o} onClick={() => u.setzen(umfangUmschalten(w.orte, o))}>{tt("Baustelle")} {o}</button>)}
      </div>
      <p className="v2e-leise">{tt("Nur die Anzeige, nie die Rechte · je Profil gemerkt")}</p>
    </details>
  );
}
