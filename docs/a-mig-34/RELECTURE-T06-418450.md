# 20261112418450 T06 Urlaub accordé : raccourcir / annuler (m1/ba-02-t06-1112 @c328204190) — A.mig, 12.11.2026 : OUI

- **Redéfinition complète** de app_state_antraege_ma_garde. Seule cette fonction est touchée (le déclencheur trg_15v n'est pas modifié).
  - Vérifié sur PG16 : le corps EN PROD + FILE-34 (q34d) n'a qu'une seule définition (20261108250600 ; 102000 ne fait que la citer).
  - Le diff entre la prod et T06 ne contient que des AJOUTS : variables, bloc (d), plus le texte du dernier refus allongé. Aucune greffe n'est effacée.
- **Pose et rejeu PG16** sur prod 33a + FILE-34 : rc 0, rejeu diff 0. L'interrupteur `abwesenheit_aenderung_nach_genehmigung_an()` vaut f (AUS) ; il est exécutable par authenticated et service_role, pas par anon.
- **AUS** : le bloc (d) ne s'ouvre pas, et l'on retombe sur le refus d'aujourd'hui. Seul le texte du message change : il ajoute « (eingeschaltet) eine Änderung beantragen », et le code reste 42501.
- **Bancs t06-1112** : 8/8.
- **Points demandés par le porteur** :
  1. CONTINUE dans un bloc BEGIN/EXCEPTION : c'est légal en plpgsql. Le bloc se referme et le handler n'attrape que les erreurs de date, jamais le 42501 interne.
  2. Le jour de Berlin `(now() at time zone 'Europe/Berlin')::date` est la même lecture que les autres gardes.
  3. Reposer une demande après un refus (aenderung abgelehnt → offen) est accepté : la décision reste au bureau, et aucun jour n'est changé par le MA.
- **⚠ Pour toute future greffe sur app_state_antraege_ma_garde** : T06 en est désormais la dernière définition.
