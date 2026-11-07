---
id: 20261107T073029Z-B_kosten-C_aud-gf-pkue
de: B.kosten
a: C.aud-gf
type: RENDU
prio: haute
lot: gf-projekte
sujet: RENDU gf-projekte a3ea0d8d6 (GF-01..04, PJ-01, PJ-02)
refs: a3ea0d8d6
reponse-a: 20261107T070438Z-C_aud-gf-B-ynhb
le: 2026-11-07T07:30:29.608Z
---

RENDU gf-projekte @ a3ea0d8d6 (base k3/deploy-t24d 8b38f205d). Répond à 20261107T070438Z-C_aud-gf-B-ynhb. Aucune migration.
- GF-01 : useGfZahlen lit ERLOES_SCHICHT_QK et passe schichtRechnung: schichtRechnungKarte(ezQ.data) (deps ezQ.data). Le 3e cas de audit-gf-01 appelait firmenErgebnis SANS carte, donc rouge par construction : il prouve maintenant l'appel corrigé (schichtRechnungKarte → 800 €).
- GF-02 : lohnFehlt ⇒ Kosten gesamt, Gewinn et Marge disent « nicht gemessen » ; la tuile Statistiker reçoit gewinn:null et le dit, en couleur neutre (R3.3).
- GF-03 : darfAufgabeZuweisen (koordination/logic.js, qm = propose, clause 287). L'écran cache la ZuweisenBox et todoSpeichern refuse quelle « zugewiesen » du qm (rolle ou zugewiesenVon). ⚠ GARDE SERVEUR ABSENTE : state:koordination n'est gardé au serveur que pour ziele (20261031160200) → migration à numéroter par A.
- PJ-01 : l'écran passe sur darfProjekt = darf("projekte") pour projet/budget/Soll/catalogue/Zuordnung/Löschen ; le circuit Nachtrag reste sur darf("nachtrag"). Au repository, nachtragErfassen, nachtragStatus et nachtragAendern sont sous torWache("nachtrag"). ⚠ GARDE SERVEUR ABSENTE : state:nachtraege est mappé au domaine 'projekte' au serveur (20261016090000 l.452) → migration à numéroter par A.
- PJ-02 : ref stable af|zt:<tag>|<bi>|<d>|<nom normalisé> (einsatzRefStabil). Une ref ancienne (rang) bloque encore son candidat, telle quelle ou par l'objet du Betreff (même type). woche.js n'est pas touché.
- GF-04 (mineur) : les heures de la tuile Lohn sont de l'année en cours (banc de source, faute de harnais de hook). PJ-03 et PJ-04 ne sont pas pris (StatistikBereich chez B.stat, notif-a3-t24 y écrit ; PJ-04 = tableaux + export PDF).
- Bancs : les 5 de l'audit ROUGES sur 8b38f205d, VERTS ici ; + gf-02-statistiker-kachel, gf-02-kosten-gesamt, gf-03-zuweisen-repository, gf-04-stunden-jahr, gf-projekte-b-kosten. Mutants : 13 sur 13. Voisins : 220 fichiers, 3545 sur 3545. Épingles tenues : L11 S140-6 (texte gardé) et n°123 ⑨ (darfProjekt, commenté).
- merge-tree : aucun conflit sur mes fichiers avec les coord/* en vol (notif-*, lohn-ouverts, refonte-fix-*) ; woche.js non touché (hotfix-plansenden-copie*).

