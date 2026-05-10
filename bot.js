const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder, REST, Routes } = require('discord.js');
const fs = require('fs');

// Token bota - WKLEJ SWÓJ TOKEN TUTAJ lub użyj zmiennej środowiskowej
const TOKEN = process.env.DISCORD_TOKEN || 'WKLEJ_TUTAJ_TOKEN';
const CLIENT_ID = process.env.CLIENT_ID || 'WKLEJ_TUTAJ_CLIENT_ID';

// Wczytaj listę killerów
const killers = JSON.parse(fs.readFileSync('./killers.json', 'utf8'));

// Funkcja do wczytania/zapisania danych
function loadData() {
  if (!fs.existsSync('./data.json')) {
    fs.writeFileSync('./data.json', JSON.stringify({ matches: [], nextId: 1 }));
  }
  return JSON.parse(fs.readFileSync('./data.json', 'utf8'));
}

function saveData(data) {
  fs.writeFileSync('./data.json', JSON.stringify(data, null, 2));
}

// Normalizuj nazwę killera (małe litery, bez spacji na początku/końcu)
function normalizeKiller(name) {
  return name.trim().toLowerCase();
}

// Znajdź killera w liście (case-insensitive)
function findKiller(name) {
  const normalized = normalizeKiller(name);
  return killers.find(k => normalizeKiller(k) === normalized);
}

