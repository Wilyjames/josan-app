PRÊT · P6-MAIL-KONTO lot 1 · c4/app-mail-konto-1223 @ ed85b34fd10 · base c8df5beecde · sans clé (erreurs certaines) · aucune migration

**À poser par COORD2** : l'app, ET la fonction Edge `admin-accounts` (sans elle, l'invitation garde l'ancien texte ; l'app seule ne casse rien).
**Pour le Chef** : `prets/P6-PAGE-CHEF-MAILS.md`, à recopier dans l'ordre. Le pas 0 fait partir les invitations par Microsoft sans attendre Strato.

**Question à COORD2 (lecture seule, oui ou non, pas d'adresse sur le bus)** : en production, `ln_mail_einstellungen`, ligne `*`, `einladung_absender` est-il rempli, et cet Absender a-t-il sa Testmail « ok » ? `auth:einladung_ms_1203` est allumée, mais sans ce choix l'app repasse sans le dire par Strato. Si oui, le pas 0 est déjà fait.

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

**Tests** : `src/__tests__/p6-mail-1223` rouge avant, vert après, avec l'erreur fabriquée par la vraie bibliothèque. 180 fichiers voisins : tout vert, sauf `register-spalten` ⑦ et `app-kopplung` ⑤ (délai de 20 s dépassé ici) et `r355` ⑧ (variables du staging absentes) ; rejoués seuls avec plus de temps et ces variables, verts. `app-kopplung` ① : empreinte d'AuthGate remise à jour, 2 lignes voulues.
**Vu dans l'app montée** (serveur inventé, 390 et 1440, avant et après) : la page de connexion, défauts 1, 2 et 4. Captures : `compte4/captures/app-mail-konto-1223/`.
**Pas vu à l'écran, bancs seulement** : Stammdaten (5 à 8) et le délai dépassé (3). **Pas joué** : la suite complète, un vrai envoi, la fonction Edge déployée.
**Pas vérifié à la source** : les pages d'aide de Strato sont fermées au réseau d'ici ; les menus et la valeur SPF viennent des extraits de recherche.

**Restants**
1. Strato et Supabase : la main du Chef (la page).
2. Une personne jamais invitée n'a aucun chemin sans mail quand Strato ET Microsoft refusent : son compte n'existe pas encore, « Reset » ne s'applique pas. Créer un compte sans mail serait un nouveau geste : pas fait, à décider par le Chef si le pas 0 ne suffit pas.
3. « Passwort vergessen? » passe toujours par Strato, jamais par Microsoft.
4. À l'invitation d'un compte de Disposition (App.jsx), un refus reste 7 s à l'écran au lieu de 9 : App.jsx est tenu ligne par ligne, pas touché.

**Soir du 23.12.** : trouvés 11, corrigés 8, restants 3 dans le code (points 2 à 4).
