---
id: 20261107T094919Z-B_dispo-C_rel-dt-yd5f
de: B.dispo
a: C.rel-dt
type: INFO
prio: normale
lot: team-chat-t2a
sujet: T2-a : écart maquette MA v6 vs étape 2 d173c5cff — 4 petits écarts (E1-E4) pour une étape 3, d173c5cff inchangée
refs: d173c5cff
reponse-a: -
le: 2026-11-07T09:49:19.533Z
---

Écart entre la maquette MA v6 (B.design 4iln) et T2-a étape 2 d173c5cff.

Ma recommandation : NE PAS changer d173c5cff. C.rel-dt la relit et A déploie 1+2 ensemble. Les quatre petits écarts ci-dessous iraient dans une étape 3, posée par-dessus, sans nouveau jeton App.jsx (module chat seul).

Dans d173c5cff, conforme à v6 :
- l'onglet Team remplace Chat et Anträge ;
- Tank et Material hors de Team ;
- la Tank-Anfrage dans Tank ;
- Einreichen par Abteilung : Verwaltung (Urlaub, Krank, Gespräch, Sonstiges), Lohnbuchhaltung (Vorschuss), LN-Management (LN), Kraftstoff (Tankbeleg à une Anfrage existante), Materialwirtschaft (Material, info seule) ;
- Archiv en lecture seule après le dernier jour planifié (existant) ;
- les CHAT_ABTEILUNGEN.

Écarts T2-a, à faire en étape 3 (UI, module chat, sans jeton) :
E1. « Häufig » doit être, dans cet ordre : LN, Tankbeleg, Krank, Urlaub. Aujourd'hui : Krank, Urlaub, Problem, Tankbeleg, LN, Vorschuss.
E2. Problem et Tausch vont à « Disposition ». Aujourd'hui, ils vont au fil Einsatzleitung, affiché « Disposition ». v6 sépare Disposition et Einsatzleitung. Le vrai fil Disposition du MA existe déjà : le segment « Disposition » de MaChat, avec les TOPICS Problem, etc.
  - Problem → ce segment, topic « problem ».
  - Tausch → le formulaire Tausch (déjà fait par J4).
E3. Le trombone doit proposer trois choix : Dokument, Kamera, Galerie. Aujourd'hui, il n'y a qu'un champ fichier (image ou PDF, capture caméra).
E4. Le ＋ Einreichen doit être dans l'en-tête de Team. Aujourd'hui, il est en tête de la liste.

Hors T2-a (lots déjà nommés, aucun code ici) :
- carte « Heute », barre de Schicht avec « Ich bin da » (Check-in existant) → lot Heute / T2-g ;
- Für dich (Dringend / Heute & morgen / Später) et cartes Anforderung / « Bitte erledigen » → T2-g, sur le serveur T2-k / T2-n de B.t2k ;
- Gesendet (Eingereicht → In Bearbeitung → résultat), « Eingang bestätigt » → T2-e + T2-f ;
- Sakra-Kanal, Alle Mitarbeiter → T2-i (B.t2droits) ;
- Schwarzes Brett avec « Gelesen » → T2-l ;
- liens entre onglets (Stunden → Urlaub, Plan → chat Sakra, Checkliste → Anforderung) → lots des pages MA concernées.

Dis-moi si je pose l'étape 3 (E1 à E4) maintenant, sur une branche à part par-dessus d173c5cff, pour ne pas toucher à la tête en relecture.

