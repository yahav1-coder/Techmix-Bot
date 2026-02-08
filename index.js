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

// מאגרי נתונים זמניים
const invitesCache = new Collection();
const userInvites = new Map(); 
let giveawayParticipants = new Set();
let lastPrize = "אין פרס";

const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    { name: 'setup-verify', description: 'שליחת הודעת אימות (Verify)' },
    { name: 'invites', description: 'בדיקת כמות ההזמנות שלי' },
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
            { name: 'minutes', description: 'דקות', type: 4, required: true }
        ]
    },
    { name: 'reroll-giveaway', description: 'בחירת זוכה חדש' }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    
    // טעינת הזמנות ראשונית
    for (const [guildId, guild] of client.guilds.cache) {
        const firstInvites = await guild.invites.fetch().catch(() => new Collection());
        invitesCache.set(guildId, new Collection(firstInvites.map(inv => [inv.code, inv.uses])));
    }
    console.log('✅ Techmix Ultimate System is Live!');
});

// לוגיקה למעקב הזמנות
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
        const isFake = (Date.now() - member.user.createdTimestamp) < 24 * 60 * 60 * 1000;
        if (isFake) stats.fake++; else stats.total++;
        userInvites.set(inviterId, stats);
    }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- 1. VERIFY ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const embed = new EmbedBuilder().setTitle('🔐 Techmix | Verification').setDescription('לחצו למטה כדי להתאמת.').setColor('#4b0082').setImage(LOGO_URL);
        const btn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('✅'));
        await interaction.reply({ embeds: [embed], components: [btn] });
    }
    if (interaction.isButton() && interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) await interaction.member.roles.add(role).catch(() => {});
        await interaction.reply({ content: 'אומתת בהצלחה! 🎉', flags: [64] });
    }

    // --- 2. FEEDBACK (כאן זה נמצא!) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder()
            .setTitle('🌟 Techmix | Feedback')
            .setColor('#4b0082')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields({ name: 'דירוג:', value: stars, inline: true }, { name: 'ביקורת:', value: comment })
            .setFooter({ text: `נשלח ע"י ${interaction.user.tag}`, iconURL: LOGO_URL });
        await interaction.reply({ content: 'תודה על הפידבק!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    // --- 3. INVITES ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'invites') {
        const stats = userInvites.get(interaction.user.id) || { total: 0, left: 0, fake: 0 };
        const invEmbed = new EmbedBuilder()
            .setTitle('📈 Techmix | Invites Statistics')
            .setColor('#4b0082')
            .addFields(
                { name: '✅ הזמנות אמיתיות', value: `${stats.total}`, inline: true },
                { name: '🤖 חשבונות פייק', value: `${stats.fake}`, inline: true }
            );
        await interaction.reply({ embeds: [invEmbed] });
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

    // --- 5. TICKETS ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const tEmbed = new EmbedBuilder().setTitle('🔮 Techmix Support').setDescription('פתח טיקט לעזרה.').setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה').setStyle(ButtonStyle.Primary));
        await interaction.reply({ embeds: [tEmbed], components: [row] });
    }
    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const channel = await interaction.guild.channels.create({ name: `ticket-${interaction.user.username}`, type: ChannelType.GuildText, permissionOverwrites: [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }] });
        await interaction.reply({ content: `הטיקט נוצר: <#${channel.id}>`, flags: [64] });
        const close = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור').setStyle(ButtonStyle.Danger));
        await channel.send({ content: 'צוות Techmix יתפנה אליך בקרוב.', components: [close] });
    }
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('סוגר ערוץ...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
    }

    async function announce(channel, prize, originalMsg = null) {
        const p = Array.from(giveawayParticipants);
        if (p.length === 0) return channel.send('אין משתתפים.');
        const w = p[Math.floor(Math.random() * p.length)];
        if (originalMsg) await originalMsg.edit({ components: [] }).catch(() => {});
        channel.send({ content: `מזל טוב <@${w}>! זכית ב-**${prize}**` });
    }
});

client.login(process.env.TOKEN);
