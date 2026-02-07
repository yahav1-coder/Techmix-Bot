const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

// שרת כדי ש-Render לא יכבה את הבוט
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
        // שים לב: כאן אתה שם את ה-ID של הבוט שלך בתוך הגרשיים
        await rest.put(Routes.applicationCommands('1469714080552976520'), { body: commands });
        console.log('Techmix System is ready and Live!');
    } catch (error) {
        console.error('Error refreshing commands:', error);
    }
});

client.on('interactionCreate', async (interaction) => {
    // פקודת setup-tickets: הודעת בסיס עם כפתור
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

    // כשלוחצים על הכפתור Create Ticket - נפתח תפריט בחירה
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const selectMenuRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('ticket_reason')
                .setPlaceholder('תבחר סיבה לטיקט שלך')
                .addOptions([
                    { label: 'תמיכה', description: 'זקוק לעזרה טכנית', value: 'support', emoji: '🛠️' },
                    { label: 'קנייה', description: 'מעוניין לרכוש מוצר', value: 'buy', emoji: '💰' },
                    { label: 'שאלה', description: 'יש לי שאלה כללית', value: 'question', emoji: '❓' }
                ])
        );
        await interaction.reply({ content: 'נא לבחור את סיבת הפנייה:', components: [selectMenuRow], ephemeral: true });
    }

    // יצירת הערוץ אחרי הבחירה בתפריט
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const reasonLabels = { support: 'תמיכה', buy: 'קנייה', question: 'שאלה' };
        const selectedLabel = reasonLabels[interaction.values[0]];

        // הגנה מפני שגיאת ה-null שראינו בלוגים
        if (!interaction.guild) return;

        try {
            const channel = await interaction.guild.channels.create({
                name: `${interaction.values[0]}-${interaction.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                ],
            });

            const welcomeEmbed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle(`פנייה בנושא: ${selectedLabel}`)
                .setDescription('נא לפרט את סיבת הפנייה ונחזור אליך בהקדם.');

            const closeBtn = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור טיקט').setStyle(ButtonStyle.
