\const { 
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
    { name: 'setup-tickets', description: '×©×œ×™×—×ª ×"×•×"×¢×ª ×¤×ª×™×—×ª ×˜×™×§×˜×™×' },
    { name: 'setup-verify', description: '×©×œ×™×—×ª ×"×•×"×¢×ª ××™×ž×•×ª (Verify)' },
    { name: 'invites', description: '×'×"×™×§×ª ×›×ž×•×ª ×"×"×–×ž× ×•×ª ×©×œ×™' },
    { name: 'leaderboard', description: '×"×¦×'×ª ×ž×•×'×™×œ×™ ×"×"×–×ž× ×•×ª' },
    {
        name: 'feedback',
        description: '×©×œ×— ×ž×©×•×'',
        options: [
            { name: 'stars', description: '×"×™×¨×•×'', type: 3, required: true, choices: [{ name: 'â­â­â­â­â­', value: 'â­â­â­â­â­' }, { name: 'â­â­â­â­', value: 'â­â­â­â­' }, { name: 'â­â­â­', value: 'â­â­â­' }] },
            { name: 'comment', description: '×"×¢×¨×•×ª', type: 3, required: true }
        ]
    },
    {
        name: 'start-giveaway',
        description: '×"×ª×—×œ×ª ×"×'×¨×œ×"',
        options: [
            { name: 'prize', description: '×¤×¨×¡', type: 3, required: true },
            { name: 'minutes', description: '×–×ž×Ÿ ×'×"×§×•×ª', type: 4, required: true }
        ]
    }
];

client.once('ready', async () => {
    try {
        console.log(`Logged in as ${client.user.tag}`);
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Techmix Ultimate System is Live and Commands Loaded!');
        
        client.guilds.cache.forEach(async guild => {
            const invites = await guild.invites.fetch();
            guildInvites.set(guild.id, new Map(invites.map(inv => [inv.code, inv.uses])));
        });
    } catch (error) {
        console.error('Error during startup:', error);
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
            .setTitle('ðŸ" Techmix | Verification')
            .setDescription('×'×¨×•×›×™× ×"×'××™×! ×›×"×™ ×œ×§×'×œ ×'×™×©×" ×œ×©×¨×ª, ×× × ×œ×—×¦×• ×¢×œ ×"×›×¤×ª×•×¨ ×œ×ž×˜×".\n\n**Techmix Security**')
            .setColor('#4b0082');
        const btn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_user').setLabel('Verify Now').setStyle(ButtonStyle.Success).setEmoji('âœ…'));
        await interaction.reply({ embeds: [embed], components: [btn] });
    }

    if (interaction.customId === 'verify_user') {
        const role = interaction.guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) {
            await interaction.member.roles.add(role).catch(() => {});
            await interaction.reply({ content: '××•×ž×ª×ª ×'×"×¦×œ×—×"! ðŸŽ‰', flags: [64] });
        }
    }

    if (interaction.commandName === 'setup-tickets') {
        const ticketEmbed = new EmbedBuilder()
            .setTitle('ðŸ"® ×ž×¨×›×– ×"×ª×ž×™×›×" ×©×œ Techmix')
            .setDescription('×–×§×•×§×™× ×œ×¢×–×¨×" ××• ×ž×¢×•× ×™×™× ×™× ×'×¨×›×™×©×"? ××ª× ×'×ž×§×•× ×"× ×›×•×Ÿ!\n\n×œ×—×¦×• ×¢×œ ×"×›×¤×ª×•×¨ ×œ×ž×˜×" ×›×"×™ ×œ×¤×ª×•×— ×¤× ×™×™×" ××™×©×™×ª ×ž×•×œ ×¦×•×•×ª ×"× ×™×"×•×œ.\n\n**ðŸ" ×'×™×˜×—×•×Ÿ** **â­ ×©×™×¨×•×ª ×ž×"×™×¨**\n×˜×™×§×˜ ×¤×¨×˜×™ ×•×ž××•×'×˜×—          ×ž×¢× ×" ×× ×•×©×™ ×ª×•×š ×–×ž×Ÿ ×§×¦×¨\n\n**×—×•×•×™×ª ×©×™×¨×•×ª ×'×¨×ž×" ××—×¨×ª â€¢ Techmix System**')
            .setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('start_ticket').setLabel('×¤×ª×— ×¤× ×™×™×" ×—×"×©×"').setStyle(ButtonStyle.Primary).setEmoji('ðŸ"©'));
        await interaction.reply({ embeds: [ticketEmbed], components: [row] });
    }

    if (interaction.customId === 'start_ticket') {
        const menu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('ticket_reason').setPlaceholder('×'×—×¨ × ×•×©× ×¤× ×™×™×"...').addOptions([
                { label: '×ª×ž×™×›×" ×˜×›× ×™×ª', value: 'support', emoji: 'ðŸ› ï¸' },
                { label: '×¨×›×™×©×ª ×ž×•×¦×¨×™×', value: 'buy', emoji: 'ðŸ'°' }
            ])
        );
        await interaction.reply({ content: '× × ×œ×'×—×•×¨ ×¡×™×'×ª ×¤× ×™×™×":', components: [menu], flags: [64] });
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const channel = await interaction.guild.channels.create({
            name: `${interaction.values[0]}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }]
        });
        const closeBtn = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('close_ticket').setLabel('×¡×'×•×¨ ×¤× ×™×™×"').setStyle(ButtonStyle.Danger).setEmoji('ðŸ"''));
        await channel.send({ content: `<@${interaction.user.id}> ×"×˜×™×§×˜ × ×¤×ª×—! ×¦×•×•×ª Techmix ×™×ª×¤× ×" ××œ×™×š ×'×"×§×"×.`, components: [closeBtn] });
        await interaction.update({ content: `×"×˜×™×§×˜ × ×•×¦×¨: <#${channel.id}>`, components: [], flags: [64] });
    }

    if (interaction.commandName === 'leaderboard') {
        const sorted = Array.from(userInvites.entries()).map(([id, stats]) => ({ id, real: stats.total })).sort((a, b) => b.real - a.real).slice(0, 10);
        const list = sorted.map((u, i) => `${i+1}. <@${u.id}> - **${u.real}** ×"×–×ž× ×•×ª`).join('\n') || '××™×Ÿ × ×ª×•× ×™×';
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('ðŸ† ×ž×•×'×™×œ×™× | Techmix').setDescription(list).setColor('#ffd700')] });
    }

    if (interaction.commandName === 'invites') {
        const stats = userInvites.get(interaction.user.id) || { total: 0, fake: 0 };
        await interaction.reply({ content: `ðŸ"Š **×"×¡×˜×˜×™×¡×˜×™×§×" ×©×œ×š:**\nâœ… ××ž×™×ª×™: ${stats.total}\nðŸ¤– ×¤×™×™×§: ${stats.fake}`, flags: [64] });
    }

    if (interaction.commandName === 'feedback') {
        const stars = interaction.options.getString('stars');
        const comment = interaction.options.getString('comment');
        const fEmbed = new EmbedBuilder().setTitle('ðŸŒŸ ×ž×©×•×' ×—×"×©').addFields({ name: '×"×™×¨×•×'', value: stars }, { name: '×ª×'×•×'×"', value: comment }).setColor('#4b0082').setFooter({ text: `× ×©×œ×— ×¢"×™ ${interaction.user.tag}` });
        await interaction.reply({ content: '×ª×•×"×"!', flags: [64] });
        await interaction.channel.send({ embeds: [fEmbed] });
    }

    if (interaction.commandName === 'start-giveaway') {
        const prize = interaction.options.getString('prize');
        const mins = interaction.options.getInteger('minutes');
        const endTs = Math.floor((Date.now() + mins * 60000) / 1000);
        giveawayParticipants.clear();
        const gEmbed = new EmbedBuilder().setTitle('ðŸŽ ×"×'×¨×œ×" ×—×"×©×"!').setDescription(`×¤×¨×¡: **${prize}**\n×ž×¡×ª×™×™×: <t:${endTs}:R>\n×ž×©×ª×ª×¤×™×: **0**`).setColor('#4b0082');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('join_g').setLabel('×"×¦×˜×¨×£').setStyle(ButtonStyle.Primary).setEmoji('ðŸŽ‰'));
        const msg = await interaction.reply({ embeds: [gEmbed], components: [row], fetchReply: true });
        
        setTimeout(async () => {
            const winner = Array.from(giveawayParticipants)[Math.floor(Math.random() * giveawayParticipants.size)];
            await msg.edit({ components: [] });
            interaction.channel.send(winner ? `ðŸŽŠ ×ž×–×œ ×˜×•×' <@${winner}>! ×–×›×™×ª ×'-**${prize}**!` : '×œ× ×"×™×• ×ž×©×ª×ª×¤×™× ×'×"×'×¨×œ×".');
        }, mins * 60000);
    }

    if (interaction.customId === 'join_g') {
        giveawayParticipants.add(interaction.user.id);
        await interaction.reply({ content: '× ×¨×©×ž×ª!', flags: [64] });
    }

    if (interaction.customId === 'close_ticket') {
        await interaction.reply('×¡×•×'×¨ ×¢×¨×•×¥...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
    }
});

const app = express();
app.get('/', (req, res) => res.send('Techmix is Online!'));

app.listen(process.env.PORT || 3000, () => {
    console.log('Web Server is running, attempting to login to Discord...');
    
    client.login(process.env.TOKEN).catch(err => {
        console.error('DISCORD LOGIN ERROR:', err.message);
        console.log('Check if your TOKEN in Render Environment is correct!');
    });
});
