const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const express = require('express');

// שרת אינטרנט עבור Render (למניעת קריסות)
const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  {
    name: 'feedback',
    description: 'שלח פידבק לחנות',
    options: [
      {
        name: 'stars',
        description: 'בחר כמות כוכבים',
        type: 3, // String
        required: true,
        choices: [
          { name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' },
          { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' },
          { name: '⭐⭐⭐', value: '⭐⭐⭐' },
          { name: '⭐⭐', value: '⭐⭐' },
          { name: '⭐', value: '⭐' }
        ]
      },
      {
        name: 'comment',
        description: 'כתוב את התגובה שלך',
        type: 3, // String
        required: true
      }
    ]
  },
  { name: 'keyboard', description: 'מידע על מקלדת AULA F75' },
  { name: 'setup-tickets', description: 'הגדרת מערכת טיקטים' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    // זכור להחליף ל-ID שלך!
    await rest.put(Routes.applicationCommands('YOUR_CLIENT_ID'), { body: commands });
    console.log('Commands updated successfully!');
  } catch (error) { console.error(error); }
})();

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // פקודת פידבק (השיטה הישנה והטובה)
  if (interaction.commandName === 'feedback') {
    const stars = interaction.options.getString('stars');
    const comment = interaction.options.getString('comment');

    const feedbackEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('Techmix | Feedback')
      .setThumbnail(interaction.user.displayAvatarURL())
      .addFields(
        { name: 'User:', value: `<@${interaction.user.id}>`, inline: true },
        { name: 'Rating:', value: `${stars}`, inline: true },
        { name: 'Feedback:', value: comment }
      )
      .setFooter({ text: `Developer: Techmix • Today at ${new Date().toLocaleTimeString('he-IL')}` });

    await interaction.reply({ content: 'הפידבק שלך נשלח בהצלחה!', embeds: [feedbackEmbed] });
  }

  // פקודת מקלדת
  if (interaction.commandName === 'keyboard') {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('⬇️ AULA F75 – תכונות עיקריות ⬇️')
      .setDescription('🎶 סאונד מטורף, תאורת RGB, ואיכות בנייה מדהימה!')
      .setImage('https://m.media-amazon.com/images/I/61lYt79vSXL._AC_SL1500_.jpg');
    return interaction.reply({ embeds: [embed] });
  }

  // פקודת טיקטים (תיקון סופי)
  if (interaction.commandName === 'setup-tickets') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('open_ticket').setLabel('פתח פנייה לצוות 🎫').setStyle(ButtonStyle.Primary)
    );
    await interaction.reply({ content: 'זקוק לעזרה? לחץ למטה:', components: [row] });
  }
});

// לוגיקה של לחיצה על כפתור הטיקט
client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'open_ticket') {
    try {
      const thread = await interaction.channel.threads.create({
        name: `טיקט-${interaction.user.username}`,
        autoArchiveDuration: 60,
        type: 11,
      });
      await thread.members.add(interaction.user.id);
      await interaction.reply({ content: `פתחתי לך טיקט כאן: ${thread}`, ephemeral: true });
    } catch (e) {
      await interaction.reply({ content: 'שגיאה: וודא שלבוט יש הרשאות Manage Threads.', ephemeral: true });
    }
  }
});

client.login(process.env.TOKEN);
