const { Client, GatewayIntentBits, SlashCommandBuilder } = require('discord.js');
const crypto = require('crypto');
const mongoose = require('mongoose');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/rok_bot')
    .then(() => console.log('Discord Bot connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Define License Schema
const licenseSchema = new mongoose.Schema({
    key: { type: String, unique: true, required: true },
    type: { type: String, default: 'trial' },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    governorId: { type: String, default: null },
    isActive: { type: Boolean, default: true }
});

const License = mongoose.model('License', licenseSchema);

client.on('ready', () => {
    console.log(`Bot logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'freetrial') {
        // Generate a high-entropy license key
        const key = `TRIAL-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
        const expirationDate = new Date();
        expirationDate.setHours(expirationDate.getHours() + 24); // 24-hour trial

        // Save to MongoDB
        await License.create({
            key: key,
            expiresAt: expirationDate
        });

        await interaction.reply({ 
            content: `Your free trial key is: **${key}**\nSubmit this in your dashboard to activate 24h access.`,
            ephemeral: true 
        });
    }
});

client.login('YOUR_DISCORD_BOT_TOKEN');

/**
 * Command Registration Logic (to be run once):
 * new SlashCommandBuilder()
 *     .setName('freetrial')
 *     .setDescription('Generate a 24-hour free trial license key');
 */