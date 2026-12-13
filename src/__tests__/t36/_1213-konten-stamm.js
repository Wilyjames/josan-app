// Z1 HOTFIX 5 (13.12.2026) — « Konten prüfen » (verwaltung:konten_hotfix_1213, AUS) posé dans StammdatenSchirm.jsx :
// l'import, les gestes (khfVerknuepfen / khfDeaktivieren, RPC 20261213680000), la G11 sous la clé, la marque
// « Zweites Konto derselben Akte » et le panneau. Délibéré, derrière la clé. Comme _1208-stamm.js : ramenés à la forme
// d'avant (chacun exactement 1 fois), PUIS le reste est jugé octet pour octet — la fixture n'est PAS régénérée.
export const KONTEN_HOTFIX_1213_STAMM_TEXT = [
  { neu: " import KontenPruefung from \"./KontenPruefung.jsx\"; import { appNichtVerknuepft, kontenFehlerText, kontenHotfixAn, kontenPruefung, kontoAnzeige } from \"./kontenHotfix1213.js\";   /* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 (AUS = l écran d hier) */",
    alt: "", anzahl: 1 },
  { neu: " const khfAn=kontenHotfixAn()&&(isAdmin||darfEinladen);const khfPruefung=useMemo(()=>(khfAn&&Array.isArray(konten)&&!kontenFehler?kontenPruefung({konten,mitarbeiter:sd.mitarbeiter,heute:heuteIso()}):null),[khfAn,konten,kontenFehler,sd.mitarbeiter]);const khfVerknuepfen=async(a,m)=>{if(!a||!a.id||!m)return false;if(!await frage({titel:tt(\"Konto mit Personalakte verknüpfen?\"),text:`${kontoAnzeige(a)} → ${m.name}`,details:tt(\"Das Konto trägt danach den Namen dieser Personalakte und sieht ihre Schichten. Die Änderung steht im Verlauf (wer, wann, vorher, nachher).\"),okLabel:tt(\"Verknüpfen\")}))return false;setBusyK(a.id);try{if(demoOn)setKonten(k=>(k||[]).map(p=>p.id===a.id?{...p,mitarbeiter_id:m.id}:p));else{const{error}=await supabase.rpc(\"konto_akte_verknuepfen\",{p_profil:a.id,p_akte:m.id});if(error)throw error;await loadKonten();}toast&&toast(`${tt(\"Verknüpft\")}: ${kontoAnzeige(a)} → ${m.name}`);return true;}catch(e){toast&&toast(kontenFehlerText(e),\"warn\");if(!demoOn)loadKonten();return false;}finally{setBusyK(\"\");}};const khfDeaktivieren=async(a,akte)=>{if(!a||!a.id)return;if(!await frage({titel:tt(\"Konto deaktivieren?\"),text:a.email||kontoAnzeige(a),details:`${tt(\"Zweites Konto derselben Akte\")}${akte&&akte.name?\" (\"+akte.name+\")\":\"\"}. ${tt(\"Das Konto kann sich danach nicht mehr anmelden; das andere Konto bleibt aktiv. Gelöscht wird nichts.\")}`,gefahr:true,okLabel:tt(\"Deaktivieren\")}))return;setBusyK(a.id);try{if(demoOn)setKonten(k=>(k||[]).map(p=>p.id===a.id?{...p,aktiv:false}:p));else{const{error}=await supabase.rpc(\"konto_zweitkonto_deaktivieren\",{p_profil:a.id});if(error)throw error;await loadKonten();}toast&&toast(tt(\"Konto deaktiviert ✓\"));}catch(e){toast&&toast(kontenFehlerText(e),\"warn\");if(!demoOn)loadKonten();}finally{setBusyK(\"\");}};",
    alt: "", anzahl: 1 },
  { neu: "   /* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 — Konten prüfen (RPC 20261213680000) */",
    alt: "", anzahl: 1 },
  { neu: "(khfAn?appNichtVerknuepft(a,sd.mitarbeiter):nichtVerknuepft(a))",
    alt: "nichtVerknuepft(a)", anzahl: 1 },
  { neu: "{khfPruefung&&a&&khfPruefung.zweitkonto.has(a.id)&&<span className=\"khf-marke khf-marke-zeile\" data-anker=\"stammdaten.konto-zweitkonto\">{tt(\"Zweites Konto derselben Akte\")}</span>}",
    alt: "", anzahl: 1 },
  { neu: "{khfPruefung&&<KontenPruefung pruefung={khfPruefung} busyK={busyK} sammelLauf={sammelLauf} einladeStand={einladeStand} onVerknuepfen={khfVerknuepfen} onDeaktivieren={khfDeaktivieren} onEinladen={inviteMA}/>}{/* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 (AUS : rien) */}",
    alt: "", anzahl: 1 },
];
