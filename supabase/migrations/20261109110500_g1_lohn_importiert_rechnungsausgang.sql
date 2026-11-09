-- =============================================================================
--  G1 · LOHN/BÜRO IMPORTE LE RECHNUNGSAUSGANG CHAQUE MOIS.
--
--  DÉCISION DE WILFRID (09.11.2026, audit Business, relayée par A, kzwp) :
--  « G1 Erlöse en prod — a) Lohn/Büro importe le Rechnungsausgang chaque mois ».
--
--  CONSTAT : l'import (le classeur .xlsx → state:rechnreg) vivait seulement
--  dans FinanzenView (onglet « daten »), écran que le profil Lohn n'a pas ;
--  le droit nommé de ce geste, rechnung.register.import (20260912160000), ne
--  le portait pas. Les Erlöse restaient vides tant qu'un profil de bureau
--  n'ouvrait pas les Finanzen.
--
--  LE GESTE : le profil `lohn` reçoit rechnung.register.import — le droit
--  étroit de ce seul geste (lecture et écriture de state:rechnreg, matrice S1
--  20261103180000), PAS ansicht.finanzen : Lohn n'y gagne ni marges ni
--  Gewinn. L'écran : un bloc « Rechnungsausgang » dans le module Lohn
--  (src/modules/lohn/components/RechnungsausgangImport.jsx), même lecteur,
--  même question de remplacement (EXT-05) que FinanzenView.
--  « Büro » : le profil Lohn est le bureau de paie ; aucun autre profil n'est
--  ouvert ici (décision tranchée par B, notée au RENDU).
--  Rejouable (on conflict do nothing). Aucune donnée métier touchée.
--
--  ROLLBACK :
--    delete from public.role_permissions where rolle = 'lohn' and permission = 'rechnung.register.import';
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('lohn', 'rechnung.register.import')
on conflict do nothing;
