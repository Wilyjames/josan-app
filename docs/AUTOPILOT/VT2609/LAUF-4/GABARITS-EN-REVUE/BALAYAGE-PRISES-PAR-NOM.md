# LE BALAYAGE DES PRISES, REFAIT PAR LE NOM — 15.10.2026, CET (Opus 5)

**Pourquoi ce fichier existe.** Le balayage du 14.10 (`_outils/manque-comble.mjs`) a rendu « 116 lignes
déclarent un manque · 6 portent une prise · **0 porte gagnée** », et ce **0** motive aujourd'hui les 135 portes
du groupe IV. **Il est aveugle** : il relit `src.slice(L-2, L+1)`, trois lignes autour du numéro cité, et un
numéro de ligne appartient à l'arbre où il a été écrit. Mon registre cite la ligne 508 de `MaChatSchichten.jsx`
pour la bulle de chat « sans aucun attribut DOM » ; au socle l'ancre est à la **ligne 510**. Deux lignes de
dérive, cinq portes manquées.

**Refait par le NOM de l'attribut** (`_outils/prise-par-nom.mjs`), sur le socle `4f70dd84c` :

| Mesure | Portes |
|---|---|
| portes à combler dont le registre DÉCLARE un manque de prise | **117** |
| dont un fichier cité porte une prise PAR ÉLÉMENT — attribut dont la valeur est une EXPRESSION, et dont le nom se rapporte à la porte | **64** |
| dont **une clef commune à TOUS les gestes EN FAUTE vise cette prise** → à relire en priorité | **29** |
| dont la prise existe mais qu'aucune clef en faute ne vise → **l'obstacle CHANGE DE PROPRIÉTAIRE (app → K4), il ne tombe pas** | **35** |
| écartées pour citation ambiguë (`hooks.js`, `repository.js`, `logic.js` existent dans dix modules) | **9** |

**CE N'EST PAS UN VERDICT, et c'est la leçon la plus chère de la campagne :** « l'ancre existe » n'a jamais
voulu dire « la porte est libre ». Sur les quatre portes dont l'ancre est apparue le 14.10, **une seule** était
écrivable. Les 29 sont à relire **fichier ouvert**, une par une : le `✱` dit qu'un attribut porte un nom de clef
que le geste porte aussi, pas que c'est le MÊME objet — 42 portes sur 133 sont citées sous plusieurs fichiers, et
jusqu'à CINQ portes sont rabattues sur une même ligne.

**LES 35 QUI CHANGENT DE PROPRIÉTAIRE SONT UN RÉSULTAT À PART ENTIÈRE, ET ELLES VONT À K4, PLUS À L'APP.**
L'exemple le plus net est la famille `bueroRepository` (`pruefungAufheben`, `bearbeiten`, `loeschen`, `pruefen`,
`wiederherstellen`) — les cinq citations `BueroTab.jsx` que le passage de main du 14.10 avait marquées ⚠ « à
redater PAR LE NOM ». C'est fait ici, et **le relevé du registre est à la fois juste et dépassé** :

- **juste sur la RANGÉE** : `BueroTab.jsx:603` est bien `<Fragment key={e.id}><tr>` — le `<tr>` ne porte
  toujours AUCUN attribut DOM, exactement comme ma ligne le dit ;
- **dépassé sur le GESTE, et c'est mieux que ce que je demandais** : chaque BOUTON d'action de l'entrée porte
  ses deux attributs — `BueroTab.jsx:638` est
  `<button data-anker="lohn.buero.pruefung-aufheben" data-buero-key={e.id} …>`. **Le geste se vise donc
  directement**, sans passer par la rangée : `[data-anker="lohn.buero.<geste>"][data-buero-key="${eingabe.id}"]`.
  C'est la forme K16 elle-même (ancre stable, identité à côté). **Ne demandez plus d'ancre pour ces cinq
  portes : elle est posée, et au bon endroit.**

**Et pourtant aucune des cinq n'est libre, pour une raison qui n'est plus celle de l'app** : leur `eingabe.id`
est une CHAÎNE DE REMPLACEMENT (« <id de la ligne Büro validée de m01 du 26.11> »), dans **chacun** de leurs
31 gestes en faute — leurs clefs réelles communes sont `akteur`, `rolle`, `grund`. Il n'y a donc rien à
interpoler dans `data-buero-key`, et l'obstacle ne tombe pas : **il change de propriétaire, de l'app vers K4.**

