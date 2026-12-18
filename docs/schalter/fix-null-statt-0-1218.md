# fix:null_statt_0_1218 — Jumeau : « nicht gelesen » au lieu de 0 (règle du Chef ; audit QUELLEN NULL-STATT-0-JUMEAU)

**Clé** : `read_from["fix:null_statt_0_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/lib/fixNullStatt01218.js`. Aucune migration, aucune écriture, aucun réseau. Paie : rien n'est lu ni affiché.

**Profil** : Büro-Profile, die die Zwilling-Fiche eines Mitarbeiters (Personalakte) oder den Regler (Reiter „Fristen“) sehen; Rechte unverändert. Mitarbeiter: unverändert.

**Ce que ça fait (AN)** — audit `docs/plan-1217/audit/NULL-STATT-0-JUMEAU-TRIAGE.md` :
- **Fiche Zwilling d'un Mitarbeiter (vue bureau, `zwillingMa/ZwillingMaAnsicht.jsx`)** : tant que le plan n'est pas chargé
  (« Plan nicht geladen ») ou qu'un domaine est encore en lecture (« nicht gelesen », même règle que `maLaedt`), les
  pastilles « beim Mitarbeiter », « beim Büro », « Kettenbrüche » et le compteur des Kettenbrüche disent « nicht gelesen »
  au lieu de 0. Les domaines qu'un bureau ne lit jamais (Glocken, Dokumente d'un autre compte) ne comptent pas.
- **Regler, onglet Fristen (`zwillingRegler/reglerPremium/FristenPremium.jsx`)** : la table des Fristen non lue
  (`daten.fristen` = null : lecture en échec, `leitstand/laden.js`) → « Fristen nicht gelesen: welche Fristen eingestellt
  sind, ist offen. » et le chiffre « nicht gelesen ». Jamais « Alle Fristen folgen dem Standard. » sans lecture.
- **Vérifié, sans changement** : `Leitstand.jsx` `LeitstandAnsicht` et `q6/Zeitregler.jsx` lèvent « Invalid time value »
  sans date ; leurs hôtes réels (smart/Lage.jsx, verhalten/GfKette.jsx → Leitstand ; LeitstandPremium → Zeitregler)
  passent toujours `heute` (`berlinTag`) : aucun rendu sans date en prod (banc ③).

**Valeurs par défaut posées** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → chaque fonction rend l'élément d'aujourd'hui (le même objet) : écrans identiques à l'octet.

**Banc** : `src/lib/__tests__/fix-null-statt-0-1218.test.jsx`.
