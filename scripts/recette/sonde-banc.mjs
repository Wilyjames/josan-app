// ============================================================
//  LAUF 4 · APRÈS — BANC DE LA SONDE du kit de recette (scripts/recette/sonde.mjs).
//  Pages d'essai locales (page.setContent : aucun serveur, aucun réseau), contexte TACTILE 390×844.
//  Il prouve que la sonde :
//    T1  ne rend pas rouge une cible rognée par un ancêtre qui défile (#msgs) et qu'on peut y ramener
//        (T1 : son centre sort de #msgs ; T1b : seule sa zone de toucher ±22 en sort) ;
//    T2  IGNORE (avec son motif) une cible rognée qui ne peut pas entrer (overflow:clip, sans défilement) ;
//    T3  garde ROUGES les vraies petites cibles (30×30, texte sans zone de toucher) et une zone couverte ;
//    T4  garde VERTES une cible dont la zone ::after (transform compris) fait 44 et une cible de 48×48 ;
//    M1  MUTANT : sans la règle des ancêtres qui défilent, le faux rouge de T1 REVIENT (le banc l'exige).
//  Usage : node scripts/recette/sonde-banc.mjs   → code 0 = tout tenu, 1 sinon.
// ============================================================
import { chromium } from "playwright";
import { SONDE } from "./sonde.mjs";

const PAGE = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>
body{margin:0;font:14px sans-serif}
.z{position:relative;display:inline-block;font-size:12px}
.z::after{content:"";position:absolute;left:50%;top:50%;width:61px;height:44px;transform:translate(-50%,-50%)}
.m{position:relative;display:inline-block;width:28px;height:24px;border:0;padding:0}
.m::after{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%)}
#msgs{position:absolute;left:0;right:0;top:100px;height:200px;overflow:auto}
#comp{position:absolute;left:0;right:0;top:300px;height:60px;display:flex;justify-content:flex-end}
#comp button{width:390px;height:60px}
#clip{position:absolute;left:0;right:0;top:420px;height:60px;overflow:clip}
#rest{position:absolute;top:520px;left:40px}
</style>
<div id=msgs><div style="height:186px"></div><div style="text-align:right;padding-right:20px"><button class=m aria-label="Zonenmenü"></button></div><div style="height:6px"></div><div style="text-align:right;padding-right:80px"><button class=m aria-label="Nachrichtenmenü"></button></div><div style="height:300px"></div></div>
<div id=comp><button id=go aria-label="Senden">➤</button></div>
<div id=clip><div style="height:52px"></div><button class=m aria-label="Unerreichbar" data-cas=t2></button></div>
<div id=rest>
 <p><b class=z role=button>ZoneOK</b></p>
 <p><b style="position:relative;display:inline-block;font-size:12px" role=button>SansZone</b></p>
 <p><button style="width:30px;height:30px">Petit</button></p>
 <p><button style="width:48px;height:48px">Grand</button></p>
 <p><span style="position:relative;display:inline-block"><b class=z role=button>Couvert</b><i style="position:absolute;left:-40px;top:-30px;width:140px;height:90px;display:block"></i></span></p>
</div>`;

// T5 (09.11) : une barre d'onglets FIXE en bas couvre une cible à cette position de défilement, la page défile encore :
// la cible est ramenée au centre et rejugée → verte. T5b : même barre, page qui ne défile pas → la cible reste rouge.
const BARRE = (defile) => `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>
body{margin:0;font:14px sans-serif${defile ? "" : ";height:100vh;overflow:hidden"}}
#tabbar{position:fixed;left:0;right:0;bottom:0;height:90px;background:#eee}
#cible{position:absolute;left:40px;top:747px;width:120px;height:30px;border:0;padding:0}
#cible::after{content:"";position:absolute;left:0;top:50%;width:120px;height:44px;transform:translateY(-50%)}
</style><div style="height:${defile ? 2000 : 10}px"></div><button id=cible>${defile ? "SousBarre" : "SousBarreFixe"}</button><nav id=tabbar data-anker="tabbar"></nav>`;

// T6 (09.11) : les champs de la maison (span.datum-feld / span.zeit-feld, input natif couvert d'un calque) ne sont pas « natifs » ;
// un <input type=time> nu l'est. Mutant M3 : la règle retirée → les champs maison redeviennent natifs.
const HAUS = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><body>
<span class="zeit-feld"><input type="time" aria-label="HausZeit"></span><span class="datum-feld"><input type="date" aria-label="HausDatum"></span>
<input type="time" aria-label="NackteZeit"></body>`;

