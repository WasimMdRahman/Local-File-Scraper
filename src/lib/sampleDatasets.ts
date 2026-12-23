import type { ParsedPayload } from './fileParser';

export interface SampleDataset {
  id: string;
  title: string;
  fileName: string;
  rowsCount: number;
  columnsCount: number;
  generate: () => ParsedPayload;
}

const FIRST_NAMES = [
  'Aarav', 'Sofia', 'Noah', 'Ananya', 'Liam', 'Meera', 'Ethan', 'Isabella',
  'Arjun', 'Grace', 'Kabir', 'Mia', 'Rohan', 'Chloe', 'Dev', 'Olivia',
  'Lucas', 'Priya', 'Daniel', 'Hannah', 'Vikram', 'Elena', 'Marcus', 'Neha',
  'Owen', 'Soraia', 'Caleb', 'Diya', 'Julian', 'Maya', 'Leo', 'Zara',
];

const LAST_NAMES = [
  'Mehta', 'Reyes', 'Williams', 'Iyer', 'Chen', 'Kapoor', 'Patel', 'Morgan',
  'Rao', 'Thompson', 'Sethi', 'Johnson', 'Kulkarni', 'Bennett', 'Malhotra', 'Carter',
  'Brooks', 'Nair', 'Shah', 'Martin', 'Desai', 'Bansal', 'Alvarez', 'Mendes',
  'Raman', 'Foster', 'Gupta', 'Nguyen', 'Park', 'Sullivan', 'Kowalski', 'Silva',
];

const CITIES = [
  'San Francisco', 'Austin', 'Seattle', 'Chicago', 'Boston', 'Denver', 'Atlanta', 'Portland',
  'Bengaluru', 'Chennai', 'Mumbai', 'Pune', 'Delhi', 'Gurugram', 'London', 'Amsterdam',
];

const COUNTRIES = ['USA', 'USA', 'USA', 'USA', 'India', 'India', 'UK', 'Netherlands'];

const COMPANIES = [
  'Brampton Freight Co.', 'Oakridge Dental Clinic', 'Alder & Stone Accounting',
  'Mercer & Co. Tax Advisory', 'Meridian Cloud Systems', 'Redwood BioLabs',
  'Summit Retail Holdings', 'Bayside Dental Partners', 'Cobalt Freight Corp',
  'Vanguard Health Ops', 'Cinder Analytics Inc', 'Lumen Energy Services',
];

const DEPARTMENTS = [
  'Clinical', 'Operations', 'Human Resources', 'Information Technology',
  'Finance', 'Administration', 'Diagnostics', 'Marketing',
];

const DESIGNATIONS = [
  'Clinic Operations Manager', 'Dental Hygienist', 'Front Desk Coordinator',
  'HR Generalist', 'IT Support Specialist', 'Physiotherapist',
  'Billing Specialist', 'Recruitment Coordinator', 'Lab Technician',
  'Optometrist', 'Accounts Executive', 'Practice Administrator',
];

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const MANAGERS = [
  'Priya Nair', 'Karthik Raman', 'Daniel Brooks', 'Dr. Rohan Shah',
  'Olivia Martin', 'Dr. Maya Desai', 'Dr. Neha Bansal', 'Grace Thompson',
];

const LICENSE_TITLES = [
  'Registered Dental Assistant', 'Registered Dental Hygienist', 'CompTIA A+',
  'BPT Registration', 'MLT Registration', 'Optometry Council Registration',
  'CA Foundation', '', '',
];

const SERVICES = [
  'Tax Advisory', 'Payroll Processing', 'Cloud Audit', 'Compliance Review',
  'Data Migration', 'Monthly Bookkeeping', 'HR Consulting', 'Security Assessment',
];

const STREETS = [
  'Market St', 'Congress Ave', 'MG Road', 'Indiranagar 100ft Rd',
  'Boylston St', 'Michigan Ave', 'Peachtree St', 'Burnside St',
];

const VISIT_TYPES = ['Follow-up', 'Annual Checkup', 'Lab Work', 'Consultation', 'Procedure'];
const DIAGNOSIS_CODES = ['Z00.00', 'J06.9', 'M54.5', 'I10', 'E11.9', 'K21.9', 'R51.9'];
const CLAIM_STATUSES = ['Approved', 'Pending', 'Paid', 'Under Review'];
const INVOICE_STATUSES = ['Paid', 'Due in 5d', 'Due in 15d', 'Overdue (4d)', 'Overdue (18d)'];

function pad(n: number, len: number): string {
  return String(n).padStart(len, '0');
}