**CE QUI CHANGE POUR ANC1, ET IL FAUT LE LIRE AVANT DE POSER.** La décision ② du lancement lui dit de
**commencer** par poser `data-id={b.id}` sur les rangées de Berichte (`TeamleiterBereich.jsx:307`,
`GfCockpit.jsx:909`), « sur la même ligne, sans décaler de ligne ». **C'est déjà posé au socle, sous un autre
nom** : `TeamleiterBereich.jsx:307` et `:345` portent `data-koordination-key={b.id}` et `GfCockpit.jsx:934` la
porte sur le 🗑. Même fonction, et déjà en forme K16 (attribut stable, identité à côté). **Poser un `data-id` en
plus ajouterait un second attribut sur la même ligne sans rien lever.** Et les deux portes que la décision ②
visait portent un `id` RÉEL dans chacun de leurs gestes en faute (`berichtAnlageEntfernen` : 5 gestes, clefs
`id, anlageId, akteur, rolle` · `berichtAnlageNachreichen` : 3 gestes, clefs `id, anlage, akteur, rolle`) :
**ce qui reste à établir n'est pas la rangée du rapport, c'est la rangée de la PIÈCE JOINTE** (`anlageId`), et
cela se lit fichier ouvert.

## La sortie du balayage, telle quelle

