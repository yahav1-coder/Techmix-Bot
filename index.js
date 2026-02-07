const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const express = require('express');

// תיקון עבור Render - יצירת שרת אינטרנט בסיסי
const app = express();
app.get('/', (req, res) => res.send('Techmix Bot is Alive!'));
app.listen(3000, () => console.log('Listening on port 3000 for Render support.'));

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  { name: 'keyboard', description: 'מציג מידע מעוצב על מקלדת AULA F75' },
  { name: 'setup-tickets', description: 'מגדיר את מערכת הטיקטים' },
  { name: 'feedback', description: 'שליחת משוב על הבוט' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Started refreshing application (/) commands.');
    // החלף את 1469714080552976520 ב-ID שלך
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
  // 1. פקודת מקלדת
  if (interaction.commandName === 'keyboard') {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('⬇️ AULA F75 – תכונות עיקריות ⬇️')
      .setDescription(`🎶 **סאונד מטורף ואיכות תחושה מדהימה**\n🌈 **תאורת RGB צבעונית**\n🎯 **75% קומפקטית**\n🛠️ **Hot-Swappable**\n🔋 **חיבור תלת-מצבי**\n💪 **איכות בנייה מרשימה** 👍`)
      .setImage('https://m.media-amazon.com/images/I/61lYt79vSXL._AC_SL1500_.jpg');
    return interaction.reply({ embeds: [embed] });
  }

  // 2. פקודת פידבק
  if (interaction.commandName === 'feedback') {
    const modal = new ModalBuilder().setCustomId('feedback_modal').setTitle('שלח פידבק ל-Techmix');
    const input = new TextInputBuilder().setCustomId('feedback_text').setLabel('מה דעתך על הבוט?').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'feedback_modal') {
    const userFeedback = interaction.fields.getTextInputValue('feedback_text');
    await interaction.reply({ content: `תודה! הפידבק נשלח: ${userFeedback}`, ephemeral: true });
  }

  // 3. מערכת טיקטים
  if (interaction.commandName === 'setup-tickets') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_ticket').setLabel('פתח פנייה לצוות 🎫').setStyle(ButtonStyle.Primary)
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
