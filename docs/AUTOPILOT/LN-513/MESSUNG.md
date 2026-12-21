# Wortlaut 513 · la signature du Bauüberwacher la plus simple possible (08.10.2026)

Les mots de Proprietaire, 16 h 40 : « la signature du  bauüberwacher doit etre le plus simple possible...corrige stp et integre tout.. ». Lu avec 448, 475 (le document en pleine taille au moment de signer), 507 (le défilement au téléphone, le lecteur) et 510 (le geste de signature toujours visible, la ligne du Mitarbeiter).

## Le banc

Chrome headless (puppeteer-core), émulation iPhone 390 x 844 tactile et paysage 844 x 390, Vite du worktree josan-513 (port 5278, cache propre au worktree), profil `?dev=ma&mid=arvid-brachfeld` (Sakra de la démo), le Leistungsnachweis InfraGO de Karlsruhe Gbf semé par la démo, ouvert depuis « Zur Unterschrift » de la Mappe. Script : scripts/handbuch/ln-513/beweis.mjs (réutilise la forme de ln-510/beweis.mjs). Le compte commence une fois le document ouvert et s'arrête à la signature enregistrée et au retour chez la Sakra. Un tap est un tap d'ancre ou le trait au doigt ; une saisie au clavier compte à part.

## Avant (vorher, les sources d'origin/v2-socle, 657b3b16b)

Captures docs/AUTOPILOT/LN-513/vorher (10 à 16), journal beweis.log.

Le geste n'existe qu'au fond de l'écran : la zone « Nr. 12 · Sachlich richtig durch Auftraggeber » vit dans la section « Unterschriften », à 4 728 px du haut (scrollY mesuré après `scrollIntoView`). Puis :

1. tap « Bauüberwacher unterschreiben lassen » (dans la zone) : le mode client explicite prend l'écran (Kundenmodus, « auf dem Gerät des Sakra Arvid Brachfeld ») ;
2. tap le champ du nom, vide, et le nom au clavier ;
3. tap « Unterschreiben » (la décision, parmi Korrektur et Papier) ;
4. le trait au doigt ;
5. tap « Unterschrift bestätigen · Version 1 » : « GESPEICHERT … HERR KELLER · 08.10.2026, 16:25 · auf dem Gerät des Sakra Arvid Brachfeld » ;
6. tap « Gerät an den Sakra zurückgeben » ;
7. tap le champ du mot de passe de la Sakra, le mot de passe au clavier ;
8. tap « Entsperren ».

HUIT taps, SIX écrans (Dokument → Kundenmodus → Kundenmodus pad → Kundenmodus fertig → Ausgang mot de passe → Dokument), deux saisies au clavier, 4 728 px à dérouler. Le lecteur 475 n'est pas sur le chemin par défaut (il s'ouvre par « Alle Seiten ansehen », un tap de plus) ; le pad se trace sur la vignette de la feuille, sous le nom.

## Après (nachher)

Captures docs/AUTOPILOT/LN-513/nachher (19 à 26), journal beweis.log.

1. tap « Bauüberwacher unterschreiben lassen », en tête de l'écran du document, à côté de « In der App unterschreiben », sans dérouler : le lecteur 475 s'ouvre en plein écran sur l'original avec la case du Bauüberwacher dessinée, et le pad déjà ouvert dessous, le nom pré-rempli depuis le Kasten (« Fr. Lang », l'Ansprechpartner de la Schicht), modifiable d'un tap ;
2. le trait au doigt : il se pose aussi dans la case de la feuille ;
3. tap « Fertig » : la porte écrit et date la signature (« auf dem Gerät des Sakra Arvid Brachfeld »), le lecteur se ferme, le téléphone est chez la Sakra, la rangée dit « Der Bauüberwacher hat schon unterschrieben: Fr. Lang · 08.10.2026, hh:mm », la zone de la liste dit « unterschrieben ».

TROIS taps, TROIS écrans (Dokument → Leser + Pad → Dokument), aucune saisie au clavier quand le Kasten connaît l'Ansprechpartner, 0 px à dérouler. En paysage (capture 19) la feuille occupe la gauche (456 x 337) et le pad la droite (388 x 337). Pendant le pad, le verrou de l'appareil est posé (`josan:kundenmodus` dans localStorage) et il est levé à « Fertig » (mesuré : « verrou après Fertig: aucun »). Un second tap sur le bouton rend le motif (capture 26). Aucune erreur de console.

## Ce qui change

src/lib/dokument/bauueberwacher.js (nouveau, loi pure) : la zone du Bauüberwacher (`bauueberwacherZone`, la première zone de droit « kunde » non papier), son état (`bauueberwacherStand`), les phrases, et le nom proposé (`ansprechpartnerVorschlag` : un contact « ansprechpartner » du Zusatz, sinon l'Ansprechpartner de la cellule du Kasten nettoyé par `ansprechpartnerZerlegen`, le premier jour d'abord ; rien de connu rend `null`, jamais un nom deviné).

