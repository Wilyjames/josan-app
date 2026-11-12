// ============================================================
//  23.10.2026 · LE LIEU D'UNE SCHULUNG — un champ facultatif, et il voyage.
//
//  Ordre de le propriétaire §0 bis (780b40e76) : l'avis au Mitarbeiter porte « la
//  date, LE LIEU et l'intitulé ». Ma mesure (e8e323d2d) avait trouvé que le
//  modèle ne portait NI lieu NI heure : l'avis ne pouvait donc pas annoncer un
//  lieu, faute d'un endroit où l'écrire.
//
//  FACULTATIF VEUT DIRE FACULTATIF : un lieu vide ne pose rien — ni dans le
//  magasin (`clean(s.ort) || null`), ni dans l'avis (aucun morceau). Une
//  formation chez le client, dont le lieu se décide la veille, ne doit pas
//  obliger à inventer une adresse.
//
//  POURQUOI CE FICHIER EXISTE. `VerwaltungBereich.jsx` est cité 6291 fois par
//  numéro de ligne dans `docs` : un champ de formulaire y ajouterait deux ou
//  trois lignes et périmerait ces citations en silence. Le champ vit donc ici,
//  et là-bas une seule fin de ligne s'allonge.
//
//  Banc : `sim5-schulung-avis-ort-und-datum.test.js`.
// ============================================================
import { tt } from "../../../i18n.js";

export default function SchulungOrtFeld({ form, setForm }) {
  if (!form) return null;
  return (
    <label className="lbl" data-anker="verwaltung.schulung-ort">
      {tt("Ort (optional)")}
      <input className="inp" data-testid="schulung-ort" value={form.ort || ""}
        onChange={(e) => setForm({ ...form, ort: e.target.value })} />
    </label>
  );
}
