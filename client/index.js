const priceDisplaySpanEl = document.getElementById('price-display')
const purchaseFormEl = document.getElementById('purchase-form')
const notificationEl = document.getElementById('notification')
const dialogOutputsEl = document.querySelector('dialog.outputs')
const dialogCloseBtn = document.querySelector('dialog button')
const historyDivEl = document.getElementById('purchase-history')
const dataPageAttr = document.body.dataset.page

const FETCH_PRICE_UPDATE_TIME_INTERVAL = 2000  // in miliseconds

async function fetchPrice() {
    try {
        // Make a request to our self-made API in this same server
        // API routing: look at `server.js`
        const response = await fetch('/api/price')

        if(!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }

        // Parse JSON response from /api/price endpoint
        const dataPrice = await response.json() 

        // DOM manipulation: update the front-end view of price-display element
        priceDisplaySpanEl.textContent = dataPrice.price

    } catch (error) {
        console.error('Could not fetch price: ', error)
        priceDisplaySpanEl.textContent = "error"
    }
}

function renderHistory(historyArr) {
    if (historyDivEl) {

        // If there is no history in purchases.log
        if (historyArr.length === 0) {
            historyDivEl.innerHTML = '<p>No purchases have been made yet.</p>';
            return;
        }

        let totalSpent = 0

        // Build the ol - li
        const historyLists = historyArr.map(hist => {
            totalSpent += parseFloat(hist.total)

            return (`
            <tr>
                <td>${new Date(hist.date).toLocaleString()}</td>
                <td>$${hist.price}</td>
                <td>${hist.amount} </td>
                <td>$${hist.total}</td>
            </tr>
            `)
        }).join("")

        historyDivEl.innerHTML = `
            <h2>Purchase History</h2>
            <table>
                <thead>
                    <th>Date</th>
                    <th>Price</th>
                    <th>Amount</th>
                    <th>Total</th>
                </thead>
                <tbody>
                    ${historyLists}
                </tbody>
                <tfoot>
                    <td colspan="3">Grand total spent: </td>
                    <td>$${totalSpent}</td>
                </tfoot>
            </table>
        `
    }
}

function showNotification(message, isSuccessful) {
    notificationEl.innerHTML = `${message}`

    notificationEl.classList.remove('danger')
    notificationEl.classList.remove('success')
    
    if (isSuccessful) {
        notificationEl.classList.add('success')
    } else {
        notificationEl.classList.add('danger')
    }

    notificationEl.classList.remove('hidden')

    // Hide notification after 5 seconds
    setTimeout(() => {
        notificationEl.innerHTML = ""
        notificationEl.classList.add("hidden")
    }, 5000);
}

if (dataPageAttr === 'index') {
    // --- INITIAL PAGE LOAD
    // Call fetchPrice and fetchPurchasesHistory immediately when index.html loads for the first time
    fetchPrice()

    // Update fetchPrice every 2 seconds
    setInterval(fetchPrice , FETCH_PRICE_UPDATE_TIME_INTERVAL)

    // Add DOM event listener to the submission of form in index.html page
    purchaseFormEl?.addEventListener("submit", async (event) => {
        event.preventDefault()

        const formData = new FormData(purchaseFormEl)

        const purchaseData = {
            price: priceDisplaySpanEl.textContent,
            amount: formData.get("investment-amount")
        }

        purchaseFormEl.reset()

        // Send purchaseData to server using POST request to new endpoint
        // called "/api/purchase"
        try {
            const response = await fetch('/api/purchase', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(purchaseData)
            })

            if (!response.ok) throw new Error('Server responsed with an error.')

            // It is assumed that POST request from here will return JSON object as response
            const resultOfPost = await response.json()

            // Show overlay purchase successful notification
            showNotification(resultOfPost.message, true)
            dialogOutputsEl.showModal()
            
        } catch (error) {
            console.error("Failed to submit purchase: ", error)

            // Show overlay purchase failed notification
            showNotification(error, false)
        }
    })

    dialogCloseBtn?.addEventListener("click", (e) => {
        dialogOutputsEl.close()
    })
}

// --- NEW: Connect to the Server-Sent Events stream ---
const eventSource = new EventSource('/api/history-stream');

eventSource.onmessage = (event) => {
    const historyData = JSON.parse(event.data)
    renderHistory(historyData)
}

eventSource.onerror = (error) => {
    console.error('EventSource failed:', error);
    historyDivEl.innerHTML = `<p>Connection to live history lost.</p>`;
};
