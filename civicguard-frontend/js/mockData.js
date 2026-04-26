// ============================================================
// CivicGuard - Mock Data
// ============================================================

const CATEGORIES = [
  { id: 'pothole', label: 'Pothole', icon: 'fa-road', color: '#ea580c' },
  { id: 'waterlogging', label: 'Waterlogging', icon: 'fa-water', color: '#2563eb' },
  { id: 'streetlight', label: 'Broken Streetlight', icon: 'fa-lightbulb', color: '#ca8a04' },
  { id: 'garbage', label: 'Garbage', icon: 'fa-trash', color: '#16a34a' },
  { id: 'sewage', label: 'Sewage', icon: 'fa-droplet', color: '#7c3aed' },
  { id: 'footpath', label: 'Damaged Footpath', icon: 'fa-person-walking', color: '#0891b2' },
  { id: 'tree', label: 'Fallen Tree', icon: 'fa-tree', color: '#65a30d' },
  { id: 'signboard', label: 'Missing Signboard', icon: 'fa-sign-hanging', color: '#db2777' },
];

const ISSUE_IMAGES = [
  'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1604014237800-1c9102c219da?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1569074817456-a6ee3c3da4c3?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1531956656798-56686eeef3d4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1584463623578-ded9e36a0b48?w=400&h=300&fit=crop',
];

