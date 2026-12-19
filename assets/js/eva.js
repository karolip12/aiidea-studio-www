// Eva – asystentka AI AIidea Studio.
// Działa w całości w przeglądarce (bez serwera i bez klucza API): rozpoznaje temat
// pytania po słowach kluczowych w PL / SV / EN i odpowiada na podstawie treści strony.
// Zapis na konsultację kończy się gotową wiadomością do wysłania przez WhatsApp lub e-mail.
(function () {
  var WA = '46762238721';
  var MAIL = 'karolip12@gmail.com';
  var LOG_KEY = 'eva-log', TEASE_KEY = 'eva-teased';

  // ---------- Teksty interfejsu ----------
  var UI = {
    pl: {
      sub: 'Asystentka AI · AIidea Studio', online: 'online', ph: 'Napisz wiadomość…', send: 'Wyślij',
      open: 'Porozmawiaj z Evą', close: 'Zamknij czat', reset: 'Nowa rozmowa',
      note: 'Eva to asystentka AI. Wycenę i szczegóły zawsze potwierdza nasz zespół.',
      tease: 'Masz pytanie?',
      see: 'Zobacz na stronie', lead: 'Umów bezpłatną konsultację', wa: 'Wyślij przez WhatsApp', mail: 'Wyślij e-mailem',
      waShort: 'WhatsApp', mailShort: 'E-mail',
      q: { services: 'Usługi', price: 'Ile to kosztuje?', process: 'Jak wygląda współpraca?', automation: 'Automatyzacje', www: 'Strony WWW', chatbot: 'Chatboty', video: 'AI video', implementation: 'Wdrożenia AI', experience: 'Doświadczenie' }
    },
    sv: {
      sub: 'AI-assistent · AIidea Studio', online: 'online', ph: 'Skriv ett meddelande…', send: 'Skicka',
      open: 'Prata med Eva', close: 'Stäng chatten', reset: 'Ny konversation',
      note: 'Eva är en AI-assistent. Offert och detaljer bekräftas alltid av vårt team.',
      tease: 'Har du en fråga?',
      see: 'Visa på sidan', lead: 'Boka kostnadsfri konsultation', wa: 'Skicka via WhatsApp', mail: 'Skicka via e-post',
      waShort: 'WhatsApp', mailShort: 'E-post',
      q: { services: 'Tjänster', price: 'Vad kostar det?', process: 'Hur går samarbetet till?', automation: 'Automatisering', www: 'Webbdesign', chatbot: 'Chattbottar', video: 'AI-video', implementation: 'AI-implementering', experience: 'Erfarenhet' }
    },
    en: {
      sub: 'AI assistant · AIidea Studio', online: 'online', ph: 'Type a message…', send: 'Send',
      open: 'Chat with Eva', close: 'Close chat', reset: 'New conversation',
      note: 'Eva is an AI assistant. Quotes and details are always confirmed by our team.',
      tease: 'Any questions?',
      see: 'See on the page', lead: 'Book a free consultation', wa: 'Send via WhatsApp', mail: 'Send by e-mail',
      waShort: 'WhatsApp', mailShort: 'E-mail',
      q: { services: 'Services', price: 'How much does it cost?', process: 'How does it work?', automation: 'Automation', www: 'Websites', chatbot: 'Chatbots', video: 'AI video', implementation: 'AI implementation', experience: 'Experience' }
    }
  };

  // ---------- Wiedza: odpowiedzi + akcje ----------
  // Akcje: 'q:<temat>' szybka odpowiedź, 'lead' zapis na konsultację, 'go:#sekcja[:radio]' przewinięcie, 'wa', 'mail'.
  var MAIN = ['q:services', 'q:price', 'q:process', 'lead'];
  var A = {
    greet: {
      pl: 'Cześć! Jestem Eva, asystentka AI w AIidea Studio. Pomogę Ci dobrać rozwiązanie dla firmy, opowiem o cenach i współpracy albo umówię bezpłatną konsultację. O co chcesz zapytać?',
      sv: 'Hej! Jag heter Eva och är AI-assistent på AIidea Studio. Jag hjälper dig att hitta rätt lösning för ditt företag, berättar om priser och samarbete eller bokar en kostnadsfri konsultation. Vad vill du fråga om?',
      en: 'Hi! I am Eva, the AI assistant at AIidea Studio. I can help you find the right solution for your business, explain pricing and how we work, or book a free consultation. What would you like to ask?',
      acts: [] // samo powitanie, bez przycisków
    },
    hello: {
      pl: 'Cześć! W czym mogę pomóc?',
      sv: 'Hej! Vad kan jag hjälpa dig med?',
      en: 'Hi! How can I help you?',
      acts: MAIN
    },
    services: {
      pl: 'Pomagamy małym i średnim firmom w pięciu obszarach:\n• Automatyzacje: faktury, przypomnienia, raporty, przepływ danych\n• Strony WWW: projekt od zera, szybkie i mobilne\n• Chatboty: odpowiadają klientom 24/7, tak jak ja\n• AI video: rolki, reklamy, grafiki\n• Wdrożenia AI: analiza, wdrożenie i szkolenie zespołu\nKtóry obszar Cię interesuje?',
      sv: 'Vi hjälper små och medelstora företag inom fem områden:\n• Automatisering: fakturor, påminnelser, rapporter, dataflöden\n• Webbdesign: från grunden, snabbt och mobilvänligt\n• Chattbottar: svarar kunder dygnet runt, precis som jag\n• AI-video: reels, annonser, grafik\n• AI-implementering: analys, implementering och utbildning\nVilket område är du intresserad av?',
      en: 'We help small and medium-sized businesses in five areas:\n• Automation: invoices, reminders, reports, data flows\n• Websites: designed from scratch, fast and mobile-friendly\n• Chatbots: answer customers 24/7, just like me\n• AI video: reels, ads, graphics\n• AI implementation: analysis, rollout and team training\nWhich area interests you?',
      acts: ['q:automation', 'q:www', 'q:chatbot', 'q:video', 'q:implementation']
    },
    automation: {
      pl: 'Automatyzacje łączą programy, których już używasz: pocztę, kalendarz, arkusze, sklep, CRM i fakturowanie. Przykłady:\n• faktura tworzy się sama po płatności i trafia do klienta mailem\n• klient dostaje SMS lub e-mail z przypomnieniem o wizycie\n• zgłoszenia z formularzy i social mediów same trafiają do arkusza lub CRM\nProste automatyzacje uruchamiamy zwykle w kilka dni.',
      sv: 'Automatisering kopplar ihop program du redan använder: e-post, kalender, kalkylark, webbutik, CRM och fakturering. Exempel:\n• fakturan skapas automatiskt efter betalning och mejlas till kunden\n• kunden får en påminnelse om bokningen via sms eller e-post\n• förfrågningar från formulär och sociala medier hamnar direkt i kalkylark eller CRM\nEnkla automatiseringar startar vi oftast på några dagar.',
      en: 'Automation connects the tools you already use: e-mail, calendar, spreadsheets, online shop, CRM and invoicing. Examples:\n• the invoice is created automatically after payment and e-mailed to the customer\n• customers get an SMS or e-mail reminder about their appointment\n• enquiries from forms and social media land in your spreadsheet or CRM automatically\nSimple automations usually go live within a few days.',
      acts: ['go:#uslugi:t1', 'q:price', 'lead']
    },
    www: {
      pl: 'Projektujemy strony od zera, bez gotowych szablonów: dopasowane do Twojej marki i branży, szybkie na telefonie i przyjazne dla Google. Możemy dodać formularze połączone z kalendarzem oraz asystenta AI, takiego jak ja.',
      sv: 'Vi designar webbplatser från grunden, utan färdiga mallar: anpassade efter ditt varumärke och din bransch, snabba i mobilen och bra för Google. Vi kan lägga till formulär kopplade till kalendern och en AI-assistent som jag.',
      en: 'We design websites from scratch, with no ready-made templates: tailored to your brand and industry, fast on mobile and Google-friendly. We can add forms connected to your calendar and an AI assistant like me.',
      acts: ['go:#uslugi:t2', 'q:price', 'lead']
    },
    chatbot: {
      pl: 'Chatbot odpowiada Twoim klientom 24/7 na stronie, w Messengerze i na Instagramie. Zna ofertę, ceny i godziny otwarcia, umawia wizyty w kalendarzu i zbiera kontakty. Trudniejsze pytania przekazuje Tobie razem z historią rozmowy.\nWłaśnie rozmawiasz z przykładem takiego asystenta.',
      sv: 'En chattbot svarar dina kunder dygnet runt på webbplatsen, i Messenger och på Instagram. Den kan ert erbjudande, priser och öppettider, bokar tider i kalendern och samlar in kontakter. Svårare frågor skickas vidare till dig med hela konversationen.\nJust nu pratar du med ett exempel på en sådan assistent.',
      en: 'A chatbot answers your customers 24/7 on your website, in Messenger and on Instagram. It knows your offer, prices and opening hours, books appointments in your calendar and collects contact details. Harder questions are passed on to you with the full conversation.\nYou are talking to an example of such an assistant right now.',
      acts: ['go:#uslugi:t3', 'q:price', 'lead']
    },
    video: {
      pl: 'Z pomocą AI tworzymy krótkie filmy, rolki, reklamy, animacje logo i grafiki do postów, w spójnym stylu Twojej marki. Bez kosztownej sesji zdjęciowej, z lektorem i napisami.',
      sv: 'Med hjälp av AI skapar vi korta filmer, reels, annonser, logoanimationer och grafik för inlägg, i ditt varumärkes stil. Utan dyr fotografering, med speakerröst och undertexter.',
      en: 'With AI we create short videos, reels, ads, logo animations and post graphics in your brand style. No costly photo shoot, with voice-over and subtitles.',
      acts: ['go:#uslugi', 'q:price', 'lead']
    },
    implementation: {
      pl: 'Wdrożenie AI zaczynamy od rozmowy: sprawdzamy, które zadania zabierają Ci najwięcej czasu i gdzie AI da największy efekt. Potem wdrażamy, szkolimy zespół i zostajemy ze wsparciem. Startujemy od jednego procesu, żeby szybko było widać wyniki.',
      sv: 'AI-implementering börjar med ett samtal: vi ser vilka uppgifter som tar mest tid och var AI ger störst effekt. Sedan implementerar vi, utbildar teamet och finns kvar med support. Vi börjar med en process så att resultaten syns snabbt.',
      en: 'AI implementation starts with a conversation: we find the tasks that take up most of your time and where AI will have the biggest impact. Then we roll it out, train your team and stay on for support. We start with one process so you see results quickly.',
      acts: ['go:#uslugi:t5', 'q:process', 'lead']
    },
    price: {
      pl: 'Cena zależy od zakresu, dlatego nie podajemy cennika w ciemno. Po bezpłatnej konsultacji dostajesz pisemną wycenę ze stałą ceną i terminem, bez ukrytych opłat. Zaczynamy od jednego procesu, więc pierwszy krok nie wymaga dużego budżetu.',
      sv: 'Priset beror på omfattningen, därför ger vi inga priser i blindo. Efter en kostnadsfri konsultation får du en skriftlig offert med fast pris och tidsplan, utan dolda avgifter. Vi börjar med en process, så första steget kräver ingen stor budget.',
      en: 'The price depends on the scope, so we do not quote blindly. After a free consultation you get a written quote with a fixed price and timeline, with no hidden fees. We start with one process, so the first step does not need a big budget.',
      acts: ['lead', 'q:process']
    },
    time: {
      pl: 'Proste automatyzacje i chatboty zwykle zajmują kilka dni, większe wdrożenia kilka tygodni. Dokładny termin znasz przed startem, razem z wyceną.',
      sv: 'Enkla automatiseringar och chattbottar tar oftast några dagar, större projekt några veckor. Exakt tidsplan får du innan vi börjar, tillsammans med offerten.',
      en: 'Simple automations and chatbots usually take a few days, larger projects a few weeks. You know the exact timeline before we start, together with the quote.',
      acts: ['q:price', 'lead']
    },
    process: {
      pl: 'Współpraca ma cztery etapy:\n1. Rozmowa: bezpłatna konsultacja, 30–60 minut\n2. Plan i wycena: na piśmie, bez technicznego żargonu\n3. Wdrożenie: testy na przykładach z Twojej firmy i szkolenie zespołu\n4. Wsparcie: pilnujemy, żeby wszystko działało',
      sv: 'Samarbetet har fyra steg:\n1. Samtal: kostnadsfri konsultation, 30–60 minuter\n2. Plan och offert: skriftligt, utan teknisk jargong\n3. Implementering: tester på exempel från ditt företag och utbildning av teamet\n4. Support: vi ser till att allt fungerar',
      en: 'We work in four stages:\n1. Conversation: a free consultation, 30–60 minutes\n2. Plan and quote: in writing, with no technical jargon\n3. Rollout: testing on real examples from your business and team training\n4. Support: we make sure everything keeps working',
      acts: ['go:#proces', 'lead']
    },
    data: {
      pl: 'Rozwiązania działają na Twoich kontach i zostają Twoją własnością. Prosimy tylko o dostępy, które są naprawdę potrzebne, a dane Twoich klientów traktujemy zgodnie z RODO.',
      sv: 'Lösningarna körs på dina konton och förblir din egendom. Vi ber bara om de behörigheter som verkligen behövs och hanterar dina kunders data enligt GDPR.',
      en: 'The solutions run on your own accounts and remain your property. We only ask for the access we really need, and we handle your customers’ data in line with GDPR.',
      acts: ['go:#zasady', 'lead']
    },
    founder: {
      pl: 'AIidea Studio założył Karol Poniewierski. Prowadzi też własną firmę budowlaną, w której działają już wdrożenia AI i automatyzacje. Każdy projekt nadzoruje osobiście, więc masz jedną stałą osobę kontaktową.',
      sv: 'AIidea Studio grundades av Karol Poniewierski. Han driver även ett eget byggföretag där AI-lösningar och automatiseringar redan används. Han leder varje projekt personligen, så du har en fast kontaktperson.',
      en: 'AIidea Studio was founded by Karol Poniewierski. He also runs his own construction company, where AI solutions and automations are already in use. He oversees every project personally, so you have one dedicated contact person.',
      acts: ['go:o-nas.html', 'q:experience', 'lead']
    },
    experience: {
      pl: 'Nasze rozwiązania działają w praktyce, m.in. w firmie budowlanej założyciela: automatyczne przypomnienia o fakturach, bot z materiałami szkoleniowymi i inne automatyzacje. Przykłady projektów znajdziesz w portfolio.',
      sv: 'Våra lösningar används i praktiken, bland annat i grundarens byggföretag: automatiska fakturapåminnelser, en bot med utbildningsmaterial och andra automatiseringar. Exempel på projekt finns i portfolion.',
      en: 'Our solutions work in practice, including in the founder’s construction company: automatic invoice reminders, a bot with training materials and other automations. You will find project examples in the portfolio.',
      acts: ['go:portfolio.html', 'lead']
    },
    contact: {
      pl: 'Najprościej umówić bezpłatną konsultację (30–60 minut, bez zobowiązań). Możesz też napisać bezpośrednio:\n• e-mail: ' + MAIL + '\n• telefon i WhatsApp: +46 76 223 87 21\nOdpowiadamy w ciągu 24 godzin.',
      sv: 'Enklast är att boka en kostnadsfri konsultation (30–60 minuter, utan förpliktelser). Du kan också skriva direkt:\n• e-post: ' + MAIL + '\n• telefon och WhatsApp: +46 76 223 87 21\nVi svarar inom 24 timmar.',
      en: 'The easiest way is to book a free consultation (30–60 minutes, no obligation). You can also contact us directly:\n• e-mail: ' + MAIL + '\n• phone and WhatsApp: +46 76 223 87 21\nWe reply within 24 hours.',
      acts: ['lead', 'wa', 'mail']
    },
    tech: {
      pl: 'Nie musisz znać się na technologii. Wszystko konfigurujemy za Ciebie, a potem pokazujemy Tobie i zespołowi krok po kroku, jak z tego korzystać.',
      sv: 'Du behöver inte kunna teknik. Vi ställer in allt åt dig och visar sedan dig och teamet steg för steg hur det används.',
      en: 'You do not need to be technical. We set everything up for you and then show you and your team step by step how to use it.',
      acts: ['q:process', 'lead']
    },
    fail: {
      pl: 'Przed uruchomieniem testujemy rozwiązanie na prawdziwych przykładach z Twojej firmy, a po starcie poprawiamy to, co trzeba. Zaczynamy od małego kroku, więc ryzyko jest niewielkie.',
      sv: 'Innan start testar vi lösningen på riktiga exempel från ditt företag, och efter start justerar vi det som behövs. Vi börjar med ett litet steg, så risken är liten.',
      en: 'Before launch we test the solution on real examples from your business, and after launch we fix whatever needs fixing. We start with a small step, so the risk is low.',
      acts: ['q:process', 'lead']
    },
    support: {
      pl: 'Nie znikamy po wdrożeniu. Odpowiadamy na pytania, sprawdzamy wyniki, poprawiamy i rozwijamy rozwiązanie razem z Twoją firmą.',
      sv: 'Vi försvinner inte efter lanseringen. Vi svarar på frågor, följer upp resultaten, förbättrar och utvecklar lösningen tillsammans med ditt företag.',
      en: 'We do not disappear after launch. We answer questions, check the results, improve and develop the solution together with your business.',
      acts: ['q:process', 'lead']
    },
    location: {
      pl: 'Pracujemy z firmami online, więc lokalizacja nie jest przeszkodą. Konsultacja może odbyć się online lub na miejscu. Rozmawiamy po polsku, szwedzku i angielsku.',
      sv: 'Vi arbetar med företag online, så platsen är inget hinder. Konsultationen kan ske online eller på plats. Vi pratar polska, svenska och engelska.',
      en: 'We work with businesses online, so location is not an obstacle. The consultation can take place online or in person. We speak Polish, Swedish and English.',
      acts: ['lead']
    },
    language: {
      pl: 'Mogę rozmawiać po polsku, szwedzku i angielsku. Współpracę też prowadzimy w tych trzech językach.',
      sv: 'Jag kan prata polska, svenska och engelska. Samarbetet sker också på dessa tre språk.',
      en: 'I can chat in Polish, Swedish and English. We also work with clients in these three languages.',
      acts: MAIN
    },
    whoareyou: {
      pl: 'Jestem Eva, asystentka AI w AIidea Studio. Odpowiadam na pytania o ofertę i współpracę, a sprawy wiążące, jak wycena, przekazuję naszemu zespołowi.',
      sv: 'Jag är Eva, AI-assistent på AIidea Studio. Jag svarar på frågor om erbjudandet och samarbetet, och bindande frågor som offerter lämnar jag över till vårt team.',
      en: 'I am Eva, the AI assistant at AIidea Studio. I answer questions about our services and how we work, and binding matters such as quotes are handled by our team.',
      acts: ['q:chatbot', 'lead']
    },
    industries: {
      pl: 'Pracujemy z małymi i średnimi firmami z różnych branż: warsztaty, gabinety i salony, firmy budowlane i remontowe, sklepy internetowe, usługi lokalne. Rozwiązanie zawsze dopasowujemy do tego, jak działa konkretna firma.',
      sv: 'Vi arbetar med små och medelstora företag i olika branscher: verkstäder, kliniker och salonger, bygg- och renoveringsföretag, webbutiker och lokala tjänster. Lösningen anpassas alltid efter hur just ditt företag fungerar.',
      en: 'We work with small and medium-sized businesses across industries: workshops, clinics and salons, construction and renovation firms, online shops and local services. We always tailor the solution to how your business actually works.',
      acts: ['q:services', 'lead']
    },
    tools: {
      pl: 'Pracujemy na sprawdzonych narzędziach: przede wszystkim Claude (asystenci, analizy, budowa automatyzacji), Codex i Antigravity (programowanie z agentami AI), Make i n8n (automatyzacje), Google Workspace, WhatsApp Business, Telegram oraz Meta (Messenger, Instagram). Dobieramy je do zadania, a nie odwrotnie.',
      sv: 'Vi arbetar med beprövade verktyg: främst Claude (assistenter, analyser, automatiseringar), Codex och Antigravity (utveckling med AI-agenter), Make och n8n (automatisering), Google Workspace, WhatsApp Business, Telegram och Meta (Messenger, Instagram). Vi väljer verktyg efter uppgiften, inte tvärtom.',
      en: 'We work with proven tools: above all Claude (assistants, analysis, building automations), Codex and Antigravity (development with AI agents), Make and n8n (automation), Google Workspace, WhatsApp Business, Telegram and Meta (Messenger, Instagram). We pick tools to fit the task, not the other way round.',
      acts: ['q:services', 'lead']
    },
    calc: {
      pl: 'Na stronie jest kalkulator oszczędności: ustawiasz, ile godzin tygodniowo zabierają Ci maile, faktury, umawianie wizyt i przepisywanie danych, a on pokazuje szacunek odzyskanego czasu i pieniędzy.',
      sv: 'På sidan finns en besparingskalkylator: du anger hur många timmar i veckan e-post, fakturor, bokningar och dataöverföring tar, och den visar en uppskattning av sparad tid och pengar.',
      en: 'There is a savings calculator on the page: set how many hours a week e-mails, invoices, bookings and data entry take, and it shows an estimate of the time and money you could save.',
      acts: ['go:#kalkulator', 'lead']
    },
    guide: {
      pl: 'Mamy darmowy poradnik PDF „10 procesów w małej firmie, które warto zautomatyzować”. Pobierzesz go w stopce strony, w kolumnie „Materiały”.',
      sv: 'Vi har en gratis PDF-guide, ”10 processer i småföretag som är värda att automatisera”. Du laddar ner den längst ner på sidan, under ”Material”.',
      en: 'We have a free PDF guide, “10 small-business processes worth automating”. You can download it in the page footer, under “Resources”.',
      acts: ['lead']
    },
    report: {
      pl: 'Po bezpłatnej konsultacji dostajesz raport z audytu: mapę zadań z czasem, trzy rekomendacje z priorytetami, szacunek odzyskanych godzin oraz plan wdrożenia ze stałą wyceną. Przykładowy raport możesz obejrzeć na stronie.',
      sv: 'Efter den kostnadsfria konsultationen får du en rapport: en karta över uppgifter och tid, tre prioriterade rekommendationer, uppskattad tidsvinst och en plan med fast pris. En exempelrapport finns på sidan.',
      en: 'After the free consultation you get an audit report: a map of tasks and time, three prioritised recommendations, an estimate of hours saved, and a rollout plan with a fixed quote. You can view a sample report on the page.',
      acts: ['go:#raport', 'lead']
    },
    thanks: {
      pl: 'Proszę bardzo! Jeśli chcesz, umówię Ci bezpłatną konsultację. Możesz też pytać dalej.',
      sv: 'Varsågod! Om du vill kan jag boka en kostnadsfri konsultation. Du kan också fråga vidare.',
      en: 'You are welcome! If you like, I can book a free consultation for you. Feel free to keep asking.',
      acts: ['lead', 'q:services']
    },
    fallback: {
      pl: 'Nie jestem pewna, czy dobrze rozumiem. Mogę opowiedzieć o usługach, cenach i przebiegu współpracy albo umówić bezpłatną konsultację. Na bardziej szczegółowe pytania najlepiej odpowie nasz zespół.',
      sv: 'Jag är inte säker på att jag förstår. Jag kan berätta om tjänster, priser och samarbetet eller boka en kostnadsfri konsultation. Mer detaljerade frågor besvarar vårt team bäst.',
      en: 'I am not sure I understand. I can tell you about our services, pricing and how we work, or book a free consultation. Our team is best placed to answer more detailed questions.',
      acts: MAIN.concat(['wa'])
    }
  };

  // Zapis na konsultację
  var LEAD = {
    pl: { start: 'Świetnie! Zadam trzy krótkie pytania, a potem przygotuję wiadomość do naszego zespołu. Jak masz na imię?',
      need: 'Miło Cię poznać, {n}! Czym zajmuje się Twoja firma i co zabiera Wam najwięcej czasu?',
      contact: 'Dziękuję. Jak możemy się z Tobą skontaktować? Podaj e-mail lub numer telefonu.',
      bad: 'Ten kontakt wygląda na niepełny. Podaj proszę adres e-mail lub numer telefonu.',
      done: 'Gotowe! Wiadomość jest przygotowana. Wybierz, jak chcesz ją wysłać, a odpowiemy w ciągu 24 godzin.',
      cancel: 'Jasne, przerywam. W czym jeszcze mogę pomóc?',
      hello: 'Dzień dobry, chcę umówić bezpłatną konsultację.', f: ['Imię', 'Firma i potrzeba', 'Kontakt'],
      sig: '(wiadomość przygotowana przez Evę na stronie AIidea Studio)', subj: 'Bezpłatna konsultacja – AIidea Studio' },
    sv: { start: 'Toppen! Jag ställer tre korta frågor och förbereder sedan ett meddelande till vårt team. Vad heter du?',
      need: 'Trevligt att träffas, {n}! Vad gör ditt företag och vad tar mest tid hos er?',
      contact: 'Tack. Hur kan vi nå dig? Ange e-post eller telefonnummer.',
      bad: 'Kontaktuppgiften verkar ofullständig. Ange en e-postadress eller ett telefonnummer.',
      done: 'Klart! Meddelandet är förberett. Välj hur du vill skicka det, så svarar vi inom 24 timmar.',
      cancel: 'Okej, jag avbryter. Vad mer kan jag hjälpa till med?',
      hello: 'Hej, jag vill boka en kostnadsfri konsultation.', f: ['Namn', 'Företag och behov', 'Kontakt'],
      sig: '(meddelandet förbereddes av Eva på AIidea Studios webbplats)', subj: 'Kostnadsfri konsultation – AIidea Studio' },
    en: { start: 'Great! I will ask three short questions and then prepare a message for our team. What is your name?',
      need: 'Nice to meet you, {n}! What does your business do, and what takes up most of your time?',
      contact: 'Thank you. How can we reach you? Please enter your e-mail or phone number.',
      bad: 'That contact looks incomplete. Please enter an e-mail address or a phone number.',
      done: 'Done! Your message is ready. Choose how you want to send it, and we will reply within 24 hours.',
      cancel: 'Sure, I have stopped. What else can I help you with?',
      hello: 'Hello, I would like to book a free consultation.', f: ['Name', 'Business and needs', 'Contact'],
      sig: '(message prepared by Eva on the AIidea Studio website)', subj: 'Free consultation – AIidea Studio' }
  };

  // ---------- Rozpoznawanie tematu ----------
  // Słowa po normalizacji (małe litery, bez polskich/szwedzkich znaków).
  // 'słowo' = początek wyrazu, '=słowo' = dokładnie ten wyraz, 'dwa słowa' = fraza (liczy się podwójnie).
  var K = {
    calc: ['kalkulator', 'policz', 'oszczedz', 'ile zaoszczedz', 'calculator', 'calculate', 'savings', 'kalkylator', 'rakna', 'spara', 'besparing'],
    report: ['raport z', 'przykladowy raport', 'audyt', 'po konsultacji', 'co dostane', 'co dostaje', 'sample report', 'audit report', 'what do i get', 'exempelrapport', 'vad far jag'],
    guide: ['poradnik', '=pdf', 'artykul', '=blog', 'e book', 'ebook', 'guide', 'article', 'download', 'pobra', 'guid', 'artikel', 'ladda ner'],
    tools: ['narzedzi', 'chatgpt', '=gpt', 'openai', 'claude', '=make', '=n8n', 'google workspace', 'telegram', 'codex', 'antigravity', 'tools', 'software', 'verktyg', 'aplikac', 'platform'],
    whoareyou: ['kim jestes', 'jestes bot', 'jestes czlowiek', 'jestes ai', 'czy to bot', '=eva', '=ewa', 'vem ar du', 'ar du en bot', 'ar du en robot', 'who are you', 'are you a bot', 'are you human', 'are you real', 'robot', 'czlowiek', 'human', 'manniska'],
    price: ['cen', 'koszt', 'kosztuj', 'budzet', 'drog', 'tanio', '=zl', '=pln', '=sek', '=kr', 'placi', 'oplat', 'wycen', 'price', 'pricing', 'cost', 'how much', 'budget', 'expensive', 'cheap', 'quote', 'pris', 'kost', 'offert', 'vad kostar', 'avgift', 'dyr', 'billig'],
    time: ['ile trwa', 'ile czasu', 'zajmie', 'jak szybko', 'jak dlugo', 'czas realiz', 'kiedy', 'trwa', 'szybko', 'how long', 'timeline', 'deadline', 'when', 'how fast', 'hur lang tid', 'hur snabbt', 'nar ', '=tid', 'veck', 'dni', 'tygod'],
    process: ['jak pracujecie', 'wspolprac', 'proces', 'etap', 'krok', 'jak to wyglada', 'jak wyglada', 'jak zaczac', 'how do you work', 'how does it work', 'process', 'steps', 'get started', 'samarbet', 'hur arbetar', 'hur gar', 'hur funkar', 'steg'],
    data: ['rodo', 'dane', 'danych', 'bezpiecz', 'prywatn', 'poufn', 'gdpr', 'security', 'secure', 'privacy', '=data', 'sakerhet', 'saker', 'dataskydd', 'integritet'],
    founder: ['karol', 'wlascicie', 'zalozyc', '=kto', 'kim jestescie', 'zespol', 'founder', 'owner', 'team', 'who is behind', 'who are you guys', 'vem ar', 'grundare', 'agare'],
    experience: ['doswiadcz', 'budowla', 'budowl', 'budow', 'portfolio', 'realizac', 'przyklad', 'referenc', 'opini', 'case', 'experience', 'construction', 'example', 'reference', 'review', 'erfarenhet', 'bygg', 'exempel', 'referens'],
    contact: ['kontakt', 'telefon', '=mail', 'email', 'e mail', 'zadzwon', 'napisz', 'whatsapp', 'konsultac', 'spotkan', 'umow', 'rozmow', 'contact', '=call', 'phone', 'meeting', 'book', 'consult', 'reach', 'ring', 'mejl', 'mote', 'boka', 'samtal', 'konsultation'],
    tech: ['technolog', 'nie znam sie', 'nie znam', 'programow', 'trudne', 'skomplikow', 'technical', 'not tech', 'complicated', 'teknik', 'svart', 'kodning'],
    fail: ['nie sprawdzi', 'nie zadziala', 'nie dziala', 'gwaranc', 'ryzyk', 'zwrot', 'guarantee', 'risk', 'doesnt work', 'not work', 'refund', 'garanti', 'risk', 'fungerar inte'],
    support: ['wsparc', 'pomoc po', 'po wdrozeniu', 'serwis', 'utrzyman', 'poprawk', 'support', 'maintenance', 'after launch', 'underhall', 'efter lansering'],
    location: ['gdzie', 'lokalizac', 'miasto', 'polsk', 'szwecj', 'zdaln', 'online', 'na miejscu', 'where', 'located', 'remote', 'sweden', 'poland', 'var finns', 'var ligger', 'sverige', 'polen', 'distans'],
    language: ['jezyk', 'po polsku', 'po angielsku', 'po szwedzku', 'language', 'english', 'swedish', 'polish', 'sprak', 'svenska', 'engelska', 'polska'],
    industries: ['branz', 'warsztat', 'gabinet', 'salon', 'restaurac', 'sklep', 'fryzjer', 'kosmety', 'industry', 'industries', 'workshop', 'clinic', 'restaurant', 'shop', 'bransch', 'verkstad', 'klinik', 'butik', 'frisor'],
    automation: ['automatyz', 'automat', 'faktur', 'przypomn', '=crm', 'arkusz', 'excel', 'integrac', 'zapier', '=n8n', 'raport', 'automation', 'automate', 'invoice', 'reminder', 'workflow', 'spreadsheet', 'report', 'automatiser', 'paminnelse', 'kalkylark', 'rapport'],
    www: ['stron', '=www', 'witryn', 'website', 'web site', 'webpage', 'landing', 'hemsid', 'webbsid', 'webbplats', 'webbdesign', 'wordpress', 'sklep internet', 'online shop', 'webbutik'],
    chatbot: ['chatbot', 'chat bot', '=bot', 'boty', 'botow', 'asystent', 'messenger', 'instagram', '=czat', 'chattbot', 'chatbots', 'assistant', 'assistent', 'kundtjanst', 'customer service'],
    video: ['wideo', 'video', 'film', 'rolk', 'reel', 'grafik', 'animac', '=logo', 'reklam', 'tiktok', 'posty', 'postow', 'graphic', 'animation', 'ads', 'advert', 'grafisk', 'annons', 'bild'],
    implementation: ['wdroz', 'audyt', 'analiz', 'szkolen', 'strategi', 'implement', 'training', 'audit', 'analysis', 'utbild', 'inforande', 'implementer', 'ai w firmie', 'ai dla firmy'],
    services: ['uslug', 'ofert', 'oferujecie', 'co robicie', 'czym sie zajmujecie', 'w czym pomoc', 'co mozecie', 'tjanst', 'erbjud', 'service', 'offer', 'what do you do', 'what can you', 'vad gor ni', 'vad erbjuder'],
    thanks: ['dzieki', 'dziekuj', '=thx', 'thanks', 'thank', '=tack', 'tusen tack', 'super', 'ok dzieki'],
    greet: ['czesc', '=hej', '=hejka', 'witam', 'witaj', 'dzien dobry', 'siema', '=elo', 'hello', '=hi', '=hey', '=hallo', 'god dag', 'good morning', 'good afternoon', 'hejsan', 'tjena', 'halo']
  };
  // Kolejność przy remisie: konkretne tematy przed ogólnymi.
  var ORDER = ['whoareyou', 'calc', 'report', 'guide', 'tools', 'price', 'time', 'data', 'fail', 'tech', 'support', 'founder', 'experience', 'process', 'contact', 'location', 'language', 'automation', 'www', 'chatbot', 'video', 'implementation', 'industries', 'services', 'thanks', 'greet'];

  var STOP = ['anuluj', 'przerwij', 'stop', 'cancel', 'avbryt', 'koniec', 'nevermind'];
  var LANGW = {
    pl: ['jak', 'ile', 'czy', 'co', 'jest', 'sie', 'nie', 'dla', 'mam', 'moge', 'chce', 'firma', 'firmy', 'jakie', 'czesc', 'dzien', 'dobry', 'prosze', 'mnie', 'was', 'o', 'na', 'w', 'z', 'kosztuje', 'macie', 'robicie', 'moja', 'moje', 'potrzebuje', 'dzieki', 'witam'],
    sv: ['och', 'jag', 'vad', 'hur', 'ni', 'ar', 'det', 'kostar', 'har', 'kan', 'vill', 'mitt', 'foretag', 'vilka', 'med', 'att', 'om', 'tack', 'hejsan', 'behover', 'er', 'jobbar', 'gor', 'ett', 'inte', 'tjena'],
    en: ['the', 'what', 'how', 'do', 'you', 'is', 'are', 'can', 'much', 'does', 'your', 'my', 'we', 'hello', 'hi', 'about', 'with', 'and', 'for', 'need', 'want', 'business', 'company', 'thanks', 'cost', 'price', 'hey', 'have', 'it']
  };

  function norm(s) {
    return String(s).toLowerCase().replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/æ/g, 'ae')
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function tokens(s) { return norm(s).split(/[^a-z0-9]+/).filter(Boolean); }

  function match(text) {
    var tk = tokens(text), joined = ' ' + tk.join(' ') + ' ';
    var best = null, bestScore = 0;
    ORDER.forEach(function (intent) {
      var score = 0;
      K[intent].forEach(function (k) {
        if (k.indexOf(' ') > -1) { if (joined.indexOf(' ' + k) > -1) score += 2; }
        else if (k.charAt(0) === '=') { if (tk.indexOf(k.slice(1)) > -1) score += 1; }
        else if (tk.some(function (t) { return t.indexOf(k) === 0; })) score += 1;
      });
      if (score > bestScore) { best = intent; bestScore = score; }
    });
    return best;
  }

  function detectLang(text, fallback) {
    var tk = tokens(text), sc = {};
    Object.keys(LANGW).forEach(function (l) {
      sc[l] = tk.filter(function (t) { return LANGW[l].indexOf(t) > -1; }).length;
    });
    if (/[ąćęłńśźż]/i.test(text)) sc.pl += 2;
    if (/[åäö]/i.test(text)) sc.sv += 2;
    var best = fallback, top = 0;
    Object.keys(sc).forEach(function (l) { if (sc[l] > top) { top = sc[l]; best = l; } });
    var tie = Object.keys(sc).filter(function (l) { return sc[l] === top; }).length > 1;
    if (!top || tie || sc[fallback] === top) return fallback;
    return best;
  }

  // ---------- Stan ----------
  var app = document.getElementById('app');
  function siteLang() {
    var m = app && /lang-(pl|sv|en)/.exec(app.className);
    return m ? m[1] : 'pl';
  }
  var log = [];
  // każde wejście na stronę = świeża rozmowa (samo powitanie), bez wczytywania starej
  try { sessionStorage.removeItem(LOG_KEY); } catch (e) {}
  var flow = null; // { step: 'name'|'need'|'contact', name, need, lang }
  function save() { try { sessionStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-60))); } catch (e) {} }

  // ---------- Interfejs ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var ICON_CHAT = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"></path><path d="M9 11h.01M12 11h.01M15 11h.01"></path></svg>';
  var ICON_X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var ICON_SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ICON_RESET = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path></svg>';

  var root = el('div', 'eva');
  root.innerHTML =
    '<div class="eva-tease" hidden><button type="button" class="eva-tease-x" aria-label="×">×</button><p></p></div>' +
    '<section class="eva-panel" role="dialog" aria-modal="false" hidden>' +
      '<header class="eva-head"><span class="eva-av" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 1c.7 5.3 2.9 7.6 8.5 8.5-5.6.9-7.8 3.2-8.5 8.5-.7-5.3-2.9-7.6-8.5-8.5C9.1 8.6 11.3 6.3 12 1z" fill="currentColor"></path></svg></span>' +
        '<span class="eva-who"><b>Eva</b><small><i class="eva-dot"></i><span class="eva-sub"></span></small></span>' +
        '<button type="button" class="eva-ico eva-reset">' + ICON_RESET + '</button>' +
        '<button type="button" class="eva-ico eva-x">' + ICON_X + '</button></header>' +
      '<div class="eva-stage" aria-hidden="true"><span class="eva-big"><span class="eo-orb eo-o1"><i></i></span><span class="eo-orb eo-o2"><i></i></span><span class="eo-core"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 1c.7 5.3 2.9 7.6 8.5 8.5-5.6.9-7.8 3.2-8.5 8.5-.7-5.3-2.9-7.6-8.5-8.5C9.1 8.6 11.3 6.3 12 1z" fill="#fff"></path><path d="M19 15.5c.3 2 1 2.8 3 3.1-2 .3-2.7 1.1-3 3.1-.3-2-1-2.8-3-3.1 2-.3 2.7-1.1 3-3.1z" fill="#fff" opacity=".85"></path></svg></span></span><span class="eva-wave">' + new Array(29).join('<i></i>') + '</span></div>' +
      '<div class="eva-log" aria-live="polite"></div>' +
      '<form class="eva-form" autocomplete="off"><input class="eva-in" type="text" maxlength="400"><button type="submit" class="eva-send">' + ICON_SEND + '</button></form>' +
      '<p class="eva-note"></p>' +
    '</section>' +
    '<button type="button" class="eva-fab" aria-expanded="false"><span class="eva-fab-i">' + ICON_CHAT + '</span><span class="eva-fab-x">' + ICON_X + '</span><span class="eva-fab-dot" aria-hidden="true"></span></button>';
  document.body.appendChild(root);

  var panel = root.querySelector('.eva-panel'), logEl = root.querySelector('.eva-log');
  var form = root.querySelector('.eva-form'), input = root.querySelector('.eva-in');
  var fab = root.querySelector('.eva-fab'), tease = root.querySelector('.eva-tease');

  function applyUI() {
    var l = siteLang(), t = UI[l];
    root.classList.toggle('eva-light', /\blight\b/.test(app ? app.className : ''));
    root.querySelector('.eva-sub').textContent = t.sub;
    root.querySelector('.eva-note').textContent = t.note;
    input.placeholder = t.ph;
    input.setAttribute('aria-label', t.ph);
    root.querySelector('.eva-send').setAttribute('aria-label', t.send);
    root.querySelector('.eva-x').setAttribute('aria-label', t.close);
    root.querySelector('.eva-reset').setAttribute('aria-label', t.reset);
    root.querySelector('.eva-reset').title = t.reset;
    panel.setAttribute('aria-label', 'Eva – ' + t.sub);
    fab.setAttribute('aria-label', panel.hidden ? t.open : t.close);
    tease.querySelector('p').textContent = t.tease;
    renderLog();
  }
  if (app && window.MutationObserver) new MutationObserver(applyUI).observe(app, { attributes: true, attributeFilter: ['class'] });

  function actLabel(a, l) {
    var t = UI[l];
    if (a.indexOf('q:') === 0) return t.q[a.slice(2)] || a.slice(2);
    if (a.indexOf('go:') === 0) return t.see;
    if (a === 'lead') return t.lead;
    if (a.indexOf('wa') === 0) return a === 'wa' ? t.waShort : t.wa;
    if (a.indexOf('mail') === 0) return a === 'mail' ? t.mailShort : t.mail;
    return a;
  }
  function waHref(msg) { return 'https://wa.me/' + WA + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  function mailHref(msg, subj) {
    return 'mailto:' + MAIL + (msg ? '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(msg) : '');
  }

  function renderMsg(m, isLast) {
    var row = el('div', 'eva-row ' + (m.r === 'u' ? 'eva-u' : 'eva-b'));
    var b = el('div', 'eva-msg');
    String(m.t).split('\n').forEach(function (line, i) {
      if (i) b.appendChild(document.createElement('br'));
      b.appendChild(document.createTextNode(line));
    });
    row.appendChild(b);
    if (m.r === 'b' && m.a && m.a.length && isLast) {
      var acts = el('div', 'eva-acts'), l = m.l || siteLang();
      m.a.forEach(function (a) {
        var node;
        if (a.indexOf('wa') === 0 || a.indexOf('mail') === 0) {
          var payload = a.indexOf('=') > -1 ? decodeURIComponent(a.slice(a.indexOf('=') + 1)) : '';
          node = el('a', 'eva-act' + (payload ? ' eva-act-main' : ''), actLabel(a, l));
          node.href = a.indexOf('wa') === 0 ? waHref(payload) : mailHref(payload, LEAD[m.l || l].subj);
          if (a.indexOf('wa') === 0) { node.target = '_blank'; node.rel = 'noopener'; }
        } else {
          node = el('button', 'eva-act' + (a === 'lead' ? ' eva-act-main' : ''), actLabel(a, l));
          node.type = 'button';
          node.addEventListener('click', function () { onAct(a, l); });
        }
        acts.appendChild(node);
      });
      row.appendChild(acts);
    }
    return row;
  }
  function renderLog() {
    logEl.textContent = '';
    log.forEach(function (m, i) { logEl.appendChild(renderMsg(m, i === log.length - 1)); });
    if (typing) logEl.appendChild(typing.n);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function push(m) { log.push(m); save(); renderLog(); }
  var typing = null;
  function botSay(text, acts, l) {
    if (typing) { var prev = typing; clearTimeout(prev.t); typing = null; prev.n.remove(); push(prev.m); }
    var n = el('div', 'eva-row eva-b');
    n.innerHTML = '<div class="eva-msg eva-typing"><i></i><i></i><i></i></div>';
    logEl.appendChild(n);
    logEl.scrollTop = logEl.scrollHeight;
    talk(true);
    var delay = Math.min(1400, 450 + text.length * 4);
    var msg = { r: 'b', t: text, a: acts || [], l: l };
    typing = { n: n, m: msg, t: setTimeout(function () { typing = null; n.remove(); push(msg); talk(false); }, delay) };
  }
  // fala w nagłówku „mówi”, gdy Eva odpowiada
  var talkT = 0;
  function talk(on) {
    clearTimeout(talkT);
    if (on) root.classList.add('eva-talk');
    else talkT = setTimeout(function () { root.classList.remove('eva-talk'); }, 900);
  }

  function answer(intent, l) {
    var a = A[intent] || A.fallback;
    botSay(a[l], a.acts, l);
  }

  function startLead(l) {
    flow = { step: 'name', lang: l };
    botSay(LEAD[l].start, [], l);
  }
  function leadStep(text) {
    var L = LEAD[flow.lang], l = flow.lang;
    if (flow.step === 'name') {
      flow.name = text.slice(0, 60);
      flow.step = 'need';
      botSay(L.need.replace('{n}', flow.name), [], l);
    } else if (flow.step === 'need') {
      flow.need = text.slice(0, 400);
      flow.step = 'contact';
      botSay(L.contact, [], l);
    } else {
      var digits = text.replace(/\D/g, '').length;
      if (!/\S+@\S+\.\S+/.test(text) && digits < 7) { botSay(L.bad, [], l); return; }
      var msg = L.hello + '\n\n' + L.f[0] + ': ' + flow.name + '\n' + L.f[1] + ': ' + flow.need + '\n' + L.f[2] + ': ' + text.slice(0, 120) + '\n\n' + L.sig;
      flow = null;
      var enc = encodeURIComponent(msg);
      botSay(L.done + '\n\n' + msg.split('\n\n').slice(1, 2).join(''), ['wa=' + enc, 'mail=' + enc], l);
    }
  }

  function userSays(text, l) {
    push({ r: 'u', t: text });
    var nt = norm(text).trim();
    if (flow) {
      if (STOP.some(function (s) { return nt.indexOf(s) === 0; })) {
        var fl = flow.lang; flow = null; botSay(LEAD[fl].cancel, MAIN, fl); return;
      }
      leadStep(text);
      return;
    }
    var intent = match(text);
    // Zapis na konsultację, gdy ktoś wprost chce się umówić
    if (intent === 'contact' && /umow|umawi|book|boka|zapis|konsultac|consult/.test(nt)) { startLead(l); return; }
    if (intent === 'greet' && log.some(function (m) { return m.r === 'b'; })) intent = 'hello';
    answer(intent || 'fallback', l);
  }

  function onAct(a, l) {
    l = l || siteLang();
    if (a.indexOf('q:') === 0) {
      flow = null;
      var intent = a.slice(2);
      push({ r: 'u', t: UI[l].q[intent] });
      answer(intent, l);
    } else if (a === 'lead') {
      push({ r: 'u', t: UI[l].lead });
      startLead(l);
    } else if (a.indexOf('go:') === 0) {
      var parts = a.slice(3).split(':');
      if (parts[0].charAt(0) !== '#') { location.href = parts[0]; return; }
      if (parts[1]) { var r = document.getElementById(parts[1]); if (r) r.checked = true; }
      // moduły w oknach (narzędzia, kalkulator, raport) otwierają się zamiast przewijania
      if (window.aiDock && window.aiDock.open(parts[0])) { setOpen(false); return; }
      var target = document.querySelector(parts[0]);
      var home = document.body.getAttribute('data-home');
      if (!target && home) { location.href = home + parts[0]; return; }
      if (target && target.tagName === 'DETAILS') target.open = true;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.matchMedia('(max-width: 520px)').matches) setOpen(false);
    }
  }

  function setOpen(on, intent) {
    panel.hidden = !on;
    root.classList.toggle('eva-open', on);
    fab.setAttribute('aria-expanded', String(on));
    hideTease(true);
    applyUI();
    if (on) {
      var l = siteLang();
      if (intent === 'lead') { push({ r: 'u', t: UI[l].lead }); startLead(l); }
      else if (intent && A[intent]) { push({ r: 'u', t: UI[l].q[intent] || UI[l].open }); answer(intent, l); }
      else if (!log.length) answer('greet', l);
      setTimeout(function () { if (!window.matchMedia('(hover: none)').matches) input.focus(); }, 60);
    }
  }

  fab.addEventListener('click', function () { setOpen(panel.hidden); });
  root.querySelector('.eva-x').addEventListener('click', function () { setOpen(false); fab.focus(); });
  root.querySelector('.eva-reset').addEventListener('click', function () {
    log = []; flow = null; save(); renderLog(); answer('greet', siteLang()); input.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    userSays(text, flow ? flow.lang : detectLang(text, siteLang()));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

  // Przyciski na stronie z atrybutem data-eva otwierają czat (opcjonalnie od razu na danym temacie)
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-eva]');
    if (!t) return;
    e.preventDefault();
    setOpen(true, t.getAttribute('data-eva') || '');
  });

  // Dymek powitalny po kilku sekundach (raz na sesję)
  function hideTease(remember) {
    tease.hidden = true;
    if (remember) try { sessionStorage.setItem(TEASE_KEY, '1'); } catch (e) {}
  }
  tease.querySelector('p').addEventListener('click', function () { setOpen(true); });
  tease.querySelector('.eva-tease-x').addEventListener('click', function () { hideTease(true); });
  var teased = false;
  try { teased = sessionStorage.getItem(TEASE_KEY) === '1'; } catch (e) {}
  if (!teased && !log.length) setTimeout(function () { if (panel.hidden) tease.hidden = false; }, 7000);

  applyUI();
})();
