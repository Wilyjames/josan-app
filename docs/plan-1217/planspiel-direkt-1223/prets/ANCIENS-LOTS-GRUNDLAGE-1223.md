# LOTS-RESTES : anciens lots « Grundlage, Stil » (85 branches), jugés

Table : `docs/plan-1217/registre/ANCIENS-LOTS-1223.tsv`, colonnes « entscheidung » et « wer ».

| État | Nombre |
|---|---|
| REPRIS | 5 |
| REMPLACÉ | 73 |
| ABANDONNÉ | 7 |
| Total | 85 |

Branche des reprises : `c4/anciens-grund-1223` @ b1ba6a71cc6 (sur `c4/h98-konto-1223`). A3 est sur `c4/lots-restes-1223` @ 80dfce84049.

## REPRIS
- `fix/luecken-fehlertexte-k1b` : REPRIS b1ba6a71cc6 pour les écrans encore muets (Aushänge, doppelte Tankbelege, Tank-Anfrage, Büro-Tab) ; le reste REMPLACÉ par src/lib/planUngelesen.js:94-106 et components/LeseFehler.jsx:36
- `c4/app-a3-nichtgelesen-1223` : REPRIS 80dfce84049 (branche c4/lots-restes-1223)
- `m4/t42-p106-1114` : REPRIS b1ba6a71cc6 : la carte « Jetzt zurückbringen » dans le fil Material (chat/maKanaele/materialKarten.js) ; bouton « Nachweise hochladen » non repris (décision du propriétaire, test f08) ; la phrase du Sakra-Kanal REMPLACÉE par chat/maKanaele/kanaele.js:8-18
- `c4/css-tout-1223` : REPRIS f8cf8cd816a, déjà dans c4/next-tout-1223
- `c4/rouges-6-1223` : REPRIS f3f90c02066 (réunion), n'était dans aucune tête

## ABANDONNÉ
- `claude/refonte-frontend-2026` : ABANDONNÉ : en-têtes de module, .mainbar et barre du téléphone, ordre du Chef de 23:05 ; la part Wochenplan est remplacée par styles/refonte/dispo.js:208-255
- `m8/nuit-mitteilung-loeschen-glocke-1121` : ABANDONNÉ : l'ancien écran MsgsView n'est plus monté, mesuré le 22.11 (mitteilungen/__tests__/mitteilung-loeschen-glocke-mesure-1122.test.jsx) ; porté puis retiré
- `l4c-anc2` : ABANDONNÉ : seulement des marques data-anker pour un ancien inventaire, rien ne change à l'écran ; sept existent déjà (App.jsx:15635, :15690, :15701, :15898, :20441, :20447)
- `m3/hf-gehalten-sie-1122` : ABANDONNÉ : la phrase va au Mitarbeiter, que l'app tutoie partout (bestaetigung/kollisionGehalten.js:60-63)
- `a/u-app1-f-1111` : ABANDONNÉ : huit semeurs de démo chargés plus tard ; leurs modules restent chargés par les écrans, donc aucun gain pour l'utilisateur
- `m6/pile-v8f3-1121` : ABANDONNÉ : la phrase va au Mitarbeiter, que l'app tutoie partout (bestaetigung/kollisionGehalten.js:60-63)
- `m6/lohn-ist-schritte-recht-1118` : ABANDONNÉ : même effet qu'aujourd'hui (zeitbefund/istSchritte.js:25-31), sous un droit absent du catalogue ; les droits ne changent pas sans le Chef
