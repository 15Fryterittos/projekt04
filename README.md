# Ogólny opis aplikacji:

Aplikacja do zarządzania informacjami o rybach (gatunki + opis + srodowisko + wpisy użytkowników ).  
Aplikacja zawiera: logowanie, role użytkowników, baze danych, formularze.

# Automatyczne konto administratora + konto testowe:

1. Admin:

- Login: admin
- Hasło: admin123

2. User:

- Login: user1
- Hasło: User1234

1. Sklonować projekt z Githuba:

- git clone <https://github.com/15Fryterittos/projekt04.git>

2. Następnie w terminalu należy wpisać komendy na zainstalowanie zaleznosci (w tym argon2, sqlite, cookie-parser):

- npm install

3. Wypełnić bazę:

- rm db.sqlite
- npm run populate /// node utils/populate_db.js

4. Uruchomić projekt:

- node index.js

5. Aplikacja będzie dostępna pod:

- http://localhost:8000