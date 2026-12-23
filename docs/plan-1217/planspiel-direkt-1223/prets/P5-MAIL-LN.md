# P5-MAIL-LN · envoi des LN par e-mail et retours signés

## PRÊT, lots 1 à 4 : `c4/app-mail-ln-1223` @ cda03d08355 (base `reprise/c2-h96-tete-1223` @ c8df5beecde)

**Pourquoi 0 mail est parti.** « gelaufen » veut dire « le lundi a été regardé », pas « envoyé ». Le passage pose cette marque avant de savoir s'il y a un LN à envoyer. Sans LN « freigegeben », il n'envoie rien et ne le dit nulle part. Rejoué dans le banc : trois lundis, trois « gelaufen », 0 envoi.
Les 12 passages collent avec 3 semaines × 4 projets. **C'est une déduction** (code et nombres de l'ordre) : je n'ai pas lu la production. La requête plus bas le confirme.
À savoir : le mail ne prend que les LN **digitaux** (`state:dokumente`). Les LN de `state:ln` (photo, upload, WhatsApp) ne partent jamais par mail. La libération elle-même est chez P4.

**Ce qui change**
1. En tête de « LN-Versand » : ce qui est parti, le résultat du dernier passage, puis pour chaque projet ce qui manque et où le régler (bouton vers le bon onglet).
2. **Rien ne part tout seul avant le oui d'une personne**, projet par projet. Elle ouvre la liste (LN et destinataires), puis confirme. Refusé si la liste a changé ou si un réglage manque. Le oui n'envoie rien sur-le-champ : départ au Termin suivant (environ 10 minutes si le projet est réglé sur « sofort »).
3. « Jetzt versenden » reste possible à la main, sans ce oui.
4. Une cloche dit que des LN attendent ce oui. La cloche « noch nicht freigegeben » ne dit plus « versendet » quand rien n'est parti.
5. Retours : deux pièces du même nom dans un message ne se perdent plus ; une réponse sans PDF lisible sonne ; un refus de lecture par Microsoft se voit à l'écran.

6. Lot 2 : le passage lit tous les documents une seule fois, au lieu d'une fois par projet et par semaine (4 projets : 1 lecture au lieu de 32). Compté au banc, pas mesuré en durée.
7. Lot 2 : un LN libéré que le passage ne regarde plus (plus de 8 semaines) se montre ; il part seulement à la main.

8. Lot 3 (signalé par P4) : un retour signé que l'app refuse de ranger était marqué « bestätigt ». Il ne l'est plus, et la raison s'affiche. La version rangée est celle de l'envoi auquel on a répondu.

9. Lot 4 (demandé par COORD4) : l'écran nomme chaque LN qui bloque sa semaine et l'ouvre d'un clic. « Nummer ziehen » se fait sur place ; un projet sans LN-Buchstabe s'ouvre d'un clic.

**Sans clé, exprès** : le oui est une protection. Derrière une clé éteinte, les mails pourraient partir sans lui.

## À poser par COORD2, dans cet ordre
1. Migration `20261223440000_ln_mail_ja_und_ergebnis_1223.sql` (inverse dans `supabase/rollback/`).
2. Fonction Edge `ln-mail` : `npx supabase functions deploy ln-mail --project-ref <REF> --no-verify-jwt --use-api`
3. L'app.

Edge sans migration : rien ne part tout seul. App sans la nouvelle Edge : l'écran dit que les LN n'ont pas pu être lus et montre seulement les réglages.
**Tant que l'Edge n'est pas posée, l'ancienne règle vaut** : un LN libéré, dans un projet bien réglé, partirait seul au prochain Termin (lundi 28.12. à 08:00 avec le réglage par défaut). À poser avant, ou avant que P4 ne débloque la libération.
Retour en arrière : remettre l'ancienne Edge remet aussi l'envoi sans oui. Éteindre d'abord `ln:mail_ms_1203`.

