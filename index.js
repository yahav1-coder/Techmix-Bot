const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix is Live!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

const commands = [
  { name: 'keyboard', description: 'מידע על מקלדת AULA F75' },
  { name: 'setup-tickets', description: 'הגדרת מערכת טיקטים' },
  { name: 'feedback', description: 'שליחת משוב מעוצב' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    await rest.put(Routes.applicationCommands('1469714080552976520-'), { body: commands });
  } catch (error) { console.error(error); }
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

  // פקודת פידבק - פתיחת החלון
  if (interaction.commandName === 'feedback') {
    const modal = new ModalBuilder().setCustomId('feedback_modal').setTitle('Techmix - פידבק ל');
    const input = new TextInputBuilder().setCustomId('feedback_text').setLabel('מה דעתך?').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  }

  // עיצוב הפידבק שנשלח (כמו בתמונה ששלחת)
  if (interaction.isModalSubmit() && interaction.customId === 'feedback_modal') {
    const text = interaction.fields.getTextInputValue('feedback_text');
    const feedbackEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('Techmix | Feedback')
      .setThumbnail(interaction.user.displayAvatarURL())
      .addFields(
        { name: 'User:', value: `<@${interaction.user.id}>`, inline: true },
        { name: 'Rating:', value: '⭐⭐⭐⭐⭐ (5/5)', inline: true },
        { name: 'Feedback:', value: text }
      )
      .setFooter({ text: `Developer: Techmix • Today at ${new Date().toLocaleTimeString()}` });

    await interaction.reply({ content: 'תודה על הפידבק!', embeds: [feedbackEmbed] });
  }

  // מערכת טיקטים מתוקנת
  if (interaction.commandName === 'setup-tickets') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_ticket').setLabel('פתח פנייה לצוות 🎫').setStyle(ButtonStyle.Primary)
    );
    await interaction.reply({ content: 'זקוק לעזרה? לחץ למטה כדי לפתוח טיקט:', components: [row] });
  }

  if (interaction.isButton() && interaction.customId === 'open_ticket') {
    try {
      const thread = await interaction.channel.threads.create({
        name: `טיקט-${interaction.user.username}`,
        autoArchiveDuration: 60,
        type: interaction.channel.type === 0 ? 11 : 12, // תיקון לסוגי ערוצים
      });
      await thread.members.add(interaction.user.id);
      await interaction.reply({ content: `נפתח לך טיקט חדש: ${thread}`, ephemeral: true });
    } catch (e) {
      await interaction.reply({ content: 'שגיאה: וודא שלבוט יש הרשאה לנהל שרשורים (Manage Threads).', ephemeral: true });
    }
  }
});

client.login(process.env.TOKEN);
