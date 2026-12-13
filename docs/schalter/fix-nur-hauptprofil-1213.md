# fix:nur_hauptprofil_1213

**Clé** : `read_from["fix:nur_hauptprofil_1213"] = "an"` (AUS par défaut). Ne vaut qu'avec
`zwilling:katalog_verteilung_1213` (étape 1) allumée. Z1 HOTFIX 2, 13.12.2026.

**Plainte** (propriétaire, capture prod « Was bei dir liegt · nach Frist ») : avec son profil principal Administrator, elle
reçoit « aus dem Katalog » des étapes Fuhrpark (Panne/Schaden, Fahrzeug nehmen ×2), Lohn (Monatsabschluss), Verwaltung
(Krankmeldung) et Projekt-Controlling. Aucune de ces lignes du catalogue ne nomme `master`.

**Cause** : `zwilling_konto_profile` additionne le profil principal `drole` et TOUS les profils secondaires `droles`
(un compte master en a 15) ; `zwilling_meine_ablaeufe` donne ensuite chaque étape de l'Ablauf à chaque profil de la ligne.

**Règle, clé AN** (décision de la propriétaire, via Z1) :
1. La distribution ne compte que le **profil principal** (`drole`). Comptes d'un profil, dans cet ordre :
   (a) les comptes **choisis par la propriétaire** (`zwilling_profil_traeger`, même un compte de direction — ex. Statistiker) ;
   (b) les comptes qui l'ont en **principal** ;
   (c) ceux qui l'ont en **secondaire**, sauf si leur principal est master ou chefin ;
   (d) personne : **« ohne Hauptträger »** (la ligne reste au profil ; l'écran de Verteilung l'affiche).
2. Dans un Ablauf, un compte ne reçoit que les étapes de **son** profil : profil de l'étape connu par sa Funktion
   (`tagesbericht_funktion_abteilungen`) ou par la `besitzerRolle` de sa tâche ; inconnu : seule la **première étape
   ouverte** au profil inconnu va aux profils de la ligne.
3. Aucune ligne du catalogue n'est changée (lignes eig intouchées, destinataires identiques).

**Serveur** (`supabase/migrations/20261213121300_zwilling_nur_hauptprofil.sql`, additif) :
- tables neuves `zwilling_profil_traeger` (profil, konto, gesetzt_von, gesetzt_am, herkunft 'inhaberin', entfernt_am) et
  `zwilling_profil_traeger_verlauf` ; RLS armée, aucun accès direct ;
- `zwilling_traeger_lesen()` (tout le bureau ; clé AUS : 55000) et `zwilling_profil_traeger_setzen(profil, konten uuid[])`
  (Geschäftsführung ou Administrator ; comptes actifs du bureau ; journal ; jamais effacé ; possible clé AUS pour saisir les
  choix avant d'allumer — rien ne les lit alors) ;
- re-posées avec une branche sous la clé : `zwilling_vertreten_von`, `zwilling_profil_abwesend`, `zwilling_e6_profil_da`,
  `zwilling_verteilung` (+ `quelle`, `ohne_haupttraeger`), `zwilling_meine_ablaeufe` (+ `traeger_quelle`, `durch`),
  `zwilling_fakten_lesen` (cloches, bande), `zwilling_darf_schliessen`.
- **Inchangées** (gardes de droit) : `zwilling_buero_garde`, `zwilling_darf_regeln`, `zwilling_konto_profile`,
  `zwilling_profil_konten` (jusqu'à la suite ci-dessous), les gardes du Zustand, du Soll et du Regler.

**Suite « partout »** (`20261213610000_zwilling_nur_hauptprofil_ueberall.sql`, inverse rendant les corps d'hier) :
`zwilling_profil_konten` suit la clé (AN : les comptes résolus ; AUS : drole ou droles, à l'octet) — elle n'est jamais une
garde de droit ; la **matrice du Regler** (`zwilling_regler_lesen`, corps 090000 ou N1 600300, non réécrite) compte donc
chaque compte une seule fois : à son profil principal, comme titulaire choisi, ou comme Träger de repli d'un profil sans
titulaire principal. `zwilling_ablauf_kontrolle` : ce que je vois = mon profil principal ; le Träger personne = son
profil principal ; « la Leitung voit tout » inchangé. Restent sur drole + droles, volontairement (gardes de droit) :
`zwilling_konto_profile` dans les gardes, `zwilling_darf_regeln`, `zwilling_regler_leitung`, gestes Leitung de 110500,
traces `von_profil`, `zwilling_katalog_lesen.ich`.

**Cloches** (`20261213670000_zwilling_nur_hauptprofil_glocke.sql`, inverse = corps d'hier) : `glocke_empfaenger` — depuis Q7
le seul endroit qui décide quel compte reçoit sa copie d'une cloche « dispo:<profil> » — rend, clé AN et pour un profil du
bureau, les comptes résolus (`zwilling_hp_konten`) ; hier : drole, droles, et tout compte master (le compte maître recevait
les cloches des 15 profils). Profil résolu à personne : les destinataires d'hier (aucune cloche perdue). Autres adresses
(`konto:`, `ma:`, `dispo`) inchangées. `zwilling_hauptprofil_konten` (cloches rattachées au catalogue) suit aussi le Träger
choisi (hier : drole seul — un profil sans titulaire principal ne sonnait chez personne).
**Canaux** (`20261213670100_zwilling_nur_hauptprofil_kanaele.sql`, décision Z1, inverse = corps d'hier) :
`eigene_meldungs_kanaele()` (lecture des lignes de cloche SANS destinataire, policy de Q7) — clé AN, « dispo:<profil du
bureau> » seulement pour les profils dont le compte est le Träger résolu ; profil résolu à personne ou hors bureau : comme
hier ; `konto:`, `ma:`, `global` inchangés.
Garde transversale : `hotfix-profil-1213-transversal-pglite.test.js` rougit sur toute distribution neuve par drole + droles
(serveur ≥ 121300, client hors instantané revu).

**Client, AN** : l'écran de Verteilung (`VerteilungRegler`) montre pour chaque profil ses Träger, la marque « von der
Inhaberin gewählt », l'alerte « ohne Hauptträger » et (Leitung) le choix des comptes. « Was bei dir liegt » dit pourquoi
(« Dein Profil: X », « In Vertretung für X »).

**AUS** : chaque fonction rend à l'octet ce qu'elle rendait (prouvé sur PGlite : même base, mêmes données, sorties
comparées avant et après la migration, clé absente puis « aus »).

**Bancs** : `src/modules/tagesbericht/__tests__/hotfix-profil-1213-pglite.test.js` (comptes = répartition de prod),
`src/modules/tagesbericht/__tests__/hotfix-profil-1213-*.test.jsx`.

**Après la pose** : Z1 saisit en prod les Träger choisis par la propriétaire (Fuhrpark 1 compte, Kraftstoff 2, Unterkunft 1,
Fahrgemeinschaft 1, Statistiker 1 — compte de direction, choix explicite) par `zwilling_profil_traeger_setzen`, puis allume.

**Retour** : `read_from` sans la clé ; inverse serveur (remet les corps d'hier, ferme les deux portes neuves, n'efface rien) :
`supabase/rollback/20261213121300_zwilling_nur_hauptprofil_inverse.sql`.
