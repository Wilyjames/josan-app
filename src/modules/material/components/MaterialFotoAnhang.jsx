// ============================================================
//  MA v22 · mtTFoto — « 📷 Foto oder Dokument » (carte Übergabe, côté MA).
//  Le VRAI <input type="file"> reste dans le DOM, posé en transparence sur tout le bouton :
//  clavier, lecteur d'écran et sélecteur natif du téléphone fonctionnent comme avant ;
//  la maquette ne change que ce qu'on VOIT (sous-ligne, état « bereit », aperçu, retrait).
//  Facultatif : aucune règle de décision n'en dépend. Pas d'attribut `capture` : il
//  ferait de la caméra le seul chemin et fermerait galerie et PDF ; l'appareil photo est
//  déjà proposé par le sélecteur du téléphone (accept="image/*").
// ============================================================
import { tt } from "../../../i18n.js";
import { prepFile } from "../../../lib/files.js";
import { fotoAnhangZustand } from "../maFotoAnhang.js";

export default function MaterialFotoAnhang({ foto = null, onFoto, onFehler, nurLesen = false }) {
  const z = fotoAnhangZustand(foto);
  return (
    <div className="ma-mat-foto no-print" data-anker="material-ma-foto-anhang" data-bereit={z.bereit ? "1" : "0"}>
      <label className={"ma-mat-foto-btn" + (z.bereit ? " ok" : "")}>
        <input type="file" accept="image/*,application/pdf" className="ma-mat-foto-input" disabled={nurLesen}
          aria-label={tt("Foto oder Dokument")}
          onChange={async (e) => {
            const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
            try { onFoto && onFoto(await prepFile(f, 1600)); } catch (err) { onFehler && onFehler(err.message); }
          }} />
        <span className="ma-mat-foto-ic" aria-hidden="true">{z.bereit ? "✓" : "📷"}</span>
        <span className="ma-mat-foto-tx">
          <b>{z.bereit ? z.name : tt("Foto oder Dokument")}</b>
          <small>{z.bereit ? tt("bereit") : tt("zeigt, was wirklich da ist")}</small>
        </span>
      </label>
      {z.bereit && z.istBild && <img className="ma-mat-foto-vorschau" src={foto.data} alt={tt("Vorschau der angehängten Datei")} />}
      {z.bereit && <button type="button" className="btn-ghost ma-mat-foto-weg" data-anker="material-ma-foto-entfernen"
        aria-label={tt("Foto entfernen")} onClick={() => onFoto && onFoto(null)}>×</button>}
    </div>
  );
}
