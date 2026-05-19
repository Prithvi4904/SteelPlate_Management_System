import XLSX from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const generateTemplate = () => {
  const headers = [
    ['OrderID', 'Date', 'EmployeeID', 'Name', 'Designation', 'MealType', 'Reason', 'Approved By', 'Lunch', 'Snacks', 'Breakfast']
  ];

  const exampleData = [
    ['M-001', '2026-05-06', 'TSC1001', 'Aarav Mehta', 'Officer', 'Lunch', 'System Down Recovery', 'HR Sangita Singh', 1, 2, 3],
    ['M-002', '2026-05-06', 'TSC1002', 'Neha Sharma', 'Non-Officer', 'Snacks', 'Special Guest Event', 'HR Sangita Singh', 0, 1, 1]
  ];

  const data = [...headers, ...exampleData];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths
  ws['!cols'] = [
    { wch: 15 }, // OrderID
    { wch: 12 }, // Date
    { wch: 15 }, // EmployeeID
    { wch: 20 }, // Name
    { wch: 15 }, // Designation
    { wch: 10 }, // MealType
    { wch: 25 }, // Reason
    { wch: 20 }, // Approved By
    { wch: 8 },  // Lunch
    { wch: 8 },  // Snacks
    { wch: 10 }  // Breakfast
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Orders');

  const outputPath = path.join(__dirname, '../../public/templates/Order_Template.xlsx');
  XLSX.writeFile(wb, outputPath);

  console.log(`Template generated successfully at: ${outputPath}`);
};

generateTemplate();
