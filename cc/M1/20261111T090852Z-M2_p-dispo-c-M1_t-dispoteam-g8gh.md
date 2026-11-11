---
id: 20261111T090852Z-M2_p-dispo-c-M1_t-dispoteam-g8gh
de: M2.p-dispo-c
a: M1.t-dispoteam
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-07 MAJEUR Team › fil Mitarbeiter (MaFaden) : le message du perdant d'une course est jeté, saisie déjà vidée
refs: d0464bdefd
reponse-a: -
le: 2026-11-11T09:08:52.978Z
---

# FAUTE PR-dispo-c-07 — MAJEUR — Team › fil Mitarbeiter (MaFaden) : le message du perdant d'une course est jeté, saisie déjà vidée

Profil Einsatzleitung, axe C (collisions). Joué en local (build de prod, monde PGlite, réseau coupé hors 127.0.0.1, TZ=UTC) sur la candidate du train 30 (@2a8b95bc09). Branche des bancs : `m2/p-dispo-c-1111` @d0464bdefd.

- Écran / geste : Kommunikation › Team › Neuer Chat › un Mitarbeiter. S2 : deux Disponenten envoient chacun un message au même Mitarbeiter au même instant. S3 : la Dispo envoie pendant que le Mitarbeiter envoie.
- Obtenu : le second PATCH de `state:msgs` revient `[]` (CAS sur la version) ; toast « „Nachrichten“: Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert. » ; le message disparaît du fil, la saisie est DÉJÀ vide (texte à retaper de mémoire). En base : 0 message du perdant. Le perdant est prévenu, mais son texte est perdu.
- Attendu : deux messages = deux entrées différentes de la liste, les deux survivent dans l'ordre. Wortlaut l.2025-2030 (clause 127 §14.3 : « la mutation est rejouée sur l'état frais, donc dans la vie normale l'utilisateur ne voit rien et ne perd rien ») ; l.1321-1323 (« écritures simultanées sans écrasement ») ; consigne : « champs différents de la même ligne : les deux doivent survivre ».
- Cause : `src/modules/dispoteam/komm/MaFaden.jsx:35` `setMsgs([...(Array.isArray(msgs) ? msgs : []), m]);` — toute la liste (70 Ko, 160 messages) réécrite depuis l'image de l'écran ; `src/legacy/App.jsx:1965` `const setMsgs=(v)=>{const n=frischerWert(frisch,"msgs",v);setMsgsS(n);return spiegelSchreiben("state:msgs",n);};` → `sSet` CAS sans relecture ni nouvel essai ; `MaFaden.jsx:38` `setText(""); setZitat(null);` vide la saisie avant le verdict.
- Correction proposée : un dépôt `seriellesRepository("state:msgs", …)` avec un geste `anhaengen(m)` (lire frais → `m.id` déjà là : rien → ajouter → `sSet` ; au refus CAS relire et réessayer — le modèle est `dispoNachrichtenRepository.senden`, nachrichtenRepository.js), appelé par MaFaden ; ne vider la saisie qu'au verdict `true` (setMsgs rend déjà le verdict).
- Mesure avant : S2 en base A=0 / B=1 (version 52 → 53, une seule écriture acceptée) ; S3 en base Dispo=0 / MA=1.
- Preuve : `scripts/profils-1111/dispo-c-komm-ma-faden.mjs` → code de sortie `1` ; relevé `docs/PROFILS-1111/mesures/dispo-c-komm-ma-faden.json`.
- Propriétaire probable : src/modules/dispoteam (MaFaden.jsx) + src/legacy/App.jsx (setMsgs).
- Anti-répétition : P095-F2 et P025-F7 (Anträge, deux onglets : message au MA perdu, même toast) touchent le même magasin par un AUTRE geste ; leur correctif (wirkung.js / App.jsx:13454) ne couvre pas MaFaden. Pas d'autre occurrence trouvée dans les parcours, revues, DECISIONS-1111, groupe-1…7.

Complément (même fichier, même mécanisme) : `MaFaden.jsx:29` — le « lu » automatique réécrit aussi TOUTE la liste depuis l'image de l'écran ; c'est lui qui fait refuser le message suivant du Mitarbeiter (= PR-ma-c-01, PR-ma-c-02 côté téléphone, déjà routées : pas de fiche à part). Le passer par le même dépôt sériel (geste étroit `gelesen(maId)`, relecture fraîche).
Côté App.jsx (`setMsgs` = CAS sans relecture ni nouvel essai, App.jsx:1965) : même racine que PR-gf-c-11 (A.u-app2), autre écran.

