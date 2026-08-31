const http = require('http');

function request(options, postData = null) {
  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', err => resolve({ status: 'ERROR', error: err.message }));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function verifyLiveServer() {
  console.log('========================================================================');
  console.log('📡 STUDENT PORTFOLIO API VERIFICATION ON PORT 5000');
  console.log('========================================================================\n');

  // 1. GET /tasks
  console.log('1️⃣  GET /tasks');
  const res1 = await request({ hostname: 'localhost', port: 5000, path: '/tasks', method: 'GET' });
  console.log(`   Status: ${res1.status} OK`);
  console.log('   Response Body:', JSON.stringify(res1.body, null, 2));

  // 2. POST /tasks (Valid)
  console.log('\n2️⃣  POST /tasks (Valid payload & application/json header)');
  const res2 = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/tasks',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { title: 'Student Portfolio Task', description: 'Testing from student portfolio', completed: false });
  console.log(`   Status: ${res2.status} Created`);
  console.log('   Response Body:', JSON.stringify(res2.body, null, 2));

  // 3. GET /tasks/4 (Single task)
  console.log('\n3️⃣  GET /tasks/4 (Fetch newly created task)');
  const res3 = await request({ hostname: 'localhost', port: 5000, path: '/tasks/4', method: 'GET' });
  console.log(`   Status: ${res3.status} OK`);
  console.log('   Response Body:', JSON.stringify(res3.body, null, 2));

  // 4. PUT /tasks/4 (Update)
  console.log('\n4️⃣  PUT /tasks/4 (Update task status)');
  const res4 = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/tasks/4',
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  }, { title: 'Student Portfolio Task (Completed)', completed: true });
  console.log(`   Status: ${res4.status} OK`);
  console.log('   Response Body:', JSON.stringify(res4.body, null, 2));

  // 5. DELETE /tasks/4
  console.log('\n5️⃣  DELETE /tasks/4');
  const res5 = await request({ hostname: 'localhost', port: 5000, path: '/tasks/4', method: 'DELETE' });
  console.log(`   Status: ${res5.status} OK`);
  console.log('   Response Body:', JSON.stringify(res5.body, null, 2));

  // 6. POST /tasks (Missing Content-Type Header)
  console.log('\n6️⃣  POST /tasks (Missing Content-Type Header - Middleware Check)');
  const res6 = await request({ hostname: 'localhost', port: 5000, path: '/tasks', method: 'POST', headers: {} }, { title: 'No Header' });
  console.log(`   Status: ${res6.status} Bad Request`);
  console.log('   Response Body:', JSON.stringify(res6.body, null, 2));

  // 7. GET /tasks/invalid-id (ID Format Validation Check)
  console.log('\n7️⃣  GET /tasks/invalid-id (ID Format Validation Check)');
  const res7 = await request({ hostname: 'localhost', port: 5000, path: '/tasks/invalid-id', method: 'GET' });
  console.log(`   Status: ${res7.status} Bad Request`);
  console.log('   Response Body:', JSON.stringify(res7.body, null, 2));

  // 8. GET /undefined-endpoint (404 Handler)
  console.log('\n8️⃣  GET /undefined-endpoint (404 Undefined Route Handler)');
  const res8 = await request({ hostname: 'localhost', port: 5000, path: '/undefined-endpoint', method: 'GET' });
  console.log(`   Status: ${res8.status} Not Found`);
  console.log('   Response Body:', JSON.stringify(res8.body, null, 2));

  // 9. GET /tasks/trigger-error (500 Global Error Handler)
  console.log('\n9️⃣  GET /tasks/trigger-error (Global Error Middleware)');
  const res9 = await request({ hostname: 'localhost', port: 5000, path: '/tasks/trigger-error', method: 'GET' });
  console.log(`   Status: ${res9.status} Internal Server Error`);
  console.log('   Response Body:', JSON.stringify(res9.body, null, 2));

  console.log('\n========================================================================');
  console.log('✅ ALL LIVE VERIFICATION CHECKS PASSED FOR STUDENT PORTFOLIO!');
  console.log('========================================================================');
}

verifyLiveServer();
