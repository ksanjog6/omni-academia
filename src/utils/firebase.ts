import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';
import { 
  Student, 
  Batch, 
  FeeTransaction, 
  LeaveRequest, 
  ChatMessage, 
  CommunityNotice, 
  RevisionMaterials,
  ProgressNote,
  NCERTGrade,
  ParentSyllabusDocument
} from '../types';
import { initialStudents, initialBatches, initialTransactions, initialLeaveRequests, initialChatMessages, initialCommunityNotices, initialRevisionMaterials } from '../mockData';
import { preSeededNCERTData } from './ncertSeeder';

// Initialize Firebase using values from configuration file
const firebaseConfig = {
  apiKey: firebaseConfigJson.apiKey,
  authDomain: firebaseConfigJson.authDomain,
  projectId: firebaseConfigJson.projectId,
  storageBucket: firebaseConfigJson.storageBucket,
  messagingSenderId: firebaseConfigJson.messagingSenderId,
  appId: firebaseConfigJson.appId,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfigJson.firestoreDatabaseId);

// Seeding checks & helpers
export async function seedInitialDatabaseIfEmpty() {
  try {
    console.log('Verifying Firestore collection states...');

    // Seed Students if empty
    const studentsSnap = await getDocs(collection(db, 'students'));
    if (studentsSnap.empty) {
      console.log('Seeding default students...');
      for (const student of initialStudents) {
        await setDoc(doc(db, 'students', student.id), student);
      }
    }

    // Seed Batches if empty
    const batchesSnap = await getDocs(collection(db, 'batches'));
    if (batchesSnap.empty) {
      console.log('Seeding default batches...');
      for (const batch of initialBatches) {
        await setDoc(doc(db, 'batches', batch.id), batch);
      }
    }

    // Seed Transactions if empty
    const txSnap = await getDocs(collection(db, 'transactions'));
    if (txSnap.empty) {
      console.log('Seeding default transactions...');
      for (const tx of initialTransactions) {
        await setDoc(doc(db, 'transactions', tx.id), tx);
      }
    }

    // Seed Leave Requests if empty
    const leaveSnap = await getDocs(collection(db, 'leaveRequests'));
    if (leaveSnap.empty) {
      console.log('Seeding default leave requests...');
      for (const lv of initialLeaveRequests) {
        await setDoc(doc(db, 'leaveRequests', lv.id), lv);
      }
    }

    // Seed Chat Messages if empty
    const chatSnap = await getDocs(collection(db, 'chatMessages'));
    if (chatSnap.empty) {
      console.log('Seeding default chat messages...');
      for (const msg of initialChatMessages) {
        await setDoc(doc(db, 'chatMessages', msg.id), msg);
      }
    }

    // Seed Community Notices if empty
    const noticeSnap = await getDocs(collection(db, 'communityNotices'));
    if (noticeSnap.empty) {
      console.log('Seeding default community notices...');
      for (const notice of initialCommunityNotices) {
        await setDoc(doc(db, 'communityNotices', notice.id), notice);
      }
    }

    // Seed Revision Materials if empty
    const revSnap = await getDocs(collection(db, 'revisionMaterials'));
    if (revSnap.empty) {
      console.log('Seeding default revision materials...');
      for (const rev of initialRevisionMaterials) {
        await setDoc(doc(db, 'revisionMaterials', rev.id), rev);
      }
    }

    // Seed/Overwrite Curriculum to ensure FULL syllabus is loaded
    const curriculumSnap = await getDocs(collection(db, 'curriculum'));
    let totalChaptersInDB = 0;
    curriculumSnap.forEach((doc) => {
      const data = doc.data() as NCERTGrade;
      Object.values(data.subjects || {}).forEach((sub) => {
        totalChaptersInDB += sub.chapters?.length || 0;
      });
    });

    // If the database has no curriculum OR has the old partial/cached syllabus (e.g. less than 45 chapters in total),
    // we delete the old partial entries and overwrite with the full comprehensive syllabus.
    if (curriculumSnap.empty || totalChaptersInDB < 45) {
      console.log(`Detected partial/missing curriculum cache (${totalChaptersInDB} chapters). Seeding complete full syllabus for all grades...`);
      for (const [gradeName, gradeData] of Object.entries(preSeededNCERTData)) {
        await setDoc(doc(db, 'curriculum', gradeName), {
          id: gradeName,
          subjects: JSON.parse(JSON.stringify(gradeData.subjects)) // Deep clone/clean
        });
      }
      console.log('Successfully upgraded and loaded full syllabus cache for all grades.');
    }

    // Seed Initial Progress Notes if empty
    const progressSnap = await getDocs(collection(db, 'progressNotes'));
    if (progressSnap.empty) {
      console.log('Seeding default progress notes...');
      const initialProgressNotes = [
        {
          id: 'note-init-1',
          studentId: 's1',
          studentName: 'Aarav Mennis',
          teacherId: 't1',
          teacherName: 'Rajesh Kumar',
          note: 'Aarav is showing great focus in Place Value topics. Very fast with arithmetic calculations.',
          gaps: 'Tends to skip step-by-step verification of large subtraction exercises. Needs to practice written word sums.',
          timestamp: '2026-07-03 14:10:00',
          isSynced: true
        }
      ];
      for (const note of initialProgressNotes) {
        await setDoc(doc(db, 'progressNotes', note.id), note);
      }
    }

    // Seed Parent Syllabus Completions if empty
    const parentSyllabusSnap = await getDocs(collection(db, 'parentSyllabusCompletions'));
    if (parentSyllabusSnap.empty) {
      console.log('Seeding initial parent syllabus completions collection...');
      const initialParentSyllabus: ParentSyllabusDocument = {
        id: 's1_Class 4',
        studentId: 's1',
        studentName: 'Aarav Mennis',
        grade: 'Class 4',
        completedTopics: {
          'math4_ch1_t1': {
            topicId: 'math4_ch1_t1',
            chapterId: 'math4_ch1',
            subject: 'Mathematics',
            completed: true,
            completedAt: '7 Aug 2026',
            completedBy: 'Tom Mennis (Parent)'
          }
        },
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'parentSyllabusCompletions', initialParentSyllabus.id), initialParentSyllabus);
    }

    console.log('Database verification and seeding successfully completed.');
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
}

