import { products } from './apartment.js';
import { windowOffers, extras } from './price-listings.js';
import { getPriceHistory, dateLabel } from './price-data.js';
import { usd } from './living-refresh.js';

function offer(id, name) {
  const item = products[id] || windowOffers[id] || extras[id];
  const h = getPriceHistory(id, item.url);
  const price = h?.latest ? usd(h.currentCents) + (h.ok ? '' : ' saved') : 'Check price';
  return `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${name}</a>
    <a href="prices.html?item=${id}" aria-label="Price history for ${name}">${price} ↗</a>`;
}

function hookLink() {
  return '<button type="button" data-try="living-suit-rail">Try the suit rail in 3D</button>';
}

function windows() {
  return `<details><summary>Curtains &amp; blackout without drilling</summary>
    <p><b>Tied-back look.</b> Four sill-length panels at the desk and above the bed. The two modeled openings are about 31½ × 45″ and 32 × 39″. Measure first. The pair over the desk needs to clear the monitors. Use a removable hook-and-loop heading only if approved for the trim and fabric weight. Check that its face clears the tilted slats. Adhesive can mark paint. The ties only gather the fabric.</p>
    <p><b>Start with one window behind the bed.</b> Measure the opening, depth left behind the blind headrail, and how far the slats and wand project when tilted. Check the sash still opens. Keep fabric clear of the AC.</p>
    <p>${offer('schottis', 'IKEA SCHOTTIS')} · The low-cost trial. A cut-to-width manual shade behind raised blinds needs a spare flat mounting strip. The adhesive can leave marks. Use only on an approved surface. Edge gaps can admit light.</p>
    <p>${offer('portable','Hoovy suction curtain')} · A less expensive suction option. Measure the 50 × 78″ panel against the glass you can reach behind the blinds.</p>
    <p>${offer('sleepout','Sleepout Portable')} · For zero adhesive on trim, check for room to reach the glass and fit the suction cups. Take the cover down in daylight. Check pane compatibility before using it.</p>
    <p><b>Hook-and-loop or magnets?</b> A <a href="https://blackoutez.com/Hook-Loop-Tape-For-Blackout-EZ-Window-Covers" target="_blank" rel="noopener noreferrer">peel-back edge seal</a> helps with light leaks but leaves adhesive on the frame. A ${offer('dunflaeta','magnetic tie-back')} gathers loose fabric only. It needs a separate support for the panel.</p>
    <p>${offer('allesin','Allesin Bluetooth shade')} · A phone-operated option. The outside roller grips the <em>inside</em> jambs. Confirm space for both wings and ask for the fabric offset to clear the blinds. The price is for one 31 × 64 in example. Edge leakage is still possible.</p>
    <p>${offer('blindTilt','SwitchBot Blind Tilt')} · A cheaper phone control if the blinds have a rotating wand. It tilts the slats only. It cannot lower a blackout panel. Nearby control uses Bluetooth and remote access needs a compatible hub.</p>
  </details>`;
}

function suits() {
  return `<details><summary>More room for shirts &amp; suits</summary>
    <p>${offer('mulig','MULIG rack')} · Leave jackets on the entry hooks. The 39″ freestanding rail goes between the two bedroom doors in place of the hall table and lamp. Allow about 24″ depth with clothes. Test both doors and the closet with your broadest hanger.</p>
    <p>Budget 30″ of the rail for six suits at 5″ each, or a dozen shirts at 2½″. Check your longest jacket and stay below the 44 lb limit. Fold trousers over a hanger.</p>
    <p>${offer('closetDouble','ClosetMaid double hang rod')} · Keep the table and hang short shirts below the existing closet rail. Check rod load, height and usable width first. Keep longer suits on the main rail.</p>
    ${hookLink()}</details>`;
}

function bathroom() {
  const h = getPriceHistory('slattedOtt', products.slattedOtt.url);
  const saved = h?.points.find(p => p.date === '2026-12-04');
  const diff = saved && h.latest ? h.latest.cents - saved.cents : null;
  const price = h?.latest ? usd(h.currentCents) + (h.ok ? '' : ' saved') : 'Check price';
  const trend = diff == null ? '' : diff === 0 ? 'Matches the saved price.' :
    usd(Math.abs(diff)) + (diff > 0 ? ' above ' : ' below ') + 'the ' + usd(saved.cents) + ' saved Dec 4.';
  return `<details><summary>White cabinet · ${price} · price &amp; fit</summary>
    <p>${offer('slattedOtt','White Doniphan')} · ${h?.latest ? dateLabel(h.latest.date) : 'No live quote'}. ${trend} The listed sale on Dec 13 was $73.99. Check the white variant at checkout.</p>
    <p>${offer('bambooOtt','Costway bamboo')} · ${offer('froesjoen','FRÖSJÖN shelves')}</p>
    <p>From the doorway the vanity is immediately right, with the toilet beyond it on the same wall. The towel bar and baseboard heater are ahead. Check the widest 22.4″ span of the white cabinet, 7.4″ depth and the modeled 36.2″ shelf height. Leave room to lift the lid, flush, use the outlet and reach the shutoff.</p>
    <p>Follow each unit’s attachment instructions. If anchors are off limits, leave the tile alone and use over-door storage.</p>
    <button type="button" data-try="bath-door-hooks">Try over-door hooks in 3D</button>
  </details>`;
}

export function roomAdvice(node, layout, open) {
  node.innerHTML = layout.room === 'bedroom' ? windows() + suits() :
    layout.room === 'living' ? suits() : layout.room === 'bath' ? bathroom() : '';
  if (node.childElementCount) node.insertAdjacentHTML('afterbegin', layout.room === 'bath'
    ? '<a href="#layout=' + layout.key + '&tab=shower">Compare showerheads &amp; photos →</a>'
    : '<a href="#layout=' + layout.key + '&tab=buy&section=' + (layout.room === 'living' ? 'shoes' : 'storage') + '">Build a shopping shortlist →</a>');
  node.hidden = !node.childElementCount;
  node.querySelectorAll('[data-try]').forEach(b => b.onclick = () => open(b.dataset.try));
}