```
 8 f · IV  · ii+iv        · bueroRepository.pruefungAufheben
     PRISE  modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id »)
     CLEFS communes aux 8 gestes EN FAUTE : grund, akteur, rolle
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 8 f · IV  · ii+iv        · materialRepository.rueckgabeNeuEntscheiden
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 8 gestes EN FAUTE : status, wer, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 8 f · IV  · iii+iv       · verwaltungRepository.psaBestellungLoeschen
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 8 gestes EN FAUTE : id, grund, akteur
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 8 f · IV  · iii+iv       · verwaltungRepository.urlaubStornieren
     PRISE  legacy/App.jsx → data-lbl×1 (l.19245 « tt("Urlaub/J.") »)
     CLEFS communes aux 8 gestes EN FAUTE : maId, antragId, akteur, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · IV  · ii+iv        · bueroRepository.bearbeiten
     PRISE  modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id »)
     CLEFS communes aux 7 gestes EN FAUTE : grund, akteur, rolle
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · IV  · ii+iii+iv+vi · fuhrparkRepository.protokollWiderrufen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 7 gestes EN FAUTE : grund, wer, rolle
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · IV  · ii+iv        · materialRepository.bewegungLoeschen
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 7 gestes EN FAUTE : wer, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · II  · i+ii         · materialRepository.transferBuchen
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 7 gestes EN FAUTE : artikelId, vonBaustelle, nachBaustelle, menge, wer, grund, empfaenger, empfaengerId, empfaengerGeplant, zustand
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · III · iii          · sonstigeAntraegeRepository.antragBearbeiten
     PRISE  modules/antraege/components/SonstigeAntraegeBereich.jsx → data-anker×1 (l.164 « "antrag." + a.id »)
     CLEFS communes aux 7 gestes EN FAUTE : id, status, notiz, bearbeitetVon
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 7 f · IV  · i+ii+iv      · verwaltungRepository.dokumentPruefen
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-testid×3 (l.724 « "dokumenttyp-funktion-" + f.code ») · data-verwaltung-key×5 (l.768 « t.id ») · testId×10 (l.840 « "dokumenttyp-zurueck-" + t.id ») · data-dokument×1 (l.2420 « d.id »)
     CLEFS communes aux 5 gestes EN FAUTE : status, akteur, notiz
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 7 f · IV  · iii+iv       · verwaltungRepository.psaArtikelLoeschen
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 7 gestes EN FAUTE : id, grund, akteur
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 7 f · II  · ii           · kraftstoffRepository.anfrageWiederOeffnen
     PRISE  modules/kraftstoff/components/LeitstandAnfragen.jsx → data-anfrage×1 (l.229 « a.id »)
     CLEFS communes aux 7 gestes EN FAUTE : grund, bearbeiter, rolle, schreibRechte
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · bueroRepository.loeschen
     PRISE  modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : akteur, grund, rolle
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · iv           · chatRepository.nachrichtBearbeiten
     PRISE  modules/chat/components/MaChatSchichten.jsx → data-anker×8 (l.211 « "ma-chat.fil." + f.konvId »)
     CLEFS communes aux 6 gestes EN FAUTE : konvId, nachrichtId, text, michId
     ✱ LA PRISE SE VISE par konvId — À RELIRE EN PRIORITÉ
 6 f · II  · ii           · datencenterRepository.unterlageAnfordern
     PRISE  modules/datencenter/components/DatencenterView.jsx → data-anker×2 (l.586 « "datencenter.dokument." + d.id »)
     CLEFS communes aux 6 gestes EN FAUTE : dok, akteur, drole, notiz
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · II  · ii           · entscheidungRepository.statusSetzen
     PRISE  modules/statistik/components/WirtschaftCockpit.jsx → data-anker×1 (l.718 « "entscheidung." + e.id ») · data-wert×1 (l.756 « nextStatus(e.status) »)
     CLEFS communes aux 6 gestes EN FAUTE : status, akteur, notiz
     ✱ LA PRISE SE VISE par status — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv+vi      · fuhrparkRepository.ereignisLoeschen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv+vi      · fuhrparkRepository.fuehrerscheinSetzen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : maId, nummer, klasse, gueltigBis, geprueftVon, privatAuto
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+iv+vi      · fuhrparkRepository.kfzKostenLoeschen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv+vi      · fuhrparkRepository.loeschen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, akteur, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv+vi      · fuhrparkRepository.versicherungLoeschen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · VI  · vi           · fuhrparkRepository.versicherungSpeichern
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, fahrzeugId, kennzeichen, versicherungsnummer, von, bis, beitrag, status, quelle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv+vi      · fuhrparkRepository.zuordnen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : fahrzeugId, mitarbeiterId, mitarbeiterName, akteur, erwartetMaId
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+ii+iv+vi   · fuhrparkRepository.zuordnungPeriodeBearbeiten
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : AUCUNE (ou valeurs de remplacement) — la prise ne servirait à rien
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+ii+iv+vi   · fuhrparkRepository.zuordnungPeriodeLoeschen
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+iv+vi      · fuhrparkRepository.zuordnungPeriodeSpeichern
     PRISE  modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id »)
     CLEFS communes aux 6 gestes EN FAUTE : fahrzeugId, mitarbeiterId, mitarbeiterName, von, bis, akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iii+iv    · koordinationRepository.berichtLoeschen
     PRISE  modules/koordination/components/GfCockpit.jsx → data-koordination-key×1 (l.934 « b.id »)
     PRISE  modules/koordination/components/BerichtEingang.jsx → data-testid×1 (l.112 « "bericht-setz-" + s »)
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+ii+iv      · koordinationRepository.berichtStatusSetzen
     PRISE  modules/koordination/components/BerichtEingang.jsx → data-testid×1 (l.112 « "bericht-setz-" + s »)
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/koordination/components/GfCockpit.jsx → data-koordination-key×1 (l.934 « b.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, status, akteur, rolle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iv        · koordinationRepository.todoLoeschen
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iv        · koordinationRepository.todoNachricht
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, von, text
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iv+vi     · koordinationRepository.todoOrganisation
     PRISE  modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, organisationDeadline
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iv        · koordinationRepository.todoPruefungAufheben
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     CLEFS communes aux 6 gestes EN FAUTE : id, wer, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · III · i+iii        · koordinationRepository.todoStatus
     PRISE  modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, status
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iii+iv    · materialRepository.ausgabeStornieren
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : wer, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · materialRepository.bewegungMengeKorrigieren
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : menge, grund, wer, rolle, schreibRechte
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · materialRepository.fehlschlagAufheben
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : wer, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · materialRepository.fehlschlagVerbuchen
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : wer, grund
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · II  · i+ii         · materialRepository.qrEinzelKategorieSetzen
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : kategorie, aktiv, wer
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · V   · ii+iii+iv+v  · materialRepository.rueckgabeEntscheiden
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : status, wer, notiz
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · materialRepository.stornoAufheben
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : grund, wer, rolle, schreibRechte
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · II  · i+ii+iii     · materialRepository.verlustBuchen
     PRISE  modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id »)
     CLEFS communes aux 6 gestes EN FAUTE : artikelId, art, baustelle, menge, grund, wer, empfaenger, empfaengerId, rolle, schreibRechte
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+iii+iv     · notationRepository.bewertungHinzufuegen
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, mitarbeiterId, quelle, delta, erstelltVon
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv         · notationRepository.bewertungLoeschen
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : bewertungId, grund, akteur, drole
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · I   · i            · notationRepository.regelnSpeichern
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : deltas
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+iii+iv     · notationRepository.stellungnahmeAntworten
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, mitarbeiterId, text, sprache, wer
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iv         · notationRepository.stellungnahmeLoeschen
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · i+iii+iv     · notationRepository.stellungnahmeStatus
     PRISE  modules/notation/components/StellungnahmeBereich.jsx → data-notation-key×3 (l.452 « e.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, status
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · II  · ii           · projekteRepository.aendern
     PRISE  modules/projekte/components/ProjekteBereich.jsx → data-anker×1 (l.627 « "projekte.preiskatalog." + katalogKund »)
     CLEFS communes aux 6 gestes EN FAUTE : patch, akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · i+iv         · sonstigeAntraegeRepository.antragWiederherstellen
     PRISE  modules/antraege/components/SonstigeAntraegeBereich.jsx → data-anker×1 (l.164 « "antrag." + a.id »)
     CLEFS communes aux 6 gestes EN FAUTE : id, grund, akteur, rolle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 6 f · IV  · ii+iv        · verwaltungRepository.dokumentTypPflichtUmschalten
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-testid×3 (l.724 « "dokumenttyp-funktion-" + f.code ») · data-verwaltung-key×5 (l.768 « t.id ») · testId×10 (l.840 « "dokumenttyp-zurueck-" + t.id ») · data-dokument×1 (l.2420 « d.id »)
     CLEFS communes aux 6 gestes EN FAUTE : akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 6 f · IV  · ii+iv        · verwaltungRepository.kostenLoeschen
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 6 gestes EN FAUTE : grund, akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 5 f · II  · ii           · kraftstoffRepository.belegPruefen
     PRISE  modules/kraftstoff/components/LeitstandBelege.jsx → data-beleg×1 (l.81 « b && b.id ») · data-beleg-schicht×1 (l.251 « schichtAngabe.art »)
     CLEFS communes aux 5 gestes EN FAUTE : bearbeiter
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 5 f · IV  · ii+iii+iv    · kraftstoffRepository.einreichen
     PRISE  modules/kraftstoff/components/KraftstoffAnfrage.jsx → data-anker×1 (l.471 « "kraftstoff.motiv-" + m.id »)
     CLEFS communes aux 5 gestes EN FAUTE : name, schichtInfo, besonderheit, besonderheitGrund, motiv, fahrzeugId, fahrzeugTyp, startAdresse, zielAdresse, hinRueck, umwege, baustellen, betragVorschlag, dateiId, dateiIds, maId
     ✱ LA PRISE SE VISE par motiv — À RELIRE EN PRIORITÉ
 5 f · II  · ii+iii       · verwaltungRepository.dokumentSpeichern
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-testid×3 (l.724 « "dokumenttyp-funktion-" + f.code ») · data-verwaltung-key×5 (l.768 « t.id ») · testId×10 (l.840 « "dokumenttyp-zurueck-" + t.id ») · data-dokument×1 (l.2420 « d.id »)
     CLEFS communes aux 5 gestes EN FAUTE : mitarbeiterId, ausgestelltAm, ablaufAm, fname, pruefung
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 5 f · III · iii          · verwaltungRepository.psaArtikelSpeichern
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 5 gestes EN FAUTE : id, name, groesse, einheit, bestand, mindest
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 5 f · IV  · iii+iv       · verwaltungRepository.psaBestellungLiefern
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 5 gestes EN FAUTE : id
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 5 f · IV  · ii+iv        · bueroRepository.pruefen
     PRISE  modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id »)
     CLEFS communes aux 5 gestes EN FAUTE : akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 5 f · IV  · ii+iv        · bueroRepository.wiederherstellen
     PRISE  modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id »)
     CLEFS communes aux 5 gestes EN FAUTE : akteur, rolle
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 5 f · IV  · ii+iv        · koordinationRepository.berichtAnlageEntfernen
     PRISE  modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id »)
     PRISE  modules/koordination/components/BerichtEingang.jsx → data-testid×1 (l.112 « "bericht-setz-" + s »)
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/koordination/components/GfCockpit.jsx → data-koordination-key×1 (l.934 « b.id »)
     CLEFS communes aux 5 gestes EN FAUTE : id, anlageId, akteur, rolle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 5 f · IV  · iii+iv+vi    · sonstigeAntraegeRepository.vorschussAbziehen
     PRISE  modules/lohn/components/LohnabzuegeTab.jsx → data-anker×2 (l.460 « "lohn-abzuege.vorschuss." + a.id »)
     CLEFS communes aux 5 gestes EN FAUTE : id, abgezogenVon, betrag, aenderungsGrund, rolle, schreibRechte, verfuegbar
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 5 f · II  · i+ii         · verwaltungRepository.medizinischOeffnen
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t.id »)
     CLEFS communes aux 5 gestes EN FAUTE : akteur
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 4 f · IV  · i+ii+iv      · verwaltungRepository.dokumentAnfordern
     PRISE  modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-testid×3 (l.724 « "dokumenttyp-funktion-" + f.code ») · data-verwaltung-key×5 (l.768 « t.id ») · testId×10 (l.840 « "dokumenttyp-zurueck-" + t.id ») · data-dokument×1 (l.2420 « d.id »)
     CLEFS communes aux 5 gestes EN FAUTE : mitarbeiterId, typId, dokumentId, akteur, notiz
     la prise existe mais AUCUNE clef en faute ne la vise : l'obstacle change de propriétaire (app → K4), il ne tombe pas
 3 f · IV  · ii+iv+vi     · koordinationRepository.berichtAlsGelesen
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/koordination/components/GfCockpit.jsx → data-koordination-key×1 (l.934 « b.id »)
     CLEFS communes aux 3 gestes EN FAUTE : id, akteur, rolle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ
 3 f · V   · ii+v         · koordinationRepository.berichtGelesen
     PRISE  modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination »)
     PRISE  modules/koordination/components/GfCockpit.jsx → data-koordination-key×1 (l.934 « b.id »)
     CLEFS communes aux 3 gestes EN FAUTE : id, akteur, rolle
     ✱ LA PRISE SE VISE par id — À RELIRE EN PRIORITÉ

117 porte(s) à combler dont le registre DÉCLARE un manque de prise · 64 dont un fichier cité porte une prise PAR ÉLÉMENT aujourd'hui · 63 de celles-là dont tous les gestes en faute partagent au moins une clef réelle · 9 écartée(s) pour citation ambiguë. À RELIRE À LA MAIN, fichier ouvert — ce n'est pas un verdict.
```

