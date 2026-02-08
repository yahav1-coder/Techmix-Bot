import discord
from discord import app_commands
from discord.ext import commands, tasks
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
user_stats = {}

app = Flask(__name__)

@app.route('/')
def home():
    return '''
    <html>
        <head>
            <title>Techmix Bot</title>
            <style>
                body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                       color: white; font-family: Arial; text-align: center; padding: 50px; }
                h1 { font-size: 3em; margin: 20px; }
                .status { background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px; margin: 20px auto; max-width: 400px; }
            </style>
        </head>
        <body>
            <h1>🤖 Techmix Bot Online!</h1>
            <div class="status">
                <h2>✅ Status: Active</h2>
                <p>🔥 Ultimate Discord Bot System</p>
                <p>💎 Premium Features Enabled</p>
            </div>
        </body>
    </html>
    '''

def run_flask():
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', 3000)))

def create_progress_bar(current, total, length=12, style='modern'):
    if total == 0:
        return '░' * length
    filled = int((current / total) * length)
    if style == 'modern':
        bar = '█' * filled + '░' * (length - filled)
    elif style == 'blocks':
        bar = '▓' * filled + '░' * (length - filled)
    else:
        bar = '■' * filled + '□' * (length - filled)
    return bar

def get_rank_emoji(rank):
    rank_emojis = {
        1: '🥇', 2: '🥈', 3: '🥉', 4: '4️⃣', 5: '5️⃣',
        6: '6️⃣', 7: '7️⃣', 8: '8️⃣', 9: '9️⃣', 10: '🔟'
    }
    return rank_emojis.get(rank, f'#{rank}')

def create_banner(text):
    return f'''
╔══════════════════════════════════════╗
║  {text.center(34)}  ║
╚══════════════════════════════════════╝
'''

@bot.event
async def on_ready():
    print(create_banner('TECHMIX BOT ONLINE'))
    print(f'🤖 Logged in as {bot.user}')
    print(f'🆔 Bot ID: {bot.user.id}')
    print(f'🌐 Servers: {len(bot.guilds)}')
    try:
        await tree.sync()
        print('✅ Techmix Ultimate System is Live and Commands Loaded!')
        print('━' * 50)
        
        for guild in bot.guilds:
            invites = await guild.invites()
            guild_invites[guild.id] = {invite.code: invite.uses for invite in invites}
            
        update_status.start()
        
    except Exception as e:
        print(f'❌ Error during startup: {e}')

