# `netz:eskalation_katalog_1213` — N1 · A6 : l'escalade du Netz et le Relais tirent leurs destinataires du catalogue (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["netz:eskalation_katalog_1213"]` = « an ». Ne joue que si `zwilling:katalog_verteilung_1213` et `zwilling:eine_verteilung_1213` sont aussi « an ». AUS (ou l'une des deux) : hier, à l'octet. Serveur : `supabase/migrations/20261213696200_n1_eskalation_katalog.sql` (`netz_eskalation_katalog_an`, `netz_motor_empfaenger`, `smart_relais_meine_profile`).

**Profil** : Büro-Profile (Vertretung, Geschäftsführung) als Empfänger der Eskalation; Mitarbeiter: unverändert.

**Ce que fait la clé** : AN : palier 2 = la Vertretung DU CATALOGUE du profil du bureau de la Funktion (premier compte présent qui porte ce profil, autre que le porteur) ; palier 4 = les comptes présents qui portent « chefin » ; personne → l'échelle d'hier. Relais : un compte du bureau lit et répond pour ses profils + ceux qu'il remplace aujourd'hui.

**État prod (relevé COORD 19.12 05:32Z)** : an (les deux clés compagnes aussi).

**Rückweg** : Retirer la clé : retour immédiat à l'échelle d'hier. Inverse complète : `supabase/rollback/20261213696200_n1_eskalation_katalog_inverse.sql` (rend les trois fonctions à l'octet, n'efface rien).

**Banc** : `src/__tests__/n1-reseau-1213/reseau-n1-eskalation-katalog-pglite.test.js`, `src/lib/zwilling/__tests__/netz-schutz-einmal-1214-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
