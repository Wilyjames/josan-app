# LAUF 4 · lot M3 · PHASE H : l'harmonie de l'écran

Sur la copie figée (`index-B5qs7fIN`), chaque écran sous le profil qui le possède, aux largeurs **375, 768, 1366 et 2560×1080**, volets ouverts. Garde réseau posée : **aucune écriture n'est partie**. M3 n'a rien corrigé.

**397 mesures** sur 76 écrans — les **68 vues de l'inventaire** (einsatzleiter 35, master 27, lohn 4, fuhrpark 2) plus les écrans P5 atteignables : 305 OK, 60 avec défaut, 32 hors menu. Détail dans `SCHIRM-HARMONIE.jsonl`, défauts dans `BEFUNDE-M3-HARMONIE.jsonl`, et **c'est `BEFUNDE-M3-HARMONIE-GROUPES.jsonl` que M6 doit lire** : 285 lignes brutes s'y réduisent à **quatre défauts**.

| occ. | portée | défaut | largeurs |
|---|---|---|---|
| 224× | coque | le nom d'un salarié tronqué dans le menu latéral | 375, 768 |
| 6× | — | `GET /rest/v1/app_state` répond **500** | les quatre |
| 4× | vue | `h3.kst-titel.kst-sr` « Kunden » tronqué | les quatre |
| 1× | vue | « Datum wählen » sur `plan` | 375 |

**Le premier, nommé pour M6** : `src/legacy/App.jsx:3595`, le `<span>{m.name}</span>` de `MaViewSwitch` ; règles `src/styles.js:237` et `:1637`. Le nom n'a ni `title` ni `aria-label` — un `title={m.name}` le rendrait joignable et ferait taire le détecteur de lui-même. **Sa portée est master seulement, et c'est prouvé deux fois** : les 35 vues d'einsatzleiter, les 4 de lohn et les 2 de fuhrpark restent muettes ; et surtout `bilanz`, mesuré sous **deux** profils, est OK sous einsatzleiter et en défaut sous master. `MaViewSwitch` est le groupe « Mitarbeiter-Ansicht », le privilège de voir comme un salarié.

**Le 500 n'est pas un défaut d'harmonie et ce n'est pas ma garde** : c'est un `GET`, que la garde laisse toujours passer. Intermittent et sans lien avec la largeur (768 px sur `bestaetigungen`, 2560 px sur `urlaubverw`, muet aux autres largeurs des mêmes vues) — classe C, pour le lot qui tient la base du staging. Quatre lignes plus anciennes portent le même texte sans l'URL : rattachées par le texte, et la ligne le dit.

## Ce que l'audit ne couvre pas, dit franchement

**Cinquante des 52 écrans P5 échappent à l'audit par adresse** — ce chiffre corrige le mien : j'avais écrit 42. Quarante-deux n'ont aucune adresse (`schirmAdresse` jette) ; **huit en ont une mais ne sont pas au menu du profil que l'inventaire leur donne** (`zeiterfassung`, `akte`, `menue`, `mobbar`, `navigation` sous einsatzleiter ; `kunden`, `wirtschaft`, `machbarkeit` sous master) : les ouvrir écrirait un refus au Verlauf. « Adressable » ne veut pas dire « atteignable ». Seuls `lage` et `bilanz` ont pu être mesurés. Les 50 sont inscrits un par un dans `P5-A-OUVRIR.json` et en constats classe I ; il leur manque un chemin d'ouverture nommé (écran hôte + ancre à cliquer).

Le **Tutorial** n'est pas mesuré : condamné par l'ordre du 12.10. Aucune des 68 vues n'en est une page — c'est un hôte monté au-dessus des écrans (`App.jsx:3203`) — mais sa barre paraît partout, donc son texte et ses éléments sont retirés de la mesure et aucun volet à lui ne s'ouvre. L'allemand seul a été lu, les autres langues restant gardées par les bancs i18n.

## Pourquoi ces zéros veulent dire quelque chose

