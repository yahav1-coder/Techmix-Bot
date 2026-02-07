const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Bot is alive!'));
app.listen(3000, () => console.log('Port 3000 is ready!'));
require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

const commands = [
    {
        name: 'setup-tickets',
        description: 'שליחת הודעת פתיחת טיקטים'
    },
    {
        name: 'feedback',
        description: 'שלח משוב אישי',
        options: [
            {
                name: 'stars',
                description: 'כמות כוכבים',
                type: ApplicationCommandOptionType.String,
                required: true,
                choices: [
                    { name: '⭐⭐⭐⭐⭐ (5/5)', value: '⭐⭐⭐⭐⭐ (5/5)' },
                    { name: '⭐⭐⭐⭐ (4/5)', value: '⭐⭐⭐⭐ (4/5)' },
                    { name: '⭐⭐⭐ (3/5)', value: '⭐⭐⭐ (3/5)' },
                ],
            },
            {
                name: 'comment',
                description: 'רשום את המשוב שלך',
                type: ApplicationCommandOptionType.String,
                required: true,
            },
        ],
    }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(client.token);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Techmix Multi-Bot is online and ready!');
    } catch (e) { console.error(e); }
});

client.on('interactionCreate', async (interaction) => {
    // פקודת Feedback
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');

        const feedbackEmbed = new EmbedBuilder()
            .setColor(0x000000)
            .setTitle('Techmix | Feedback')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields(
                { name: 'User:', value: `<@${interaction.user.id}>` },
                { name: 'Rating:', value: stars },
                { name: 'Feedback:', value: comment }
            )
            .setFooter({ text: `Developer: Techmix` })
            .setTimestamp();

        await interaction.reply({ embeds: [feedbackEmbed] });
    }

    // פקודת Setup Tickets
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setColor(0x2f3136)
            .setTitle('טיקט')
            .setDescription('👇 לפתיחת טיקט לחץ על')
            .setFooter({ text: 'Techmix System' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_ticket').setLabel('Create ticket').setEmoji('📩').setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    // כפתור פתיחת טיקט - מציג תפריט
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const selectMenuRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('ticket_reason')
                .setPlaceholder('תבחר סיבה לטיקט שלך')
                .addOptions([
                    { label: 'תמיכה', description: 'זקוק לעזרה טכנית', value: 'תמיכה' },
                    { label: 'קנייה', description: 'מעוניין לרכוש מוצר', value: 'קנייה' },
                    { label: 'שאלה', description: 'יש לי שאלה כללית', value: 'שאלה' },
                ])
        );
        await interaction.reply({ content: 'נא לבחור את סיבת הפנייה:', components: [selectMenuRow], ephemeral: true });
    }

    // יצירת הערוץ עם תיוג המשתמש ועברית
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const selectedLabel = interaction.values[0];

        const channel = await interaction.guild.channels.create({
            name: `${selectedLabel}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
            ],
        });

        const welcomeEmbed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle(`פנייה בנושא: ${selectedLabel}`)
            .setDescription(`שלום <@${interaction.user.id}>, נא לפרט את סיבת הפנייה והצוות יחזור אליך בהקדם.`)
            .addFields({ name: 'פותח הטיקט:', value: `<@${interaction.user.id}>` });

        const closeBtn = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור טיקט').setStyle(ButtonStyle.Danger)
        );

        // שליחת ההודעה עם תיוג המשתמש כדי שיקבל התראה
        await channel.send({ content: `תיוג: <@${interaction.user.id}>`, embeds: [welcomeEmbed], components: [closeBtn] });
        
        await interaction.update({ content: `הטיקט שלך נפתח בנושא ${selectedLabel}: <#${channel.id}>`, components: [], ephemeral: true });
    }

    // סגירת טיקט
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('הערוץ ייסגר בעוד 5 שניות...');
        setTimeout(() => interaction.channel.delete(), 5000);
    }
});


client.login(process.env.TOKEN);
