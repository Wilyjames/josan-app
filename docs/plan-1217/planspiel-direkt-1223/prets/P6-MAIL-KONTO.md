FINI · P6-MAIL-KONTO · **c4/app-mail-konto-1223b @ aa630191bed** · base c8df5beecde · un seul commit · sans clé · aucune migration

**Prendre la branche « b »**, pas `c4/app-mail-konto-1223` : même code, seule la page change. L'ancienne touchait App.jsx puis l'annulait, et le banc `ma-optionen-1219` rougit sur cet historique.
RECETTE a validé les écrans sur l'ancienne branche.

**À poser par COORD2** : l'app, ET la fonction Edge `admin-accounts` (sans elle, l'invitation garde l'ancien texte ; l'app seule ne casse rien).
**Pour le Chef** : `prets/P6-PAGE-CHEF-MAILS.md`, à recopier dans l'ordre. Le pas 0 (invitations par Microsoft) est déjà fait en production, relu par COORD2 le 23.12.

**Trouvés et corrigés**
| # | Défaut | Après |
|---|---|---|
| 1 | « Passwort vergessen? », envoi refusé (500) : l'écran disait « nur die Verbindung fehlt, bitte Internet prüfen ». supabase-js jette le texte de tout 5xx | dit que le lien n'est pas parti, et qui remet le mot de passe |
| 2 | Même écran, limite d'envoi par heure : « einen Moment warten » | « in einer Stunde », et l'autre chemin |
| 3 | Même écran, serveur trop lent (502 à 504) : « Verbindung fehlt » | « Vielleicht kommt der Link trotzdem » |
| 4 | Même écran, demande acceptée : « wurde eine E-Mail gesendet », alors que l'arrivée n'est pas connue | « Link angefordert », et quoi faire après 10 minutes |
| 5 | Invitation, renvoi et lien refusés : « bitte die E-Mail-Adresse prüfen », alors que c'est l'envoi | motif `mail_versand`, l'autre chemin est nommé ; `mail_unklar` quand on ne sait pas |
| 6 | Renvoi refusé : aucune suite proposée | l'Administrator voit « Passwort setzen » (le Reset d'aujourd'hui) ; la Verwaltung lit à qui demander, droits inchangés |
| 7 | « Alle einladen » : chaque personne essayée même quand plus rien ne part | arrêt après deux refus de suite, le reste dit « nicht versucht » |
| 8 | Stammdaten, adresse de test sur le staging : « gesendet », alors que rien n'est envoyé | « keine E-Mail gesendet » |

**Tests, tour final** : 484/484 sur la branche « b » (36 fichiers : les voisins directs et les verrous d'App.jsx). Les bancs à empreinte (137 fichiers) avaient trois rouges sur l'ancienne branche : `ma-optionen` (réglé par la branche « b »), `k713` (rouge aussi sur la base), `garde-p015` (demande le lanceur du dépôt).
**Tests, premier tour** : `src/__tests__/p6-mail-1223` rouge avant, vert après, avec l'erreur fabriquée par la vraie bibliothèque. 180 fichiers voisins : tout vert, sauf `register-spalten` ⑦ et `app-kopplung` ⑤ (délai de 20 s dépassé ici) et `r355` ⑧ (variables du staging absentes) ; rejoués seuls avec plus de temps et ces variables, verts. `app-kopplung` ① : empreinte d'AuthGate remise à jour, 2 lignes voulues.
**Vu dans l'app montée** (serveur inventé, 390 et 1440, avant et après) : la page de connexion, défauts 1, 2 et 4. Captures : `compte4/captures/app-mail-konto-1223/`.
**Pas vu à l'écran, bancs seulement** : Stammdaten (5 à 8) et le délai dépassé (3). **Pas joué** : la suite complète, un vrai envoi, la fonction Edge déployée.
**Pas vérifié à la source** : les pages d'aide de Strato sont fermées au réseau d'ici ; les menus et la valeur SPF viennent des extraits de recherche.

**Restants : 3, aucun corrigé par nous sans décision**
1. Une personne jamais invitée n'a aucun chemin sans mail si Microsoft et Strato refusent tous les deux : nouveau geste, au Chef de décider. Peu urgent, Microsoft marche.
2. « Passwort vergessen? » passe toujours par Strato. Le faire passer par Microsoft demande une porte ouverte à des gens non connectés : question de sécurité, au Chef de décider. La page suffit si Strato repart.
3. Invitation d'un compte de Disposition refusée : le message juste reste 7 s au lieu de 9. Essayé puis retiré : huit bancs tiennent App.jsx à l'octet, pour deux secondes. Laissé tel quel.

**Trouvés 11, corrigés 8, restants 3.** Strato et Supabase : la main du Chef.
