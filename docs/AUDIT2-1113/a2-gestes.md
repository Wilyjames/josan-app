# AUDIT2-1113 · M1.a2-gestes — gestes du bureau et du terrain

Base : ee18deeb2c (train 36). Périmètre : `src/modules/anschlaege`, `bestaetigung`, `koordination`, `fahrgemeinschaft`, `todo`, `notation`.
Méthode : lecture du code, bouton par bouton. Pour chaque bouton : qui le voit, ce qu'il écrit, ce que l'autre personne voit ensuite. Les fautes ont été rejouées sur le magasin démo (MEM) avec les vrais repositories. Aucun navigateur, aucun fichier de l'app modifié.
Fautes du 1er tour non redéclarées : FG G-01 à G-07 (ba-05-suite, non fusionnée : le sens `einsteigen` de 01 est G-01), F6 Entscheidungsfeld, G7b/G7c Brett, F1/G27 todo, bestaetigung `veraltet`, `wocheBestaetigen` figé, `warueck` renommé.

**Total : 15 fautes. 4 MAJEUR, 6 moyennes, 5 mineures. 4 bancs rouges.**

Bancs : `src/__tests__/audit2-1113/a2-gestes/`, joués sous le piège v2 @497c453ffc (`env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/audit2-1113/a2-gestes`).
Résultat : 4 fichiers rouges, 5 tests rouges, 1 témoin vert. « tentatives sortantes : 0 ».

## MAJEUR

### A2-gestes-01 — MAJEUR — Un homme dans deux voitures le même jour (Fahrt + FG confirmée)
- **Geste.** Einsatzleiter ou profil Fahrgemeinschaft. Le même jour :
  - ① « Neue Fahrt » avec comme Fahrer le conducteur d'une FG déjà « Bestätigt » ;
  - ② Vorschläge › « Bestätigen » d'une FG dont un passager est déjà assis dans une Fahrt.
- **Attendu.** Un refus : « fährt am … schon ».
- **Obtenu.** Les deux gestes sont acceptés. L'onglet Fahrten et les cartes MA montrent alors la personne dans deux voitures.
- **Où.**
  - `fahrgemeinschaft/repository.js:293` (`anlegen` → `belegungsFehler`, Fahrten seules) ;
  - `fahrgemeinschaft/repository.js:816` (`bestaetigen` → `pruefeKollision`, FG seules).
  - Les écrans fusionnent pourtant les deux registres : `fgAlsFahrten`, `FahrgemeinschaftBereich.jsx:144`.
  - Le sens `einsteigen` est G-01 (connu), non testé ici.
- **Banc.** `a2-gestes-01-fg-zwei-autos-am-tag.test.js` : ① et ② rouges (« promise resolved instead of rejecting »).

### A2-gestes-02 — MAJEUR — Le second « wieder öffnen » d'une Vertagung ne fait rien, en silence
- **Geste.** GF ou Dispo, Lage/Kompass (dossier), dans cet ordre :
  1. « aufschieben bis 20.11 » ;
  2. « wieder öffnen » (motif) ;
  3. « aufschieben bis 20.11 » (même date) ;
  4. « wieder öffnen ».
- **Attendu.** Le fait revient dans le Kompass.
- **Obtenu.**
  - L'étape 3 crée une 2e ligne avec le même `lfd`.
  - L'étape 4 trouve la 1re ligne (déjà retirée) et la rend telle quelle : aucune écriture, aucun Verlauf, aucune erreur.
  - Le dossier se dit ouvert, mais le Kompass cache le fait jusqu'au 20.11.
  - Le retour de l'appel porte l'ancien motif (« Irrtum »).
- **Où.**
  - `koordination/repository.js:1847` : l'idempotence ignore les lignes retirées ;
  - `koordination/repository.js:1926-1928` : `find` prend la 1re ligne, puis `return alt`.
  - Le geste passe par `smart/dossierRepository.js:233`.
