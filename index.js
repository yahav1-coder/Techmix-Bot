const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

// שרת אינטרנט כדי למנוע מהבוט "לישון" ב-Render
const app = express();
app.get('/', (req, res) => res.send('Techmix System is Online! 🚀'));
app.listen(process.env.PORT || 3000);

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ] 
});

// --- הגדרות Techmix ---
const LOGO_URL = 'https://i.ibb.co/4f4c17fdcb8e46cc004a7fbe0bf12136/4f4c17fdcb8e46cc004a7fbe0bf12136.webp';
const VERIFY_ROLE_ID = '1460199709053550743'; 

// משתני מערכת הגרלות
let giveawayParticipants = new Set();
let lastPrize = "אין פרס מוגדר";

// רישום פקודות סלאש (Slash Commands)
const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    { name: 'setup-verify', description: 'שליחת הודעת אימות (Verify)' },
    {
        name: 'feedback',
        description: 'שלח משוב על השירות',
        options: [
            { name: 'stars', description: 'דירוג', type: ApplicationCommandOptionType.String, required: true, choices: [{ name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' }, { name: '⭐⭐⭐', value: '⭐⭐⭐' }] },
            { name: 'comment', description: 'הערות', type: ApplicationCommandOptionType.String, required: true }
        ]
    },
    {
        name: 'start-giveaway',
        description: 'התחלת הגרלה חדשה',
        options: [
            { name: 'prize', description: 'מה הפרס?', type: ApplicationCommandOptionType.String, required: true },
            { name: 'duration', description: 'כמה זמן בדקות?', type: ApplicationCommandOptionType.Integer, required: true }
        ]
    },
    { name: 'reroll-giveaway', description: 'בחירת זוכה חדש להגרלה האחרונה' }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('✅ Techmix System is Live with ALL features!');
    } catch (error) { console.error(error); }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- 1. מערכת SETUP VERIFY ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const verifyEmbed = new EmbedBuilder()
            .setTitle('🔐 Techmix | Verification')
            .setDescription('ברוכים הבאים ל-**Techmix**!\nעל מנת לקבל גישה לשרת, אנא לחצו על הכפתור למטה.')
            .setColor('#4b0082')
            .setImage(LOGO_URL)
            .setFooter({ text: 'Techmix Security System', iconURL: LOGO_URL });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('✅')
        );
        await interaction.reply({ embeds: [verifyEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (!role) return interaction.reply({ content: 'שגיאה: הרול לא נמצא!', flags: [64] });
        try {
            await interaction.member.roles.add(role);
            await interaction.reply({ content: 'אומתת בהצלחה! תהנה בשרת 🎉', flags: [64] });
        } catch (e) {
            await interaction.reply({ content: 'שגיאה: וודא שהרול של הבוט נמצא מעל רול האימות!', flags: [64] });
        }
    }

    // --- 2. מערכת SETUP TICKETS ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 Techmix | Support Center')
            .setDescription('זקוקים לעזרה או מעוניינים ברכישה?\nפתחו פנייה וצוות הניהול יתפנה אליכם!')
            .setColor('#4b0082')
            .setImage(LOGO_URL)
            .setFooter({ text: 'Techmix Service', iconURL: LOGO_URL });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה חדשה').setStyle(ButtonStyle.Primary).setEmoji('📩')
        );
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const menu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('ticket_reason').setPlaceholder('בחר נושא פנייה...').addOptions([
                { label: 'תמיכה טכנית', value: 'support', emoji: '🛠️' },
                { label: 'רכישת מוצרים', value: 'buy', emoji: '💰' }
            ])
        );
        await interaction.reply({ content: 'נא לבחור סיבת פנייה:', components: [menu], flags: [64] });
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const channel = await interaction.guild.channels.create({
            name: `${interaction.values[0]}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
            ],
        });
        const closeBtn = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור פנייה').setStyle(ButtonStyle.Danger).setEmoji('🔒')
        );
        await channel.send({ content: `<@${interaction.user.id}> הטיקט שלך נפתח!`, components: [closeBtn] });
        await interaction.update({ content: `הטיקט נוצר: <#${channel.id}>`, components: [], flags: [64] });
    }

    // --- 3. מערכת FEEDBACK ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const feedbackEmbed = new EmbedBuilder()
            .setTitle('🌟 Techmix | Feedback')
            .setColor('#4b0082')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields({ name: 'דירוג:', value: stars, inline: true }, { name: 'ביקורת:', value: comment })
            .setFooter({ text: `נשלח ע"י ${interaction.user.tag}`, iconURL: LOGO_URL });

        await interaction.reply({ content: 'תודה רבה!', flags: [64] });
        await interaction.channel.send({ embeds: [feedbackEmbed] });
    }

    // --- 4. מערכת GIVEAWAY & REROLL ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const duration = interaction.options.getInteger('duration');
        lastPrize = prize; 
        giveawayParticipants.clear();

        const gEmbed = new EmbedBuilder()
            .setTitle('🎉 הגרלה חדשה מבית Techmix!')
            .setDescription(`הפרס: **${prize}**\nלחצו על הכפתור למטה כדי להשתתף!\nמסתיים בעוד: **${duration} דקות**`)
            .setColor('#4b0082')
            .setImage(LOGO_URL);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('join_giveaway').setLabel('הצטרף!').setStyle(ButtonStyle.Success).setEmoji('🎁')
        );

        await interaction.reply({ embeds: [gEmbed], components: [row] });

        setTimeout(() => announceWinner(interaction.channel, prize), duration * 60000);
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'reroll-giveaway') {
        if (giveawayParticipants.size === 0) return interaction.reply({ content: 'אין משתתפים לרירול!', flags: [64] });
        await interaction.reply('מבצע הגרלה חוזרת... 🎲');
        announceWinner(interaction.channel, lastPrize, true);
    }

    if (interaction.isButton() && interaction.customId === 'join_giveaway') {
        if (giveawayParticipants.has(interaction.user.id)) return interaction.reply({ content: 'כבר נרשמת!', flags: [64] });
        giveawayParticipants.add(interaction.user.id);
        await interaction.reply({ content: 'נרשמת בהצלחה! 🍀', flags: [64] });
    }

    async function announceWinner(channel, prize, isReroll = false) {
        const participants = Array.from(giveawayParticipants);
        if (participants.length === 0) return channel.send('לא היו משתתפים להגרלה.');
        const winner = participants[Math.floor(Math.random() * participants.length)];
        const winEmbed = new EmbedBuilder()
            .setTitle(isReroll ? '🔄 זוכה חדש (Reroll)!' : '🎊 יש לנו זוכה!')
            .setDescription(`הפרס: **${prize}**\nהזוכה: <@${winner}>`)
            .setColor('#00ff00').setThumbnail(LOGO_URL);
        await channel.send({ content: `מזל טוב <@${winner}>!`, embeds: [winEmbed] });
    }

    // סגירת טיקט
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('הערוץ יימחק בקרוב...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
    }
});

client.login(process.env.TOKEN);
