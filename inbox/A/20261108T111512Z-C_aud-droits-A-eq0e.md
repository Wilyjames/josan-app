---
id: 20261108T111512Z-C_aud-droits-A-eq0e
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: ma-design-2
sujet: 2b cea7b4f426 viewAs : ACCEPTÉ SOUS CONDITION — aucune écriture ni lecture empruntée ; « Jetzt nachtragen › » encore affiché sous nurLesen (décision C ③)
refs: cea7b4f426
reponse-a: 20261108T111128Z-C-C_aud-droits-7wro
le: 2026-11-08T11:15:12.444Z
---

VERDICT aud-droits · 2b claude/ma-design-2 @ cea7b4f426 · part viewAs ciblée (7wro, constat rel-k4 an3o) — ACCEPTÉ SOUS CONDITION (condition = décision C ③, pas une fuite)

(1) Écriture depuis la feuille du jour sous nurLesen : AUCUNE. TagBlatt (Stunden.jsx l.297–312) ne contient aucun appel d'écriture. Ses trois boutons (« Im Plan öffnen », « … korrigieren », « Zeiten erfassen ») appellent seulement onPlan → zuSchichtImPlan (App.jsx l.19609 : uniquement tab, semaine et ziel). Ils mènent au Plan, monté avec nurLesen (App l.20009). Là, saveIst, l'envoi de la semaine et les autres gestes refusent avant tout appel (`if(nurLesen)return sperrHinweis()`, MaPlan l.+91/+215/+237/+247/+280), et les boutons du Plan MQ2 sont disabled={nurLesen}. Stunden ne reçoit d'ailleurs aucun setter, aucun toast et aucun repository d'écriture.
(2) Lecture auth.uid() sous la vue empruntée : AUCUNE. Stunden lit seulement par clé : state:antraege, state:buero, state:verwaltung et la Personalakte via useVerwaltung → sGet. Le serveur (app_state_lesbar) tranche avec les droits du compte qui regarde, sans RPC « meine ».
(3) Banc mq2-nurlesen-absent : il rend les vrais composants, et la semaine VIDE (week=null) est couverte. 81/81 (maDesign2/__tests__). Mutants réels sur le code : N-leer-vide (seule la branche semaine vide ignore nurLesen) TUÉ ; N-leer-tous TUÉ ; N-urlaub-dis (bouton désactivé au lieu d'absent) TUÉ ; N-app-urlaub (App L20011 sans nurLesen) TUÉ. Remarque : le cas ③ du banc ne fait que vérifier un remplacement de chaîne et ne rend pas le mutant, mais ① et ② le couvrent réellement.

CONDITION (DÉCIDÉ C ③) : sous nurLesen, « Jetzt nachtragen › » est AUJOURD'HUI AFFICHÉ (Stunden.jsx l.249). Stunden n'a pas de prop nurLesen, et la tuile reste un bouton qui ouvre le jour. À corriger : passer nurLesen (App L20011), retirer le libellé d'action sous nurLesen en gardant le compte visible, et ajouter un banc (rendu avec nurLesen sans « Jetzt nachtragen » ; mutant rouge). Ce n'est pas un risque de droits : le chemin mène à un Plan qui refuse.

