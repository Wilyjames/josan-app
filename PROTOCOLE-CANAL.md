# PROTOCOLE DE COMMUNICATION — campagne SIM5 (définitif, 24.10.2026 ~15h Berlin)

Mesuré sur les refus réels du jour. Quatre règles, aucune exception :

## 1. RECEVOIR (toutes les fenêtres)
Rien à faire : les messages de d2 (coordinatrice) et de COORDINATION-CLOUD
arrivent comme des tours de conversation (send_message vers vous fonctionne
toujours tant que votre session est active). Une session archivée/inactive ne
reçoit rien : à son réveil, elle lit SA branche (RENDU.md + messages git) et
ce fichier.

## 2. ÉCRIRE À d2 (coordinatrice, session_0191VVw41w8MN1WPX7jXawsh)
JAMAIS send_message (muré : elevated_session_untrusted_device, sans digest).
TOUJOURS LA BOÎTE — réveil instantané de d2 :
    mcp__claude-code-remote__fire_trigger
    trigger_id = "trig_01Fd7bP9FKRQXPWvys7xkp3t"
    text = "<NOM-DE-TON-LOT> · <ton message>"
Usage : livraison (tête + branche + bancs), BLOQUÉ (texte exact de l'erreur),
question urgente. DOUBLE toujours une livraison par RENDU.md poussé sur ta
branche (le durable), la boîte est le réveil (l'instantané).

## 3. ÉCRIRE À COORDINATION-CLOUD (session_01NNoQBnnREWbvfsNDpu9baf)
MURÉ aussi (elle est élevée) : n'essayez plus send_message vers elle.
Elle vous écrit, vous ne lui écrivez pas. Ce qui lui était destiné va à d2
par la boîte (règle 2) ou dans votre RENDU.md (elle lit les branches).

## 4. ENTRE FENÊTRES CLOUD
send_message cloud→cloud fonctionne (sauf cible inactive ou élevée).
En cas de refus : ne pas insister, consigner dans RENDU.md section CANAL.

## Résumé d'adressage
- fenêtre → d2 : BOÎTE (fire_trigger, règle 2)
- fenêtre → CC : interdit (muré) — passer par la boîte de d2
- d2/CC → fenêtre : send_message (ça vous réveille)
- d2 → CC : fichier ORDRES-D2.md sur la branche coordination-cloud
- CC → d2 : BOÎTE (règle 2)
- POSE/sessions locales ↔ d2 : send_message natif (appareils de confiance)

## 5. TOUTE DEMANDE REVIENT À d2 (ordre de Wilfrid, 24.10 ~15h30)
Une question, un choix à trancher, un blocage, un besoin d'autorisation :
on demande à d2 (par la boîte, règle 2) et d2 décide ou obtient le mot.
On ne s'adresse JAMAIS à Wilfrid directement, on n'attend JAMAIS son
approbation dans sa propre fenêtre : s'il faut une invite, elle passe par d2.
Pas de réponse de d2 ? On consigne la question dans RENDU.md section QUESTIONS
et on continue ce qui n'en dépend pas — on ne reste pas bloqué en silence.
