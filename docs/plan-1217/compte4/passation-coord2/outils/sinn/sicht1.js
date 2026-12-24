async () => { const w = ms => new Promise(r => setTimeout(r, ms)); profil('gf'); for (let i = 0; i < 300 && !MOTV.fertig; i++) await w(100); act('motor:3'); await w(900); return S.profil; }
