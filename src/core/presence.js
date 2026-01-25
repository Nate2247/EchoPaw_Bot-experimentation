// presence.js
import { ActivityType, PresenceUpdateStatus } from 'discord.js';

/**
 * Set the bot's presence (status + activity).
 * Must be called **after** the client is ready (client.user exists).
 *
 * @param {Client} client - Your Discord.js client instance
 * @param {Object} options
 * @param {string} options.status - online, idle, dnd, invisible
 * @param {string} options.activity - The text of the activity
 * @param {string} options.type - PLAYING, WATCHING, LISTENING, STREAMING
 */
export function setBotPresence(client, { status = 'online', activity = 'Discord', type = 'PLAYING' } = {}) {
    if (!client || !client.user) {
        console.warn('setBotPresence called before client is ready. Presence not set.');
        return;
    }

    client.user.setPresence({
        status: PresenceUpdateStatus[status.toUpperCase()] || PresenceUpdateStatus.Online,
        activities: [
            {
                name: activity,
                type: ActivityType[type.toUpperCase()] || ActivityType.Playing
            }
        ]
    });
}