// Komendy slash
const commands = [
  new SlashCommandBuilder()
    .setName('dodaj')
    .setDescription('Dodaj mecz z killerem')
    .addStringOption(option =>
      option.setName('killer')
        .setDescription('Nazwa killera')
        .setRequired(true)
        .setAutocomplete(true))
    .addIntegerOption(option =>
      option.setName('haki')
        .setDescription('Liczba haków (0-12)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(12))
    .addIntegerOption(option =>
      option.setName('geny')
        .setDescription('Liczba naprawionych generatorów (0-5)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(5)),

  new SlashCommandBuilder()
    .setName('edytuj')
    .setDescription('Edytuj mecz po ID')
    .addIntegerOption(option =>
      option.setName('id')
        .setDescription('ID meczu do edycji')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('haki')
        .setDescription('Nowa liczba haków (0-12)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(12))
    .addIntegerOption(option =>
      option.setName('geny')
        .setDescription('Nowa liczba generatorów (0-5)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(5)),

  new SlashCommandBuilder()
    .setName('usun')
    .setDescription('Usuń mecz po ID')
    .addIntegerOption(option =>
      option.setName('id')
        .setDescription('ID meczu do usunięcia')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('statystyki')
    .setDescription('Pokaż statystyki killerów')
    .addStringOption(option =>
      option.setName('killer')
        .setDescription('Nazwa killera (opcjonalnie)')
        .setRequired(false)
        .setAutocomplete(true)),

  new SlashCommandBuilder()
    .setName('tabela')
    .setDescription('Pokaż ranking killerów po liczbie meczów'),

  new SlashCommandBuilder()
    .setName('lista')
    .setDescription('Pokaż ostatnie 10 meczów')
];

// Inicjalizacja bota
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
  console.log(`✅ Bot zalogowany jako ${client.user.tag}`);
});

// Obsługa autocomplete dla killerów
client.on('interactionCreate', async interaction => {
  if (interaction.isAutocomplete()) {
    const focusedValue = interaction.options.getFocused().toLowerCase();
    const filtered = killers
      .filter(k => k.toLowerCase().includes(focusedValue))
      .slice(0, 25)
      .map(k => ({ name: k, value: k }));
    await interaction.respond(filtered);
  }
});

// Obsługa komend
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  try {
    if (commandName === 'dodaj') {
      const killerName = interaction.options.getString('killer');
      const haki = interaction.options.getInteger('haki');
      const geny = interaction.options.getInteger('geny');

      const killer = findKiller(killerName);
      if (!killer) {
        return interaction.reply({
          content: `❌ Nie znaleziono killera: **${killerName}**\nUżyj autocomplete lub sprawdź poprawność nazwy.`,
          ephemeral: true
        });
      }

      const data = loadData();
      const match = {
        id: data.nextId++,
        killer: killer,
        haki: haki,
        geny: geny
      };
      data.matches.push(match);
      saveData(data);

      await interaction.reply(`✅ Dodano mecz #${match.id}: **${killer}** | ${haki} haków | ${geny} genów`);
    }

    else if (commandName === 'edytuj') {
      const id = interaction.options.getInteger('id');
      const haki = interaction.options.getInteger('haki');
      const geny = interaction.options.getInteger('geny');

      const data = loadData();
      const match = data.matches.find(m => m.id === id);

      if (!match) {
        return interaction.reply({
          content: `❌ Nie znaleziono meczu o ID **${id}**`,
          ephemeral: true
        });
      }

      match.haki = haki;
      match.geny = geny;
      saveData(data);

      await interaction.reply(`✅ Edytowano mecz #${id}: **${match.killer}** | ${haki} haków | ${geny} genów`);
    }

    else if (commandName === 'usun') {
      const id = interaction.options.getInteger('id');
      const data = loadData();
      const index = data.matches.findIndex(m => m.id === id);

      if (index === -1) {
        return interaction.reply({
          content: `❌ Nie znaleziono meczu o ID **${id}**`,
          ephemeral: true
        });
      }

      const deleted = data.matches.splice(index, 1)[0];
      saveData(data);

      await interaction.reply(`✅ Usunięto mecz #${id}: **${deleted.killer}** | ${deleted.haki} haków | ${deleted.geny} genów`);
    }

    else if (commandName === 'statystyki') {
      const killerName = interaction.options.getString('killer');
      const data = loadData();

      if (killerName) {
        // Statystyki konkretnego killera
        const killer = findKiller(killerName);
        if (!killer) {
          return interaction.reply({
            content: `❌ Nie znaleziono killera: **${killerName}**`,
            ephemeral: true
          });
        }

        const matches = data.matches.filter(m => normalizeKiller(m.killer) === normalizeKiller(killer));
        
        if (matches.length === 0) {
          return interaction.reply(`📊 **${killer}**: Brak meczów`);
        }

        const avgHaki = (matches.reduce((sum, m) => sum + m.haki, 0) / matches.length).toFixed(1);
        const avgGeny = (matches.reduce((sum, m) => sum + m.geny, 0) / matches.length).toFixed(1);

        const embed = new EmbedBuilder()
          .setColor('#ff0000')
          .setTitle(`📊 Statystyki: ${killer}`)
          .addFields(
            { name: 'Liczba meczów', value: `${matches.length}`, inline: true },
            { name: 'Średnia haków', value: `${avgHaki}`, inline: true },
            { name: 'Średnia genów', value: `${avgGeny}`, inline: true }
          );

        await interaction.reply({ embeds: [embed] });
      } else {
        // Ogólne statystyki wszystkich killerów
        const stats = {};
        killers.forEach(k => stats[k] = { matches: 0, haki: 0, geny: 0 });

        data.matches.forEach(match => {
          if (stats[match.killer]) {
            stats[match.killer].matches++;
            stats[match.killer].haki += match.haki;
            stats[match.killer].geny += match.geny;
          }
        });

        // Sortuj od najbardziej do najmniej granych
        const sorted = Object.entries(stats)
          .sort((a, b) => b[1].matches - a[1].matches)
          .filter(([_, s]) => s.matches > 0);

        if (sorted.length === 0) {
          return interaction.reply('📊 Brak zapisanych meczów.');
        }

        const lines = sorted.map(([killer, s]) => {
          const avgH = (s.haki / s.matches).toFixed(1);
          const avgG = (s.geny / s.matches).toFixed(1);
          return `**${killer}**: ${s.matches} meczów | Śr. ${avgH} haków | Śr. ${avgG} genów`;
        });

        const embed = new EmbedBuilder()
          .setColor('#ff0000')
          .setTitle('📊 Statystyki wszystkich killerów')
          .setDescription(lines.join('\n'));

        await interaction.reply({ embeds: [embed] });
      }
    }

    else if (commandName === 'tabela') {
      const data = loadData();
      const stats = {};
      killers.forEach(k => stats[k] = 0);

      data.matches.forEach(match => {
        if (stats[match.killer] !== undefined) {
          stats[match.killer]++;
        }
      });

      const sorted = Object.entries(stats)
        .sort((a, b) => b[1] - a[1])
        .filter(([_, count]) => count > 0);

      if (sorted.length === 0) {
        return interaction.reply('📊 Brak zapisanych meczów.');
      }

      const lines = sorted.map(([killer, count], index) => 
        `${index + 1}. **${killer}**: ${count} meczów`
      );

      const embed = new EmbedBuilder()
        .setColor('#ff0000')
        .setTitle('🏆 Ranking killerów (od najbardziej granych)')
        .setDescription(lines.join('\n'));

      await interaction.reply({ embeds: [embed] });
    }

    else if (commandName === 'lista') {
      const data = loadData();
      const recent = data.matches.slice(-10).reverse();

      if (recent.length === 0) {
        return interaction.reply('📋 Brak zapisanych meczów.');
      }

      const lines = recent.map(m => 
        `**#${m.id}** - ${m.killer} | ${m.haki} haków | ${m.geny} genów`
      );

      const embed = new EmbedBuilder()
        .setColor('#ff0000')
        .setTitle('📋 Ostatnie 10 meczów')
        .setDescription(lines.join('\n'));

      await interaction.reply({ embeds: [embed] });
    }
  } catch (error) {
    console.error(error);
    await interaction.reply({
      content: '❌ Wystąpił błąd podczas wykonywania komendy.',
      ephemeral: true
    });
  }
});

// Rejestracja komend
async function deployCommands() {
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  
  try {
    console.log('🔄 Rozpoczynam rejestrację komend...');
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands.map(c => c.toJSON()) }
    );
    console.log('✅ Komendy zarejestrowane!');
  } catch (error) {
    console.error('❌ Błąd podczas rejestracji komend:', error);
  }
}

// Uruchom bota
deployCommands();
client.login(TOKEN);
const http = require('http');
const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Discord bot is running!');
}).listen(PORT, () => {
  console.log(`✅ HTTP server listening on port ${PORT}`);
});