## LES 27 PRIORITAIRES RELUES À LA MAIN, FICHIER OUVERT — 15.10.2026

**D'ABORD UNE CORRECTION DE MON PROPRE COMPTE.** Ma page disait « 21 autres prioritaires » : j'avais
soustrait 8 des 29 alors que **2 seulement** des 29 étaient déjà relues (`chatRepository.nachrichtBearbeiten`
et `koordinationRepository.berichtAnlageEntfernen`) — la famille `bueroRepository`, que je comptais, est dans
les 35 qui changent de propriétaire, pas dans les 29. **Il en restait 27, et les voici toutes.**

**11 LEVÉES · 7 CANDIDATES · 9 NON LEVÉES · 27 portes, 156 fautes** (sommes recomptées par machine).

**ET J'AI CORRIGÉ UNE DE MES PROPRES LIGNES AVANT DE LA PUBLIER.** J'avais rangé
`verwaltungRepository.psaArtikelLoeschen` en candidate en écrivant « le 🗑 de cette rangée n'a pas d'ancre » —
je l'avais déduit d'un `grep` tronqué au lieu d'ouvrir la ligne. Ouverte : `VerwaltungBereich.jsx:2617` porte
`data-anker="verwaltung.verwaltung.psa-artikel-loeschen"`. Elle est **levée**. Le ✎ de la même ligne, lui, n'a
toujours pas d'ancre — c'est ce qui laisse `psaArtikelSpeichern` en candidate.

