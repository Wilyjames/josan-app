/* „Der Zwilling fragt dich“ auf „Jetzt“ (antwort-app.js). Steht nach ueberblick.js: Der Überblick ersetzt „Jetzt“, und die Zeile gehört in beide. */
{ const alt = pJetzt; pJetzt = () => { const h = alt(), z = ANTWAPP.hinweis(); return z ? h.replace('<div class="fuell"></div>', () => z + '<div class="fuell"></div>') : h; }; }
