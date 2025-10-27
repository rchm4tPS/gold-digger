import dotenv from 'dotenv'
dotenv.config()

import http from 'node:http'
import path from 'node:path'
import express from 'express'

import { priceHandlers } from './handlers/priceHandlers.js'
import { purchaseHandlers } from './handlers/purchaseHandlers.js'
import { historyStreamHandlers } from './handlers/historyStreamHandlers.js'

const __dirname = import.meta.dirname

const app = express()
const server = http.createServer(app)

const HOSTNAME = 'localhost'
const PORT = process.env.PORT || 8000
const IS_PROD = process.env.NODE_ENV === 'production'

// --- API ROUTING USING EXPRESS
// This file `server.js` would become a clean router 
// that just calls the correct handler based on the endpoint URL requested.

app.get('/api/price', (req, res) => {
    priceHandlers(res)
})
app.get('/api/history-stream', (req, res) => {
    historyStreamHandlers(req, res, __dirname)
})
app.post('/api/purchase', (req, res) => {
    purchaseHandlers(req, res, __dirname)
})
app.get('/favicon.ico', (req, res) => res.status(204));


// --- STATIC FILE SERVING (FOR PROD)
if (IS_PROD) {
    const distPath = path.join(__dirname, 'dist')
    app.use(express.static(distPath))

    app.get('/', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'))
    })

    app.use((req, res) => {
        res.status(404).sendFile(path.join(distPath, '404.html'))
    })
}


// Listening for requests in the callback
server.listen(PORT, HOSTNAME, () => {
    console.log(`Server is running on http://${HOSTNAME}:${PORT}`)

    // After using express
    console.log(IS_PROD 
        ? 'Serving built files from /dist (production mode)' 
        : 'Dev mode: Frontend by Vite (:5173), backend API by Express (:8000)')
})