Trois défauts sur 397 mesures ne se croient pas sur parole. `controle-mesure.mjs` **fabrique neuf défauts dans une vraie page** et exige que la mesure les voie, puis repose cinq pièges et exige qu'elle se taise : **9 VU, 5 MUET**, rejoué après chaque changement de l'instrument.

Les cinq pièges sont ceux que mon premier essai avait pris pour des défauts : les erreurs `ERR_BLOCKED_BY_CLIENT` de **ma propre garde**, un tiroir mobile **rangé** hors cadre, une table de 3800 px **dans un défileur**, un texte coupé mais porteur d'un `title`, et un défaut placé **dans le Tutorial** condamné. S'y ajoute un faux positif trouvé en cours de route : `diagnose` affiche `window.onerror`, que mon détecteur de clé i18n prenait pour une clé — les préfixes JS et DOM sont désormais écartés, et les quatre lignes fausses retirées après vérification (`diagnose` OK aux quatre largeurs).

Le viewport est posé **à la création du contexte**, jamais redimensionné : rien à recharger, et le piège `matchMedia` ne peut pas se poser. Les captures ne sont prises que sur défaut, sous `C:\Users\wilfr\JosanV10\lauf4-harmonie\`, hors du dépôt.

**Et le regroupement n'est pas un détail de forme** : le paquet 3 a produit 120 « défauts » qui n'en faisaient qu'un — quatre noms coupés par le même `<span>`, sur 15 vues. La liste brute aurait envoyé M6 trente fois sur le même élément. `grouper-befunde.mjs` regroupe par élément et juge la portée contre les vues **auditées**, jamais contre celles qui portent un défaut : comptée sur les défauts, une faute isolée paraissait tenir « toutes les vues » de son profil — une sur une — et partait en coque.

## Le 500 sur `app_state` : la cause, et une attribution de moi à corriger

**La cause est nommée par le serveur lui-même :** `{"code":"57014","message":"canceling statement due to statement timeout"}` sur `GET /rest/v1/app_state`, clé **`backup:admin_reset:latest`**. PostgreSQL 57014 est `query_canceled`. La query ne fait que **59 caractères** : ce n'est pas la requête qui est grosse, c'est la **valeur** — la clé porte une photo complète du magasin.

**Et le code la lit en entier pour une date.** `letztesResetBackup()` (`src/lib/backup.js:1145`) fait `sGet(AUTO_RESET_BACKUP_KEY)` puis ne compare que `erstelltAm` pour savoir laquelle des deux sauvegardes est la plus récente. Correctif proposé : garder `erstelltAm` et `quelle` dans une clé légère à côté, ou demander une projection côté serveur.

**Mon attribution était fausse, et je la corrige.** J'avais écrit « uniquement sur `bestaetigungen`, `schulungen` et `urlaubverw` ». Ces vues ne demandent rien : **la lecture est lancée par `diagnose`** (`src/modules/diagnose/components/DiagnoseView.jsx:335`, `useEffect` au montage), et sa réponse tardive retombe sur l'écran affiché à son arrivée. Dans l'ordre des vues de master, `diagnose` précède immédiatement `stamm`, `dokumente`, `schulungen`, `urlaubverw`, `bestaetigungen` — d'où l'illusion.

**La preuve est en A/B, et c'est elle qui distingue la cause de la coïncidence** : les trois mêmes vues visitées **sans** passer par `diagnose` donnent **zéro 500** sur deux tours ; en **passant** par `diagnose`, le 500 paraît — attribué à `stamm`, tandis que `diagnose` elle-même affiche « rien ». Ma première hypothèse (une query `key=in.(…)` qui grossirait au fil des vues) est donc fausse aussi : 59 caractères, un seul `eq.`.

Les onze lignes concernées portent maintenant `attribution_fausse: true` et renvoient au constat `app_state_500_statement_timeout` (classe C), qui tient clé, corps, code, fréquence, demandeur, cause et preuve A/B. Fréquence observée : 6 fois dans l'audit des 68 vues, 5 fois en rejouant la tranche `master 15..27`, 1 fois en un tour d'A/B — intermittent, parce qu'un timeout dépend de la charge.
