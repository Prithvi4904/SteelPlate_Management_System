import axios from 'axios';
import fs from 'fs';
import path from 'path';

async function generate() {
  try {
    // Log in as HR (Using TSC1003 Rahul Verma via registerEmployee method)
    const loginRes = await axios.post('http://localhost:4000/api/auth/employee/register', {
      employeeId: 'TSC1003',
      phone: '9811100011',
      department: 'HR'
    });
    const token = loginRes.data.token;
    console.log('Login successful, token obtained.');

    // Get HTML report for May 2026
    const reportRes = await axios.get('http://localhost:4000/api/hr/export', {
      params: { fromDate: '2026-05-01', toDate: '2026-05-31' },
      headers: { Authorization: `Bearer ${token}` }
    });

    const reportHtml = reportRes.data;
    const outputPath = path.join(process.cwd(), 'hr_report_updated.html');
    fs.writeFileSync(outputPath, reportHtml);
    console.log(`Report generated successfully: ${outputPath}`);
  } catch (error) {
    console.error('Failed to generate report:', error.response?.data || error.message);
  }
}

generate();