function generateHrDataset(count = 1000): ParsedPayload {
  const headers = [
    'Employee_ID', 'First Name', 'Last Name', 'Work Email', 'Phone',
    'Designation', 'Department', 'Branch', 'DOJ', 'CTC',
    'Currency', 'Pay Cycle', 'Reporting Manager', 'Employment Type',
    'License Title', 'License No', 'License Expiry', 'Blood Group',
  ];

  const rows: string[][] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7 + 3) % LAST_NAMES.length];
    const city = CITIES[i % CITIES.length];
    const isIndia = ['Bengaluru', 'Chennai', 'Mumbai', 'Pune', 'Delhi', 'Gurugram'].includes(city);
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i > 31 ? i : ''}@example.com`;
    const phone = isIndia
      ? `+91-98${pad((i * 37) % 1000, 3)}-${pad(10000 + i, 5)}`
      : `+1-${200 + (i % 700)}-555-${pad(1000 + (i % 9000), 4)}`;
    const ctc = isIndia ? String(520000 + (i % 15) * 60000) : String(48000 + (i % 20) * 4500);
    const licTitle = LICENSE_TITLES[i % LICENSE_TITLES.length];
    const licNo = licTitle ? `CA-REG-${pad(10000 + i * 13, 6)}` : '';
    const licExp = licTitle ? `${2027 + (i % 3)}-${pad(1 + (i % 12), 2)}-28` : '';
    const doj = `${pad(1 + (i % 28), 2)}/${pad(1 + (i % 12), 2)}/${2019 + (i % 7)}`;

    rows.push([
      `EMP-${1001 + i}`,
      first,
      last,
      email,
      phone,
      DESIGNATIONS[i % DESIGNATIONS.length],
      DEPARTMENTS[i % DEPARTMENTS.length],
      city,
      doj,
      ctc,
      isIndia ? 'INR' : 'USD',
      isIndia ? 'Monthly' : 'Bi-weekly',
      MANAGERS[i % MANAGERS.length],
      i % 6 === 0 ? 'Contract' : 'Full-time',
      licTitle,
      licNo,
      licExp,
      BLOOD_GROUPS[i % BLOOD_GROUPS.length],
    ]);
  }

  return {
    kind: 'table',
    fileName: 'hr_employees_1000.csv',
    headers,
    rows,
  };
}

function generateInvoicesDataset(count = 1000): ParsedPayload {
  const headers = [
    'Invoice_ID', 'Client_Company', 'Contact_Name', 'Contact_Email', 'Phone',
    'IBAN_Account', 'Tax_ID', 'Billing_Address', 'Country', 'Service_Line',
    'Invoice_Date', 'Due_Date', 'Amount_USD', 'Tax_Rate', 'Status', 'Notes',
  ];

  const rows: string[][] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[(i * 3 + 1) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 5 + 2) % LAST_NAMES.length];
    const company = COMPANIES[i % COMPANIES.length];
    const domain = company.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 12);
    const email = `${first.toLowerCase()}.${last.toLowerCase()}@${domain}.com`;
    const phone = `+1-${300 + (i % 600)}-555-${pad(1000 + ((i * 7) % 9000), 4)}`;
    const iban = `DE89 3704 ${pad(1000 + (i % 8999), 4)} ${pad(1000 + ((i * 11) % 8999), 4)}`;
    const taxId = `${pad(100 + (i % 899), 3)}-${pad(10 + (i % 89), 2)}-${pad(1000 + (i % 8999), 4)}`;
    const address = `${10 + (i % 980)} ${STREETS[i % STREETS.length]}, ${CITIES[i % CITIES.length]}`;
    const month = pad(1 + (i % 12), 2);
    const day = pad(1 + (i % 25), 2);

    rows.push([
      `INV-2026-${pad(i + 1, 5)}`,
      company,
      `${first} ${last}`,
      email,
      phone,
      iban,
      taxId,
      address,
      COUNTRIES[i % COUNTRIES.length],
      SERVICES[i % SERVICES.length],
      `2026-${month}-${day}`,
      `2026-${month}-28`,
      String(1500 + (i % 35) * 750),
      i % 3 === 0 ? '18%' : '0%',
      INVOICE_STATUSES[i % INVOICE_STATUSES.length],
      i % 5 === 0 ? `Follow up via ${email}` : 'Standard Net-30 terms',
    ]);
  }

  return {
    kind: 'table',
    fileName: 'client_invoices_1000.csv',
    headers,
    rows,
  };
}

function generateClinicDataset(count = 1000): ParsedPayload {
  const headers = [
    'Patient_ID', 'Full_Name', 'DOB', 'Email', 'Phone',
    'Blood_Group', 'Street_Address', 'Insurance_ID', 'Provider_Name', 'Department',
    'Visit_Date', 'Visit_Type', 'Diagnosis_Code', 'Billed_USD', 'Copay_USD', 'Claim_Status',
  ];

  const rows: string[][] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[(i * 5 + 4) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3 + 7) % LAST_NAMES.length];
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@mail-example.org`;
    const phone = `+1-${400 + (i % 500)}-555-${pad(1000 + ((i * 13) % 9000), 4)}`;
    const dob = `${1958 + (i % 46)}-${pad(1 + (i % 12), 2)}-${pad(1 + (i % 28), 2)}`;
    const address = `${100 + (i % 890)} ${STREETS[(i + 2) % STREETS.length]}, ${CITIES[i % 8]}`;

    rows.push([
      `PAT-${pad(10001 + i, 6)}`,
      `${first} ${last}`,
      dob,
      email,
      phone,
      BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      address,
      `INS-${pad(400000 + i * 19, 7)}`,
      MANAGERS[i % MANAGERS.length],
      DEPARTMENTS[i % 4],
      `2026-${pad(1 + (i % 12), 2)}-${pad(1 + (i % 28), 2)}`,
      VISIT_TYPES[i % VISIT_TYPES.length],
      DIAGNOSIS_CODES[i % DIAGNOSIS_CODES.length],
      String(120 + (i % 25) * 45),
      String(20 + (i % 5) * 15),
      CLAIM_STATUSES[i % CLAIM_STATUSES.length],
    ]);
  }

  return {
    kind: 'table',
    fileName: 'clinic_patients_1000.csv',
    headers,
    rows,
  };
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'hr',
    title: 'HR & Payroll Directory',
    fileName: 'hr_employees_1000.csv',
    rowsCount: 1000,
    columnsCount: 18,
    generate: () => generateHrDataset(1000),
  },
  {
    id: 'invoices',
    title: 'Client Billing & Invoices',
    fileName: 'client_invoices_1000.csv',
    rowsCount: 1000,
    columnsCount: 16,
    generate: () => generateInvoicesDataset(1000),
  },
  {
    id: 'clinic',
    title: 'Clinic & Patient Visits',
    fileName: 'clinic_patients_1000.csv',
    rowsCount: 1000,
    columnsCount: 16,
    generate: () => generateClinicDataset(1000),
  },
];
