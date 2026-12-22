# Relevé des réglages du concept (C2-PLAN-REGLER, P0, 22.12.2026)

Lu : KONZEPT-ZWILLING-1213 §4, §10 à §15 (commit cbc2c5caef), 1-KONZEPT du Planspiel §6 (957e8dc121e), concept V2 §10.6 et §14.6, et le code de c2/plan-bild-1222.
Méthode : lecture du code et des migrations, plus la liste des clés de prod de 08:16. **Rien n'a été essayé dans la prod.**

**Résultat.** Presque tout existe déjà dans l'app, avec ses droits et son Verlauf. Le manque est surtout dans le Planspiel : il ne propose ni les objectifs par profil, ni les Fristen par projet et par profil, ni les titulaires, ni la distribution. Trois réglages manquent dans l'app elle-même (M1 à M3).

## 1. Le relevé
Droits : **GF** = Geschäftsführung seule ; **GF+A** = Geschäftsführung et Administrator. Le serveur juge toujours.

| Réglage du concept | Dans l'app ? | Depuis le Planspiel (h90) ? | Porte existante | Droit |
|---|---|---|---|---|
| Soll général (§3, §4) | oui | oui (`soll.gesamt`) | `leitstandPorten().sollSetzen` → zwilling_leitstand_soll_setzen | GF+A |
| Soll des maillons 2 à 5 et 7 : remplacer, confirmer, revenir | oui | oui (`soll.glied.N`) | la même | GF+A |
| Soll du maillon 1 | oui, dans le projet (contrat, LV) | non, à raison : il vient du contrat | module Projekte | droits Projekte |
| Soll du maillon 6 (Freigabe) | oui | gris, volontaire : proche de la paie | — | — |
| **Soll d'une condition** (Fahrzeug, Unterkunft…) | **porte présente, mais refusée** (M1) | non | zwilling_soll_setzen, `bedingung:<key>` | GF+A |
| **Objectif d'un profil** (cas ouverts admis) | oui | **non** | `sollZielePorten().profilSetzen` → zwilling_profilziel_soll_setzen | GF+A |
| Objectif d'un Ablauf (% dans les délais) | oui | **non** | `reglerPorten().sollSetzen` → zwilling_regler_soll_setzen | GF+A, ou GF seule selon la clé `zwilling_selbst_recht` |
| Frist, portée entreprise | oui | oui | `reglerPorten().fristSetzen` → zwilling_frist_setzen | GF+A |
| **Frist, portée projet** | oui | **non** (toujours « firma ») | la même | GF+A |
| **Frist, portée profil** | oui | **non** | la même | GF+A |
| **Frist, portée client** (§4 : « un projet ou un client ») | **non** (M2) | non | — | — |
| Les 5 sortes : objectif, étape, relance, avance d'alerte, retard | oui, 29 Fristen connues + les étapes | en partie | la même | GF+A |
| **Distribution d'une ligne** (§10) | oui | **non** | `zeileSetzen` → zwilling_katalog_setzen | GF+A ; ligne choisie par la GF : GF |
| **Titulaire d'un profil** (§15) | oui | **non** | `traegerSetzen` → zwilling_profil_traeger_setzen | GF+A ; jamais Lohn |
| Vertretung d'un profil | oui | oui, sauf Lohn | `vertretungSetzen` → zwilling_vertretung_setzen | GF+A |
| Autonomie, partout et par domaine (§14) | oui | oui | `selbstPorten().setzen` → zwilling_selbststaendigkeit_setzen | GF |
| Autonomie d'une action | oui | oui, mais seulement sur la fiche du signal ou de la ligne | `reglerPorten().autonomieSetzen` → zwilling_autonomie_setzen | GF |
| Autonomie d'un Ablauf | oui | oui, dans le Steuerpult | `pultPorten().ablauf` → zwilling_ablauf_stufe_setzen | GF, raison obligatoire |
| Règles d'action : délai d'opposition, nombre maximal de gestes, escalade | oui | en partie (niveau d'un signal) | `steuerungRepository` → simulation puis netz_steuerung_anwenden | Leitung du Netz, raison obligatoire |
| Seuils adaptables : bornes du niveau 5 | oui | **non** | `stufe5Porten().setzen` → zwilling_stufe5_setzen | GF |
| Autres seuils du Netz (signal, canal, charge, escalade d'une étape) | oui, versionnés | **non** | netz_*_anwenden | Leitung du Netz |

## 2. Ce qui manque pour quelqu'un qui n'est pas expert
| Manque | Où il est comblé |
|---|---|
| Les réglages sont rangés par paramètre, jamais par but | `zieleListe`, `wegeZumZiel` (P4) |
| La valeur conseillée n'existe que pour la Vertretung et le Soll | `empfohlen`, avec sa raison (P1) |
| La Probe dit « 2 → 3 », jamais l'effet en heures | `reglerWirkung` (P3) |
| Le rejeu serveur (zwilling_hebel_rejeu) couvre 8 délais et compte des cas, pas des heures | M3 |
| « Zurücknehmen » d'une Frist l'efface au lieu de remettre la valeur d'avant | `reglerZurueck` remet la valeur d'avant (P1) |

## 3. Manques dans l'app (P2)
| N° | Manque | Constat |
|---|---|---|
| M1 | Soll d'une condition | La migration 20261213740200 refuse toute condition quand `zwilling:q1_konzept_1213` est allumée (elle l'est en prod) : « Diese Bedingung wird nicht gemessen ». Le serveur ne garde aucune mesure des conditions. Il faut d'abord garder cette mesure, puis accepter un Soll quand elle est fraîche. |
| M2 | Frist pour un client | La table n'admet que firma, projekt et profil. |
| M3 | Rejeu en heures | Il faut les heures derrière chaque cas. Le serveur garde les cas, pas toujours leurs heures ; sinon « Wirkung nicht berechenbar ». |

## 4. Restent fermés
Lohn (visible, jamais réglé ici) ; Lexoffice (toujours un humain) ; Machbarkeit (un humain décide) ; les dates d'un document (on règle l'avance de l'alerte, §4).

## 5. Signature pour C2-PLAN-EINSTELLEN
`src/modules/planspiel1215/host/plan1222/regler/_vertrag.js`, branche c2/plan-regler-1222. Trois réglages au plus par lieu : `reglerFuer(katalog, ort)`.
