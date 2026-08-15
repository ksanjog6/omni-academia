import React, { useState, useEffect } from 'react';
import { 
  preSeededNCERTData, 
  NCERT_CLASSES, 
  NCERT_SUBJECTS 
} from './utils/ncertSeeder';
import { 
  initialStudents, 
  initialBatches, 
  initialTransactions, 
  initialLeaveRequests, 
  initialChatMessages, 
  initialCommunityNotices, 
  initialRevisionMaterials 
} from './mockData';
import { NCERTGrade, Student, Batch, FeeTransaction, LeaveRequest, ChatMessage, CommunityNotice, RevisionMaterials, ParentSyllabusDocument } from './types';
import TeacherDashboard from './components/TeacherDashboard';
import AdminDashboard from './components/AdminDashboard';
import ParentDashboard from './components/ParentDashboard';
import LandingPage from './components/LandingPage';
import AccountSettingsModal from './components/AccountSettingsModal';
import NetworkStatusBanner from './components/NetworkStatusBanner';
import Logo from './components/Logo';
import { 
  Users, BookOpen, ShieldCheck, Cpu, Monitor, Info, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, User, LogOut, Settings, Trash2, ShieldAlert
} from 'lucide-react';
import { 
  seedInitialDatabaseIfEmpty, 
  saveStudent, 
  saveBatch, 
  saveTransaction, 
  saveLeaveRequest, 
  saveChatMessage, 
  saveCommunityNotice, 
  saveRevisionMaterials, 
  saveProgressNote, 
  saveCurriculumGrade,
  saveParentSyllabusDocument,
  db
} from './utils/firebase';
import { androidDataWrapper } from './utils/androidDataWrapper';
import { collection, getDocs } from 'firebase/firestore';

