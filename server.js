/**
 * Development server with API proxy
 * 
 * This file sets up a custom development server that:
 * 1. Proxies API requests to the backend (to avoid CORS)
 * 2. Serves the Expo web app
 * 3. Handles SPA routing (serves index.html for all non-static routes)
 * 
 * Run with: node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8081;
const API_PORT = 8000;
const API_HOST = 'localhost';

// Get the directory where this script is located
const __dirname = path.dirname(__filename);

// MIME types for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.bundle': 'application/javascript',
  '.ts': 'application/typescript',
  '.tsx': 'application/typescript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};

// Helper function to proxy requests
function proxyRequest(req, res, targetHost, targetPort) {
  return new Promise((resolve, reject) => {
    const proxyReq = http.request({
      hostname: targetHost,
      port: targetPort,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        'X-Forwarded-Host': req.headers.host,
        'X-Forwarded-Proto': 'http',
      },
    }, (proxyRes) => {
      // Handle redirects
      if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
        const redirectUrl = new URL(proxyRes.headers.location, `http://${targetHost}:${targetPort}`);
        res.writeHead(proxyRes.statusCode, { 'Location': redirectUrl.pathname });
        res.end();
        resolve();
        return;
      }
      
      res.writeHead(proxyRes.statusCode, {
        ...proxyRes.headers,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      });
      
      proxyRes.pipe(res);
    });
    
    proxyReq.on('error', (err) => {
      console.error('Proxy error:', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ detail: 'Backend server is not running. Please start your Django backend on port 8000.' }));
      resolve();
    });
    
    req.pipe(proxyReq);
  });
}

// Helper function to serve static files
function serveStaticFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    
    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    
    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = decodeURIComponent(url.pathname); // Decode URL-encoded characters
  
  // Set CORS headers for all responses
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle OPTIONS preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // API proxy - proxy /api/* requests to backend
  if (pathname.startsWith('/api/')) {
    console.log(`Proxying API request: ${req.method} ${pathname}`);
    await proxyRequest(req, res, API_HOST, API_PORT);
    return;
  }
  
  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      backend: 'unavailable - start Django on port 8000'
    }));
    return;
  }
  
  // Serve static files from the web directory
  if (pathname === '/' || pathname === '/index.html') {
    serveStaticFile(path.join(__dirname, 'web', 'index.html'), res);
    return;
  }
  
  // Check if it's a Metro bundle request
  if (pathname.includes('.bundle') || pathname.includes('node_modules')) {
    // Proxy to Metro development server
    proxyRequest(req, res, 'localhost', 8081);
    return;
  }

  // Check if it's a static file request in the web directory
  const webStaticPath = path.join(__dirname, pathname);
  if (fs.existsSync(webStaticPath) && fs.statSync(webStaticPath).isFile()) {
    serveStaticFile(webStaticPath, res);
    return;
  }

  // For SPA routing, serve index.html and let client-side router handle it
  if (!pathname.includes('.')) {
    serveStaticFile(path.join(__dirname, 'web', 'index.html'), res);
    return;
  }
  
  // 404 for everything else
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 MtaalamuX Development Server                          ║
║                                                            ║
║   Web App:    http://localhost:${PORT}                       ║
║   API Proxy:  http://${API_HOST}:${API_PORT}                      ║
║                                                            ║
║   Make sure your Django backend is running on port ${API_PORT}!  ║
║                                                            ║
║   Press Ctrl+C to stop the server                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`
❌ Error: Port ${PORT} is already in use.
   Try stopping other development servers or use a different port.
`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down development server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
