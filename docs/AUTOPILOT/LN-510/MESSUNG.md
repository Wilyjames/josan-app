# Wortlaut 510 · la signature manquait sur l'écran du document (08.10.2026)

Les mots de Proprietaire, 14 h 56, avec la capture de son téléphone en production sur un vrai compte Mitarbeiter : « On ne peut tjts pas unterschreiben...regarde a l ecran..ce n est pas possible. Il ya pas d ecran ». La capture : un Tagesnachweis/Protokoll Personal (FSG, formulaire FWD), cinq lignes, le lecteur en « C », « Noch zu ergänzen · 3 » (A-Nr., interne Nr. / Objektnr.), les trois boutons de l'aperçu, et aucun geste de signature.

## L'état reproduit

Banc src/components/__tests__/wortlaut-510-unterschrift-sichtbar.test.jsx : le plan de la démo, l'A-Nummer retirée de toutes les Schichten, le Leistungsnachweis dérivé par planFolger (planAbleiten puis neuesDokument, comme nachfuehren), la personne de la ligne « C » (Speyer Bf, LNW-FWD). Même état au navigateur (scripts/handbuch/ln-510/beweis.mjs, 390 x 844, tactile) : le magasin de la démo meurt à chaque chargement, la précondition s'écrit donc dans la session du Mitarbeiter par les mêmes fonctions que planFolger, dans l'instance de storage.js que l'app tient (Vite sert ses modules avec « ?t= » ; un import nu ferait une seconde instance, DEMO faux, et l'écriture n'arriverait nulle part).

## Les six hypothèses, mesurées

