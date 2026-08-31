/**
 * Automated Verification Script for Task Manager API
 * Tests all endpoints, custom middleware, and status codes.
 */

const http = require('http');
const app = require('./server');

const PORT = 5002; // Use separate port for testing

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let parsedBody;
        try {
          parsedBody = JSON.parse(body);
        } catch (e) {
          parsedBody = body;
        }
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: parsedBody
        });
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  const server = app.listen(PORT, async () => {
    console.log(`\n🧪 Starting Automated REST API Test Suite on http://localhost:${PORT}\n`);
    let passed = 0;
    let total = 0;

    const assertTest = (name, condition, details = '') => {
      total++;
      if (condition) {
        passed++;
        console.log(` ✅ PASS: ${name}`);
      } else {
        console.error(` ❌ FAIL: ${name} ${details}`);
      }
    };

    try {
      // Test 1: GET /tasks
      const res1 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/tasks', method: 'GET' });
      assertTest('GET /tasks returns status 200', res1.statusCode === 200);
      assertTest('GET /tasks returns array of tasks', Array.isArray(res1.body.data) && res1.body.data.length >= 3);

      // Test 2: GET /tasks/:id (valid)
      const res2 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/tasks/1', method: 'GET' });
      assertTest('GET /tasks/1 returns status 200', res2.statusCode === 200);
      assertTest('GET /tasks/1 returns task object with id 1', res2.body.data && res2.body.data.id === 1);

      // Test 3: GET /tasks/:id (invalid format - Task ID middleware)
      const res3 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/tasks/abc', method: 'GET' });
      assertTest('GET /tasks/abc returns status 400 (ID validation middleware)', res3.statusCode === 400);

      // Test 4: GET /tasks/:id (non-existent ID)
      const res4 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/tasks/9999', method: 'GET' });
      assertTest('GET /tasks/9999 returns status 404', res4.statusCode === 404);

      // Test 5: POST /tasks (missing Content-Type header - Header middleware)
      const res5 = await makeRequest({
        hostname: 'localhost',
        port: PORT,
        path: '/tasks',
        method: 'POST',
        headers: {} // missing application/json header
      }, { title: 'No Header Task' });
      assertTest('POST /tasks without Content-Type header returns status 400', res5.statusCode === 400);

      // Test 6: POST /tasks (valid request with application/json header)
      const res6 = await makeRequest({
        hostname: 'localhost',
        port: PORT,
        path: '/tasks',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { title: 'Automated Test Task', description: 'Created by automated test script' });
      assertTest('POST /tasks returns status 201 Created', res6.statusCode === 201);
      assertTest('POST /tasks returns created task data', res6.body.data && res6.body.data.title === 'Automated Test Task');
      const newTaskId = res6.body.data ? res6.body.data.id : null;

      // Test 7: PUT /tasks/:id (valid update)
      const res7 = await makeRequest({
        hostname: 'localhost',
        port: PORT,
        path: `/tasks/${newTaskId}`,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      }, { title: 'Automated Test Task (Updated)', completed: true });
      assertTest('PUT /tasks/:id returns status 200', res7.statusCode === 200);
      assertTest('PUT /tasks/:id updates task title', res7.body.data && res7.body.data.title === 'Automated Test Task (Updated)');

      // Test 8: DELETE /tasks/:id
      const res8 = await makeRequest({
        hostname: 'localhost',
        port: PORT,
        path: `/tasks/${newTaskId}`,
        method: 'DELETE'
      });
      assertTest('DELETE /tasks/:id returns status 200', res8.statusCode === 200);

      // Test 9: 404 Undefined Route Handler
      const res9 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/invalid-route-xyz', method: 'GET' });
      assertTest('GET /invalid-route-xyz returns status 404', res9.statusCode === 404);
      assertTest('404 response contains structured JSON error', res9.body.error === 'Route Not Found');

      // Test 10: Global Error Handler Middleware
      const res10 = await makeRequest({ hostname: 'localhost', port: PORT, path: '/tasks/trigger-error', method: 'GET' });
      assertTest('GET /tasks/trigger-error returns status 500', res10.statusCode === 500);
      assertTest('500 response contains structured error message', res10.body.error === 'Internal Server Error');

      console.log(`\n====================================================`);
      console.log(`📊 Test Results: ${passed} / ${total} tests passed.`);
      console.log(`====================================================\n`);
    } catch (err) {
      console.error('Test execution error:', err);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runTests();
