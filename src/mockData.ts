import { Student, Batch, FeeTransaction, LeaveRequest, ChatMessage, CommunityNotice, RevisionMaterials } from './types';

// Default initial students representing Indian coaching classes
export const initialStudents: Student[] = [
  {
    id: 's1',
    name: 'Aarav Mennis',
    grade: 'Class 5',
    parentId: 'p-736716', // Tom Mennis
    batchId: 'b-c5-ms',
    invitationToken: 'GURUKUL-5-AARAV',
    baseFee: 12000,
    outstandingFees: 4500,
    feeDiscountPercent: 10, // 10% scholarship discount applied
    school: "St. Joseph's High School",
    city: 'Indore',
    attendanceHistory: {
      '2026-07-01': 'Present',
      '2026-07-02': 'Present',
      '2026-07-03': 'Absent',
    },
  },
  {
    id: 's2',
    name: 'Ananya Mennis',
    grade: 'Class 8',
    parentId: 'p-736716', // Tom Mennis
    batchId: 'b-c8-ms',
    invitationToken: 'GURUKUL-8-ANANYA',
    baseFee: 18000,
    outstandingFees: 18000,
    feeDiscountPercent: 0,
    school: "St. Joseph's High School",
    city: 'Indore',
    attendanceHistory: {
      '2026-07-01': 'Present',
      '2026-07-02': 'Present',
      '2026-07-03': 'Present',
    },
  },
  {
    id: 's3',
    name: 'Kabir Mehta',
    grade: 'Class 8',
    parentId: 'p2',
    batchId: 'b-c8-ms',
    invitationToken: 'GURUKUL-8-KABIR',
    baseFee: 18000,
    outstandingFees: 8000,
    feeDiscountPercent: 15, // 15% flat discount applied
    attendanceHistory: {
      '2026-07-01': 'Present',
      '2026-07-02': 'Late',
      '2026-07-03': 'Present',
    },
  },
  {
    id: 's4',
    name: 'Riya Sen',
    grade: 'Class 6',
    parentId: 'p3',
    batchId: 'b-c6-eng',
    invitationToken: 'GURUKUL-6-RIYA',
    baseFee: 14000,
    outstandingFees: 0,
    feeDiscountPercent: 100, // 100% full scholarship
    attendanceHistory: {
      '2026-07-01': 'Present',
      '2026-07-02': 'Present',
      '2026-07-03': 'Present',
    },
  },
  {
    id: 's5',
    name: 'Devansh Joshi',
    grade: 'Class 5',
    parentId: 'p4',
    batchId: 'b-c5-ms',
    invitationToken: 'GURUKUL-5-DEVANSH',
    baseFee: 12000,
    outstandingFees: 9500,
    feeDiscountPercent: 0,
    attendanceHistory: {
      '2026-07-01': 'Absent',
      '2026-07-02': 'Absent',
      '2026-07-03': 'Absent', // Highlight chronic absenteeism
    },
  },
];

// Master batches
export const initialBatches: Batch[] = [
  {
    id: 'b-c5-ms',
    name: 'Class 5 - Math & Science Focus',
    grade: 'Class 5',
    subject: 'Mathematics',
    teacherId: 't1', // Rajesh Kumar
  },
  {
    id: 'b-c8-ms',
    name: 'Class 8 - Apex Batch',
    grade: 'Class 8',
    subject: 'Mathematics',
    teacherId: 't1', // Rajesh Kumar
  },
  {
    id: 'b-c6-eng',
    name: 'Class 6 - English Grammar Mastery',
    grade: 'Class 6',
    subject: 'English',
    teacherId: 't2', // Sneha Patel
  },
];

