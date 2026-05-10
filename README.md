# DBD Killer Tracker Bot

Bot Discord do śledzenia statystyk killerów w Dead by Daylight dla całej grupy znajomych.

## 📋 Funkcje

- `/dodaj <killer> <haki> <geny>` - Dodaj mecz (autocomplete dla killerów)
- `/edytuj <id> <haki> <geny>` - Edytuj mecz po ID
- `/usun <id>` - Usuń mecz po ID
- `/statystyki` - Pokaż wszystkie killery (sortowane od najbardziej granych)
- `/statystyki <killer>` - Szczegóły konkretnego killera
- `/tabela` - Ranking killerów po liczbie meczów
- `/lista` - Ostatnie 10 meczów (z ID do edycji/usuwania)

## 🚀 Instalacja

### 1. Stwórz bota na Discord Developer Portal

1. Idź na https://discord.com/developers/applications
2. Kliknij "New Application"
3. Nazwij aplikację (np. "DBD Killer Tracker")
4. Przejdź do zakładki "Bot"
5. Kliknij "Add Bot"
6. Skopiuj TOKEN (przycisk "Reset Token" → "Copy")
7. Włącz w "Privileged Gateway Intents": MESSAGE CONTENT INTENT
8. Skopiuj APPLICATION ID z zakładki "General Information"

### 2. Zainstaluj projekt

```bash
# Skopiuj wszystkie pliki do jednego folderu
# Następnie w terminalu:

npm install
```

### 3. Skonfiguruj token

Otwórz plik `bot.js` i w linii 5-6 wklej swoje dane:

```javascript
const TOKEN = 'TUTAJ_TWOJ_TOKEN_BOTA';
const CLIENT_ID = 'TUTAJ_TWOJE_APPLICATION_ID';
```

ALBO stwórz plik `.env`:
```
DISCORD_TOKEN=twoj_token_tutaj
CLIENT_ID=twoje_application_id_tutaj
```

### 4. Dodaj bota na serwer

1. Idź na Discord Developer Portal → Twoja aplikacja → OAuth2 → URL Generator
2. Zaznacz: `bot` i `applications.commands`
3. W "Bot Permissions" zaznacz: `Send Messages`, `Use Slash Commands`, `Embed Links`
4. Skopiuj wygenerowany link i otwórz w przeglądarce
5. Wybierz swój serwer testowy

### 5. Uruchom bota

```bash
node bot.js
```

Powinieneś zobaczyć:
```
🔄 Rozpoczynam rejestrację komend...
✅ Komendy zarejestrowane!
✅ Bot zalogowany jako TwojBot#1234
```

## 📝 Jak dodać brakujących killerów

Edytuj plik `killers.json` i dodaj nazwę killera do listy:

```json
[
  "Trapper",
  "Wraith",
  ...
  "Nowy Killer"
]
```

Następnie zrestartuj bota.

## 🖥️ Hosting (24/7)

Bot działa tylko gdy terminal jest włączony. Aby działał 24/7, możesz użyć:

### Opcja 1: Railway.app (DARMOWE)
1. Zarejestruj się na https://railway.app
2. Stwórz nowy projekt
3. Podłącz swoje repozytorium GitHub
4. Dodaj zmienne środowiskowe (DISCORD_TOKEN, CLIENT_ID)
5. Deploy!

### Opcja 2: Render.com (DARMOWE)
1. Zarejestruj się na https://render.com
2. Stwórz nowy "Web Service"
3. Podłącz GitHub repo
4. Ustaw "Start Command": `node bot.js`
5. Dodaj zmienne środowiskowe

### Opcja 3: VPS/Raspberry Pi
Zostaw bota włączonego na własnym serwerze/komputerze.

## 🐛 Troubleshooting

**Bot się nie loguje?**
- Sprawdź czy token jest poprawny
- Sprawdź czy włączyłeś MESSAGE CONTENT INTENT w Developer Portal

**Komendy nie działają?**
- Zaczekaj 5 minut (Discord cachuje komendy)
- Sprawdź czy bot ma uprawnienia do wysyłania wiadomości
- Spróbuj wylogować się i zalogować na Discord

**Błąd "Cannot find module"?**
- Uruchom ponownie `npm install`

## 📊 Przykład użycia

```
/dodaj killer:Trapper haki:10 geny:2
✅ Dodano mecz #1: Trapper | 10 haków | 2 genów

/statystyki
📊 Statystyki wszystkich killerów
Trapper: 1 meczów | Śr. 10.0 haków | Śr. 2.0 genów

/tabela
🏆 Ranking killerów
1. Trapper: 1 meczów
```
