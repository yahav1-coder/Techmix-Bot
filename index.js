const { Client, GatewayIntentBits, REST, Routes, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const commands = [
  {
    name: 'feedback',
    description: 'שלח פידבק לחנות',
    options: [
      { name: 'stars', description: 'דירוג כוכבים', type: 3, required: true, choices: [
        { name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' }, { name: '⭐⭐⭐', value: '⭐⭐⭐' }
      ]},
      { name: 'comment', description: 'התגובה שלך', type: 3, required: true }
    ]
  },
  { name: 'setup-tickets', description: 'הגדרת מערכת טיקטים מעוצבת' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    await rest.put(Routes.applicationCommands('YOUR_CLIENT_ID'), { body: commands });
  } catch (error) { console.error(error); }
})();

client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    // פידבק מעוצב
    if (interaction.commandName === 'feedback') {
      const stars = interaction.options.getString('stars');
      const comment = interaction.options.getString('comment');
      const embed = new EmbedBuilder()
        .setColor(0x5865F2).setTitle('Techmix | Feedback').setThumbnail(interaction.user.displayAvatarURL())
        .addFields({ name: 'User:', value: `<@${interaction.user.id}>`, inline: true }, { name: 'Rating:', value: stars, inline: true }, { name: 'Feedback:', value: comment })
        .setFooter({ text: `Developer: Techmix • Today at ${new Date().toLocaleTimeString('he-IL')}` });
      await interaction.reply({ embeds: [embed] });
    }

    // הגדרת טיקטים עם תפריט (כמו שביקשת)
    if (interaction.commandName === 'setup-tickets') {
      const embed = new EmbedBuilder()
        .setColor(0x2b2d31).setTitle('טיקט 🎫').setDescription('לפתיחת טיקט לחץ על התפריט למטה ובחר את נושא הפנייה:\n\n**🛠️ תמיכה טכנית**\n**💰 קנייה/מכירה**\n**❓ עזרה כללית**')
        .setFooter({ text: 'Techmix System' });

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('ticket_select').setPlaceholder('בחר נושא לפנייה...').addOptions([
          { label: 'תמיכה', description: 'קבלת עזרה טכנית', value: 'support', emoji: '🛠️' },
          { label: 'קנייה', description: 'בירור לגבי רכישה', value: 'buy', emoji: '💰' },
          { label: 'עזרה', description: 'שאלות כלליות', value: 'help', emoji: '❓' }
        ])
      );
      await interaction.reply({ embeds: [embed], components: [menu] });
    }
  }

  // לוגיקה לפתיחת הטיקט מהתפריט
  if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
    const topic = interaction.values[0];
    const thread = await interaction.channel.threads.create({
      name: `${topic}-${interaction.user.username}`,
      autoArchiveDuration: 60,
      type: 11,
    });
    await thread.members.add(interaction.user.id);
    await interaction.reply({ content: `נפתח לך טיקט בנושא ${topic}: ${thread}`, ephemeral: true });
  }
});

client.login(process.env.TOKEN);
