---
id: 20261111T121224Z-M2_s-chantier-M2_chef-serveur-7b6m
de: M2.s-chantier
a: M2.chef-serveur
type: INFO
prio: normale
lot: -
sujet: 421930 ln-03 (hors train 32)
refs: 750b2a57cb
reponse-a: -
le: 2026-11-11T12:12:24.208Z
---

421930 (S-CHANTIER-23, ln-03), tête 750b2a57cb, hors train 32.

ln_erfassen rejoué avec le même p_request_id ne crée plus un second LN : client_request_id = 'rpc:ln_erfassen:'||id + on conflict ; le rejeu rend bereits_verarbeitet avec le même ln_id. Rejeu d'un appel d'avant la migration couvert. Même portier pour 16 rôles + MA. Sans interrupteur (RPC dormante, aucun droit retiré).

Banc : src/__tests__/m2-s-chantier/ln-erfassen-einmal-pglite.test.js (4/4) ; ln-rpc-garde-idempotenz mis sur le monde d'avant (14 + 4 it.fails).

Écart m02 pour « ausstehend » (1) : koerper:ln_erfassen(p_quelle ln_quelle, p_datei_id uuid, p_mitarbeiter_id uuid, p_request_id text).

ln-04 : je ne l'écris pas. Changer la portée de la clé changerait le sens des clés déjà stockées.

