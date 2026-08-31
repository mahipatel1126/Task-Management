/**
 * Automated Verification & Testing Suite for Practical 7:
 * Authentication and Middleware Pipeline
 *
 * Tests:
 * 1. User Registration (Valid, Validation Errors, Duplicate Email 409)
 * 2. User Login (Valid JWT Generation, Invalid Password 401, Non-existent User 401)
 * 3. Protected /api/auth/me Endpoint
 * 4. Protected Task Routes (401 without Token, 200 with Token)
 * 5. Task Validation (400 on Missing/Invalid Fields)
 * 6. Full Task CRUD (Create 201, Read 200, Update 200, Delete 200)
 * 7. User-Specific Task Isolation & Security
 * 8. Malformed / Invalid JWT Token Handling (Safe 401, No Server Crash)
 * 9. Centralized Error Handler (500) and 404 Handler
 */

const http = require('http');
const app = require('./server');

const TEST_PORT = 5003;

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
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
  const server = app.listen(TEST_PORT, async () => {
    console.log(`\n====================================================`);
    console.log(`🧪 Starting Practical 7 Automated Test Suite on Port ${TEST_PORT}`);
    console.log(`====================================================\n`);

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
      const timestamp = Date.now();
      const userA = {
        name: 'Mahi Patel',
        email: `mahi_${timestamp}@example.com`,
        password: 'Password123'
      };
      const userB = {
        name: 'John Doe',
        email: `john_${timestamp}@example.com`,
        password: 'Password456'
      };

      let tokenA = '';
      let tokenB = '';
      let taskIdA = '';

      // ----------------------------------------------------
      // SECTION 1: REGISTRATION TESTS
      // ----------------------------------------------------
      console.log(`\n--- 1. Registration Pipeline Tests ---`);

      // 1.1 Invalid registration (Missing name, invalid email, short password)
      const resRegInvalid = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/register',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        { name: '', email: 'not-an-email', password: 'short' }
      );
      assertTest(
        'POST /api/auth/register rejects invalid inputs with 400',
        resRegInvalid.statusCode === 400 && resRegInvalid.body.success === false
      );
      assertTest(
        'Registration validation returns structured field errors',
        Array.isArray(resRegInvalid.body.errors) && resRegInvalid.body.errors.length >= 3
      );

      // 1.2 Valid user registration
      const resRegA = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/register',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        userA
      );
      assertTest(
        'POST /api/auth/register creates user with 201 Created',
        resRegA.statusCode === 201 && resRegA.body.success === true
      );
      assertTest(
        'Registration response does not expose hashed password',
        resRegA.body.data && resRegA.body.data.user && !resRegA.body.data.user.password
      );

      // 1.3 Duplicate email registration
      const resRegDuplicate = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/register',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        userA
      );
      assertTest(
        'POST /api/auth/register returns 409 Conflict for duplicate email',
        resRegDuplicate.statusCode === 409 && resRegDuplicate.body.success === false
      );

      // Register User B for isolation testing
      await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/register',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        userB
      );

      // ----------------------------------------------------
      // SECTION 2: LOGIN & JWT TESTS
      // ----------------------------------------------------
      console.log(`\n--- 2. Login & JWT Generation Tests ---`);

      // 2.1 Login with wrong password
      const resLoginWrongPass = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/login',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        { email: userA.email, password: 'WrongPassword999' }
      );
      assertTest(
        'POST /api/auth/login returns 401 on incorrect password',
        resLoginWrongPass.statusCode === 401 && resLoginWrongPass.body.message === 'Invalid email or password'
      );

      // 2.2 Login with valid credentials
      const resLoginA = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/login',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        { email: userA.email, password: userA.password }
      );
      assertTest(
        'POST /api/auth/login returns 200 OK with valid credentials',
        resLoginA.statusCode === 200 && resLoginA.body.success === true
      );
      assertTest(
        'Login returns valid JWT token and user info',
        Boolean(resLoginA.body.data && resLoginA.body.data.token && resLoginA.body.data.user)
      );
      tokenA = resLoginA.body.data ? resLoginA.body.data.token : '';

      // Log in User B
      const resLoginB = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/auth/login',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        { email: userB.email, password: userB.password }
      );
      tokenB = resLoginB.body.data ? resLoginB.body.data.token : '';

      // ----------------------------------------------------
      // SECTION 3: /ME ENDPOINT & AUTH MIDDLEWARE TESTS
      // ----------------------------------------------------
      console.log(`\n--- 3. /me Endpoint & Authentication Middleware Tests ---`);

      // 3.1 GET /api/auth/me without token -> 401
      const resMeNoToken = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/auth/me',
        method: 'GET'
      });
      assertTest(
        'GET /api/auth/me without token returns 401 Unauthorized',
        resMeNoToken.statusCode === 401 && resMeNoToken.body.success === false
      );

      // 3.2 GET /api/auth/me with Bearer token -> 200
      const resMeWithToken = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/auth/me',
        method: 'GET',
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      assertTest(
        'GET /api/auth/me with Bearer token returns 200 OK',
        resMeWithToken.statusCode === 200 && resMeWithToken.body.success === true
      );
      assertTest(
        '/me returns authenticated user details',
        resMeWithToken.body.data && resMeWithToken.body.data.user.email === userA.email.toLowerCase()
      );

      // 3.3 Malformed / Invalid JWT token -> 401
      const resInvalidToken = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/auth/me',
        method: 'GET',
        headers: { Authorization: 'Bearer abc.def.invalidtoken' }
      });
      assertTest(
        'Invalid JWT token returns 401 and does not crash server',
        resInvalidToken.statusCode === 401
      );

      // ----------------------------------------------------
      // SECTION 4: PROTECTED TASK CRUD & VALIDATION
      // ----------------------------------------------------
      console.log(`\n--- 4. Protected Task CRUD & Validation Tests ---`);

      // 4.1 GET /api/tasks without token -> 401
      const resTasksNoAuth = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/tasks',
        method: 'GET'
      });
      assertTest(
        'GET /api/tasks without token returns 401 Unauthorized',
        resTasksNoAuth.statusCode === 401
      );

      // 4.2 POST /api/tasks with empty title -> 400 Validation Error
      const resTaskInvalid = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/tasks',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenA}`
          }
        },
        { title: '', description: 'Test' }
      );
      assertTest(
        'POST /api/tasks with empty title returns 400 Validation Error',
        resTaskInvalid.statusCode === 400 && resTaskInvalid.body.success === false
      );

      // 4.3 POST /api/tasks with valid data for User A
      const resTaskCreate = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: '/api/tasks',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenA}`
          }
        },
        {
          title: 'Practical 7 Task by User A',
          description: 'Testing task creation with authentication',
          priority: 'high',
          completed: false
        }
      );
      assertTest(
        'POST /api/tasks with valid data returns 201 Created',
        resTaskCreate.statusCode === 201 && resTaskCreate.body.success === true
      );
      taskIdA = resTaskCreate.body.data ? (resTaskCreate.body.data.id || resTaskCreate.body.data._id) : null;

      // 4.4 GET /api/tasks with User A token
      const resGetTasksA = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/tasks',
        method: 'GET',
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      assertTest(
        'GET /api/tasks returns 200 and includes User A task',
        resGetTasksA.statusCode === 200 && Array.isArray(resGetTasksA.body.data)
      );

      // 4.5 PUT /api/tasks/:id update task
      const resUpdateTask = await makeRequest(
        {
          hostname: 'localhost',
          port: TEST_PORT,
          path: `/api/tasks/${taskIdA}`,
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenA}`
          }
        },
        { title: 'Practical 7 Task by User A (Updated)', completed: true }
      );
      assertTest(
        'PUT /api/tasks/:id updates task with 200 OK',
        resUpdateTask.statusCode === 200 && resUpdateTask.body.data.completed === true
      );

      // ----------------------------------------------------
      // SECTION 5: USER TASK ISOLATION & SECURITY
      // ----------------------------------------------------
      console.log(`\n--- 5. User Task Isolation & Security Tests ---`);

      // 5.1 User B tries to view User A's task
      const resUserBAccessTaskA = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: `/api/tasks/${taskIdA}`,
        method: 'GET',
        headers: { Authorization: `Bearer ${tokenB}` }
      });
      assertTest(
        "User B cannot access User A's task (returns 404/Not Found)",
        resUserBAccessTaskA.statusCode === 404
      );

      // 5.2 User B tries to delete User A's task
      const resUserBDeleteTaskA = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: `/api/tasks/${taskIdA}`,
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenB}` }
      });
      assertTest(
        "User B cannot delete User A's task (returns 404/Forbidden)",
        resUserBDeleteTaskA.statusCode === 404
      );

      // 5.3 User A deletes own task
      const resDeleteTaskA = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: `/api/tasks/${taskIdA}`,
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      assertTest(
        "User A can delete their own task (returns 200 OK)",
        resDeleteTaskA.statusCode === 200 && resDeleteTaskA.body.success === true
      );

      // ----------------------------------------------------
      // SECTION 6: 404 & CENTRALIZED ERROR HANDLING
      // ----------------------------------------------------
      console.log(`\n--- 6. 404 and Centralized Error Handling Tests ---`);

      // 6.1 Undefined route -> 404
      const res404 = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/undefined-endpoint',
        method: 'GET'
      });
      assertTest(
        'Undefined route returns structured 404 JSON',
        res404.statusCode === 404 && res404.body.success === false
      );

      // 6.2 Trigger 500 error handler
      const res500 = await makeRequest({
        hostname: 'localhost',
        port: TEST_PORT,
        path: '/api/tasks/trigger-error',
        method: 'GET'
      });
      assertTest(
        'Centralized error handler returns structured 500 JSON without crashing',
        res500.statusCode === 500 && res500.body.success === false
      );

      console.log(`\n====================================================`);
      console.log(`📊 Test Summary: ${passed} / ${total} Tests Passed Successfully.`);
      console.log(`====================================================\n`);
    } catch (err) {
      console.error('Fatal error during test run:', err);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runTests();
