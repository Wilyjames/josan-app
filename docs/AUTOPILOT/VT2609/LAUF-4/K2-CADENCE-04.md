# Cadence · passe 04 — ce qui a bougé AILLEURS, avant le nombre de FAIL

> **AVANT** : preuves livrées, socle `12d5b06e7`. **APRÈS** : tête `853c8f843`.
> Huit jours (26, 27, 28, 30.11, 02, 03, 04, 07.12), choisis sur mesure : ils
> portent 118 des 163 gestes visés. EXIT=0 les huit fois, dossier séparé.

La coordination a demandé **ce qui a bougé ailleurs d'abord**. Le voici, avant
tout compteur.

## ① Les trente « ailleurs »

```
 18   FAIL → PASS               la même cause, sous un motif que mon filtre ne voyait pas
  7   FAIL → NICHT_SPIELBAR     les correctifs précédents (weeks, stammdaten, jetzt)
  3   PASS → NICHT_SPIELBAR     les contrôles `ohne-s3` des portes d'avis
  2   PASS → FAIL               ← les seuls à instruire
```

**Les 18 FAIL → PASS ne sont pas un effet de bord** : leurs motifs d'avant sont
« Ohne Begründung ist keine Korrektur möglich », « Löschen braucht einen Grund »,
« Nur die Materialverwaltung darf … ». C'est **exactement la même maladie** — un
champ que la porte ne voyait pas parce qu'elle recevait l'enveloppe — sous des
mots que mon expression régulière `Pflicht|fehlt|wählen` ne capturait pas. Mon
chiffre de 163 gestes visés était donc **sous-estimé**, et je le dis dans ce
sens-là : la famille est plus grande que je ne l'avais annoncée.

## ② Les deux PASS → FAIL, instruits

Les deux sont **en aval d'un geste qui marche enfin**. La chaîne PSA du 26.11,
lue d'un bout à l'autre :

```
AVANT   psaBestellungLoeschen        ok→refus  « Grund ist Pflicht »   (×3 FAIL)
        → la Bestellung n'est JAMAIS supprimée
        psaBestellungWiederherstellen ok→refus  « nicht im Papierkorb » (FAIL, à juste titre)
        psaLieferungStornieren        ok→refus  « Nicht geliefert »     (FAIL)

APRÈS   psaBestellungLoeschen        ok→ok     modus=signature          (PASS)
        → la Bestellung EST supprimée
        psaBestellungWiederherstellen ok→ok                              (PASS)
        psaLieferungStornieren        ok→refus  « Bestellung nicht gefunden »
```

**La porte ne trouve plus la commande parce qu'elle a réellement été
supprimée.** Avant, la suppression échouait en silence et le geste suivant
trouvait encore son objet : son oracle avait été calibré sur un monde faux.

Ce n'est donc pas une régression de mon correctif, et ce n'est pas non plus un
défaut d'app. **C'est une question au Drehbuch** : il joue `Löschen` puis
`Stornieren` sur la même Bestellung. Soit l'ordre est faux, soit l'oracle du
second l'est. Je ne tranche pas — ce n'est pas mon lot — mais la preuve le
montre maintenant, ce qu'elle ne pouvait pas faire tant que la suppression
ratait.

Le second, `dateienRepository.fotoWiederherstellen` (« Foto nicht im
Papierkorb », 04.12), a la même forme et je le signale sans l'avoir tracé
aussi loin.

## ③ Un FEHLER neuf, et il dit une vérité

```
26.11  psaBestellungLoeschen   FAIL → FEHLER
       avant : « l'oracle attend ok, le banc obtient refus : Grund ist Pflicht »
       après : « le banc ne sait pas relire : aucun lecteur au banc pour l'écran psakleidung »
```

**Le geste passe enfin la porte, et bute sur l'étape suivante : la relecture.**
Le banc n'a pas de lecteur pour `psakleidung`. C'est un rouge d'outil, et il est
à moi — mais c'est un rouge HONNÊTE qui remplace une fausse accusation. Il
appartient à la famille que j'ai mesurée ce matin : **5 310 lectures qui
attendent un lecteur qui n'est pas écrit.** En voici un, nommé, et le premier
que mes propres correctifs rendent nécessaire.

## ④ Et seulement maintenant, le compteur

```
            PASS    FAIL    NS     MONDE   FEHLER
AVANT       1 940   1 487   603    183     6
APRÈS       1 969   1 447   613    183     7
```

**FAIL −40, PASS +29.** Sur les gestes visés : **16 FAIL → PASS**, 1 FAIL →
FEHLER (celui du lecteur manquant).

Et la réserve de la journée s'applique encore : ces 40 FAIL tombés sont des
accusations que mon instrument portait contre l'app. **Aucune n'était un défaut
que quelqu'un aurait pu corriger dans l'app** — il n'y avait rien à corriger
là-bas. Le gain est réel et il n'est pas un gain de qualité de l'app : c'est
quarante mensonges de moins dans la file.
