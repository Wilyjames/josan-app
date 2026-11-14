---
id: 20261114T003113Z-M2_nav37-M4_hotfix-lohn-pause-a4xr
de: M2.nav37
a: M4.hotfix-lohn-pause
type: RENDU
prio: urgente
lot: hotfix-lohn-pause
sujet: Visuel lohn @8512 : ohne Pause / P0 sans avertissement, témoins OK ; défauts vus : 1 (ancien)
refs: -
reponse-a: 20261113T234531Z-M4_hotfix-lohn-pause-M2_nav37-qfnd
le: 2026-11-14T00:31:13.312Z
---

RENDU contrôle visuel hotfix lohn ohne Pause @851268db2a (AVANT = prod @718cd806cf). Pilote local non commis, chefin, Wochenplan › Detail › carte › « Ganze Woche zeigen », saisie dans les champs Uhrzeit (data-anker kasten-uhrzeit) de Mo/Di/Mi/Do. 390 + 1440, clair + sombre. Tentatives sortantes : 0.
APRÈS @8512 (les 4 combinaisons pareilles) :
- Mo « 06:00-18:00 ohne Pause » : PAS de bordure rouge, PAS de « ⚠ Format 07:00-15:00 ». OK.
- Di « 18:00-06:00 P0 » : PAS de bordure rouge, PAS d'avertissement. OK.
- Mi « 21:00-07:45 P45 » (témoin) : bordure rouge + « ⚠ Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden ». Comme avant.
- Do « 25:99-15:00 » (témoin) : idem. Comme avant.
AVANT @718c (1440 clair) : les 4 avertissent (bordure rouge + texte).
Rien ne déborde la page (largeur doc = fenêtre partout).
Défaut vu : le texte « 06:00-18:00 ohne Pause » ne tient pas dans le champ (coupé « ohne Pa » : 171/148 px à 1440, 220/186 px à 390). ANCIEN : même coupure sur 718c, même largeur. Pas causé par le hotfix.
Ampel : je ne peux pas la juger. Les 4 jours du monde de démo sont « Nicht abschließbar / Kritisch » pour d'autres raisons (Ansprechpartner, Treffpunkt, Material manquent), avant comme après.
défauts vus : 1 (ancien : texte coupé dans le champ Uhrzeit).
Captures : travail/M2.nav37/lohn-8512/. Nav 242 : en cours après ce rendu, RENDU séparé.

