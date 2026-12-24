// Santa's route: a closed loop that threads between the Supertree crowns and swoops over the entrance.
import { Vector3, CatmullRomCurve3 } from 'three';
export const ROUTE = [[5, 27, 126], [-48, 33, 108], [-90, 45, 62], [-110, 50, 6], [-88, 50, -52], [-44, 55, -84], [8, 57, -88], [52, 50, -72], [100, 46, -40], [112, 40, 14], [88, 33, 66], [50, 27, 108]];
export const curve = new CatmullRomCurve3(ROUTE.map(p => new Vector3(...p)), true, 'centripetal'); curve.arcLengthDivisions = 600;
export const LENGTH = curve.getLength(), SPEED = 13;
