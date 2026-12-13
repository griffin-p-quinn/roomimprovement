import { listings } from './price-listings.js';
import { getPriceHistory } from './price-data.js';
import { drawerLabel, measures, wideFit } from './storage.js';

// Features are transcribed from the linked item pages and specification sheets.
// No data here depends on the velocity, spread or geometry of the animation.
export const features = {
  hand: ['6 · Light, rinse, downpour, full & two massages', '60″ metal hose · included arm bracket', '4″ · Chrome', 'Aim below the eyes, then switch to Rinse for hair. Check the ½″ IPS connection and hose path.'],
  attune: ['8 · Full Coverage Light, rinse & pause', 'Fixed · mounts on the shower arm', '4″ · Brushed nickel', 'An inexpensive light mode with no hose in the stall. Pause leaves a trickle.'],
  engage: ['6 · Full, rain & massage', '60″ metal hose · magnetic dock', 'Chrome · verify face size', 'Easy one-handed return. Check the space above the dock. No dedicated mist listed.'],
  elegante: ['6 · Mist, mixed spray & massage', 'Fixed · brass swivel', 'Chrome · choose the 1.8 version', 'For a dedicated mist. Switch to the mix for a faster rinse. Check the marketplace seller.'],
  mainstays: ['6 · Full, power, massage & pause', 'Fixed · rub-clean nozzles', '3½″ · Matte black', 'Compact and inexpensive. No dedicated mist listed.'],
  large: ['6 · Full, power, massage & pause', 'Fixed · rub-clean nozzles', '5.8″ · Chrome', 'Large face on a budget. Make sure the rim can tilt past the wall and caddy.'],
  seven: ['7 · Full, shampoo rinse, drench & pause', 'Fixed · Touch-Clean nozzles', 'Chrome', 'A dedicated shampoo rinse. Pause leaves a trickle. No mist listed.'],
  sparkpod: ['1 · Rainfall', 'Fixed · swivel', '6″ · Chrome', 'Simple if everyone likes rain. No alternative gentle setting. Check the flow variant.'],
  aquacare: ['6 · Soft Mist, Wide Rain & pause', 'Fixed · wide face', '6″ · Chrome', 'A mist and a broader rinse on one dial. Verify the model and 1.8 GPM variant against the guide.'],
  forte: ['3 · Full coverage, Silk Spray & massage', 'Fixed · shower arm', 'Chrome', 'Silk is a dense rinse. Choose if you prefer a simple three-way selector.'],
  revive: ['7 · Mist & massage', 'Fixed · metal pivot ball', '4¾″ · Chrome', 'Mist on a smaller face than AquaCare. Check the available tilt at the wall.'],
  spectra: ['4 · Sensitive & Drench', 'Fixed · metal ball joint', '7″ · Chrome', 'A fine spray with a separate rinse. The wide rim needs space beside the wall.'],
  waterpik: ['8 · Mist & PowerPulse massage', '72″ hose · check bracket fit', '4¾″ · Matte black', 'Long reach and mist in a handheld. Confirm mist on the package and space for the extra hose.'],
  delta: ['4 · FeatherRain, full, massage & pause', '60–82″ hose · wall bracket', '4½″ · Lumicoat chrome', 'Adjustable holder. Skip if the bracket would need new holes. Check the water outlet.'],
  hansgrohe: ['3 · PowderRain, Rain & Whirl', '63″ hose · holder · G ½ connector', '120 series · Chrome', 'Push-button selection. Check the holder mounting and outlet before considering this list price.'],
};

export const presets = {
  'Top picks': ['hand','attune','engage'],
  'Handhelds': ['hand','engage','waterpik'],
  'Mist': ['aquacare','elegante','revive'],
  'Budget fixed': ['mainstays','attune','seven'],
  'Wide faces': ['large','aquacare','spectra'],
  'Premium': ['forte','delta','hansgrohe'],
};
export const showerIds = Object.keys(listings).filter(k => listings[k].shower);
export const historyFor = id => getPriceHistory(id, listings[id].url);
export const maxBins = storage => ['suite','tall'].includes(storage) ? 2 : 3;
export const layoutKeys = {keep:'current', tall:'dresser-storklinta', wide:'bedroom-storklinta-wide', suite:'bedroom-twin-dark-oak'};
const option = (id, title, note, lines = [], layout) => ({id, title, note, lines:lines.map(row =>
  typeof row === 'string' ? {id:row, quantity:1} : row), layout});