@tasks.loop(minutes=5)
async def update_status():
    statuses = [
        discord.Activity(type=discord.ActivityType.watching, name=f"{len(bot.guilds)} שרתים 👀"),
        discord.Activity(type=discord.ActivityType.listening, name="פקודות חדשות 🎵"),
        discord.Activity(type=discord.ActivityType.playing, name="Techmix System 🎮"),
        discord.Activity(type=discord.ActivityType.competing, name="Discord Bots 🏆"),
    ]
    await bot.change_presence(activity=random.choice(statuses), status=discord.Status.online)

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
        inviter = None
        for invite in new_invites:
            old_uses = old_invites.get(invite.code, 0)
            if invite.uses > old_uses:
                used_invite = invite
                inviter = invite.inviter
                break
        
        if inviter:
            inviter_id = inviter.id
            if inviter_id not in user_invites:
                user_invites[inviter_id] = {'total': 0, 'fake': 0, 'left': 0, 'bonus': 0}
            
            account_age = datetime.utcnow() - member.created_at
            if account_age < timedelta(days=7):
                user_invites[inviter_id]['fake'] += 1
            else:
                user_invites[inviter_id]['total'] += 1
                
            if user_invites[inviter_id]['total'] % 10 == 0:
                user_invites[inviter_id]['bonus'] += 1
        
        guild_invites[member.guild.id] = {invite.code: invite.uses for invite in new_invites}
        
        welcome_embed = discord.Embed(
            title='🎊 ברוכים הבאים לשרת Techmix!',
            description=f'''
╔══════════════════════════════════════╗
║     **{member.name}** הצטרף לשרת!     
╚══════════════════════════════════════╝

{member.mention} ברוך הבא למשפחת **Techmix**! 🎉

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
            color=0x00ff88,
            timestamp=datetime.utcnow()
        )
        
        welcome_embed.set_thumbnail(url=member.display_avatar.url)
        welcome_embed.set_image(url='https://i.imgur.com/wSTFkRM.png')
        
        welcome_embed.add_field(
            name='👤 פרטי המשתמש',
            value=f'''```yaml
שם: {member.name}
ID: {member.id}
תג: {member.discriminator}
```''',
            inline=True
        )
        
        welcome_embed.add_field(
            name='📊 מידע כללי',
            value=f'''```ini
[חבר מספר] {member.guild.member_count}
[חשבון נוצר] {(datetime.utcnow() - member.created_at).days} ימים
[הצטרף] עכשיו
```''',
            inline=True
        )
        
        if inviter:
            welcome_embed.add_field(
                name='🎯 הוזמן על ידי',
                value=f'''```diff
+ {inviter.name}
+ סה"כ הזמנות: {user_invites[inviter_id]['total']}
```''',
                inline=False
            )
        
        welcome_embed.set_footer(
            text=f'Techmix System • חבר #{member.guild.member_count}',
            icon_url=LOGO_URL
        )
        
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
        
        goodbye_embed = discord.Embed(
            title='👋 חבר עזב את השרת',
            description=f'''
**{member.name}** עזב את השרת

```diff
- חברים כעת: {member.guild.member_count}
```
''',
            color=0xff4444,
            timestamp=datetime.utcnow()
        )
        goodbye_embed.set_thumbnail(url=member.display_avatar.url)
        goodbye_embed.set_footer(text='Techmix System', icon_url=LOGO_URL)
        
        for channel in member.guild.text_channels:
            if 'welcome' in channel.name.lower() or 'general' in channel.name.lower():
                await channel.send(embed=goodbye_embed)
                break
                
    except:
        pass

@tree.command(name='setup-verify', description='שליחת הודעת אימות (Verify)')
async def setup_verify(interaction: discord.Interaction):
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║         🔐 **מערכת אימות Techmix**         ║
╚═══════════════════════════════════════╝

**ברוכים הבאים לשרת Techmix! 🎉**

```css
┌─────────────────────────────────┐
│  ⚡ אבטחה מתקדמת                │
│  🛡️ הגנה מפני בוטים             │
│  ✨ גישה מיידית לכל הערוצים    │
│  🎯 תהליך אימות מהיר            │
└─────────────────────────────────┘
```

**🔓 לחצו על הכפתור למטה כדי לאמת את עצמכם**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=0x5865f2
    )
    
    embed.set_thumbnail(url=LOGO_URL)
    embed.set_image(url='https://i.imgur.com/placeholder.png')
    
    embed.add_field(
        name='📋 מה קורה אחרי האימות?',
        value='''```yaml
✓ גישה מלאה לכל הערוצים
✓ יכולת לשלוח הודעות ותמונות
✓ הצטרפות רשמית לקהילה
✓ קבלת עדכונים והודעות
```''',
        inline=False
    )
    
    embed.add_field(
        name='🔒 אבטחת המידע שלך',
        value='```\nהאימות שלנו מאובטח ב-100%\nאנחנו לא שומרים מידע אישי\n```',
        inline=True
    )
    
    embed.add_field(
        name='⚡ תהליך מהיר',
        value='```\nלוקח פחות מ-2 שניות\nללא צורך במידע נוסף\n```',
        inline=True
    )
    
    embed.set_footer(
        text='Techmix Security System • 2024 © All Rights Reserved',
        icon_url=LOGO_URL
    )
    embed.timestamp = datetime.utcnow()
    
    button = discord.ui.Button(
        label='לחץ כאן לאימות מיידי',
        style=discord.ButtonStyle.success,
        custom_id='verify_user',
        emoji='✅'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    await interaction.response.send_message(embed=embed, view=view)

@tree.command(name='setup-tickets', description='שליחת הודעת פתיחת טיקטים')
async def setup_tickets(interaction: discord.Interaction):
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║      🎫 **מרכז התמיכה של Techmix**       ║
╚═══════════════════════════════════════╝

**זקוקים לעזרה? אנחנו כאן בשבילכם! 24/7** 💼

```css
╭──────────────────────────────────╮
│  ⚡ תגובה תוך פחות מ-5 דקות     │
│  🔒 פרטיות מוחלטת וערוץ אישי    │
│  👥 צוות מקצועי ומנוסה          │
│  💎 שירות ברמה VIP ללא המתנה    │
│  🎯 פתרונות מהירים ויעילים      │
╰──────────────────────────────────╯
```

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=0x9b59b6
    )
    
    embed.set_thumbnail(url=LOGO_URL)
    
    embed.add_field(
        name='🛠️ תמיכה טכנית',
        value='''```diff
+ בעיות טכניות
+ באגים ותקלות
+ שאלות כלליות
+ עזרה בהתקנה
```''',
        inline=True
    )
    
    embed.add_field(
        name='💰 רכישת מוצרים',
        value='''```yaml
- מחירים והנחות
- פרטי מוצרים
- תהליך תשלום
- אחריות ותמיכה
```''',
        inline=True
    )
    
    embed.add_field(
        name='⚠️ דיווחים',
        value='''```ini
[דיווח על משתמש]
[דיווח על באג]
[בעיית אבטחה]
[הצעות שיפור]
```''',
        inline=True
    )
    
    embed.add_field(
        name='📊 הסטטיסטיקה שלנו',
        value='''```apache
זמן תגובה ממוצע: < 5 דקות
שביעות רצון: 98.5%
טיקטים שנפתרו: +10,000
דירוג: ⭐⭐⭐⭐⭐
```''',
        inline=False
    )
    
    embed.set_footer(
        text='Techmix Support System • הקלק למטה לפתיחת פנייה מיידית',
        icon_url=LOGO_URL
    )
    embed.timestamp = datetime.utcnow()
    
    button = discord.ui.Button(
        label='📩 פתח טיקט תמיכה עכשיו',
        style=discord.ButtonStyle.primary,
        custom_id='start_ticket',
        emoji='🎫'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    await interaction.response.send_message(embed=embed, view=view)

@tree.command(name='invites', description='בדיקת כמות ההזמנות שלי')
async def invites(interaction: discord.Interaction):
    stats = user_invites.get(interaction.user.id, {'total': 0, 'fake': 0, 'left': 0, 'bonus': 0})
    
    total = stats['total']
    fake = stats['fake']
    left = stats.get('left', 0)
    bonus = stats.get('bonus', 0)
    real = total - left
    
    progress = create_progress_bar(real, max(total, 1), 15, 'modern')
    success_rate = int((real/total*100) if total > 0 else 0)
    
    sorted_users = sorted(user_invites.items(), key=lambda x: x[1]['total'], reverse=True)
    rank = next((i+1 for i, (uid, _) in enumerate(sorted_users) if uid == interaction.user.id), 0)
    
    color = 0x2ecc71 if success_rate >= 80 else (0xf39c12 if success_rate >= 50 else 0xe74c3c)
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║    📊 **סטטיסטיקות ההזמנות שלך**      ║
╚═══════════════════════════════════════╝

**{interaction.user.mention}**
`{interaction.user.name}#{interaction.user.discriminator}`

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=color,
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=interaction.user.display_avatar.url)
    
    embed.add_field(
        name='✅ הזמנות אמיתיות',
        value=f'''```diff
+ {real} משתמשים פעילים
```''',
        inline=True
    )
    
    embed.add_field(
        name='🤖 הזמנות פייק',
        value=f'''```diff
- {fake} חשבונות פייק
```''',
        inline=True
    )
    
    embed.add_field(
        name='👋 עזבו את השרת',
        value=f'''```yaml
{left} משתמשים
```''',
        inline=True
    )
    
    embed.add_field(
        name='📈 סה"כ הזמנות',
        value=f'''```css
[Total] {total} הזמנות
```''',
        inline=True
    )
    
    embed.add_field(
        name='💯 שיעור הצלחה',
        value=f'''```ini
[Success Rate] {success_rate}%
```''',
        inline=True
    )
    
    embed.add_field(
        name='🏆 הדירוג שלך',
        value=f'''```python
# {rank} מתוך {len(user_invites)}
```''',
        inline=True
    )
    
    embed.add_field(
        name='🎁 בונוסים',
        value=f'''```fix
{bonus} בונוסים (כל 10 הזמנות)
```''',
        inline=True
    )
    
    embed.add_field(
        name='⭐ רמת מעורבות',
        value=f'''```css
{'[VIP Member]' if real >= 50 else '[Active Member]' if real >= 20 else '[Member]'}
```''',
        inline=True
    )
    
    embed.add_field(
        name='🎯 יעד הבא',
        value=f'''```yaml
{((rank//10 + 1) * 10) - total} הזמנות ליעד הבא
```''',
        inline=True
    )
    
    embed.add_field(
        name='📊 התקדמות להזמנה הבאה',
        value=f'`{progress}` **{real}/{total}**',
        inline=False
    )
    
    achievements = []
    if total >= 10:
        achievements.append('🏅 מזמין מתחיל')
    if total >= 25:
        achievements.append('🥉 מזמין ארד')
    if total >= 50:
        achievements.append('🥈 מזמין כסף')
    if total >= 100:
        achievements.append('🥇 מזמין זהב')
    if success_rate >= 90:
        achievements.append('💎 שיעור הצלחה גבוה')
        
    if achievements:
        embed.add_field(
            name='🏆 הישגים שהשגת',
            value='```\n' + '\n'.join(achievements) + '\n```',
            inline=False
        )
    
    embed.set_footer(
        text=f'Techmix Invite Tracker • עודכן לאחרונה',
        icon_url=LOGO_URL
    )
    
    await interaction.response.send_message(embed=embed, ephemeral=True)

@tree.command(name='leaderboard', description='הצגת מובילי ההזמנות')
async def leaderboard(interaction: discord.Interaction):
    sorted_users = sorted(user_invites.items(), key=lambda x: x[1]['total'], reverse=True)[:10]
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║     🏆 **לוח המובילים - הזמנות**      ║
╚═══════════════════════════════════════╝

**Top 10 המזמינים המובילים בשרת Techmix**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

''',
        color=0xffd700,
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=LOGO_URL)
    
    if not sorted_users:
        embed.add_field(
            name='❌ אין נתונים',
            value='```\nעדיין אין הזמנות בשרת\nהיה הראשון להזמין!\n```',
            inline=False
        )
    else:
        for i, (user_id, data) in enumerate(sorted_users):
            real = data['total'] - data.get('left', 0)
            fake = data['fake']
            rank_emoji = get_rank_emoji(i + 1)
            
            max_invites = sorted_users[0][1]['total']
            bar = create_progress_bar(real, max_invites, 12, 'modern')
            
            user = await bot.fetch_user(user_id)
            
            value = f'''```css
{bar} {real} הזמנות
```
**פייק:** `{fake}` • **הצלחה:** `{int((real/(real+fake)*100) if (real+fake) > 0 else 0)}%`
'''
            
            embed.add_field(
                name=f'{rank_emoji} {user.name}',
                value=value,
                inline=False
            )
    
    total_invites = sum(data['total'] for _, data in user_invites.items())
    total_fake = sum(data['fake'] for _, data in user_invites.items())
    total_left = sum(data.get('left', 0) for _, data in user_invites.items())
    
    embed.add_field(
        name='📊 סטטיסטיקות כלליות של השרת',
        value=f'''```yaml
סה"כ הזמנות:        {total_invites}
הזמנות אמיתיות:     {total_invites - total_fake}
הזמנות פייק:        {total_fake}
עזבו את השרת:      {total_left}
משתמשים פעילים:    {len(user_invites)}
ממוצע להזמנה:      {total_invites // max(len(user_invites), 1)}
```''',
        inline=False
    )
    
    embed.set_footer(
        text=f'Techmix Leaderboard • מתעדכן בזמן אמת • {len(user_invites)} משתתפים',
        icon_url=LOGO_URL
    )
    
    await interaction.response.send_message(embed=embed)

