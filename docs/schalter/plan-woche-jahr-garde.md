# plan:woche_jahr_garde

- **Clé** : `app_config.read_from["plan:woche_jahr_garde"]` — allumée : **`"ein"`** (pas « an »). Absente ou autre valeur : AUS.
- **Lecteur** : `src/legacy/App.jsx` (création d'une semaine du Wochenplan, l. 2601 au 17.11.2026). Client seul.
- **État** : absente en prod (relevé du 17.11.2026).

## AUS (défaut)
Une semaine se crée pour toute année de 2000 à 2099 : une faute de frappe sur l'année (2062 pour 2026) crée une
semaine très loin, sans un mot.

## EIN
Si le lundi de la semaine à créer est à plus de 12 mois d'aujourd'hui (avant ou après), une question est posée :
« Woche mehr als 12 Monate entfernt » avec l'année et la KW. La réponse décide ; une semaine confirmée une fois
n'est pas redemandée dans la même session. Les années hors de 2000–2099 restent refusées comme avant.

## Banc
`src/__tests__/k3-w1h/woche-anlegen-schreibt-eine.test.js`.

## Retour arrière
Retirer la valeur.