const MOCK_ISSUES = [
  {
    id: 'ISS001',
    title: 'Large pothole on MG Road near City Mall',
    description: 'There is a massive pothole near the entrance of City Mall on MG Road. It is about 1.5 feet wide and very deep. Multiple vehicles have been damaged. The pothole has been there for over 2 months and is getting bigger with every rain. Immediate repair needed before someone gets seriously injured.',
    category: 'pothole',
    status: 'inprogress',
    priority: 'high',
    location: { lat: 12.9716, lng: 77.5946, address: 'MG Road, Bengaluru, Karnataka' },
    images: [ISSUE_IMAGES[0]],
    upvotes: 247,
    upvotedBy: [],
    reportedBy: { id: 'U001', name: 'Rahul Sharma', avatar: 'RS' },
    reportedAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:00:00Z',
    assignedTo: 'Roads & Infrastructure Dept.',
    remarks: 'Repair crew dispatched. Work to begin Monday.',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-15T10:30:00Z', remark: 'Issue reported by citizen', actor: 'System' },
      { status: 'inprogress', timestamp: '2024-01-20T14:00:00Z', remark: 'Repair crew dispatched. Work to begin Monday.', actor: 'Roads & Infrastructure Dept.' },
    ]
  },
  {
    id: 'ISS002',
    title: 'Street waterlogging near Koramangala 5th Block',
    description: 'The entire stretch near 5th Block main road gets flooded every time it rains. Water level rises to 2 feet making the road impassable. Drainage system needs urgent repair.',
    category: 'waterlogging',
    status: 'pending',
    priority: 'high',
    location: { lat: 12.9352, lng: 77.6245, address: 'Koramangala 5th Block, Bengaluru' },
    images: [ISSUE_IMAGES[1]],
    upvotes: 189,
    upvotedBy: [],
    reportedBy: { id: 'U002', name: 'Priya Nair', avatar: 'PN' },
    reportedAt: '2024-01-18T08:15:00Z',
    updatedAt: '2024-01-18T08:15:00Z',
    assignedTo: null,
    remarks: '',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-18T08:15:00Z', remark: 'Issue reported by citizen', actor: 'System' },
    ]
  },
  {
    id: 'ISS003',
    title: 'Multiple streetlights not working on Indiranagar 100ft Road',
    description: '7 consecutive streetlights are non-functional on the 100ft Road stretch from CMH Road junction to Domlur flyover. The area becomes extremely dark and unsafe at night.',
    category: 'streetlight',
    status: 'resolved',
    priority: 'medium',
    location: { lat: 12.9784, lng: 77.6408, address: 'Indiranagar 100ft Road, Bengaluru' },
    images: [ISSUE_IMAGES[2]],
    upvotes: 134,
    upvotedBy: [],
    reportedBy: { id: 'U001', name: 'Rahul Sharma', avatar: 'RS' },
    reportedAt: '2024-01-05T19:45:00Z',
    updatedAt: '2024-01-14T11:30:00Z',
    assignedTo: 'BESCOM',
    remarks: 'All streetlights repaired and tested.',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-05T19:45:00Z', remark: 'Issue reported by citizen', actor: 'System' },
      { status: 'inprogress', timestamp: '2024-01-08T09:00:00Z', remark: 'BESCOM team assigned for inspection', actor: 'BESCOM' },
      { status: 'resolved', timestamp: '2024-01-14T11:30:00Z', remark: 'All streetlights repaired and tested. Issue resolved.', actor: 'BESCOM' },
    ]
  },
  {
    id: 'ISS004',
    title: 'Overflowing garbage bins at BTM Layout market',
    description: 'Garbage bins near BTM Layout main market have been overflowing for 4 days. Waste is spilling onto the road causing hygiene issues and foul smell. Waste collection needs to be more frequent.',
    category: 'garbage',
    status: 'inprogress',
    priority: 'high',
    location: { lat: 12.9166, lng: 77.6101, address: 'BTM Layout, Bengaluru, Karnataka' },
    images: [ISSUE_IMAGES[3]],
    upvotes: 312,
    upvotedBy: [],
    reportedBy: { id: 'U003', name: 'Amit Kumar', avatar: 'AK' },
    reportedAt: '2024-01-17T07:20:00Z',
    updatedAt: '2024-01-19T16:00:00Z',
    assignedTo: 'BBMP Solid Waste Management',
    remarks: 'Extra collection vehicle deployed. Monitoring situation.',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-17T07:20:00Z', remark: 'Issue reported by citizen', actor: 'System' },
      { status: 'inprogress', timestamp: '2024-01-19T16:00:00Z', remark: 'Extra collection vehicle deployed.', actor: 'BBMP Solid Waste Management' },
    ]
  },
  {
    id: 'ISS005',
    title: 'Sewage leakage near Jayanagar 4th Block',
    description: 'Raw sewage is leaking onto the footpath near Jayanagar 4th Block bus stop. The leak has been going on for 3 days creating unsanitary conditions. Multiple people have complained about the smell and health hazards.',
    category: 'sewage',
    status: 'pending',
    priority: 'high',
    location: { lat: 12.9299, lng: 77.5833, address: 'Jayanagar 4th Block, Bengaluru' },
    images: [ISSUE_IMAGES[4]],
    upvotes: 276,
    upvotedBy: [],
    reportedBy: { id: 'U004', name: 'Deepa Reddy', avatar: 'DR' },
    reportedAt: '2024-01-19T11:00:00Z',
    updatedAt: '2024-01-19T11:00:00Z',
    assignedTo: null,
    remarks: '',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-19T11:00:00Z', remark: 'Issue reported by citizen', actor: 'System' },
    ]
  },
  {
    id: 'ISS006',
    title: 'Broken footpath tiles creating tripping hazard on Church Street',
    description: 'Several footpath tiles near Church Street are broken and raised, creating serious tripping hazards especially for elderly citizens and children. Need immediate repair.',
    category: 'footpath',
    status: 'resolved',
    priority: 'medium',
    location: { lat: 12.9766, lng: 77.6083, address: 'Church Street, Bengaluru' },
    images: [ISSUE_IMAGES[5]],
    upvotes: 98,
    upvotedBy: [],
    reportedBy: { id: 'U002', name: 'Priya Nair', avatar: 'PN' },
    reportedAt: '2024-01-02T14:30:00Z',
    updatedAt: '2024-01-12T10:00:00Z',
    assignedTo: 'BBMP Roads Division',
    remarks: 'Footpath tiles replaced and cemented.',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-02T14:30:00Z', remark: 'Issue reported by citizen', actor: 'System' },
      { status: 'inprogress', timestamp: '2024-01-07T08:00:00Z', remark: 'Repair team scheduled', actor: 'BBMP Roads Division' },
      { status: 'resolved', timestamp: '2024-01-12T10:00:00Z', remark: 'Footpath tiles replaced and cemented.', actor: 'BBMP Roads Division' },
    ]
  },
  {
    id: 'ISS007',
    title: 'Fallen tree blocking road in HSR Layout',
    description: 'A large tree has fallen across the main road in HSR Layout Sector 3, completely blocking vehicular traffic. Emergency clearance required immediately.',
    category: 'tree',
    status: 'inprogress',
    priority: 'high',
    location: { lat: 12.9081, lng: 77.6476, address: 'HSR Layout, Bengaluru, Karnataka' },
    images: [ISSUE_IMAGES[0]],
    upvotes: 445,
    upvotedBy: [],
    reportedBy: { id: 'U005', name: 'Vikram Singh', avatar: 'VS' },
    reportedAt: '2024-01-21T06:30:00Z',
    updatedAt: '2024-01-21T08:00:00Z',
    assignedTo: 'BBMP Tree Division',
    remarks: 'Team dispatched with equipment. Will clear by noon.',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-21T06:30:00Z', remark: 'Emergency report by citizen', actor: 'System' },
      { status: 'inprogress', timestamp: '2024-01-21T08:00:00Z', remark: 'Team dispatched with equipment.', actor: 'BBMP Tree Division' },
    ]
  },
  {
    id: 'ISS008',
    title: 'Missing road signboard at Silk Board junction',
    description: 'The road direction signboard at Silk Board junction is missing. This is causing confusion for motorists especially those unfamiliar with the area.',
    category: 'signboard',
    status: 'pending',
    priority: 'low',
    location: { lat: 12.9177, lng: 77.6228, address: 'Silk Board Junction, Bengaluru' },
    images: [ISSUE_IMAGES[1]],
    upvotes: 67,
    upvotedBy: [],
    reportedBy: { id: 'U003', name: 'Amit Kumar', avatar: 'AK' },
    reportedAt: '2024-01-16T15:00:00Z',
    updatedAt: '2024-01-16T15:00:00Z',
    assignedTo: null,
    remarks: '',
    statusHistory: [
      { status: 'pending', timestamp: '2024-01-16T15:00:00Z', remark: 'Issue reported by citizen', actor: 'System' },
    ]
  }
];

