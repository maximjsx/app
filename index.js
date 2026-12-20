const { Client } = require('@maximjsx/discord.js-selfbot-v13');

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Missing DISCORD_TOKEN environment variable.');
  process.exit(1);
}

const client = new Client();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STAY_MS = Number(process.env.VOICE_STAY_MS || 5000);

async function listServers() {
  const guilds = [...client.guilds.cache.values()];
  console.log(`In ${guilds.length} server(s). First few:`);
  for (const g of guilds.slice(0, 5)) {
    console.log(`- ${g.name} (${g.id}) members: ${g.memberCount}`);
  }
  return guilds;
}

async function tryVoice(guilds) {
  for (const guild of guilds) {
    const channel = guild.channels.cache.find(
      (c) =>
        (c.type === 'GUILD_VOICE' || c.type === 'GUILD_STAGE_VOICE') &&
        c.joinable
    );
    if (!channel) continue;
    try {
      console.log(`Joining voice channel "${channel.name}" in ${guild.name}...`);
      const conn = await client.voice.joinChannel(channel, {
        selfMute: true,
        selfDeaf: true,
      });
      console.log('Joined. Staying', STAY_MS, 'ms');
      await sleep(STAY_MS);
      if (conn && typeof conn.disconnect === 'function') conn.disconnect();
      else client.voice.connection?.disconnect();
      console.log('Left voice channel.');
      return;
    } catch (err) {
      console.error(`Could not join ${channel.name}:`, err.message);
    }
  }
  console.log('No joinable voice channel found.');
}

client.on('ready', async () => {
  console.log(`Logged in as ${client.user.tag}`);
  try {
    const guilds = await listServers();
    await tryVoice(guilds);
  } catch (err) {
    console.error('Startup task failed:', err.message);
  }
});

client.login(token).catch((err) => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