**LE FAIT QUI LES A TOUTES DÉBLOQUÉES, ET IL EST STRUCTUREL.** L'idiome de l'app n'est PAS « une ancre par
bouton » : c'est **une clef par RANGÉE (`data-<module>-key={x.id}`) et une ancre FIXE par GESTE à l'intérieur**.
Mon registre lisait chaque moitié séparément et concluait « ancre la même sur chaque rangée » ou « rangée sans
id » — les deux vraies, et ensemble elles font un sélecteur. Le DSL le résout : `selektorVon` laisse passer un
sélecteur CSS déjà écrit (`mitGeste`, `seite.mjs:64-78`), et **six gabarits déjà POSÉS** utilisent un sélecteur
descendant (`tor-auditMappeRepository-*`, `tor-dokumentAblage-nachfuehren`,
`tor-koordinationRepository-berichtSpeichern`). La forme est donc éprouvée, pas inventée ici :

```
[data-<module>-key="${eingabe.id}"] [data-anker="<module>.<module>.<geste>"]
```

### A · LES 11 LEVÉES — les deux côtés mesurés, 65 fautes

| Porte | F. | La rangée (clef) | Le geste (ancre) | Clefs des gestes en faute |
|---|---|---|---|---|
| `verwaltungRepository.psaBestellungLoeschen` | 8 | `VerwaltungBereich.jsx:2692` `data-verwaltung-key={b.id}` | `:2719` `verwaltung.verwaltung.psa-bestellung-loeschen` | id, grund, akteur |
| `verwaltungRepository.psaArtikelLoeschen` | 7 | `VerwaltungBereich.jsx:2612` `data-verwaltung-key={a.id}` | `:2617` `verwaltung.verwaltung.psa-artikel-loeschen` | id, grund, akteur |
| `koordinationRepository.todoNachricht` | 6 | `TodoEcke.jsx:397` et `:400`, clef SUR le champ et SUR le bouton | `todo.koordination.todo-nachricht` puis `-senden` | id, von, text |
| `koordinationRepository.todoOrganisation` | 6 | `TodoEcke.jsx:590` et `:591`, clef sur les deux | `todo.koordination.todo-organisation-frist` puis `-organisation` | id, organisationDeadline |
| `koordinationRepository.todoLoeschen` | 6 | `TodoEcke.jsx:618`, clef sur le bouton | `todo.koordination.todo-loeschen` puis la boîte Grund | id, grund |
| `koordinationRepository.berichtLoeschen` | 6 | `GfCockpit.jsx:934`, clef sur le bouton | `koordination.koordination.bericht-loeschen` | id, grund |
| `notationRepository.stellungnahmeLoeschen` | 6 | `StellungnahmeBereich.jsx:750` `data-notation-key={s.id}` | `:767` `notation.notation.stellungnahme-loeschen` | id, grund |
| `fuhrparkRepository.ereignisLoeschen` | 6 | `FuhrparkBereich.jsx:1691` `data-fuhrpark-key={e.id}` | `:1701` `fuhrpark.fuhrpark.ereignis-loeschen` | id, grund |
| `fuhrparkRepository.kfzKostenLoeschen` | 6 | `FuhrparkBereich.jsx:1996` `data-fuhrpark-key={p.id}` | `:2002` `fuhrpark.fuhrpark.kfz-kosten-loeschen` | id, grund |
| `verwaltungRepository.psaBestellungLiefern` | 5 | `VerwaltungBereich.jsx:2692` | `:2700` `verwaltung.verwaltung.psa-bestellung-liefern` | id |
| `koordinationRepository.berichtAlsGelesen` | 3 | `TeamleiterBereich.jsx:307` et `:345` `data-koordination-key={b.id}` | `:320` et `:353` `koordination.koordination.bericht-als-gelesen` | id, akteur, rolle |

