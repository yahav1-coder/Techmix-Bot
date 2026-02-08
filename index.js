const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, REST, Routes, ApplicationCommandOptionType, StringSelectMenuBuilder, Collection } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Techmix System is Online! 🚀'));
app.listen(process.env.PORT || 3000);

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildInvites 
    ] 
});

// --- הגדרות Techmix ---
const LOGO_URL = 'https://i.ibb.co/4f4c17fdcb8e46cc004a7fbe0bf12136/4f4c17fdcb8e46cc004a7fbe0bf12136.webp';
const VERIFY_ROLE_ID = '1460199709053550743'; 

const invitesCache = new Collection();
const userInvites = new Map(); // { userId: { total: 0, left: 0, fake: 0 } }
let giveawayParticipants = new Set();
let lastPrize = "אין פרס";

const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    { name: 'setup-verify', description: 'שליחת הודעת אימות (Verify)' },
    { name: 'invites', description: 'בדיקת כמות ההזמנות שלי' },
    { name: 'leaderboard', description: 'הצגת מובילי ההזמנות בשרת' },
    {
        name: 'feedback',
        description: 'שלח משוב על השירות',
        options: [
            { name: 'stars', description: 'דירוג', type: 3, required: true, choices: [{ name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' }, { name: '⭐⭐⭐', value: '⭐⭐⭐' }] },
            { name: 'comment', description: 'הערות נוספות', type: 3, required: true }
        ]
    },
    {
        name: 'start-giveaway',
        description: 'התחלת הגרלה מקצועית',
        options: [
            { name: 'prize', description: 'מה הפרס?', type: 3, required: true },
            { name: 'days', description: 'ימים', type: 4, required: true },
            { name: 'hours', description: 'שעות', type: 4, required: true },
            { name: 'minutes', description: 'כמות דקות', type: 4, required: true }
        ]
    },
    { name: 'reroll-giveaway', description: 'בחירת זוכה חדש' }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    
    for (const [guildId, guild] of client.guilds.cache) {
        const firstInvites = await guild.invites.fetch().catch(() => new Collection());
        invitesCache.set(guildId, new Collection(firstInvites.map(inv => [inv.code, inv.uses])));
    }
    console.log('✅ Techmix System Live with Leaderboard!');
});

// --- לוגיקה למעקב הזמנות ---
client.on('inviteCreate', (invite) => {
    const guildInvites = invitesCache.get(invite.guild.id);
    if (guildInvites) guildInvites.set(invite.code, invite.uses);
});

client.on('guildMemberAdd', async (member) => {
    const newInvites = await member.guild.invites.fetch().catch(() => new Collection());
    const oldInvites = invitesCache.get(member.guild.id);
    const invite = newInvites.find(i => i.uses > (oldInvites.get(i.code) || 0));
    
    if (invite) {
        oldInvites.set(invite.code, invite.uses);
        const inviterId = invite.inviter.id;
        if (!userInvites.has(inviterId)) userInvites.set(inviterId, { total: 0, left: 0, fake: 0 });
        const stats = userInvites.get(inviterId);
        
        // הגדרת פייק: חשבון שנוצר לפני פחות מ-24 שעות
        const isFake = (Date.now() - member.user.createdTimestamp) < 24 * 60 * 60 * 1000;
        if (isFake) stats.fake++; else stats.total++;
        userInvites.set(inviterId, stats);
    }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- 1. LEADERBOARD (הפקודה החדשה) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'leaderboard') {
        const sorted = Array.from(userInvites.entries())
            .map(([id, stats]) => ({ id, real: stats.total }))
            .sort((a, b) => b.real - a.real)
            .slice(0, 10);

        if (sorted.length === 0) return interaction.reply({ content: 'עדיין אין נתוני הזמנות בשרת.', flags: [64] });

        const leaderboardList = sorted.map((user, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
            return `${medal} <@${user.id}> - **${user.real}** הזמנות`;
        }).join('\n');

        const lbEmbed = new EmbedBuilder()
            .setTitle('🏆 Techmix | מובילי ההזמנות')
            .setDescription(leaderboardList)
            .setColor('#ffd700') // זהב
            .setThumbnail(LOGO_URL)
            .setFooter({ text: 'הטבלה מתבססת על הזמנות אמיתיות בלבד', iconURL: LOGO_URL });

        await interaction.reply({ embeds: [lbEmbed] });
    }

    // --- 2. INVITES ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'invites') {
        const stats = userInvites.get(interaction.user.id) || { total: 0, left: 0, fake: 0 };
        const invEmbed = new EmbedBuilder()
            .setTitle('📈 Techmix | הסטטיסטיקה שלי')
            .setColor('#4b0082')
            .addFields(
                { name: '✅ הזמנות אמיתיות', value: `${stats.total}`, inline: true },
                { name: '🤖 חשבונות פייק/חשודים', value: `${stats.fake}`, inline: true }
            );
        await interaction.reply({ embeds: [invEmbed] });
    }

    // --- 3. FEEDBACK ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder()
            .setTitle('🌟 Techmix | Feedback')
            .setColor('#4b0082')
            .addFields({ name: 'דירוג:', value: stars, inline: true }, { name: 'ביקורת:', value: comment })
            .setFooter({ text: `נשלח ע"י ${interaction.user.tag}` });
        await interaction.reply({ content: 'תודה על הפידבק!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    // --- 4. GIVEAWAY ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const totalMs = (interaction.options.getInteger('days') * 86400000) + (interaction.options.getInteger('hours') * 3600000) + (interaction.options.getInteger('minutes') * 60000);
        const endTs = Math.floor((Date.now() + totalMs) / 1000);
        lastPrize = prize; giveawayParticipants.clear();

        const gEmbed = new EmbedBuilder().setTitle('🎁 הגרלה | Techmix').setDescription(`פרס: **${prize}**\nסיום: <t:${endTs}:R>\nמשתתפים: **0**`).setColor('#4b0082').setThumbnail(LOGO_URL);
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('join_giveaway').setLabel('הצטרף').setStyle(ButtonStyle.Primary).setEmoji('🎉'));
        const msg = await interaction.reply({ embeds: [gEmbed], components: [row], fetchReply: true });

        const int = setInterval(() => {
            const up = EmbedBuilder.from(gEmbed).setDescription(`פרס: **${prize}**\nסיום: <t:${endTs}:R>\nמשתתפים: **${giveawayParticipants.size}**`);
            msg.edit({ embeds: [up] }).catch(() => clearInterval(int));
        }, 10000);

        setTimeout(() => { clearInterval(int); announce(interaction.channel, prize, msg); }, totalMs);
    }

    if (interaction.isButton() && interaction.customId === 'join_giveaway') {
        if (giveawayParticipants.has(interaction.user.id)) return interaction.reply({ content: 'כבר נרשמת!', flags: [64] });
        giveawayParticipants.add(interaction.user.id);
        await interaction.reply({ content: 'נרשמת! בהצלחה.', flags: [64] });
    }

    // --- 5. VERIFY & TICKETS ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const embed = new EmbedBuilder().setTitle('🔐 Techmix | Verification').setDescription('לחצו למטה להתאמת.').setColor('#4b0082');
        const btn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success));
        await interaction.reply({ embeds: [embed], components: [btn] });
    }
    if (interaction.isButton() && interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) await interaction.member.roles.add(role).catch(() => {});
        await interaction.reply({ content: 'אומתת! 🎉', flags: [64] });
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const tEmbed = new EmbedBuilder().setTitle('🔮 Techmix Support').setDescription('פתח טיקט לעזרה.').setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה').setStyle(ButtonStyle.Primary));
        await interaction.reply({ embeds: [tEmbed], components: [row] });
    }
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const channel = await interaction.guild.channels.create({ name: `ticket-${interaction.user.username}`, type: ChannelType.GuildText, permissionOverwrites: [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }] });
        const close = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור').setStyle(ButtonStyle.Danger));
        await channel.send({ content: 'פנייתך נפתחה.', components: [close] });
