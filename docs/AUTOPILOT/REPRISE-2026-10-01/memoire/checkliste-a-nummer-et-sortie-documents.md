---
name: checkliste-a-nummer-et-sortie-documents
description: "Wortlaut 246–248 livrés le 30.09 (c9d831a8, 67f3246f) — Checkliste par A-Nummer et section de l'Auftrag, Betra au Schicht-Detail, sortie PDF/WhatsApp/app ; ce qui reste aux hôtes de P5"
metadata:
  node_type: memory
  type: project
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T16:17:19.217Z
---

**Livré sur claude/trusting-euler-f3cc45**, non poussé. La fenêtre « JOSAN prompt updates » fusionne dans origin/v2-socle. c9d831a8 y est entré par 5c02a3d7.

- **246 · une Checkliste par A-Nummer.** `gruppe.nurAnr` restreint la grappe aux jours de cette A-Nummer. `checklisteAnrWahl` rend celle que le geste désigne : le jour de la Schicht, sinon l'unique A-Nummer du Kasten ou de la grappe, sinon `null`, et l'humain choisit (phasec.anr-wahl). La section suit « Eigentum der Maßnahme » (`auftragSektion`) : josan donne A, fremd donne B, l'autre section dit « entfällt ». Inconnu ou contradictoire : aucune section et un manque obligatoire, jamais Josan par habitude. L'ancienne règle ligne par ligne (materialSektion, istHausArtikel) est retirée. `anr` est porté par normDokument, et nachfuehren tient une chaîne par A-Nummer.
- **247 · Betra.** Champ du Schicht-Detail (section « Art der Arbeit »), gardé par les quatre portes : textFeldSetzen via ZUSATZ_TEXTFELDER, zusatz.js, woche.js (packWeek) et dispoZusammenfuehren.
- **248 · sortie.** Trois libs neuves : lib/dokument/gabarite.js (`gabaritFuerDokument`, avec Checkliste, Kontrolle et LNW relu des tables blatt<n>), teilen.js (pure) et geraet.js (appareil). DokumentAnsicht porte PDF herunterladen, Drucken, Per WhatsApp, In der App senden et « Senden an ». Télécharger, imprimer et partager n'écrivent rien. L'envoi dans l'app appelle `exportieren` (domaine « dateien »), puis la cloche (« meldungen »), puis passe l'état à « gesendet » avec les noms. Un document dont une case obligatoire est ouverte ne part pas.

**Why:** Wortlaut 246/247/248 et 250 (7), où WhatsApp se fait par le partage simple.

**How to apply:** les hôtes KontrolleVorbereiten et LnwVorbereitung reviennent à P5 (rapport P2, nachtrag point 7). Ils doivent passer onHerunterladen, onDrucken, onTeilen, onAppSenden, empfaenger et darfSenden, avec gabaritFuerDokument ; la branche DOKUMENT de PhaseCSchirme sert de modèle.

**251 · tranché le 30.09** (« oui pour tous les profils, continue », 9eeb760c). L'envoi dans l'app a son domaine, « dokument-senden » (ALLE_PROFILE, retirable par la GF), et sa porte, `dokumentAblage.versenden(id, gabarit, { empfaenger, von })`, jugée sous ce seul domaine par `torWache` et `je`. Elle fait l'acte entier, avec les cloches AVANT la fiche. Elle est hors du champ du Gate Sweep, comme nachfuehren. Côté serveur, aucune migration : `state:dokumente` relève de la branche « comme la lecture » de `app_state_schreibbar`. La matrice compte 41 domaines.

