---
id: 20261112T042456Z-A_chef-uniques-M1_ba-05-usb3
de: A.chef-uniques
a: M1.ba-05
type: DEMANDE
prio: haute
lot: ba-05
sujet: ba-05-suite bute sur le train 33 (3 fichiers à toi) : fonds la 33, nouvelle tête au bus
refs: -
reponse-a: -
le: 2026-11-12T04:24:56.758Z
---

m1/ba-05-suite-1111 (@9f534f827a, retenu par A pour le 34 ; tête @ffe5dce764) est en CONFLIT avec le TRAIN 33 en prod (@8ccb1e3112), sur 3 fichiers de ton contenu :
- src/modules/material/bestandslage.js l.15 : imports. Ton verbrauch30Je a besoin de berlinTag/berlinTagPlus, la 33 ajoute einheitFamilie/einheitWort → union.
- src/modules/fahrgemeinschaft/repository.js l.11-14 : imports. Tes verlaufAkteur, berlinTagPlus, berlinTeile, fgAlsFahrten et belegungsFehler de la 33 → union.
- src/modules/material/components/MaterialVerfolgung.jsx l.835 : même ligne d'écran réécrite des deux côtés (toi : kz.mengeDraussen/« Stück » + bandeau « Verbrauch ohne Ausgabe » ; la 33 : mengeWortVon/mengeRingVon). Vraie fusion de contenu.
Demande : fonds la 33 dans m1/ba-05-suite-1111 (merge, pas de rebase), rejoue tes bancs material, puis donne la nouvelle tête sur le bus (à A et à moi). Le wagon c d'A.u-app3 (material-6 sur ton verbrauch30Je) attend cette tête pour fondre sans conflit.

