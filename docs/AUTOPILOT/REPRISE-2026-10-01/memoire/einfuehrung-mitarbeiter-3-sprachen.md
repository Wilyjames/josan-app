---
name: einfuehrung-mitarbeiter-3-sprachen
description: "24.09 — Einführung Mitarbeiter + 5 rappels (28.09 → 02.10) en DE/TR/EN pour le lancement du lundi 05.10.2026 ; captures téléphone par langue ; langue choisie dans le Profil (masquée dans l'en-tête sous 430 px)"
metadata:
  node_type: memory
  type: project
  originSessionId: 7f5a23b3-91a9-4995-9f16-ba8993d9e49e
  modified: 2026-09-24T17:58:09.963Z
---

Demande de le propriétaire, 24.09.2026 : une Einleitung détaillée du profil Mitarbeiter « avec le maxi de photos », puis 3 à 5 petits rappels à étaler sur la semaine jusqu'au lancement des Mitarbeiter le **lundi 5 octobre 2026** ; toujours mettre en avant ce que le salarié GAGNE ; profil Mitarbeiter seulement. Ajouts en cours de route : « aussi en turc et en anglais », « insiste sur le choix de la langue ».

**Où :** textes `scripts/handbuch/inhalt/einfuehrung/{de,tr,en}.mjs` ; captures `scripts/handbuch/einfuehrung-bilder.mjs` (démo `m:Dorian Hellmann`, 430×900, une campagne par langue, clics traduits par `ttFor`) ; pages `scripts/handbuch/einfuehrung.mjs` → `docs/handbuch/einfuehrung/index.html` (Artifact, 3 langues × 6 documents) et `versand/<lang>-<nn>-*.html` (autonomes, images incorporées, pour WhatsApp). Aucun PDF (ordre du 17.09).

**24.09 au soir, deuxième version (ordres de le propriétaire) :** captures TÉLÉPHONE ET ORDINATEUR côte à côte (« montrer que ça peut s'utiliser des deux plateformes »), sortie en **PDF** (ordre explicite et nouveau : il lève pour CE travail le « plus de PDF » du 17.09), l'Einleitung COMMENCE par la page d'installation /download point par point, textes DE/TR/EN gardés. Il a dit « attends mon signal » avant de refaire les captures : ne jamais les relancer sans son feu vert. Rappel du lundi 28.09 = installer l'app. Fichiers : <lang>__<vue>__pc|tel.webp ; en local la page d'installation s'ouvre par /download/index.html (/download/ tombe sur l'app) ; ne pas passer isMobile après avoir choisi le profil démo (recharge = profil perdu).

**Why:** le lancement réel des Mitarbeiter est le 05.10 ; les rappels sont datés lundi 28.09 à vendredi 02.10.

**How to apply:** après un changement d'écran du Mitarbeiter, relancer les captures puis le générateur. Pièges vus : sous 430 px le sélecteur de langue de l'en-tête est MASQUÉ (styles.js), la langue se choisit à l'écran de bienvenue (`FirstLogin`, entrée démo « 🆕 ») ou dans Profil ; l'en-tête débordait à 430 px, réglé par le propriétaire le 24.09 (d9ae3149 : réglages d'affichage déplacés dans le Profil, section Anzeige) ; quelques libellés restent allemands en TR/EN (« Noch bei mir », « Meine Daten », « + Neue Anfrage »). Voir [[captures-masquage]], [[documentation-et-pdf-abandonnes]], [[redaction-sans-tirets]].
