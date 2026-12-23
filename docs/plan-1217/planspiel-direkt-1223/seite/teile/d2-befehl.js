/* ---------- Befehle ---------- */
function profil(p) { S.profil = p; S.tour = null; S.live = null; S.auto = 0; S.folgen = 0; S.nah = 0; S.einst = ''; S.ding = ''; const f = (PROFIL.find(x => x[0] === p) || [])[2]; S.modus = 0; S.zoom = 1; S.px = S.py = 0; S.voll = 0; S.merk = null; if (f && FALLE(f)) fallSetzen(f, null); else { const l = faelle(); if (l.length) fallSetzen(l[0].id, null); else { S.haus = ''; S.spielt = false; } } kopf(); malen({ alles: true, oben: true }); }
const lageOhne = () => { const w = $('szene').clientWidth, h = $('szene').clientHeight, kl = w < 620; S.scale = Math.min(w / (kl ? 2260 : 2470), (h - (kl ? 128 : 160)) / 1225) * S.zoom; };
function flug(o, z) { S.haus = ''; S.zoom = z; if (!S.ruhig) { $('welt').classList.add('flug'); $('schilder').classList.add('weg'); } lageOhne(); S.px = (1300 - o.x) * S.scale; S.py = (752 - o.y) * S.scale; malen({ alles: true }); lage(); setTimeout(() => { $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); akteure(); }, S.ruhig ? 0 : 580); }
/* Übernehmen: nehmen.js (Vorschlag, Prüfung vor dem Ja, Anfrage, Antwort, Ausführung, Zurücknehmen) */
const uebernehmen = () => NEHMEN.oeffnen();
