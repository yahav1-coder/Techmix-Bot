cosmo
yahav111
+1
•
😍 BMW M4

yahav111 cosmo

 — Yesterday at 1:05 PM
סתכל איך יצא
יפריק
אה ושומ ע
כנ שיחה דחוף
cosmo
 started a call that lasted 2 minutes. — Yesterday at 1:06 PM
wh1sz 3cl3

 — Yesterday at 1:08 PM
מי פריק יזונה
cosmo
 started a call that lasted 2 hours. — Yesterday at 1:08 PM
yahav111 cosmo

 — Yesterday at 1:08 PM
כהס כהס
כנס לשיחה
הומו
wh1sz 3cl3

 — Yesterday at 1:08 PM
שאני אסיים תמשחק
yahav111 cosmo

 — Yesterday at 1:08 PM
כנס
נוו
כנס
לא חופ]ר
נוו כנהס
wh1sz 3cl3

 — Yesterday at 1:09 PM
idc\
נשאר ראונד אחרון
yahav111 cosmo

 — Yesterday at 1:09 PM
נוו
כנס
wh1sz 3cl3

 — Yesterday at 1:16 PM
blckyext@gmail.com
Dandi832832@@
yahav111 cosmo

 — 5:29 PM
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
@3cl3
שומע
יכולח לעזור לי דחוף בבקשה
בבקשה
בבקשה
wh1sz 3cl3

 — 5:46 PM
במה?
yahav111 cosmo

 — 5:46 PM
יש לי בעיה עם הבוט שלי
יכול לעזור בבקשה
זה שתי דקות
wh1sz 3cl3

 — 5:46 PM
מה הקוד?
yahav111 cosmo

 — 5:46 PM
לאלא בקוד
wh1sz 3cl3

 — 5:46 PM
זה בפייטון מה?
yahav111 cosmo

 — 5:46 PM
לא
wh1sz 3cl3

 — 5:46 PM
אז איזה בוט
yahav111 cosmo

 — 5:46 PM
ב barcode
wh1sz 3cl3

 — 5:46 PM
של?
yahav111 cosmo

 — 5:46 PM
דיסקורד בוא
בוט
יכול שיחה
wh1sz 3cl3

 — 5:47 PM
נו
yahav111 cosmo

 — 5:47 PM
אני יראה לך פשוט
תתקשר
cosmo
 started a call. — 5:47 PM
yahav111 cosmo

 — 5:47 PM
תענה
Plain text
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 

pW6Ffv3.txt
10 KB
https://discord.gg/xyUv9wtj
TechMix dis
TechMix dis
55 Online
148 Members
Est. Nov 2025
🎮 TechMix | טקמיקס 💻ברוכים הבאים ל-TechMix – המקום לגיימרים וחובבי מחשבים 🔥כאן תמצאו:🖥 מכירה של מוצרי גיימינג ומחשבים איכותיים📢 עדכונים שוטפים וישירים על מחשבים ומוצרים שאני מוכר🛠 שירות אישי ברמה הכי גבוהה שיש + עזרה בפתרון בעיות מחשב וגיימינג🎁 הגרלות שוות על מוצרי גיימינג🏆 טורנירים

Go to Server
wh1sz 3cl3

 — 5:56 PM
Plain text
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 

message.txt
13 KB
yahav111 cosmo

 — 5:57 PM
https://discord.gg/5uFnKPKp
Techmix test server
Techmix test server
1 Online
3 Members
Est. Feb 2026

Go to Server
wh1sz 3cl3

 — 6:00 PM
Plain text
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 

message.txt
12 KB
﻿
Plain text
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ChannelType, 
    PermissionFlagsBits, 
    REST, 
    Routes, 
    StringSelectMenuBuilder, 
    Collection 
} = require('discord.js');
const express = require('express');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildPresences
    ] 
});

const LOGO_URL = 'https://i.ibb.co/4f4c17fdcb8e46cc004a7fbe0bf12136/4f4c17fdcb8e46cc004a7fbe0bf12136.webp';
const VERIFY_ROLE_ID = '1460199709053550743'; 
const userInvites = new Map();
const guildInvites = new Map();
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
            { name: 'prize', description: 'פרס', type: 3, required: true },
            { name: 'minutes', description: 'זמן בדקות', type: 4, required: true }
        ]
    }
];

client.once('ready', async () => {
    try {
        console.log(`🤖 Logged in as ${client.user.tag}`);
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('✅ Techmix Ultimate System is Live and Commands Loaded!');
        
        client.guilds.cache.forEach(async guild => {
            const invites = await guild.invites.fetch();
            guildInvites.set(guild.id, new Map(invites.map(inv => [inv.code, inv.uses])));
        });
    } catch (error) {
        console.error('❌ Error during startup:', error);
    }
});

client.on('inviteCreate', async invite => {
    const invites = guildInvites.get(invite.guild.id) || new Map();
    invites.set(invite.code, invite.uses);
    guildInvites.set(invite.guild.id, invites);
});

