const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const adminChatId = process.env.ADMIN_CHAT_ID || '8947795339';
const supportId = process.env.SUPPORT_ID || '@Hacker_unx19';

if (!token) {
  console.error('Error: BOT_TOKEN environment variable is missing.');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

const menuKeyboard = {
  reply_markup: {
    inline_keyboard: [
      [
        { text: 'Buy Rate', callback_data: 'buy_rate' },
        { text: 'My Referral', callback_data: 'my_referral' }
      ],
      [
        { text: 'Deposit Info', callback_data: 'deposit_info' },
        { text: 'UPI Setup', callback_data: 'upi_setup' }
      ],
      [
        { text: 'Customer Service', callback_data: 'customer_service' }
      ]
    ]
  }
};

function getMessageText(key, userId) {
  const messages = {
    welcome:
      'Welcome!\n\n' +
      'Choose an option below to continue.',
    buy_rate:
      'Buy Rate\n\n' +
      'Check current live rates before placing an order.',
    my_referral:
      `My Referral\n\n` +
      `Your referral ID is ${userId}. Share your bot link with friends.`,
    deposit_info:
      'Deposit Info\n\n' +
      'Follow the deposit instructions carefully before sending any payment.',
    upi_setup:
      'UPI Setup\n\n' +
      'Keep your active UPI details ready and enter them accurately.',
    customer_service:
      'Customer Service\n\n' +
      `Telegram: ${supportId}\n` +
      'Contact customer service directly for assistance.',
    fallback:
      'Please use /start or tap a button below.'
  };

  return messages[key] || messages.fallback;
}

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.username ? `@${msg.from.username}` : 'No username';
  const firstName = msg.from.first_name || 'User';

  await bot.sendMessage(
    chatId,
    getMessageText('welcome', userId),
    menuKeyboard
  );

  if (adminChatId && String(chatId) !== String(adminChatId)) {
    try {
      await bot.sendMessage(
        adminChatId,
        `New /start alert:\nName: ${firstName}\nUsername: ${username}\nUser ID: ${userId}`
      );
    } catch (err) {
      console.error('Failed to notify admin:', err.message);
    }
  }
});

bot.on('callback_query', async (query) => {
  const data = query.data;
  const chatId = query.message?.chat?.id;
  const userId = query.from.id;

  if (!chatId) return;

  await bot.answerCallbackQuery(query.id);
  await bot.sendMessage(
    chatId,
    getMessageText(data, userId),
    menuKeyboard
  );
});

bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;

  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await bot.sendMessage(
    chatId,
    getMessageText('fallback', userId),
    menuKeyboard
  );
});

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

console.log('Bot is running...');
