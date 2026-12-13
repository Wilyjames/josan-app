-- Inverse de 20261213600200_n1_tankbeleg_doppel_vorpruefen.sql — N'EFFACE RIEN.
-- La fonction reste (aucune donnée n'en dépend) ; seul le droit d'exécution des comptes est retiré.
-- Le client (kraftstoff/repository.js doppelTor) tolère le refus : il garde alors son contrôle d'avant
-- (ses propres Belege), et le garde serveur trg_11_tankbeleg_doppel juge l'envoi comme avant.
do $inv$
begin
  if to_regprocedure('public.kraftstoff_beleg_doppel_vorpruefen(jsonb)') is not null then
    execute 'revoke execute on function public.kraftstoff_beleg_doppel_vorpruefen(jsonb) from authenticated';
  end if;
end
$inv$;
