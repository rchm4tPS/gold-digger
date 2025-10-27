import { sendResponse } from "../utils/sendResponse.js"

export function priceHandlers(res) {
    // Generate random number between 50 and 150
    const randomPrice = (Math.random() * 100 + 50).toFixed(2)

    const responsePayload = {
        price: randomPrice
    }

    sendResponse(res, 200, 'application/json', JSON.stringify(responsePayload))
}