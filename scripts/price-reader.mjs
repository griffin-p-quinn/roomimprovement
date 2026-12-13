// Read only the selected US variant's main offer. Never use unrelated,
// crossed-out, financing, shipping, marketplace range or recommendation prices.
function cents(value) {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(String(value))) return null;
  return Math.round(Number(value) * 100) || null;
}

function* productsIn(html) {
  for (const [, content] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let json;
    try { json = JSON.parse(content); } catch { continue; }
    for (const node of [json].flat()) {
      for (const item of node?.['@graph'] || [node]) {
        if (item?.['@type'] === 'Product') yield item;
        if (item?.['@type'] === 'ProductGroup' && Array.isArray(item.hasVariant)) yield* item.hasVariant;
      }
    }
  }
}

function productId(link) {
  const url = new URL(link);
  const tail = url.pathname.split('/').filter(Boolean).at(-1);
  switch (url.hostname) {
    case 'www.ikea.com': return url.pathname.startsWith('/us/en/p/') && tail.match(/-s?(\d{8})$/)?.[1];
    case 'www.containerstore.com': return url.searchParams.get('skuId')?.match(/^\d+$/)?.[0];
    case 'allesin.com':
    case 'us.switch-bot.com':
    case 'sleepoutcurtains.com': return url.searchParams.get('variant')?.match(/^\d+$/)?.[0];
    case 'www.amazon.com': return url.pathname.match(/\/dp\/([A-Z0-9]{10})/)?.[1];
    case 'www.target.com': return tail.match(/^A-(\d+)$/)?.[1];
    case 'www.hansgrohe-usa.com': return tail.match(/-(\d{8})$/)?.[1];
    case 'www.wayfair.com': {
      const base = tail.match(/-(w\d+)\.html$/i)?.[1];
      const variant = url.searchParams.get('piid');
      return base && variant && base.toUpperCase() + '_' + variant;
    }
    default: return tail.match(/^\d+$/)?.[0];
  }
}

function matchesProduct(product, url, id) {
  if (url.hostname === 'www.ikea.com') return String(product.sku).replaceAll('.', '') === id;
  if (url.hostname === 'www.wayfair.com') return product.sku === id;
  if ([product.sku, product.productID, product.mpn].some(key => String(key) === id)) return true;
  try {
    const canonical = new URL(product.url || product['@id'], url.origin);
    return url.hostname === canonical.hostname && productId(canonical) === id;
  } catch { return false; }
}

function structuredPrice(product, date) {
  const raw = product.offers?.['@type'] === 'AggregateOffer' ? product.offers.offers : product.offers;
  const offers = [raw].flat().filter(o => o?.['@type'] === 'Offer'
    && o.priceCurrency === 'USD' && !o.validForMemberTier && !o.eligibleQuantity
    && !/OutOfStock|Discontinued|SoldOut/i.test(o.availability)
    && (!o.itemCondition || o.itemCondition.endsWith('NewCondition'))
    && (!o.priceValidUntil || o.priceValidUntil.slice(0, 10) >= date));
  if (offers.length !== 1) return null;
  const [offer] = offers;
  const price = cents(offer.price);
  if (!price) return null;
  const family = [offer.priceSpecification].flat().find(p =>
    p?.validForMemberTier?.name === 'IKEA Family' && p.priceCurrency === 'USD'
    && p.validFrom?.slice(0, 10) <= date && date <= p.validThrough?.slice(0, 10));
  const member = cents(family?.price);
  return member && member < price
    ? { cents: price, member, through: family.validThrough.slice(0, 10) }
    : { cents: price };
}

export function readPrice(link, finalUrl, html, date) {
  const url = new URL(link);
  const final = new URL(finalUrl);
  const id = productId(url);
  if (!id || url.origin !== final.origin || productId(final) !== id) return null;
  let price;
  if (url.hostname === 'www.amazon.com') {
    const block = html.match(/<div\b[^>]*id="corePriceDisplay_desktop_feature_div"[^>]*>/);
    if (!block?.[0].includes('data-csa-c-asin="' + id + '"')) return null;
    const content = html.slice(block.index + block[0].length, block.index + 12000).split(/<div\b[^>]*data-feature-name=/)[0];
    price = cents(content.match(/id="apex-pricetopay-accessibility-label"[^>]*>\s*\$([\d.]+)(?=\s|<)/)?.[1]);
  } else if (url.hostname === 'www.wayfair.com') {
    // Resolve Wayfair's public listing + piid to its internal variant before reading pricing.
    const data = html.replaceAll('\\"', '"');
    const variant = data.match(new RegExp('"variantId":"(\\w+)","displayListingVariantId":"' + id + '"'))?.[1];
    if (!variant) return null;
    const block = data.split('"variantId":"' + variant + '","pricing":')[1]?.slice(0, 1600);
    if (!block?.startsWith('{"context":"STANDARD"')) return null;
    price = cents(block.match(/"allPrices":\[\{"priceVariation":"(?:SALE|REGULAR|BASE)"[^{}]*"price":\{"__typename":"FixedPrice","prefix":"","value":\{"amount":"([\d.]+)","currency":\{"code":"USD"/)?.[1]);
  } else {
    for (const product of productsIn(html)) {
      if (['us.switch-bot.com', 'sleepoutcurtains.com', 'allesin.com'].includes(url.hostname)) {
        const offers = [product.offers].flat().filter(o => o?.url === url.href);
        if (offers.length === 1) return structuredPrice({ offers }, date);
        continue;
      }
      if (!matchesProduct(product, url, id)) continue;
      if (url.hostname === 'www.hansgrohe-usa.com') {
        price = cents(html.match(/class="product-price__amount">\s*<strong>\s*([\d.]+)(?:&nbsp;|\s)+USD<\/strong>/)?.[1]);
        break;
      }
      const price = structuredPrice(product, date);
      // Older IKEA pages wrap a single Family offer in AggregateOffer.
      const group = product.offers;
      if (price && url.hostname === 'www.ikea.com' && group?.['@type'] === 'AggregateOffer'
          && html.slice(0, html.indexOf('price__integer')).slice(-2000).includes('IKEA Family price')) {
        const through = group.offers[0].priceValidUntil?.slice(0, 10);
        const regular = cents(group.highPrice);
        return through && regular > price.cents ? { cents: regular, member: price.cents, through } : null;
      }
      return price;
    }
  }
  return price ? { cents: price } : null;
}

export function recordCheck(previous, url, date, quote) {
  const points = previous?.url === url ? [...previous.points] : [];
  if (quote) {
    if (points.at(-1)?.date === date) points.pop();
    points.push({ date, ...quote, source: 'listing' });
  }
  return { url, ok: Boolean(quote), points };
}
