# zwilling:warum_stau_1223 — Warum geht es nicht weiter? (23.12.2026)

**Clé** : `read_from["zwilling:warum_stau_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223142000.

**Pourquoi** : ordre du Chef du 23.12.2026, « pourquoi est-ce que ça ne va pas plus loin ? ».

## Ce que fait la clé AN
- **Écran** : une carte en haut de la « Zwilling-Steuerung » : les causes rangées par nombre, chacune avec la personne et, quand un écran peut la régler, un bouton. Geschäftsführung et Administrator seulement.
- **Serveur** : un relevé par jour (`zwilling_stau_tage`, des nombres seulement), et une seule cloche par jour à la Geschäftsführung, à partir de 7 h ; retirée quand plus rien n'est arrêté.
- Des nombres, le titre des Ereignisse signalés et le nom des personnes qui portent le profil. Aucun texte de message, aucun motif, rien de la paie.

**Rückweg** : « aus » ou absente → comme hier. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-blockaden-1223/`, `src/lib/vernetzung/__tests__/pflege-1223.test.jsx`, `src/modules/zwillingRegler/stau/__tests__/`.
