# n°1 avec le correctif M5 (m5/t40-aenderung-geste-1114 @c258ad1106) — captures locales, sans staging/prod
Base : e0744362ca + c258ad1106. Données fictives. Tentatives sortantes : 0.
Chemin MA : Team › Für dich › Gesendet › Urlaubsantrag (Urlaub genehmigt).
- AUS : feuille Gesendet identique à aujourd'hui, aucun bouton (390/1440, clair/sombre).
- EIN : « Änderung beantragen » est ATTEIGNABLE (390/1440, clair/sombre). Le geste existe donc enfin sur l'écran du MA.
- Bureau (Abwesenheiten) EIN : texte « Rendu 38 » présent, plus de « · » orphelin (captures aenderung-buero).
Défauts vus : 1 (visuel, EIN seul) — le bouton « ✎ Änderung beantragen » est collé au bord gauche de la carte, sans marge intérieure ni forme de bouton (390 et 1440, clair et sombre) ; en 1440 sombre il déborde de la marge de la carte. Cosmétique, le geste fonctionne ; à corriger côté M5 (marge/padding du bouton dans GesendetBlatt).
