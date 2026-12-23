# C2-ROLLEN16 · 16 profils × tous les écrans (COMPTE 2, 23.12.2026)

Base `reprise/c2-h96h-1223` @ c0a636e28fb, branche `c2/rollen16-1223`. Aucun droit changé par moi : tout ce qui suit est une proposition pour COORD2 et RECHTE.

## Comment c'est mesuré
- App montée (vrai build), base inventée avec toutes les migrations et la RLS, clés de `CLES-PROD-1223-H96.tsv`, **droits de la production** (`supabase/baseline/rollenrechte-produktion.json`, relevé du 22.11.). Ce relevé diffère du standard des migrations sur 57 droits : un tour avec le seul standard aurait mesuré un autre monde.
- **À confirmer par RECHTE** : le relevé a un mois. Toute ligne changée depuis se voit chez lui.
- Scripts : `scripts/c2-rollen16/` — `rundgang.mjs` (chaque écran, chaque onglet), `klicks.mjs` (chaque bouton), `kv-urteil.mjs` (l'écran dit oui, le serveur dit non), `rechte-abgleich.mjs`.

## Table 1 · les sept profils du bureau
« Serveur » = le droit que la fonction ou la table exige vraiment. État : ✅ présent, ❌ manque, ⚠️ donné mais sans effet.

| # | Profil | Travail à faire | Écran | Droit | État | Proposition |
|---|---|---|---|---|---|---|
| 1 | Einsatzleitung | planifier, envoyer le plan, confirmer pour quelqu'un | plan, unbest, wa | schreiben.plan, bestaetigung, sonder.wa_bestaetigen | ✅ | rien |
| 2 | Einsatzleitung | décider krank et Tausch | antr | sonder.antrag_krank, antrag_tausch | ✅ | rien |
| 3 | Einsatzleitung | attribuer un véhicule | fzzuord | schreiben.fuhrpark | ✅ dans l'app ; ❌ `fuhrpark.write` (tables) | donner `fuhrpark.write` |
| 4 | Einsatzleitung | noter le coût d'un événement de véhicule | fzereignis, fzadac | `fuhrpark.kosten.write` | ❌ | ne pas donner ; l'app ne propose plus le montant |
| 5 | Einsatzleitung | corriger la Zuordnung d'un LN | pas d'écran `ln` | schreiben.ln donné, `ln.bearbeiten` manque | ⚠️ | laisser : c'est le travail du LN-Management |
| 6 | Einsatzleitung | accepter une Tankanfrage | pas d'écran `fuel` | schreiben.kraftstoff donné, `kraftstoff.bearbeiten` manque | ⚠️ | laisser : c'est le travail du Kraftstoff |
| 7 | Einsatzleitung | fiche d'un Mitarbeiter | stamm | schreiben.verwaltung donné, `mitarbeiter.write` manque | ❌ | lecture seule (déjà décidé : « voir les Stammdaten ») ; l'app cache l'écriture |
| 8 | Einsatzleitung | PSA remis | pas d'écran | schreiben.verwaltung donné, `psa.write` manque | ⚠️ | laisser : Verwaltung |
| 9 | Verwaltung | Akte, Nachweise, Schulungen, PSA, Urlaub | dokumente, schulungen, psakleidung, urlaubverw | schreiben.verwaltung et serveur | ✅ | rien |
| 10 | Verwaltung | inviter un Mitarbeiter | stamm | sonder.mitarbeiter_einladen | ✅ | rien |
| 11 | Verwaltung | assurance et coûts des véhicules | fzversicherung, fzkosten | `fuhrpark.kosten.write` présent, `schreiben.fuhrpark` manque | ❌ écrans en lecture seule | lecture gardée ; l'écran dit qui peut changer (Fuhrpark) |
| 12 | LN-Management | LN : contrôler, attribuer, envoyer | ln, projekte | schreiben.ln, `ln.bearbeiten`, sonder.ln_mail_senden | ✅ | rien |
| 13 | LN-Management | voir le plan de la semaine | plan | `planbar_medizinisch` refuse (403 à chaque ouverture) | ❌ | ne pas donner (santé) ; l'app n'envoie plus la demande |
| 14 | Materialwirtschaft | Bestand, sortie, retour, contrôle | material, matverfolgung | schreiben.material, `material.status`, `material.katalog.write` | ✅ | rien |
| 15 | Materialwirtschaft | déposer un fichier | postfach | schreiben.dateien manque, `dateien.write` présent | ❌ | donner `schreiben.dateien` (bons de livraison) |
| 16 | Teamleiter | tâches, buts, décisions, urgences | koord, todosall, ziele, entscheidungen | schreiben.ziele, entscheidung, kette | ✅ | rien |
| 17 | Teamleiter | Lohn : libérer, exporter, Bürostunden | lohn, lohnauto, lohnmonat | schreiben.lohn, buero, lohn_export donnés ; `lohn.write` et la lecture manquent | ❌ 13 clés refusées | ne pas ouvrir la paie ; retirer les trois droits sans effet, ou les laisser : l'app se met en lecture dans les deux cas |
| 18 | Teamleiter | rentabilité par Baustelle | rentab | `personalkosten.select` manque (403) | ❌ | donner `personalkosten.select` : somme par Baustelle seulement, aucun montant par personne |
| 19 | Teamleiter | clôture du mois | monat | schreiben.abschluss donné, lecture refusée | ❌ | retirer : c'est le Lohn et la Geschäftsführung |
| 20 | Geschäftsführung | Unterkunft | aucun au menu | `ansicht.unterkunft` manque | ❌ | donner `ansicht.unterkunft` (déjà décidé : lecture ouverte ; schreiben.unterkunft est déjà là) |
| 21 | Geschäftsführung | attribuer un LN | ln | `ln.bearbeiten` manque | ❌ | donner |
| 22 | Geschäftsführung | attribuer une dépense à une Baustelle | statzuord | `kosten.zuordnen`, `kosten.write` manquent | ❌ | donner les deux |
| 23 | Geschäftsführung | véhicules et leurs coûts | fzliste, fzkosten | `fuhrpark.write`, `fuhrpark.kosten.write` manquent | ❌ coût refusé | donner les deux |
| 24 | Geschäftsführung | Nachweise, Schulungen, Urlaubskonto | dokumente, schulungen, urlaubverw | `dokumente.write`, `schulungen.write`, `nachweise.write`, `urlaub.write`, `personal.write` manquent | ❌ côté tables ; l'app écrit aujourd'hui ailleurs, donc pas de refus visible | donner, pour que rien ne tombe quand les tables prennent la main |
| 25 | Geschäftsführung | décider les autres Anträge | antr | `antraege.sonstige.write` manque (aussi Teamleiter) | ❌ côté tables | donner aux deux : ils ont sonder.antrag_sonstige |
| 26 | Administrator | tout | tous | complet | ✅ | rien |

## Défauts dans l'app (à corriger par moi)
| # | Profil | Écran | Défaut | État |
|---|---|---|---|---|
| D1 | Teamleiter | Lohn | boutons offerts, serveur refuse les 13 clés | en cours |
| D2 | LN-Management | start, plan | 403 `planbar_medizinisch` | en cours |
| D3 | Teamleiter | rentab | 403 `lohnkosten_je_baustelle` | en cours |
| D4 | Verwaltung, Einsatzleitung | fuhrpark | « kannst aber nichts ändern », sans dire qui peut | en cours |
| D5 | Einsatzleitung, Teamleiter, Verwaltung | stamm | « Diese Ansicht ist für dein Profil nicht freigegeben » au milieu de l'écran | en cours |
| D6 | tous sauf direction et Einsatzleitung | tagesbericht | 403 `netz_cockpit_teil` si le profil ne porte aucune fonction (au banc ; en production à vérifier) | à voir |

Pas encore fait : 390 pour tous, les neuf autres profils, chaque bouton pressé. Aucun écran vide sans raison trouvé à 1440 chez Einsatzleitung, Verwaltung, LN, Material, Teamleiter.
