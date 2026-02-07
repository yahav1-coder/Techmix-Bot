const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const express = require('express');

// שרת אינטרנט קטן כדי ש-Render יזהה פורט פתוח ולא יקרוס
const app = express();
app.get('/', (req, res) => res.send('Techmix Bot is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  { name: 'keyboard', description: 'מידע על מקלדת AULA F75' },
  { name: 'setup-tickets', description: 'הגדרת מערכת טיקטים' },
  { name: 'feedback', description: 'שליחת משוב על הבוט' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    // זכור להחליף את 1469714080552976520 ב-ID האמיתי של הבוט שלך
    await rest.put(Routes.applicationCommands('YOUR_CLIENT_ID'), { body: commands });
    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
})();

client.on('ready', () => {
  console.log(`Techmix Multi-Bot is online and ready!`);
});

client.on('interactionCreate', async interaction => {
  // פקודת מקלדת מעוצבת
  if (interaction.commandName === 'keyboard') {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('⬇️ AULA F75 – תכונות עיקריות ⬇️')
      .setDescription('🎶 סאונד מטורף, תאורת RGB, ואיכות בנייה מדהימה!')
      .setImage('https://m.media-amazon.com/images/I/61lYt79vSXL._AC_SL1500_.jpg');
    return interaction.reply({ embeds: [embed] });
  }

  // מערכת פידבק (Modal)
  if (interaction.commandName === 'feedback') {
    const modal = new ModalBuilder().setCustomId('feedback_modal').setTitle('שלח פידבק ל-Techmix');
    const input = new TextInputBuilder().setCustomId('feedback_text').setLabel('מה דעתך על הבוט?').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'feedback_modal') {
    const text = interaction.fields.getTextInputValue('feedback_text');
    await interaction.reply({ content: `תודה על הפידבק! ❤️\nקיבלנו: ${text}`, ephemeral: true });
  }

  // מערכת טיקטים
  if (interaction.commandName === 'setup-tickets') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_ticket').setLabel('פתח טיקט 🎫').setStyle(ButtonStyle.Primary)
    );
    await interaction.reply({ content: 'זקוק לעזרה? לחץ למטה:', components: [row] });
  }

  if (interaction.isButton() && interaction.customId === 'open_ticket') {
    const thread = await interaction.channel.threads.create({
      name: `טיקט-${interaction.user.username}`,
      autoArchiveDuration: 60,
    });
    await thread.members.add(interaction.user.id);
    await interaction.reply({ content: `פתחתי לך טיקט כאן: ${thread}`, ephemeral: true });
  }
});

client.login(process.env.TOKEN);
