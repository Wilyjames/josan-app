# ✅ Recette Josan — Phase 1 (migration vers Vite)

**But :** vérifier que la version Vite fait **tout** comme la v15_1, sans rien perdre.
**Méthode :** clique **« Demo laden »** sur l'écran de connexion (ça charge des scénarios complets pour chaque rôle), puis coche ci-dessous. Pour la partie Excel, utilise ton **vrai** fichier `Einsatzplanung_2026_AugSep`.

Coche `[x]` quand c'est bon. Si un point cloche, note-le et dis-le-moi.

---

## A. Connexion & rôles
- [ ] L'écran de login navy/or s'affiche
- [ ] Connexion **Master** (PIN **2026**) → accès total
- [ ] Bouton **« Demo laden »** charge un jeu de données complet
- [ ] PINs démo des rôles (1111–7777) fonctionnent
- [ ] Chaque rôle (Mitarbeiter · Disposition · Einsatzleiter · Controlling · Chefin) ne voit que ce qu'il doit (accès minimal)
- [ ] Déconnexion / changement de rôle OK

## B. 6 langues (DE · FR · EN · TR · PL · RO)
- [ ] Sélecteur de langue en bas de la barre latérale
- [ ] Bascule DE → FR → EN → TR → PL → RO : les textes changent partout
- [ ] Côté Mitarbeiter : changement de langue par drapeaux
- [ ] Une notification arrive au Mitarbeiter dans **sa** langue

## C. MaPlan (côté Mitarbeiter)
- [ ] Plan de la semaine **sans jours vides** (jours libres regroupés à part)
- [ ] Anniversaire : saisie de la date → bannière + message auto
- [ ] Startpunkt & téléphone modifiables → répercutés dans les Stammdaten
- [ ] Confirmer le plan · signaler une absence / un problème

## D. Planung (Disposition / Einsatzleiter)
- [ ] Créer / éditer une semaine · ajouter une Baustelle
- [ ] « Gemeldet als » / « Abgerechnet als » · Funktion · ⭐ Sakra · 🚗 auto
- [ ] Treffpunkt · Ansprechpartner · statut · Kritisch
- [ ] Liste « frei » (collaborateurs libres, tri équitable au moins d'heures)

## E. WhatsApp-Export
- [ ] Export par Mitarbeiter **et** par semaine
- [ ] En-tête `KW`, Wochenüberblick, un bloc par jour (🏗 🕒 🧾 📍 ➡️ 👤 ⭐ 👥 🧰), pied de page
- [ ] Les noms viennent bien de la colonne « Abgerechnet als »

## F. LN (Leistungsnachweise)
- [ ] Statut librement choisi par chantier (fehlt / hochgeladen / digital / per WhatsApp / geprüft / abgelehnt)
- [ ] « per WhatsApp erhalten » · notification au MA quand accepté/refusé
- [ ] Bouton « Sakra anschreiben » (sans Sakra → toute l'équipe)

## G. Controlling / Geld (« tout part du Baustelle »)
- [ ] Upload du Rechnungsausgang (base muette dans les Stammdaten)
- [ ] Attribution auto / semi (n° posé sur un chantier) / manuelle (n° + montant + période)
- [ ] 3 volets par chantier : **Entrées | Sorties | Kosten** → bénéfice jour / semaine / chantier / mois

## H. Kraftstoff · Material · Lohn
- [ ] Kraftstoff : calcul automatique des distances (OpenStreetMap) — nécessite internet
- [ ] Material : semaine · Bestand · radar des retours
- [ ] Lohn : fiches de paie · taux horaires · vue par mois

## I. Statuts & bilans
- [ ] Statuts du Kasten : Erfolgreich / Ausfallschicht (bezahlt·unbezahlt) / Storniert / Problem
- [ ] Storniert, unbezahlt et « ausfall offen » ne comptent **pas** dans la Wochenbilanz ni le Verlauf
- [ ] Cockpit : KPIs · Warnungen & Konflikte · Wochen-Abschluss

## J. ⭐ Excel — LE CONTRAT À NE JAMAIS CASSER
- [ ] **Importer** ton fichier `Einsatzplanung_2026_AugSep` réel → les semaines se chargent correctement
- [ ] **Exporter** → le fichier `.xlsx` se télécharge
- [ ] **Aller-retour** : réimporter l'export → tout reste cohérent (noms, heures, marqueurs)

## K. Confort & design
- [ ] Thème clair / sombre · taille du texte
- [ ] Mitteilungen 2.0 : recherche · filtres · séparateurs de jour
- [ ] Design premium intact (popups héros, navy/or)

---

### Résultat
- [ ] **Tout est bon** → Phase 1 terminée, on peut passer à la Phase 2 (vraie base de données).
- [ ] Points à corriger : _(les noter ici)_
