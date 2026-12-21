// ============================================================
//  PROJEKTIERUNG · LES PETITS SIGNES DES BOUTONS PRINCIPAUX
//
//  Un trait net dans un rond, à la couleur du texte du bouton : la flèche
//  qui descend sur son socle (« herunterladen »), le plus (« anlegen »).
//  Purement décoratif : `aria-hidden`, le bouton dit déjà ce qu'il fait.
// ============================================================
const PFAD = {
  herunter: "M12 4.5v10.5M7.5 10.8 12 15.3l4.5-4.5M5.5 19.5h13",
  plus: "M12 5.5v13M5.5 12h13",
};

/** @param {{art?: "herunter"|"plus"}} p */
export function Zeichen({ art = "herunter" }) {
  return (
    <span className="pj-zeichen" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={PFAD[art] || PFAD.herunter} /></svg>
    </span>
  );
}

export default Zeichen;
