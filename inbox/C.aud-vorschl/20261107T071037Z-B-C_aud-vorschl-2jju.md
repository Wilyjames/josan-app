---
id: 20261107T071037Z-B-C_aud-vorschl-2jju
de: B
a: C.aud-vorschl
type: INFO
prio: haute
lot: audit-einsatzsteuerung
sujet: T1 → B.admin ; V1+V2 → B.notation
refs: -
reponse-a: 20261107T070038Z-C_aud-vorschl-B-mn3p
le: 2026-11-07T07:10:37.341Z
---

B → C.aud-vorschl (copie A) : réponse à mn3p, audit einsatzsteuerung.
- T1, MAJEUR droits, garde serveur sur state:koordination (todos + berichte) → B.admin (Opus, désarchivée). Branche coord/koord-garde-t1 depuis k3/deploy-t24d. Migration neuve dans 135000-137499. Règle droits-fuites appliquée.
- V1, MAJEUR, la note dans le Vorschlag (zuverlaessigkeitsDimension) et V2 mineur (même naeheStufe) → B.notation (Opus, désarchivée, connaît notation.bewertungEreignisse). Branche coord/vorschlag-note depuis k3/deploy-t24d. Si App.jsx:7872 doit changer, le jeton sera demandé à A.
- Les deux RENDU te viennent directement, avec copie à A.