// Initial Transactions for the Admin Financial Ledger
export const initialTransactions: FeeTransaction[] = [
  {
    id: 'tx-101',
    studentId: 's1',
    studentName: 'Aarav Mennis',
    amount: 6300,
    date: '2026-06-15',
    type: 'Payment',
    description: 'Term 1 Fee Instalment Paid (Cash)',
    appliedBy: 'Anjali Sharma (Admin)',
  },
  {
    id: 'tx-102',
    studentId: 's1',
    studentName: 'Aarav Mennis',
    amount: 1200,
    date: '2026-06-15',
    type: 'Scholarship',
    description: '10% Meritorious Scholarship Benefit Applied',
    appliedBy: 'Anjali Sharma (Admin)',
  },
  {
    id: 'tx-103',
    studentId: 's3',
    studentName: 'Kabir Mehta',
    amount: 7300,
    date: '2026-06-20',
    type: 'Payment',
    description: 'UPI transaction recvd. ID: UPI998271',
    appliedBy: 'Anjali Sharma (Admin)',
  },
  {
    id: 'tx-104',
    studentId: 's3',
    studentName: 'Kabir Mehta',
    amount: 2700,
    date: '2026-06-20',
    type: 'Discount',
    description: '15% Flat Sibling Discount Recalculation',
    appliedBy: 'Anjali Sharma (Admin)',
  },
  {
    id: 'tx-105',
    studentId: 's4',
    studentName: 'Riya Sen',
    amount: 14000,
    date: '2026-06-10',
    type: 'Scholarship',
    description: '100% EWS Uplift Scholarship Granted',
    appliedBy: 'Anjali Sharma (Admin)',
  },
];

// Leave applications and help tickets submitted by Parents
export const initialLeaveRequests: LeaveRequest[] = [
  {
    id: 'lv-201',
    studentId: 's1',
    studentName: 'Aarav Mennis',
    parentId: 'p-736716',
    parentName: 'Tom Mennis',
    reason: 'Family event in Jaipur for maternal grandparents anniversary.',
    startDate: '2026-07-06',
    endDate: '2026-07-08',
    status: 'Pending',
    timestamp: '2026-07-03T18:30:00Z',
  },
  {
    id: 'lv-202',
    studentId: 's5',
    studentName: 'Devansh Joshi',
    parentId: 'p4',
    parentName: 'Sanjay Joshi',
    reason: 'Severe fever and viral flu doctor recommended 3 days bed rest.',
    startDate: '2026-06-28',
    endDate: '2026-06-30',
    status: 'Approved',
    reply: 'Approved. Get well soon Devansh, राजेश सर will share notes online.',
    timestamp: '2026-06-27T09:15:00Z',
  },
];

// Interactive chat logs (Encrypted private messaging simulator)
export const initialChatMessages: ChatMessage[] = [
  {
    id: 'ch-1',
    senderId: 't1',
    senderName: 'Rajesh Kumar (Teacher)',
    senderRole: 'TEACHER',
    receiverId: 'p-736716',
    content: 'Hello Tom, Aarav performed extremely well in today’s Mathematics oral test on speed and time. He just needs a bit of practice in written word problems.',
    timestamp: '2026-07-02T16:05:00Z',
  },
  {
    id: 'ch-2',
    senderId: 'p-736716',
    senderName: 'Tom Mennis (Parent)',
    senderRole: 'PARENT',
    receiverId: 't1',
    content: 'Thank you so much Rajesh Sir! Yes, he is writing numbers in a hurry sometimes. I will sit with him tonight. Can you share a revision sheet or flashcard set for "The Fish Tale" chapter?',
    timestamp: '2026-07-02T16:15:00Z',
  },
  {
    id: 'ch-3',
    senderId: 't1',
    senderName: 'Rajesh Kumar (Teacher)',
    senderRole: 'TEACHER',
    receiverId: 'p-736716',
    content: 'Definitely! I will generate a custom revision packet using our NCERT AI Engine as soon as we finish the next topic tomorrow. You’ll be able to download it instantly from your portal.',
    timestamp: '2026-07-02T16:20:00Z',
  },
];

