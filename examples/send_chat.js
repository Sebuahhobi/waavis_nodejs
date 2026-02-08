'use strict';

const { WaavisClient } = require('waavis');

async function main() {
  const client = new WaavisClient({
    token: process.env.WAAVIS_TOKEN,
    baseUrl: 'https://api.waavis.com'
  });

  const result = await client.sendChat({
    to: '628xxxxxx',
    message: 'Halo'
  });

  console.log(result);
}

main().catch(console.error);
