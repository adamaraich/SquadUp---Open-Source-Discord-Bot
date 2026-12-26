import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js'
import { command, card, createSquad, readSquad, change, queueEdit } from './squad.js'

const { DISCORD_TOKEN, GUILD_ID } = process.env
if (!DISCORD_TOKEN || !/^\d{17,20}$/.test(GUILD_ID ?? '')) {
  console.error('Set DISCORD_TOKEN and a numeric GUILD_ID in .env. See README.md.')
  process.exit(1)
}
const client = new Client({ intents: [GatewayIntentBits.Guilds] })
client.once(Events.ClientReady, async bot => {
  try {
    const guild = await bot.guilds.fetch(GUILD_ID)
    await guild.commands.create(command.toJSON())
    console.log('SquadUp ready in ' + guild.name)
  } catch {
    console.error('Could not register /squad. Check the server ID and bot installation.')
    client.destroy()
    process.exitCode = 1
  }
})

client.on(Events.InteractionCreate, async i => {
  if (i.guildId !== GUILD_ID) return
  const privateMessage = content => ({ content, flags: MessageFlags.Ephemeral })
  try {
    if (i.isChatInputCommand() && i.commandName === 'squad') {
      const game = i.options.getString('game', true)
      if (!game.trim()) return await i.reply(privateMessage('Enter a game name.'))
      const squad = createSquad(game, i.options.getInteger('size', true), i.options.getInteger('minutes') ?? 15, i.user.id)
      await i.reply(card(squad))
    } else if (i.isButton() && i.customId.startsWith('squad:')) {
      await i.deferUpdate()
      const warning = await queueEdit(i.message.id, async () => {
        const message = await i.channel.messages.fetch({ message: i.message.id, force: true })
        if (message.author.id !== client.user.id) return 'Invalid squad.'
        const squad = readSquad(message.embeds[0])
        const problem = change(squad, i.customId.slice(6), i.user.id)
        if (problem) return problem
        await message.edit(card(squad))
      })
      if (warning) await i.followUp(privateMessage(warning))
    }
  } catch (error) {
    console.error('Squad interaction failed', error.code ?? error.name)
    const notice = privateMessage('Could not update the squad. Check my channel permissions and try again.')
    await (i.deferred || i.replied ? i.followUp(notice) : i.reply(notice)).catch(() => {})
  }
})
client.login(DISCORD_TOKEN).catch(() => {
  console.error('Login failed. Check the bot token and connection.')
  client.destroy()
  process.exitCode = 1
})