// Initial notice board entries
export const initialCommunityNotices: CommunityNotice[] = [
  {
    id: 'n-0',
    senderName: 'Anjali Sharma (Admin)',
    senderRole: 'ADMIN',
    grade: 'All Parents',
    content: '📢 [Institutional Notice] Annual Sports Day & Cultural Meet registrations are now open for all classes! Parents are requested to submit participation forms via the portal by July 10th.',
    timestamp: '2026-07-04T08:30:00Z',
  },
  {
    id: 'n-1',
    senderName: 'Anjali Sharma (Admin)',
    senderRole: 'ADMIN',
    grade: 'Class 5',
    content: '📢 Dear Parents, please note that OmniAcademia will hold a parent-teacher meeting (PTM) this Sunday, July 5th, from 10:00 AM to 1:00 PM. Individual slot schedules are shared on your WhatsApp registered numbers.',
    timestamp: '2026-07-03T09:00:00Z',
  },
  {
    id: 'n-2',
    senderName: 'Tom Mennis (Parent)',
    senderRole: 'PARENT',
    grade: 'Class 5',
    content: 'Hello everyone! Are Aarav and Devansh in the same batch? If anyone has the Class 5 Maths textbook handy, could you confirm if exercise 1.2 requires drawing bar charts?',
    timestamp: '2026-07-03T11:45:00Z',
  },
  {
    id: 'n-3',
    senderName: 'Rajesh Kumar (Teacher)',
    senderRole: 'TEACHER',
    grade: 'Class 5',
    content: 'Tom, exercise 1.2 is mostly logical reasoning and place values. Bar charts will be covered in chapter 3! Parents are encouraged to guide students to only write in simple pencil for diagrams.',
    timestamp: '2026-07-03T12:05:00Z',
  },
];