- **Banc.** `a2-gestes-02-vertagung-zweimal-zuruecknehmen.test.js` rouge (« expected 'Irrtum' to be 'wieder Irrtum' » ; ensuite `aufschubFuer().vertagt` n'est pas null).

### A2-gestes-03 — MAJEUR — Le board « Wer hat nicht bestätigt » change les confirmations d'un mois clôturé
- **Geste.** Einsatzleitung, UnbestaetigtBoard, une semaine d'un mois « geschlossen » : « Rückmeldung erfassen » (✓, Telefon), puis « Validieren ». « Rückgängig » suit le même chemin.
- **Attendu.** Le refus « Monat abgeschlossen: keine Änderung mehr möglich. », comme la porte sœur `ablehnungKorrigieren` (`befehle.js:418`) et `abwesenheitAbgleichen` (`repository.js:940`).
- **Obtenu.** La Schicht refusée passe « bestaetigt » dans `state:conf2`. La paie relit conf2 en direct (`lib/woche.js:128`, `torBestaetigt`) : les heures d'un mois payé bougent.
- **Où.**
  - `bestaetigung/befehle.js:282-288` (`rueckmeldungValidieren.pruefen`) ;
  - `bestaetigung/repository.js:789` (`validieren`) et `:753` (`zuruecknehmen`).
  - Aucun des trois ne lit `state:monatsabschluss`.
  - Plausible, non rejoué : `schichtBestaetigen` « stellvertretend » (`befehle.js:97`) n'a pas non plus de garde de mois.
- **Banc.** `a2-gestes-03-board-monat-abgeschlossen.test.js` rouge (« expected 'null' to match /Monat abgeschlossen/ ») ; la porte sœur, dans le même banc, refuse bien.

### A2-gestes-04 — MAJEUR (droit trop large) — Une autre Abteilung rouvre ou bloque une tâche déjà rendue
- **Geste.** Profil Kraftstoff, « Meine Aufgaben » (AufgabePanel), sur une tâche de l'Abteilung Lohn déjà « erledigt » (en attente du contrôle du poseur) : « Starten », « Blockieren » (avec motif) ou « Offen ».
- **Attendu.** Le refus, comme pour « Erledigen » (`darfAufgabeMelden`).
- **Obtenu.** La porte accepte. `todoStatus` efface `erledigtAm`, la tâche sort de « Zu prüfen » chez le poseur, et le travail rendu redevient « in Bearbeitung ».
- **Où.**
  - `todo/aufgabe.js:276-281` : la garde de rôle ne couvre que erledigt, geprueft et unzureichend ;
  - `todo/aufgabe.js:491` (`befehleFuer`) offre les commandes à tous ;
  - porte : `koordination/repository.js:476`.
  - La décision D1 du 11.11 ne tranche que la visibilité et « Zuweisen ».
- **Banc.** `a2-gestes-04-fremde-abteilung-oeffnet-aufgabe.test.js` : le cas est rouge (« expected null not to be null »), le témoin « Erledigen refusé » est vert.

## Moyennes

### A2-gestes-05 — moyenne — « Fahrt bearbeiten » : le nouveau Fahrer peut rester passager, ici ou ailleurs
- **Geste.** Onglet Fahrten, ✎, changer « Fahrer » pour un passager de cette Fahrt, ou d'une autre Fahrt du même jour.
- **Obtenu.**
  - Cas 1 : `fahrer = mitfahrer` (le même MA conduit et reste assis) : une place est perdue et il reçoit deux cloches.
  - Cas 2 : la personne est dans deux voitures.
  - `fahrerWechselStand` fait ce retrait pour les FG, pas pour les Fahrten.
- **Où.** `fahrgemeinschaft/repository.js:153` (`aendern` ne fait que `belegungsFehler`), `logic.js:1717` (compare seulement `fahrerId`), sélecteur `FahrgemeinschaftBereich.jsx:503`.
- **Preuve.** Rejoué sur MEM (anlegen, einsteigen, aendern) : accepté. Proche du MAJEUR.

### A2-gestes-06 — moyenne — « ✓ Erledigt » sur une Stellungnahme laisse la demande ouverte chez le MA
- **Geste.** Dispo (droit notation), Notation, « ✓ Erledigt » avant la réponse du MA.
- **Attendu.** La cloche « Stellungnahme erbeten » (wichtig) est retirée.
- **Obtenu.** Elle reste et invite toujours à répondre, alors que l'affaire est « erledigt ».
- **Où.** `notation/repository.js:847-866` : `stellungnahmeStatus` n'appelle pas `zieheMeldungenZurueck`, contrairement à `schuldEntscheiden` et `stellungnahmeLoeschen`.
- **Preuve.** Rejouée : la cloche `stellungnahme:<id>:<ma>` est toujours là.

### A2-gestes-07 — moyenne — La cloche « Stellungnahme erbeten » ouvre le mauvais formulaire
- **Obtenu.** `ziel:{tab:"antr", modal:"gespraech"}` (`notation/repository.js:120-138`) ouvre le modal « Gespräch » (demande d'entretien libre) par-dessus la carte MaStellungnahme. Ce que le MA écrit là ne rejoint pas `stellungnahme.antworten` : l'affaire reste « Antwort steht aus ».
- **Texte trompeur.** La cloche dit « dein Text geht direkt an die Disposition ».
- **Note.** Le banc `n205-die-bitte-hatte-kein-ziel.test.js:126-154` fige ce `modal`. Il a été écrit avant la carte S65 : la décision n205 est à rouvrir par M1/M2.

### A2-gestes-08 — moyenne — La pastille « objektiv » ignore les points objectifs posés sur le même écran
- **Geste.** Dispo, NOTEN-ÜBERSICHT, « ⛽ Tankbeleg fehlt −2 » (ou « LN verspätet », « Dokument spät »).
- **Obtenu.** `objektivLive != null ? objektivLive : n.objektiv` (`StellungnahmeBereich.jsx:931`) : dès qu'un taux de réponse existe, la pastille montre ce taux seul. Le geste paraît sans effet.
- **Contradiction.** L'aide affichée dit « Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente ».
- **Note.** Le choix n°201 est documenté : décision à trancher.

### A2-gestes-09 — moyenne — « Zuweisen » vers une autre Abteilung garde l'organisation « akzeptiert » de l'ancienne
- **Où.** `todo/aufgabe.js:600` (`zuweisungsNutzlast`) remet le porteur à zéro, mais pas `organisationStatus`, `organisationDeadline`, `blockGrund` ni `status`.
- **Conséquence.** La nouvelle Abteilung hérite d'une Frist qu'elle n'a pas promise (`massgeblicheFrist` : retards, rappels). `organisationMoeglich` est faux : elle ne peut pas proposer la sienne.
- **Preuve.** Rejouée : après réattribution, `organisationStatus = "akzeptiert"`.

### A2-gestes-10 — moyenne (plausible) — Le Brett compte et relance des rôles de bureau que personne n'occupe
- **Où.** `anschlaege/logic.js:86-91` (`anschlagEmpfaenger`) et `:504-518` (`leserAdresse`) gardent les 15 rôles `["master", ...DROLE_ORDER]` même quand l'annuaire `dispoProfile` est chargé.
- **Preuve.** Annuaire de 2 profils, les deux ont signé : « 2/15 Disposition ». « Erinnern » envoie 13 cloches qu'aucun compte ne lit, et le compteur ne peut jamais être complet.
- **Pourquoi « plausible ».** Le cas dépend de l'effectif réel. Le cas « sans annuaire » est voulu (banc s62).

## Mineures

- **A2-gestes-11** — `notation/repository.js:140-146` (`zieheMeldungenZurueck`) : après « Löschen » d'une Stellungnahme, la cloche bureau « Stellungnahme beantwortet » (`stellungnahme-antwort:<id>:<ma>`) reste, et mène à une affaire supprimée. Rejoué.
- **A2-gestes-12** — `anschlaege/hooks.js:205` : à la re-signature d'un Aushang corrigé, `anschlag_geaendert` (wichtig) n'est pas retiré. Seuls `anschlag` et `anschlag_erinnerung` le sont, alors que `GLOCKEN_ARTEN` (l.52) le connaît.
- **A2-gestes-13** — `notation/repository.js:966` : `schuldEntscheiden` envoie au MA « Stellungnahme abgeschlossen » alors que l'affaire reste `offen` et que sa carte dit encore « Antwort steht aus ». Texte trompeur (plausible).
- **A2-gestes-14** (plausible) — `todo/logic.js:51` (`meineTodos` par `besitzerRolle`) : une tâche Team donnée à UNE personne (`teamAufgabeAusNachricht`) apparaît dans le TodoEcke de tout son rôle, et un collègue peut la déclarer « Erledigt ». Le panneau Team « Für mich » filtre, lui, sur la personne.
- **A2-gestes-15** — `bestaetigung/hooks.js:118-136` : si `woche()` a écrit puis qu'un `einzeln()` échoue, le cache revient à l'état d'avant le clic, sans `refresh()`. Les Schichten confirmées s'affichent « offen » jusqu'au rechargement. Voisine du « figé » connu (ba-10), mais c'est un autre chemin : l'échec partiel.

## Vérifié, trouvé correct (une ligne par geste)

**Anschläge**
- Brett « Gelesen & verstanden » (MA et Dispo) : clé par personne, remise à zéro après un changement du fond (S72), ↩ Zurücknehmen retire la bonne clé.
- Brett « Neu / Ändern / Löschen » : droits par la matrice, anti-doublon (`clientRequestId` + 60 s), motif obligatoire, cloches retirées aux adresses qui ne sont plus visées.
- Compteur MA du Brett : jamais au-dessus du total ; un avis expiré n'a plus de lecteurs ouverts.

**Notation**
- Droits : `maSperre` sur toutes les écritures ; réponse limitée à soi (`antwortIdentitaet`) ; correction d'un point = `darfNoteKorrigieren` + motif + mois clos.
- Schuldfrage : idempotente ; propositions de ponctualité sans double point ; barème validé et tracé.
- Le MA ne voit que ses affaires, jamais un chiffre.

**Bestätigung**
- MA ✓ / ✕ / ⏳ : motif exigé, Schicht à soi, empreinte posée, pas de rejeu par-dessus le « stellvertretend ».
- « Wochenplan bestätigen » : le compteur et l'acte ont le même juge. `statusFuer` : dernier écrit gagne, jamais confirmé et refusé à la fois.
- Board, relance groupée : 60 s de rejeu, « überfällig » = envoi + 24 h.
- Board, erfassen / validieren / verwerfen / Rückgängig : clé d'envoi, motif obligatoire. Seul défaut : le mois clos (03).

**Todo**
- Übernehmen d'une proposition : idempotent (`vorschlagKey`).
- Rappels : registre par tâche et par jour.
- `fristVorbei` en jours de Berlin.
- Contrôle : « juge et partie » fermé ; un état final ne se rouvre que par GF ou Admin, avec motif.

**Koordination**
- Ziele Tag/Woche : jour de Berlin, dédoublonnage, rückmelden et Status = mêmes règles à l'écran et à la porte.
- « Aufgabe zuweisen » (GfCockpit) : clé d'envoi.
- Berichte : lecture idempotente, droit `berichte_lesen`.
- `entscheidungSchliessen` / `Ablehnen` : idempotents, motif obligatoire.

**Fahrgemeinschaft**
- Einsteigen / Aussteigen dans une même Fahrt : doublon, conducteur, voiture pleine, mois clos gardés.
- Véhicule et places : n°11 et 07-B-02.
- `bestaetigen` / `ablehnen` / `statusSetzen` entre FG : idempotents.
- `fahrerWechseln` : permis, retrait de la banquette.
- `durchgefuehrtSetzen` : jour de Berlin.
- FgStatistik : semaine ISO.
- Chaque bouton passe par `darfSchreiben("fahrgemeinschaft")`.

**Survolés seulement :** BerichtLeser et TeamleiterBereich (hors Ziele).

**Preuve à l'écran :** aucune n'est nécessaire. Toutes les fautes se montrent par les repositories et les fonctions pures.

## Corrections (porteur M1.a2-gestes, branche m1/a2-gestes-fix-1113)

| Faute | Correction | Interrupteur | Banc |
|---|---|---|---|
| 01 MAJEUR | `anlegen`, `aendern` et les portes « Bestätigt » des FG relisent l'autre registre du jour | — (règle n°10 existante) | 01 vert |
| 02 MAJEUR | `entscheidungAufschubZuruecknehmen` retire la ligne VIVANTE du lfd | — | 02 vert |
| 03 MAJEUR | `validieren`, `zuruecknehmen` (board) et la procuration refusent un mois clôturé (`bestaetigung/monatSperre.js`) | — (même garde que ablehnungKorrigieren) | 03 vert |
| 04 MAJEUR | une autre Abteilung ne change plus le stand ; le panneau ne lui offre que « Zuweisen » | `todo:fremde_abteilung_sperre` (AUS) | 04 rouge tant que AUS (accord M1), 04b vert |
| 05 | le nouveau Fahrer quitte la banquette ; le passager d'une autre voiture ne devient pas Fahrer | — (règle n°6) | 05 vert |
| 06 | « Erledigt » retire la demande au MA | — | 06-11 vert |
| 07 | la cloche mène à la carte du dossier (décision du propriétaire, a) | `notation:bitte_zur_karte` (AUS) | 07-08 vert |
| 08 | la pastille objektiv compte les points (décision du propriétaire, a) | `notation:objektiv_mit_punkten` (AUS) | 07-08 vert |
| 09 | « Zuweisen » vers une autre Abteilung remet l'organisation et le stand à zéro | — | 09 vert |
| 10 | rôles de bureau sans titulaire écartés du Brett | `anschlaege:nur_besetzte_rollen` (AUS) | 10 vert |
| 11 | « Löschen » retire la cloche bureau « beantwortet » | — | 06-11 vert |
| 12 | « Anschlag geändert » tombe à la re-signature | — | (pas de banc de hook ; lecteurs anschlaege verts) |
| 13 | carte « bewertet », champ fermé (décision du propriétaire, a) | `notation:bewertet_schliesst` (AUS) | 13 vert |
| 14 | tâche Team d'une personne chez elle seule (décision du propriétaire, a) | `todo:team_person_allein` (AUS) | 14 vert |
| 15 | un échec partiel de « Wochenplan bestätigen » relit le magasin | — | 15 vert |

**Réécriture du banc 01 ① (OUI écrit de M1, 13.11 05:46Z).**
- L'ancien cas disait : « le conducteur d'une FG confirmée ne peut pas être Fahrer d'une Fahrt le même jour ».
- Il contredisait le banc établi `vt10f-g4-fahrgemeinschaft` ③ : la Fahrt du conducteur d'une FG est « la même voiture » (exception G-01). Ce banc l'emporte.
- Le nouveau cas : « le passager d'une FG confirmée ne devient pas Fahrer d'une Fahrt le même jour ». Il est rouge sur ee18 et vert sur la tête.
- Le fait vérifié est inchangé : une personne, une voiture par jour.
