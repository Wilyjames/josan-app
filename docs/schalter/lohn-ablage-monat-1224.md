# lohn:ablage_monat_1224 — le dépôt des bulletins propose le mois qui vient d'être fermé

**Clé** : `read_from["lohn:ablage_monat_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : Lohnbuchhaltung, Geschäftsführung, qui déposent les bulletins de paie (« Lohnabrechnung hochladen »). Aucun droit changé.

**Le défaut** (ABNAHME-3) : novembre vient d'être fermé en décembre, et le champ « Monat » reste sur décembre. Le bulletin de novembre part sous décembre, et la personne reçoit « Deine Lohnabrechnung ist da » avec le mauvais mois.

**Ce que fait la clé** : à l'ouverture, si le mois d'avant est fermé et le mois en cours encore ouvert, le champ propose le mois d'avant. Le mois se change à la main comme avant, et un mois déjà choisi n'est pas touché.

**Ce qui ne change pas** : les bulletins déjà déposés, la liste, le message envoyé. Si l'état des mois ne se lit pas, le champ reste sur le mois en cours.

**Rückweg** : « aus » ou absente → le mois en cours, comme hier.

**Empfehlung: an**

**Banc** : `src/modules/lohn/__tests__/ablage-monat-1224.test.js`.
