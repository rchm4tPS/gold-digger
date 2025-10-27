// one central EventEmitter that all parts of our application can access

import { EventEmitter } from 'node:events'

// Create a single, shared instance of EventEmitter
const appEmitter = new EventEmitter()

export default appEmitter