@tree.command(name='server-stats', description='סטטיסטיקות מפורטות של השרת')
async def server_stats(interaction: discord.Interaction):
    guild = interaction.guild
    
    total_members = guild.member_count
    bots = len([m for m in guild.members if m.bot])
    humans = total_members - bots
    online = len([m for m in guild.members if m.status != discord.Status.offline])
    
    text_channels = len(guild.text_channels)
    voice_channels = len(guild.voice_channels)
    categories = len(guild.categories)
    roles = len(guild.roles)
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║      📊 **סטטיסטיקות השרת**           ║
╚═══════════════════════════════════════╝

**{guild.name}**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=0x3498db,
        timestamp=datetime.utcnow()
    )
    
    if guild.icon:
        embed.set_thumbnail(url=guild.icon.url)
    
    embed.add_field(
        name='👥 חברים',
        value=f'''```yaml
סה"כ:     {total_members}
משתמשים: {humans}
בוטים:    {bots}
מחוברים: {online}
```''',
        inline=True
    )
    
    embed.add_field(
        name='📁 ערוצים',
        value=f'''```ini
[טקסט]    {text_channels}
[קול]     {voice_channels}
[קטגוריות] {categories}
[סה"כ]    {text_channels + voice_channels}
```''',
        inline=True
    )
    
    embed.add_field(
        name='🎭 תפקידים',
        value=f'''```css
{roles} תפקידים
```''',
        inline=True
    )
    
    embed.add_field(
        name='👑 בעלים',
        value=f'''```diff
+ {guild.owner.name}
```''',
        inline=True
    )
    
    embed.add_field(
        name='📅 נוצר',
        value=f'''```fix
{guild.created_at.strftime("%d/%m/%Y")}
לפני {(datetime.utcnow() - guild.created_at).days} ימים
```''',
        inline=True
    )
    
    embed.add_field(
        name='🔰 רמת אימות',
        value=f'''```python
{guild.verification_level}
```''',
        inline=True
    )
    
    boost_level = guild.premium_tier
    boost_count = guild.premium_subscription_count
    
    embed.add_field(
        name='💎 Nitro Boosts',
        value=f'''```yaml
רמה:   {boost_level}
בוסטים: {boost_count}
```''',
        inline=True
    )
    
    embed.add_field(
        name='🌐 מזהה שרת',
        value=f'''```\n{guild.id}\n```''',
        inline=True
    )
    
    embed.add_field(
        name='📈 פעילות',
        value=f'''```css
{int((online/total_members)*100)}% מחוברים כעת
```''',
        inline=True
    )
    
    embed.set_footer(
        text=f'Techmix Server Statistics • {guild.name}',
        icon_url=LOGO_URL
    )
    
    await interaction.response.send_message(embed=embed)