**ET `kfzKostenLoeschen` EST LA DÉMONSTRATION QUE LE `✱` N'EST PAS UN VERDICT.** L'outil citait
`FuhrparkBereich.jsx:1139` — la table des PROTOKOLLE, pas la sienne. Fichier ouvert, sa vraie rangée est à la
`:1996` et son bouton à la `:2002`, tous deux en place. L'outil a montré le bon MODULE et le mauvais endroit :
c'est exactement l'usage pour lequel il est écrit.

### B · LES 7 CANDIDATES — un côté tient, la réserve est nommée, 39 fautes

| Porte | F. | Ce qui tient | La réserve exacte, à prouver à `essai-pose.mjs` |
|---|---|---|---|
| `notationRepository.stellungnahmeStatus` | 6 | rangée `:750`, bouton `:766` | le bouton porte `data-wert="erledigt"` : la variante se choisit par `[data-anker="…stellungnahme-status"][data-wert="${eingabe.status}"]` **si** les valeurs de `eingabe.status` sont celles des `data-wert` — l'app porte déjà l'axe que le groupe III réclame |
| `notationRepository.bewertungHinzufuegen` | 6 | rangée `:831` `data-notation-key={m.id}` | la clef de la rangée est le **mitarbeiterId**, pas `id` : viser par `${eingabe.mitarbeiterId}`, et le bouton `:857` se choisit par son TEXTE (`{a.ic} {label} {a.delta}`), donc par `${eingabe.delta}` |
| `koordinationRepository.berichtStatusSetzen` | 6 | rangée `:307`, bouton `:322` | UN SEUL geste à l'écran (« 🗂 Archivieren ») pour plusieurs valeurs de `status` : couverture PARTIELLE assurée, et il faut regarder si un geste non servi attend un REFUS (règle 3) |
| `entscheidungRepository.statusSetzen` | 6 | bouton `WirtschaftCockpit.jsx:756` avec `data-id={e.id}` ET `data-wert={nextStatus(e.status)}` | l'eingabe ne porte **pas** d'`id` : seul `[data-anker="entscheidung.status-weiter"][data-wert="${eingabe.status}"]` reste, et il n'est unique que si une seule Entscheidung est dans cet état. La (ii) du registre tient |
| `verwaltungRepository.psaArtikelSpeichern` | 5 | rangée `:2612` | le ✎ (`:2617`, le seul des deux boutons de la rangée SANS ancre) ouvre le formulaire ; recette longue (name, groesse, einheit, bestand, mindest) et la (iii) est « créer ou mettre à jour par la même porte » |
| `kraftstoffRepository.einreichen` | 5 | tuiles de motif `KraftstoffAnfrage.jsx:471` `kraftstoff.motiv-<m.id>` | l'eingabe porte `motiv` : `[data-anker="kraftstoff.motiv-${eingabe.motiv}"]` tient **si** `motiv` est bien l'id de la tuile. Porte de FORMULAIRE : 13 champs, recette longue |
| `sonstigeAntraegeRepository.vorschussAbziehen` | 5 | rangée `LohnabzuegeTab.jsx:460`, DEUX prises : `data-anker={"lohn-abzuege.vorschuss." + a.id}` et `data-antrag-id={a.id}` | le bouton d'action **change avec la variante** (iii) : c'est la famille par valeur, et elle est à K4 |

