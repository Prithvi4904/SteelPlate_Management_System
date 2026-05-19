import axios from 'axios';
import fs from 'fs';
import path from 'path';

async function test() {
  try {
    // 1. Log in as HR (Rahul Verma)
    const loginRes = await axios.post('http://localhost:4000/api/auth/employee/register', {
      employeeId: 'TSC1003',
      phone: '9811100011',
      department: 'HR'
    });
    const token = loginRes.data.token;
    console.log('Login successful.');

    // 2. Place a NEW Bulk Order
    const bulkRes = await axios.post('http://localhost:4000/api/orders/bulk', {
      date: '2026-05-20',
      mealType: 'lunch',
      quantity: 15,
      note: 'Annual General Meeting'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Bulk Order placed:', bulkRes.data.tokenNumber);

    // 3. Generate HTML report for May 2026
    const reportRes = await axios.get('http://localhost:4000/api/hr/export', {
      params: { fromDate: '2026-05-01', toDate: '2026-05-31' },
      headers: { Authorization: `Bearer ${token}` }
    });

    const reportHtml = reportRes.data;
    const outputPath = path.join(process.cwd(), 'hr_report_FINAL_VERIFICATION.html');
    fs.writeFileSync(outputPath, reportHtml);
    console.log(`Final Verification Report generated: ${outputPath}`);

  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

test();
