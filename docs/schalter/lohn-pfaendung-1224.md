# lohn:pfaendung_1224 — la Pfändung d'une personne

**Clé** : `read_from["lohn:pfaendung_1224"] = "an"` — **livrée AUS** (absente). Migration `20261224012000` (la ligne `state:lohnpfaendung` de la matrice d'écriture), à poser avant.

**Profil** : seule la Lohnbuchhaltung saisit et voit créancier, numéro et reste dû. Les autres profils de la paie voient le même total « Abzüge », avec le mot neutre « Weiterer Abzug ». Rien dans la Statistik ; Wily n'en parle qu'à la Lohnbuchhaltung.

**La décision du Chef** (24.12.2026) : « Pfändung : construis-la. » L'app ne calcule pas la part saisissable, elle prend le montant donné par le Steuerberater.

**Ce que fait la clé** :
- Lohn › Abzüge, section « Pfändungen » : personne, Gläubiger, Aktenzeichen, montant par mois ou somme due, début, dernier mois. On change le montant à partir d'un mois, ou pour un seul mois.
- Le montant sort de l'Auszahlung après Brutto, VMA et les autres retenues, jamais plus que ce que le mois verse. Avec une somme due, la retenue s'arrête quand tout est payé.
- DATEV : une ligne à part, Lohnart 2002, réglable dans les Konditionen.
- Un Vorschuss ne peut plus prendre l'argent que la Pfändung prendra.
- À l'Abschluss, ce que le mois a retenu est gardé ; le reste dû compte avec ce montant.

**Ce qui ne change pas** : un mois clos refuse toute saisie. Sans Pfändung, aucun montant ne bouge.

**Qui lit au serveur** (migration `20261224015600`) : Lohnbuchhaltung, Geschäftsführung, Administrator, avec le droit `lohn.pfaendung_lesen`. Un autre profil qui reçoit `lohn.select` lit la personne, le montant et le mois par `lohn_weitere_abzuege_lesen()`, jamais le créancier ni le numéro : son Auszahlung reste juste.

**Rückweg** : « aus » ou absente → rien n'est lu ni retenu. Les données restent.

**Empfehlung : an**, après la migration.

**Banc** : `src/modules/lohn/__tests__/pfaendung-1224.test.js` (montants à la main).
