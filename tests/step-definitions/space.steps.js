/**
 * @file
 * Steps for the chat of the space: the Drupal AI chatbot (DeepChat) drawn by
 * AI Avatar as a panel, whose messages live in the deep-chat element's
 * shadow DOM.
 */
const { When, Then } = require('@cucumber/cucumber');

const seconds = (value, fallback) => (parseInt(value || String(fallback), 10)) * 1000;

// Its chat can take messages and its avatar is drawn: in 3D, or as a picture.
Then(/^the avatar chatbot should be ready(?: within (\d+) seconds?)?$/, { timeout: 120 * 1000 }, async function (wait) {
  await this.page.waitForFunction(() => {
    const chat = document.querySelector('[data-ai-avatar] deep-chat');
    const panel = document.querySelector('[data-ai-avatar] .ai-avatar');
    return Boolean(chat && chat.shadowRoot && chat.shadowRoot.querySelector('#text-input')
      && panel && (panel.classList.contains('ai-avatar--ready') || panel.classList.contains('ai-avatar--flat')));
  }, null, { timeout: seconds(wait, 60) });
});

Then(/^the chat panel should be titled "([^"]*)"$/, async function (title) {
  const text = await this.page.locator('.ai-chat-panel__title').innerText();
  if (text.trim() !== title) {
    throw new Error(`The chat panel is titled "${text.trim()}", not "${title}".`);
  }
});

Then(/^the conversation starters should be (gone|offered)$/, async function (state) {
  await this.page.waitForFunction((offered) => {
    const chat = document.querySelector('.ai-chat-panel deep-chat');
    const count = chat && chat.shadowRoot ? chat.shadowRoot.querySelectorAll('.ai-chat-starter').length : 0;
    return offered ? count > 0 : count === 0;
  }, state === 'offered', { timeout: 10000 });
});

Then(/^the chat should offer "([^"]*)"$/, async function (starter) {
  const offered = await this.page.evaluate(() => {
    const chat = document.querySelector('.ai-chat-panel deep-chat');
    return [...chat.shadowRoot.querySelectorAll('.ai-chat-starter')].map((button) => button.textContent.trim());
  });
  if (!offered.includes(starter)) {
    throw new Error(`The chat offers ${JSON.stringify(offered)}, not "${starter}".`);
  }
});

When(/^I press the quick reply "([^"]*)"$/, async function (reply) {
  await this.page.locator('.ai-chat-panel__reply', { hasText: reply }).click();
});

Then(/^the avatar chatbot should answer "([^"]*)"(?: within (\d+) seconds?)?$/, { timeout: 120 * 1000 }, async function (text, wait) {
  await this.page.waitForFunction((expected) => {
    const chat = document.querySelector('[data-ai-avatar] deep-chat');
    const bubbles = chat && chat.shadowRoot ? chat.shadowRoot.querySelectorAll('.ai-message-text, .message-bubble') : [];
    return [...bubbles].some((bubble) => bubble.textContent.includes(expected));
  }, text, { timeout: seconds(wait, 30) });
});