① darfZoneUnterschreiben et la reconnaissance de la Sakra : la personne est sur les Schichten en « 150 SA », nom effectif de la ligne (abgerechnet sinon gemeldet). Ce n'était pas la cause.
② Les Pflichtangaben : `offeneErgaenzungen` liste anr, b1_interneNr, b1_sap, tous `pflicht: false` ; `offenePflicht` est vide. Rien ne bloquait.
③ La libération : aucune zone n'exige `letzteFreigabe` quand `offenePflicht` est vide. Pas la cause.
④ Le lecteur plein écran : le bouton 475 n'existait que par zone, dans la section « Unterschriften », sous le pli. Mais sans zone, rien n'y était rendu non plus.
⑤ LA CAUSE. `zonenVon(gabarit)` du FWD et du FSG rend papier-1, papier-2, auftraggeber (recht kunde) et vorgesetzter (recht profil). Aucune zone de fonction : la Sakra d'un FSG n'avait rien à signer dans l'app, seulement « Bauüberwacher unterschreiben lassen ». Sa signature sur ce formulaire est la case de sa ligne (« Meine Angaben sind vollständig und richtig · Unterschrift Mitarbeiter »), que le concept du 01.10 rangeait parmi les obligations manuscrites (`papierpflicht: "mitarbeiter"`). InfraGO, lui, a la zone « sakra » : c'est pour cela que la preuve 507 (Sakra de la démo sur l'InfraGO de Karlsruhe) a signé, et que la production sur un FSG ne le pouvait pas.
⑥ nurLesen : faux pour le compte lui-même (App.jsx le pose seulement en vue empruntée).

Mesuré aussi : `fassungUeberholt` rend null quand le plan n'est pas daté après la version ; avec un plan daté après, la zone refuse avec son motif (452), banc ③.

## Ce qui change (b1e6352ff)

lib/dokument/unterschrift.js : chaque ligne non vide d'une table dont une colonne porte `papierpflicht: "mitarbeiter"` devient une zone `zeile:<table>:<index>` (recht `zeile`, nom de la ligne), signable par la personne de la ligne, par son nom. Ces zones sont listées avec leur pad mais n'entrent pas dans le total digital (`vollstaendig`, qui fige le document et déclenche le retour au manager) : une ligne se signe dans l'app ou sur le papier. Une ligne signée dans l'app sort de l'obligation manuscrite (`papierPflichten`). `unterschrieben` compte les zones du total, `zeilenUnterschrieben` les lignes.

original/unterschriftFelder.js et original/lnw.js : la case de la ligne k du FWD/FSG (x 731, y 328,5 moins 14 k moins 3,5, 82 x 13 points, feuille de la table) ; le trait se peint dans la case « Unterschrift Mitarbeiter » de la ligne. InfraGO n'a pas cette colonne, rien n'y est inventé.

DokumentAnsicht.jsx : sous « In voller Größe lesen », le bouton « In der App unterschreiben » est TOUJOURS rendu quand l'hôte passe `onUnterschreiben` (la personne elle-même). Il ouvre le lecteur 475 sur la zone de la personne, puis le pad ; quand aucune zone ne s'ouvre, le motif se lit sous le bouton (zone déjà signée, zone d'un autre, version dépassée, zone du Bauüberwacher). Les zones de ligne entrent dans la section « Unterschriften ». Les hôtes (MaDokument, ablage.unterschreiben, sakra-mappe) lisent `zonenVon(gabarit, dokument)`.

i18n : quatre phrases en cinq langues (scripts/smart/i18n-lot-510.json et 510b).

## La preuve au navigateur

vorher (sources d'avant, Vite relancé) : le document FWD de Speyer s'ouvre, les ancres sont dokument.pdf-ansicht, herunterladen, lesen, schliessen, offen, unterschriften, unterschrift-zone ; aucune ancre unterschrift-oeffnen ni unterschrift-lesen ; la section « Unterschriften » montre « 0 / 2 », la zone du Bauüberwacher et celle du Vorgesetzter avec son refus. Captures 10 à 12.

nachher : « ✍ Signer dans l'app » sous « Lire en pleine taille » (10) ; le clic ouvre le lecteur avec « À signer : Unterschrift Mitarbeiter · ARVID BRACHFELD » et la case dessinée sur la ligne 1 (20) ; « Signer ici » ouvre le pad, le trait au doigt (21) ; « Enregistrer » : « Unterschrift Mitarbeiter · ARVID BRACHFELD SIGNÉ Arvid Brachfeld » (22), la feuille repeinte porte le trait dans la case de la ligne 1 (23) ; un second clic dit « Ta signature est posée. Les autres zones sont signées par d'autres personnes. » (24). Aucune erreur de console.

## Bancs

wortlaut-510 (17) ; 475, 507 (scroll et dérivation), 442, gate-sweep 301, n301, entscheidungen 21-57, f1 (zone et drähte), l5, l6, 260 (deux), 263 (deux), 410, 452, z6, z7, 448-451, 451, b1b : 23 fichiers, 557 verts. p0, p3.coque, charte4b.sweep, i18n coverage, doublons, logik, audit-schirm-rendu, schirme-nach-abbildung : 8 fichiers, 405 verts. eslint zéro sur les fichiers touchés. Aucune feuille de style touchée.

## Ce qui n'est pas livré, et pourquoi

Les champs à compléter sur place par la Sakra (A-Nr., interne Nr. / Objektnr. en champ texte sous chaque point) : la seule porte qui écrit un champ est `dokumentAblage.korrigieren`, jugée sous le domaine « dateien », que le profil Mitarbeiter n'a pas ; ouvrir une porte d'écriture au Mitarbeiter est une décision de droits qui n'est pas la mienne, et le geste urgent (signer) ne l'attend pas : ces champs ne sont pas des Pflichtangaben et ne bloquent rien. « Noch zu ergänzen » reste affiché comme information.

Un Mitarbeiter en « A » sur la même feuille signe désormais sa ligne lui aussi (c'est la règle du formulaire : chaque salarié signe sa ligne) ; les autres lignes lui montrent leur refus nommé. Le pixel exact de la case de ligne (x 731) est posé d'après la feuille et vérifié à l'écran sur la ligne 1 (capture 23) ; les lignes 2 à 10 suivent le pas de 14 points de FWD_ZEILE.