const skip = option('none','Skip for now','');
const item = (id, title, note, layout) => option(id,title,note,[id],layout);
const count = (id, quantity) => ({id,quantity});
export const defaults = { storage:'keep', bins:'one', hanging:'none', shoes:'grejig', window:'none', decor:'none', living:'none', shower:'hand' };

export function guide(options, selection) {
  const capacity = key => drawerLabel(options.find(p => p.key === layoutKeys[key]), measures);
  const {open,left,air} = wideFit(options.find(p => p.key === layoutKeys.wide), measures.airBottom);
  const ac = air <= 0 ? 'AC conflict. Rule out this position.' : air.toFixed(1) + '″ below the AC. Check airflow.';
  const binLimit = maxBins(selection.storage);
  const head = showerIds.includes(selection.shower) ? selection.shower : 'hand';
  return [
    { id:'storage', title:'Bedroom drawers', sub:'Keep the bedside tower in every plan. Totals use estimated drawer interiors until you enter measurements in Bedroom 1. All new dressers need approved wall anchors. Use a separate TV-rated stand if keeping the screen.', choices:[
      option('keep','Keep oak + bedside tower',capacity('keep') + '. Try the bin below first.',[],layoutKeys.keep),
      option('tall','Keep oak + add a tall six',capacity('tall') + '. Best gain per dollar if you can stand to one side. Only 5⅝″ remains across the bay at full pull.',['storklintaDark'],layoutKeys.tall),
      option('suite','Dark oak · matching nine',capacity('suite') + '. A 25″ bay leaves 14⅛″ at full pull. The low chest replaces the oak with 4.2 ft³.',['storklinta3Dark','storklintaDark'],layoutKeys.suite),
      option('wide','White · double wide six',capacity('wide') + '. Tape out 55⅛ × 18⅞″. ' + open.toFixed(2) + '″ to the bed open, ' + left.toFixed(1) + '″ to the shifted desk. ' + ac,['storklinta6Wide'],layoutKeys.wide),
    ]},
    { id:'bins', title:'Under the bed', sub:'Allow at least 6⅛″ under the rail. Test a full 24½″ pull past the support legs. The fourth position hits the tower. ' +
      (binLimit === 2 ? 'The tall chest blocks the third bin at 21½″. Count two.' : 'Three pull clear in this model. Both tall oak plans reduce that to two.'), choices:[
      skip, option('one','Try one 28 qt bin','23 × 16⅝ × 5⅞″. About 0.94 ft³ nominal, separate from drawers.',['bins']),
      option('all',binLimit + ' accessible bins','About ' + (binLimit * 28 / 29.922).toFixed(1) + ' ft³ nominal. This quantity adjusts to your dresser. Test the first before buying the rest.',[count('bins',binLimit)]),
    ]},
    { id:'hanging', title:'Shirts & suits', sub:'Use shaped hangers for jackets. Keep longer garments on a full-height rail and fold trousers over a bar.', choices:[
      skip, item('mulig','Freestanding MULIG rail','Move the round hall table and lamp. Test 39 × 24″ with shoulders and both doors open. Allow about six suits or twelve shirts on 30″. Stay under 44 lb.','living-suit-rail'),
      item('closetDouble','Double the closet rail','Keep the table. Hang a second rod for shirts from the existing rail. Check the listed 21–37″ span, drop, garment lengths and load. The 28″ opening tells us little about usable rod length.'),
    ]},
    { id:'shoes', title:'By the front door', sub:'Reuse the coat hooks. Swing the door fully, remove the vacuum, then test the outlet with your longest coat hanging.', choices:[
      option('none','Reuse the window rack','Try it below the hooks first. Leave it by the window if it crowds the door.'),
      item('grejig','Open rack · three pairs','Tape out 23 × 11″. Just ½″ to the vacuum base in the model.','living-entry-rack'),
      option('boxes','Two drop-front boxes','Two pairs behind doors. Allow 22 × 14⅜″ plus space to lower both fronts. Check current price and shoe length.',[count('dropFront',2)],'living-entry-boxes'),
    ]},
    { id:'window', title:'Curtains & blackout without drilling', sub:'Start with one headboard window. Raise the existing blinds, measure exposed glass, jamb depth and the furthest slat or wand projection. Keep the sash operable and AC clear. Magnetic tiebacks gather fabric but still need a support.', choices:[
      skip,
      option('tied','Short curtains · tiebacks only','Two IKEA two-packs for four panels. The off-white tassels differ from the brass concept. Fabric and removable headings need a separate quote. Confirm trim depth, adhesive approval and fabric weight.',[count('dunflaeta',2)]),
      item('portable','Suction curtain · manual','Hoovy 50 × 78″. Check glazing compatibility and room to reach the cups behind the blinds. Remove in daylight. No adhesive on trim.'),
      item('schottis','SCHOTTIS · manual','Cut down from 39¼ × 74¾″. Needs its own flat strip behind the blinds. Use only on an approved surface. Adhesive and hook-and-loop can mark trim.'),
      item('allesin','Motorized blackout · Bluetooth','Example 31 × 64″ shade. Confirm the inside grips fit and get the outside fabric offset in writing to clear the existing blinds. Expect some edge light.'),
      item('blindTilt','Phone control · slats only','SwitchBot turns a compatible wand. This cannot lower a panel or guarantee blackout. Nearby Bluetooth control, compatible hub for remote use.'),
    ]},
    { id:'decor', title:'Oak tones, original paint', sub:'Pair a walnut frame with one of your own prints. The stand lets you test the look on the dresser without changing the walls.', choices:[
      skip, item('frameSmall','Walnut-effect frame','RÖDALM 8 × 10″ on its stand. Keep it outside the drawer and TV paths.'),
      option('warm','Frame + rust throw + warm bulb','Use the frame on its stand, fold HUMLEMOTT at the foot of the bed and check the lamp takes an E26 bulb at 2700 K.',['frameSmall','humlemott','solhetta']),
      option('wall','Frame + adhesive picture hooks','Only on compatible, sound, smooth paint with permission. Verify the assembled frame is under 4 lb and follow removal directions. Paint can lift.',['frameSmall','alfta']),
    ]},
    { id:'living', title:'Living room shelves', sub:'Keep the approach to the sofa open and use the lower cubes for things you reach for every day.', choices:[
      skip, option('drona','Two dark fabric boxes','Measure the inside of the cubes against DRÖNA first. Hide spare cables and accessories. Keep the router and powered electronics ventilated.',[count('drona',2)]),
    ]},
    { id:'shower', title:'Showerhead', sub:'Confirm the exact model, arm fitting and caddy clearance. Keep the original head for move-out.', choices:[
      option('none','Keep the Symmons','Check whether the existing head can swivel down.'),
      item(head, listings[head].name + ' · ' + listings[head].store,features[listings[head].shower][3]),
    ]},
  ];
}

export function subtotal(lines) {
  if (lines.some(line => historyFor(line.id)?.currentCents == null)) return null;
  return lines.reduce((sum, {id, quantity}) => sum + historyFor(id).currentCents * quantity, 0);
}

export function basket(groups, selection) {
  const selected = groups.map(group => group.choices.find(choice => choice.id === selection[group.id]) || group.choices[0]);
  const lines = selected.flatMap(choice => choice.lines);
  const total = subtotal(lines);
  const shoes = selected.find(c => c.layout?.startsWith('living-entry-'));
  const combined = shoes && selection.hanging === 'mulig' ? shoes.layout + '-rail' : null;
  return { lines, total, combined };
}
