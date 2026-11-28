/**
 * Smart Mentor - High Performance Node.js REST API & Static Server
 * Built entirely with native Node.js standard modules (zero npm dependencies).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const DB_FILE = path.join(__dirname, 'users.json');

// MIME types for static asset serving
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
};

// In-memory user cache
let users = [];

/**
 * Initialize and load database from users.json
 */
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      users = JSON.parse(data);
      console.log(`[DB] Successfully loaded ${users.length} users from ${DB_FILE}`);
    } else {
      users = [];
      saveDatabase();
      console.log(`[DB] Created fresh database at ${DB_FILE}`);
    }
  } catch (err) {
    console.error(`[DB Error] Failed to read database file: ${err.message}`);
    users = [];
  }
}

/**
 * Persist in-memory user cache to users.json
 */
function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`[DB Error] Failed to write to database file: ${err.message}`);
    return false;
  }
}

/**
 * Set CORS and security headers
 */
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');
  res.setHeader('Access-Control-Max-Age', '86400');
}

/**
 * Send JSON response helper
 */
function sendJson(res, statusCode, data) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

/**
 * Send Error response helper
 */
function sendError(res, statusCode, message, details = null) {
  const payload = { error: message };
  if (details) payload.details = details;
  sendJson(res, statusCode, payload);
}

/**
 * Read request body safely
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB limit

    req.on('data', chunk => {
      body += chunk;
      if (body.length > MAX_SIZE) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });

    req.on('end', () => {
      if (!body.trim()) {
        return resolve({});
      }
      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (err) {
        reject(new Error('Invalid JSON format'));
      }
    });

    req.on('error', err => reject(err));
  });
}

/**
 * Serve static files from the public folder
 */
function serveStaticFile(req, res, pathname) {
  // Map root to index.html
  let safePath = pathname === '/' ? '/index.html' : pathname;
  
  // Normalize and prevent directory traversal
  const resolvedPath = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    return sendError(res, 403, 'Forbidden: Access denied');
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendError(res, 404, 'File not found');
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    setCorsHeaders(res);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': 'no-cache'
    });

    const stream = fs.createReadStream(resolvedPath);
    stream.pipe(res);
  });
}

/**
 * Generate next unique ID for user
 */
function getNextId() {
  if (users.length === 0) return 1;
  const numericIds = users
    .map(u => Number(u.id))
    .filter(id => !isNaN(id));
  return numericIds.length > 0 ? Math.max(...numericIds) + 1 : Date.now();
}

/**
 * Handle API routes
 */
