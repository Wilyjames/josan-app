# fix:planspiel_einstellen_erhalten_1219 — Planspiel · Einstellen : die geöffnete Zeile bleibt offen, wenn die Fiche neu gezeichnet wird

**Clé** : `read_from["fix:planspiel_einstellen_erhalten_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/planspiel1215/host/einstellen/erhalten1219.js` (`o5Erhalten`, `o5Gemerkt`), appelée par
`planspiel1215/host/appDaten.jsx` (`einstellenMontieren` : la ligne qui démonte et la ligne qui monte, complétées ; nombre de lignes inchangé).
Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie.

**Relevé** (ROUGES 19.12, app-pruefen 1440 sur l'essai 1872d2782d, tournée instrumentée) : app-pruefung ④ « sans fiche » — un clic sur une
ligne de l'onglet « Einstellen » ne l'ouvrait pas, même après 10 s ; le bouton cliqué n'était plus dans la page, un 2e clic ouvrait.
Ce n'est PAS une lenteur : ouvrir une ligne prend 56 ms (médiane, 207 lignes), revenir à la liste 65 ms.
Cause : la fiche de la ville (planspiel.gen.js, `zeichnen`) refait son innerHTML à chaque redessin et rappelle `einstellenMontieren`,
qui démontait la racine React → la ligne ouverte, la valeur choisie et le Grund tapé étaient perdus.

**AN** : même élément (même id) et l'ancien bloc n'est plus dans la page → son nœud est remis à la place du nouveau et rendu dans la
même racine : la ligne ouverte, la valeur, le Grund et la Probe restent. Autre élément, « Nur lesen » (Zeitregler hors « Jetzt »),
pas de conteneur → comme avant (démontage, nouvelle racine).

**Profil** : Büro-Profile mit Planspiel (Chefin, Master) — eine geöffnete Einstellung springt nicht mehr von selbst zur Liste zurück.

**Rückweg** : clé absente ou ≠ "an" → démontage et nouvelle racine à chaque redessin, le montage d'avant à l'octet.

**Banc** : `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-erhalten-1219-browser.test.jsx`.
