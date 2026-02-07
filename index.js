const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ] 
});

// קישור ללוגו של Techmix שהעלית
const TECHMIX_LOGO = 'https://i.ibb.co/4f4c17fdcb8e46cc004a7fbe0bf12136/4f4c17fdcb8e46cc004a7fbe0bf12136.webp';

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
        console.log('Techmix System is ready and Live!');
    } catch (error) { console.error(error); }
});

client.on('interactionCreate', async (interaction) => {
    // פקודת Setup - הוחלפה התמונה של ה"קקי" בלוגו Techmix
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 מרכז התמיכה של Techmix')
            .setDescription('זקוקים לעזרה או מעוניינים ברכישה? אתם במקום הנכון!\n\nלחצו על הכפתור למטה כדי לפתוח פנייה אישית מול צוות הניהול.')
            .setColor('#4b0082') // צבע סגול תואם ללוגו
            .addFields(
                { name: '⭐ שירות מהיר', value: 'מענה אנושי תוך זמן קצר', inline: true },
                { name: '🔒 ביטחון', value: 'טיקט פרטי ומאובטח', inline: true }
            )
            .setThumbnail(TECHMIX_LOGO) // לוגו קטן בצד
            .setImage(TECHMIX_LOGO)    // לוגו גדול במרכז במקום האימוג'י
            .setFooter({ text: 'Techmix System • חווית שירות ברמה אחרת', iconURL: TECHMIX_LOGO });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('start_ticket')
                .setLabel('פתח פנייה חדשה')
                .setEmoji('📩')
                .setStyle(ButtonStyle.Primary)
        );
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    // תפריט בחירת סיבה
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const selectMenuRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('ticket_reason')
                .setPlaceholder('בחר את נושא הפנייה שלך...')
                .addOptions([
                    { label: 'תמיכה טכנית', description: 'נתקלת בבעיה? אנחנו כאן', value: 'support', emoji: '🛠️' },
                    { label: 'רכישת מוצרים', description: 'מעוניין לקנות מאיתנו?', value: 'buy', emoji: '💰' },
                    { label: 'בירורים כלליים', description: 'כל שאלה אחרת שיש לכם', value: 'question', emoji: '❓' }
                ])
        );
        await interaction.reply({ content: 'נא לבחור את סיבת הפנייה כדי שנוכל לעזור לכם בצורה הטובה ביותר:', components: [selectMenuRow], ephemeral: true });
    }

    // יצירת הערוץ
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const reasonLabels = { support: 'תמיכה', buy: 'קנייה', question: 'שאלה' };
        const selectedLabel = reasonLabels[interaction.values[0]];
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
                .setColor('#4b0082')
                .setTitle(`🔮 פנייה בנושא: ${selectedLabel}`)
                .setDescription(`שלום ${interaction.user},\nתודה שפנית אלינו. נא לפרט את פנייתך כאן בערוץ וצוות Techmix יתפנה אליך בהקדם!`)
                .setThumbnail(TECHMIX_LOGO)
                .setTimestamp();

            const closeBtn = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור פנייה').setStyle(ButtonStyle.Danger).setEmoji('🔒')
            );

            await channel.send({ content: `<@${interaction.user.id}> | צוות התמיכה יתפנה אליך בהקדם.`, embeds: [welcomeEmbed], components: [closeBtn] });
            await interaction.update({ content: `הטיקט שלך נוצר בהצלחה! לחץ כאן: <#${channel.id}>`, components: [], ephemeral: true });
        } catch (e) { console.error(e); }
    }

    // פקודת פידבק
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const feedbackEmbed = new EmbedBuilder()
            .setColor('#4b0082')
            .setTitle('Techmix | Feedback Received')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields(
                { name: 'User:', value: `<@${interaction.user.id}>`, inline: true }, 
                { name: 'Rating:', value: stars, inline: true }, 
                { name: 'Feedback:', value: comment }
            )
            .setFooter({ text: `Techmix System`, iconURL: TECHMIX_LOGO });
        await interaction.reply({ content: 'תודה רבה על המשוב שלך!', embeds: [feedbackEmbed] });
    }

    // סגירת טיקט
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('הערוץ ייסגר לצמיתות בעוד 5 שניות...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
});

client.login(process.env.TOKEN);