async function handleApi(req, res, parsedUrl) {
  const method = req.method.toUpperCase();
  const pathname = parsedUrl.pathname;

  // Support both /users and /api/users
  const userRegex = /^\/(?:api\/)?users(?:\/([^\/]+))?\/?$/;
  const match = pathname.match(userRegex);

  if (pathname === '/health' || pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      uptime: process.uptime(),
      userCount: users.length,
      timestamp: new Date().toISOString()
    });
  }

  if (!match) {
    return sendError(res, 404, `Endpoint ${pathname} not found`);
  }

  const userId = match[1]; // Captured :id parameter if present

  // 1. GET /users: Return list of all users (with optional query filtering)
  if (method === 'GET' && !userId) {
    const query = parsedUrl.query;
    let result = [...users];

    // Optional query parameter filtering
    if (query.category) {
      result = result.filter(u => String(u.category).toLowerCase() === query.category.toLowerCase());
    }
    if (query.department) {
      result = result.filter(u => String(u.department).toLowerCase() === query.department.toLowerCase());
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      result = result.filter(u => 
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.goodAt && u.goodAt.toLowerCase().includes(q)) ||
        (u.department && u.department.toLowerCase().includes(q)) ||
        (u.studentId && u.studentId.toLowerCase().includes(q))
      );
    }

    return sendJson(res, 200, result);
  }

  // 2. GET /users/:id: Return user by ID
  if (method === 'GET' && userId) {
    const user = users.find(u => String(u.id) === String(userId));
    if (!user) {
      return sendError(res, 404, `User with ID ${userId} not found`);
    }
    return sendJson(res, 200, user);
  }

  // 3. POST /users: Create user
  if (method === 'POST' && !userId) {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendError(res, 400, err.message);
    }

    const { name, studentId, email, password, category, department, goodAt, availableTime, bio } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return sendError(res, 400, 'Validation Error: "name" is required and cannot be empty');
    }
    if (!email || typeof email !== 'string' || !email.trim()) {
      return sendError(res, 400, 'Validation Error: "email" is required and cannot be empty');
    }

    // Normalized category (default to student)
    const validCategory = (category && category.toLowerCase() === 'mentor') ? 'mentor' : 'student';

    const newUser = {
      id: getNextId(),
      name: name.trim(),
      studentId: studentId ? String(studentId).trim() : '',
      email: email.trim().toLowerCase(),
      password: password || 'password123',
      category: validCategory,
      department: department ? String(department).trim().toUpperCase() : 'CSE',
      goodAt: goodAt ? String(goodAt).trim() : '',
      availableTime: availableTime ? String(availableTime).trim() : 'Flexible / By Appointment',
      rating: validCategory === 'mentor' ? 5.0 : 0,
      reviewsCount: 0,
      bio: bio ? String(bio).trim() : '',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveDatabase();

    console.log(`[API] Created new user: [${newUser.id}] ${newUser.name} (${newUser.category})`);
    return sendJson(res, 201, newUser);
  }

  // 4. PUT /users/:id: Update user details
  if (method === 'PUT' && userId) {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendError(res, 400, err.message);
    }

    const index = users.findIndex(u => String(u.id) === String(userId));
    if (index === -1) {
      return sendError(res, 404, `User with ID ${userId} not found`);
    }

    const existingUser = users[index];

    // Update fields while preserving id and createdAt
    const updatedUser = {
      ...existingUser,
      ...body,
      id: existingUser.id, // Immutable ID
      createdAt: existingUser.createdAt,
      updatedAt: new Date().toISOString()
    };

    if (body.department) {
      updatedUser.department = String(body.department).trim().toUpperCase();
    }
    if (body.category) {
      updatedUser.category = (String(body.category).toLowerCase() === 'mentor') ? 'mentor' : 'student';
    }

    users[index] = updatedUser;
    saveDatabase();

    console.log(`[API] Updated user [${userId}] ${updatedUser.name}`);
    return sendJson(res, 200, updatedUser);
  }

  // 5. DELETE /users/:id: Delete user by id
  if (method === 'DELETE' && userId) {
    const index = users.findIndex(u => String(u.id) === String(userId));
    if (index === -1) {
      return sendError(res, 404, `User with ID ${userId} not found`);
    }

    const deleted = users.splice(index, 1)[0];
    saveDatabase();

    console.log(`[API] Deleted user [${userId}] ${deleted.name}`);
    return sendJson(res, 200, {
      message: 'User deleted successfully',
      id: deleted.id,
      name: deleted.name
    });
  }

  return sendError(res, 405, `Method ${method} not allowed for ${pathname}`);
}

/**
 * Main HTTP Request Dispatcher
 */
const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname || '/';

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  // Route: API Endpoints & Health Check
  if (pathname.startsWith('/users') || pathname.startsWith('/api/') || pathname === '/health') {
    try {
      await handleApi(req, res, parsedUrl);
    } catch (err) {
      console.error(`[Server Error] ${err.message}`);
      sendError(res, 500, 'Internal Server Error', err.message);
    }
    return;
  }

  // Route: Static Files (or public index.html fallback)
  serveStaticFile(req, res, pathname);
});

// Initialize database and start listening
loadDatabase();

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`
=====================================================
  Smart Mentor Backend Server running on:
  http://localhost:${PORT}
  
  API Endpoints:
  - GET    /users          (List all users)
  - GET    /users/:id      (Get user by id)
  - POST   /users          (Create new user)
  - PUT    /users/:id      (Update user)
  - DELETE /users/:id      (Delete user)
  - GET    /health         (Health check)
  
  Static Files Directory: ${PUBLIC_DIR}
  Database File:          ${DB_FILE}
=====================================================
    `);
  });
}

// Export server instance for programmatic testing if needed
module.exports = server;
