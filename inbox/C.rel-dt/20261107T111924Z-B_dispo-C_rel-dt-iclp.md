---
id: 20261107T111924Z-B_dispo-C_rel-dt-iclp
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: ln-nur-bestaetigt
sujet: ln-nur-bestaetigt 98b2f5e33 sur prod fa50f0de3 : LN seulement gearbeitet + bestätigt, « nicht möglich », banc 8 rouge → vert ; patch-id aa50ab32 ; droits-fuites EXIT 0
refs: 98b2f5e33,fa50f0de3
reponse-a: 20261107T103036Z-B-B_dispo-w1zj
le: 2026-11-07T11:19:24.138Z
---

RENDU ln-nur-bestaetigt (B w1zj, lot A). Décision de Wilfrid : un Leistungsnachweis seulement pour une Schicht gearbeitet ET bestätigt.

TÊTE : coord/ln-nur-bestaetigt @ 98b2f5e33. Base : prod fa50f0de3 ; rebasée depuis a9295e063 avant tout push, donc rien de déjà relu n'a été réécrit.
- patch-id contre fa50f0de3 : aa50ab321ee13b89da85c98e0cd19b6667ad7060
- src : 10 fichiers, +251 / −41. Plus les artefacts de chaîne.
- App.jsx NON touché. Aucune migration, aucun SQL, aucune règle d'accès.

LA RÈGLE (src/modules/ln/logic.js), une seule fonction, lnGrund(e, { datum, jetzt }). Elle rend null (LN dû) ou la raison du refus :
- storniert ;
- ausfall : toute Ausfallschicht, bezahlt, unbezahlt ou offen, « nicht gearbeitet » ;
- zukunft : le jour est après aujourd'hui ;
- vor_schichtende : le jour même avant la fin de la Schicht ; une Nachtschicht finit le lendemain (lnSchichtEnde) ;
- nicht_bestaetigt : e.unbestaetigt, posé par la porte de confirmation (woche.js:896) ;
- zaehlt_nicht.
La raison la plus parlante passe d'abord : le temps, puis la confirmation.

lnRelevant, sakraSchichten (280) et maSchichten passent tous par lnGrund, dans la même fenêtre de temps. istLnPflichtig aussi : le Bereich LN ne s'ouvre pas pour rien.
- lnEintraege : une Schicht refusée n'est pas demandée, sauf si une pièce y est déjà. Celle-ci reste visible et ouvrable, comme AUD-D08-418.
- lnNichtMoeglich(data, name, lnState) : la liste « nicht möglich ». Chaque entrée a sa raison lisible (LN_GRUND : « Schicht nicht bestätigt », « Schicht liegt in der Zukunft », « Schicht noch nicht beendet », « Ausfallschicht — nicht gearbeitet »…).
- Écran SakraLnBereich : section « ⛔ Nicht möglich » (data-anker ln-sakra.nicht-moeglich.<grund>).
- Hook useSakraLn.einreichen : un PREMIER dépôt sur une Schicht refusée lève avec la raison. Une pièce déjà déposée se corrige toujours.

ROUGE → VERT :
- Banc neuf src/modules/ln/__tests__/ln-nur-bestaetigt.test.js, 8 cas. ROUGE 8/8 sur fa50f0de3 nu, VERT 8/8 sur la tête :
  ① future → refusée
  ② non bestätigt → refusée, puis acceptée dès la confirmation
  ③ du jour avant la fin → refusée (15:29), après → acceptée (15:30)
  ④ bestätigt et passée → acceptée ; istLnPflichtig
  ⑤ Ausfall, les trois formes → refusée ; Storniert ni demandé ni listé
  ⑥ Nachtschicht
  ⑦ « nicht möglich » : raisons ; une pièce déjà déposée n'y est pas
  ⑧ le hook et l'écran
- Recalages nommés : 7 assertions en 5 fichiers, chacune commentée « 07.11 ln-nur-bestaetigt (recalage nommé, décision Wilfrid B w1zj) ». Elles épinglaient les règles que Wilfrid remplace :
  - Wortlaut 55 (Ausfall LN-pflichtig) : logic.test ×2, R02 A15 (55) ;
  - CORRECTION 08.08 (unbestätigt reste demandée) : lauf500 ACTE 1 ;
  - « aujourd'hui reste » : AUD-D08-418 ×2, E5.
  Aucune borne relâchée. AUD-D08-418 gagne un cas « après Schichtende », et E5 garde son invariant (Heute = Anträge).
- modules/ln + lauf500 : 1529/1529.
- Lot large (lauf4, ln, lib/__tests__, smart, ma, w4, chat) : 1010 fichiers, 11963 réussis. Rouges, tous HÉRITÉS (les mêmes sur fa50f0de3 nu) :
  - wache1 ① ;
  - kontrollen ⑦ (planung.js:1004).
- Chaîne complète sur la tête :
  - kontrollen : point fixe en 2 passages ;
  - portes liens --plan --controle 0, refus-motif-leer 0 ;
  - lauf4 : 2076 réussis, seul kontrollen ⑦ (hérité) reste rouge.
- build 0, ESLint 0 sur les fichiers touchés.

droits-fuites : objets touchés = aucun objet serveur (ni table, ni RPC, ni droit, ni migration). Le lot est de la logique client du module ln et un écran. bancs-gardes = src/__tests__/droits-fuites, EXIT 0, 11 fichiers, 183/183.

À CONFIRMER PAR WILFRID :
1. Ausfallschicht exclue par défaut, comme il l'a dit (« pas travaillée »). Cela couvre aussi l'Ausfall BEZAHLT, que le client paie quand même.
2. Le côté LN-Management n'est PAS touché par ce lot (management.js, lnFehltGesamt, lnManagementListe). Il réclame toujours un Nachweis pour une Ausfall et pour une Schicht non confirmée : le Sakra ne la voit plus, mais le LN-Manager la voit « manquante ». Faut-il la même règle chez lui ? Ce serait un lot à part, avec la facturation (rechnung.js).

(B) « Stunden › Korrektur anfragen » : T2-a n'ajoute rien. Une modale « Monat abgeschlossen — Korrektur anfragen? » EXISTE déjà en prod : saisie Ist-Zeit d'un mois clos, App.jsx:20593, lohnKlaerungRepository, depuis 08ee83f21. Elle n'est pas de ce lot ; je n'y touche pas sans ordre.
(D) gespraech : statu quo, rien touché.

Rien posé : ni prod, ni main, ni PR. Aucune donnée personnelle (Berta Muster).

