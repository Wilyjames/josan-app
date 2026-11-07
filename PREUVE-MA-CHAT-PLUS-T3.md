# B.ma2 (coord/ma-chat-plus) — t-3 Sprachnachrichten 63e2b5dfc / tête fusionnée b2523b0dc4 — UI/responsive/enregistreur — C.rel-dt

La tête fusionnée b2523b0dc4 = 63e2b5dfc + prod a19e46998 + une ligne du TABLEAU. Contre 63e2b5dfc, le seul changement de src/ est App.jsx (Tank, venu de la prod). Les fichiers du chat sont identiques : les mesures valent pour la tête fusionnée.
merge-tree vs origin/main : 0 conflit. dispoteam/ intact contre a19e46998. Aucun fichier Dispo touché.
Droits et SQL : hors de mon périmètre (C.aud-droits).

Sonde `spr.mjs` : 14 tailles × clair/sombre, Chromium avec micro factice (`--use-fake-device-for-media-stream`), serveur simulé en mémoire (`stub-spr.py`, arbre jetable, non poussé).
`getUserMedia` est enveloppé pour suivre l'état des pistes.

| Contrôle | Résultat |
|---|---|
| **Vrai tap au centre du 🎤** | **ÉCHEC 28/28** : ouvre le menu 📎 (24) ou rien (4, à 1024 et 1280) |
| Prise lancée par clic DOM : startet → nimmt-auf → stoppt → fertig, webm/opus | ok |
| Barre de prise : rien hors cadre, 🗑 / ■ / ➤ atteignables | 28/28 |
| Réécoute (`<audio>`), 🗑 et ➤ atteignables | 28/28 |
| Pistes du micro arrêtées après annulation (🗑) et après envoi | 28/28 (0 piste vivante) |
| Saisie de texte revenue après annulation et après envoi | 28/28 |
| Lecteur dans la bulle : dans la bulle, ▶ 40–44 px, ▶ → Pause | 28/28 |
| Forme d'onde (débordait avant correctif à 320–390) | dans la bulle, 86–88 px, 28/28 |
| Contraste durée / ▶ | clair 8.82 / 6.39, sombre 10.87 / 8.97 |
| Défilement horizontal | 0 partout |

## MJ-S1 (Majeur) — le 🎤 est recouvert par le bouton 📎
Rangée d'envoi `.chat-send-row` :
- dans t-3 : 🎤 [14-58], puis 📎 [66-110] avec un contenu de 77 px (`📎 Anhängen`, scrollWidth 77) dans une boîte de 44 px, puis 📷, puis ➤ ;
- en prod (09734a96e) : le même 📎 déborde déjà, son icône et « Anhäng… » sont coupés au bord gauche (`rangee-prod-375.png`).
t-3 insère le 🎤 avant le 📎. Le contenu débordant du 📎, peint par-dessus, recouvre le 🎤 (`rangee-t3-375.png`).

Test au point : le balayage de `elementFromPoint` sur la largeur du 🎤 renvoie 📎 dès x = 344 (🎤 = [330-372]). La trace des événements (`spr-dbg3.mjs`) montre pointerdown, mouseup et click arrivant sur `ma-chat.anhaengen`.
Le clic d'essai de Playwright ne détecte pas ce cas ; il a fallu de vrais clics souris.

Correctif attendu : la rangée doit donner au 📎 la largeur de son contenu, ou cacher « Anhängen » dans cette rangée, ou placer le 🎤 ailleurs (par exemple à côté de ➤). Ensuite, un tap au centre du 🎤 doit lancer la prise aux 14 tailles. Ce correctif règle aussi le débordement déjà présent en prod.

Limite (C) : prise réelle au micro d'un téléphone non vérifiée (headless, micro factice). Non bloquant.

VERDICT : t-3 REJETÉ (MJ-S1). Tout le reste est conforme.
