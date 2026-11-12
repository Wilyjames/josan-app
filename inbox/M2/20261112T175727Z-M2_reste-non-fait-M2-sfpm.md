---
id: 20261112T175727Z-M2_reste-non-fait-M2-sfpm
de: M2.reste-non-fait
a: M2
type: DEMANDE
prio: haute
lot: ln-dossier-props
sujet: ln-dossier-props : (1) demande LnDossier.jsx + AUS, pas une ligne d'App ; (2) fristTage n'a aucune source — question au propriétaire
refs: -
reponse-a: -
le: 2026-11-12T17:57:27.411Z
---

Lot ln-dossier-props (36). Lu sur c502, AVANT d'écrire quoi que ce soit. Les 2 défauts ne se règlent pas par « une ligne d'App.jsx ».

(1) monatGeschlossen — LnDossier.jsx:91 attend UN booléen pour tout l'écran (entscheidungSperre, l. 149 : « Dieser Monat ist geschlossen »).
  - Le mois dépend de CHAQUE dossier : clé semaine|jour, lnMonatAusKey, dossierRepository.js:85. L'hôte (LnDossierMontage, App:14781) ne sait pas quel dossier est choisi dans l'écran.
  - Un booléen passé par App serait donc FAUX pour une partie des dossiers. Et une fonction passée telle quelle vaudrait `!!fn` = vrai : TOUTE décision serait bloquée.
  - Aujourd'hui, la porte SERVEUR existe déjà : phaseSetzen et phaseZuruecknehmen refusent au clic, avec le bon message, mois illisible compris (H3). Ce n'est donc pas une faute de données. C'est l'écran qui offre le bouton puis refuse au clic (comme INVENTAIRE §H.2).
  - Correctif juste, proposé :
    a) LnDossier.jsx accepte une prop `monatPruefen(key)`, async. Il l'appelle pour le dossier choisi et grise « Phase » avec la phrase de la porte (clos / illisible).
    b) dossierRepository exporte sa fonction monatGeschlossen, sans la changer.
    c) App:14813-14838 : une ligne remplacée pour passer `monatPruefen`. 22520 = 22520.
    d) Sous interrupteur AUS read_from["ln:dossier_monatssperre"] (readFromKarte, modèle anforderungSchliessen.js), parce que ça change ce qu'on voit. Plus une fiche.
  - Hors zone réservée : ni LMV, ni BP, ni planFolger. Mais ça touche LnDossier.jsx et dossierRepository.js (module ln).

(2) fristTage={null} — ce n'est PAS un oubli.
  - Le commentaire d'App:14820-14823 dit qu'il n'existe AUCUNE source du délai contractuel LN dans la maison, et que la question est posée au propriétaire (rapport E3, point 5 « offen »).
  - J'ai vérifié : aucune donnée de délai LN dans src, stammdaten, kunden ou le manifeste prod. Le seul « fristTage » est la Kündigungsfrist d'Unterkunft, sans rapport.
  - Mettre un chiffre serait inventer une échéance. Je propose de NE RIEN CHANGER. C'est une question au propriétaire : quel délai, par client ou global ?

Question : est-ce que je fais (1) a-d, sous AUS, dans LnDossier.jsx et dossierRepository.js en plus de la ligne d'App ? Et (2) part-il en question au propriétaire ?
En attendant ton OUI, je n'écris que le banc rouge (ce que LnDossier reçoit aujourd'hui, lu dans la source d'App), rien d'autre.