**252 · 30.09** (« oui ouvre l'envoi à tout le monde », 3b6c4649, fusion dabe9f58). Le partage WhatsApp mené à son terme se consigne pour tous par `dokumentAblage.geteilt(id, { von })`, sous « dokument-senden ». Avant, il passait par `zustand`, donc sous « dateien ». « Als gesendet markieren » reste sous « dateien ». La fenêtre voisine prend la clause 253.

**254 à 256 · 30.09 matin** (mes numéros, 253 à la voisine).
- 254 : A.4/B.4 n'ont plus de lignes fixes. `materialZeilen` donne une ligne par article planifié (artikelId, sinon nom), dans l'ordre des sortes, avec SOLL = `sollText`. La section qui tombe a une seule ligne « entfällt ». `okKaestenAnzahl` et `entwurf.okKaesten` remplacent OK_KAESTEN_ANZAHL.
- 254, Eigentum : `block.eigentum = { massnahme, firma }` (`kastenEigentumNormalisieren`/`Setzen` dans zusatz.js, `tagEigentum` dans checkliste.js : le jour prime, sinon le Kasten). Le composant BaustelleEigentum.jsx est à moi. Sa persistance (packWeek), la copie de semaine, dispoZusammenfuehren et le montage dans App.jsx sont à W5.
- 255 : `dokumentEmpfaenger` suit la règle LN du 24.07 (`sakrasDesTeams`) Schicht par Schicht, et rend `grund` sakra ou team.
- 256 : `personalAnlage` trie par premier jour, puis heure, fonction et nom.

**À la voisine** (le propriétaire : « synchronise toi avec l autre fenetre..parcek c est son travail ») :
- 257, le type de LNW déduit du Kunde : InfraGO, FWD, FSG, sinon un choix parmi trois.
- 258, le document visible EN PDF avant téléchargement, LNW-Vorbereitung comprise.
- Ne rien toucher de la LNW sans son accord.

**260 · signature, tranchée le 30.09 à 08h44-08h45** (e4e61812). « Oui, tous », puis « mais on doit aussi pouvoir signer sur la version papier ».
- Checkliste, Kontrolle et LNW se signent dans l'app : chaque signataire depuis son compte, un trait daté ; le client sur l'appareil du Sakra.
- Une version entièrement signée est figée.
- Le papier reste un chemin entier : imprimer, signer, déposer la pièce de retour.
- LIVRÉ : aa6ac6a4, puis la fusion 0e4dbbe9 sur bc385ce3.
  - lib/dokument/unterschrift.js porte `zonenVon`, `darfZoneUnterschreiben` (le droit suit la zone : funktion/profil/kunde, aucun domaine) et `unterschreiben` (la dernière zone fige).
  - La porte `dokumentAblage.unterschreiben` est dans `ohneWache`.
  - Dans le PDF, le trait, le nom et l'heure de Berlin ; DokumentAnsicht a un pad par zone (`onUnterschreiben`, `unterschriftPruefen`).
  - Zones de la Checkliste : einsatzleiter, codes 150/175, material.
- À W5 : les hôtes, les zones de la LNW et de la Kontrolle, les ancres « après geste », et l'accès de la SA ou de la Sakra depuis son compte MA.
- 30.09 après-midi : les zones du LNW et de la Kontrolle sont posées par la voisine (376fbebb, dans lnwVordruck.js et kontrolle.js, pas dans gabarite.js). Les HÔTES DE LA DISPO sont à moi et livrés : 65f81646 (PhaseCSchirme branches DOKUMENT et KONTROLLE via `unterschriftFuer(dok)`, `einsaetzeVon` tiré d'`empfaengerVon` ; KontrolleVorbereiten fait suivre ; banc f1-die-unterschrift-hat-ihre-draehte, 7 cas). LnwVorbereitung ne monte pas DokumentAnsicht : le LNW se signe dans la branche DOKUMENT. L'hôte du Mitarbeiter (Sakra-Mappe) reste à la voisine.
- La voisine a réglé la limite du prénom : App.jsx passe `unterzeichner` (nom complet du profil Dispo, sinon l'e-mail) à PhaseCTor, et PhaseCSchirme le préfère ; l'acteur de session reste le repli.
- EN LIGNE le 30.09 à 18h09 : e21fc26c (avec 65f81646), build index-Djvoyz1R.js, staging 9b1aa36a et production 7ae5d057, chaîne code 0 (1 748 fichiers, Gate Sweep 531 portes, 0 rouge).
- 000ee400 (30.09 soir, sur e21fc26c, pas encore en ligne) : la bande de 24 px du `.phc-voile` fermée, voir [[sticky-colle-au-contenu-du-defileur]].
- OUVERT pour le propriétaire : la QM-Freigabe du modèle de Kontrolle ne se saisit nulle part (PhaseCSchirme ne passe jamais `freigabe`) ; tant qu'elle manque, aucune Kontrolle ne part ni ne se signe dans l'app (règle 30 : l'export officiel attend le QM).

**Livré le 30.09** : b88d9bd4 (254 à 256), e407512f (bloc CSS déplacé hors de la fin du gabarit, où P5 ajoute), 3f4f6d70 (fusion v2-socle, Wortlaut rangé 252, 254 à 258, la 253 vide), 0f6696ea et e690860e (ma part de 258 : `pdfAnsehen`, bouton « PDF ansehen », `lib/pdfjsLaden.js`).

W5 câble `onAnsehen` dans les hôtes et inscrit les ancres `dokument.pdf-ansehen`/`pdf-ansicht.*` au registre de la phase C. Le défaut `.phc-voile` (rembourrage de 24 px sous l'en-tête collant) est à la voisine. Voir [[pdfjs-worker-vite8-et-onglet-cache]].

Voir [[wortlaut-fait-foi]], [[merge-tree-avant-de-poser]].