client.on('guildMemberAdd', async member => {
    try {
        const newInvites = await member.guild.invites.fetch();
        const oldInvites = guildInvites.get(member.guild.id) || new Map();
        
        const usedInvite = newInvites.find(inv => {
            const oldUses = oldInvites.get(inv.code) || 0;
            return inv.uses > oldUses;
        });
        
        if (usedInvite) {
            const inviterId = usedInvite.inviter.id;
            const stats = userInvites.get(inviterId) || { total: 0, fake: 0 };
            
            if (member.user.createdTimestamp > Date.now() - 7 * 24 * 60 * 60 * 1000) {
                stats.fake++;
            } else {
                stats.total++;
            }
            
            userInvites.set(inviterId, stats);
        }
        
        guildInvites.set(member.guild.id, new Map(newInvites.map(inv => [inv.code, inv.uses])));
    } catch (error) {
        console.error('Error tracking invite:', error);
    }
});

client.on('guildMemberRemove', async member => {
    const invites = await member.guild.invites.fetch();
    guildInvites.set(member.guild.id, new Map(invites.map(inv => [inv.code, inv.uses])));
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand() && !interaction.isButton() && !interaction.isStringSelectMenu()) return;

    if (interaction.commandName === 'setup-verify') {
        const embed = new EmbedBuilder()
            .setTitle('🔐 Techmix | Verification')
            .setDescription('ברוכים הבאים! כדי לקבל גישה לשרת, אנא לחצו על הכפתור למטה.\n\n**Techmix Security**')
            .setColor('#4b0082');
        const btn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('✅'));
        await interaction.reply({ embeds: [embed], components: [btn] });
    }

    if (interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) {
            await interaction.member.roles.add(role).catch(() => {});
            await interaction.reply({ content: 'אומתת בהצלחה! 🎉', flags: [64] });
        }
    }

    if (interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 מרכז התמיכה של Techmix')
            .setDescription('זקוקים לעזרה או מעוניינים ברכישה? אתם במקום הנכון!\n\nלחצו על הכפתור למטה כדי לפתוח פנייה אישית מול צוות הניהול.\n\n**🔐 ביטחון** **⭐ שירות מהיר**\nטיקט פרטי ומאובטח          מענה אנושי תוך זמן קצר\n\n**חווית שירות ברמה אחרת • Techmix System**')
            .setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה חדשה').setStyle(ButtonStyle.Primary).setEmoji('📩'));
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.customId === 'start_ticket') {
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
            permissionOverwrites: [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }]
        });
        const closeBtn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור פנייה').setStyle(ButtonStyle.Danger).setEmoji('🔒'));
        await channel.send({ content: `<@${interaction.user.id}> הטיקט נפתח! צוות Techmix יתפנה אליך בהקדם.`, components: [closeBtn] });
        await interaction.update({ content: `הטיקט נוצר: <#${channel.id}>`, components: [], flags: [64] });
    }

    if (interaction.commandName === 'leaderboard') {
        const sorted = Array.from(userInvites.entries()).map(([id, stats]) => ({ id, real: stats.total })).sort((a, b) => b.real - a.real).slice(0, 10);
        const list = sorted.map((u, i) => `${i+1}. <@${u.id}> - **${u.real}** הזמנות`).join('\n') || 'אין נתונים';
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🏆 מובילים | Techmix').setDescription(list).setColor('#ffd700')] });
    }

    if (interaction.commandName === 'invites') {
        const stats = userInvites.get(interaction.user.id) || { total: 0, fake: 0 };
        await interaction.reply({ content: `📊 **הסטטיסטיקה שלך:**\n✅ אמיתי: ${stats.total}\n🤖 פייק: ${stats.fake}`, flags: [64] });
    }

    if (interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder().setTitle('🌟 משוב חדש').addFields({ name: 'דירוג', value: stars }, { name: 'תגובה', value: comment }).setColor('#4b0082').setFooter({ text: `נשלח ע"י ${interaction.user.tag}` });
        await interaction.reply({ content: 'תודה!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    if (interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const mins = interaction.options.getInteger('minutes');
        const endTs = Math.floor((Date.now() + mins * 60000) / 1000);
        giveawayParticipants.clear();
        const gEmbed = new EmbedBuilder().setTitle('🎁 הגרלה חדשה!').setDescription(`פרס: **${prize}**\nמסתיים: <t:${endTs}:R>\nמשתתפים: **0**`).setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('join_g').setLabel('הצטרף').setStyle(ButtonStyle.Primary).setEmoji('🎉'));
        const msg = await interaction.reply({ embeds: [gEmbed], components: [row], fetchReply: true });
        
        setTimeout(async () => {
            const winner = Array.from(giveawayParticipants)[Math.floor(Math.random() * giveawayParticipants.size)];
            await msg.edit({ components: [] });
            interaction.channel.send(winner ? `🎊 מזל טוב <@${winner}>! זכית ב-**${prize}**!` : 'לא היו משתתפים בהגרלה.');
        }, mins * 60000);
    }

    if (interaction.customId === 'join_g') {
        giveawayParticipants.add(interaction.user.id);
        await interaction.reply({ content: 'נרשמת!', flags: [64] });
    }

    if (interaction.customId === 'close_ticket') {
        await interaction.reply('סוגר ערוץ...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
    }
});

const app = express();
app.get('/', (req, res) => res.send('Techmix is Online! 🚀'));

app.listen(process.env.PORT || 3000, () => {
    console.log('🌐 Web Server is running, attempting to login to Discord...');
    
    client.login(process.env.TOKEN).catch(err => {
        console.error('❌ DISCORD LOGIN ERROR:', err.message);
        console.log('--- Check if your TOKEN in Render Environment is correct! ---');
    });
});
message.txt
12 KB
