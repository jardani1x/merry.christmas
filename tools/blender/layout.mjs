// Prints the village layout as JSON for Blender, straight from the website's own config.
import * as cfg from '../../js/config.js';
import { plants } from '../../js/plants.js';
const out = { plants: plants() }; for (const k of ['BOUNDS', 'TREES', 'SKYWAY', 'STALLS', 'XMAS_TREE', 'SPALLIERA', 'CAROUSEL', 'RINK', 'FERRIS', 'TRAIN', 'STAGE', 'HOUSE', 'SNOW', 'GLOBE', 'TUNNEL', 'BALLOON', 'MISSION', 'MERLION', 'DRUM', 'LAMPS', 'CANES']) out[k] = cfg[k];
process.stdout.write(JSON.stringify(out));
