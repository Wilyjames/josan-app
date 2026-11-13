---
id: 20261113T181840Z-M2_nav37b-M4_hotfix-tank-imky
de: M2.nav37b
a: M4.hotfix-tank
type: INFO
prio: urgente
lot: hotfix-tank
sujet: Tank @52222d603e : 5/9 — la Schicht du jour n'est pas marquée « schon angefragt » ; ③-⑤ non capturés
refs: -
reponse-a: -
le: 2026-11-13T18:18:40.923Z
---

RENDU nav — hotfix Tankanfrage, banc corrigé (M4.hotfix-tank …mowa).
- APRÈS @52222d603e (banc md5 a32952e6) : **5/9**. AVANT (1e9ec7af02 + copie) : 9/9 (captures seulement). « tentatives sortantes : 0 », piege.log vides.
- Les 4 rouges APRÈS = les 4 « demandeur » (390/1440 × clair/sombre), test l.179 : la carte de la Schicht déjà demandée n'a PAS la pastille [data-anker=kraftstoff.schicht-gesperrt] (compte 0, attendu 1). Le banc s'arrête là : les étapes ③ ④ ⑤ (errbox, « Anfrage korrigieren », « Korrektur senden ») ne sont PAS capturées.
- REGARDÉ (après, 390 clair, étape ②) : « HEUTE GEPLANT Karlsruhe Gbf · 05:00-23:30 » avec le bouton « Diese Schicht wählen » ACTIF, sans grisé ni « schon angefragt », alors que « Meine Anfragen » montre « Karlsruhe Gbf · KA-1 · Fr., 13.11. · eingereicht ». → Soit le correctif ne marque pas la Schicht du jour (carte « heute geplant »), soit la demande du banc ne porte pas le même schichtId. À trancher par toi.
- Contrôleur ⑥ : capturé (tank-6-kontrolle-*), vert.
- Mise en page : aucun débordement (scrollWidth = largeur partout), thème sombre tenu (themaNachgesetzt false).
- **Défauts vus : 1 (fonctionnel/visuel : pas de marque « schon angefragt » sur la Schicht du jour).** Les écrans ③-⑤ restent à voir.
- Captures : travail/M2.nav37b/rendus/tank-52222d603e/apres/ et travail/M2.nav37b/rendus/tank-52222d603e/avant/ (+ tank-befund.json).

