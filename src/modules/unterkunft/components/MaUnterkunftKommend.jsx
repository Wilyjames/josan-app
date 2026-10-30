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
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";
import { unterkunftRepository, UNTERKUNFT_QK } from "../repository.js";
import { maUnterkunftAm, kommendeAufenthalte } from "../logic.js";

const lies = () => unterkunftRepository.liste();

/** La maison d'une nuit, PURE : rend null s'il n'y en a pas. */
export function SchichtUnterkunftAnzeige({ unterkuenfte = [], maId = "", name = "", datum = "" }) {
  if (!datum) return null;
  const uh = (maId && maUnterkunftAm(unterkuenfte, maId, datum)) || (name && maUnterkunftAm(unterkuenfte, name, datum));
  if (!uh) return null;
  const u = uh.unterkunft;
  return (
    <div className="mc-line" data-anker="ma-schicht-unterkunft">
      🏠 <b>{u.name}</b>{u.adresse ? <> · 📍 {u.adresse}</> : null}{u.kontakt ? <> · ☎ {u.kontakt}</> : null}
    </div>
  );
}

export function SchichtUnterkunft(props) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: lies });
  if (q.isError) return <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("Unterkunft konnte nicht geladen werden.")} />;   // K1-FEHLERTEXTE-2 (G6)
  return <SchichtUnterkunftAnzeige unterkuenfte={q.data || []} {...props} />;
}

/** La liste « kommend », PURE. Vide = rien n'est rendu (le panneau du dessus
 *  dit déjà « aucune Unterkunft » pour aujourd'hui). */
export function MaUnterkunftKommendListe({ unterkuenfte = [], maId = "", name = "", heute = new Date() }) {
  const liste = kommendeAufenthalte(unterkuenfte, { maId, name }, heute);
  if (!liste.length) return null;
  return (
    <div data-anker="ma-unterkunft-kommend" style={{ marginTop: 8 }}>
      <div className="hint"><b>{tt("Meine Unterkünfte (kommend)")}</b></div>
      {liste.map(({ unterkunft: u, belegung: b }) => (
        <div key={`${u.id}:${b.id || b.von}`} className="uk-fakten" data-anker="ma-unterkunft-kommend.eintrag">
          <span>🏠 {u.name}</span>
          <span>📆 {b.von} → {b.bis || tt("offen")}</span>
          {u.adresse ? <span>📍 {u.adresse}</span> : null}
          {u.kontakt ? <span>☎ {u.kontakt}</span> : null}
        </div>))}
    </div>
  );
}

export function MaUnterkunftKommend(props) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: lies });
  if (q.isError) return <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("Kommende Unterkünfte konnten nicht geladen werden.")} />;   // K1-FEHLERTEXTE-2 (G6)
  return <MaUnterkunftKommendListe unterkuenfte={q.data || []} {...props} />;
}

export default MaUnterkunftKommendListe;
