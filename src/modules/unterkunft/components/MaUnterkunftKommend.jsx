// ============================================================
//  R34 · U5 — LE LOGEMENT À VENIR, CHEZ LE MITARBEITER.
//  Deux lectures, un seul magasin (`unterkunftRepository.liste`, la requête
//  que le panneau « MEINE UNTERKUNFT » lit déjà) et une seule comparaison
//  (`maUnterkunftAm` pour une nuit, `kommendeAufenthalte` pour la suite) :
//   · `SchichtUnterkunft` — sur la carte de la Schicht : la maison de CETTE
//     nuit, son adresse, son contact ;
//   · `MaUnterkunftKommend` — au profil : « Meine Unterkünfte (kommend) ».
//  Dans un fichier à part : App.jsx est cité par numéro de ligne, il ne
//  gagne que le montage, posé sur des lignes existantes. Aucun montant.
// ============================================================
import { useQuery } from "@tanstack/react-query"; import { telefonLink } from "../schirmRegeln.js"; import { heuteIso } from "../../../lib/dates.js";
import { tt } from "../../../i18n.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../repository.js";
import { maUnterkunftAm, kommendeAufenthalte, datumDe } from "../logic.js"; import { ohneStille } from "../stilleBetten.js";   // 04.11.2026 · AUD-D12-012 : TT.MM.JJJJ côté salarié

const lies = () => unterkunftRepository.liste();

/** La maison d'une nuit, PURE : rend null s'il n'y en a pas. */
export function SchichtUnterkunftAnzeige({ unterkuenfte = [], maId = "", name = "", datum = "", palette = false }) {
  if (!datum) return null;
  const uh = (maId && maUnterkunftAm(unterkuenfte, maId, datum)) || (name && maUnterkunftAm(unterkuenfte, name, datum));
  if (!uh) return null;
  const u = uh.unterkunft;
  // 08.11 MA-DESIGN-2c : `palette` — le Plan de la palette (colonne détail) la dessine en section, comme « Meine
  //   Fahrgemeinschaft » (titre à l'icône au trait, rangées mx-kv2, 📍 dans la boîte Emo) ; sans, la ligne d'avant.
  if (palette) return (
    <div className="mx-sd-sec mx-q-uk" data-anker="ma-schicht-unterkunft">
      <h4><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V10.5L12 5l7 5.5V21" /><path d="M9.5 21v-5h5v5" /></svg>{tt("Unterkunft")}</h4>
      <div className="mx-kv2">
        <span>{tt("Haus")}</span><b>{u.name}</b>
        {u.adresse ? <><span><span className="mx-emo" aria-hidden="true">📍</span> {tt("Adresse")}</span><b>{u.adresse}</b></> : null}
        {u.kontakt ? <><span>{tt("Kontakt")}</span><b>{telefonLink(u.kontakt) ? <a href={telefonLink(u.kontakt)}>{u.kontakt}</a> : u.kontakt}</b></> : null}
      </div>
    </div>
  );
  return (
    <div className="mc-line" data-anker="ma-schicht-unterkunft">
      🏠 <b>{u.name}</b>{u.adresse ? <> · 📍 {u.adresse}</> : null}{u.kontakt ? <> · ☎ {u.kontakt}</> : null}
    </div>
  );
}

export function SchichtUnterkunft(props) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: lies });
  return <SchichtUnterkunftAnzeige unterkuenfte={ohneStille(q.data || [])} {...props} />;
}

/** La liste « kommend », PURE. Vide = rien n'est rendu (le panneau du dessus
 *  dit déjà « aucune Unterkunft » pour aujourd'hui). */
export function MaUnterkunftKommendListe({ unterkuenfte = [], maId = "", name = "", heute = heuteIso() }) {   // MOD-1111 : le jour de BERLIN, comme la maison du jour au-dessus
  const liste = kommendeAufenthalte(unterkuenfte, { maId, name }, heute);
  if (!liste.length) return null;
  return (
    <div data-anker="ma-unterkunft-kommend" style={{ marginTop: 8 }}>
      <div className="hint"><b>{tt("Meine Unterkünfte (kommend)")}</b></div>
      {liste.map(({ unterkunft: u, belegung: b }) => (
        <div key={`${u.id}:${b.id || b.von}`} className="uk-fakten" data-anker="ma-unterkunft-kommend.eintrag">
          <span>🏠 {u.name}</span>
          <span>📆 {datumDe(b.von)} → {b.bis ? datumDe(b.bis) : tt("offen")}</span>
          {u.adresse ? <span>📍 {u.adresse}</span> : null}
          {u.kontakt ? <span>☎ {u.kontakt}</span> : null}
        </div>))}
    </div>
  );
}

export function MaUnterkunftKommend(props) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: lies });
  return <MaUnterkunftKommendListe unterkuenfte={ohneStille(q.data || [])} {...props} />;
}

export default MaUnterkunftKommendListe;