const browser = await chromium.launch();
let fehler = 0;
const pruefe = (ok, was) => { console.log(`${ok ? "ok   " : "ROUGE"} ${was}`); if (!ok) fehler++; };
async function messen(regelDefilement, page = PAGE, regelBarre = true, regelHaus = true) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.route("**/*", (r) => r.abort());   // aucun réseau
  const pa = await ctx.newPage();
  await pa.setContent(page);
  const r = await pa.evaluate(SONDE, { racine: null, tel: true, regelDefilement, regelBarre, regelHaus });
  await ctx.close();
  return r;
}
try {
  const r = await messen(true); if (process.env.DEBUG) console.log(JSON.stringify(r));
  const rouge = (n) => r.petits.some((p) => p.startsWith(n + " "));
  pruefe(!rouge("Nachrichtenmenü"), "T1 cible dont le CENTRE est rogné par #msgs, ramenée dedans : pas rouge");
  pruefe(!rouge("Zonenmenü"), "T1b cible dont seule la ZONE ±22 sort de #msgs, ramenée dedans : pas rouge");
  pruefe(!r.ignores.some((m) => m.startsWith("Nachrichtenmenü")), "T1 … et pas ignorée (elle a pu entrer)");
  pruefe(r.ignores.some((m) => m.startsWith("Unerreichbar") && /centre hors de #clip/.test(m)), "T2 cible rognée sans défilement possible : ignorée avec son motif");
  pruefe(!rouge("Unerreichbar"), "T2 … et jamais comptée rouge");
  pruefe(rouge("Petit") && rouge("SansZone"), "T3 vraies petites cibles : rouges");
  pruefe(r.petits.some((p) => p.startsWith("Couvert ") && /zone couverte/.test(p)), "T3 zone couverte : rouge, avec ce qui la couvre");
  pruefe(!rouge("ZoneOK") && !rouge("Grand"), "T4 zone ::after de 44 et cible 48×48 : vertes");
  const m = await messen(false);
  pruefe(m.petits.some((p) => p.startsWith("Nachrichtenmenü ") && /zone couverte/.test(p)), "M1 mutant sans la règle : le faux rouge de T1 revient (mutant tué)");
  pruefe(m.petits.some((p) => p.startsWith("Zonenmenü ") && /zone couverte/.test(p)), "M1b mutant sans la règle : le faux rouge de T1b revient (mutant tué)");
  const b = await messen(true, BARRE(true)), bf = await messen(true, BARRE(false)), bm = await messen(true, BARRE(true), false);
  pruefe(!b.petits.some((p) => p.startsWith("SousBarre ")), "T5 cible sous une barre FIXE, page qui défile : ramenée au centre, verte");
  pruefe(bf.petits.some((p) => p.startsWith("SousBarreFixe ") && /zone couverte/.test(p)), "T5b même barre, page qui ne défile pas : reste rouge");
  pruefe(bm.petits.some((p) => p.startsWith("SousBarre ") && /zone couverte/.test(p)), "M2 mutant sans la règle de barre : le faux rouge de T5 revient (mutant tué)");
  const h = await messen(true, HAUS), hm = await messen(true, HAUS, true, false);
  pruefe(h.natifs.length === 1 && /NackteZeit/.test(h.natifs[0]), `T6 ZeitFeld / DatumFeld de la maison : pas natifs ; input[time] nu : natif (${h.natifs.join(" ; ")})`);
  pruefe(hm.natifs.some((n) => /HausZeit/.test(n)), "M3 mutant sans la règle maison : ZeitFeld redevient natif (mutant tué)");
} finally { await browser.close(); }
console.log(fehler ? `${fehler} rouge(s)` : "banc vert");
process.exit(fehler ? 1 : 0);
