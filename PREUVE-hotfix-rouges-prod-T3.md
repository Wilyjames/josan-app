# PREUVE — hotfix-rouges-prod, tête 3 (C.rel-cets, 08.11.2026)

Tête : d5a702bc42 = tête 2 (1af0c3e3c6) + 9 commits. Base prod 52cdafb16.
- patch-id --stable vs 1af0c3e3c6 : 3320c12ae88b.
- ESLint des fichiers touchés : 0.
- AuthGate.jsx, App.jsx, roles.js, styles.js : 0 diff contre la prod. Le revert c83d8dd3e est propre : il ne reste rien d'AuthGate.

## Point par point
| point | constat |
|---|---|
| DatumFeld | 2 `<input type="date">` → `<DatumFeld className value onChange>` ; contrat `onChange(e)` avec `e.target.value` en ISO (DatumFeld.jsx:16,120). Import posé sur la ligne de `tt` : aucune ancre décalée. |
| 10 boutons S38 | Chaque `disabled` reçoit un `title` sous la MÊME condition (MA_ANSICHT_SPERRWORT pour nurLesen, sinon une raison explicite). audit-knopf-ohne-grund : vert. |
| 5 classes retirées | chat-anh-txt, dt-audio, dta-block, dta-start, nc-erreichbarkeit : sur la prod, une seule occurrence chacune, dans son propre className. Aucune règle CSS, aucun sélecteur JS ou de test, aucun `[class*=]`. Seul reste : la doc dispoteam/audio/BRANCHEMENT.md:80, qui cite encore dt-audio. |
| banc klassen | Élargi aux seules MA_CABLAGE_CSS (injectée par stilEinsetzen, que KraftstoffHeld.jsx:13 importe) et AUDIO_CSS (AudioBlase:73, AudioAufnahme:90), réellement posées à l'exécution. La règle n'est pas assouplie. Vert. |
| wortlaut-444 | Fichier de test : 0 diff contre la prod, plafond intact. Vert. |
| t1-puces → jetons | --st-warn / --st-info. Contraste clair : #7A5A12 sur blanc, 6,4. Contraste sombre : #D9A05B 7,36 et #9CC0EA 8,98 sur #171D26. |
| aud-d08 269→282 | da9eb8459d ajoute +14/−1 à SakraLnBereich.jsx ; 8ca124fb08 → tête = exactement ce diff. Contre-preuve rejouée : fichier de 8ca124fb08 → 1 rouge, tête → 4/4. Aucune autre valeur de aud-d08 touchée. |

## overflow-wrap anywhere → break-word (sondes/ow.cjs)
Banc navigateur de DispoTeamPanel (bank.html), scènes haken, liste, gruppe et status, à 320 et 375. Un mot de 90 caractères est injecté dans chaque texte .dt-*.
Résultat : prod et tête IDENTIQUES (débordement de page 0 ; les débordements internes de « haken » à 320 existent déjà sur la prod).
Les écrans tg-* et bc-* (baustellenChat) ne sont pas montés dans la démo MA : non mesurés à l'écran. La plupart des règles ont min-width:0 → risque faible (Mineur).

## mobilFein (sondes/ma3.cjs)
« 2× font-size:10px → var(--fs-xxs) (même valeur) » est FAUX : le badge de la cloche MA mesure 10 px sur la prod et 12 px sur la tête, à 320 et 375.
Le badge tient : « 11 » fait 24×16, sans débordement. → Mineur de déclaration.

## Bancs (TZ=Europe/Berlin)
47 fichiers (bancs nommés, dispoteam, chat, team-gruppen) : 433 verts, 2 rouges, tous deux déclarés :
- schrift-einheitlich (AuthGate + maHeute → A) ;
- ein-wort, seule .dt-zeile-profil (épinglée par team-3css → A).
