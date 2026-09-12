-- ============================================================
--  LE VERROU SUIT LA MATIÈRE QU'IL FERME.
--  12.09.2026.
--
--  CE QUE LE CODE PROMET, et faisait l'inverse. La doctrine de la maison est
--  écrite dans la sortie d'usine : une clôture ferme une matière, et quand la
--  matière part, la clôture part avec elle. Au premier étage, c'est vrai.
--  Au second, la matière partait et le verrou restait : le mois d'août refermé
--  pendant la recette serait resté fermé sur une entreprise neuve, et plus
--  personne n'aurait pu y écrire une paie sans savoir pourquoi.
--  Le catalogue des classes le règle : ces sept tables sont de la SAISIE, donc
--  la sortie d'usine les emporte désormais, comme elle emporte déjà les clefs
--  du magasin qui leur correspondent.
--
--  RESTAIT LA GARDE, QUI NE GARDAIT RIEN, et c'est le vrai défaut de ce
--  fichier. Deux politiques permissives se CUMULENT par OU : l'interdiction de
--  supprimer était donc annulée par la permission d'écrire, que porte tout
--  profil de la paie. Concrètement, un porteur du droit d'écriture pouvait
--  supprimer un mois de paie clos. Une interdiction ne s'écrit qu'en
--  RESTRICTIVE, et c'est ce que ce fichier pose.
--
--  CE QU'IL NE FAUT SURTOUT PAS AJOUTER, et qui serait le réflexe suivant :
--  « force row level security ». La fonction qui vide les tables lors d'une
--  sortie d'usine est « security definer » et appartient au propriétaire : elle
--  traverse les politiques sans les voir, ce qui est exactement ce qu'on veut.
--  La forcer ferait échouer le vidage, et la sortie d'usine redeviendrait
--  muette sur les clôtures. Mesuré avant d'écrire : aucune des sept tables
--  n'est forcée aujourd'hui, et aucune ne doit l'être.
-- ============================================================
-- « le verrou suit la matiere qu'il ferme » (src/modules/demo/global.js:264 a
-- 315). Le catalogue K1 classe monatsabschluesse, monatsabschluss_verlauf,
-- monatsabschluss_kennzahlen, wochen_abschluesse, wochen_abschluss_verlauf,
-- buero_monatsabschluss et buero_abschluss_verlauf en 'betrieb' : la sortie
-- d'usine les emporte, comme elle emporte state:monatsabschluss et
-- state:bueroabschluss. Reste la garde, qui ne gardait rien.
--
-- DEUX POLICIES PERMISSIVES SE CUMULENT PAR OU. « monatsabschluesse_kein_
-- loeschen » (DELETE, qual false) etait donc annulee par
-- « monatsabschluesse_schreiben » (ALL, authorize('abschluss.write')). Une
-- interdiction ne s'ecrit qu'en RESTRICTIVE.

drop policy if exists monatsabschluesse_kein_loeschen on public.monatsabschluesse;
create policy monatsabschluesse_kein_loeschen on public.monatsabschluesse
  as restrictive for delete to authenticated using (false);
comment on policy monatsabschluesse_kein_loeschen on public.monatsabschluesse is
  'Un mois de paie ne se supprime pas depuis un client. RESTRICTIVE, sinon la permission d''ecriture la recouvre.';

-- La meme serrure sur les tables filles et sur la semaine : une garde posee
-- sur la mere seule se contourne par la fille.
drop policy if exists monatsabschluss_kennzahlen_kein_loeschen on public.monatsabschluss_kennzahlen;
create policy monatsabschluss_kennzahlen_kein_loeschen on public.monatsabschluss_kennzahlen
  as restrictive for delete to authenticated using (false);

drop policy if exists monatsabschluss_verlauf_kein_loeschen on public.monatsabschluss_verlauf;
create policy monatsabschluss_verlauf_kein_loeschen on public.monatsabschluss_verlauf
  as restrictive for delete to authenticated using (false);

drop policy if exists wochen_abschluesse_kein_loeschen on public.wochen_abschluesse;
create policy wochen_abschluesse_kein_loeschen on public.wochen_abschluesse
  as restrictive for delete to authenticated using (false);

drop policy if exists buero_monatsabschluss_kein_loeschen on public.buero_monatsabschluss;
create policy buero_monatsabschluss_kein_loeschen on public.buero_monatsabschluss
  as restrictive for delete to authenticated using (false);
-- Note : Buero = paie separee (Wortlaut 143). Deux Nachweise, deux serrures.
-- 12.09.2026 — LES DEUX FILLES QUE LE PREMIER JET AVAIT OUBLIÉES. Son propre
--  en-tête dit la règle (« une garde posée sur la mère seule se contourne par
--  la fille ») et l'applique à trois filles sur cinq. Les deux dernières, le
--  journal de la semaine et celui du bureau, restaient ouvertes : supprimer le
--  journal d'une clôture revient à effacer la preuve de qui a fermé et quand,
--  ce qui vaut la clôture elle-même.
drop policy if exists wochen_abschluss_verlauf_kein_loeschen on public.wochen_abschluss_verlauf;
create policy wochen_abschluss_verlauf_kein_loeschen on public.wochen_abschluss_verlauf
  as restrictive for delete to authenticated using (false);

drop policy if exists buero_abschluss_verlauf_kein_loeschen on public.buero_abschluss_verlauf;
create policy buero_abschluss_verlauf_kein_loeschen on public.buero_abschluss_verlauf
  as restrictive for delete to authenticated using (false);
