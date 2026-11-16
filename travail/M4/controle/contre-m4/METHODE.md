# Contre-contrôle M4 des clés (2e méthode, indépendante de l'AST de CTRL)

Arbre : 8b2c35a640 (43 + hotfix). Clés prises :
1. constantes `*SCHALTER* = "…"` ;
2. `read_from["…"]` cité dans src ET dans les migrations (commentaires compris) ;
3. `value ->> '…'` et `*_schalter_an('…')` dans les migrations.
Le résultat (515 chaînes) est comparé à la carte prod 07:20Z et au texte de VAGUES-43.md + INVENTAIRE-CLES-43.md (recherche plein texte).
Résultat : 53 chaînes non classées (NON-CLASSEES-8b2c.txt). Ce sont des gabarits (<d>, <domaine>…), des bascules de stockage kvs:*, ET des clés d'écran réelles.

Exemples vérifiés à la main dans le code :
- rechte:menue_erst_nach_tabelle (rechteSpeicher.js:124/134 ; registre TRAIN-39 P2 A3 « AUS→AN ») ;
- ma:heute_karte (maHeuteKarte.js:88, HEUTE_KARTE_SCHALTER) ;
- ma:startpunkt_meldung (startpunktMeldung.js:48, STARTPUNKT_SCHALTER).
