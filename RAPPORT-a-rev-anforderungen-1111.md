
## FAUTE audit-knopf-ohne-grund (bus 20261111T040843Z-A_q-f22b-…-u62l) — corrigée (M1.c-divers2, 11.11)
- MaFuerDich.jsx:126 bouton « Gesehen » : `disabled={nurLesen || !!sendet[k.id]}` sans title → title par cause : nurLesen → MA_ANSICHT_SPERRWORT ; envoi en cours → « Wird gesendet … » (clé déjà traduite, 26 emplois). Même motif ajouté au bouton « Senden » (l.133, title n'expliquait que nurLesen). Pas d'AUSNAHMEN (borne non montée).
- Banc audit-knopf-ohne-grund : avant 1 (1 fautif : MaFuerDich.jsx:126), après 0. Modules anforderungen + ma-v22-* + audit-schirm-rendu + audit-gesten-und-gardes : 0 (381 tests). eslint 0.
- POINT D'ARRÊT : faute corrigée et poussée ; suite P089-1 phasec.

## REPRISE M1.c-divers2 (11.11) — SAUVEGARDE §8, POINT D'ARRÊT
- Fait : fusion (merge) de origin/coord/train-ecrans-5 @ac82d59cc dans la branche, sans conflit ; a/mod-anforderungen-1111 y était déjà contenue. 0 commit derrière le train.
- Bancs rejoués après fusion (codes nus) : 9 / 56 : 0 ; eslint : 0.
- Migrations : aucune neuve.
- RENDU à A : PAS ENCORE ENVOYÉ (wagon vert, prêt à rendre : tête de cette branche, merge-tree propre avant fusion).
- Fautes reçues non traitées : FAUTE audit-knopf-ohne-grund anforderungen (bus 20261111T040843Z-A_q-f22b-…-u62l, haute) : 1 bouton refuse sans motif, banc rouge sur la candidate ; non traitée, non acquittée.
- POINT D'ARRÊT : arrêté sur ordre de sauvegarde (PROTOCOLE §8). Suite : (1) RENDU de ce wagon à A ; (2) fautes ci-dessus ; (3) revue en profondeur du module (non commencée : fonction, serveur, lenteur, collisions, CSS 390/820/1440).
