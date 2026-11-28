/**
 * Automated Test Suite for Smart Mentor Backend
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const server = require('./server');

const PORT = 8080;
const BASE_URL = `http://localhost:${PORT}`;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = { ...headers };
    let postData = null;

    if (body) {
      postData = JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      url,
      {
        method,
        headers: reqHeaders
      },
      res => {
        let responseBody = '';
        res.on('data', chunk => (responseBody += chunk));
        res.on('end', () => {
          let parsed = responseBody;
          try {
            parsed = JSON.parse(responseBody);
          } catch (e) {}
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        });
      }
    );

    req.on('error', err => reject(err));
    if (postData) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting Smart Mentor Server Tests ---');
  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      testsPassed++;
    } else {
      console.error(`[FAIL] ${message}`);
      testsFailed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await request('GET', '/health');
    assert(healthRes.statusCode === 200 && healthRes.body.status === 'ok', 'GET /health returns 200 OK');

    // 2. CORS Preflight OPTIONS
    const optionsRes = await request('OPTIONS', '/users');
    assert(optionsRes.statusCode === 204, 'OPTIONS /users returns 204');
    assert(optionsRes.headers['access-control-allow-origin'] === '*', 'CORS Allow-Origin header is *');
    assert(optionsRes.headers['access-control-allow-methods'].includes('POST'), 'CORS Allow-Methods includes POST');

    // 3. GET /users
    const getUsersRes = await request('GET', '/users');
    assert(getUsersRes.statusCode === 200, 'GET /users returns 200');
    assert(Array.isArray(getUsersRes.body), 'GET /users body is an array');
    assert(getUsersRes.body.length >= 5, `GET /users has ${getUsersRes.body.length} seed users`);

    // Check seed data for Md Mahajub Al Shabah
    const mahajub = getUsersRes.body.find(u => u.name.includes('Mahajub'));
    assert(mahajub && mahajub.category === 'mentor' && mahajub.department === 'CSE', 'Seed user Md Mahajub Al Shabah found in CSE mentors');

    // 4. GET /users/:id
    const user1Res = await request('GET', `/users/${mahajub.id}`);
    assert(user1Res.statusCode === 200 && user1Res.body.id === mahajub.id, `GET /users/${mahajub.id} returns user details`);

    // 404 test
    const notFoundRes = await request('GET', '/users/999999');
    assert(notFoundRes.statusCode === 404, 'GET /users/999999 returns 404');

    // 5. POST /users
    const newUserData = {
      name: 'Test Student John',
      studentId: '202-00-1111',
      email: 'john.test@smartmentor.edu',
      category: 'student',
      department: 'CSE',
      goodAt: 'Python, Git',
      availableTime: 'Weekends'
    };
    const postRes = await request('POST', '/users', newUserData);
    assert(postRes.statusCode === 201, 'POST /users returns 201 Created');
    assert(postRes.body.id !== undefined, `POST /users returns assigned id: ${postRes.body.id}`);
    assert(postRes.body.name === 'Test Student John', 'POST /users returned user name matches');

    const createdId = postRes.body.id;

    // 6. PUT /users/:id
    const updateRes = await request('PUT', `/users/${createdId}`, {
      goodAt: 'Python, Git, Docker, Kubernetes',
      availableTime: 'Weekdays after 6pm'
    });
    assert(updateRes.statusCode === 200, 'PUT /users/:id returns 200 OK');
    assert(updateRes.body.goodAt.includes('Docker'), 'PUT /users/:id updated fields correctly');
    assert(updateRes.body.id === createdId, 'PUT /users/:id preserved user ID');

    // 7. DELETE /users/:id
    const deleteRes = await request('DELETE', `/users/${createdId}`);
    assert(deleteRes.statusCode === 200, 'DELETE /users/:id returns 200 OK');

    // Verify deletion
    const verifyDelRes = await request('GET', `/users/${createdId}`);
    assert(verifyDelRes.statusCode === 404, 'GET deleted user returns 404');

    // 8. Static file serving check
    const rootRes = await request('GET', '/');
    assert(rootRes.statusCode === 200, 'GET / serves static index.html with 200 OK');
    assert(rootRes.headers['content-type'].includes('text/html'), 'GET / has text/html Content-Type');

    const aboutRes = await request('GET', '/about.html');
    assert(aboutRes.statusCode === 200, 'GET /about.html serves with 200 OK');

    console.log(`\n=============================`);
    console.log(`Total: ${testsPassed + testsFailed} | Passed: ${testsPassed} | Failed: ${testsFailed}`);
    console.log(`=============================\n`);

    // Clean exit
    server.close(() => {
      process.exit(testsFailed > 0 ? 1 : 0);
    });
  } catch (err) {
    console.error('Test error:', err);
    server.close(() => process.exit(1));
  }
}

// Start listening for test run
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Test server bound to 127.0.0.1:${PORT}`);
  runTests();
});
