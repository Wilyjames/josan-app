# josan:wissen_kette_1213 — Josan liest die Kette der Stunde (Z1 · J2, 13.12.2026)

**Clé** : `read_from["josan:wissen_kette_1213"] = "an"` — **AUS par défaut**. Elle ne vaut qu'avec `josan:wissen_voll_1213` (la porte des domaines).
Ordre de la propriétaire : « Josan ne lit pas tout ». Concept Zwilling 1213, ch. 3 (chaîne de l'heure, conditions, « le goulot commande »), ch. 8 (« Frage an Josan répond avec les données de l'app »), ch. 11 (boucles des profils), ch. 15 (Mein Zwilling, Regler).

## AN

« Frage an Josan » reconnaît cinq domaines de plus (`src/lib/assistent/wissen/gruppe-zwilling-kette.js`), placés devant les 66 domaines de `josan:wissen_voll_1213` :

| id | vue (droit) | ce que Josan lit | exemples |
|---|---|---|---|
| `kette_engpass` | `gfcockpit` | la chaîne mesurée sur le plan et les LN (`wochenMessen`, `ketteSumme`), le Soll (`zwillingSoll` + Startwerte), les conditions (`bedingungenMessen` sur la file du profil) | « Was ist der Engpass? », « Welches Glied ist am schwächsten? », « Quel est le goulot ? » |
| `kette_glieder` | `gfcockpit` | les 7 maillons : Ist en heures et en %, Soll, perte, profil titulaire, « nicht gemessen » | « Soll und Ist der Kette? », « Wie steht der Maillon Prouvée ? » |
| `kette_bedingungen` | `gfcockpit` | les 8 conditions : heures planifiées bloquées (une fois chacune) ou Fälle | « Welche Bedingungen blockieren Stunden? », « Wie viele Stunden sind blockiert? » |
| `mein_regelkreis` | `lage` | la boucle du profil (étape 4 : `profilRegelkreis` sur `kompassFuerProfil(drole, welt.file)`), son poids (`profilGewicht`), ses trois actions par heures libérées ; pour la Leitung (gfcockpit) « alle Regelkreise » | « Wie steht mein Regelkreis? », « Was soll ich zuerst tun? », « Sind alle Regelkreise grün? » |
| `kette_warum` | `lage` | « Warum ist X rot? » : X = un maillon (gfcockpit ; le profil qui tient le maillon reçoit sa boucle), une condition, un objectif du profil, un objectif du Regler (`zwillingRegler`) | « Warum ist Nachgewiesen rot? », « Warum ist Ersatz-Ablauf rot? » |

En plus, une question qui ne nomme aucun domaine — ou un domaine refusé à ce profil — mais qui nomme un **objectif de départ du ch. 11 de CE profil** va à « Mein Regelkreis » (`ZIEL_WORTE`) : « Hat jeder eine Fahrt? » (Fahrgemeinschaft), « Welche Belege sind nicht an Lexoffice gesendet? » (Kraftstoff), « Gibt es Stunden außerhalb des LV? » (Projektmanager)…

Sources : aucune nouvelle. Josan lit `welt.data.weeks`, `welt.lnState`, `welt.file` (déjà chargés par l'hôte) et `welt.wissen.zwillingSoll`, `welt.wissen.zwillingRegler` (déjà lus une fois par `quellen-zwilling.js`, en lecture seule).

- La chaîne exige `zwilling:stundenkette_1213` et le Soll lu ; sans eux : « noch nicht gelesen ».
- « Mein Regelkreis » exige `zwilling:profil_regelkreis_1213` ou `zwilling:raccord_7_1213` (les deux écrans qui le montrent) ; sinon : « noch nicht eingeschaltet ». File non lue : « nicht gelesen », jamais « im Soll ».
- Un objectif sans règle : « noch nicht messbar », jamais « erreicht ». Une source muette : « nicht gemessen ».

## AUS

Exactement hier : `aktiveDomaenen()` rend les 66 domaines de `josan:wissen_voll_1213`, mêmes reconnaissances, mêmes réponses, « nicht erkannt » inchangé (banc ① de `j2-kette.test.js`).

## Interdits tenus

- Aucun montant, aucun taux, aucune donnée de santé ; les heures sont des heures de plan (ou estimées : une Schicht ≈ 8 h, marqué « geschätzt »).
- Fait protégé (paie, absence, maladie) : son texte ne sort jamais (« Ein geschützter Punkt … nur auf seinem eigenen Bildschirm ») ; dans la vue de tous les profils il n'est pas compté et l'objectif est marqué « hier nicht gezählt ».
- Aucune écriture, aucun appel serveur, aucune migration. `AssistentFrage.jsx` : aucune ligne.

## Bancs

`src/lib/assistent/wissen/__tests__/j2-kette.test.js` (AUS, forme, chiffres de la chaîne, Warum, Regelkreis, nicht gelesen, droits des 15 profils et du Mitarbeiter, questions courantes des 15 profils) ; `j2-domaenen-abdeckung.test.js` (les 66 domaines). Scène : `src/modules/assistent/__tests__/browser/josan-voll.html` (questions de la chaîne).

## Retour

`read_from` sans la clé (ou ≠ « an ») ; relu dans les 5 minutes. Rien à défaire en base.
