// Preserve bookmarked gallery scenes in the planner.
import { scenes } from './reveal-scenes.js';
const scene = scenes.find(item => item.id === location.hash.slice(1)) || scenes.find(item => item.id === 'bedroom');
const query = new URLSearchParams({ layout: scene.after, tab: 'renders' });
if (new URLSearchParams(location.search).get('view') === 'compare') query.set('compare', '1');
location.replace('index.html#' + query);
