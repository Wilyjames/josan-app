-- ============================================================
--  CHACUN VOIT SA PROPRE UNTERWEISUNG — ET RIEN DE PLUS.
--
--  13.09.2026, décision de Wilfrid (« tranche selon tes recommandations »).
--
--  CE QUI MANQUAIT, MESURÉ LE 12.09 SUR QUATRE SOURCES CONCORDANTES. Un
--  Mitarbeiter ne peut voir NULLE PART dans l'application la Sicherheits-
--  unterweisung qu'il a reçue. L'écran « Anträge » n'ouvre que les portes de
--  ANTRAG_META (urlaub, krank, gespraech, vorschuss, tausch, sonstige) : aucune
--  clé « up ». « Meine Nachweise » lit `qualis`, les certificats que l'homme
--  saisit LUI-MÊME, jamais `vw.schulungen`. Le menu « Schulungen » vit dans le
--  groupe PERSONAL & KOSTEN, côté Verwaltung. Et côté planification,
--  `vw.schulungen` ne sert qu'à poser un verrou de disponibilité.
--
--  POURQUOI ÇA COMPTE. Une Unterweisung est un registre légal (ArbSchG §12) :
--  l'intéressé doit pouvoir constater qu'il a été instruit, et quand. C'est
--  aussi, tout simplement, SON fait à lui.
--
--  LE PIÈGE QU'ON NE PREND PAS. La solution évidente — charger le magasin
--  `state:verwaltung` dans la session du Mitarbeiter — est inacceptable : ce
--  magasin porte les dossiers du personnel, médical compris. Ce serait rouvrir
--  exactement le trou fermé le 12.09, où un préfixe `demo:` ouvrait la paie et
--  le dossier du personnel à tout compte connecté.
--
--  CE QU'ON FAIT À LA PLACE, ET POURQUOI C'EST PLUS SÛR QUE PRÉVU. La table
--  `public.schulungen` existe déjà, et la maison possède déjà
--  `public.eigene_mitarbeiter_id()` — la fonction que ses autres politiques
--  emploient pour dire « le Mitarbeiter lié au compte connecté ». Il ne faut
--  donc AUCUNE fonction `security definer` nouvelle, et c'est tant mieux : une
--  telle fonction est un droit, et trente d'entre elles se sont révélées
--  appelables par tout compte connecté lors de l'audit du 12.09.
--
--  Une politique de LECTURE, une seule ligne, refermée sur l'appelant. Les
--  politiques s'additionnent : celle de la Verwaltung (`schulungen.select`)
--  n'est ni touchée ni affaiblie. Personne ne gagne la vue d'un autre.
--
--  IDEMPOTENTE : `drop policy if exists` puis `create policy`, comme partout
--  ailleurs dans ce dépôt.
-- ============================================================

drop policy if exists schulungen_eigene_select on public.schulungen;
create policy schulungen_eigene_select on public.schulungen
  for select to authenticated
  using (mitarbeiter_id = public.eigene_mitarbeiter_id());

comment on policy schulungen_eigene_select on public.schulungen is
  'ArbSchG §12 : chacun lit les Schulungen de SON dossier, jamais celles d''un autre. '
  'La vue de la Verwaltung (schulungen_select) reste entière et inchangée — les politiques s''additionnent.';
