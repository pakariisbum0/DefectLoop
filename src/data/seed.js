const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

export const MACHINES = [
  { id: 'M-12', name: 'Press Line 12', line: 'Stamping' },
  { id: 'M-07', name: 'Welder Cell 7', line: 'Assembly' },
  { id: 'M-03', name: 'CNC Mill 3', line: 'Machining' },
  { id: 'M-19', name: 'Paint Booth 19', line: 'Finishing' },
  { id: 'M-05', name: 'Injection Mold 5', line: 'Plastics' },
]

export const BATCHES = [
  'B-2026-0312',
  'B-2026-0318',
  'B-2026-0321',
  'B-2026-0325',
  'B-2026-0329',
]

export const ROOT_CAUSE_CATEGORIES = [
  { id: 'machine', label: 'Machine' },
  { id: 'method', label: 'Method' },
  { id: 'material', label: 'Material' },
  { id: 'man', label: 'Manpower' },
  { id: 'measurement', label: 'Measurement' },
  { id: 'environment', label: 'Environment' },
]

export const DEFECT_TYPES = [
  'Dimensional out-of-spec',
  'Surface scratch',
  'Weld porosity',
  'Paint run / drip',
  'Missing fastener',
  'Flash / burr',
  'Contamination',
  'Misalignment',
]

export const SEVERITIES = ['critical', 'major', 'minor', 'cosmetic']

export const LOOP_STAGES = [
  { id: 'open', label: 'Captured' },
  { id: 'investigating', label: 'Root cause' },
  { id: 'correcting', label: 'Correcting' },
  { id: 'verifying', label: 'Verifying' },
  { id: 'closed', label: 'Closed' },
]

