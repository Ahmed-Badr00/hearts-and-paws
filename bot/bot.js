require('dotenv').config();
const { Telegraf } = require('telegraf');
const admin = require('firebase-admin');
const serviceAccount = require('./service-account.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Initialize Telegraf
const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

// Restrict to your chat ID only (set ALLOWED_CHAT_ID in .env)
const ALLOWED_CHAT_ID = process.env.ALLOWED_CHAT_ID;

function isAuthorized(ctx) {
    if (!ALLOWED_CHAT_ID) return true; // if not set, allow all (for initial setup)
    return String(ctx.chat.id) === String(ALLOWED_CHAT_ID);
}

bot.start((ctx) => {
    if (!isAuthorized(ctx)) {
        return ctx.reply('Unauthorized.');
    }
    ctx.reply(
        'Welcome to Paws & Hearts Bot!\n\n' +
        'Send any text message and it will appear as a speech bubble on the pet.\n\n' +
        'Commands:\n' +
        '/status - Check if the app is online\n' +
        '/id - Show your chat ID (for setup)'
    );
});

// /id command — shows chat ID for initial setup
bot.command('id', (ctx) => {
    ctx.reply(`Your chat ID: ${ctx.chat.id}\n\nAdd this to your .env as ALLOWED_CHAT_ID to lock the bot to you.`);
});

// /status command — check if PWA is online
bot.command('status', async (ctx) => {
    if (!isAuthorized(ctx)) return ctx.reply('Unauthorized.');

    try {
        const presenceDoc = await db.collection('presence').doc('app').get();
        if (!presenceDoc.exists) {
            return ctx.reply('Status: Unknown (app has never connected)');
        }

        const data = presenceDoc.data();
        const isOnline = data.online === true;
        const lastSeen = data.lastSeen ? data.lastSeen.toDate().toLocaleString() : 'never';

        ctx.reply(
            `Status: ${isOnline ? 'Online' : 'Offline'}\n` +
            `Last seen: ${lastSeen}`
        );
    } catch (e) {
        console.error('Error checking status:', e);
        ctx.reply('Error checking status.');
    }
});

// Text messages — forward to Firebase as speech bubbles
bot.on('text', async (ctx) => {
    if (!isAuthorized(ctx)) return ctx.reply('Unauthorized.');

    const text = ctx.message.text;
    if (text.startsWith('/')) return; // ignore unhandled commands

    const username = ctx.message.from.username || ctx.message.from.first_name || 'Anonymous';
    console.log(`Received message from ${username}: ${text}`);

    try {
        await db.collection('public_messages').add({
            text: text.substring(0, 500), // enforce max length
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            sender: username
        });

        // Check if app is online
        const presenceDoc = await db.collection('presence').doc('app').get();
        const isOnline = presenceDoc.exists && presenceDoc.data().online === true;

        ctx.reply(isOnline
            ? 'Sent! She\'s online now.'
            : 'Sent! She\'ll see it when she opens the app.'
        );
    } catch (e) {
        console.error('Error adding document:', e);
        ctx.reply('Failed to send message.');
    }
});

bot.launch();

console.log('Paws & Hearts bot is running...');

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
