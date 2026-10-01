// Einführung Mitarbeiter, English version (24.09.2026).
// Button names come from the app's own English dictionary
// (src/i18n.auto.js), exactly as they appear on screen.
export default {
  lang: "en",
  sprachname: "English",
  ui: {
    einfuehrung: "Introduction",
    erinnerung: "Reminder",
    vorteil: "What you gain",
    merke: "Remember",
    inhalt: "Contents",
    bild: "Fig.",
    von: "of",
    tipp: "Tip",
    sprachwahl: "Language of this guide",
    start: "Launch on Monday, 5 October 2026",
    druck: "Josan Bahnbetrieb · Employee app",
  },

  hero: {
    kicker: "Your new Josan app",
    titel: "Everything for your work. In your language. On phone and computer.",
    lead: "From Monday, 5 October, your work at Josan runs through the app. Your plan, your hours, your leave, your requests: all in one place, any time, even at the weekend. You use it on your phone or your computer, with the same account. This guide starts with the installation and then shows you every screen, always on both devices side by side. And for every point it says what you gain from it.",
  },

  geraete: { pc: "Computer", tel: "Phone" },

  gewinne: [
    ["Your language", "English, Deutsch, Türkçe, Français, Polski or Română. You choose, the app speaks."],
    ["Phone and computer", "The same app on both devices, one account. What you do on your phone, you see on your computer."],
    ["Your hours visible", "You see yourself how many hours you have worked. Day, week, month."],
    ["Your leave at a glance", "Entitlement, taken, remaining. Request it in one minute, straight from your phone."],
    ["Your safety", "Emergency call, send your location, report a problem: with one tap."],
    ["Your say counts", "You tell us when you can work and when you can't. Dispatch sees it instantly."],
  ],

  kapitel: [
    {
      id: "installation",
      titel: "Step 1: install the app",
      intro: "The app does not come from the App Store. You install it straight from <b>josan-cockpit.de/download</b>, in less than a minute. It works on iPhone, Android, Windows and Mac. After that it updates itself.",
      bloecke: [
        {
          bilder: ["dl_start"],
          titel: "Open the page and choose your language",
          text: [
            "Open <b>josan-cockpit.de/download</b> in your browser. You also get the link by WhatsApp or e-mail.",
            "At the top right you see the page language. Tap it and choose <b>English</b>. All instructions on the page switch straight away, and the sign-in screen afterwards appears in English too.",
          ],
          vorteil: "You read every installation step in your own language. Nobody has to help you over the phone.",
        },
        {
          bilder: ["dl_sprache"],
          titel: "Six languages",
          text: [
            "Deutsch, Français, English, Türkçe, Polski, Română. Your device also remembers the choice for the sign-in screen.",
          ],
        },
        {
          bilder: ["dl_geraete"],
          titel: "Choose your device",
          text: [
            "There are four cards: iPhone and iPad, Android, Windows and Mac. The page recognises your device and marks it.",
            "Every version opens the same app with your account. You can install it on your phone <b>and</b> on your computer.",
          ],
          vorteil: "You work where it suits you: on your phone on the road, on the big screen at home.",
        },
        {
          bilder: ["dl_ios"],
          titel: "iPhone: three taps",
          text: [
            "1. Open the page in <b>Safari</b>. 2. Tap the <b>Share</b> icon (in the bar at the bottom). 3. Choose <b>Add to Home Screen</b>, then <b>Add</b>.",
            "Important: from now on always open the app from the new icon on your home screen. Only then do notifications arrive.",
          ],
        },
        {
          bilder: ["dl_android"],
          titel: "Android: one tap",
          text: [
            "1. Open the page in <b>Chrome</b>. 2. Tap <b>Install app</b>. If no window appears: tap <b>⋮</b> at the top right, then <b>Install app</b>. 3. Confirm with <b>Install</b>.",
            "Opened the link in WhatsApp? First open the page in Chrome using <b>⋮</b>.",
          ],
        },
        {
          bilder: ["dl_windows"],
          titel: "Windows computer",
          text: [
            "1. Click the download button. 2. Open the file <b>JosanCockpit-Setup.exe</b>. If Windows warns you, click <b>More info</b> and then <b>Run anyway</b>. 3. Done: Josan Cockpit is in the Start menu and on the desktop.",
            "It also works without a file: install it as a web app from Edge or Chrome.",
          ],
        },
        {
          bilder: ["dl_mac"],
          titel: "Mac",
          text: [
            "In Chrome or Edge: click the button to install the Mac app and confirm with <b>Install</b>. In Safari: menu <b>File</b>, then <b>Add to Dock</b>.",
          ],
        },
        {
          bilder: ["dl_danach"],
          titel: "After installing",
          text: [
            "Josan sends you your sign-in details (e-mail and password) by e-mail. The first time you start the app, it asks whether it may send <b>notifications</b>: tap <b>Allow</b>, otherwise you won't hear about new shifts.",
            "You never have to install updates. Every new version arrives by itself, on all devices.",
          ],
          vorteil: "Install once, always up to date. No updates, no store, no cost, no ads.",
        },
        {
          bilder: ["dl_teilen"],
          titel: "Install on a second device",
          text: [
            "At the bottom of the page there is a QR code. Scan it with your phone camera and the page opens on your phone. That way you install the app on your second device in a minute too.",
          ],
        },
      ],
    },
    {
      id: "sprache",
      titel: "Step 2: your language",
      intro: "The app speaks six languages. You never have to read German if you don't want to. Every button, every message, every reminder appears in the language you choose.",
      bloecke: [
        {
          bilder: ["willkommen_sprache"],
          titel: "When you first open it: Your language",
          text: [
            "The first time you open the app, it greets you by name. At the top is <b>Your language</b> with six boxes: DE Deutsch, FR Français, GB English, TR Türkçe, PL Polski, RO Română.",
            "Tap <b>GB English</b>. The whole app switches straight away. Then enter your birthday and tap <b>Continue</b>.",
          ],
          vorteil: "You understand every shift, every change and every message exactly. No guessing, no misunderstandings on site.",
        },
        {
          bilder: ["de__plan", "tr__plan", "en__plan"],
          fremd: true,
          titel: "One app, three languages",
          text: [
            "Here you see the same plan in German, Turkish and English. Everything is identical: the same shift, the same buttons, the same colours. Only the language changes.",
            "Your colleagues can choose a different language from you. Everyone reads the app the way they understand it best.",
          ],
        },
        {
          bilder: ["sprache"],
          titel: "Change it later: in your profile",
          text: [
            "You can change the language at any time. Tap <b>Profile</b> at the bottom and scroll down to <b>Language, birthday & emergency contact</b>. Choose your language in the field <b>Language of the app</b>.",
            "The language is saved in your account. If you get a new phone, your language is already there.",
          ],
          vorteil: "Choose once, always right. On every phone and computer you sign in on.",
        },
        {
          bilder: ["kopf_sprache"],
          titel: "On a computer: also in the top bar",
          text: [
            "A computer has more room. There the language also sits in the top bar, next to search. One click is enough.",
          ],
        },
      ],
    },
    {
      id: "start",
      titel: "Sign in and get ready",
      intro: "Two minutes the first time. After that you open the app like any other.",
      bloecke: [
        {
          bilder: ["login"],
          titel: "Sign in",
          text: [
            "At the top right you can already choose your language here. Leave <b>Mitarbeiter</b> selected. Enter your e-mail and password and tap <b>Sign in</b>.",
            "Forgot your password? Tap <b>Forgot password?</b>. You will receive an e-mail to reset it.",
          ],
        },
        {
          bilder: ["willkommen_2"],
          titel: "Add an emergency contact",
          text: [
            "In the second step you enter a person we call in an emergency: for example your partner or your parents. Then tap <b>Let's go!</b>.",
            "Only management, operations management and the administrator can see this contact. Your colleagues cannot.",
          ],
          vorteil: "If something happens to you on site, we know straight away whom to inform.",
        },
        {
          bilder: ["schrift"],
          titel: "Bigger or smaller text",
          text: [
            "In your <b>Profile</b>, in the display section, you find <b>–</b> and <b>+</b> with the percentage. Use them to make the text bigger, for example when you read outside in the sun. Below it you choose the typeface and a light or dark view for the night.",
          ],
          vorteil: "You read comfortably without looking for your glasses. This setting only applies to this device.",
        },
        {
          bilder: ["tabbar"],
          titel: "Six tabs at the bottom of the screen",
          text: [
            "<b>Plan</b>: your shifts. <b>Hours</b>: the hours you worked and your leave. <b>Chat</b>: your team and the office. <b>Equipment</b>: what you have with you. <b>Requests</b>: leave, sick note, fuel and more. <b>Profile</b>: your details and settings.",
            "A red number on a tab means: something is waiting for you there.",
          ],
        },
      ],
    },
    {
      id: "plan",
      titel: "Plan: your week",
      intro: "The most important tab. Here you see when and where you work, with whom, and what you need to bring.",
      bloecke: [
        {
          bilder: ["plan"],
          titel: "Your next shift at a glance",
          text: [
            "At the top, in red, is what is missing, for example a work record. Below it you pick the week. The big red card shows your <b>next shift</b>: how long until it starts, site, time, your role and what to get ready.",
            "With <b>Load alarm clock (.ics)</b> the shift goes into your phone's calendar, with reminders 3 days, 1 day and 2 hours before. Below are your starting point and your days off.",
          ],
          vorteil: "You will never miss a shift again. Your phone reminds you in time, even when the app is closed.",
        },
        {
          bilder: ["schicht_karte"],
          titel: "One shift, all the information",
          text: [
            "Every shift has a card: site and time, your role (for example 100 SI), the client, the <b>meeting point</b> and the <b>contact person</b> on site with phone number. You also see who the Sakra is and who you work with.",
          ],
          vorteil: "You know in advance exactly where to go and whom to call. No searching in the morning.",
        },
        {
          bilder: ["bestaetigung"],
          titel: "Confirm a shift",
          text: [
            "Under every shift there are two buttons: <b>confirmed</b> and <b>Reject</b>. Tap confirmed if you are coming. At the bottom you then see in green <b>Plan confirmed · thanks</b>.",
            "If several days are open, tap <b>Confirm week plan</b> at the bottom once and all days are done.",
            "If operations later changes the time or the place, the app asks you again. It then says <b>Changed shifts, please reconfirm</b>.",
          ],
          vorteil: "Operations knows they can count on you. No more calls to check.",
        },
        {
          bilder: ["schicht_ablehnen"],
          titel: "Reject, with a reason",
          text: [
            "Can't make it? Tap <b>Reject</b>. The app asks for the <b>reason</b>. Write briefly why. If you are not sure yet, tap <b>Not sure yet</b>.",
            "Without a reason, operations cannot find a suitable replacement. With a reason it goes quickly.",
          ],
          vorteil: "You give honest notice, early enough, without an argument on the phone. That is fair to you and to your colleagues.",
        },
        {
          bilder: ["route"],
          titel: "Route and call with one tap",
          text: [
            "<b>Route</b> opens your phone's map with the way to the meeting point. <b>Contact person</b> calls the person on site directly.",
          ],
          vorteil: "You find the meeting point straight away, even on a new site.",
        },
        {
          bilder: ["psa", "sicherheit"],
          titel: "PPE and safety",
          text: [
            "<b>PPE & clothing</b> shows what you need for this role: hi-vis clothing, S3 boots, ID, helmet, radio and more. Tick what you have with you and confirm that your PPE is complete.",
            "<b>Safety</b> shows the most important rules for the site. Read them before every new site.",
          ],
          vorteil: "You leave nothing at home. And you get home safely.",
        },
        {
          bilder: ["zeiten_erfassen"],
          titel: "Enter your real times",
          text: [
            "Did you start earlier or work longer? Tap <b>Enter times</b>, enter start and finish and save. The app shows the <b>difference</b> from the plan. Operations checks it.",
          ],
          vorteil: "Every minute you really worked is recorded. In black and white, entered by you.",
        },
        {
          bilder: ["problem_melden", "kann_nicht"],
          titel: "Report a problem or cancel",
          text: [
            "<b>Report an issue on this site</b>: safety equipment broken, access blocked, colleague not there. Write it down and tap <b>Report now</b>. The report goes straight to operations, with site and date.",
            "<b>Can't make it</b>: if you cannot keep a shift you already confirmed. Operations re-plans straight away.",
          ],
          vorteil: "You are not alone with a problem. The office knows in the same second.",
        },
        {
          bilder: ["notfall"],
          titel: "Emergency",
          text: [
            "At the very bottom of the plan is the emergency area: call <b>112</b>, <b>Call management</b> and <b>Send my location</b>. Your location goes straight to operations.",
          ],
          vorteil: "In an emergency you don't have to look for a number. One tap, and help knows where you are.",
        },
      ],
    },
    {
      id: "glocke",
      titel: "Bell and search",
      intro: "The bell at the top right, the magnifying glass at the top left.",
      bloecke: [
        {
          bilder: ["glocke"],
          titel: "Notifications",
          text: [
            "The bell collects everything that concerns you: new shift, changed shift, equipment to return, work record rejected, fuel receipt missing. At the top is the most important thing to do next. One tap opens the right screen.",
          ],
          vorteil: "You don't have to search for what to do. The app tells you, in the right order.",
        },
        {
          bilder: ["suche"],
          titel: "Search",
          text: [
            "The magnifying glass searches your shifts, sites and requests. Just type a word, for example the name of a site.",
          ],
        },
      ],
    },
    {
      id: "stunden",
      titel: "Hours: what you have worked",
      intro: "Here you see your net hours, meaning without breaks, and your leave.",
      bloecke: [
        {
          bilder: ["stunden", "stunden_monat"],
          titel: "Day, week, month",
          text: [
            "At the top is the total for the month. Below it you choose <b>Day</b>, <b>Week</b> or <b>Month</b>. The history shows each week with the number of assignments and hours. The bars show whether your workload is rising or falling.",
            "Cancelled shifts and unpaid lost shifts do not count.",
          ],
          vorteil: "You can check your hours yourself at any time. No surprise at the end of the month.",
        },
        {
          bilder: ["stunden_urlaub"],
          titel: "Leave and hours account",
          text: [
            "At the bottom you see your <b>leave entitlement</b> for the year, how many days you have <b>taken</b> and how much <b>remaining leave</b> you still have.",
            "Important: leave carried over from last year expires on <b>30 March</b>. Plan it in time.",
          ],
          vorteil: "You see your leave before you ask. And no day of leave is lost by mistake.",
        },
      ],
    },
    {
      id: "chat",
      titel: "Chat: your team and the office",
      intro: "Two areas: <b>Shifts</b> for your team on site, <b>Dispatch</b> for the office.",
      bloecke: [
        {
          bilder: ["chat"],
          titel: "Notice board and departments",
          text: [
            "At the top is the <b>Notice board</b> with important company news, for example a new deadline or a staff meeting. Tap <b>read & understood</b> once you have read it.",
            "Below it: <b>Write to a department</b>. Your question goes straight to the right place: operations, payroll, fuel, materials management and others.",
          ],
          vorteil: "Your question reaches the right person, in writing. Nothing gets lost, and you don't have to call five times.",
        },
        {
          bilder: ["chat_dispo"],
          titel: "Messages to dispatch",
          text: [
            "In the <b>Dispatch</b> area you read what the office writes to you and reply directly in the field at the bottom.",
          ],
        },
      ],
    },
    {
      id: "material",
      titel: "Equipment: what you have with you",
      intro: "Warning systems, hand lamps, radios: everything has a QR code.",
      bloecke: [
        {
          bilder: ["material"],
          titel: "Everything at a glance",
          text: [
            "At the top the big button <b>Scan QR code</b>: when you take something and when you bring it back. Below it you see how many items you have and on which site. Each card shows one item, since when you have had it and whether the return is being checked.",
          ],
          vorteil: "You always know what you still have. And you can prove that you returned something.",
        },
        {
          bilder: ["material_scan"],
          titel: "Scan",
          text: [
            "The easiest way is to scan the QR code with your phone's normal camera. It opens the app directly on the right item. If that doesn't work, type in the code printed under the QR.",
          ],
        },
      ],
    },
    {
      id: "antraege",
      titel: "Requests: all from your phone",
      intro: "No paper, no trip to the office. Every request has its own box.",
      bloecke: [
        {
          bilder: ["antr"],
          titel: "Your requests",
          text: [
            "<b>Fuel</b>, <b>Work records</b> (if you are a Sakra), <b>Leave</b>, <b>Sick note</b>, <b>Meeting</b>, <b>Other request</b>, <b>Shift swap</b>, <b>Advance</b> and <b>Check in</b>. At the bottom you see your requests and their status.",
          ],
          vorteil: "You can see at any time whether your request arrived, was approved or rejected, and why.",
        },
        {
          bilder: ["antrag_urlaub"],
          titel: "Leave",
          text: [
            "Choose the type, enter <b>from</b> and <b>to</b>, add a note if you like, then <b>Send</b>. You can also attach a document, for example a booking.",
          ],
          vorteil: "Requesting leave takes one minute. The answer comes into the app.",
        },
        {
          bilder: ["antrag_krank"],
          titel: "Sick note",
          text: [
            "Sick from when, expected until when. Just take a photo of the doctor's certificate (AU). The report goes straight to dispatch. Once confirmed, you are automatically shown as absent in the plan. You can also hand in the certificate later.",
          ],
          vorteil: "When you feel ill, a photo from bed is enough. No trip to the office.",
        },
        {
          bilder: ["antrag_kraftstoff"],
          titel: "Fuel",
          text: [
            "Under <b>My requests</b> you see your fuel account and every trip with route, kilometres and the suggested amount. With the new request button you create a new one. If one is rejected, the reason is shown next to it.",
          ],
          vorteil: "Your trips are calculated properly and you can see every step. Without any paperwork.",
        },
        {
          bilder: ["antrag_vorschuss", "antrag_tausch"],
          titel: "Advance and shift swap",
          text: [
            "<b>Advance</b>: enter the amount and the reason. The request goes to payroll and management.",
            "<b>Shift swap</b>: choose the shift, choose the colleague, write the reason. First your colleague agrees, then operations decides.",
          ],
          vorteil: "You sort out money and dates directly and discreetly, without asking in front of everyone.",
        },
        {
          bilder: ["antrag_checkin"],
          titel: "Check in: I am on site",
          text: [
            "When you arrive on site, tap <b>I am on site</b> on your shift. The time is saved.",
          ],
          vorteil: "Your punctuality is on record. Nobody can say you weren't there.",
        },
        {
          bilder: ["antrag_sonstige", "antrag_gespraech"],
          titel: "Other request and meeting",
          text: [
            "<b>Other request</b>: for everything else, for example missing work trousers. It goes to your team leader, and you read the answer under Requests.",
            "<b>Meeting</b>: want to talk in person? Write the topic and when you would like to meet.",
          ],
          vorteil: "Every concern has a way in. And you always get an answer, even a rejection with a reason.",
        },
      ],
    },
    {
      id: "profil",
      titel: "Profile: your details",
      intro: "Here you keep up to date what the company needs to know about you. And you set up the app for yourself.",
      bloecke: [
        {
          bilder: ["profil"],
          titel: "Photo and payslips",
          text: [
            "Upload a photo. Your colleagues see it in the team chat. Under <b>My payslips</b> you find your payslips as soon as the office makes them available.",
          ],
          vorteil: "Your payslip is on your phone, any time. No paper to lose.",
        },
        {
          bilder: ["profil_daten", "profil_nachweise"],
          titel: "Address, phone, certificates",
          text: [
            "In your details you change your starting point (your address) and your phone number yourself. The address is also the basis for the fuel calculation.",
            "Under <b>My certificates</b> you enter your eye test, fitness and other certificates with their expiry date. Dispatch is warned automatically 30 days before they expire.",
          ],
          vorteil: "Your certificates no longer expire unnoticed. You won't suddenly be taken off a site.",
        },
        {
          bilder: ["profil_verfuegbarkeit", "profil_push"],
          titel: "Availability and notifications",
          text: [
            "<b>My availability</b> shows the next three weeks. Tap a day to change it: free, <b>+</b> would like to work, <b>×</b> not available. Dispatch sees this live while planning. It does not replace a leave request.",
            "<b>Enable notifications</b>: your phone then alerts you to every new or changed shift, even when the app is closed. Please switch this on.",
          ],
          vorteil: "Want to work more? Show it with one tap. Need a day off? Dispatch knows before planning.",
        },
        {
          bilder: ["profil_passwort"],
          titel: "Password and vehicle",
          text: [
            "Here you change your password (at least 6 characters). If you drive a company vehicle, you find it under <b>My vehicle</b>, with return, report a breakdown and request a vehicle.",
          ],
        },
      ],
    },
  ],

  schluss: {
    titel: "Your checklist for Monday",
    punkte: [
      "Language chosen",
      "Birthday and emergency contact entered",
      "Notifications enabled",
      "Address and phone checked in your profile",
      "Next week confirmed in the plan",
      "Text size set so you can read comfortably",
    ],
    text: "Questions? Write to operations in the chat. Or talk to your team leader. We are happy to help you get started.",
  },

  erinnerungen: [
    {
      tag: "Monday 28.09.",
      titel: "Install the app",
      lead: "We start in one week. Just one thing today: install the app on your phone. And on your computer too, if you have one.",
      schritte: [
        ["dl_start", "Open <b>josan-cockpit.de/download</b> and choose <b>English</b> at the top right."],
        ["dl_geraete", "Choose your device: iPhone, Android, Windows or Mac. The page shows every step."],
        ["dl_danach", "Sign in with the details from the e-mail and <b>allow notifications</b>."],
      ],
      vorteil: "One app, one account, two devices. On your phone on the road, on your computer at home. No store, no cost, updates arrive by themselves.",
      merke: "iPhone: open the page in <b>Safari</b>. Android: in <b>Chrome</b>. Opened it from WhatsApp? Open it in the browser first.",
    },
    {
      tag: "Tuesday 29.09.",
      titel: "Choose your language",
      lead: "The app speaks English, Deutsch, Türkçe, Français, Polski and Română. Today: pick your language.",
      schritte: [
        ["willkommen_sprache", "When you first open it, the app shows <b>Your language</b>. Tap your language."],
        ["sprache", "Later you change it under <b>Profile</b>, in the field <b>Language of the app</b>."],
      ],
      vergleich: true,
      vorteil: "You understand every shift and every message exactly, without translating, without asking.",
      merke: "The language belongs to your account. It applies on your phone, on your computer and on every new device.",
    },
    {
      tag: "Wednesday 30.09.",
      titel: "Confirm a shift in two seconds",
      lead: "Every shift gets an answer from you: confirmed or rejected. This is the most important habit in the app.",
      schritte: [
        ["bestaetigung", "Under every shift: <b>confirmed</b> or <b>Reject</b>."],
        ["schicht_ablehnen", "When rejecting, write the <b>reason</b> briefly. Not sure? <b>Not sure yet</b>."],
      ],
      vorteil: "Operations plans with you instead of calling you. And whoever cancels early gets a fair replacement, without stress.",
      merke: "Several days open? Tap <b>Confirm week plan</b> at the bottom, done. If a shift changes, the app asks you again.",
    },
    {
      tag: "Thursday 01.10.",
      titel: "Your time, your safety",
      lead: "Two things matter on site: that your hours are right and that you are safe. Both take one tap.",
      schritte: [
        ["zeiten_erfassen", "Worked longer? <b>Enter times</b>, start and finish, save."],
        ["problem_melden", "Something wrong? <b>Report an issue on this site</b>. Operations knows straight away."],
        ["notfall", "At the bottom of the plan: <b>112</b>, call management, <b>Send my location</b>."],
      ],
      vorteil: "Every minute you work is in the app. And in an emergency, help knows at once where you are.",
      merke: "Before every new site: open <b>PPE & clothing</b> and <b>Safety</b> on the shift.",
    },
    {
      tag: "Friday 02.10.",
      titel: "Requests without paper. We start on Monday",
      lead: "Leave, sick note, fuel, advance: everything now works from your phone or your computer. And on Monday the app starts for everyone.",
      schritte: [
        ["antr", "The <b>Requests</b> tab: one box for every concern."],
        ["antrag_urlaub", "Leave: from, to, <b>Send</b>. One minute. Ill? Photo of the certificate, <b>Send</b>."],
        ["profil_push", "In your <b>Profile</b>: <b>Enable notifications</b>. Then you never miss a shift."],
      ],
      vorteil: "No waiting, no chasing, no trip to the office. The answer comes into the app, with the reason.",
      merke: "From Monday, 5 October, your plan and any changes come only through the app. Questions? Write to operations in the chat.",
    },
  ],
};