@tree.command(name='user-info', description='מידע מפורט על משתמש')
@app_commands.describe(user='המשתמש לבדיקה')
async def user_info(interaction: discord.Interaction, user: discord.Member = None):
    user = user or interaction.user
    
    roles = [role.mention for role in user.roles if role.name != "@everyone"]
    roles_display = ', '.join(roles[:10]) if roles else 'אין תפקידים'
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║       👤 **פרופיל משתמש**              ║
╚═══════════════════════════════════════╝

{user.mention}
`{user.name}#{user.discriminator}`

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=user.color if user.color != discord.Color.default() else discord.Color.blue(),
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=user.display_avatar.url)
    if user.banner:
        embed.set_image(url=user.banner.url)
    
    embed.add_field(
        name='🆔 מזהה',
        value=f'```\n{user.id}\n```',
        inline=True
    )
    
    embed.add_field(
        name='📅 חשבון נוצר',
        value=f'```\n{user.created_at.strftime("%d/%m/%Y")}\nלפני {(datetime.utcnow() - user.created_at).days} ימים\n```',
        inline=True
    )
    
    embed.add_field(
        name='📥 הצטרף לשרת',
        value=f'```\n{user.joined_at.strftime("%d/%m/%Y")}\nלפני {(datetime.utcnow() - user.joined_at).days} ימים\n```',
        inline=True
    )
    
    status_emojis = {
        discord.Status.online: '🟢 מחובר',
        discord.Status.idle: '🟡 לא פעיל',
        discord.Status.dnd: '🔴 לא להפריע',
        discord.Status.offline: '⚫ לא מחובר'
    }
    
    embed.add_field(
        name='💚 סטטוס',
        value=f'```\n{status_emojis.get(user.status, "לא ידוע")}\n```',
        inline=True
    )
    
    embed.add_field(
        name='🎭 תפקידים',
        value=f'```\n{len(roles)} תפקידים\n```',
        inline=True
    )
    
    embed.add_field(
        name='🎨 צבע',
        value=f'```\n{str(user.color)}\n```',
        inline=True
    )
    
    if user.premium_since:
        embed.add_field(
            name='💎 Nitro Booster',
            value=f'```diff\n+ מאז {user.premium_since.strftime("%d/%m/%Y")}\n```',
            inline=False
        )
    
    stats = user_invites.get(user.id, {'total': 0, 'fake': 0})
    if stats['total'] > 0:
        embed.add_field(
            name='📊 סטטיסטיקות הזמנות',
            value=f'''```yaml
הזמנות: {stats['total']}
פייק:    {stats['fake']}
```''',
            inline=True
        )
    
    embed.add_field(
        name='🎭 תפקידים מלאים',
        value=roles_display if len(roles_display) < 1024 else 'יותר מדי תפקידים להצגה',
        inline=False
    )
    
    embed.set_footer(
        text=f'Techmix User Profile • ID: {user.id}',
        icon_url=LOGO_URL
    )
    
    await interaction.response.send_message(embed=embed)