export const seedDefects = [
  {
    id: 'DEF-1042',
    title: 'Hole diameter undersized on bracket',
    description:
      'Operator gauge check failed on 4 of 20 parts. Hole Ø7.8mm vs 8.0±0.1 spec.',
    defectType: 'Dimensional out-of-spec',
    severity: 'major',
    status: 'correcting',
    batchId: 'B-2026-0325',
    machineId: 'M-03',
    reportedBy: 'A. Mensah',
    photos: [],
    rootCause: {
      category: 'machine',
      description:
        'Tool wear on drill bit #4 exceeded replacement interval. Last change logged 18 days ago vs 10-day standard.',
      investigatedBy: 'K. Owusu',
      investigatedAt: daysAgo(2),
    },
    correctiveActions: [
      {
        id: 'ca-1',
        title: 'Replace drill bit and recalibrate fixture',
        assignee: 'Maintenance — J. Boateng',
        dueDate: daysAgo(-1),
        status: 'done',
        completedAt: daysAgo(1),
      },
      {
        id: 'ca-2',
        title: 'Update PM schedule to 8-day bit change',
        assignee: 'Process Eng — S. Addo',
        dueDate: daysAgo(-3),
        status: 'todo',
        completedAt: null,
      },
    ],
    verification: {
      effective: null,
      notes: '',
      verifiedBy: '',
      verifiedAt: null,
    },
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
  },
  {
    id: 'DEF-1038',
    title: 'Weld porosity on frame joint C',
    description:
      'Visual inspection found porosity clusters on joint C of chassis frame. 3 units quarantined.',
    defectType: 'Weld porosity',
    severity: 'critical',
    status: 'verifying',
    batchId: 'B-2026-0321',
    machineId: 'M-07',
    reportedBy: 'E. Asante',
    photos: [],
    rootCause: {
      category: 'material',
      description:
        'Shielding gas purity dropped below 99.9%. Cylinder lot G-882 contaminated with moisture.',
      investigatedBy: 'R. Darko',
      investigatedAt: daysAgo(5),
    },
    correctiveActions: [
      {
        id: 'ca-3',
        title: 'Purge lines and swap gas cylinder lot',
        assignee: 'Welding Lead — T. Kusi',
        dueDate: daysAgo(3),
        status: 'done',
        completedAt: daysAgo(4),
      },
      {
        id: 'ca-4',
        title: 'Add incoming gas purity check to receiving',
        assignee: 'QA — N. Frimpong',
        dueDate: daysAgo(1),
        status: 'done',
        completedAt: daysAgo(2),
      },
    ],
    verification: {
      effective: null,
      notes: '',
      verifiedBy: '',
      verifiedAt: null,
    },
    createdAt: daysAgo(8),
    updatedAt: daysAgo(2),
  },
  {
    id: 'DEF-1029',
    title: 'Paint drip on rear panel',
    description: 'Orange peel and drip on lower rear panel after booth cycle.',
    defectType: 'Paint run / drip',
    severity: 'minor',
    status: 'closed',
    batchId: 'B-2026-0318',
    machineId: 'M-19',
    reportedBy: 'L. Quaye',
    photos: [],
    rootCause: {
      category: 'method',
      description:
        'Gun distance too close during edge pass. SOP distance was not posted at booth.',
      investigatedBy: 'P. Amoah',
      investigatedAt: daysAgo(12),
    },
    correctiveActions: [
      {
        id: 'ca-5',
        title: 'Retrain booth operators on gun distance',
        assignee: 'Paint Supervisor',
        dueDate: daysAgo(10),
        status: 'done',
        completedAt: daysAgo(11),
      },
      {
        id: 'ca-6',
        title: 'Post laminated SOP card at booth station',
        assignee: 'CI Team',
        dueDate: daysAgo(9),
        status: 'done',
        completedAt: daysAgo(10),
      },
    ],
    verification: {
      effective: true,
      notes:
        'Next 3 batches (B-2026-0321–0325) inspected — 0 drip defects on rear panel.',
      verifiedBy: 'QA — N. Frimpong',
      verifiedAt: daysAgo(3),
    },
    createdAt: daysAgo(16),
    updatedAt: daysAgo(3),
  },
  {
    id: 'DEF-1045',
    title: 'Flash / burr on molded housing',
    description: 'Excess flash along parting line of housing, catching on assembly.',
    defectType: 'Flash / burr',
    severity: 'major',
    status: 'investigating',
    batchId: 'B-2026-0329',
    machineId: 'M-05',
    reportedBy: 'C. Baah',
    photos: [],
    rootCause: {
      category: '',
      description: '',
      investigatedBy: '',
      investigatedAt: null,
    },
    correctiveActions: [],
    verification: {
      effective: null,
      notes: '',
      verifiedBy: '',
      verifiedAt: null,
    },
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'DEF-1015',
    title: 'Hole diameter undersized on bracket',
    description:
      'Same dimensional failure as prior month. Bracket hole undersized on Press/CNC path.',
    defectType: 'Dimensional out-of-spec',
    severity: 'major',
    status: 'reopened',
    batchId: 'B-2026-0312',
    machineId: 'M-03',
    reportedBy: 'A. Mensah',
    photos: [],
    rootCause: {
      category: 'measurement',
      description:
        'Initially attributed to operator gauge error. Corrective action was retraining only — tool wear not addressed. Defect returned.',
      investigatedBy: 'K. Owusu',
      investigatedAt: daysAgo(28),
    },
    correctiveActions: [
      {
        id: 'ca-7',
        title: 'Operator gauge refresher (insufficient)',
        assignee: 'Training',
        dueDate: daysAgo(25),
        status: 'done',
        completedAt: daysAgo(26),
      },
    ],
    verification: {
      effective: false,
      notes:
        'Defect recurred on B-2026-0325. Root cause was incomplete — reopened as DEF-1042 sibling pattern.',
      verifiedBy: 'QA Lead',
      verifiedAt: daysAgo(4),
    },
    createdAt: daysAgo(35),
    updatedAt: daysAgo(4),
  },
  {
    id: 'DEF-1047',
    title: 'Missing M6 fastener on subassembly',
    description: 'End-of-line audit found missing fastener on 2 of 40 units.',
    defectType: 'Missing fastener',
    severity: 'critical',
    status: 'open',
    batchId: 'B-2026-0329',
    machineId: 'M-07',
    reportedBy: 'D. Sarpong',
    photos: [],
    rootCause: {
      category: '',
      description: '',
      investigatedBy: '',
      investigatedAt: null,
    },
    correctiveActions: [],
    verification: {
      effective: null,
      notes: '',
      verifiedBy: '',
      verifiedAt: null,
    },
    createdAt: daysAgo(0),
    updatedAt: daysAgo(0),
  },
]
