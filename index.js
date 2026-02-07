const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const express = require('express');

// שרת אינטרנט קטן כדי ש-Render לא יקרוס (Port 3000)
const app = express();
app.get('/', (req, res) => res.send('Techmix Bot is Alive!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  { name: 'keyboard', description: 'מידע על מקלדת AULA F75' },
  { name: 'setup-tickets', description: 'הגדרת מערכת טיקטים' },
  { name: 'feedback', description: 'שליחת משוב' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    // כאן תדביק את ה-ID שהעתקת (1469714080552976520)
    await rest.put(Routes.applicationCommands('כאן_ה-ID_שלך'), { body: commands });
    console.log('Commands reloaded!');
  } catch (error) {
    console.error(error);
  }
})();

client.on('interactionCreate', async interaction => {
  // פקודת מקלדת
  if (interaction.commandName === 'keyboard') {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('⬇️ AULA F75 – תכונות עיקריות ⬇️')
      .setDescription('🎶 סאונד מטורף, תאורת RGB, ואיכות בנייה מדהימה!')
      .setImage('https://m.media-amazon.com/images/I/61lYt79vSXL._AC_SL1500_.jpg');
    return interaction.reply({ embeds: [embed] });
  }

  // פקודת פידבק (החלון שביקשת)
  if (interaction.commandName === 'feedback') {
    const modal = new ModalBuilder().setCustomId('feedback_modal').setTitle('פידבק ל-Techmix');
    const input = new TextInputBuilder().setCustomId('feedback_text').setLabel('מה דעתך?').setStyle(TextInputStyle.Paragraph);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'feedback_modal') {
    const text = interaction.fields.getTextInputValue('feedback_text');
    await interaction.reply({ content: `תודה! קיבלנו את המשוב שלך: ${text}`, ephemeral: true });
  }
});

client.login(process.env.TOKEN);
