const { Client } = require('@maximjsx/discord.js-selfbot-v13');

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Missing DISCORD_TOKEN environment variable.');
  process.exit(1);
}

const client = new Client();

client.on('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(token).catch((err) => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
