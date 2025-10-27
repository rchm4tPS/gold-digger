# About
This app is built using Express framework on top of Node.js environment. Along with Vite, this app is a simple example on how to build a mockup of fullstack app from scratch.

<br>

# Operational Notes
## How to:
<b>For Production:</b>
1. Run the command: `npm run build`<br>
    This will create a new dist folder containing the optimized, production-ready HTML, CSS, and JS.

2. Run the command: `NODE_ENV=production npm start` (for UNIX) or `$env:NODE_ENV="production"; npm start` (for Windows)<br> 
    This starts your Node.js server in production mode. It will now serve the index.html from the dist folder and handle all API requests. There is only one server running.

<br>

# Changes Notes
## Old http.createServer body function callback

``` javascript
const server = http.createServer(async (req, res) => {
    try {
        if (req.url.startsWith("/api")) {
            // --- API ROUTING FOR RANDOM NUMBERS
            // When the endpoint added become large, this server.js will become unreadable
            // if not using handlers! 
            if (req.url === '/api/price' && req.method === "GET") {
                priceHandlers(res)  // request handler for getting price
                // Here we must return nothing to prevent serving static resources below
                // in the try-catch block
                // return;
                // --- END OF GET HANDLING
            }
            else if (req.url === '/api/purchase' && req.method === 'POST') {
                // request handler for POST new purchase data into file
                await purchaseHandlers(req, res, __dirname)
                // Here we must return nothing to prevent serving static resources below
                // in the try-catch block
                // return;
                // --- END OF POST HANDLING
            }
            // /api/history below is unused, replace with '/api/history-stream'
            // else if (req.url === '/api/history' && req.method === 'GET') {
            //     await historyHandlers(res, __dirname)
            // }
            else if (req.url === '/api/history-stream' && req.method === 'GET') {
                await historyStreamHandlers(req, res, __dirname)
            }
            // Add a catch-all for unknown API routes if you want
            else { 
                sendResponse(res, 404, 'text/plain', 'API Route Not Found'); 
            }
        } 
        else {
            // --- STATIC FILE SERVING LOGIC ---
            if (req.url.includes(".well-known") || req.url.includes("favicon")) {
                return;
            } else {
                try {
                    // Determine the resource location
                    const requestedFile = req.url === '/' ? "index.html" : req.url
                    const filePath = path.join(__dirname, 'public', requestedFile)
                    // Deterimne resource extension
                    // Assign default content-type
                    const contentType = getContentType(filePath)
                    // Then, read file
                    const fileData = await fs.readFile(filePath, 'utf8')
                    // Send responses
                    sendResponse(res, 200, contentType, fileData)
                 
                } catch (error) {
                 
                    if (error.code === 'ENOENT') {
                        // Send responses
                        sendResponse(res, 404, 'text/plain', '404 Not Found')
                    }
                    else {
                        // Send responses
                        sendResponse(res, 500, 'text/plain', 'Error: could not read the file.')
                    }
                    console.error(error)
                }
            }
        }
    } catch (error) {
        console.error("An error occurred processing the request:", error);
        // Don't leave the client hanging, send a generic error response
        if (!res.headersSent) { // Check if a response has already been started
            sendResponse(res, 500, 'text/plain', 'Internal Server Error');
        }
    }
})
```

## getContentType is not used anymore
Previously, it resides in `utils` folder.

``` javascript
import path from 'node:path'

export function getContentType(filePath) {
    let extname = path.extname(filePath)

    switch (extname) {
        case '.js':
            return 'text/javascript'
        case '.css':
            return 'text/css'
        case '.json':
            return 'application/json'
        case '.png':
            return 'image/png'
        case '.jpg':
            return 'image/jpg'
        default:
            return 'text/html'
    }
}
```