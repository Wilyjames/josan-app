// ============================================================
//  D5 · 30.09.2026 (clause 219) — L'ÉCRAN « MEINE AUFGABEN », CÂBLÉ.
//
//  POURQUOI CE FICHIER EXISTE, ET POURQUOI IL EST SI COURT. `AufgabePanel`
//  (D2) ne lit rien : il reçoit ses tâches en propriété et rend ce qu'on lui
//  donne — c'est ce qui le rend mesurable au banc, et cela ne change pas ici.
//  Il lui manquait donc UN appelant qui lise le magasin. La coque
//  (`src/legacy/App.jsx`) ne peut pas le faire : un `useKoordination` posé à
//  sa racine lirait le magasin des tâches à CHAQUE rendu de l'application,
//  pour tous les profils et sur tous les écrans, y compris ceux qui ne
//  parlent pas de tâches. Le hook vit donc ici, dans un composant monté
//  seulement quand la vue s'ouvre.
//
//  `null` N'EST PAS `[]`, ET C'EST TOUT L'OBJET DE CE FICHIER. Tant que la
//  porte n'a pas répondu, le panneau reçoit `null` et le DIT (« la liste n'a
//  pas été lue ») ; il n'écrit jamais « aucune tâche » sur une lecture qui n'a
//  pas eu lieu. Le hook, lui, replie sur `[]` pour ses quinze autres
//  appelants : c'est `gelesen` qui tranche, et c'est le seul champ neuf.
// ============================================================
import AufgabePanel from "./AufgabePanel.jsx";
import ErinnerungenSenden from "./ErinnerungenSenden.jsx";
import { useKoordination } from "../../koordination/hooks.js"; import MeineAufgabenZwilling from "../../zwillingRegler/verhalten/AufgabenZwilling.jsx";

export default function AufgabeSchirm({
  drole = "", kontoId = "", akteur = "", schreibRechte = null,
  gewaehltId = "", toast = null, onGoto = null,
}) {
  // `drole` est le PROFIL — la porte en a besoin pour juger le droit ; `akteur`
  // est la PERSONNE, celle qui sera nommée dans l'historique de la tâche.
  const ko = useKoordination({ drole, akteur, schreibRechte });
  return (<><MeineAufgabenZwilling ko={ko} drole={drole} kontoId={kontoId} />{/* Z1 F5b (13.12) : Aufgaben nach Wirkung, Schalter zwilling:modul_verhalten_1213 (AUS : rien) */}
    <ErinnerungenSenden todos={ko.gelesen ? ko.todos : null} drole={drole}
      akteur={akteur} schreibRechte={schreibRechte} toast={toast} />
    <AufgabePanel
      todos={ko.gelesen ? ko.todos : null}
      profil={drole}
      kontoId={kontoId}
      akteur={akteur}
      gewaehltId={gewaehltId}
      onStatus={ko.todoStatus}
      onSpeichern={ko.todoSpeichern}
      onGoto={onGoto || undefined}
      toast={toast}
    />
  </>);
}
