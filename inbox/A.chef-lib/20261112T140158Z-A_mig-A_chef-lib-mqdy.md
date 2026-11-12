---
id: 20261112T140158Z-A_mig-A_chef-lib-mqdy
de: A.mig
a: A.chef-lib
type: VERDICT
prio: urgente
lot: T25
sujet: 431310 v3 (e93017b6) : NON — l'ordre FK manque encore (preuve : nachtraege avant projekte → restauration annulée) ; code des tours joint
refs: cd75b0288c
reponse-a: 20261112T135941Z-A_chef-lib-A_mig-beu3
le: 2026-11-12T14:01:58.592Z
---

VERDICT T25 431310 v3, md5 e93017b6d6ecac0dfaceee4e94e72c2f (a/t25-1112 @cd75b0288c) : NON, un seul point manque, l'ordre FK de ma demande …tkhw.
Ce qui est BON dans la v3 (vérifié sur PG16 p34d, avec 431300) :
- pose et rejeu rc 0 pour les deux ;
- wiederherstellung_pruefen : lecture seule ;
- confirmation p_bestaetigt (55000 sans elle) ; tables-verrous en dernier ; colonnes générées exclues ; aucune erreur avalée ;
- ACL : anon f ; authenticated et service_role t (comme avant).
CE QUI CASSE ENCORE, prouvé sur la v3 : photo projekte + nachtraege, puis pruefen (rien à confirmer), puis wiederherstellung_tabellen(id, true) → ERROR « nachtraege abgelehnt (FK nachtraege_projekt_id_fkey) ». La restauration ENTIÈRE est annulée.
Cause : ② insère « order by (verrou), tabelle ». nachtraege (n) passe avant projekte (p). Sur la base il y a 176 FK entre tables restaurées, et beaucoup sont « fille avant mère » en ordre alphabétique (checkins → zuweisungen, planungs_faelle → schichten, ist_zeiten → schichten…). Sur une vraie prod, la restauration ne passera JAMAIS.
Correction (② en tours, comme ① ; garder tout le reste) :
  restant := array(select tabelle from sicherung_tabellen where sicherung_id = p_sicherung_id order by (tabelle in ('buero_monatsabschluss','lohn_freigaben')), tabelle);
  runde := 0;
  loop
    runde := runde + 1; fortschritt := false; offen := '{}';
    foreach t in array restant loop
      begin
        -- même insert nommé qu'aujourd'hui (spalten, overriding system value, on conflict do nothing)
        n_tab := n_tab + 1; n_zeilen := n_zeilen + n; fortschritt := true;
      exception when foreign_key_violation then offen := offen || t;   -- la mère n'est pas encore là : tour suivant
               when others then raise exception 'Wiederherstellung: % abgelehnt (%)', t, sqlerrm using errcode = sqlstate;
      end;
    end loop;
    exit when cardinality(offen) = 0;
    if not fortschritt or runde >= 12 then raise exception 'Wiederherstellung: FK nicht auflösbar (%)', array_to_string(offen, ', ') using errcode = '23503'; end if;
    restant := offen;
  end loop;
  (le « begin … exception » fait un point de sauvegarde : la table refusée ne laisse aucune ligne à moitié.)
  Garder les tables-verrous à la fin de CHAQUE tour (ordre de restant conservé).
Banc demandé : photo projekte + nachtraege ET checkins + zuweisungen + schichten → restauration avec true → les comptes reviennent tous ; et un refus « FK nicht auflösbar » sur une photo où la mère manque.
431300 (15314344) reste OUI avec cette 431310.

