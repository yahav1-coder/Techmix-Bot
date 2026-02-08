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
const VERIFY_ROLE_ID = '1460199709053550743'; // ה-ID של הרול שנתת לי

const commands = [
    { name: 'setup-tickets', description: 'שליחת הודעת פתיחת טיקטים' },
    { name: 'setup-verify', description: 'שליחת הודעת אימות (Verify)' },
    {
        name: 'feedback',
        description: 'שלח משוב על השירות',
        options: [
            { 
                name: 'stars', 
                description: 'דירוג בכוכבים', 
                type: ApplicationCommandOptionType.String, 
                required: true, 
                choices: [
                    { name: '⭐⭐⭐⭐⭐', value: '⭐⭐⭐⭐⭐' }, 
                    { name: '⭐⭐⭐⭐', value: '⭐⭐⭐⭐' },
                    { name: '⭐⭐⭐', value: '⭐⭐⭐' }
                ] 
            },
            { name: 'comment', description: 'הערות נוספות', type: ApplicationCommandOptionType.String, required: true }
        ]
    }
];

client.once('ready', async () => {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Techmix System is Live and ready!');
    } catch (error) { console.error(error); }
});

client.on('interactionCreate', async (interaction) => {
    
    // --- מערכת Verify ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-verify') {
        const verifyEmbed = new EmbedBuilder()
            .setTitle('🔐 Techmix | Verification')
            .setDescription('ברוכים הבאים! כדי לקבל גישה לשרת, אנא לחצו על הכפתור למטה.')
            .setColor('#4b0082')
            .setImage(LOGO_URL)
            .setFooter({ text: 'Techmix Security', iconURL: LOGO_URL });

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
            await interaction.reply({ content: 'שגיאה: וודא שהרול של הבוט נמצא מעל רול האימות בהגדרות השרת.', flags: [64] });
        }
    }

    // --- מערכת Feedback ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        
        const feedbackEmbed = new EmbedBuilder()
            .setTitle('🌟 Techmix | Feedback')
            .setColor('#4b0082')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields(
                { name: 'דירוג:', value: stars, inline: true },
                { name: 'ביקורת:', value: comment }
            )
            .setFooter({ text: `נשלח על ידי ${interaction.user.tag}`, iconURL: LOGO_URL });

        await interaction.reply({ content: 'תודה על הפידבק!', flags: [64] });
        await interaction.channel.send({ embeds: [feedbackEmbed] });
    }

    // --- מערכת Tickets ---
    if (interaction.isChatInputCommand() && interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('🔮 Techmix | Support Center')
            .setDescription('לחצו למטה לפתיחת פנייה חדשה.')
            .setColor('#4b0082')
            .setImage(LOGO_URL)
            .setFooter({ text: 'Techmix Support', iconURL: LOGO_URL });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_ticket').setLabel('פתח פנייה').setStyle(ButtonStyle.Primary).setEmoji('📩')
        );
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.isButton() && interaction.customId === 'start_ticket') {
        const menu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('ticket_reason').setPlaceholder('בחר נושא...').addOptions([
                { label: 'תמיכה טכנית', value: 'support', emoji: '🛠️' },
                { label: 'רכישה', value: 'buy', emoji: '💰' }
            ])
        );
        await interaction.reply({ content: 'בחר סיבה:', components: [menu], flags: [64] });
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
            new ButtonBuilder().setCustomId('close_ticket').setLabel('סגור').setStyle(ButtonStyle.Danger)
        );
        await channel.send({ content: `<@${interaction.user.id}> הטיקט שלך נפתח!`, components: [closeBtn] });
        await interaction.update({ content: `הטיקט נוצר: <#${channel.id}>`, components: [], flags: [64] });
    }

    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('סוגר את הערוץ...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
    }
});

client.login(process.env.TOKEN);
