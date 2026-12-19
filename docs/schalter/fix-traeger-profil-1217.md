# fix:traeger_profil_1217

**Clé** : `read_from["fix:traeger_profil_1217"]` = "an" (AUS par défaut), serveur ; le client suit la réponse du serveur.
Rückweg : clé AUS → `zwilling_profil_traeger_setzen` et `zwilling_traeger_lesen` se comportent comme hier (la lecture est
identique au caractère, banc ①). Inverse SQL : `supabase/rollback/20261217200200_fix_traeger_profil_inverse.sql` (les deux
corps de 20261213121300 à l'octet, fonctions du lot retirées, aucune ligne touchée).

**Profil** : Büro-Profile mit Zugang zum Träger-Bildschirm (Verteilung, Eine Seite): wählbar nur Konten, die das Profil tragen; kein Träger für die Lohnbuchhaltung. Rechte unverändert.

**Ce que fait la clé** (FIX-PROFILS lot 3, audit 2 G4) : on ne peut plus choisir comme Träger d'un profil qu'un compte qui
porte ce profil (profil principal ou secondaire), et aucun Träger n'est choisi pour la Lohnbuchhaltung (« Wahl aufheben »
reste permis). L'écran Träger (Verteilung, Eine Seite) ne propose que les porteurs et dit « Für die Lohnbuchhaltung wird
kein Träger gewählt. ». Le Träger déjà choisi hors profil (Fahrgemeinschaft en prod) est seulement SIGNALÉ par
`zwilling_traeger_ohne_profil_lesen()` (service_role, agrégats), jamais modifié.

Client : `src/lib/fixTraegerProfil1217.js`. Banc : `src/__tests__/fix-profils-1216/3-traeger-pglite.test.js`.
