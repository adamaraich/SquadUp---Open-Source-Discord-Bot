import { SlashCommandBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle, EmbedBuilder, escapeMarkdown } from 'discord.js'

export const command = new SlashCommandBuilder()
  .setName('squad').setDescription('Recruit teammates for a game')
  .addStringOption(o => o.setName('game').setDescription('What are you playing?').setRequired(true).setMaxLength(70))
  .addIntegerOption(o => o.setName('size').setDescription('Total players including you').setRequired(true).setMinValue(2).setMaxValue(20))
  .addIntegerOption(o => o.setName('minutes').setDescription('Start in how many minutes? Default 15').setMinValue(1).setMaxValue(1440))

export function createSquad(game, size, minutes, host) {
  const title = escapeMarkdown(game.replace(/\s+/g, ' ').trim()).replaceAll('@', '＠').replaceAll('<', '‹')
  if (!title) throw new Error('Enter a game name.')
  return { title, size, start: Math.floor(Date.now()/1000) + minutes*60, players: [host], closed: false }
}

export function change(s, action, id) {
  if (s.closed) return 'The host closed this squad.'
  if (Date.now() >= s.start*1000 && action !== 'close') return 'This game has already started.'
  const host = s.players[0] === id
  if (action === 'close') {
    if (!host) return 'Only the host can close this squad.'
    s.closed = true
  } else if (action === 'join') {
    if (s.players.includes(id)) return 'You’re already on the team.'
    if (s.players.length >= s.size) return 'The squad is full.'
    s.players.push(id)
  } else if (action === 'leave') {
    if (host) return 'You’re the host. Use Close to end sign-ups.'
    if (!s.players.includes(id)) return 'You haven’t joined this squad.'
    s.players = s.players.filter(p => p !== id)
  } else return 'Unknown action.'
}

// The bot's own message doubles as storage across restarts.
export function readSquad(embed) {
  const [, size, start, status] = embed.footer.text.match(/^SquadUp • (\d+) • (\d+) • (open|closed)$/)
  const players = Array.from(embed.fields[0].value.matchAll(/<@(\d+)>/g), m => m[1])
  if (!players.length) throw new Error('Missing roster')
  return { title: embed.title, size: Number(size), start: Number(start), players, closed: status === 'closed' }
}

export function card({ title, size, start, players, closed }) {
  const free = size - players.length
  const label = closed ? 'CLOSED' : free ? free + (free === 1 ? ' SPOT LEFT' : ' SPOTS LEFT') : 'FULL'
  const embed = new EmbedBuilder().setTitle(title)
    .setAuthor({ name: 'SQUAD UP   /   ' + label })
    .setColor(closed ? 0x737987 : free ? 0x23dabb : 0xf9ac42)
    .setDescription('Kickoff  <t:' + start + ':f>  ·  <t:' + start + ':R>')
    .addFields({ name: 'Team  ·  ' + players.length + '/' + size,
      value: players.map((id, i) => '<@' + id + '>' + (i ? '' : '  ·  Host')).join('\n') })
    .setFooter({ text: ['SquadUp', size, start, closed ? 'closed' : 'open'].join(' • ') })
  const button = (name, style, disabled) => new ButtonBuilder().setCustomId('squad:' + name.toLowerCase())
    .setLabel(name).setStyle(style).setDisabled(disabled)
  const row = new ActionRowBuilder().addComponents(
    button('Join', ButtonStyle.Success, closed || !free),
    button('Leave', ButtonStyle.Secondary, closed || players.length === 1),
    button('Close', ButtonStyle.Danger, closed))
  return { embeds: [embed], components: [row], allowedMentions: { parse: [] } }
}

const pending = new Map()
export async function queueEdit(key, task) {
  const job = (pending.get(key) ?? Promise.resolve()).catch(() => {}).then(task)
  pending.set(key, job)
  try { return await job }
  finally { if (pending.get(key) === job) pending.delete(key) }
}
