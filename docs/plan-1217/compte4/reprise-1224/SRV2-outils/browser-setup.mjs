import { chromium } from "playwright";
if (!chromium.__pfad) { const l = chromium.launch.bind(chromium); chromium.launch = (o = {}) => l({ executablePath: "/opt/pw-browsers/chromium", ...o }); chromium.__pfad = true; }
