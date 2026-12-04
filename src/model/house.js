// Builds the whole house in order (the order matters: the seeded random numbers are consumed as it goes).
import {buildShell} from './shell.js';
import {buildGround} from './ground.js';
import {buildMezzanine} from './mezzanine.js';
import {buildFloor2} from './floor2.js';
import {buildFloor3} from './floor3.js';
import {buildFloor4} from './floor4.js';
import {buildSite} from './site.js';

buildShell();
buildGround();
buildMezzanine();
buildFloor2();
buildFloor3();
buildFloor4();
buildSite();
