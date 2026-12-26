# SquadUp

Fill a team from a single Discord post. Run `/squad game:Rocket League size:3 minutes:15` to reserve your spot and open two more. Discord shows kickoff in each member’s time zone.

- **Join** takes a spot. **Leave** makes it available again.
- **Close** ends recruitment permanently. Only the host can close.
- Team size includes the host (2–20). Kickoff defaults to 15 minutes from now (1–1440).
- At kickoff, Join and Leave stop accepting changes. The buttons stay visible until the host closes the post.

## Install on one server

1. Install [Node.js 24 LTS](https://nodejs.org/) or newer. Extract the ZIP and open a terminal in the folder containing package.json.
2. Create an application at the [Discord Developer Portal](https://discord.com/developers/applications). Under **Bot**, generate a token with **Reset Token**. Keep it private. Leave privileged intents off.
3. Under **Installation**, enable **Guild Install** and select **Discord Provided Link**. Under Guild Install choose the scopes `bot` and `applications.commands`. Grant View Channels, Send Messages, Embed Links and Read Message History. Save, open the install link and add the bot to a server you manage. Use a regular text channel with those permissions. Leave Interactions Endpoint URL empty because this bot uses the Gateway.
4. In Discord, enable **User Settings → Advanced → Developer Mode**. Right-click the server icon and select **Copy Server ID**.
5. Copy `.env.example` to `.env`. In Windows PowerShell use `Copy-Item .env.example .env`. Paste the token after DISCORD_TOKEN= and server ID after GUILD_ID=, then save. Never upload .env or post the token. Reset any exposed token in the portal.
6. Run these commands in order. On Windows use npm.cmd if PowerShell blocks npm.

```sh
npm ci
npm test
npm start
```

Wait for “SquadUp ready” and type /squad in your server. Try a two-person squad and ask a friend to join and leave. If the command is missing, check the server ID, installation scopes and the member’s Use Application Commands permission.

## Hosting and privacy

Keep one process running on a connected machine. Ctrl+C stops the bot. Running multiple copies can cause conflicting updates. The bot reads its own posts to recover rosters after restarts. Game names, start times and player mentions are public to the channel. Delete the post to remove the roster from the channel. No separate database or analytics.

## Contribute

Use npm ci and npm test. The tests run offline after installation. Edit squad.js for rules and layout or bot.js for Discord interactions. Include tests for rule changes. Preserve the footer and roster format so older posts remain usable.

MIT licensed. Share the original ZIP or publish the source with LICENSE. Exclude .env and node_modules.

[Discord setup reference](https://docs.discord.com/developers/quick-start/getting-started)
