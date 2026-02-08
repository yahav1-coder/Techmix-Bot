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
const userInvites = new Map();
let giveawayParticipants = new Set();

const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    { name: 'setup-verify', description: 'שליחת הודעת אימות (Verify)' },
    { name: 'invites', description: 'בדיקת כמות ההזמנות שלי' },
    { name: 'leaderboard', description: 'הצגת מובילי ההזמנות' },
    {
        name: 'feedback',
        description: 'שלח משוב',
        options: [
            { name: 'stars', description: 'דירוג', type: 3, required: true, choices: [{ name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' }, { name: '⭐⭐⭐', value: '⭐⭐⭐' }] },
            { name: 'comment', description: 'הערות', type: 3, required: true }
        ]
    },
    {
        name: 'start-giveaway',
        description: 'התחלת הגרלה',
        options: [
            { name: 'prize', description: 'מה הפרס?', type: 3, required: true },
            { name: 'days', description: 'ימים', type: 4, required: true },
            { name: 'hours', description: 'שעות', type: 4, required: true },
            { name: 'minutes', description: 'דקות', type: 4, required: true }
        ]
    }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        for (const [guildId, guild] of client.guilds.cache) {
            const firstInvites = await guild.invites.fetch().catch(() => new Collection());
            invitesCache.set(guildId, new Collection(firstInvites.map(inv => [inv.code, inv.uses])));
        }
        console.log('✅ Techmix Ultimate System is Live!');
    } catch (e) { console.error(e); }
});

// --- לוגיקת הזמנות ---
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
        if (!userInvites.has(inviterId)) userInvites.set(inviterId, { total: 0, fake: 0 });
        const stats = userInvites.get(inviterId);
        const isFake = (Date.now() - member.user.createdTimestamp) < 24 * 60 * 60 * 1000;
        if (isFake) stats.fake++; else stats.total++;
    }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- VERIFY (לפי image_c3d442.png) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const embed = new EmbedBuilder()
            .setTitle('🔐 Techmix | Verification')
            .setDescription('ברוכים הבאים! כדי לקבל גישה לשרת, אנא לחצו על הכפתור למטה.\n\n**Techmix Security**')
            .setColor('#4b0082');
        const btn = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('✅')
        );
        await interaction.reply({ embeds: [embed], components: [btn] });
    }

    if (interaction.isButton() && interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) {
            await interaction.member.roles.add(role).catch(() => {});
            await interaction.reply({ content: 'אומתת בהצלחה! 🎉', flags: [64] });
        }
    }

    // --- TICKETS (לפי image_c3d349.png) ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 מרכז התמיכה של Techmix')
            .setDescription('זקוקים לעזרה או מעוניינים ברכישה? אתם במקום הנכון!\n\nלחצו על הכפתור למטה כדי לפתוח פנייה אישית מול צוות הניהול.\n\n**🔐 ביטחון** **⭐ שירות מהיר**\nטיקט פרטי ומאובטח          מענה אנושי תוך זמן קצר\n\n**Techmix System • חווית שירות ברמה אחרת**')
            .setColor('#4b0082');
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה חדשה').setStyle(ButtonStyle.Primary).setEmoji('📩')
        );
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const menu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('ticket_reason').setPlaceholder('בחר נושא פנייה...').addOptions([
                { label: 'תמיכה טכנית', value: 'support', emoji: '🛠️', description: 'עזרה טכנית או שאלות כלליות' },
                { label: 'רכישת מוצרים', value: 'buy', emoji: '💰', description: 'מעוניין לקנות מוצר מהחנות' }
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
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
            ]
        });
        const closeBtn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור פנייה').setStyle(ButtonStyle.Danger).setEmoji('🔒'));
        await channel.send({ content: `<@${interaction.user.id}> פתחת פנייה בנושא **${interaction.values[0]}**. צוות Techmix יתפנה אליך בהקדם.`, components: [closeBtn] });
        await interaction.update({ content: `הטיקט נוצר: <#${channel.id}>`, components: [], flags: [64] });
    }

    // --- LEADERBOARD ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'leaderboard') {
        const sorted = Array.from(userInvites.entries()).map(([id, stats]) => ({ id, real: stats.total })).sort((a, b) => b.real - a.real).slice(0, 10);
        if (sorted.length === 0) return interaction.reply({ content: 'אין נתונים עדיין.', flags: [64] });
        const lbList = sorted.map((u, i) => `${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} <@${u.id}> - **${u.real}**`).join('\n');
        const lbEmbed = new EmbedBuilder().setTitle('🏆 מובילי ההזמנות | Techmix').setDescription(lbList).setColor('#ffd700');
        await interaction.reply({ embeds: [lbEmbed] });
    }

    // --- INVITES ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'invites') {
        const stats = userInvites.get(interaction.user.id) || { total: 0, fake: 0 };
        const invEmbed = new EmbedBuilder().setTitle('📈 הסטטיסטיקה שלי').setColor('#4b0082').addFields({ name: '✅ אמיתי', value: `${stats.total}`, inline: true }, { name: '🤖 פייק', value: `${stats.fake}`, inline: true });
        await interaction.reply({ embeds: [invEmbed] });
    }

    // --- FEEDBACK ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder().setTitle('🌟 Feedback').setColor('#4b0082').addFields({ name: 'דירוג', value: stars, inline: true }, { name: 'ביקורת', value: comment }).setFooter({ text: `מאת: ${interaction.user.tag}` });
        await interaction.reply({ content: 'תודה!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    // --- GIVEAWAY ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const totalMs = (interaction.options.getInteger('days') * 86400000) + (interaction.options.getInteger('hours') * 3600000) + (interaction.options.getInteger('minutes') * 60000);
        const endTs = Math.floor((Date.now() + totalMs) / 1000);
        giveawayParticipants.clear();

        const gEmbed = new EmbedBuilder().setTitle('🎁 הגרלה | Techmix').setDescription(`פרס: **${prize}**\nסיום: <t:${endTs}:R>\nמשתתפים: **0**`).setColor('#4b0082');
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

    async function announce(channel, prize, originalMsg = null) {
        const p = Array.from(giveawayParticipants);
        if (p.length === 0) return channel.send('אין משתתפים להגרלה.');
        const winner = p[Math.floor(Math.random() * p.length)];
        if (originalMsg) await originalMsg.edit({ components: [] }).catch(() => {});
        channel.send({ content: `🎊 מזל טוב <@${winner}>! זכית ב-**${prize}**` });
    }

    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('סוגר ערוץ...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
    }
});

client.login(process.env.TOKEN);