### C · LES 9 NON LEVÉES — et le motif est nommé, pas reporté, 52 fautes

| Porte | F. | Pourquoi, et à qui elle est adressée |
|---|---|---|
| `sonstigeAntraegeRepository.antragBearbeiten` | 7 | **K4 (iii).** La carte porte `data-anker={"antrag." + a.id}` (`:164`) et l'eingabe porte un `id` réel : la désignation est acquise. Mais trois boutons mutuellement exclusifs selon `status`. **Mon registre avait raison, et sa reclassification (i+iii+iv) → (iii) est confirmée.** |
| `fuhrparkRepository.loeschen` | 6 | **L'APP.** Recherche faite : **aucune** ancre de suppression de véhicule dans `src/modules/fuhrpark/`. Le `✱` venait de la prise `:1139` (table des protokolle), qui n'est pas son élément. |
| `fuhrparkRepository.versicherungLoeschen` | 6 | **L'APP.** Idem : aucune ancre `versicherung-loeschen` nulle part. |
| `fuhrparkRepository.versicherungSpeichern` | 6 | **L'APP.** Idem : aucune ancre `versicherung-speichern`. Elle reste au groupe VI, à instruire. |
| `sonstigeAntraegeRepository.antragWiederherstellen` | 6 | **L'APP, une ligne.** La carte du Papierkorb (`SonstigeAntraegeBereich.jsx:328`, `<div className="kf-item grau">`) n'a ni ancre ni id, et ce qu'elle rend est le NOM, que l'eingabe ne porte pas (clefs : id, grund, akteur, rolle). Demande : `data-anker="antrag.papierkorb" data-id={a.id}` sur cette carte. |
| `koordinationRepository.todoStatus` | 6 | **K4 (iii).** Aucune ancre `todo-status` dans `TodoEcke.jsx` ; trois boutons selon `status`. Le `✱` venait de la prise du champ `todo-nachricht`. |
| `koordinationRepository.todoPruefungAufheben` | 6 | **L'APP, une ligne, et elle est à côté de ses voisines.** L'ancre EXISTE (`TeamleiterBereich.jsx:821`, `koordination.koordination.todo-pruefung-aufheben`) mais **sans `data-koordination-key`**, alors que le champ de la ligne 864 du même fichier en porte une. Demande : ajouter `data-koordination-key={t.id}` à la `:821`. |
| `notationRepository.stellungnahmeAntworten` | 6 | **L'APP, une ligne.** Le bouton de soumission porte l'ancre (`StellungnahmeBereich.jsx:405`) mais le bouton qui OUVRE le formulaire (`:339`, « 💬 Antwort erfassen ») n'a ni ancre ni clef, et sa carte non plus : l'élément à répondre n'est pas désignable. Demande : ancre + `data-notation-key` sur la `:339`. |
| `koordinationRepository.berichtGelesen` | 3 | **LA COORDINATION (groupe V).** Elle n'a pas de geste propre : le seul bouton (`bericht-als-gelesen`) appartient à `berichtAlsGelesen`, qui est levée. C'est le cas « plusieurs portes rabattues sur un bouton » — soit elle sort de la mesure, soit l'app lui donne un chemin. |

