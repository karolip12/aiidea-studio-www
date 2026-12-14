// Opinie klientów z Google, wyświetlane w okienku po lewej stronie podczas przewijania.
// Wklejaj tu WYŁĄCZNIE prawdziwe opinie z profilu firmy w Google (tekst bez zmian).
// Gdy lista jest pusta, okienko się nie pokazuje.
//
// example: true  -> okienko pokazuje oznaczenie „Przykładowe opinie (podgląd)”.
// Po wklejeniu prawdziwych opinii ustaw example: false i podaj googleUrl.
//
// Format wpisu:
// { name: 'Anna K.', rating: 5, date: '2026-11', text: 'Treść opinii skopiowana z Google.' },
window.AIIDEA_REVIEWS = {
  example: true,
  // Link do opinii firmy w Google (Wizytówka Google / Google Business Profile)
  googleUrl: '',
  items: [
    { name: 'Przykład: właścicielka salonu', rating: 5, date: '2026-11', text: 'Chatbot odpowiada klientkom na Instagramie nawet w nocy i sam proponuje wolne terminy. Telefon dzwoni dużo rzadziej, a kalendarz jest pełniejszy.' },
    { name: 'Przykład: firma remontowa', rating: 5, date: '2026-10', text: 'Faktury i przypomnienia o płatnościach wysyłają się same. Wszystko zostało jasno wyjaśnione, a wycenę dostaliśmy na piśmie przed startem.' },
    { name: 'Przykład: sklep internetowy', rating: 5, date: '2026-09', text: 'Zamówienia trafiają automatycznie do arkusza, a w poniedziałek rano mamy gotowy raport sprzedaży. Szybki kontakt i konkretne wsparcie po wdrożeniu.' }
  ]
};
