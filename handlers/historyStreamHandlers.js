import appEmitter from '../events/appEmitter.js'
import fs from 'node:fs/promises'
import path from 'node:path'

// List to keep track all clients
let connectedClients = []

async function getHistoryData(__dirname) {
    const purchaseLogFilePath = path.join(__dirname, 'data', 'purchases.log')
    try {
        const fileContent = await fs.readFile(purchaseLogFilePath, 'utf8')
        return fileContent.split("\n")
            .filter(line => line.trim() !== '')
            .map(line => {
                const parts = line.split(" | ")
                return {
                    date: parts[0],
                    price: parts[1]?.split(": ")[1],
                    amount: parts[2]?.split(": ")[1],
                    total: parts[3]?.split(": ")[1]
                }
            }) 
    } catch (error) {
        return []
    }
}

export async function historyStreamHandlers(req, res, __dirname) {
    // Set special headers for Server-Sent Events
    res.statusCode = 200
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    connectedClients.push(res)

    // Immediately send current full history when a client first connect
    const initialHistory = await getHistoryData(__dirname)
    res.write(`data: ${
        JSON.stringify(
            initialHistory
        )
    }\n\n`) // <-- special ending (double enter char) to mark end of SSE data

    const newPurchaseListener = async () => {
        console.log('New purchase detected! Pushing update to clients.');
        const updatedHistory = await getHistoryData(__dirname);
        
        // Send the updated history to every connected client
        for (const client of connectedClients) {
            client.write(`data: ${JSON.stringify(updatedHistory)}\n\n`);
        }
    };

    // listen to 'newPurchase' event
    appEmitter.on('newPurchase', newPurchaseListener)

    // 4. Handle client disconnects
    req.on('close', () => {
        console.log('Client disconnected.');
        // Remove the listener to prevent memory leaks
        appEmitter.removeListener('newPurchase', newPurchaseListener);
        // Remove the client from our list
        connectedClients = connectedClients.filter(client => client !== res);
    })
}