DokumentAnsicht.jsx : une rangée `dokument.unterschrift-leiste` en tête de l'écran, avant les actions, avec « In der App unterschreiben » (510, déplacé de l'en-tête de l'aperçu PDF à 1 702 px, ancres gardées) puis « Bauüberwacher unterschreiben lassen » (ancre `dokument.pdf-ansicht.bauueberwacher`, `data-stand` offen, unterschrieben ou keine-zone) ; le motif sous la rangée. Le geste ouvre `kundenDirekt.oeffnen`, puis le lecteur 475 avec la prop `pad` (KundePad : nom, champs du modèle comme la firme sur InfraGO, SignaturPad, UN bouton « Fertig » qui dit pourquoi il attend) ; « Fertig » tire un identifiant d'événement une fois par trait, appelle `kundenDirekt.unterschreiben`, ferme, et sonne « Vom Bauüberwacher unterschrieben · nom ». Le bouton de la zone dans la liste « Unterschriften » (`dokument.kundenmodus-oeffnen`, banc L5) route vers le même geste. Tout ce que le Bauüberwacher lit est en allemand d'office (393).

DokumentLeser.jsx : props `pad` et `feldBild` ; avec un pad, la feuille et le pad partagent le corps (`.dle-mitte`), la barre « Hier unterschreiben » cède la place ; le trait se montre dans la case (`.dle-strich`). Sans pad, rien ne change (bancs 475 et 507 inchangés, empreinte de cascade des cibles figées 489, 474, 495 et du lot 507 : 0 changée, docs/AUTOPILOT/LN-513/abdruck-diff.json).

MaDokument.jsx : le fil `kundenDirekt` (ansprechpartner, oeffnen, unterschreiben, schliessen) à côté de `onKundenModus`, par les mêmes juges que le mode explicite : `kundenModusPruefen`, `kundenModusSitzung`, `kundenModusMerken`, `kundenModusSchreiben` vers `dokumentAblage.unterschreiben` (RECHT kunde, mention de l'appareil, idempotence), la file de l'appareil hors ligne, `kundenModusVergessen` à la fin.

styles.js : bloc WORTLAUT 513 en toute fin, après 511 : `.dle-mitte`, `.dle-pad`, `.dka-kpad*`, `.dle-strich`, la rangée en paysage, le voile opaque au bureau. Jetons seulement.

i18n : neuf phrases en cinq langues (scripts/smart/i18n-lot-513.json, par i18n-einfuegen).

## Décisions (456), avec leur motif

Ce qui reste du mode client : la session figée, le verrou de l'appareil pendant le pad (un rechargement retombe sur `KundenModusSperre`, pas sur la Mappe), le masquage (le lecteur est un voile plein écran, opaque aussi au bureau), l'écriture par la même porte avec « auf dem Gerät des Sakra ». Ce qui part du chemin : l'écran du Kundenmodus avec ses trois choix et la sortie par mot de passe. Motif : la Sakra est à côté, le geste dure un trait, et c'est cette sortie que Proprietaire a nommée trop longue ; le ✕ du lecteur rend l'appareil sans signature. « Korrektur anfordern » et « Auf Papier » restent des gestes de la Sakra sur son écran (ils y existent déjà). L'écran KundenModus.jsx et le verrou après rechargement restent en place.

Aucun Ansprechpartner connu : le champ est vide, le bouton « Fertig » dit « Zuerst den Namen des Bauüberwachers eintragen », rien n'est inventé. L'Ansprechpartner du Kasten n'est pas tenu pour le Bauüberwacher (KONTROLLE_GRUENDE le dit) : il est PROPOSÉ et le nom enregistré est celui du champ au moment de « Fertig ».

L'ordre des deux boutons : la Sakra d'abord (« In der App unterschreiben »), le Bauüberwacher ensuite : elle signe, puis elle tend l'appareil. Les deux sont en tête de l'écran parce que le bouton de 510 vivait lui aussi à 1 702 px du haut.

Checkliste et Kontrolle : `zonenVon` n'y déclare aucune zone de droit « kunde » (einsatzleitung, sa, lagerist ; kontrolleur, sa). Le bouton est rendu et dit « Auf diesem Dokument gibt es keine Zone für den Bauüberwacher » (un refus avec son motif) ; aucune zone n'est inventée (449, 451). Le jour où un modèle en déclare une, le geste la prend sans autre code.

Zone déjà signée : le bouton reste, `data-stand="unterschrieben"`, et le motif sous la rangée nomme le signataire et l'heure, avant tout clic.

## Bancs

wortlaut-513-bauueberwacher-einfach (24, rendu statique et loi pure : jsdom n'est pas installé dans la maison). Joués avec --maxWorkers=1 : les 44 fichiers qui lisent DokumentAnsicht, MaDokument, DokumentLeser, KundenModus, unterschrift.js, kundenmodus.js ou sakra-mappe.js (dont 510, 475, 507 (deux), 448-451, 260, L5, L6, Z6, Z7, F4, d5), plus 442, p0, p3.coque, charte4b.sweep, i18n coverage, doublons, logik, audit-schirm-rendu, schirme-nach-abbildung : 50 fichiers, 1 380 verts ; eslint zéro sur tout ce qui est touché.

Quatre assertions adaptées à la vérité du lot, chacune avec sa note datée : 510 (l'ordre des sources : le geste vit avant l'aperçu), 507 (« 507 est le dernier bloc » devient « rien d'antérieur à 507 derrière lui », la loi qui tient depuis 511), Z7 (le seul SignaturPad de l'écran est celui du KundePad, posé dans le lecteur avec la feuille et `feldBild`), L6 (quatre branches hors ligne au lieu de trois : le geste direct a la sienne).

Rouge AVANT ce lot, laissé à son lot : n301 ④ compte sept fichiers à portail pour cinq attendus sur origin/v2-socle déjà (JosanWahl de 511 en fait partie) ; ce lot n'ajoute aucun portail.
