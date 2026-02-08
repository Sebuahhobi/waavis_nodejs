'use strict';

const DEFAULT_BASE_URL = 'https://api.waavis.com';
const DEFAULT_TIMEOUT_MS = 15000;

class WaavisClient {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || DEFAULT_BASE_URL;
    this.token = options.token || '';
    this.timeoutMs = Number.isFinite(options.timeoutMs)
      ? options.timeoutMs
      : DEFAULT_TIMEOUT_MS;
  }

  async sendChat(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Payload is required.');
    }

    const token = payload.token || this.token;
    if (!token) {
      throw new Error('Missing token. Provide payload.token or client token.');
    }

    if (!payload.to) {
      throw new Error('Missing "to" number.');
    }

    if (!payload.message) {
      throw new Error('Missing "message".');
    }

    const params = new URLSearchParams({
      token,
      to: String(payload.to),
      message: String(payload.message)
    });

    const url = `${this.baseUrl.replace(/\/$/, '')}/v1/send_chat?${params.toString()}`;
    return this.#request(url);
  }

  async sendChatPost(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Payload is required.');
    }

    const token = payload.token || this.token;
    if (!token) {
      throw new Error('Missing token. Provide payload.token or client token.');
    }

    if (!payload.to) {
      throw new Error('Missing "to" number.');
    }

    if (!payload.message) {
      throw new Error('Missing "message".');
    }

    const body = new URLSearchParams({
      to: String(payload.to),
      message: String(payload.message)
    });

    if (typeof payload.typing !== 'undefined') {
      body.set('typing', String(payload.typing));
    }

    const url = `${this.baseUrl.replace(/\/$/, '')}/v1/send_chat`;
    return this.#requestPost(url, body, token);
  }

  async sendChatLinkPost(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Payload is required.');
    }

    const token = payload.token || this.token;
    if (!token) {
      throw new Error('Missing token. Provide payload.token or client token.');
    }

    if (!payload.to) {
      throw new Error('Missing "to" number.');
    }

    if (!payload.message) {
      throw new Error('Missing "message".');
    }

    if (!payload.link) {
      throw new Error('Missing "link".');
    }

    const body = new URLSearchParams({
      to: String(payload.to),
      message: String(payload.message),
      link: String(payload.link)
    });

    if (typeof payload.typing !== 'undefined') {
      body.set('typing', String(payload.typing));
    }

    if (payload.link_title) {
      body.set('link_title', String(payload.link_title));
    }

    if (payload.link_description) {
      body.set('link_description', String(payload.link_description));
    }

    const url = `${this.baseUrl.replace(/\/$/, '')}/v1/send_chat_link`;
    return this.#requestPost(url, body, token);
  }

  async #request(url) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = text;
      }

      if (!response.ok) {
        const message = typeof data === 'string' ? data : JSON.stringify(data);
        throw new Error(`WAAVIS error ${response.status}: ${message}`);
      }

      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async #requestPost(url, body, token) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body,
        signal: controller.signal
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = text;
      }

      if (!response.ok) {
        const message = typeof data === 'string' ? data : JSON.stringify(data);
        throw new Error(`WAAVIS error ${response.status}: ${message}`);
      }

      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

function createClient(options) {
  return new WaavisClient(options);
}

async function sendChat(payload) {
  const client = new WaavisClient({ token: payload && payload.token });
  return client.sendChat(payload);
}

async function sendChatPost(payload) {
  const client = new WaavisClient({ token: payload && payload.token });
  return client.sendChatPost(payload);
}

async function sendChatLinkPost(payload) {
  const client = new WaavisClient({ token: payload && payload.token });
  return client.sendChatLinkPost(payload);
}

module.exports = {
  WaavisClient,
  createClient,
  sendChat,
  sendChatPost,
  sendChatLinkPost
};
