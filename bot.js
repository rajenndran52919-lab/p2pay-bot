const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const adminChatId = process.env.ADMIN_CHAT_ID || '8947795339';
const supportId = process.env.SUPPORT_ID || '@Hacker_unx19';

if (!token) {
  console.error('Error: BOT_TOKEN environment variable is missing.');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

const userLang = new Map();

function getMenuKeyboard(lang = 'en') {
  if (lang === 'hi') {
    return {
      reply_markup: {
        inline_keyboard: [
          [
            { text: 'Buy Rate / खरीद दर', callback_data: 'buy_rate' },
            { text: 'My Referral / रेफरल', callback_data: 'my_referral' }
          ],
          [
            { text: 'Deposit Info / जमा जानकारी', callback_data: 'deposit_info' },
            { text: 'UPI Setup / यूपीआई सेटअप', callback_data: 'upi_setup' }
          ],
          [
            { text: 'Support / सहायता', callback_data: 'support' },
            { text: 'English / हिंदी', callback_data: 'toggle_lang' }
          ]
        ]
      }
    };
  }

  return {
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
          { text: 'Support', callback_data: 'support' },
          { text: 'Language: EN / HI', callback_data: 'toggle_lang' }
        ]
      ]
    }
  };
}

function getBilingualText(key, userId) {
  const messages = {
    welcome:
      'Welcome! / स्वागत है!\n\n' +
      'EN: Choose an option below to continue.\n' +
      'HI: आगे बढ़ने के लिए नीचे दिए गए विकल्प चुनें।\n\n' +
      `Customer Service Telegram: ${supportId}`,
    buy_rate:
      'Buy Rate / खरीद दर\n\n' +
      `EN: Contact customer service (${supportId}) or check current live rates before placing an order.\n` +
      `HI: ऑर्डर करने से पहले ग्राहक सेवा (${supportId}) से संपर्क करें या वर्तमान दरें जांचें।`,
    my_referral:
      `My Referral / रेफरल\n\n` +
      `EN: Your referral ID is ${userId}. Share your bot link with friends.\n` +
      `HI: आपकी रेफरल आईडी ${userId} है। दोस्तों के साथ बॉट लिंक साझा करें।`,
    deposit_info:
      'Deposit Info / जमा जानकारी\n\n' +
      `EN: Follow the instructions from customer service (${supportId}) before sending any payment.\n` +
      `HI: कोई भी भुगतान भेजने से पहले ग्राहक सेवा (${supportId}) के निर्देशों का पालन करें।`,
    upi_setup:
      'UPI Setup / यूपीआई सेटअप\n\n' +
      `EN: Keep your active UPI details ready and verify with ${supportId} if needed.\n` +
      `HI: अपना सक्रिय यूपीआई विवरण तैयार रखें और आवश्यकता होने पर ${supportId} से पुष्टि करें।`,
    support:
      'Support / सहायता\n\n' +
      `EN: Contact Customer Service Telegram: ${supportId}\n` +
      `HI: ग्राहक सेवा टेलीग्राम संपर्क: ${supportId}`,
    fallback:
      'EN: Please use /start or tap a button below.\n' +
      'HI: कृपया /start का उपयोग करें या नीचे दिए गए बटन पर टैप करें।\n\n' +
      `Customer Service Telegram: ${supportId}`
  };

  return messages[key] || messages.fallback;
}

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.username ? `@${msg.from.username}` : 'No username';
  const firstName = msg.from.first_name || 'User';

  if (!userLang.has(userId)) {
    userLang.set(userId, 'en');
  }

  await bot.sendMessage(
    chatId,
    getBilingualText('welcome', userId),
    getMenuKeyboard(userLang.get(userId))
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

  if (data === 'toggle_lang') {
    const current = userLang.get(userId) || 'en';
    const next = current === 'en' ? 'hi' : 'en';
    userLang.set(userId, next);
    await bot.answerCallbackQuery(query.id, {
      text: next === 'hi' ? 'Hindi mode active' : 'English mode active'
    });
    await bot.sendMessage(
      chatId,
      getBilingualText('welcome', userId),
      getMenuKeyboard(next)
    );
    return;
  }

  await bot.answerCallbackQuery(query.id);
  await bot.sendMessage(
    chatId,
    getBilingualText(data, userId),
    getMenuKeyboard(userLang.get(userId) || 'en')
  );
});

bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;

  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await bot.sendMessage(
    chatId,
    getBilingualText('fallback', userId),
    getMenuKeyboard(userLang.get(userId) || 'en')
  );
});

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

console.log('Bot is running...');
