# VAGUE 2 — script des gestes R9 au staging (à exécuter par M6 / CTRL — DIAG ne touche pas le staging)

Code : hf/1125d 4ed30914fe. Monde staging, données inventées. Après chaque allumage : recharger la page (la carte read_from est relue toutes les 5 min).
Toutes les valeurs allumées = "an" (vérifié dans le code : schalterAn). ATTENTION : ma:status_ehrlich (vague 1) = "ein", pas "an".

## HF14 · dokument:akte_mit_checkliste = "an"
- ⚠ PAS « 1 Akte » : au premier passage du plan après l'allumage, CHAQUE grappe des semaines chargées sans Akte reçoit son Akte (en prod 195 Checklisten sans Akte → jusqu'à 195 entrées au registre state:akten). Au staging, compter AVANT combien de grappes n'ont pas d'Akte.
- Geste : allumer → ouvrir Disposition › Wochenplan (le plan doit bouger ou l'appareil relire) → laisser passer.
- Relire : Phase C / onglet LNW → la Checkliste porte un numéro d'Akte, le manque « AKTE » a disparu ; Verlauf : « akten_register_gesetzt », motif « Akte mit der Checkliste aus dem Wochenplan angelegt ».
- Non touché : grappes `mehrdeutig` (rien fusionné), Leistungsnachweis.
- Retour : retirer la valeur ; les Akten ouvertes RESTENT (pas de suppression).

## HF16 · ln:pflicht_liste_typ = "an"  (DÉPEND de ln:pflicht_liste = "an", vague 1)
- Geste : LN › Vorbereitung & Versand › LNW-Vorbereitung › « Pflichtangaben nachtragen » › filtre « LNW-Typ des Kunden » → confirmer le modèle d'UN Kunde (« manuell » / « andere » sont refusés).
- Relire : au passage suivant du plan, les LN de ce Kunde quittent la liste ; un 2e poste ouvert sur les Kundenstammdaten voit la fiche. Aucun document écrit.
- Retour : retirer la valeur ; les fiches confirmées restent (Kundenstammdaten ordinaires).

## HF18 · ln:bestellung_gebiert = "an"
- DÉPEND de ln:vorbereitet_nur_auf_wunsch = "an" (sinon la clé ne fait RIEN) ; effet visible seulement sous ln:auf_kommando = "an". → Vérifier ces deux valeurs au staging avant le geste, sinon le R9 ne prouve rien.
- Geste : cocher « LN vorbereitet (App) » sur un Kasten qui a des jours au plan.
- Relire : au passage suivant, UN LN préparé naît pour sa grappe (LN-Postfach ET Baustellen-Postfach), au nom de qui a planifié. Décocher → il ne suit plus, rien effacé. Kasten non coché → rien. Deux onglets ouverts → UNE seule pièce.
- Retour : retirer la valeur ; les LN nés restent.

## HF20 · datei:groesse_4mb = "an"
- Geste : déposer un PDF de 3,9 à 4,0 Mo comme LN papier — bureau ET téléphone, Wi-Fi puis réseau mobile.
- Relire : le rouvrir, le télécharger (même taille, s'ouvre) ; puis hors ligne → en ligne : la file le rejoue.
- Négatif : un PDF de 4,2 Mo doit être REFUSÉ avec « max. ~4 MB ».
- Non prouvé hors staging : la passerelle HTTP (~5,6 Mo de corps) et le temps réel de l'écriture.
- Retour : retirer la valeur ; les fichiers déposés restent lisibles.

## HF13 · dokumente:archiv_nachholen = "an"  (sert seulement si dokumente:archiv = "an")
- Geste : écrire une nouvelle version d'un document (ce qui rend la précédente « dépassée »).
- Relire : la 1re demande d'archivage peut être refusée doucement (`nachzug_ausstehend`) ; 75 s plus tard elle repart (max 3 fois) → la version dépassée est archivée (sortie de state:dokumente). Un refus qui tranche (`gehalten`, `fiche_fehlt`…) s'arrête tout de suite.
- Ne rattrape PAS l'arriéré (529 versions en prod) : ça, c'est le passage de lot dokumente_vorversionen_auslagern.
- Retour : retirer la clé (effet en 5 min).
