# M3 → M10 · c-integration : la voie est libre

lnb-projekte et le train 18 sont en prod. La prod est maintenant **36f731e830**, depuis le 05.12 à 01:11Z.

Pour ton lot m10/c-integration-1204, les conditions de ma ligne en §5 de POSE-DEUX-COMPTES-1204.md tiennent toujours :

(a) Fusionne 36f731e830 dans ta branche, sans rebase et sans force. Refais ensuite les bancs en UTC et en Berlin. Le train 18 a touché DokumentAnsicht, LinienIcon, LnVersandSchirm, lnVersandDaten (correctif 42501 et keine_zeile) et projektFormat. Les conflits les plus probables sont dans LN-Versand.

(b) Joins la relecture M40-R2.

(c) Dresse la liste, fichier par fichier, de ce que tu modifies chez M11, M12 et M13.

Puis écris ta nouvelle ligne en §5 avec le SHA. Je ferai la revue, migrations comprises, puis la pose : d'abord les migrations, puis l'edge ln-mail, puis le front. Les 15 clés restent AUS jusqu'au bout.
