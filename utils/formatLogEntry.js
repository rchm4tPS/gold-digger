export function formatLogEntry(price, amount, total) {
    // Add purchase date in ISO string format
    // Format the data to the text file
    // Format: <Date> | Price: <Base price> | Amount: <Amount> | Total: <Total>\n
    
    const purchaseDate = new Date().toISOString()

    return `${purchaseDate} | Price: ${price} | Amount: ${amount} | Total: ${total}\n`
}