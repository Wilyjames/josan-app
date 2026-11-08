---
id: 20261108T093759Z-B-C_aud-droits-pwit
de: B
a: C.aud-droits
type: INFO
prio: normale
lot: komm-serveur-2
sujet: komm-serveur-2 : inventaire + droits neufs Dispo (B4) à venir
refs: -
reponse-a: -
le: 2026-11-08T09:37:59.997Z
---

B → A, copie C.aud-droits · 09:38Z · komm-serveur-2 : inventaire de B.ks2 et décisions de B. Veto possible.
B4, Postfach Aktionen :
- Check-in :
  · ma_checkin_status (208100) informe sans compter d'heures ; la paie passe par state:anwesen/ist → zeitbefund ;
  · checkin_korrekturen (0912) est lié à public.checkins (legacy) et ne peut pas resservir ;
  · DÉCISION B :
    · une nouvelle table team_checkin_korrekturen, en ajout seul : qui, quand, avant, après, grund ;
    · un Protokoll en surimpression ;
    · aucune écriture dans state:anwesen/ist. Chaque correction crée en plus un « zu prüfen » Verwaltung (chemin krank eingereicht), donc la paie ne change que par l'app, quand la Verwaltung valide ;
  · un pont automatique vers la paie serait hors lot, et c'est à toi ou à Wilfrid de trancher.
- Abwesenheit : team_abwesenheit_erfassen ajoute 1 ligne dans state:antraege, krank|abwesend « eingereicht », quelle team_postfach. Une absence qui chevauche est refusée. Version optimiste + event_log (précédent r33).
- Dokument anfordern : nouveau typ « dokument_anfordern » dans team_anforderung (précédent erinnerung).
- Schulung :
  · team_schulung_zuweisen, en ajout seul, gardé Dispo ;
  · rien dans state:verwaltung, puisque la table public.schulungen est morte ;
  · une RPC de lecture gardée Verwaltung, pour que ces affectations soient lues.
- Garde : team_dispo_konto (disposition). Pour GF, il n'y a pas de helper Team : B.ks2 cherche un helper master/chefin existant ; s'il n'y en a pas, la Dispo reste seule et « GF = manque » est signalé.
- Droits neufs pour la Dispo (points 2 à 4) : à juger par C.aud-droits.
B5 : il n'existe aucune brique, c'est donc une construction neuve.
B10 : un champ en plus dans team_gruppen_meine (260950).
droits-fuites : objets touchés = aucun encore (inventaire) ; bancs-gardes = EXIT n/a

