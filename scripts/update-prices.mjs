import { readFile, writeFile, rename } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { listings } from '../src/price-listings.js';
import { readPrice, recordCheck } from './price-reader.mjs';

const file = 'site/prices.json';
const feed = JSON.parse(await readFile(file, 'utf8'));
const started = new Date().toISOString();
const date = started.slice(0, 10);
if (started < feed.checkedAt) throw new Error('Clock predates saved checks');

async function check(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(18000), headers: { 'Accept-Language': 'en-US' } });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const price = readPrice(url, response.url, await response.text(), date);
  if (!price) throw new Error('No matching USD offer');
  return price;
}

let count = 0;
const stores = Object.groupBy(Object.entries(listings), ([, item]) => item.store);
await Promise.all(Object.values(stores).map(async entries => {
  for (const [id, { url }] of entries) {
    let quote;
    try {
      quote = await check(url);
      count++;
      console.log(id, quote.cents, 'cents');
    } catch (error) {
      console.warn(id, error.message);
    }
    feed.offers[id] = recordCheck(feed.offers[id], url, date, quote);
    await delay(1200);
  }
}));
console.log('Matched ' + count + ' of ' + Object.keys(listings).length + ' offers.');
if (!count) throw new Error('No prices returned. Keeping previous file.');
feed.checkedAt = started;
await writeFile(file + '.tmp', JSON.stringify(feed, null, 2) + '\n');
await rename(file + '.tmp', file);
