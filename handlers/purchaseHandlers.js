import fs from 'node:fs/promises'
import path from 'node:path'

import appEmitter from '../events/appEmitter.js';
import { formatLogEntry } from "../utils/formatLogEntry.js";
import { sendResponse } from '../utils/sendResponse.js';

export async function purchaseHandlers(req, res, __dirname) {
    try {
        // Read the data from request stream
        let bodyOfPostPayload = ''  // initialize it as empty string

        for await (const chunk of req) {
            bodyOfPostPayload += chunk
        }

        // Parse incoming JSON data from body
        const { price, amount } = JSON.parse(bodyOfPostPayload)

        console.log(amount)

        // You can add validation here too!
        if (!price || !amount) {
            return sendResponse(res, 400, 'application/json', 
                JSON.stringify({ message: 'Missing price or amount of investmen' })
            );
        }

        // As price and amount of investment will be in string format, parse as Float and Int
        const total = (parseFloat(price) * parseFloat(amount)).toFixed(2)

        const logEntry = formatLogEntry(price, amount, total);

        // Append data to a file (creates the file if it doesn't exist)
        await fs.appendFile(path.join(__dirname, 'data', 'purchases.log'), logEntry);

        // Announce that new purchase has happened
        appEmitter.emit('newPurchase')  // event name: newPurchase

        // Send a success response back to the client
        sendResponse(
            res, 201, 'application/json',
            JSON.stringify({ message: 'Purchase recorded successfully' })
        )
    } catch (error) {
        console.error('Error processing purchase:', error);

        sendResponse(
            res, 500, 'application/json',
            JSON.stringify({ message: 'Error recording purchase' })
        )
    }
}