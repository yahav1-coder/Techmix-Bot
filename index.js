const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');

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

let giveawayParticipants = new Set();
let lastPrize = "אין פרס מוגדר";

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
        description: 'התחלת הגרלה חדשה (מקצועי)',
        options: [
            { name: 'prize', description: 'מה הפרס?', type: ApplicationCommandOptionType.String, required: true },
            { name: 'days', description: 'כמות ימים', type: ApplicationCommandOptionType.Integer, required: true },
            { name: 'hours', description: 'כמות שעות', type: ApplicationCommandOptionType.Integer, required: true },
            { name: 'minutes', description: 'כמות דקות', type: ApplicationCommandOptionType.Integer, required: true }
        ]
    },
    { name: 'reroll-giveaway', description: 'בחירת זוכה חדש להגרלה האחרונה' }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('✅ Techmix Ultimate System is Ready!');
    } catch (error) { console.error(error); }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- 1. VERIFY ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const verifyEmbed = new EmbedBuilder()
            .setTitle('🔐 Techmix | Verification')
            .setDescription('ברוכים הבאים! לחצו על הכפתור למטה כדי לקבל גישה לשרת.')
            .setColor('#4b0082').setImage(LOGO_URL);
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('✅'));
        await interaction.reply({ embeds: [verifyEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (!role) return interaction.reply({ content: 'שגיאה: הרול לא נמצא!', flags: [64] });
        await interaction.member.roles.add(role).catch(() => {});
        await interaction.reply({ content: 'אומתת בהצלחה! 🎉', flags: [64] });
    }

    // --- 2. TICKETS ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 Techmix | Support')
            .setDescription('צריכים עזרה? פתחו פנייה למטה.')
            .setColor('#4b0082').setImage(LOGO_URL);
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה').setStyle(ButtonStyle.Primary).setEmoji('📩'));
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const menu = new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('ticket_reason').setPlaceholder('בחר נושא...').addOptions([{ label: 'תמיכה', value: 'support' }, { label: 'רכישה', value: 'buy' }]));
        await interaction.reply({ content: 'בחר סיבה:', components: [menu], flags: [64] });
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const channel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }]
        });
        const closeBtn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור').setStyle(ButtonStyle.Danger));
        await channel.send({ content: `<@${interaction.user.id}> פנייתך נפתחה!`, components: [closeBtn] });
        await interaction.update({ content: `הטיקט נוצר: <#${channel.id}>`, components: [], flags: [64] });
    }

    // --- 3. FEEDBACK ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder().setTitle('🌟 Feedback').setColor('#4b0082').addFields({ name: 'דירוג', value: stars, inline: true }, { name: 'ביקורת', value: comment }).setFooter({ text: `מאת: ${interaction.user.tag}` });
        await interaction.reply({ content: 'תודה!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    // --- 4. GIVEAWAY (שדרוג: ימים, שעות, מונים) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const d = interaction.options.getInteger('days');
        const h = interaction.options.getInteger('hours');
        const m = interaction.options.getInteger('minutes');
        
        lastPrize = prize;
        giveawayParticipants.clear();

        const totalMs = (d * 86400000) + (h * 3600000) + (m * 60000);
        const endTimestamp = Math.floor((Date.now() + totalMs) / 1000);

        const gEmbed = new EmbedBuilder()
            .setTitle('🎁 הגרלה חדשה | Techmix')
            .setDescription(`הפרס: **${prize}**\n\n🕒 מסתיים ב: <t:${endTimestamp}:R>\n👥 משתתפים: **0**\n\nלחצו על הכפתור למטה כדי להצטרף!`)
            .setColor('#4b0082')
            .setThumbnail(LOGO_URL)
            .setFooter({ text: 'Techmix Giveaways' });

        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('join_giveaway').setLabel('הצטרף להגרלה').setStyle(ButtonStyle.Primary).setEmoji('🎉'));

        const msg = await interaction.reply({ embeds: [gEmbed], components: [row], fetchReply: true });

        // פונקציה לעדכון המונה בהודעה
        const updateInterval = setInterval(async () => {
            const updatedEmbed = EmbedBuilder.from(gEmbed).setDescription(`הפרס: **${prize}**\n\n🕒 מסתיים ב: <t:${endTimestamp}:R>\n👥 משתתפים: **${giveawayParticipants.size}**\n\nלחצו על הכפתור למטה כדי להצטרף!`);
            await msg.edit({ embeds: [updatedEmbed] }).catch(() => clearInterval(updateInterval));
        }, 5000);

        setTimeout(async () => {
            clearInterval(updateInterval);
            announceWinner(interaction.channel, prize, msg);
        }, totalMs);
    }

    if (interaction.isButton() && interaction.customId === 'join_giveaway') {
        if (giveawayParticipants.has(interaction.user.id)) return interaction.reply({ content: 'אתה כבר בפנים!', flags: [64] });
        giveawayParticipants.add(interaction.user.id);
        await interaction.reply({ content: 'נרשמת בהצלחה! 🍀', flags: [64] });
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'reroll-giveaway') {
        if (giveawayParticipants.size === 0) return interaction.reply({ content: 'אין משתתפים!', flags: [64] });
        await interaction.reply('מבצע רירול... 🎲');
        announceWinner(interaction.channel, lastPrize);
    }

    async function announceWinner(channel, prize, originalMsg = null) {
        const participants = Array.from(giveawayParticipants);
        if (participants.length === 0) return channel.send('ההגרלה הסתיימה ללא משתתפים.');
        const winner = participants[Math.floor(Math.random() * participants.length)];
        
        const winEmbed = new EmbedBuilder()
            .setTitle('🎊 יש לנו זוכה!')
            .setDescription(`הפרס: **${prize}**\nהזוכה: <@${winner}>\nסה"כ משתתפים: **${participants.length}**`)
            .setColor('#00ff00').setThumbnail(LOGO_URL);

        if (originalMsg) await originalMsg.edit({ components: [] }).catch(() => {});
        await channel.send({ content: `מזל טוב <@${winner}>!`, embeds: [winEmbed] });
    }

    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('סוגר...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
    }
});

client.login(process.env.TOKEN);
