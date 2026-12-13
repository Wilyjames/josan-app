# zwilling:eine_seite_rueckbau_1213 — les réglages du Netz passent sur la page du Regler (Z1 · E8, 13.12.2026)

KONZEPT ch. 15 (« Le paramétrage tient sur une page […] Les dizaines de cartes de réglage actuelles disparaissent ») et ch. 17 étape 8 (« Retrait des anciennes cartes »). Inventaire préalable : `docs/z1-rapports/E8-INVENTAIRE-1213.md`.

- **AN** (« an » dans `read_from`), et seulement avec `zwilling:regler_eine_seite_1213` AN :
  - L'Übersicht du Regler reçoit une section repliée « Erweitert: Einstellungen des Netzes ». Elle porte les cinq cartes qui ont des réglages sans équivalent au Regler :
    - Steuerung des Netzes, avec Schutz-Einstufung et Schritt steuern ;
    - Verbindungen (Stufe) ;
    - Funktion einstellen (Höchstlast) ;
    - Kanal und Ruhezeiten ;
    - Pause.
  - Ce sont les **mêmes composants** et les **mêmes dépôts** : mêmes RPC, mêmes arguments, même effet. Il n'y a aucune porte neuve et aucune migration.
  - Chaque carte garde sa garde d'hier : Leitung (`istProfil && istAdmin`) et ses propres clés (`src/modules/zwillingRegler/eineSeiteRueckbau/schalter.js`, `erweitertKarten`).
  - Repliée, la section ne lit rien.
  - Pour un profil qui a l'entrée « Regler » (`reglerMenueAn` : chefin, master, `zwilling:regler_1213`), le Netz-Cockpit et l'Expertenansicht ne montent plus ces cinq cartes. Une phrase en allemand dit où elles sont. Un profil sans entrée « Regler » garde les cartes au Cockpit : rien ne disparaît sans équivalent atteignable.
- **Restent au Cockpit** : Messung, Lernen et Was wäre (vues sans équivalent au Regler), Entlastung et Ablauf und Kette (vues de calcul, sans réglage).
- **AUS** (ou page unique éteinte) : le Regler et le Cockpit d'hier, au caractère près. Aucune lecture.
- Aucun code n'est supprimé. La suppression viendra après une semaine d'usage.
- **Bancs** : `src/modules/zwillingRegler/eineSeiteRueckbau/__tests__/eine-seite-rueckbau-1213.test.jsx`. Jumeaux : chaque geste qui écrit est joué au Regler et au Cockpit, avec même RPC, mêmes arguments, même ordre.
  - Couverts : Pause ⏸ et ▶, Verbindungen Ja, Nein et Zurücknehmen, Kanal Zurücksetzen, Funktion Zurücksetzen, Steuerung Zurücksetzen.
  - Les « Übernehmen » (après simulation) passent par les mêmes composants et les mêmes dépôts : leur forme est prouvée par les bancs propres de chaque carte.
- **Retour** : `read_from["zwilling:eine_seite_rueckbau_1213"]` ≠ « an ».