@tree.command(name='feedback', description='שלח משוב')
@app_commands.describe(stars='דירוג', comment='הערות')
@app_commands.choices(stars=[
    app_commands.Choice(name='⭐⭐⭐⭐⭐ מושלם! הכי טוב שיש', value='5'),
    app_commands.Choice(name='⭐⭐⭐⭐ מצוין! מאוד מרוצה', value='4'),
    app_commands.Choice(name='⭐⭐⭐ טוב, יש מה לשפר', value='3'),
    app_commands.Choice(name='⭐⭐ בינוני, צריך שיפורים', value='2'),
    app_commands.Choice(name='⭐ לא טוב, מאוכזב', value='1')
])
async def feedback(interaction: discord.Interaction, stars: str, comment: str):
    star_display = '⭐' * int(stars)
    star_ratings = {
        '5': {'color': 0x2ecc71, 'emoji': '🌟', 'text': 'מושלם'},
        '4': {'color': 0x3498db, 'emoji': '😊', 'text': 'מצוין'},
        '3': {'color': 0xf39c12, 'emoji': '😐', 'text': 'טוב'},
        '2': {'color': 0xe67e22, 'emoji': '😕', 'text': 'בינוני'},
        '1': {'color': 0xe74c3c, 'emoji': '😞', 'text': 'גרוע'}
    }
    
    rating = star_ratings[stars]
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║      🌟 **משוב חדש התקבל!**           ║
╚═══════════════════════════════════════╝