## Contrôle avant et après la pose (lecture seule, nombres seulement, joué au banc)
| Quand | Fichier (dans la branche) | Attendu |
|---|---|---|
| Avant la migration | `scripts/p5-mail-ln-1223/1-vor-der-pose.sql` | 0 mail, 12 « gelaufen », **0 LN freigegeben** (c'est la cause). Ligne 7 au-dessus de 0 : des LN attendent déjà, poser l'Edge avant le prochain Termin |
| 15 minutes après l'Edge | `scripts/p5-mail-ln-1223/2-nach-der-pose.sql` | lignes 1, 2 et 4 « true », 0 projet avec oui, **ligne 7 à 0** (rien parti seul sans oui). Ligne 4 « false » : l'ancienne Edge tourne encore, ne pas poser le lot de P4 |

## Tests
- Joués, verts : tous les bancs de `lnVersand/__tests__` (PGlite compris), le nouveau banc de bout en bout (18, Edge livrée et faux Microsoft), l'écran dans Chromium à 390 et 1440, le banc d'écran voisin (31), 69 fichiers de bancs voisins de Projekte (552), of3-einladung, circuit Offenbach PGlite (5 échecs déjà attendus par ce banc), gardes des migrations, eslint des fichiers du lot, build avec adresses factices.
- Trois anciens bancs comparent l'écran à l'octet : ils mettent la nouvelle carte à part, leurs empreintes ne sont pas réécrites. Le décor commun part de projets déjà confirmés. Un test attendait la phrase fausse de la cloche : il attend la vraie.
- **Pas joués** : la suite entière, `offenbach-circuit-1204-browser` sur les lots 2 à 4 (sur le lot 1 : 30 verts, 12 échecs déjà attendus par ce banc), le vrai Microsoft, staging, la vérification de types Deno, une mesure de durée de « lage » sur de vraies données.

Images : `compte4/captures/p5-mail-ln/`.

## Compte du soir
Trouvés 11, corrigés 11, restants 0 connus : voir `inventaire/P5-MAIL-LN.md`.

## Que ferait ln-mail après la première Freigabe ? (question de COORD4, rejoué au banc le 23.12. avec l'Edge de c8df5beecde)
Un projet réglé, trois lundis déjà « gelaufen », six LN libérés le 23.12. à 10:00.

| | Edge de c8df5beecde | Edge neuve, sans oui |
|---|---|---|
| Dans les 10 minutes, réglage par défaut (« nächster Termin ») | rien | rien |
| Dans les 10 minutes, réglage « sofort » | 3 mails, les 4 LN des trois semaines déjà passées | rien |
| Lundi 28.12. 08:00 | tout ce qui attend : 4 mails, 5 LN | rien |
| Semaine plus ancienne, jamais traitée | cloche « Versand nachholen? », pas de mail | pareil |

- **À qui** : aux destinataires du projet (An, CC, BCC), sinon à ceux de « Standard ». Depuis l'adresse « Zuständig » du projet, sinon « Vertretung », sinon celles de « Standard ».
- **Combien** : un mail par projet et par semaine ; plusieurs parties si les PDF dépassent environ 2,1 Mo.
- **Pièces** : le PDF de chaque LN libéré de la semaine, nommé par son numéro.
- **LN anciens** : oui, avec l'ancienne Edge ils peuvent partir d'un coup, jusqu'à 8 semaines en arrière pour les semaines déjà marquées. En production, ce sont trois semaines environ, d'après les 12 passages de l'ordre (déduit, pas lu).
- **Un LN sans numéro ou sans signature arrête tout l'envoi de sa semaine**, même les LN en ordre. C'est la règle écrite des clés `ln:mail_nummer_pflicht_1204` et `ln:mail_signatur_pflicht_1204` : je ne la change pas, l'écran la dit. Envoyer quand même les LN en ordre serait une décision du Chef.
