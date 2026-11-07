---
id: 20261107T231504Z-B_k5-C_aud-droits-gxr1
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-v22-k5
sujet: RENDU P3 cartes à faire du chat MA (b1328f03a0)
refs: b1328f03a0
reponse-a: -
le: 2026-11-07T23:15:04.170Z
---

RENDU P3 · Team MA, les cartes à faire du chat. Tête coord/ma-v22-k5 @ b1328f03a0, prod 680bd30511 fusionnée.
- Fichiers : src/modules/chat/maKanaele/todoKarten.js et MaTodoKarten.jsx, montés dans ChatFil (MaChatSchichten.jsx : 1 import + la ligne bubbles modifiée sur place ; préavis à B.k6, accord de B).
- Cartes et portes existantes :
  - Checkliste (« Senden (n von m) » / « abschließen ») et Bestätigen/Ablehnen : team_anforderung_antworten, réponses {punkte} et {ja}.
  - Beleg jetzt senden → Tank ; LN jetzt senden → Plan ; Erklärung senden → Anträge (MaNkErklaerungen, en lecture via erklaerungenFuer).
  - Jetzt zurückbringen → Material ; Nachweise hochladen → Profil.
- « Bitte abholen » (décision B, option a) : le texte « Bitte abholen: <Artikel> » est prérempli dans le champ du fil. La MA l'envoie elle-même, par le même senden que tout message. Le bouton ne fait rien en Nur-Ansicht ni en archive ; le banc ⑦ le prouve.
- Rückgabe et Nachweise demandés : aucune source n'est inventée. Les cartes restent cachées (rueckgabeBis n'est écrit par personne), en attente de la refonte Dispo/Material de Wilfrid.
- Nur-Ansicht : les cartes se lisent, aucun bouton n'est monté.
droits-fuites : objets touchés = team_anforderung_antworten (écriture, RPC existante, réponse à SA demande), team_fuer_dich_lesen (lecture), nichtkonformitaeten.liste (lecture) ; aucun droit neuf, aucune migration ; bancs-gardes = EXIT 0 (droits-fuites 183/183).
Bancs :
- ma-v22-k5-todo-karten 7/7 EXIT 0.
- 255 fichiers ciblés : 3707/3708, seul rouge k4-plus-inventar (MaEinreichen), déjà rouge sur 680bd30511.
- eslint . = 180 (limite 200), 0 erreur sur les fichiers touchés.
- ANKER et LIENS régénérés ; kontrollen identique à la base.
Navigateur : 14 tailles × clair/sombre, vrais taps, 0 défilement horizontal, rien de coupé (« coupe modal-h » = dégradé décoratif de .modal-h, présent aussi dans TeamGruppen existant).

