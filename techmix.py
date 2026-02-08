import discord
from discord import app_commands
from discord.ext import commands
import asyncio
import os
from datetime import datetime, timedelta
from flask import Flask
from threading import Thread
import random

intents = discord.Intents.default()
intents.members = True
intents.message_content = True
intents.invites = True
intents.presences = True

bot = commands.Bot(command_prefix='!', intents=intents)
tree = bot.tree

LOGO_URL = 'https://i.ibb.co/4f4c17fdcb8e46cc004a7fbe0bf12136/4f4c17fdcb8e46cc004a7fbe0bf12136.webp'
VERIFY_ROLE_ID = 1460199709053550743
user_invites = {}
guild_invites = {}
giveaway_data = {}

app = Flask(__name__)

@app.route('/')
def home():
    return 'Techmix is Online! 🚀'

def run_flask():
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', 3000)))

def create_progress_bar(current, total, length=10):
    if total == 0:
        return '░' * length
    filled = int((current / total) * length)
    return '█' * filled + '░' * (length - filled)

@bot.event
async def on_ready():
    print(f'🤖 Logged in as {bot.user}')
    try:
        await tree.sync()
        print('✅ Techmix Ultimate System is Live and Commands Loaded!')
        
        for guild in bot.guilds:
            invites = await guild.invites()
            guild_invites[guild.id] = {invite.code: invite.uses for invite in invites}
    except Exception as e:
        print(f'❌ Error during startup: {e}')

@bot.event
async def on_invite_create(invite):
    if invite.guild.id not in guild_invites:
        guild_invites[invite.guild.id] = {}
    guild_invites[invite.guild.id][invite.code] = invite.uses

@bot.event
async def on_member_join(member):
    try:
        new_invites = await member.guild.invites()
        old_invites = guild_invites.get(member.guild.id, {})
        
        used_invite = None
        for invite in new_invites:
            old_uses = old_invites.get(invite.code, 0)
            if invite.uses > old_uses:
                used_invite = invite
                break
        
        if used_invite and used_invite.inviter:
            inviter_id = used_invite.inviter.id
            if inviter_id not in user_invites:
                user_invites[inviter_id] = {'total': 0, 'fake': 0, 'left': 0}
            
            account_age = datetime.utcnow() - member.created_at
            if account_age < timedelta(days=7):
                user_invites[inviter_id]['fake'] += 1
            else:
                user_invites[inviter_id]['total'] += 1
        
        guild_invites[member.guild.id] = {invite.code: invite.uses for invite in new_invites}
        
        welcome_embed = discord.Embed(
            title='🎉 חבר חדש הצטרף!',
            description=f'ברוכים הבאים {member.mention} לשרת **Techmix**!',
            color=0x00ff00,
            timestamp=datetime.utcnow()
        )
        welcome_embed.set_thumbnail(url=member.display_avatar.url)
        welcome_embed.add_field(name='📊 מספר חברים', value=f'**{member.guild.member_count}**', inline=True)
        welcome_embed.add_field(name='📅 חשבון נוצר', value=f'<t:{int(member.created_at.timestamp())}:R>', inline=True)
        welcome_embed.set_footer(text='Techmix System', icon_url=LOGO_URL)
        
        for channel in member.guild.text_channels:
            if 'welcome' in channel.name.lower() or 'general' in channel.name.lower():
                await channel.send(embed=welcome_embed)
                break
                
    except Exception as e:
        print(f'Error tracking invite: {e}')

@bot.event
async def on_member_remove(member):
    try:
        invites = await member.guild.invites()
        guild_invites[member.guild.id] = {invite.code: invite.uses for invite in invites}
        
        for user_id, stats in user_invites.items():
            if stats['total'] > 0:
                stats['left'] = stats.get('left', 0) + 1
                
    except:
        pass