export default function App() {
  const [activeRole, setActiveRole] = useState<'TEACHER' | 'ADMIN' | 'PARENT'>('TEACHER');
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: 'TEACHER' | 'ADMIN' | 'PARENT' }>({
    id: 'p-736716',
    name: 'Tom Mennis',
    email: 'tom.mennis@example.com',
    role: 'PARENT'
  });
  const [isDemoUser, setIsDemoUser] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'landing' | 'demo'>('landing');
  const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(false);

  // Check URL query parameters on load (e.g. ?mode=demo or ?mode=verify)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'demo') {
      setViewMode('demo');
    }
  }, []);

  // Global Core State Machines (raw state)
  const [curriculum, setCurriculumRaw] = useState<{ [grade: string]: NCERTGrade }>(preSeededNCERTData);
  const [students, setStudentsRaw] = useState<Student[]>(initialStudents);
  const [batches, setBatchesRaw] = useState<Batch[]>(initialBatches);
  const [transactions, setTransactionsRaw] = useState<FeeTransaction[]>(initialTransactions);
  const [leaveRequests, setLeaveRequestsRaw] = useState<LeaveRequest[]>(initialLeaveRequests);
  const [chatMessages, setChatMessagesRaw] = useState<ChatMessage[]>(initialChatMessages);
  const [communityNotices, setCommunityNoticesRaw] = useState<CommunityNotice[]>(initialCommunityNotices);
  const [revisionMaterials, setRevisionMaterialsRaw] = useState<RevisionMaterials[]>(initialRevisionMaterials);
  const [progressNotes, setProgressNotesRaw] = useState<any[]>([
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
  ]);
  const [parentSyllabusDocs, setParentSyllabusDocsRaw] = useState<ParentSyllabusDocument[]>([
    {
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
    }
  ]);

  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Load from Firebase on mount
  useEffect(() => {
    async function initAndFetch() {
      try {
        await seedInitialDatabaseIfEmpty();

        const studentsSnap = await getDocs(collection(db, 'students'));
        if (!studentsSnap.empty) {
          const loaded: Student[] = [];
          studentsSnap.forEach(doc => loaded.push(doc.data() as Student));
          setStudentsRaw(loaded);
          androidDataWrapper.saveLocalCache('students', loaded);
        }

        const batchesSnap = await getDocs(collection(db, 'batches'));
        if (!batchesSnap.empty) {
          const loaded: Batch[] = [];
          batchesSnap.forEach(doc => loaded.push(doc.data() as Batch));
          setBatchesRaw(loaded);
        }

        const txSnap = await getDocs(collection(db, 'transactions'));
        if (!txSnap.empty) {
          const loaded: FeeTransaction[] = [];
          txSnap.forEach(doc => loaded.push(doc.data() as FeeTransaction));
          setTransactionsRaw(loaded);
        }

        const leaveSnap = await getDocs(collection(db, 'leaveRequests'));
        if (!leaveSnap.empty) {
          const loaded: LeaveRequest[] = [];
          leaveSnap.forEach(doc => loaded.push(doc.data() as LeaveRequest));
          setLeaveRequestsRaw(loaded);
        }

        const chatSnap = await getDocs(collection(db, 'chatMessages'));
        if (!chatSnap.empty) {
          const loaded: ChatMessage[] = [];
          chatSnap.forEach(doc => loaded.push(doc.data() as ChatMessage));
          setChatMessagesRaw(loaded);
        }

        const noticeSnap = await getDocs(collection(db, 'communityNotices'));
        if (!noticeSnap.empty) {
          const loaded: CommunityNotice[] = [];
          noticeSnap.forEach(doc => loaded.push(doc.data() as CommunityNotice));
          setCommunityNoticesRaw(loaded);
        }

        const revSnap = await getDocs(collection(db, 'revisionMaterials'));
        if (!revSnap.empty) {
          const loaded: RevisionMaterials[] = [];
          revSnap.forEach(doc => loaded.push(doc.data() as RevisionMaterials));
          setRevisionMaterialsRaw(loaded);
        }

        const progressSnap = await getDocs(collection(db, 'progressNotes'));
        if (!progressSnap.empty) {
          const loaded: any[] = [];
          progressSnap.forEach(doc => loaded.push(doc.data()));
          setProgressNotesRaw(loaded);
        }

        const curriculumSnap = await getDocs(collection(db, 'curriculum'));
        if (!curriculumSnap.empty) {
          const loaded: { [grade: string]: NCERTGrade } = {};
          curriculumSnap.forEach(doc => {
            loaded[doc.id] = doc.data() as NCERTGrade;
          });
          setCurriculumRaw(loaded);
        }

        const parentSyllabusSnap = await getDocs(collection(db, 'parentSyllabusCompletions'));
        if (!parentSyllabusSnap.empty) {
          const loaded: ParentSyllabusDocument[] = [];
          parentSyllabusSnap.forEach(doc => loaded.push(doc.data() as ParentSyllabusDocument));
          setParentSyllabusDocsRaw(loaded);
        }
      } catch (err) {
        console.error('Error fetching from Firebase, attempting Android offline fallback:', err);
        const cachedStudents = androidDataWrapper.getLocalCache<Student[]>('students');
        if (cachedStudents && cachedStudents.length > 0) {
          setStudentsRaw(cachedStudents);
          console.log('[AndroidDataWrapper] Successfully hydrated data from offline local storage.');
        }
      } finally {
        setIsLoadingDb(false);
      }
    }

    initAndFetch();
  }, []);

  // Intercepting Wrapper Setters to auto-sync to Firestore
  const setStudents: React.Dispatch<React.SetStateAction<Student[]>> = (value) => {
    setStudentsRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(s => [s.id, s]));
      next.forEach(student => {
        const p = prevMap.get(student.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(student)) {
          saveStudent(student).catch(console.error);
        }
      });
      return next;
    });
  };

  const setCurriculum: React.Dispatch<React.SetStateAction<{ [grade: string]: NCERTGrade }>> = (value) => {
    setCurriculumRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      Object.entries(next).forEach(([gradeName, gradeData]) => {
        const p = prev[gradeName];
        if (!p || JSON.stringify(p) !== JSON.stringify(gradeData)) {
          saveCurriculumGrade(gradeName, gradeData as NCERTGrade).catch(console.error);
        }
      });
      return next;
    });
  };

  const setTransactions: React.Dispatch<React.SetStateAction<FeeTransaction[]>> = (value) => {
    setTransactionsRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(t => [t.id, t]));
      next.forEach(tx => {
        const p = prevMap.get(tx.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(tx)) {
          saveTransaction(tx).catch(console.error);
        }
      });
      return next;
    });
  };

  const setLeaveRequests: React.Dispatch<React.SetStateAction<LeaveRequest[]>> = (value) => {
    setLeaveRequestsRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(l => [l.id, l]));
      next.forEach(lv => {
        const p = prevMap.get(lv.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(lv)) {
          saveLeaveRequest(lv).catch(console.error);
        }
      });
      return next;
    });
  };

  const setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>> = (value) => {
    setChatMessagesRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(c => [c.id, c]));
      next.forEach(msg => {
        const p = prevMap.get(msg.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(msg)) {
          saveChatMessage(msg).catch(console.error);
        }
      });
      return next;
    });
  };

  const setCommunityNotices: React.Dispatch<React.SetStateAction<CommunityNotice[]>> = (value) => {
    setCommunityNoticesRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(c => [c.id, c]));
      next.forEach(notice => {
        const p = prevMap.get(notice.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(notice)) {
          saveCommunityNotice(notice).catch(console.error);
        }
      });
      return next;
    });
  };

  const setRevisionMaterials: React.Dispatch<React.SetStateAction<RevisionMaterials[]>> = (value) => {
    setRevisionMaterialsRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(r => [r.id, r]));
      next.forEach(rev => {
        const p = prevMap.get(rev.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(rev)) {
          saveRevisionMaterials(rev).catch(console.error);
        }
      });
      return next;
    });
  };

  const setProgressNotes: React.Dispatch<React.SetStateAction<any[]>> = (value) => {
    setProgressNotesRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(p => [p.id, p]));
      next.forEach(note => {
        const p = prevMap.get(note.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(note)) {
          saveProgressNote(note).catch(console.error);
        }
      });
      return next;
    });
  };

  const setParentSyllabusDocs: React.Dispatch<React.SetStateAction<ParentSyllabusDocument[]>> = (value) => {
    setParentSyllabusDocsRaw((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      const prevMap = new Map(prev.map(p => [p.id, p]));
      next.forEach(docData => {
        const p = prevMap.get(docData.id);
        if (!p || JSON.stringify(p) !== JSON.stringify(docData)) {
          saveParentSyllabusDocument(docData).catch(console.error);
        }
      });
      return next;
    });
  };

  // Offline Caching & Synchronization Queue
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [offlineQueue, setOfflineQueue] = useState<{ type: string; payload: any }[]>([]);

  // Simple Notification Toast State
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const addOfflineAction = (action: { type: string; payload: any }) => {
    setOfflineQueue(prev => [...prev, action]);
    androidDataWrapper.enqueueSyncItem({
      type: action.type as any,
      payload: action.payload
    });
  };

  const clearOfflineQueue = () => {
    setOfflineQueue([]);
    androidDataWrapper.clearSyncQueue();
  };

  if (isLoadingDb) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-slate-100 p-6">
        <div className="max-w-md w-full text-center space-y-6 flex flex-col items-center">
          <div className="animate-pulse flex flex-col items-center">
            <Logo size="xl" showText={true} light={true} className="flex-col text-center" />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-400 font-medium mt-4">
              Connecting to secure, permanent Firestore database...
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 text-indigo-400 text-xs font-mono font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
            INITIALIZING REPLICANT DATASETS
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full animate-pulse w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onAccessDemo={(role) => {
          const selectedRole = role || 'TEACHER';
          setActiveRole(selectedRole);
          setIsDemoUser(true);
          if (selectedRole === 'PARENT') {
            setCurrentUser({
              id: 'p-736716',
              name: 'Tom Mennis',
              email: 'tom.mennis@example.com',
              role: 'PARENT'
            });
          } else if (selectedRole === 'TEACHER') {
            setCurrentUser({
              id: 't-101',
              name: 'Dr. Rajesh Kumar',
              email: 'rajesh.kumar@gurukul.edu.in',
              role: 'TEACHER'
            });
          } else {
            setCurrentUser({
              id: 'a-001',
              name: 'Anjali Sharma',
              email: 'admin@gurukul.edu.in',
              role: 'ADMIN'
            });
          }
          setViewMode('demo');
        }}
        toast={triggerToast}
        onLoginSuccess={(user) => {
          const roleUpper = user.role.toUpperCase() as 'TEACHER' | 'ADMIN' | 'PARENT';
          setActiveRole(roleUpper);
          
          const systemDemoEmails = [
            'teacher@omni.edu',
            'parent@omni.edu',
            'admin@omni.edu',
            'admin@gurukul.edu.in',
            'rajesh.kumar@gurukul.edu.in',
            'tom.mennis@example.com'
          ];
          const isSystemDemo = systemDemoEmails.includes((user.email || '').toLowerCase().trim());

          setIsDemoUser(isSystemDemo);
          setCurrentUser({
            id: roleUpper === 'PARENT' ? `p-${user.email.replace(/[^a-zA-Z0-9]/g, '_')}` : user.email,
            name: user.name,
            email: user.email,
            role: roleUpper
          });
          setViewMode('demo');
        }}
        isOffline={isOffline}
        setIsOffline={setIsOffline}
        offlineQueue={offlineQueue}
        clearOfflineQueue={clearOfflineQueue}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased selection:bg-indigo-100">
      
      {/* Toast Alert Banner */}
      {notification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-xl border shadow-xl bg-white animate-bounce">
          {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
          {notification.type === 'info' && <Sparkles className="w-5 h-5 text-indigo-500" />}
          {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-500" />}
          <span className="text-xs font-bold text-slate-800">{notification.msg}</span>
        </div>
      )}

      {/* Main Top Navigation / Branding Header */}
      <header className="bg-white border-b border-slate-200 py-3.5 px-6 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setViewMode('landing');
                triggerToast('Returned to landing page', 'info');
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Landing Page</span>
            </button>
            <Logo showText={true} size="md" />
          </div>

          <div className="flex items-center gap-3">
            {/* Active Role Portal Badge & User Profile */}
            <div className="flex items-center gap-2.5 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200">
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider ${
                activeRole === 'TEACHER' 
                  ? 'bg-teal-100 text-teal-800 border border-teal-200' 
                  : activeRole === 'PARENT' 
                  ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                  : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
              }`}>
                {activeRole === 'TEACHER' && 'Teacher Workspace'}
                {activeRole === 'PARENT' && 'Parent Portal'}
                {activeRole === 'ADMIN' && 'Administrator Hub'}
              </span>
              {currentUser && (
                <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold border-l border-slate-300 pl-2.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>{currentUser.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">({currentUser.email})</span>
                </div>
              )}
            </div>

            {/* Account Settings & Data Privacy Trigger (Google Play Compliance) */}
            <button
              onClick={() => setIsAccountSettingsOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs hover:border-slate-400"
              title="Account Settings & Data Privacy"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
              <span>Account & Privacy</span>
            </button>

            <button
              onClick={() => {
                setViewMode('landing');
                triggerToast('Signed out of session', 'info');
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Sign out and return to landing page"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* Device Offline State & Resilience Banner */}
        <NetworkStatusBanner
          isOffline={isOffline}
          setIsOffline={setIsOffline}
          offlineQueue={offlineQueue}
          clearOfflineQueue={clearOfflineQueue}
          toast={triggerToast}
        />

        {/* Traditional Dual-Pane Desktop Portal View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Main Application Dashboard */}
          <div className="lg:col-span-12 w-full flex flex-col">
            {/* Application Canvas Card Container */}
            <div className="bg-slate-50 rounded-2xl overflow-hidden shadow-md border border-slate-200/80 h-[800px] flex flex-col relative">
              {activeRole === 'TEACHER' && (
                <TeacherDashboard
                  currentUser={currentUser}
                  isDemoUser={isDemoUser}
                  curriculum={curriculum}
                  setCurriculum={setCurriculum}
                  students={students}
                  setStudents={setStudents}
                  batches={batches}
                  progressNotes={progressNotes}
                  setProgressNotes={setProgressNotes}
                  revisionMaterials={revisionMaterials}
                  setRevisionMaterials={setRevisionMaterials}
                  communityNotices={communityNotices}
                  setCommunityNotices={setCommunityNotices}
                  parentSyllabusDocs={parentSyllabusDocs}
                  isOffline={isOffline}
                  addOfflineAction={addOfflineAction}
                  toast={triggerToast}
                />
              )}

              {activeRole === 'ADMIN' && (
                <AdminDashboard
                  currentUser={currentUser}
                  isDemoUser={isDemoUser}
                  students={students}
                  setStudents={setStudents}
                  transactions={transactions}
                  setTransactions={setTransactions}
                  leaveRequests={leaveRequests}
                  setLeaveRequests={setLeaveRequests}
                  curriculum={curriculum}
                  batches={batches}
                  communityNotices={communityNotices}
                  setCommunityNotices={setCommunityNotices}
                  toast={triggerToast}
                  onDeleteStudent={(sId, pId) => {
                    setProgressNotesRaw(prev => prev.filter(n => n.studentId !== sId));
                    setParentSyllabusDocsRaw(prev => prev.filter(d => d.studentId !== sId));
                  }}
                />
              )}

              {activeRole === 'PARENT' && (
                <ParentDashboard
                  currentUser={currentUser}
                  isDemoUser={isDemoUser}
                  students={students}
                  setStudents={setStudents}
                  batches={batches}
                  progressNotes={progressNotes}
                  revisionMaterials={revisionMaterials}
                  setRevisionMaterials={setRevisionMaterials}
                  chatMessages={chatMessages}
                  setChatMessages={setChatMessages}
                  communityNotices={communityNotices}
                  setCommunityNotices={setCommunityNotices}
                  curriculum={curriculum}
                  parentSyllabusDocs={parentSyllabusDocs}
                  setParentSyllabusDocs={setParentSyllabusDocs}
                  toast={triggerToast}
                />
              )}
            </div>
          </div>

        </div>

      </main>

      {/* Simple Footer */}
      <footer className="border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-400 bg-white">
        <p>&copy; 2026 OmniAcademia. Formulated on official NCERT academic directories.</p>
      </footer>

      {/* Account Settings & Self-Service Data Deletion Modal (Play Store Compliance) */}
      {currentUser && (
        <AccountSettingsModal
          isOpen={isAccountSettingsOpen}
          onClose={() => setIsAccountSettingsOpen(false)}
          currentUser={currentUser}
          onAccountDeleted={() => {
            setViewMode('landing');
            triggerToast('Your account and personal data have been permanently deleted.', 'info');
          }}
          toast={triggerToast}
        />
      )}

    </div>
  );
}
