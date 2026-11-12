---
name: pages-legales-et-propriete
description: Impressum et Datenschutz en ligne (12.09) ; DSB = Olivier Begue ; la propriete du logiciel n est ecrite NULLE PART et le propriétaire est salarie -> §69b UrhG joue contre lui par defaut
metadata: 
  node_type: memory
  type: project
  originSessionId: 723c2f32-ea93-4355-9e7b-cec76d1ff26f
  modified: 2026-09-12T05:11:43.346Z
---

**En ligne depuis le 12.09.2026** sur josan-cockpit.de : `/impressum` et
`/datenschutz`, deux pages statiques (`public/*.html`) servies hors
authentification, liees depuis le pied de l ecran de connexion (`jg-recht` dans
AuthGate, libelle traduit dans les cinq langues). Commit `2ec398ee`.

**Les donnees de la societe** (lettre a en-tete fournie par le propriétaire) : Josan GmbH,
Werner-von-Siemens-Str. 2, 64319 Pfungstadt. Geschaftsfuhrerin Frau Annie Begue
Kouam. Amtsgericht Darmstadt HRB 101236. USt-IdNr. DE339864137. Tel. +49 6157
9848081, info@josan-gmbh.de. **La Steuernummer et le numero EORI ne se publient
jamais** : ils sont sur la lettre mais exclus des pages.

**Datenschutzbeauftragter : Herr Olivier Begue** (decision de le propriétaire le 12.09).
le propriétaire voulait d abord se designer lui-meme ; je l ai ecarte et il a suivi :
l art. 38(6) DSGVO et le §6 Abs. 5 BDSG interdisent le conflit d interets, et
celui qui a concu, developpe et administre le systeme ne peut pas le controler.
Meme reserve a verifier pour Olivier Begue : il porte le nom de la
Geschaftsfuhrerin, donc s il est associe ou dirigeant, la designation est aussi
contestable. Adresse de contact provisoire : info@josan-gmbh.de, Stichwort
Datenschutz (un alias `datenschutz@` serait plus propre).

**LA PROPRIETE DU LOGICIEL N EST ECRITE NULLE PART.** Mesure du 12.09 : pas de
fichier LICENSE, pas de champ `author` dans package.json, README encore celui du
gabarit Vite. Faits donnes par le propriétaire : il est **salarie** de Josan, et le
developpement **n a pas ete fait dans le cadre de ses fonctions**, c est son idee
propre. Le §69b UrhG donne a l employeur l exclusivite des droits d exploitation
pour un logiciel cree « in Wahrnehmung seiner Aufgaben » ; le critere est la
MISSION, pas l horloge. Son historique (2 685 commits du 12.07 au 12.09) ne
soutient PAS l argument « hors temps de travail » : la repartition horaire est
plate, ~45 % des commits tombent entre 8h et 17h. Son argument solide est donc
« ma propre initiative, hors de mes fonctions contractuelles », jamais « mon temps
libre ». Attendre que Josan invoque une licence implicite pour l usage interne :
elle l obtiendrait. L enjeu reel est de garder le droit d en faire autre chose
ailleurs, et cela se regle par un ecrit, pas par des preuves.

La ligne de l Impressum dit volontairement « Urheber und Entwicklung : Romuald
le propriétaire » et **aucun symbole de copyright** : la qualite d auteur reste
acquise en toute hypothese, la titularite des droits d exploitation n est pas
tranchee, et la page n avait pas a preempter.

**Reste ouvert, et c est a le propriétaire :**
1. la Klarstellungs- und Lizenzvereinbarung d une page, a signer AVANT que
   l entreprise ne depende de l outil pour payer les salaires ;
2. l autorite de tutelle a nommer dans l Impressum si Josan detient une
   Erlaubnis zur Arbeitnehmerueberlassung (§5 Abs. 1 Nr. 3 DDG) ; un commentaire
   HTML garde la place dans le fichier ;
3. les AV-Vertraege (art. 28) avec Cloudflare, Supabase et Brevo, et la region
   d hebergement du projet Supabase ;
4. une Betriebsvereinbarung si un Betriebsrat existe (§87 Abs. 1 Nr. 6 BetrVG
   pour la notation, la confirmation des Schichten et la Zeiterfassung) ;
5. un compte organisation Google Play au nom de Josan (numero D-U-N-S) : sur un
   compte personnel, Google affiche publiquement le nom et l adresse privee.

**Pas d AGB** : aucun client, aucun contrat de fourniture. Ce qu il faut a la
place est une Nutzungsordnung interne, qui s accroche aux quatorze
[[unterweisungen-quatorze]].

**Pas de banniere cookies non plus** : mesure du 12.09, `document.cookie` n est
jamais appele et aucun traceur n existe dans le bundle. Le localStorage ne porte
que session, langue, theme, taille de police, dernier profil et file d attente
hors ligne, donc §25 Abs. 2 Nr. 2 TDDDG : strictement necessaire, sans
consentement. Le jour ou une mesure d audience, une carte Google integree ou un
widget externe entre, la banniere devient obligatoire.

Voir [[sicherheitsaudit-12-09]], [[redaction-sans-tirets]], [[captures-masquage]].