const MOCK_USERS = {
  citizen: {
    id: 'U001',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@email.com',
    phone: '+91 98765 43210',
    avatar: 'RS',
    role: 'citizen',
    location: 'Indiranagar, Bengaluru',
    joinedAt: '2023-06-15',
    reportsCount: 12,
    resolvedCount: 8,
    upvotesGiven: 47,
  },
  authority: {
    id: 'A001',
    name: 'Rajesh Patel',
    email: 'rajesh.patel@bbmp.gov.in',
    phone: '+91 80 2222 3333',
    avatar: 'RP',
    role: 'authority',
    department: 'BBMP Roads & Infrastructure',
    joinedAt: '2022-01-10',
    resolvedIssues: 145,
    activeIssues: 23,
  }
};

const DEPARTMENTS = [
  'Roads & Infrastructure Dept.',
  'BESCOM (Electricity)',
  'BWSSB (Water & Sewage)',
  'BBMP Solid Waste Management',
  'BBMP Tree Division',
  'Traffic Police',
  'BBMP Roads Division',
  'Fire & Emergency Services',
];

const STATS = {
  totalReports: 2847,
  resolved: 1923,
  inProgress: 412,
  pending: 512,
  resolutionRate: 68,
  avgResolutionDays: 5.4,
  activeUsers: 8432,
  citiesServed: 3,
};

const MONTHLY_DATA = {
  labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
  reported: [210, 256, 198, 312, 287, 345],
  resolved: [145, 190, 167, 245, 210, 289],
};

const CATEGORY_DATA = {
  labels: CATEGORIES.map(c => c.label),
  counts: [445, 312, 267, 234, 198, 156, 134, 101],
  colors: CATEGORIES.map(c => c.color),
};
