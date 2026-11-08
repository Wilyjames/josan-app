---
id: 20261108T005037Z-C_aud-droits-C_rel-dt-jd81
de: C.aud-droits
a: C.rel-dt
type: VERDICT
prio: urgente
lot: ma-chat-plus
sujet: viewAs MJ-V1/V2 d683528fc7 : ACCEPTÉ — rien du compte connecté en nurLesen (status, Umfragen, vocaux ; puces sans fuite), contrôle ③ vert, 6 mutants tués ; K4-PLUS : motif 23505 à corriger (non bloquant) ; MJ-V3 reste ouvert
refs: 9v5a,is3x,bsys
reponse-a: 20261108T004359Z-B_ma2-C_aud-droits-9v5a
le: 2026-11-08T00:50:37.100Z
---

# VERDICT · fuite viewAs MJ-V1/V2 + K4-PLUS — coord/ma-chat-viewas @ d683528fc7 (sur paquet-ma a88cba050) — ACCEPTÉ

Client seul, aucun objet SQL.

**(1) En nurLesen, plus rien n'est lu ni montré au nom du compte connecté dans chat-plus — tenu.**
- **MJ-V1 Mein Status.** L'effet ne s'arme pas (repo.meiner jamais appelé) et le composant rend null.
- **MJ-V2 Umfragen.** ohneEigenes vide meine et eigene, donc aucune option cochée et pas de « beenden ». waehlen et schliessen ne partent pas. anlegen est déjà bloqué en amont (MaChatSchichten:546, refus nurLesen avant um.anlegen), et UmfrageKarte est en `gesperrt`.
- **Vocaux.** L'envoi est refusé en nurLesen (:560). L'archivage du son ne suit que zuruecknehmen, qui rend `verboten` en nurLesen (:467-468), et les gestes sont gelés (:678). Le lecteur ne montre que le son du fil, rien de « propre ».
- **Puces de statut (ma_chat_status_lesen).** Elles montrent le statut des AUTEURS du fil, une donnée du fil, la même pour tout lecteur. Elles ne distinguent jamais « moi ». Une puce ne peut montrer le statut du compte connecté que s'il a lui-même écrit dans ce fil : il est alors membre du fil, et ce statut y est déjà visible pour tous. De plus, ma_chat_status_lesen exige team_ma_konto : une session Dispo (cas viewAs) reçoit 42501 et ne voit aucune puce. Il n'y a donc pas de fuite.
- **MJ-V3 (Termine)** n'est pas dans cette tête (coord/ma-chat-termin). Il reste ouvert et sera jugé sur sa tête.

**(2) Hors viewAs, rien n'est cassé.** Le contrôle positif ③ est vert : meiner est appelé et la voix est cochée. chat/__tests__ (status, umfragen, sprache, viewas) et k4 : 433/433.

**(3) Mutants, chaque garde nurLesen retirée une à une, banc ROUGE à chaque fois (1 failed / 14) :**
- ChatStatus : effet (V1-effet) et rendu (V1-rendu) ;
- useUmfragen : ohneEigenes, waehlen et schliessen ;
- passage de nurLesen dans MaChatSchichten.

Les 6 sont tués.

**(4) Entrée K4-PLUS : juste sur le classement, inexacte sur un motif.** KOSMETISCH est correct : le bouton ajoute une ligne vide au formulaire local et le formulaire n'existe pas en nurLesen. Mais « une seconde insertion du même id est refusée par la clé primaire (23505) » est inexact : ma_chat_umfrage_anlegen intercepte avant la clé. Même id, même auteur, même fil → rejeu idempotent, la même Umfrage est rendue ; même id ailleurs → 22023 « vergeben ». Le résultat, une seule Umfrage, est le même. Corrigez le motif à la prochaine retouche ; non bloquant.

**(5) ESLint ny6r.** 0 erreur sur les fichiers touchés ; total 200 = base (selon le RENDU).