// Database Mutators
export async function saveParentSyllabusDocument(docData: ParentSyllabusDocument) {
  await setDoc(doc(db, 'parentSyllabusCompletions', docData.id), docData);
}
export async function saveStudent(student: Student) {
  await setDoc(doc(db, 'students', student.id), student);
}

export async function saveBatch(batch: Batch) {
  await setDoc(doc(db, 'batches', batch.id), batch);
}

export async function saveTransaction(tx: FeeTransaction) {
  await setDoc(doc(db, 'transactions', tx.id), tx);
}

export async function saveLeaveRequest(lv: LeaveRequest) {
  await setDoc(doc(db, 'leaveRequests', lv.id), lv);
}

export async function saveChatMessage(msg: ChatMessage) {
  await setDoc(doc(db, 'chatMessages', msg.id), msg);
}

export async function saveCommunityNotice(notice: CommunityNotice) {
  await setDoc(doc(db, 'communityNotices', notice.id), notice);
}

export async function saveRevisionMaterials(rev: RevisionMaterials) {
  await setDoc(doc(db, 'revisionMaterials', rev.id), rev);
}

export async function saveProgressNote(note: ProgressNote) {
  await setDoc(doc(db, 'progressNotes', note.id), note);
}

export async function saveCurriculumGrade(gradeName: string, gradeData: NCERTGrade) {
  await setDoc(doc(db, 'curriculum', gradeName), {
    id: gradeName,
    subjects: JSON.parse(JSON.stringify(gradeData.subjects))
  });
}

export async function forceResetCurriculumToDefault() {
  console.log('Forcing reset of curriculum to the complete, full syllabus for all grades in Firestore...');
  for (const [gradeName, gradeData] of Object.entries(preSeededNCERTData)) {
    await setDoc(doc(db, 'curriculum', gradeName), {
      id: gradeName,
      subjects: JSON.parse(JSON.stringify(gradeData.subjects))
    });
  }
}

export async function deleteStudentAndParentFromFirebase(studentId: string, parentId?: string) {
  try {
    await deleteDoc(doc(db, 'students', studentId));
    if (parentId) {
      await deleteDoc(doc(db, 'parents', parentId));
      await deleteDoc(doc(db, 'user_accounts', parentId));
    }
    console.log(`[Firestore] Removed student "${studentId}" and parent "${parentId || 'N/A'}"`);
  } catch (err) {
    console.error('Error deleting student and parent from Firestore:', err);
  }
}
