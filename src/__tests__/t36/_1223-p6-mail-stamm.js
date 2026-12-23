// P6 (23.12.2026) — le mail de connexion pas parti se dit (modules/stammdaten/mailNichtRaus1223.js) : corrections déclarées
// de StammdatenSchirm.jsx, sans clé (une erreur certaine). Ramenées à la forme d'avant (chacune exactement 1 fois), EN PREMIER,
// puis le reste est jugé octet pour octet, comme _1218-ma-anlage-stamm.js.
export const P6_MAIL_1223_STAMM_TEXT = [
  { neu: "import StammKopf from \"./StammKopf.jsx\"; import { andererWeg, einladungSatz, serienWache, versandTon } from \"./mailNichtRaus1223.js\";   // P6 23.12 : le mail de connexion pas parti",
    alt: "import StammKopf from \"./StammKopf.jsx\";", anzahl: 1 },
  { neu: "      // P6 23.12 : trois issues (remis au serveur d'envoi, envoyé par Microsoft, rien envoyé), dites\n      // par mailNichtRaus1223.js ; un envoi refusé relit la liste, comme « konto_besteht ».\n      toast&&toast(einladungSatz(result?.delivery,m.email));\n      await loadKonten();}catch(e){toast&&toast(e.message,versandTon(e));if(e&&(e.frist||e.grund===\"konto_besteht\"||versandTon(e)===\"err\"))loadKonten();}",
    alt: "      toast&&toast(result?.delivery===\"smtp_accepted\"\n        ? \"Einladung an den E-Mail-Server übergeben: \"+m.email+\" · Bitte auch den Spam-Ordner prüfen.\"\n        : \"Einladung gesendet an \"+m.email);\n      await loadKonten();}catch(e){toast&&toast(e.message,\"warn\");if(e&&(e.frist||e.grund===\"konto_besteht\"))loadKonten();}", anzahl: 1 },
  { neu: "übergeben · Kommt nichts an: Spam-Ordner prüfen.\");",
    alt: "gesendet · Bitte auch den Spam-Ordner prüfen.\");", anzahl: 1 },
  { neu: "      await loadKonten();\n    }catch(e){setBusyK(\"\");if(await andererWeg({fehler:e,konto:isAdmin?accOf(m):null,email:m.email,frage,resetPw}))return;toast&&toast(e.message,versandTon(e));}   // P6 23.12 : pas parti → « Reset » proposé ici\n    setBusyK(\"\");};",
    alt: "      await loadKonten();\n    }catch(e){toast&&toast(e.message,\"warn\");}\n    setBusyK(\"\");};", anzahl: 1 },
  { neu: "const geschafft=[];const gescheitert=[];let limit=false;const wache=serienWache();",
    alt: "const geschafft=[];const gescheitert=[];let limit=false;", anzahl: 1 },
  { neu: "        geschafft.push(m.name||m.email);wache.geschafft();\n",
    alt: "        geschafft.push(m.name||m.email);\n", anzahl: 1 },
  { neu: "gescheitert.push(`${m.name||m.email} (${wache.gescheitert(e)})`);if(wache.aus())break;   // P6 23.12",
    alt: "gescheitert.push(`${m.name||m.email} (${(e&&e.message)||\"?\"})`);", anzahl: 1 },
  { neu: "const stueck=[`${geschafft.length}/${einladbare.length} ${tt(\"an den E-Mail-Server übergeben\")}`,...wache.satz(rest)];",
    alt: "const stueck=[`${geschafft.length}/${einladbare.length} ${tt(\"gesendet\")}`];", anzahl: 1 },
  { neu: "wache.aus()?\"err\":limit||gescheitert.length?\"warn\":undefined);};",
    alt: "limit||gescheitert.length?\"warn\":undefined);};", anzahl: 1 },
];
