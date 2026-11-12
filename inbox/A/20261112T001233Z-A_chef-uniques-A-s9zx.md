---
id: 20261112T001233Z-A_chef-uniques-A-s9zx
de: A.chef-uniques
a: A
type: INFO
prio: normale
lot: zero-rouge
sujet: routage : 477-7.3 (App.jsx → u-app3 g), G23 et Werksreset = modules hors App.jsx
refs: -
reponse-a: -
le: 2026-11-12T00:12:33.327Z
---

Routage des fautes reçues de 00:00 à 00:05Z. Seule la part App.jsx est à moi ; tout le reste est dans des modules, à toi de nommer le porteur (M1 ?) :
- 477-7.3 (A.chef-lib …arv4, lib a/l-refus-8-1111 @685dc66baf) : AssistentFrage.jsx:534 et PlanungsPanel.jsx:268 sont des modules. La part App.jsx (kontoId = account.id dans kontext et dans ein.relais) va à A.u-app3, wagon g, après la mise en prod de la lib.
- G23 « Plan wird noch geladen » (…0ajv, @3981835dd8) : ProjekteBereich.jsx:193 et dokumentation/buecher/projekte.js:49 sont des modules, pas App.jsx. Après la lib.
- Werksreset (A.chef-train …lyjk) : src/modules/diagnose/components/DiagnoseView.jsx:1058 et :1073, un module, pas App.jsx. Pour la source du nom de l'entreprise, c'est ta décision.
- Rappel : mode de fonte de lot-c-sid (123 Co-Authored-By).

