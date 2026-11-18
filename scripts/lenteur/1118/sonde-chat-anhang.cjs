// Sonde navigateur (vite dev, ?demo=dispo) : ChatAnhang sous perf:datei_ansicht_merken.
//   node scripts/lenteur/1118/sonde-chat-anhang.cjs http://localhost:5173
// Éteint : la bulle hors écran lit tout de suite (comme avant). Allumé : elle attend d'approcher de l'écran,
// et un second montage ne relit pas (la mémoire tient la pièce).
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:5173';
  const b = await chromium.launch(); let rot = 0;
  for (const an of [false, true]) {
    const p = await b.newPage({ viewport: { width: 900, height: 700 } });
    await p.goto(base + '/?demo=dispo'); await p.waitForTimeout(3500);
    const r = await p.evaluate(async (an) => {
      const rm = await import('/node_modules/.vite/deps/react.js'); const React = rm.createElement ? rm : rm.default;
      const rd = await import('/node_modules/.vite/deps/react-dom_client.js'); const createRoot = rd.createRoot || (rd.default && rd.default.createRoot);
      const flag = await import('/src/data/backendFlag.js'); flag._readFromFuerBank(an ? { 'perf:datei_ansicht_merken': 'an' } : null);
      const st = await import('/src/lib/storage.js'); const gm = await import('/src/lib/dateiGemerkt.js');
      const { default: ChatAnhang } = await import('/src/modules/chat/components/ChatAnhang.jsx');
      const px = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      await st.sSet('file:lent-1', { name: 'a.gif', type: 'image/gif', data: px }); await st.sSet('file:lent-2', { name: 'b.gif', type: 'image/gif', data: px });
      document.body.innerHTML = '<div id="haut"></div><div style="height:4000px"></div><div id="bas"></div>'; window.scrollTo(0, 0);
      const warte = (ms) => new Promise((x) => setTimeout(x, ms));
      const montiere = (id, datei) => { const w = createRoot(document.getElementById(id)); w.render(React.createElement(ChatAnhang, { dateiId: datei, name: datei, tt: (s) => s, onOpen: () => {} })); return w; };
      const bild = (id) => !!document.querySelector('#' + id + ' img');
      const w1 = montiere('haut', 'lent-1'); const w2 = montiere('bas', 'lent-2'); await warte(600);
      const aus = { an: gm.dateiMerkenAn(), haut: bild('haut'), basAvantDefilement: bild('bas'), gardees1: gm._dateiGemerktStand().n };
      document.getElementById('bas').scrollIntoView(); await warte(600);
      aus.basApresDefilement = bild('bas'); aus.gardees2 = gm._dateiGemerktStand().n;
      w1.unmount(); w2.unmount(); await warte(50); const w3 = montiere('bas', 'lent-2'); await warte(400);
      aus.remontage = bild('bas'); aus.gardees3 = gm._dateiGemerktStand().n; w3.unmount();
      return aus;
    }, an);
    const attendu = an ? { an: true, haut: true, basAvantDefilement: false, gardees1: 1, basApresDefilement: true, gardees2: 2, remontage: true, gardees3: 2 }
      : { an: false, haut: true, basAvantDefilement: true, gardees1: 0, basApresDefilement: true, gardees2: 0, remontage: true, gardees3: 0 };
    const ok = JSON.stringify(r) === JSON.stringify(attendu); if (!ok) rot++;
    console.log(an ? 'ALLUMÉ ' : 'ÉTEINT ', ok ? 'VERT' : 'ROUGE', JSON.stringify(r));
    await p.close();
  }
  await b.close(); process.exit(rot ? 1 : 0);
})();