@tree.command(name='setup-verify', description='שליחת הודעת אימות (Verify)')
async def setup_verify(interaction: discord.Interaction):
    embed = discord.Embed(
        title='🔐 מערכת אימות Techmix',
        description='**ברוכים הבאים לשרת Techmix!**\n\n'
                    '```\n'
                    '⚡ אבטחה מתקדמת\n'
                    '🛡️ הגנת אנטי-בוט\n'
                    '✨ גישה מיידית לשרת\n'
                    '```\n\n'
                    '**לחצו על הכפתור למטה כדי לאמת את עצמכם**\n'
                    '━━━━━━━━━━━━━━━━━━━━━━',
        color=0x5865f2
    )
    embed.set_thumbnail(url=LOGO_URL)
    embed.set_image(url='https://i.imgur.com/placeholder.png')
    embed.add_field(
        name='📋 מה קורה אחרי האימות?',
        value='• גישה לכל הערוצים\n• יכולת לשלוח הודעות\n• הצטרפות לקהילה',
        inline=False
    )
    embed.set_footer(text='Techmix Security System • 2024', icon_url=LOGO_URL)
    embed.timestamp = datetime.utcnow()
    
    button = discord.ui.Button(
        label='✅ לחץ כאן לאימות',
        style=discord.ButtonStyle.success,
        custom_id='verify_user',
        emoji='🔓'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    await interaction.response.send_message(embed=embed, view=view)

@tree.command(name='setup-tickets', description='שליחת הודעת פתיחת טיקטים')
async def setup_tickets(interaction: discord.Interaction):
    embed = discord.Embed(
        title='🎫 מרכז התמיכה של Techmix',
        description='**זקוקים לעזרה או מעוניינים ברכישה?**\n'
                    '━━━━━━━━━━━━━━━━━━━━━━\n\n'
                    '```css\n'
                    '[⚡] תגובה מהירה - תוך דקות\n'
                    '[🔒] פרטיות מלאה - ערוץ אישי\n'
                    '[👥] צוות מקצועי - תמיכה 24/7\n'
                    '[💎] שירות VIP - ללא המתנה\n'
                    '```\n',
        color=0x9b59b6
    )
    embed.set_thumbnail(url=LOGO_URL)
    
    embed.add_field(
        name='📩 תמיכה טכנית',
        value='בעיות טכניות, באגים, שאלות',
        inline=True
    )
    embed.add_field(
        name='💰 רכישת מוצרים',
        value='מוצרים, מחירים, תשלומים',
        inline=True
    )
    embed.add_field(
        name='⏱️ זמן תגובה ממוצע',
        value='**< 5 דקות**',
        inline=True
    )
    
    embed.set_footer(text='Techmix Support System • הקלק למטה לפתיחת פנייה', icon_url=LOGO_URL)
    embed.timestamp = datetime.utcnow()
    
    button = discord.ui.Button(
        label='📩 פתח טיקט תמיכה',
        style=discord.ButtonStyle.primary,
        custom_id='start_ticket',
        emoji='🎫'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    await interaction.response.send_message(embed=embed, view=view)

@tree.command(name='invites', description='בדיקת כמות ההזמנות שלי')
async def invites(interaction: discord.Interaction):
    stats = user_invites.get(interaction.user.id, {'total': 0, 'fake': 0, 'left': 0})
    
    total = stats['total']
    fake = stats['fake']
    left = stats.get('left', 0)
    real = total - left
    
    progress = create_progress_bar(real, total if total > 0 else 1, 15)
    
    embed = discord.Embed(
        title='📊 סטטיסטיקות ההזמנות שלך',
        description=f'**{interaction.user.mention}**\n━━━━━━━━━━━━━━━━━━━━━━',
        color=0x3498db,
        timestamp=datetime.utcnow()
    )
    embed.set_thumbnail(url=interaction.user.display_avatar.url)
    
    embed.add_field(
        name='✅ הזמנות אמיתיות',
        value=f'```diff\n+ {real} משתמשים```',
        inline=True
    )
    embed.add_field(
        name='🤖 הזמנות פייק',
        value=f'```diff\n- {fake} משתמשים```',
        inline=True
    )
    embed.add_field(
        name='👋 עזבו את השרת',
        value=f'```yaml\n{left} משתמשים```',
        inline=True
    )
    
    embed.add_field(
        name='📈 סה"כ הזמנות',
        value=f'```fix\n{total} הזמנות```',
        inline=True
    )
    embed.add_field(
        name='💯 שיעור הצלחה',
        value=f'```css\n{int((real/total*100) if total > 0 else 0)}%```',
        inline=True
    )
    embed.add_field(
        name='🏆 דירוג',
        value=f'```python\n#{list(sorted(user_invites.items(), key=lambda x: x[1]["total"], reverse=True)).index((interaction.user.id, stats)) + 1 if interaction.user.id in user_invites else "N/A"}```',
        inline=True
    )
    
    embed.add_field(
        name='📊 התקדמות',
        value=f'`{progress}` {real}/{total}',
        inline=False
    )
    
    embed.set_footer(text='Techmix Invite Tracker', icon_url=LOGO_URL)
    
    await interaction.response.send_message(embed=embed, ephemeral=True)

@tree.command(name='leaderboard', description='הצגת מובילי ההזמנות')
async def leaderboard(interaction: discord.Interaction):
    sorted_users = sorted(user_invites.items(), key=lambda x: x[1]['total'], reverse=True)[:10]
    
    embed = discord.Embed(
        title='🏆 לוח המובילים - הזמנות',
        description='**Top 10 המזמינים המובילים בשרת**\n━━━━━━━━━━━━━━━━━━━━━━\n',
        color=0xffd700,
        timestamp=datetime.utcnow()
    )
    embed.set_thumbnail(url=LOGO_URL)
    
    medals = ['🥇', '🥈', '🥉']
    
    if not sorted_users:
        embed.add_field(
            name='❌ אין נתונים',
            value='עדיין אין הזמנות בשרת',
            inline=False
        )
    else:
        leaderboard_text = ''
        for i, (user_id, data) in enumerate(sorted_users):
            medal = medals[i] if i < 3 else f'`#{i+1}`'
            real = data['total'] - data.get('left', 0)
            bar = create_progress_bar(real, sorted_users[0][1]['total'], 10)
            
            leaderboard_text += f'{medal} <@{user_id}>\n'
            leaderboard_text += f'   └ `{bar}` **{real}** הזמנות אמיתיות\n\n'
        
        embed.description += leaderboard_text
    
    total_invites = sum(data['total'] for _, data in user_invites.items())
    total_fake = sum(data['fake'] for _, data in user_invites.items())
    
    embed.add_field(
        name='📊 סטטיסטיקות כלליות',
        value=f'```yaml\nסה"כ הזמנות: {total_invites}\nהזמנות אמיתיות: {total_invites - total_fake}\nהזמנות פייק: {total_fake}```',
        inline=False
    )
    
    embed.set_footer(text=f'מתעדכן בזמן אמת • {len(user_invites)} משתמשים פעילים', icon_url=LOGO_URL)
    
    await interaction.response.send_message(embed=embed)

@tree.command(name='feedback', description='שלח משוב')
@app_commands.describe(stars='דירוג', comment='הערות')
@app_commands.choices(stars=[
    app_commands.Choice(name='⭐⭐⭐⭐⭐ מעולה', value='5'),
    app_commands.Choice(name='⭐⭐⭐⭐ טוב מאוד', value='4'),
    app_commands.Choice(name='⭐⭐⭐ טוב', value='3'),
    app_commands.Choice(name='⭐⭐ בינוני', value='2'),
    app_commands.Choice(name='⭐ לא טוב', value='1')
])
async def feedback(interaction: discord.Interaction, stars: str, comment: str):
    star_display = '⭐' * int(stars)
    
    embed = discord.Embed(
        title='🌟 משוב חדש התקבל!',
        description='━━━━━━━━━━━━━━━━━━━━━━',
        color=0xe74c3c if int(stars) <= 2 else (0xf39c12 if int(stars) == 3 else 0x2ecc71),
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=interaction.user.display_avatar.url)
    
    embed.add_field(
        name='⭐ דירוג',
        value=f'```\n{star_display} ({stars}/5)```',
        inline=False
    )
    embed.add_field(
        name='💬 תגובה',
        value=f'```\n{comment}```',
        inline=False
    )
    embed.add_field(
        name='👤 נשלח על ידי',
        value=f'{interaction.user.mention}\n`{interaction.user.id}`',
        inline=True
    )
    embed.add_field(
        name='📅 תאריך',
        value=f'<t:{int(datetime.utcnow().timestamp())}:F>',
        inline=True
    )
    
    embed.set_footer(text='Techmix Feedback System', icon_url=LOGO_URL)
    
    success_embed = discord.Embed(
        title='✅ המשוב נשלח בהצלחה!',
        description=f'תודה רבה {interaction.user.mention} על המשוב שלך!\n\n'
                    f'הדירוג שלך: {star_display}\n'
                    f'המשוב שלך עוזר לנו להשתפר! 💙',
        color=0x2ecc71
    )
    success_embed.set_footer(text='Techmix', icon_url=LOGO_URL)
    
    await interaction.response.send_message(embed=success_embed, ephemeral=True)
    await interaction.channel.send(embed=embed)

@tree.command(name='start-giveaway', description='התחלת הגרלה')
@app_commands.describe(prize='פרס', minutes='זמן בדקות')
async def start_giveaway(interaction: discord.Interaction, prize: str, minutes: int):
    giveaway_id = f'{interaction.channel.id}_{int(datetime.utcnow().timestamp())}'
    giveaway_data[giveaway_id] = {
        'participants': set(),
        'prize': prize,
        'host': interaction.user.id,
        'end_time': datetime.utcnow() + timedelta(minutes=minutes)
    }
    
    end_timestamp = int((datetime.utcnow() + timedelta(minutes=minutes)).timestamp())
    
    embed = discord.Embed(
        title='🎁 הגרלה חדשה!',
        description=f'**{prize}**\n━━━━━━━━━━━━━━━━━━━━━━',
        color=0xe91e63,
        timestamp=datetime.utcnow()
    )
    embed.set_thumbnail(url=LOGO_URL)
    
    embed.add_field(
        name='🎯 הפרס',
        value=f'```yaml\n{prize}```',
        inline=False
    )
    embed.add_field(
        name='⏰ מסתיים ב',
        value=f'<t:{end_timestamp}:F>\n<t:{end_timestamp}:R>',
        inline=True
    )
    embed.add_field(
        name='👥 משתתפים',
        value='```\n0 משתתפים```',
        inline=True
    )
    embed.add_field(
        name='🎲 סיכוי לזכייה',
        value='```\n100%```',
        inline=True
    )
    
    embed.add_field(
        name='📋 איך להשתתף?',
        value='לחצו על הכפתור 🎉 למטה!',
        inline=False
    )
    
    embed.set_footer(text=f'מארגן: {interaction.user} • Techmix Giveaway System', icon_url=interaction.user.display_avatar.url)
    
    button = discord.ui.Button(
        label='השתתף בהגרלה!',
        style=discord.ButtonStyle.success,
        custom_id=f'join_g_{giveaway_id}',
        emoji='🎉'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    msg = await interaction.response.send_message(embed=embed, view=view)
    msg = await interaction.original_response()
    
    async def update_participants():
        await asyncio.sleep(10)
        while datetime.utcnow() < giveaway_data[giveaway_id]['end_time']:
            participants_count = len(giveaway_data[giveaway_id]['participants'])
            chance = f'{int(100/participants_count) if participants_count > 0 else 100}%'
            
            embed.set_field_at(
                1,
                name='👥 משתתפים',
                value=f'```\n{participants_count} משתתפים```',
                inline=True
            )
            embed.set_field_at(
                2,
                name='🎲 סיכוי לזכייה',
                value=f'```\n{chance}```',
                inline=True
            )
            
            try:
                await msg.edit(embed=embed)
            except:
                pass
            
            await asyncio.sleep(30)
    
    bot.loop.create_task(update_participants())
    
    await asyncio.sleep(minutes * 60)
    
    participants = list(giveaway_data[giveaway_id]['participants'])
    
    await msg.edit(view=None)
    
    if participants:
        winner = random.choice(participants)
        
        winner_embed = discord.Embed(
            title='🎊 יש לנו זוכה!',
            description=f'**ההגרלה עבור {prize} הסתיימה!**\n━━━━━━━━━━━━━━━━━━━━━━',
            color=0xffd700,
            timestamp=datetime.utcnow()
        )
        winner_embed.add_field(
            name='🏆 הזוכה המאושר',
            value=f'# <@{winner}>\n```\nמזל טוב! 🎉```',
            inline=False
        )
        winner_embed.add_field(
            name='🎁 הפרס',
            value=f'```\n{prize}```',
            inline=True
        )
        winner_embed.add_field(
            name='👥 סה"כ משתתפים',
            value=f'```\n{len(participants)}```',
            inline=True
        )
        winner_embed.set_thumbnail(url=LOGO_URL)
        winner_embed.set_footer(text='Techmix Giveaway System', icon_url=LOGO_URL)
        
        await interaction.channel.send(f'<@{winner}>', embed=winner_embed)
    else:
        no_participants = discord.Embed(
            title='❌ ההגרלה בוטלה',
            description=f'לא היו משתתפים בהגרלה עבור **{prize}**',
            color=0xe74c3c
        )
        no_participants.set_footer(text='Techmix Giveaway System', icon_url=LOGO_URL)
        await interaction.channel.send(embed=no_participants)
    
    del giveaway_data[giveaway_id]

@bot.event
async def on_interaction(interaction: discord.Interaction):
    if interaction.type != discord.InteractionType.component:
        return
    
    if interaction.data['custom_id'] == 'verify_user':
        role = interaction.guild.get_role(VERIFY_ROLE_ID)
        if role:
            try:
                await interaction.user.add_roles(role)
                
                success_embed = discord.Embed(
                    title='✅ אומתת בהצלחה!',
                    description=f'**ברוכים הבאים {interaction.user.mention}!**\n\n'
                                '```diff\n'
                                '+ גישה לכל הערוצים הוענקה\n'
                                '+ אתה חלק מהקהילה עכשיו\n'
                                '+ תהנה מהשרת!\n'
                                '```',
                    color=0x2ecc71,
                    timestamp=datetime.utcnow()
                )
                success_embed.set_thumbnail(url=interaction.user.display_avatar.url)
                success_embed.add_field(
                    name='🎯 מה הלאה?',
                    value='• בדוק את הערוצים\n• הכר חברים חדשים\n• קרא את החוקים',
                    inline=False
                )
                success_embed.set_footer(text='Techmix Security', icon_url=LOGO_URL)
                
                await interaction.response.send_message(embed=success_embed, ephemeral=True)
            except:
                error_embed = discord.Embed(
                    title='❌ שגיאה באימות',
                    description='אירעה שגיאה בתהליך האימות. צור קשר עם המנהלים.',
                    color=0xe74c3c
                )
                await interaction.response.send_message(embed=error_embed, ephemeral=True)
    
    elif interaction.data['custom_id'] == 'start_ticket':
        select = discord.ui.Select(
            custom_id='ticket_reason',
            placeholder='🎯 בחר את סוג הפנייה שלך...',
            options=[
                discord.SelectOption(
                    label='תמיכה טכנית',
                    value='support',
                    emoji='🛠️',
                    description='בעיות טכניות, באגים ושאלות'
                ),
                discord.SelectOption(
                    label='רכישת מוצרים',
                    value='buy',
                    emoji='💰',
                    description='מידע על מוצרים ורכישות'
                ),
                discord.SelectOption(
                    label='דיווח על בעיה',
                    value='report',
                    emoji='⚠️',
                    description='דיווח על משתמש או בעיה'
                ),
                discord.SelectOption(
                    label='אחר',
                    value='other',
                    emoji='❓',
                    description='נושאים כלליים'
                )
            ]
        )
        view = discord.ui.View()
        view.add_item(select)
        
        select_embed = discord.Embed(
            title='🎫 בחר סוג פנייה',
            description='```\nבחר את הנושא המתאים ביותר לפנייה שלך\n```',
            color=0x3498db
        )
        select_embed.set_footer(text='Techmix Support', icon_url=LOGO_URL)
        
        await interaction.response.send_message(embed=select_embed, view=view, ephemeral=True)
    
    elif interaction.data['custom_id'] == 'ticket_reason':
        reason = interaction.data['values'][0]
        reason_emojis = {'support': '🛠️', 'buy': '💰', 'report': '⚠️', 'other': '❓'}
        reason_names = {'support': 'תמיכה טכנית', 'buy': 'רכישה', 'report': 'דיווח', 'other': 'כללי'}
        
        overwrites = {
            interaction.guild.default_role: discord.PermissionOverwrite(view_channel=False),
            interaction.user: discord.PermissionOverwrite(view_channel=True, send_messages=True, attach_files=True, embed_links=True)
        }
        
        channel = await interaction.guild.create_text_channel(
            name=f'{reason_emojis[reason]}{reason}-{interaction.user.name}',
            overwrites=overwrites
        )
        
        ticket_embed = discord.Embed(
            title=f'{reason_emojis[reason]} טיקט נפתח - {reason_names[reason]}',
            description=f'**שלום {interaction.user.mention}!**\n\n'
                       '```\nהטיקט שלך נפתח בהצלחה\nצוות התמיכה יגיב בהקדם האפשרי\n```\n'
                       '━━━━━━━━━━━━━━━━━━━━━━',
            color=0x9b59b6,
            timestamp=datetime.utcnow()
        )
        ticket_embed.set_thumbnail(url=interaction.user.display_avatar.url)
        
        ticket_embed.add_field(
            name='📋 פרטי הפנייה',
            value=f'**סוג:** {reason_names[reason]}\n**נפתח על ידי:** {interaction.user.mention}\n**זמן:** <t:{int(datetime.utcnow().timestamp())}:R>',
            inline=False
        )
        ticket_embed.add_field(
            name='⏱️ זמן תגובה משוער',
            value='```yaml\n< 5 דקות```',
            inline=True
        )
        ticket_embed.add_field(
            name='🎯 מה לעשות?',
            value='```\nהסבר את הבעיה שלך בפירוט```',
            inline=True
        )
        
        ticket_embed.set_footer(text='Techmix Support System • לסגירת הטיקט לחץ על הכפתור למטה', icon_url=LOGO_URL)
        
        close_button = discord.ui.Button(
            label='סגור טיקט',
            style=discord.ButtonStyle.danger,
            custom_id='close_ticket',
            emoji='🔒'
        )
        view = discord.ui.View(timeout=None)
        view.add_item(close_button)
        
        await channel.send(f'{interaction.user.mention}', embed=ticket_embed, view=view)
        
        confirm_embed = discord.Embed(
            title='✅ הטיקט נוצר בהצלחה!',
            description=f'הטיקט שלך נפתח בערוץ {channel.mention}\n\nצוות התמיכה יגיב בקרוב!',
            color=0x2ecc71
        )
        confirm_embed.set_footer(text='Techmix Support', icon_url=LOGO_URL)
        
        await interaction.response.edit_message(embed=confirm_embed, view=None)
    
    elif interaction.data['custom_id'].startswith('join_g_'):
        giveaway_id = interaction.data['custom_id'].replace('join_g_', '')
        
        if giveaway_id in giveaway_data:
            if interaction.user.id in giveaway_data[giveaway_id]['participants']:
                already_joined = discord.Embed(
                    title='⚠️ כבר רשום!',
                    description='אתה כבר משתתף בהגרלה זו!\n\n🍀 בהצלחה!',
                    color=0xf39c12
                )
                await interaction.response.send_message(embed=already_joined, ephemeral=True)
            else:
                giveaway_data[giveaway_id]['participants'].add(interaction.user.id)
                
                joined_embed = discord.Embed(
                    title='✅ נרשמת להגרלה!',
                    description=f'**מזל טוב {interaction.user.mention}!**\n\n'
                               f'```diff\n+ נרשמת בהצלחה להגרלה\n+ הפרס: {giveaway_data[giveaway_id]["prize"]}\n```\n\n'
                               f'🎲 סיכוי לזכייה: **{int(100/len(giveaway_data[giveaway_id]["participants"]))}%**',
                    color=0x2ecc71,
                    timestamp=datetime.utcnow()
                )
                joined_embed.set_thumbnail(url=LOGO_URL)
                joined_embed.set_footer(text='Techmix Giveaway • בהצלחה!', icon_url=interaction.user.display_avatar.url)
                
                await interaction.response.send_message(embed=joined_embed, ephemeral=True)
    
    elif interaction.data['custom_id'] == 'close_ticket':
        closing_embed = discord.Embed(
            title='🔒 סוגר טיקט...',
            description='```\nהטיקט ייסגר בעוד 3 שניות\nתודה שפנית לתמיכה!\n```',
            color=0xe74c3c,
            timestamp=datetime.utcnow()
        )
        closing_embed.set_footer(text='Techmix Support', icon_url=LOGO_URL)
        
        await interaction.response.send_message(embed=closing_embed)
        await asyncio.sleep(3)
        
        try:
            await interaction.channel.delete()
        except:
            pass

if __name__ == '__main__':
    Thread(target=run_flask).start()
    
    token = os.getenv('TOKEN')
    if not token:
        print('❌ ERROR: TOKEN environment variable not set!')
    else:
        try:
            bot.run(token)
        except Exception as e:
            print(f'❌ DISCORD LOGIN ERROR: {e}')
            print('--- Check if your TOKEN in Render Environment is correct! ---')
