const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  { name: 'setup-tickets', description: 'מערכת טיקטים עם בחירת נושא' },
  {
    name: 'feedback',
    description: 'שלח פידבק',
    options: [
      { name: 'stars', description: 'כוכבים', type: 3, required: true, choices: [
        { name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' }, { name: '⭐⭐⭐', value: '⭐⭐⭐' }
      ]},
      { name: 'comment', description: 'תגובה', type: 3, required: true }
    ]
  }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    // שים פה את ה-ID של הבוט שלך
    await rest.put(Routes.applicationCommands('1469714080552976520'), { body: commands });
  } catch (error) { console.error(error); }
})();

client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    // פקודת הטיקטים המעוצבת
    if (interaction.commandName === 'setup-tickets') {
      const embed = new EmbedBuilder()
        .setColor(0x2b2d31)
        .setTitle('טיקט 🎫')
        .setDescription('**לפתיחת טיקט לחץ על התפריט למטה ובחר את הנושא:**\n\n🛠️ - תמיכה טכנית\n💰 - קנייה\n❓ - עזרה כללית')
        .setFooter({ text: 'Techmix System' });

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('ticket_topic')
          .setPlaceholder('בחר את נושא הפנייה שלך...')
          .addOptions([
            { label: 'תמיכה', value: 'תמיכה', emoji: '🛠️', description: 'עזרה טכנית' },
            { label: 'קנייה', value: 'קנייה', emoji: '💰', description: 'בירור לגבי רכישה' },
            { label: 'עזרה', value: 'עזרה', emoji: '❓', description: 'שאלות כלליות' }
          ])
      );

      await interaction.reply({ embeds: [embed], components: [menu] });
    }

    // פידבק (כמו שאהבת)
    if (interaction.commandName === 'feedback') {
      const stars = interaction.options.getString('stars');
      const comment = interaction.options.getString('comment');
      const embed = new EmbedBuilder()
        .setColor(0x5865F2).setTitle('Techmix | Feedback').setThumbnail(interaction.user.displayAvatarURL())
        .addFields({ name: 'User:', value: `<@${interaction.user.id}>`, inline: true }, { name: 'Rating:', value: stars, inline: true }, { name: 'Feedback:', value: comment })
        .setFooter({ text: `Today at ${new Date().toLocaleTimeString('he-IL')}` });
      await interaction.reply({ embeds: [embed] });
    }
  }

  // יצירת הטיקט לפי הבחירה בתפריט
  if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_topic') {
    const topic = interaction.values[0];
    try {
      const thread = await interaction.channel.threads.create({
        name: `${topic}-${interaction.user.username}`,
        autoArchiveDuration: 60,
        type: 11,
      });
      await thread.members.add(interaction.user.id);
      await interaction.reply({ content: `פתחתי לך טיקט בנושא **${topic}** כאן: ${thread}`, ephemeral: true });
    } catch (e) {
      await interaction.reply({ content: 'שגיאה ביצירת הטיקט.', ephemeral: true });
    }
  }
});

client.login(process.env.TOKEN);
