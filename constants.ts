

import { Doctor, Appointment, Document, Medication, StepData } from './types';

export const DUMMY_DOCTORS: Doctor[] = [
  {
    id: 'doc1',
    name: 'Dr. Alice Martin',
    specialty: 'Cardiologist',
    location: 'New York, NY',
    availability: ['Mon', 'Wed', 'Fri'],
    bio: 'Dr. Martin is a board-certified cardiologist with over 15 years of experience in treating heart conditions. She is passionate about preventive care and patient education.',
    avatarUrl: 'https://picsum.photos/seed/doc1/200/200',
    calendlyUrl: 'https://calendly.com/your-username',
  },
  {
    id: 'doc2',
    name: 'Dr. John Smith',
    specialty: 'Dermatologist',
    location: 'Los Angeles, CA',
    availability: ['Tue', 'Thu'],
    bio: 'Dr. Smith specializes in medical and cosmetic dermatology. He is a leading expert in skin cancer detection and treatment.',
    avatarUrl: 'https://picsum.photos/seed/doc2/200/200',
    calendlyUrl: 'https://calendly.com/your-username',
  },
  {
    id: 'doc3',
    name: 'Dr. Sarah Lee',
    specialty: 'Pediatrician',
    location: 'Chicago, IL',
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    bio: 'Dr. Lee provides comprehensive care for children from birth through adolescence. She is known for her warm and friendly approach.',
    avatarUrl: 'https://picsum.photos/seed/doc3/200/200',
    calendlyUrl: 'https://calendly.com/your-username',
  },
    {
    id: 'doc4',
    name: 'Dr. Michael Brown',
    specialty: 'Neurologist',
    location: 'Houston, TX',
    availability: ['Mon', 'Wed'],
    bio: 'Dr. Brown is an expert in diagnosing and treating disorders of the nervous system, including epilepsy, stroke, and multiple sclerosis.',
    avatarUrl: 'https://picsum.photos/seed/doc4/200/200',
    calendlyUrl: 'https://calendly.com/your-username',
  },
];

export const DUMMY_APPOINTMENT: Appointment = {
  id: 'appt1',
  doctorName: 'Dr. Alice Martin',
  specialty: 'Cardiologist',
  date: '2024-08-15',
  time: '10:30 AM',
};

export const DUMMY_DOCUMENTS: Document[] = [
  {
    id: 'doc1',
    fileName: 'Blood_Test_Results.pdf',
    fileType: 'PDF',
    uploadDate: '2024-07-28',
    extractedText: 'Patient Name: Jane Doe. Blood Type: O+. Cholesterol: Normal. Glucose: Normal...',
    tags: ['lab-results', 'blood-test'],
    fileUrl: 'https://picsum.photos/seed/file1/800/600',
  },
  {
    id: 'doc2',
    fileName: 'X-Ray_Scan.jpg',
    fileType: 'JPG',
    uploadDate: '2024-07-25',
    extractedText: 'Radiology Report. Findings: No abnormalities detected in the chest area...',
    tags: ['imaging', 'x-ray'],
    fileUrl: 'https://picsum.photos/seed/file2/800/600',
  },
];

export const DUMMY_MEDICATIONS: Medication[] = [
    { id: 'med1', name: 'Lisinopril', dosage: '10mg', frequency: 'Once a day', time: '08:00' },
    { id: 'med2', name: 'Metformin', dosage: '500mg', frequency: 'Twice a day', time: '09:00' },
    { id: 'med3', name: 'Atorvastatin', dosage: '20mg', frequency: 'Once a day', time: '20:00' },
];

export const DUMMY_STEP_DATA: StepData[] = [
    { date: '2024-07-25', steps: 8200 },
    { date: '2024-07-26', steps: 9500 },
    { date: '2024-07-27', steps: 7800 },
    { date: '2024-07-28', steps: 10500 },
    { date: '2024-07-29', steps: 8900 },
    { date: '2024-07-30', steps: 11200 },
    { date: '2024-07-31', steps: 9300 },
];

export const HEALTH_STATS_DATA = [
    { name: 'Flu Cases', value: 400, fill: '#8884d8' },
    { name: 'Colds', value: 300, fill: '#82ca9d' },
    { name: 'Allergies', value: 500, fill: '#ffc658' },
    { name: 'Injuries', value: 200, fill: '#ff8042' },
];

export const EMERGENCY_CONTACTS = [
    { name: 'National Emergency Number', number: '911' },
    { name: 'Poison Control Center', number: '1-800-222-1222' },
    { name: 'Local Hospital ER', number: '(555) 123-4567' },
];

export const COUNTRIES_LIST = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)",
  "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini (fmr. Swaziland)", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Holy See", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar (formerly Burma)",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States of America", "Uruguay", "Uzbekistan",
  "Vanuatu", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];