{rating['emoji']} **דירוג: {rating['text']}**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=rating['color'],
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=interaction.user.display_avatar.url)
    
    embed.add_field(
        name='⭐ הדירוג',
        value=f'''```css
{star_display} ({stars}/5)

[Rating] {rating['text']}
```''',
        inline=False
    )
    
    embed.add_field(
        name='💬 התגובה',
        value=f'''```yaml
"{comment}"
```''',
        inline=False
    )
    
    embed.add_field(
        name='👤 נשלח על ידי',
        value=f'''```diff
+ {interaction.user.name}
+ ID: {interaction.user.id}
```''',
        inline=True
    )
    
    embed.add_field(
        name='📅 תאריך ושעה',
        value=f'''```fix
{datetime.utcnow().strftime("%d/%m/%Y %H:%M")}
```''',
        inline=True
    )
    
    embed.add_field(
        name='🌐 שרת',
        value=f'''```ini
[{interaction.guild.name}]
```''',
        inline=True
    )
    
    embed.set_footer(
        text=f'Techmix Feedback System • תודה על המשוב!',
        icon_url=LOGO_URL
    )
    
    success_embed = discord.Embed(
        title='✅ המשוב נשלח בהצלחה!',
        description=f'''
╔═══════════════════════════════════════╗

**תודה רבה {interaction.user.mention}!** {rating['emoji']}

הדירוג שלך: **{star_display}**

```diff
+ המשוב שלך התקבל ונשמר במערכת
+ הצוות שלנו יקרא אותו בקרוב
+ המשוב שלך עוזר לנו להשתפר! 💙
```

**אנחנו מעריכים את זמנך וההשקעה שלך!**

╚═══════════════════════════════════════╝
''',
        color=rating['color']
    )
    success_embed.set_thumbnail(url=LOGO_URL)
    success_embed.set_footer(text='Techmix • תודה שבחרת בנו!', icon_url=LOGO_URL)
    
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
        'end_time': datetime.utcnow() + timedelta(minutes=minutes),
        'message': None
    }
    
    end_timestamp = int((datetime.utcnow() + timedelta(minutes=minutes)).timestamp())
    
    embed = discord.Embed(
        title='',
        description=f'''
╔═══════════════════════════════════════╗
║         🎁 **הגרלה חדשה!**            ║
╚═══════════════════════════════════════╝

**{prize}**

```css
╭──────────────────────────────────╮
│  🎯 הזדמנות לזכות בפרס מדהים!   │
│  ⚡ הגרלה הוגנת ושקופה           │
│  🎊 כולם יכולים להשתתף           │
╰──────────────────────────────────╯
```

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
        color=0xff1493,
        timestamp=datetime.utcnow()
    )
    
    embed.set_thumbnail(url=LOGO_URL)
    
    embed.add_field(
        name='🎯 הפרס המושלם',
        value=f'''```yaml
{prize}
```''',
        inline=False
    )
    
    embed.add_field(
        name='⏰ זמן סיום',
        value=f'''```fix
{datetime.utcnow() + timedelta(minutes=minutes)}
```
<t:{end_timestamp}:F>
<t:{end_timestamp}:R>''',
        inline=True
    )
    
    embed.add_field(
        name='👥 משתתפים',
        value='''```diff
+ 0 משתתפים כרגע
```''',
        inline=True
    )
    
    embed.add_field(
        name='🎲 סיכוי לזכייה',
        value='''```css
[Chance] 100%
```''',
        inline=True
    )
    
    embed.add_field(
        name='👑 מארגן ההגרלה',
        value=f'''```diff
+ {interaction.user.name}
```''',
        inline=True
    )
    
    embed.add_field(
        name='⏱️ זמן שנותר',
        value=f'''```apache
{minutes} דקות
```''',
        inline=True
    )
    
    embed.add_field(
        name='📋 איך להשתתף?',
        value='''```yaml
לחצו על הכפתור 🎉 למטה כדי להצטרף!
```''',
        inline=False
    )
    
    embed.set_footer(
        text=f'Techmix Giveaway System • בהצלחה לכולם! 🍀',
        icon_url=interaction.user.display_avatar.url
    )
    
    button = discord.ui.Button(
        label='🎉 השתתף בהגרלה עכשיו!',
        style=discord.ButtonStyle.success,
        custom_id=f'join_g_{giveaway_id}',
        emoji='🎊'
    )
    view = discord.ui.View(timeout=None)
    view.add_item(button)
    
    await interaction.response.send_message(embed=embed, view=view)
    msg = await interaction.original_response()
    giveaway_data[giveaway_id]['message'] = msg
    
    async def update_participants():
        await asyncio.sleep(15)
        while datetime.utcnow() < giveaway_data[giveaway_id]['end_time']:
            participants_count = len(giveaway_data[giveaway_id]['participants'])
            chance = f'{int(100/participants_count) if participants_count > 0 else 100}%'
            time_left = giveaway_data[giveaway_id]['end_time'] - datetime.utcnow()
            minutes_left = int(time_left.total_seconds() / 60)
            
            embed.set_field_at(
                1,
                name='👥 משתתפים',
                value=f'''```diff
+ {participants_count} משתתפים!
```''',
                inline=True
            )
            
            embed.set_field_at(
                2,
                name='🎲 סיכוי לזכייה',
                value=f'''```css
[Chance] {chance}
```''',
                inline=True
            )
            
            embed.set_field_at(
                4,
                name='⏱️ זמן שנותר',
                value=f'''```apache
{minutes_left} דקות
```''',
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
        winner_user = await bot.fetch_user(winner)
        
        winner_embed = discord.Embed(
            title='',
            description=f'''
╔═══════════════════════════════════════╗
║      🎊 **יש לנו זוכה!**              ║
╚═══════════════════════════════════════╝

**ההגרלה עבור {prize} הסתיימה!**

```css
╭──────────────────────────────────╮
│  🎉 מזל טוב לזוכה המאושר!       │
│  🏆 זכייה הוגנת ומאושרת         │
╰──────────────────────────────────╯
```

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
            color=0xffd700,
            timestamp=datetime.utcnow()
        )
        
        winner_embed.set_thumbnail(url=winner_user.display_avatar.url)
        
        winner_embed.add_field(
            name='🏆 הזוכה המאושר',
            value=f'''# <@{winner}>
```diff
+ {winner_user.name}
+ מזל טוב! 🎊🎉
```''',
            inline=False
        )
        
        winner_embed.add_field(
            name='🎁 הפרס שזכית בו',
            value=f'''```yaml
{prize}
```''',
            inline=True
        )
        
        winner_embed.add_field(
            name='👥 סה"כ משתתפים',
            value=f'''```css
{len(participants)} משתתפים
```''',
            inline=True
        )
        
        winner_embed.add_field(
            name='🎲 הסיכוי שלך היה',
            value=f'''```fix
{int(100/len(participants))}%
```''',
            inline=True
        )
        
        winner_embed.add_field(
            name='📋 מה הלאה?',
            value='''```diff
+ צור קשר עם המנהלים לקבלת הפרס
+ הצג הודעה זו כהוכחת זכייה
```''',
            inline=False
        )
        
        winner_embed.set_footer(
            text=f'Techmix Giveaway System • {datetime.utcnow().strftime("%d/%m/%Y %H:%M")}',
            icon_url=LOGO_URL
        )
        
        await interaction.channel.send(f'🎊 <@{winner}> 🎊', embed=winner_embed)
    else:
        no_participants = discord.Embed(
            title='❌ ההגרלה בוטלה',
            description=f'''
```diff
- לא היו משתתפים בהגרלה
- הפרס: {prize}
```

**ההגרלה הבאה בקרוב!**
''',
            color=0xe74c3c,
            timestamp=datetime.utcnow()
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
                    title='',
                    description=f'''
╔═══════════════════════════════════════╗
║      ✅ **אומתת בהצלחה!**             ║
╚═══════════════════════════════════════╝

**ברוכים הבאים {interaction.user.mention}!** 🎉

```diff
+ ✓ גישה לכל הערוצים הוענקה
+ ✓ אתה חלק מהקהילה עכשיו
+ ✓ תהנה מהשרת והחברים!
```

**🎯 מה מומלץ לעשות עכשיו?**
━━━━━━━━━━━━━━━━━━━━━━━━━━━

```yaml
1. קרא את חוקי השרת
2. הכנס לערוצים השונים
3. הכר חברים חדשים
4. תתחיל להנות מהתכנים!
```
''',
                    color=0x2ecc71,
                    timestamp=datetime.utcnow()
                )
                success_embed.set_thumbnail(url=interaction.user.display_avatar.url)
                success_embed.set_footer(
                    text='Techmix Security • ברוך הבא למשפחה!',
                    icon_url=LOGO_URL
                )
                
                await interaction.response.send_message(embed=success_embed, ephemeral=True)
            except:
                error_embed = discord.Embed(
                    title='❌ שגיאה באימות',
                    description='''```diff
- אירעה שגיאה בתהליך האימות
- נסה שוב או צור קשר עם המנהלים
```''',
                    color=0xe74c3c
                )
                await interaction.response.send_message(embed=error_embed, ephemeral=True)
    
    elif interaction.data['custom_id'] == 'start_ticket':
        select = discord.ui.Select(
            custom_id='ticket_reason',
            placeholder='🎯 בחר את סוג הפנייה שלך...',
            min_values=1,
            max_values=1,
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
                    description='מידע על מוצרים, מחירים ורכישות'
                ),
                discord.SelectOption(
                    label='דיווח על משתמש',
                    value='report',
                    emoji='⚠️',
                    description='דיווח על התנהגות לא הולמת'
                ),
                discord.SelectOption(
                    label='הצעות ושיפורים',
                    value='suggestion',
                    emoji='💡',
                    description='רעיונות לשיפור השרת'
                ),
                discord.SelectOption(
                    label='אחר',
                    value='other',
                    emoji='❓',
                    description='נושאים כלליים ושאלות אחרות'
                )
            ]
        )
        view = discord.ui.View()
        view.add_item(select)
        
        select_embed = discord.Embed(
            title='🎫 בחר סוג פנייה',
            description='''
```css
╭──────────────────────────────────╮
│  בחר את הנושא המתאים ביותר      │
│  לפנייה שלך מהרשימה למטה        │
╰──────────────────────────────────╯
```

**הטיקט ייפתח מיד לאחר הבחירה**
''',
            color=0x3498db,
            timestamp=datetime.utcnow()
        )
        select_embed.set_footer(text='Techmix Support', icon_url=LOGO_URL)
        
        await interaction.response.send_message(embed=select_embed, view=view, ephemeral=True)
    
    elif interaction.data['custom_id'] == 'ticket_reason':
        reason = interaction.data['values'][0]
        reason_data = {
            'support': {'emoji': '🛠️', 'name': 'תמיכה טכנית', 'color': 0x3498db},
            'buy': {'emoji': '💰', 'name': 'רכישת מוצרים', 'color': 0x2ecc71},
            'report': {'emoji': '⚠️', 'name': 'דיווח', 'color': 0xe74c3c},
            'suggestion': {'emoji': '💡', 'name': 'הצעה', 'color': 0xf39c12},
            'other': {'emoji': '❓', 'name': 'כללי', 'color': 0x9b59b6}
        }
        
        data = reason_data[reason]
        
        overwrites = {
            interaction.guild.default_role: discord.PermissionOverwrite(view_channel=False),
            interaction.user: discord.PermissionOverwrite(
                view_channel=True,
                send_messages=True,
                attach_files=True,
                embed_links=True,
                read_message_history=True
            )
        }
        
        channel = await interaction.guild.create_text_channel(
            name=f'{data["emoji"]}{reason}-{interaction.user.name}',
            overwrites=overwrites
        )
        
        ticket_embed = discord.Embed(
            title='',
            description=f'''
╔═══════════════════════════════════════╗
║    🎫 **טיקט נפתח - {data["name"]}**     
╚═══════════════════════════════════════╝

**שלום {interaction.user.mention}!** 👋

```css
╭──────────────────────────────────╮
│  הטיקט שלך נפתח בהצלחה           │
│  צוות התמיכה יגיב בהקדם האפשרי   │
│  זמן תגובה ממוצע: < 5 דקות      │
╰──────────────────────────────────╯
```

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
''',
            color=data['color'],
            timestamp=datetime.utcnow()
        )
        
        ticket_embed.set_thumbnail(url=interaction.user.display_avatar.url)
        
        ticket_embed.add_field(
            name='📋 פרטי הפנייה',
            value=f'''```yaml
סוג:      {data["name"]}
נפתח ע"י: {interaction.user.name}
מזהה:     {interaction.user.id}
זמן:      {datetime.utcnow().strftime("%H:%M")}
```''',
            inline=False
        )
        
        ticket_embed.add_field(
            name='⏱️ זמן תגובה משוער',
            value='''```diff
+ < 5 דקות
```''',
            inline=True
        )
        
        ticket_embed.add_field(
            name='🎯 מה לעשות עכשיו?',
            value='''```css
[1] הסבר את הבעיה בפירוט
[2] צרף צילומי מסך אם יש
[3] המתן לתגובת הצוות
```''',
            inline=True
        )
        
        ticket_embed.add_field(
            name='📌 חשוב לדעת',
            value='''```yaml
• תגובה מהירה ומקצועית
• שירות 24/7
• פרטיות מלאה
• פתרון יעיל
```''',
            inline=False
        )
        
        ticket_embed.set_footer(
            text='Techmix Support System • לסגירת הטיקט לחץ למטה',
            icon_url=LOGO_URL
        )
        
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
            title='',
            description=f'''
╔═══════════════════════════════════════╗
║    ✅ **הטיקט נוצר בהצלחה!**          ║
╚═══════════════════════════════════════╝

**הטיקט שלך ממתין לך!**

{channel.mention}

```diff
+ צוות התמיכה יגיב תוך מספר דקות
+ הטיקט שלך הוא פרטי ומאובטח
```

**תודה שפנית אלינו!** 💙
''',
            color=0x2ecc71,
            timestamp=datetime.utcnow()
        )
        confirm_embed.set_thumbnail(url=LOGO_URL)
        confirm_embed.set_footer(text='Techmix Support', icon_url=LOGO_URL)
        
        await interaction.response.edit_message(embed=confirm_embed, view=None)
    
    elif interaction.data['custom_id'].startswith('join_g_'):
        giveaway_id = interaction.data['custom_id'].replace('join_g_', '')
        
        if giveaway_id in giveaway_data:
            if interaction.user.id in giveaway_data[giveaway_id]['participants']:
                already_joined = discord.Embed(
                    title='⚠️ כבר רשום!',
# תשתמש בגרש רגיל (") שלוש פעמים במקום גרש נטוי ('), זה ימנע את הבלבול
description=f"""
```diff
! א
"""