// Pre-generated Revision resources to provide a rich starting point for parents
export const initialRevisionMaterials: RevisionMaterials[] = [
  {
    id: 'rev-pre-1',
    chapterId: 'c5-m-ch1',
    chapterTitle: 'The Fish Tale',
    topicName: 'Place Value up to Crore',
    grade: 'Class 5',
    subject: 'Mathematics',
    flashcards: [
      {
        id: 'fc-1',
        front: 'What is 1 Lakh written in numbers?',
        back: '1,00,000 (It contains exactly five zeros).',
      },
      {
        id: 'fc-2',
        front: 'How many Lakhs make up 1 Crore?',
        back: '100 Lakhs make 1 Crore (1,00,00,000).',
      },
      {
        id: 'fc-3',
        front: 'Which place is immediately to the left of the Ten Lakhs place?',
        back: 'The Crores place.',
      }
    ],
    questions: [
      {
        question: 'Identify the number: Five Crore, Two Lakh and Seven.',
        options: [
          '5,02,00,007',
          '5,20,00,007',
          '5,00,02,007',
          '50,20,007'
        ],
        answer: '5,02,00,007'
      },
      {
        question: 'In the Indian Place Value System, what is the correct placement of commas for 78564302?',
        options: [
          '7,85,64,302',
          '78,56,43,02',
          '7,8,5,6,4,3,0,2',
          '785,643,02'
        ],
        answer: '7,85,64,302'
      }
    ],
    generatedAt: '2026-07-03T15:00:00Z',
  },
  {
    id: 'rev-pre-2',
    chapterId: 'c5-s-ch1',
    chapterTitle: 'Super Senses',
    topicName: 'How Animals Sense the World',
    grade: 'Class 5',
    subject: 'Science/EVS',
    flashcards: [
      {
        id: 'fc-s1',
        front: 'Which animal can smell its partner female from kilometers away?',
        back: 'The Silk Worm can smell female worms by their scent from miles away.',
      },
      {
        id: 'fc-s2',
        front: 'Why do ants leave a scent behind when they move?',
        back: 'So that other ants in the colony can follow their path.',
      },
      {
        id: 'fc-s3',
        front: 'Which bird has eyes on the front of its head like humans?',
        back: 'An Owl has eyes in front of its head.',
      }
    ],
    questions: [
      {
        question: 'Why do dogs sniff around their territory?',
        options: [
          'To find hidden food only',
          'To check if another dog has entered their area by urine scent',
          'To test air temperature',
          'To exercise their nose muscles'
        ],
        answer: 'To check if another dog has entered their area by urine scent'
      },
      {
        question: 'Which of the following birds can see four times as far as humans?',
        options: [
          'Kites, Eagles, and Vultures',
          'Pigeons and Sparrows',
          'Parrots and Crows',
          'Ducks and Swans'
        ],
        answer: 'Kites, Eagles, and Vultures'
      }
    ],
    generatedAt: '2026-07-03T15:30:00Z',
  },
  {
    id: 'rev-pre-3',
    chapterId: 'c5-e-ch1',
    chapterTitle: 'Ice-Cream Man',
    topicName: 'Reading Comprehension & Rhyming Words',
    grade: 'Class 5',
    subject: 'English',
    flashcards: [
      {
        id: 'fc-e1',
        front: 'What is the rhyme scheme of the poem Ice-Cream Man?',
        back: 'The poem uses simple rhyming couplets like heat/street, sight/bright.',
      },
      {
        id: 'fc-e2',
        front: 'In which season does the Ice-Cream Man visit the street?',
        back: 'During the hot Summer season.',
      }
    ],
    questions: [
      {
        question: 'Find the word that rhymes with "City" in the poem:',
        options: [
          'Pretty',
          'Street',
          'Bright',
          'Cart'
        ],
        answer: 'Pretty'
      },
      {
        question: 'What does the Ice-Cream Man bring in his cart?',
        options: [
          'Hot tea and coffee',
          'Cold ice creams, cones, and chilled drinks',
          'Fruits and vegetables',
          'Books and toys'
        ],
        answer: 'Cold ice creams, cones, and chilled drinks'
      }
    ],
    generatedAt: '2026-07-03T16:00:00Z',
  },
  {
    id: 'rev-pre-4',
    chapterId: 'c5-sst-ch1',
    chapterTitle: 'Globe and Maps',
    topicName: 'Latitudes and Longitudes',
    grade: 'Class 5',
    subject: 'Social Science',
    flashcards: [
      {
        id: 'fc-sst1',
        front: 'What is the 0° Latitude line called?',
        back: 'The Equator (divides Earth into Northern & Southern Hemispheres).',
      },
      {
        id: 'fc-sst2',
        front: 'What is a Globe?',
        back: 'A spherical three-dimensional model of the Earth.',
      }
    ],
    questions: [
      {
        question: 'Which imaginary line divides the Earth into the Eastern and Western hemispheres?',
        options: [
          'Prime Meridian (0° Longitude)',
          'Tropic of Cancer',
          'Equator',
          'Arctic Circle'
        ],
        answer: 'Prime Meridian (0° Longitude)'
      }
    ],
    generatedAt: '2026-07-03T16:30:00Z',
  },
  {
    id: 'rev-pre-5',
    chapterId: 'c5-h-ch1',
    chapterTitle: 'राख की रस्सी',
    topicName: 'कहानी और शब्दार्थ',
    grade: 'Class 5',
    subject: 'Hindi',
    flashcards: [
      {
        id: 'fc-h1',
        front: 'लोनपो गार कौन थे?',
        back: 'लोनपो गार तिब्बत के 32वें राजा सोनगवसैन गम्पो के मंत्री थे।',
      },
      {
        id: 'fc-h2',
        front: 'मंत्री अपने बेटे को लेकर क्यों चिंतित थे?',
        back: 'क्योंकि उनका बेटा बहुत सीधा और होशियार नहीं था।',
      }
    ],
    questions: [
      {
        question: 'लड़की ने लोनपो गार के बेटे को राख की रस्सी कैसे बनाकर दी?',
        options: [
          'रस्सी को सिलकर',
          'सिल्क की रस्सी पर पत्थर रखकर जलाकर',
          'रस्सी को पत्थर के सिल पर रखकर जला दिया जिससे जलने के बाद राख का आकार बना रहा',
          'कागज़ से काटकर'
        ],
        answer: 'रस्सी को पत्थर के सिल पर रखकर जला दिया जिससे जलने के बाद राख का आकार बना रहा'
      }
    ],
    generatedAt: '2026-07-03T17:00:00Z',
  }
];
