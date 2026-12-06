import { connect } from './shared.js';
import { mountBallot } from './ballot.js';

mountBallot(document.getElementById('ballot'), connect());
