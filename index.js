const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers // הוספתי את זה כדי למנוע את השגיאה
    ] 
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
        // שים כאן את ה-ID של הבוט שלך (בין הגרשיים)
        await rest.put(Routes.applicationCommands('1469714080552976520'), { body: commands });
        console.log('Techmix System is ready and Live!');
    } catch (error) { console.error(error); }
});

client.on('interactionCreate', async (interaction) => {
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

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const reasonLabels = { support: 'תמיכה', buy: 'קנייה', question: 'שאלה' };
        const selectedLabel = reasonLabels[interaction.values[0]];

        // תיקון השגיאה מהלוג: בדיקה שהשרת נגיש לבוט
        if (!interaction.guild) {
            return await interaction.reply({ content: 'שגיאה: הבוט לא מצליח לגשת לשרת.', ephemeral: true });
        }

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
                new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור טיקט').setStyle(ButtonStyle.Danger).setEmoji('🔒')
            );

            await channel.send({ content: `<@${interaction.user.id}>`, embeds: [welcomeEmbed], components: [closeBtn] });
            await interaction.update({ content: `הטיקט שלך נפתח כאן: <#${channel.id}>`, components: [], ephemeral: true });
        } catch (e) {
            console.error(e);
            await interaction.reply({ content: 'חסרות לבוט הרשאות לניהול ערוצים!', ephemeral: true });
        }
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const feedbackEmbed = new EmbedBuilder()
            .setColor(0x5865F2).setTitle('Techmix | Feedback').setThumbnail(interaction.user.displayAvatarURL())
            .addFields({ name: 'User:', value: `<@${interaction.user.id}>`, inline: true }, { name: 'Rating:', value: stars, inline: true }, { name: 'Feedback:', value: comment })
            .setFooter({ text: `Techmix System • ${new Date().toLocaleTimeString('he-IL')}` });
        await interaction.reply({ content: 'תודה!', embeds: [feedbackEmbed] });
    }

    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('הערוץ ייסגר בעוד 5 שניות...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
});

client.login(process.env.TOKEN);
