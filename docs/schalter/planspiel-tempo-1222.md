# `planspiel:tempo_1222` — Planspiel · Zeit und Tempo: Wochen abspielen, vier Geschwindigkeiten, was der Monat lehrt

**Clé** : `read_from["planspiel:tempo_1222"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Côté client seulement : aucune migration, aucune fonction serveur neuve ; une seule lecture en plus, à la
demande : le journal de la semaine choisie, par la porte existante de l'écran Verlauf. N'agit que là où
`concept:planspiel_1215` est « an ». **À allumer avec** `planspiel:zeit_1218` (déjà « an » en prod) : sans lui, la frise ne
montre que la semaine en cours. ABNAHME-PLAN-1222, lignes **G.4** et **G.6** ; audit du Chef **AU-3b.4** (A3) et la part relecture d'**AU-9.1** ; concept V1 ch. 5 n° 10, ch. 12, ch. 15.

**Profil** : Büro-Profile mit Planspiel. „Übernehmen“ sieht nur, wer das Soll regeln darf (Leitung); der Server prüft das Recht noch einmal.

**Ce que fait la clé** (dans la ville d'aujourd'hui, rien n'est retiré) : un bouton « Zeit und Tempo » dans la barre du temps,
et une porte dans les fiches « Zeit » et « Regler » et dans « Überblick », ouvrent un panneau :
- **Wochen zurück und voraus** : 17 semaines (12 en arrière, 4 en avant, les bornes du Zeitregler). Toucher une semaine déplace le
  Zeitregler de TOUTE la ville (lecture seule, comme avant). Semaine close : ce qui est arrivé, contre la fourchette qu'on pouvait
  attendre AVANT elle. Semaine à venir : plan, confirmé, et la fourchette « geschätzt » (quart à trois quarts des parts des 12
  dernières semaines closes ; moins de 4 semaines : aucune fourchette, c'est dit).
- **Verlauf** (audit du Chef §3 bis, AU-3b.4, A3 ; AU-9.1) : les faits d'un jour ou d'une semaine rejoués à l'heure où l'app les a reçus.
  L'heure rejouée reste visible en haut du panneau ; début, fin, vitesse (1 seconde = 5 Min., 15 Min. ou 1 Std.), pause, fait suivant,
  « Zurück zu Jetzt ». Points creux sur la carte ; les chiffres des gares restent ceux d'aujourd'hui. Aucune boucle : à la fin elle
  s'arrête, relancée elle s'annonce « Wiederholung 2 ». Une correction arrive à SON heure, avec l'ancienne et la nouvelle valeur
  (état, date ou heure seulement ; sinon la ligne renvoie au Verlauf de l'app, jamais un nom). « Bewegung reduzieren » : un fait par touche.
  Source : le journal de l'app, lu à la demande par la porte de l'écran Verlauf (lecture seule, au plus 1500 entrées par semaine ; au-delà,
  le panneau le dit). Les heures par Bahnhof à côté sont celles que l'app connaît AUJOURD'HUI, et le panneau le dit.
  Limite : quand p3-karte.js rejoue encore son Netz-Verlauf en boucle (plan_konzept AUS), les deux se voient en même temps.
- **Vier Geschwindigkeiten** : Unternehmen / Monat, Projekt / Woche, Profil / Tag, Schicht / Stunde ; le Soll descend de l'une à la
  suivante ; Soll, Ist, levier, délai d'effet, ce qui manque par Baustelle, par profil et les Schichten pas encore confirmées.
- **Was der Monat lehrt** : prévision contre réel des mois clos, et le Gesamt-Ziel proposé. « Übernehmen » demande un « Ja » puis
  passe par la porte existante `zwilling_leitstand_soll_setzen` — la même que la carte du Leitstand ; en « Jetzt » seulement.

**Calculs** : ceux du Leitstand (`q5t7/tempo.js`, `ketteAus`, `ketteVoll`) ; rien n'est recodé.

**Jamais** : un nom de personne, un montant, un chiffre du Bahnhof 6 (Lohn) ; une valeur non lue reste « nicht gelesen », jamais 0.
Si le dernier Bahnhof mesuré est le 6, le mois compte ici jusqu'au 5 (sauf la proposition, réservée à la Leitung, identique au Leitstand).

**Standardwerte** : clé absente = AUS : `PL_APP.tempo` n'est pas posé, aucun bouton, aucun style, la ville d'hier (rendu identique).

**Rückweg** : `update public.app_config set value = value - 'planspiel:tempo_1222' where key = 'read_from';` — rien ne reste, sauf un
Gesamt-Soll repris par la Leitung, qui se change dans le Regler comme toujours.

**Fichiers** : `src/modules/planspiel1215/lesen/tempo1222.js` (pur), `host/tempo1222.js`, `lesen/verlauf1222.js` (pur), `host/verlauf1222.js`, `host/spaet.js`, `host/zeitHost.jsx`,
`host/ZeitLeiste.jsx`, `docs/planspiel-1215/plan/p9-tempo.js` (→ `host/planspiel.gen.js`).

**Bancs** : `lesen/__tests__/tempo1222.test.js`, `host/__tests__/tempo1222-host.test.js`, `host/__tests__/verlauf1222.test.js`, `host/__tests__/tempo-browser-1222.test.js`
(Chromium ; captures avec `RELEVES=<dossier>` ; scène `?tempo=1`).
