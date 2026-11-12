# Train 34 — relecture droits et AUS des fichiers qui RETIRENT un droit (A.mig, 12.11.2026)

Base : PG16, prod 33a (FIGÉ-4 + 429600/429305/429310) + les 22 de la file du 34 dans l'ordre numérique. Rejeu : diff = 0.

| Fichier | Ce qu'il retire (si EIN) | AUS = aujourd'hui ? | Vérifié |
|---|---|---|---|
| 429200 mitarbeiter_delete_zu | tout DELETE REST sur mitarbeiter (policy RESTRICTIVE, TO authenticated) | oui : la fonction est fausse sans la clé, et la restrictive vaut true | lecture : aucun chemin légitime en src/ ni en SQL ; les DEFINER ne sont pas vus par la policy ; rollback écrit |
| 429520 werksreset nur_sonderrecht | Werksreset à la GF (config.write → sonder.werksreset, admin seul) | oui : la branche else = config.write mot pour mot | greffe marquée, rejouable ; sonder.werksreset = administrator seul dans role_permissions |
| 429840 Tausch nur Entscheider | décider un Tausch sans sonder.antrag_tausch (Lohn, Verwaltung) | oui : return new en 1re ligne | essai-429840-tausch.sql : AUS passe ; EIN sans droit → 42501 ; retrait, Vorschuss et « nein » du collègue passent |
| 429942 Monatsabschluss garde | rouvrir sans motif ni trace, effacer verlauf ou clé | oui : sortie avant toute lecture | essai-429942-garde.sql : clôture tracée (event_log, sans montant) ; réouverture sans motif → 42501 ; avec motif → passe et tracée ; DELETE → 42501. Greffe trg_05 : v_g calculé dans le declare ; value text = signature text ; le déclencheur passe en AUS |

Aucune migration n'allume un interrupteur. Aucun GRANT ni policy existante n'est réécrit.

## Contrôle d'ensemble des 22 (12.11 ~08:05Z), pose à blanc q34 contre la prod 33a p33a
- **Données de droits** : app_config, role_permissions, rechte_katalog, plan_spalten_rechte, app_state_eigen_spec et app_state_lese_regel sont identiques. Aucun interrupteur n'est allumé.
- **app_state_ma_schreibregel** : seule state:material.teile.bewegungen change (429300 ③). Sa branche `aus` est égale, octet pour octet, à l'ancienne règle, et le reste de la ligne est identique.
- **app_state_teilrecht** : seule state:fuelreq|dateien change (429440, qui ajoute doppelVersuche et doppelFreigaben).
- **Les 12 fonctions d'interrupteur neuves** répondent f, donc AUS.
- **ACL** : aucune fonction neuve ou réécrite n'est exécutable par anon.
- **Policies neuves** : uniquement RESTRICTIVE (429200, et 429700 sur schicht- et wochen_bestaetigungen).
- **Sans interrupteur** : 418400, 429430, 429440.
  - ~~418400 OUI~~ → **NON (corrigé 12.11 ~08:00Z)** : c'est une redéfinition complète de d5_regeln_pruefen sans interrupteur. Elle accepte l'archive pour TOUS les enfants. A avait demandé un AUS (06:27Z). Elle fait doublon avec 429420 : en ordre numérique, elle rend l'interrupteur de 429420 mort.
  - 429440 : élargissement seul, ni paie ni retrait. Risque résiduel nommé : un Postfach peut « consommer » une Freigabe avec une id de Beleg étrangère, ce qui ne déplace pas d'argent. OUI.
  - **429430 : NON en l'état.** Il laisse confirmer une retenue sur salaire dans le mois suivant ouvert, alors que le serveur la refuse aujourd'hui. Il CHANGE donc un calcul de paie, et le PROTOCOLE §5 l'impose derrière un interrupteur AUS. Je n'ai trouvé aucune décision des 35 qui l'en dispense. Correction : la greffe ① n'agit que sous read_from["lohn.abzug_folgemonat"] = "ein". ② (le texte du refus) peut rester sans interrupteur.
- **Pas encore relus ligne à ligne** (seulement le contrôle mécanique ci-dessus) : 429000, 429100, 429300, 429320, 429400, 429410, 429420, 429500, 429530, 429700, 429810, 429820, 429850, 429880, 429944, 431000.

## Relus ligne à ligne (12.11 ~08:00Z)
| fichier | verdict | note |
|---|---|---|
| 429000 clé immuable | OUI | AUS mot pour mot ; trigger INVOKER sur current_user='authenticated' (les DEFINER et service_role passent) |
| 429100 Vorschuss nicht selbst | OUI | en AUS, toutes les branches greffées sont neutres (v_selbst=false) ; à croiser avec 429940 (même fonction) |
| 429300 ②③④ | OUI | ② art inerte tant qu'aucune règle ne la nomme ; ③ aus = ancienne règle ; ④ porte josan.material_tuer posée autour de la seule écriture |
| 429320 Rückgabe pièce entière | OUI | v_art, v_menge et v_rest existent ; en AUS, coalesce false |
| 429400 Beleg-Geldfelder | OUI | appel greffé après l'exception Kraftstoff/Lohn et la lecture alt/neu ; en AUS, retour en 1re ligne ; restreint MA seul |
| 429410 MA doppel lesen | OUI | élargissement de lecture MA, derrière AUS ; champs nominatifs exclus |
| 429420 R-F2 archiv | OUI | AUS ; 3 parties seulement ; **un seul des deux, 418400 ou 429420** |
| 429500 lesbar ohne else | OUI | AUS : l'urteil rend null, le coalesce retombe sur le true d'aujourd'hui ; ACL de lesbar inchangée. Remarque : une lecture d'app_config de plus par ligne qui atteint le « else » (coût, pas droit) |
| 429530 lohn_ma_uuid | OUI | AUS : le filtre vaut vrai, résultat mot pour mot ; EIN change le pont maId→fiche (paie) : derrière AUS, conforme au §5 |
| 429700 AD-5 stellvertretend | OUI | 4 policies RESTRICTIVE, true en AUS ; authorize et ist_eigener_name exécutables par authenticated |
| 429810 nachweis mois clos | OUI | en AUS, return new en 1re ligne |
| 429820 listes mois clos | OUI | en AUS, return new ; remarque : buero_kv_monat_geschlossen et lohnmonat_geschlossen_ab sont exécutables par authenticated (statut de clôture seul, sans montant, même classe que lohnmonat_geschlossen) |
| 429850 E8 antraege form | OUI | en AUS, return new en 1re ligne ; il ne juge que la forme |
| 429880 G38 une fiche un compte | OUI | AUS muet (trigger et greffe) ; ACL de profil_akte_belegt inchangée (déjà fermée) |
| 429944 clé d'abord | OUI | AUS : not false, résultat de prod ; lohnmonat_geschlossen appelée comme authenticated : passe |
| 431000 team_buendel_lesen | OUI | INVOKER, liste fermée de portes de lecture : aucun droit nouveau |

**Bilan de la file du 34 (22 fichiers).** 20 OUI. 2 NON : 429430 (paie sans AUS) et 418400 (sans AUS, doublon de 429420 ; un seul des deux entre). 429310 est déjà en prod. À refaire sur les hashes du FIGÉ du 34.
