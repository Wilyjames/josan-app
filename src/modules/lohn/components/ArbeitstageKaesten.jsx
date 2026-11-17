// ============================================================
//  T44 · P1 P54 (d2) · (c) — LES CASES « ARBEITSTAGE » DE LA FICHE.
//
//  M6 (rv0j) : ici, dans Lohn › Büro-Personal, à côté de « Urlaub/J. ».
//
//  SIX CASES, Mo…Sa. **Le dimanche n'est pas offert** — un jour de congé
//  dominical n'existe pas dans cette maison, et l'offrir inviterait à l'erreur.
//
//  AUCUNE CASE COCHÉE N'EST ÉCRITE QUAND ELLES DISENT lun–ven : « absent =
//  lun–ven » est l'état de tout le monde aujourd'hui, et on n'écrit pas une
//  donnée pour dire l'état d'aujourd'hui (voir `arbeitstageUmschalten`).
//
//  CE QUE CES CASES CHANGENT, ET IL FAUT LE LIRE AVANT DE COCHER : sous les
//  deux clés, elles commandent le DÉCOMPTE des congés de cette personne. Le
//  texte sous les cases le dit, parce qu'une case qui touche au congé ne doit
//  pas se cocher à l'aveugle.
//
//  Droits : AUCUN de neuf. Le champ suit la fiche (`darfFicheAendern`), comme
//  « Urlaubsanspruch » juste au-dessus.
// ============================================================
import { tt } from "../../../i18n.js";
import { ARBEITSTAGE_WAHL, ARBEITSTAGE_KURZ, ARBEITSTAGE_LANG, arbeitstagAn, arbeitstageUmschalten } from "../arbeitstageFeld.js";

export default function ArbeitstageKaesten({ wert = null, onChange = null, disabled = false, anker = "lohn.buero-personal.arbeitstage" }) {
  return (
    <div style={{ marginTop: 8 }} data-anker={anker}>
      <span className="fns">{tt("Arbeitstage")}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
        {ARBEITSTAGE_WAHL.map((t) => (
          <label className="lbl" key={t} style={{ margin: 0 }}>
            <input type="checkbox" disabled={disabled} checked={arbeitstagAn(wert, t)}
              aria-label={tt(ARBEITSTAGE_LANG[t])} data-tag={t}
              onChange={() => onChange && onChange(arbeitstageUmschalten(wert, t))} />
            {" "}{tt(ARBEITSTAGE_KURZ[t])}
          </label>
        ))}
      </div>
      <div className="fns" style={{ marginTop: 2 }}>
        {tt("Diese Tage zählen den Urlaub dieser Person. Ohne Angabe: Montag bis Freitag.")}
      </div>
    </div>
  );
}
