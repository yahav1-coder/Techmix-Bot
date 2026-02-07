const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

// --- שרת עבור Render (לא למחוק) ---
const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    {
        name: 'feedback',
        description: 'שלח משוב',
        options: [
            { 
                name: 'stars', 
                description: 'כוכבים', 
                type: ApplicationCommandOptionType.String, 
                required: true, 
                choices: [
                    { name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, 
                    { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' },
                    { name: '⭐⭐⭐', value: '⭐⭐⭐' }
                ] 
            },
            { name: 'comment', description: 'משוב', type: ApplicationCommandOptionType.String, required: true }
        ]
    }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Techmix Advanced Ticket System is ready!');
    } catch (error) {
        console.error('Error refreshing commands:', error);
    }
});

client.on('interactionCreate', async (interaction) => {
    // --- מערכת פידבק ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        
        const feedbackEmbed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle('Techmix | Feedback')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields(
                { name: 'User:', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'Rating:', value: stars, inline: true },
                { name: 'Feedback:', value: comment }
            )
            .setFooter({ text: `Techmix System • ${new Date().toLocaleTimeString('he-IL')}` });

        await interaction.reply({ content: 'תודה על הפידבק!', embeds: [feedbackEmbed] });
    }

    // --- מערכת טיקטים (השלב הראשון - פתיחה) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setColor(0x2f3136)
            .setTitle('טיקט 🎫')
            .setDescription('👇 לפתיחת טיקט לחץ על הכפתור למטה')
            .setFooter({ text: 'Techmix System' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_ticket').setLabel('Create ticket').setEmoji('📩').setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    // --- פתיחת תפריט הסיבות ---
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const selectMenuRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('ticket_reason')
                .setPlaceholder('תבחר סיבה לטיקט שלך')
                .addOptions([
                    { label: 'תמיכה', description: 'זקוק לעזרה טכנית', value: 'support', emoji: '🛠️' },
                    { label: 'קנייה', description: 'מעוניין לרכוש מוצר', value: 'buy', emoji: '💰' },
                    { label: '
