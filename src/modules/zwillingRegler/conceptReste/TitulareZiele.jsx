// Z1-HF4 (13.12.2026) : R10 « Titulare » et « Ziele je Profil », déplacés de ReglerReste.jsx À L'IDENTIQUE (même rendu) : la
// Übersicht premium (reglerPremium/UebersichtVerlaufPremium.jsx) les tire d'ici, plus de ReglerReste.jsx — le cycle d'import
// ReglerReste → reglerPremium/index → UebersichtVerlaufPremium → ReglerReste est rompu (banc-garde zwilling-keine-zyklen-1213).
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useTitulare } from "./reglerReste.js";
import ReglerMatrixZiele from "./ReglerMatrixZiele.jsx";
import { farbeAn } from "../farbePremium.js";
import { ZRR_CSS as CSS } from "./reglerResteStil.js";

const profilText = (p) => tt(DROLE_LABEL[p] || p || "");

/** Le serveur écrit « Ohne Namen » pour un compte sans nom (migration 20261213170000) ; l'écran dit « Konto ohne Namen ». */
const ohneNamen = (n) => { const t = String(n == null ? "" : n).trim(); return !t || /^ohne namen?$/i.test(t); };
/** R10 : qui tient le profil. `liste` : bancs et scènes ; sinon la lecture commune. */
export function Titulare({ profil, konten = null, liste = undefined }) {
  const gelesen = useTitulare(liste === undefined);
  const t = liste !== undefined ? liste : gelesen;
  const z = Array.isArray(t) ? t.find((x) => x.profil === profil) : null;
  return (
    <span className="zrr-tit" data-anker="zwilling.regler.titulare" data-profil={profil}>
      <style>{CSS}</style>
      {z ? (z.titulare.length
        ? z.titulare.map((x, i) => { const ohne = farbeAn() && ohneNamen(x.name); const name = ohne ? tt("Konto ohne Namen") : x.name;   // Z1 FARBE-R : zwilling:farbe_premium_1213 — AUS : le nom tel que le serveur l'écrit
          return <span key={i} title={name} {...(x.abwesend ? { "data-abwesend": "" } : {})} {...(ohne ? { "data-zp-ohne-name": "" } : {})}>{name}{x.abwesend ? ` · ${tt("abwesend")}` : ""}</span>; })
        : <em>{tt("Niemand trägt dieses Profil")}</em>)
        : t && t.fehler ? <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")} · ` : ""}{tt("Namen nicht gelesen")}</small>
          : <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")}` : "–"}</small>}
    </span>
  );
}

/** Les objectifs de chaque profil (ch. 11) sous le tableau premium de la Übersicht — la matrice d'hier les avait par carte. */
export function ZieleJeProfil({ profile = [] }) {
  if (!profile.length) return null;
  return (
    <section className="zrr-ziele" aria-label={tt("Ziele je Profil")} data-anker="zwilling.regler.ziele-je-profil">
      <style>{CSS}</style>
      <h3>{tt("Ziele je Profil")}<small>{tt("Startwerte, solange die Leitung nichts festgelegt hat")}</small></h3>
      <ul>
        {profile.map((p) => <li key={p}><b>{profilText(p)}</b><ReglerMatrixZiele profil={p} /></li>)}
      </ul>
    </section>
  );
}
