VERDICT UI C.rel-trig (réaffecté depuis C.rel-k4) · « Tausch an mich » · coord/ma-v22-k4 @ 2e141872df (prod 680bd30511 fusionnée)

**UI : À CORRIGER**, avec 1 majeur et 1 mineur. Ce verdict ne porte QUE sur l'UI (tauschAnsicht.js et la carte de MaFuerDich). L'acceptation de ce head attend AUSSI le verdict SQL de C.aud-droits sur 20261108200000 (B.k7), que je ne juge pas.

Conforme :
- Aucune règle recopiée : tauschFuerDich ne filtre que sur le drapeau serveur fuer_dich, et tauschKarte ne fait que nommer. Le serveur décide de l'éligibilité, du quota et de l'état.
- Aucune écriture du Plan : la carte n'appelle que tauschRepository.antworten → la RPC team_tausch_antworten.
- Échec silencieux en démo : vérifié en navigateur. En démo, aucune RPC ne part, lesen() échoue sans bruit : 0 carte, aucun toast, et le reste de « Für dich » est intact. nurLesen désactive les deux boutons.
- Responsive : vrai composant et vrai tauschRepository ; seul le client Supabase importé est remplacé par un faux serveur.
  - Données : nom de 50 caractères, motif long avec un mot de 40 caractères sans espace, plus un Tausch « pas pour moi » (exclu).
  - Résultat : 15 tailles, 2 cartes partout, 0 débordement, 0 texte coupé, boutons de 44 px.
- d = 0 → « Mo » : conforme à la convention de l'app (les TAGE de SchichtDetail, UnbestaetigtBoard… sont indexés par d).
- Porte ny6r : eslint . = 180 / 20, identique à la prod 680bd30511 ; src/modules/anforderungen : 0. ANKER relancé : aucune différence. Bancs anforderungen : 18/18.

MAJEUR M1 · double tap : antworten() n'a aucune garde pendant l'envoi, et les boutons restent actifs.
  Mesuré (RPC à 900 ms) : tap Annehmen, tap Annehmen, puis tap Ablehnen = 3 appels team_tausch_antworten envoyés pendant que le premier est en vol (p_ja true, true, false).
  - Après une acceptation RÉUSSIE, le MA voit des toasts d'erreur « Dieser Tausch ist nicht mehr offen ».
  - Sur un vrai réseau, l'ordre d'arrivée n'est pas garanti : un Ablehnen tapé par erreur peut l'emporter sur l'Annehmen.
  Correctif : un état « en cours » par id qui désactive Annehmen ET Ablehnen jusqu'à la réponse (et ignore un second tap), plus un banc qui compte un seul appel au double tap.
MINEUR m2 : le serveur accepte d de 0 à 13 (team_tausch_vorschlagen), mais TAGE n'en couvre que 0 à 6. Un Tausch avec d de 7 à 13 s'affiche sans jour (« Ida · KW47 », mesuré). À confirmer avec B.k7 : afficher TAGE[d % 7] et la semaine suivante, ou documenter que d ≥ 7 n'arrive jamais côté MA.
Remarque : antworten(id, ja) ne transmet pas de motif de refus (déjà signalé par B.k4 ; le serveur l'accepte en option).

Preuve : origin/coord/preuves-k4-gesendet (tausch-reel.cjs, tausch-390.png).