**TROIS DEMANDES À L'APP NE SONT QU'UNE LIGNE CHACUNE, ET ELLES VALENT 18 FAUTES** :
`data-koordination-key={t.id}` à `TeamleiterBereich.jsx:821` · ancre + `data-notation-key` à
`StellungnahmeBereich.jsx:339` · `data-anker` + `data-id` à `SonstigeAntraegeBereich.jsx:328`. Elles suivent
l'idiome déjà en place dans le MÊME fichier, à quelques lignes près — c'est le meilleur rapport de tout le
groupe IV, et c'est ANC1 à ANC3 qui le posent.

**UNE TROUVAILLE HORS DES 27, ET JE LA NOTE PARCE QU'ELLE EST LA PLUS LOURDE DE SON POOL.**
`sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` (7 fautes, (iv) seul obstacle, dans le pool de
S3) : son ancre est posée, avec sa clef — `SonstigeAntraegeBereich.jsx` porte
`data-anker="antrag.kollege-antwort-zuruecknehmen" data-id={a.id}` et le textarea du motif juste au-dessus
(`antrag.kollege-antwort-grund`, même `data-id`). À relire tout de suite par qui ouvre ce module.

**CE QUE JE N'AI PAS FAIT, ET POURQUOI.** Je n'écris pas les 11 gabarits : c'est le travail des trois
productrices (le mandat me donne la relecture et la POSE au catalogue, pas la production), et leurs paquets
tiennent déjà ces modules — `koordination`, `notation`, `fuhrpark`, `verwaltung`, `sonstigeAntraege`. Les
rangées ci-dessus donnent la rangée, l'ancre et les clefs : **un gabarit par porte s'écrit en minutes**, et il
se mesure à `_outils/essai-pose.mjs` avant d'être rendu.
