import React, { useState } from 'react';
import { Student, Batch, AttendanceRecord, ProgressNote, RevisionMaterials, ChatMessage, CommunityNotice, NCERTGrade, ParentSyllabusDocument } from '../types';
import { 
  Users, BookOpen, Calendar, IndianRupee, MessageSquare, Sparkles, 
  Send, UserCheck, ShieldAlert, ChevronRight, AlertCircle, FileText, ArrowRight, HelpCircle,
  CheckCircle2, Clock, Search, Wand2, Loader2, Database, CheckSquare,
  Building, MapPin, GraduationCap, Plus, Edit3, X, User
} from 'lucide-react';
import MPHolidayCalendar from './MPHolidayCalendar';

interface ParentDashboardProps {
  currentUser?: { id: string; name: string; email: string; role?: string };
  isDemoUser?: boolean;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  batches: Batch[];
  progressNotes: ProgressNote[];
  revisionMaterials: RevisionMaterials[];
  setRevisionMaterials?: React.Dispatch<React.SetStateAction<RevisionMaterials[]>>;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  communityNotices: CommunityNotice[];
  setCommunityNotices: React.Dispatch<React.SetStateAction<CommunityNotice[]>>;
  curriculum: { [grade: string]: NCERTGrade };
  parentSyllabusDocs?: ParentSyllabusDocument[];
  setParentSyllabusDocs?: React.Dispatch<React.SetStateAction<ParentSyllabusDocument[]>>;
  toast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function ParentDashboard({
  currentUser,
  isDemoUser = true,
  students,
  setStudents,
  batches,
  progressNotes,
  revisionMaterials,
  setRevisionMaterials,
  chatMessages,
  setChatMessages,
  communityNotices,
  setCommunityNotices,
  curriculum,
  parentSyllabusDocs,
  setParentSyllabusDocs,
  toast,
}: ParentDashboardProps) {
  const currentParentId = currentUser?.id || 'p-736716';
  const currentParentName = currentUser?.name || 'Tom Mennis';
  const isRegisteredParent = !isDemoUser;

  // Toggle state to allow registered parent to include sample demo data if desired
  const [includeDemoData, setIncludeDemoData] = useState<boolean>(isDemoUser);

  const myDirectStudents = students.filter(s => 
    s.parentId === currentParentId || 
    (currentUser?.email && s.registeredBy === currentUser.email)
  );

  const parentStudents = (isDemoUser || includeDemoData)
    ? students
    : myDirectStudents;

  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return parentStudents.length > 0 ? parentStudents[0].id : 's1';
  });
  const [activeTab, setActiveTab] = useState<'academics' | 'financials' | 'chat' | 'circle' | 'revision' | 'calendar'>('academics');

  // Child Profile Setup Modal State for First Time Login & Editing
  const [showChildModal, setShowChildModal] = useState<boolean>(false);
  const [childFormName, setChildFormName] = useState<string>('');
  const [childFormGrade, setChildFormGrade] = useState<string>('Class 5');
  const [childFormSchool, setChildFormSchool] = useState<string>('');
  const [childFormCity, setChildFormCity] = useState<string>('');
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Auto open modal on first-time login if no direct student is configured or setup not completed
  React.useEffect(() => {
    const setupKey = `parent_setup_completed_${currentParentId}`;
    const hasCompletedSetup = localStorage.getItem(setupKey);
    const myDirectStudents = students.filter(s => s.parentId === currentParentId);

    if (!hasCompletedSetup && myDirectStudents.length === 0) {
      setShowChildModal(true);
      setEditingStudentId(null);
      setChildFormName('');
      setChildFormGrade('Class 5');
      setChildFormSchool('');
      setChildFormCity('');
    }
  }, [currentParentId, students]);

  // Keep selectedStudentId in sync if the list of students changes or selectedStudentId is invalid
  React.useEffect(() => {
    if (parentStudents.length > 0 && !parentStudents.some(s => s.id === selectedStudentId)) {
      setSelectedStudentId(parentStudents[0].id);
    }
  }, [students, parentStudents, selectedStudentId]);

  const handleOpenAddChild = () => {
    setEditingStudentId(null);
    setChildFormName('');
    setChildFormGrade('Class 5');
    setChildFormSchool('');
    setChildFormCity('');
    setFormError(null);
    setShowChildModal(true);
  };

  const handleOpenEditChild = (std: Student) => {
    setEditingStudentId(std.id);
    setChildFormName(std.name);
    setChildFormGrade(std.grade);
    setChildFormSchool(std.school || '');
    setChildFormCity(std.city || '');
    setFormError(null);
    setShowChildModal(true);
  };

  const handleSaveChildDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!childFormName.trim()) {
      setFormError('Please enter your child\'s full name.');
      return;
    }
    if (!childFormGrade) {
      setFormError('Please select your child\'s grade.');
      return;
    }
    if (!childFormSchool.trim()) {
      setFormError('Please enter your child\'s school name.');
      return;
    }
    if (!childFormCity.trim()) {
      setFormError('Please enter your city name.');
      return;
    }

    if (editingStudentId) {
      setStudents(prev => prev.map(s => {
        if (s.id === editingStudentId) {
          return {
            ...s,
            name: childFormName.trim(),
            grade: childFormGrade,
            school: childFormSchool.trim(),
            city: childFormCity.trim(),
          };
        }
        return s;
      }));
      toast(`Child details updated for ${childFormName.trim()}!`, 'success');
    } else {
      const newId = `s-${Date.now()}`;
      const newStudent: Student = {
        id: newId,
        name: childFormName.trim(),
        grade: childFormGrade,
        school: childFormSchool.trim(),
        city: childFormCity.trim(),
        parentId: currentParentId,
        batchId: `b-${childFormGrade.toLowerCase().replace(/\s+/g, '')}-ms`,
        invitationToken: `GURUKUL-${childFormGrade.replace('Class ', '')}-${childFormName.trim().toUpperCase().replace(/\s+/g, '')}`,
        baseFee: 12000,
        outstandingFees: 0,
        feeDiscountPercent: 0,
        attendanceHistory: {},
        parentFirstName: currentParentName.split(' ')[0] || 'Parent',
        parentLastName: currentParentName.split(' ')[1] || '',
      };
      setStudents(prev => [...prev, newStudent]);
      setSelectedStudentId(newId);
      toast(`Child profile created for ${childFormName.trim()} (${childFormGrade})! Welcome to Parent Portal.`, 'success');
    }

    localStorage.setItem(`parent_setup_completed_${currentParentId}`, 'true');
    setShowChildModal(false);
  };

  // Interactive self-serve revision viewer states
  const [activeRevisionId, setActiveRevisionId] = useState<string | null>('rev-pre-1');
  const [activeFlashcardIndex, setActiveFlashcardIndex] = useState<number>(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState<boolean>(false);
  const [quizScores, setQuizScores] = useState<{ [qIdx: number]: string }>({});

  // States for parent self-serve generator
  const [selectedGenSubject, setSelectedGenSubject] = useState<string>('');
  const [selectedGenChapterId, setSelectedGenChapterId] = useState<string>('');
  const [selectedGenTopicName, setSelectedGenTopicName] = useState<string>('');
  const [isGeneratingRevision, setIsGeneratingRevision] = useState<boolean>(false);

  // Direct chat input state
  const [newChatText, setNewChatText] = useState<string>('');

  // Community notices input state
  const [newNoticeText, setNewNoticeText] = useState<string>('');

  // Selected subject in syllabus tracker
  const [selectedSyllabusSubject, setSelectedSyllabusSubject] = useState<string | null>(null);
  const [syllabusSearchQuery, setSyllabusSearchQuery] = useState<string>('');
  const [syllabusStatusFilter, setSyllabusStatusFilter] = useState<'all' | 'teacher' | 'parent' | 'conflict' | 'completed' | 'pending'>('all');

  // Retrieve current student details
  const activeStudent = students.find(s => s.id === selectedStudentId) || parentStudents[0];

  // Active student document ID for parent syllabus in Firebase
  const activeStudentDocId = activeStudent ? `${activeStudent.id}_${activeStudent.grade}` : '';
  const currentParentDoc = parentSyllabusDocs?.find(d => d.id === activeStudentDocId);

  // Toggle parent completion in separate Firebase document
  const handleToggleParentTopic = (chapterId: string, topicId: string, currentParentStatus: boolean) => {
    if (!setParentSyllabusDocs || !activeStudent) return;

    const docId = `${activeStudent.id}_${activeStudent.grade}`;
    const existingDoc = parentSyllabusDocs?.find(d => d.id === docId) || {
      id: docId,
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      grade: activeStudent.grade,
      completedTopics: {},
      updatedAt: new Date().toISOString()
    };

    const newStatus = !currentParentStatus;
    const nowStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const updatedTopics = {
      ...existingDoc.completedTopics,
      [topicId]: {
        topicId,
        chapterId,
        subject: selectedSyllabusSubject || '',
        completed: newStatus,
        completedAt: newStatus ? nowStr : undefined,
        completedBy: newStatus ? `${activeStudent.parentFirstName || 'Tom'} ${activeStudent.parentLastName || 'Mennis'} (Parent)` : undefined
      }
    };

    const updatedDoc: ParentSyllabusDocument = {
      ...existingDoc,
      completedTopics: updatedTopics,
      updatedAt: new Date().toISOString()
    };

    setParentSyllabusDocs(prev => {
      const filtered = prev ? prev.filter(d => d.id !== docId) : [];
      return [...filtered, updatedDoc];
    });

    if (newStatus) {
      toast(`Marked topic covered! Stored in separate Firebase document: parentSyllabusCompletions/${docId}`, 'success');
    } else {
      toast('Parent topic completion unmarked in Firebase document.', 'info');
    }
  };

  if (!activeStudent) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-slate-800 bg-slate-50 p-8 text-center space-y-5">
        <div className="p-4 bg-lime-100 text-[#556b2f] rounded-2xl shadow-xs">
          <GraduationCap className="w-10 h-10" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Welcome to Parent Portal!</h3>
          <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
            Logged in as <strong className="text-slate-800">{currentParentName}</strong>. Please add your child's details (Name, Grade, School, City) to personalize your academic tracker.
          </p>
        </div>
        <button
          onClick={handleOpenAddChild}
          className="px-5 py-2.5 bg-[#556b2f] hover:bg-[#435525] text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Child Profile</span>
        </button>
      </div>
    );
  }

  // Find private feedback logs for active student
  const activeFeedback = progressNotes.filter(n => n.studentId === activeStudent.id);

  // Identify student's batch and educator
  const activeBatch = batches.find(b => b.id === activeStudent.batchId);
  const teacherName = activeBatch?.teacherId === 't1' ? 'Rajesh Kumar' : 'Sneha Patel';

  // Outstanding fee invoice structure
  const totalDeductions = (activeStudent.baseFee * activeStudent.feeDiscountPercent) / 100;
  const netTuition = activeStudent.baseFee - totalDeductions;

  // Filter messages exchanged with specific batch teacher
  const filteredChats = chatMessages.filter(
    (msg) => 
      (msg.senderId === currentParentId && (msg.receiverId === 't1' || msg.receiverId === 'teacher')) || 
      ((msg.senderId === 't1' || msg.senderId === 'teacher') && msg.receiverId === currentParentId) ||
      (currentParentId === 'p-736716' && (msg.senderId === 'p-736716' || msg.receiverId === 'p-736716'))
  );

  // Direct chat submit
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatText.trim()) return;

     const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      senderId: currentParentId,
      senderName: `${currentParentName} (Parent)`,
      senderRole: 'PARENT',
      receiverId: 't1', // Rajesh Kumar
      content: newChatText,
      timestamp: new Date().toISOString(),
    };

    setChatMessages(prev => [...prev, userMsg]);
    setNewChatText('');
    toast(`Message sent securely to ${teacherName}.`, 'success');

    // Simulate smart teacher automated fast reply after 2 seconds
    setTimeout(() => {
      const childName = activeStudent?.name ? activeStudent.name.split(' ')[0] : 'your child';
      const parentFirstName = currentParentName.split(' ')[0] || 'Parent';
      const teacherReply: ChatMessage = {
        id: `chat-${Date.now() + 1}`,
        senderId: 't1',
        senderName: `${teacherName} (Teacher)`,
        senderRole: 'TEACHER',
        receiverId: currentParentId,
        content: `Hello ${parentFirstName}. Received your message regarding ${childName}. I am checking our NCERT schedule and will clarify in detail shortly!`,
        timestamp: new Date().toISOString(),
      };
      setChatMessages(prev => [...prev, teacherReply]);
      toast(`New reply from ${teacherName}!`, 'info');
    }, 2500);
  };

  // Community Notice Board submit
  const handleSendNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeText.trim()) return;

    const childFirstName = activeStudent?.name ? activeStudent.name.split(' ')[0] : 'Child';
    const notice: CommunityNotice = {
      id: `notice-${Date.now()}`,
      senderName: `${currentParentName} (Parent of ${childFirstName})`,
      senderRole: 'PARENT',
      grade: activeStudent?.grade || 'Class 5',
      content: newNoticeText,
      timestamp: new Date().toISOString(),
    };

    setCommunityNotices(prev => [notice, ...prev]);
    setNewNoticeText('');
    toast('Notice broadcasts successfully to OmniAcademia Batch Forum!', 'success');
  };

  // Filter revision packages generated for student's exact grade level
  const filteredRevisions = revisionMaterials.filter(
    r => r.grade === activeStudent.grade
  );

  // Filter community posts matching the student's batch Class grade or broadcasted to All Parents
  const filteredNotices = communityNotices.filter(
    n => n.grade === activeStudent.grade || n.grade === 'All Parents' || n.grade === 'ALL' || n.grade === 'All' || n.grade.toLowerCase() === 'all parents'
  );

  // Simulated attendance calendar days (July 1st to July 7th, 2026)
  const calendarDays = [
    { date: '2026-07-01', label: '1 Jul' },
    { date: '2026-07-02', label: '2 Jul' },
    { date: '2026-07-03', label: '3 Jul' },
    { date: '2026-07-04', label: '4 Jul (Today)' },
    { date: '2026-07-05', label: '5 Jul' },
    { date: '2026-07-06', label: '6 Jul' },
    { date: '2026-07-07', label: '7 Jul' },
  ];

  // Grade curriculum tracker for syllabus (Completed vs Pending)
  const activeGradeData = curriculum[activeStudent.grade];
  const availableSubjects = activeGradeData ? Object.keys(activeGradeData.subjects) : [];
  const currentSyllabusSubject = selectedSyllabusSubject && availableSubjects.includes(selectedSyllabusSubject)
    ? selectedSyllabusSubject
    : (availableSubjects[0] || null);
  const activeSubjectData = currentSyllabusSubject ? activeGradeData?.subjects[currentSyllabusSubject] : null;

  // Helper to flexibly compare subject names (e.g. "Science/EVS" vs "Science" or "Mathematics" vs "Maths")
  const isSubjectMatch = (s1?: string, s2?: string) => {
    if (!s1 || !s2) return false;
    const norm1 = s1.toLowerCase().trim();
    const norm2 = s2.toLowerCase().trim();
    if (norm1 === norm2) return true;

    const clean1 = norm1.replace(/[^a-z0-9]/g, '');
    const clean2 = norm2.replace(/[^a-z0-9]/g, '');
    if (clean1 === clean2 || clean1.includes(clean2) || clean2.includes(clean1)) return true;

    const scienceKeywords = ['science', 'evs', 'environmental'];
    if (scienceKeywords.some(k => norm1.includes(k)) && scienceKeywords.some(k => norm2.includes(k))) return true;

    const mathKeywords = ['math', 'maths', 'mathematics'];
    if (mathKeywords.some(k => norm1.includes(k)) && mathKeywords.some(k => norm2.includes(k))) return true;

    const sstKeywords = ['sst', 'social', 'socialscience', 'socialstudies'];
    if (sstKeywords.some(k => norm1.includes(k)) && sstKeywords.some(k => norm2.includes(k))) return true;

    return false;
  };

  // Ensure activeRevisionId exists in filteredRevisions when student or revisions change
  React.useEffect(() => {
    if (filteredRevisions.length > 0) {
      const currentExists = filteredRevisions.some(r => r.id === activeRevisionId);
      if (!currentExists) {
        setActiveRevisionId(filteredRevisions[0].id);
        setActiveFlashcardIndex(0);
        setIsFlashcardFlipped(false);
      }
    }
  }, [selectedStudentId, filteredRevisions]);

  // Helper to open the revision portal for a given subject or currently browsing subject
  const handleOpenRevisionPortal = (targetSubject?: string) => {
    const subj = targetSubject || currentSyllabusSubject;
    setActiveTab('revision');

    if (subj) {
      const match = filteredRevisions.find(
        r => isSubjectMatch(r.subject, subj)
      );
      if (match) {
        setActiveRevisionId(match.id);
        setActiveFlashcardIndex(0);
        setIsFlashcardFlipped(false);
        setQuizScores({});
        return;
      }
    }

    if (filteredRevisions.length > 0) {
      setActiveRevisionId(filteredRevisions[0].id);
    } else {
      setActiveRevisionId(null);
    }
    setActiveFlashcardIndex(0);
    setIsFlashcardFlipped(false);
    setQuizScores({});
  };

  const handleSelectSyllabusSubject = (subName: string) => {
    setSelectedSyllabusSubject(subName);
    const match = filteredRevisions.find(
      r => isSubjectMatch(r.subject, subName)
    );
    if (match) {
      setActiveRevisionId(match.id);
      setActiveFlashcardIndex(0);
      setIsFlashcardFlipped(false);
      setQuizScores({});
    }
  };

  // Derived curriculum data for dynamic parent worksheet generator
  const effectiveGenSubject = selectedGenSubject && availableSubjects.includes(selectedGenSubject)
    ? selectedGenSubject
    : (currentSyllabusSubject || availableSubjects[0] || '');

  const genSubjectObj = activeGradeData?.subjects[effectiveGenSubject];
  const genChapters = genSubjectObj ? genSubjectObj.chapters : [];
  const selectedGenChapter = genChapters.find(c => c.id === selectedGenChapterId) || genChapters[0];
  const genTopics = selectedGenChapter ? selectedGenChapter.topics : [];

  const handleParentGenerateWorksheet = async () => {
    if (!selectedGenChapter) {
      toast('Please select a valid chapter first.', 'error');
      return;
    }

    const topicToUse = selectedGenTopicName || (selectedGenChapter.topics[0]?.name) || 'Chapter Core Concepts';
    const subjectToUse = effectiveGenSubject || 'General';

    setIsGeneratingRevision(true);
    toast(`Invoking AI Engine... Generating worksheet & flashcards for ${activeStudent.firstName || activeStudent.name} (${activeStudent.grade})`, 'info');

    try {
      const response = await fetch('/api/gemini/generate-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: activeStudent.grade,
          subject: subjectToUse,
          chapterTitle: selectedGenChapter.title,
          topicName: topicToUse
        }),
      });

      const result = await response.json();

      if (result.success || result.flashcards) {
        const materialId = `rev-${Date.now()}`;
        const newMaterial: RevisionMaterials = {
          id: materialId,
          chapterId: selectedGenChapter.id,
          chapterTitle: selectedGenChapter.title,
          topicName: topicToUse,
          grade: activeStudent.grade,
          subject: subjectToUse,
          flashcards: result.flashcards || [],
          questions: result.questions || [],
          generatedAt: new Date().toISOString(),
        };

        if (setRevisionMaterials) {
          setRevisionMaterials(prev => [newMaterial, ...prev]);
        }
        setActiveRevisionId(materialId);
        setActiveFlashcardIndex(0);
        setIsFlashcardFlipped(false);
        setQuizScores({});
        toast(`✨ Custom worksheet & flashcards generated for ${selectedGenChapter.title}!`, 'success');
      } else {
        throw new Error(result.error || 'Server returned invalid response');
      }
    } catch (err: any) {
      console.error(err);
      toast('Generation encountered an issue. Please try again.', 'error');
    } finally {
      setIsGeneratingRevision(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-slate-800 bg-slate-50">
      
      {/* Registered Parent Banner Bar */}
      {isRegisteredParent && (
        <div className="bg-slate-800 border-b border-slate-700 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white">Signed in as Registered Parent:</span>
            <span className="font-mono text-emerald-300">{currentParentName} ({currentUser?.email})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Portal View:</span>
            <button
              type="button"
              onClick={() => setIncludeDemoData(!includeDemoData)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                includeDemoData 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30' 
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
              }`}
            >
              {includeDemoData ? 'Showing Sample Demo Child (Click to Hide)' : 'Showing Registered Child Profile Only'}
            </button>
          </div>
        </div>
      )}

      {/* Header Block with Child Switcher and School/City Info */}
      <div className="bg-gradient-to-r from-[#556b2f] to-[#6b8e23] text-white pt-5 pb-4 px-5 shrink-0 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-lime-300" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-lime-100">
              Parent Portal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-[#435525] text-white font-bold px-2.5 py-1 rounded-full">
              {currentParentName}
            </span>
            <button
              onClick={handleOpenAddChild}
              className="text-[10px] bg-lime-400/20 hover:bg-lime-400/30 text-lime-100 border border-lime-300/40 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Child</span>
            </button>
          </div>
        </div>

        {/* Child Selector Tabs & School/City Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#435525]/50 p-2 rounded-xl border border-lime-500/20">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            <span className="text-[10px] font-bold text-lime-100 uppercase tracking-wider pl-1 shrink-0">Reviewing:</span>
            {parentStudents.map(std => (
              <button
                key={std.id}
                onClick={() => {
                  setSelectedStudentId(std.id);
                  const revisionsForChild = revisionMaterials.filter(r => r.grade === std.grade);
                  const match = revisionsForChild.find(
                    r => isSubjectMatch(r.subject, currentSyllabusSubject || undefined)
                  );
                  if (match) {
                    setActiveRevisionId(match.id);
                  } else if (revisionsForChild.length > 0) {
                    setActiveRevisionId(revisionsForChild[0].id);
                  } else {
                    setActiveRevisionId(null);
                  }
                  setActiveFlashcardIndex(0);
                  setIsFlashcardFlipped(false);
                  setQuizScores({});
                }}
                className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedStudentId === std.id 
                    ? 'bg-white text-slate-900 shadow-xs' 
                    : 'text-lime-100 hover:bg-[#435525]/75'
                }`}
              >
                {std.name} ({std.grade})
              </button>
            ))}
          </div>

          {activeStudent && (
            <div className="flex items-center justify-between gap-3 text-xs text-lime-100 border-t sm:border-t-0 sm:border-l border-lime-500/30 pt-1.5 sm:pt-0 sm:pl-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-lime-100 text-[11px]" title="School Name">
                  <Building className="w-3.5 h-3.5 text-lime-300" />
                  <span className="font-semibold">{activeStudent.school || 'School Not Set'}</span>
                </div>
                <div className="flex items-center gap-1 text-lime-100 text-[11px]" title="City">
                  <MapPin className="w-3.5 h-3.5 text-lime-300" />
                  <span className="font-semibold">{activeStudent.city || 'City Not Set'}</span>
                </div>
              </div>
              <button
                onClick={() => handleOpenEditChild(activeStudent)}
                className="text-[10px] bg-lime-300/20 hover:bg-lime-300/30 text-lime-200 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Internal Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-200 flex justify-around py-2.5 shrink-0">
        <button
          onClick={() => setActiveTab('academics')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'academics' ? 'text-[#556b2f] border-b-2 border-[#556b2f] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Tracker & AI</span>
        </button>
        <button
          onClick={() => setActiveTab('financials')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'financials' ? 'text-[#556b2f] border-b-2 border-[#556b2f] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Dues & Dates</span>
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'chat' ? 'text-[#556b2f] border-b-2 border-[#556b2f] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Direct Chat</span>
        </button>
        <button
          onClick={() => setActiveTab('circle')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'circle' ? 'text-[#556b2f] border-b-2 border-[#556b2f] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Class Forum</span>
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'calendar' ? 'text-[#556b2f] border-b-2 border-[#556b2f] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Holidays</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* ACADEMICS TRACKER & SELF-SERVE AI LEARNING */}
        {activeTab === 'academics' && (
          <div className="space-y-4">
            
            {/* Visual syllabus completion progress meter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">NCERT Syllabus Tracker</h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full self-start sm:self-auto">
                  Class {activeStudent.grade}
                </span>
              </div>

              {/* Subject Tabs */}
              {availableSubjects.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4 border-b border-slate-100 pb-2.5">
                  {availableSubjects.map((subName) => {
                    const isActive = subName === currentSyllabusSubject;
                    const subject = activeGradeData.subjects[subName];
                    let totalTopics = 0;
                    let completedTopics = 0;
                    subject.chapters.forEach(ch => {
                      totalTopics += ch.topics.length;
                      completedTopics += ch.topics.filter(t => t.isCompleted).length;
                    });
                    const overallPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

                    return (
                      <button
                        key={subName}
                        onClick={() => handleSelectSyllabusSubject(subName)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                          isActive 
                            ? 'bg-[#556b2f] text-white shadow-xs' 
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>{subName}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-mono ${
                          isActive ? 'bg-[#435525] text-lime-100' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {overallPct}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              
              {activeSubjectData ? (
                <div className="space-y-4">
                  
                  {/* Subject statistics cards */}
                  {(() => {
                    let totalTopicsCount = 0;
                    let teacherCompletedCount = 0;
                    let parentCompletedCount = 0;
                    let conflictCount = 0;

                    activeSubjectData.chapters.forEach(ch => {
                      totalTopicsCount += ch.topics.length;
                      ch.topics.forEach(t => {
                        const isTDone = t.isCompleted;
                        const isPDone = !!currentParentDoc?.completedTopics?.[t.id]?.completed;
                        if (isTDone) teacherCompletedCount++;
                        if (isPDone) parentCompletedCount++;
                        if ((isTDone && !isPDone) || (!isTDone && isPDone)) conflictCount++;
                      });
                    });

                    const subjectPct = totalTopicsCount > 0 ? Math.round((teacherCompletedCount / totalTopicsCount) * 100) : 0;

                    return (
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Teacher Verified</span>
                          <span className="text-xs font-black text-emerald-600 block">{teacherCompletedCount}</span>
                          <span className="text-[8px] text-slate-400 block">Class True Value</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Parent Marked</span>
                          <span className="text-xs font-black text-blue-600 block">{parentCompletedCount}</span>
                          <span className="text-[8px] text-slate-400 block">Firebase Doc</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Status Conflicts</span>
                          <span className="text-xs font-black text-amber-600 block">{conflictCount}</span>
                          <span className="text-[8px] text-slate-400 block">Diff from Teacher</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Class Coverage</span>
                          <span className="text-xs font-black text-slate-800 block">{subjectPct}%</span>
                          <span className="text-[8px] text-slate-400 block">Official Verified</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                    <div className="relative flex-1 w-full">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search topics..."
                        value={syllabusSearchQuery}
                        onChange={(e) => setSyllabusSearchQuery(e.target.value)}
                        className="w-full text-xs pl-8.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#556b2f] font-medium"
                      />
                    </div>
                    <div className="flex bg-slate-100 p-0.5 rounded-xl self-start sm:self-auto shrink-0 flex-wrap gap-0.5">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'teacher', label: 'Teacher Verified' },
                        { id: 'parent', label: 'Parent Marked' },
                        { id: 'conflict', label: 'Conflicts' },
                        { id: 'completed', label: 'Any Completed' },
                        { id: 'pending', label: 'Pending' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setSyllabusStatusFilter(f.id as any)}
                          className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                            syllabusStatusFilter === f.id
                              ? 'bg-white text-slate-800 shadow-3xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Syllabus Chapters List */}
                  <div className="space-y-3.5">
                    {activeSubjectData.chapters.map((ch) => {
                      // Filter topics inside this chapter based on search query and status filter
                      const filteredTopics = ch.topics.filter(t => {
                        const matchesSearch = t.name.toLowerCase().includes(syllabusSearchQuery.toLowerCase());
                        const isTeacherDone = t.isCompleted;
                        const isParentDone = !!currentParentDoc?.completedTopics?.[t.id]?.completed;
                        const hasConflict = (isTeacherDone && !isParentDone) || (!isTeacherDone && isParentDone);

                        let matchesStatus = true;
                        if (syllabusStatusFilter === 'teacher') matchesStatus = isTeacherDone;
                        else if (syllabusStatusFilter === 'parent') matchesStatus = isParentDone;
                        else if (syllabusStatusFilter === 'conflict') matchesStatus = hasConflict;
                        else if (syllabusStatusFilter === 'completed') matchesStatus = isTeacherDone || isParentDone;
                        else if (syllabusStatusFilter === 'pending') matchesStatus = !isTeacherDone && !isParentDone;

                        return matchesSearch && matchesStatus;
                      });

                      // Chapter completion calculations based on all topics
                      const completedCount = ch.topics.filter(t => t.isCompleted).length;
                      const totalCount = ch.topics.length;
                      const pct = Math.round((completedCount / totalCount) * 100);

                      // If search/status filter is active, and there are no matching topics, hide the chapter
                      if (filteredTopics.length === 0) {
                        return null;
                      }

                      return (
                        <div key={ch.id} className="p-3 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2.5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="bg-[#f0f4ea] text-[#556b2f] text-[9px] px-1.5 py-0.5 rounded-md font-mono">
                                Ch {ch.number}
                              </span>
                              <span>{ch.title}</span>
                            </div>
                            <span className="text-[10px] font-bold text-[#556b2f] bg-white border border-slate-100 px-2 py-0.5 rounded-lg self-start sm:self-auto shadow-3xs">
                              {completedCount} / {totalCount} Teacher Verified ({pct}%)
                            </span>
                          </div>
                          
                          <div className="w-full bg-slate-200/60 h-1 rounded-full overflow-hidden">
                            <div className="bg-[#556b2f] h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>

                          {/* Detailed Topics List */}
                          <div className="mt-2 divide-y divide-slate-100/40 bg-white rounded-xl border border-slate-100/60 overflow-hidden">
                            {filteredTopics.map((t) => {
                              const isTeacherDone = t.isCompleted;
                              const parentRec = currentParentDoc?.completedTopics?.[t.id];
                              const isParentDone = !!parentRec?.completed;
                              const hasConflict = (isTeacherDone && !isParentDone) || (!isTeacherDone && isParentDone);

                              return (
                                <div key={t.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/40 transition-colors">
                                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                    {isTeacherDone ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    ) : isParentDone ? (
                                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                    ) : (
                                      <div className="w-4 h-4 rounded-full border-2 border-slate-200 shrink-0 mt-0.5 flex items-center justify-center">
                                        <div className="w-1 h-1 rounded-full bg-slate-300" />
                                      </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <p className={`text-xs font-semibold ${isTeacherDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                          {t.name}
                                        </p>

                                        {/* Status badges */}
                                        {isTeacherDone && (
                                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[8px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                            🟢 Teacher Verified
                                          </span>
                                        )}
                                        {isParentDone && (
                                          <span className="bg-blue-100 text-blue-800 border border-blue-200 text-[8px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                            🟦 Parent Marked (Firebase)
                                          </span>
                                        )}
                                        {hasConflict && (
                                          <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[8px] font-bold px-1.5 py-0.5 rounded-md">
                                            ⚡ Status Conflict
                                          </span>
                                        )}
                                      </div>

                                      <div className="mt-1 space-y-0.5 text-[9.5px] text-slate-500">
                                        {isTeacherDone ? (
                                          <p className="text-emerald-700 flex items-center gap-1 font-sans">
                                            <Clock className="w-3 h-3 text-emerald-600 shrink-0" />
                                            <span>Class coverage verified by {t.completedBy || 'Rajesh Kumar'} {t.completedAt ? `on ${t.completedAt}` : ''} (Official True Value)</span>
                                          </p>
                                        ) : (
                                          <p className="text-slate-500 font-sans">
                                            Official class status: <strong className="text-amber-700 font-semibold">Pending Teacher Class Coverage</strong>
                                          </p>
                                        )}

                                        {isParentDone && (
                                          <p className="text-blue-700 font-sans flex items-center gap-1">
                                            <CheckSquare className="w-3 h-3 text-blue-600 shrink-0" />
                                            <span>Home study: Marked complete by {parentRec.completedBy || 'Parent'} {parentRec.completedAt ? `on ${parentRec.completedAt}` : ''} (Saved in doc: <code className="font-mono text-[9px] bg-blue-50 px-1 py-0.5 rounded text-blue-800">parentSyllabusCompletions/{activeStudentDocId}</code>)</span>
                                          </p>
                                        )}

                                        {hasConflict && !isTeacherDone && isParentDone && (
                                          <p className="text-amber-800 font-semibold font-sans bg-amber-50 p-1.5 rounded-lg border border-amber-200/60 mt-1">
                                            ℹ️ Note: Topic marked complete by parent in separate Firebase document, but Teacher Portal has not verified in class yet. Teacher Portal status remains official true value.
                                          </p>
                                        )}

                                        {hasConflict && isTeacherDone && !isParentDone && (
                                          <p className="text-slate-700 font-sans bg-slate-100 p-1.5 rounded-lg border border-slate-200/60 mt-1">
                                            ℹ️ Note: Teacher marked topic complete in class. Official class coverage set to True Value.
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Parent Toggle Checkbox / Button */}
                                  <div className="shrink-0 self-start sm:self-center">
                                    <label
                                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition-all border ${
                                        isParentDone
                                          ? 'bg-blue-600 text-white border-blue-700 shadow-2xs hover:bg-blue-700'
                                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isParentDone}
                                        onChange={() => handleToggleParentTopic(ch.id, t.id, isParentDone)}
                                        className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                                      />
                                      <span>{isParentDone ? 'Parent Marked ✓' : 'Mark Parent Complete'}</span>
                                    </label>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs">Syllabus indices details unseeded.</div>
              )}
            </div>

            {/* Quick access button to self-serve revision portal */}
            <button
              onClick={() => handleOpenRevisionPortal(currentSyllabusSubject || undefined)}
              className="w-full bg-gradient-to-r from-[#556b2f] to-[#6b8e23] hover:from-[#435525] hover:to-[#556b2f] text-white font-bold py-3 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-lime-200 animate-pulse" />
                <div className="text-left">
                  <span className="text-sm block font-medium">Self-Serve Revision Portal</span>
                  <span className="text-[10px] font-normal text-lime-200 block">
                    {currentSyllabusSubject 
                      ? `${currentSyllabusSubject} practice worksheets & flashcards` 
                      : 'Practice worksheets & flashcards'}
                  </span>
                </div>
              </div>
              <span className="text-xs bg-[#556b2f]/40 px-2 py-1 rounded-lg group-hover:translate-x-1 transition-transform font-bold flex items-center gap-1">
                <span>Open {currentSyllabusSubject ? currentSyllabusSubject : ''} Portal</span> →
              </span>
            </button>

            {/* Academic Areas identified for improvement / Private notes */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-500" /> Focus & Improvement Areas
              </h3>

              <div className="space-y-2">
                {activeFeedback.map((fb) => (
                  <div key={fb.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-[#556b2f]">Educator: {fb.teacherName}</span>
                      <span className="text-[9px] text-slate-400 font-mono">{fb.timestamp}</span>
                    </div>

                    <p className="text-xs text-slate-700 font-medium">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Progress Observation</span>
                      {fb.note}
                    </p>

                    {fb.gaps && (
                      <div className="bg-rose-50 border border-rose-100/60 p-2.5 rounded-lg text-xs text-rose-950 flex gap-2 items-start">
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-[10px] text-rose-800 block uppercase tracking-wider">Identified Academic Gap</strong>
                          {fb.gaps}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {activeFeedback.length === 0 && (
                  <div className="text-center py-4 text-slate-400 text-xs italic">
                    No academic improvement flags logged. Aarav & Ananya are performing up to pace!
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* SELF-SERVE STUDY MATERIALS REVISION PORTAL */}
        {activeTab === 'revision' && (
          <div className="space-y-4">
            <button
              onClick={() => setActiveTab('academics')}
              className="flex items-center gap-1.5 text-xs text-[#556b2f] font-bold hover:text-[#435525] transition-all bg-white py-2 px-3 rounded-xl border border-slate-100 shadow-xs cursor-pointer"
            >
              ← Back to Tracker & AI
            </button>

            {/* Interactive Subject & Chapter Selection Generator Card */}
            <div className="bg-gradient-to-br from-[#f8fbf5] to-white p-4 rounded-2xl border border-lime-200/90 shadow-sm space-y-3.5">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[#556b2f] uppercase tracking-wider flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4 text-[#556b2f]" /> Generate Custom Topic Worksheet
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Select a subject, chapter, and topic from {activeStudent.firstName || activeStudent.name}'s NCERT curriculum to generate fresh worksheets & flashcards on demand.
                  </p>
                </div>
                <span className="text-[10px] font-mono bg-lime-100 text-[#556b2f] font-bold px-2 py-0.5 rounded-full border border-lime-200 shrink-0">
                  {activeStudent.grade}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {/* 1. Subject Selector */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">1. Subject</label>
                  <select
                    value={effectiveGenSubject}
                    onChange={(e) => {
                      const newSub = e.target.value;
                      setSelectedGenSubject(newSub);
                      const subjObj = activeGradeData?.subjects[newSub];
                      if (subjObj && subjObj.chapters.length > 0) {
                        setSelectedGenChapterId(subjObj.chapters[0].id);
                        setSelectedGenTopicName(subjObj.chapters[0].topics[0]?.name || 'Chapter Core Concepts');
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#556b2f]"
                  >
                    {availableSubjects.map(subName => (
                      <option key={subName} value={subName}>{subName}</option>
                    ))}
                  </select>
                </div>

                {/* 2. Chapter Selector */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">2. NCERT Chapter</label>
                  <select
                    value={selectedGenChapterId || (genChapters[0]?.id || '')}
                    onChange={(e) => {
                      const chId = e.target.value;
                      setSelectedGenChapterId(chId);
                      const ch = genChapters.find(c => c.id === chId);
                      if (ch) {
                        setSelectedGenTopicName(ch.topics[0]?.name || 'Chapter Core Concepts');
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#556b2f]"
                  >
                    {genChapters.map(ch => (
                      <option key={ch.id} value={ch.id}>
                        Ch {ch.number}: {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Topic Selector */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">3. Topic / Focus</label>
                  {genTopics.length > 0 ? (
                    <select
                      value={selectedGenTopicName || (genTopics[0]?.name || '')}
                      onChange={(e) => setSelectedGenTopicName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#556b2f]"
                    >
                      {genTopics.map(t => (
                        <option key={t.id} value={t.name}>{t.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={selectedGenTopicName || 'Core Chapter Concepts'}
                      onChange={(e) => setSelectedGenTopicName(e.target.value)}
                      placeholder="Enter topic name"
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#556b2f]"
                    />
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-lime-100/80">
                <div className="text-[10px] text-slate-500 font-medium truncate max-w-xs">
                  {selectedGenChapter ? (
                    <span>Selected: <strong className="text-[#556b2f]">{effectiveGenSubject}</strong> → Ch {selectedGenChapter.number}: {selectedGenChapter.title}</span>
                  ) : (
                    <span>Choose a chapter to generate</span>
                  )}
                </div>

                <button
                  onClick={handleParentGenerateWorksheet}
                  disabled={isGeneratingRevision || !selectedGenChapter}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-2 shadow-xs cursor-pointer shrink-0 ${
                    isGeneratingRevision 
                      ? 'bg-slate-400 cursor-not-allowed' 
                      : 'bg-[#556b2f] hover:bg-[#435525] active:scale-[0.98]'
                  }`}
                >
                  {isGeneratingRevision ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-200" />
                      <span>Generating AI Worksheet...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-lime-200" />
                      <span>Generate AI Worksheet</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3.5">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#556b2f]" /> Published Revision Worksheets & Flashcards
                </h3>
                <p className="text-[10px] text-slate-400">Download & test practice worksheets for {activeStudent.firstName || activeStudent.name}</p>
              </div>

              {/* Revision selection pills with Subject tags */}
              {filteredRevisions.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                    {filteredRevisions.map(rev => (
                      <button
                        key={rev.id}
                        onClick={() => {
                          setActiveRevisionId(rev.id);
                          if (rev.subject) {
                            setSelectedSyllabusSubject(rev.subject);
                            setSelectedGenSubject(rev.subject);
                          }
                          setActiveFlashcardIndex(0);
                          setIsFlashcardFlipped(false);
                          setQuizScores({});
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-xl border whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                          activeRevisionId === rev.id
                            ? 'bg-[#556b2f] text-white border-[#556b2f] shadow-xs'
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                        }`}
                      >
                        <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                          activeRevisionId === rev.id ? 'bg-[#435525] text-lime-100' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {rev.subject || 'General'}
                        </span>
                        <span>{rev.topicName}</span>
                      </button>
                    ))}
                  </div>

                  {/* Active revision viewer */}
                  {(() => {
                    const activeRevision = filteredRevisions.find(r => r.id === activeRevisionId);
                    if (!activeRevision) return null;

                    return (
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-3.5">
                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold bg-[#f0f4ea] text-[#556b2f] px-2 py-0.5 rounded-md text-[9px] uppercase font-sans">
                              {activeRevision.subject || 'General'}
                            </span>
                            <span>Ch: {activeRevision.chapterTitle}</span>
                          </div>
                          <span className="text-slate-400">Unit Study</span>
                        </div>

                        {/* Interactive Flashcard widget */}
                        {activeRevision.flashcards && activeRevision.flashcards.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Revision Flashcard ({activeFlashcardIndex + 1}/{activeRevision.flashcards.length})</span>
                            
                            {/* Flashcard Frame */}
                            <div 
                              onClick={() => setIsFlashcardFlipped(!isFlashcardFlipped)}
                              className={`h-24 bg-white border border-lime-100/70 rounded-xl p-4 flex items-center justify-center text-center cursor-pointer select-none transition-all duration-300 relative ${
                                isFlashcardFlipped ? 'shadow-inner border-lime-300 bg-lime-50/20' : 'shadow-xs hover:border-lime-300'
                              }`}
                            >
                              <div className="text-xs font-medium text-slate-700 px-2">
                                {isFlashcardFlipped 
                                  ? activeRevision.flashcards[activeFlashcardIndex].back 
                                  : activeRevision.flashcards[activeFlashcardIndex].front
                                }
                              </div>
                              <span className="absolute bottom-1.5 right-2 text-[8px] font-bold text-[#556b2f] uppercase tracking-widest">
                                {isFlashcardFlipped ? 'Tap to view question' : 'Tap to flip answer'}
                              </span>
                            </div>

                            {/* Flashcard controls */}
                            <div className="flex justify-between items-center">
                              <button
                                disabled={activeFlashcardIndex === 0}
                                onClick={() => {
                                  setActiveFlashcardIndex(prev => prev - 1);
                                  setIsFlashcardFlipped(false);
                                }}
                                className="text-[10px] font-bold text-[#556b2f] disabled:opacity-40"
                              >
                                Previous
                              </button>
                              <button
                                disabled={activeFlashcardIndex === activeRevision.flashcards.length - 1}
                                onClick={() => {
                                  setActiveFlashcardIndex(prev => prev + 1);
                                  setIsFlashcardFlipped(false);
                                }}
                                className="text-[10px] font-bold text-[#556b2f] disabled:opacity-40"
                              >
                                Next Card
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Interactive Worksheet Questions */}
                        {activeRevision.questions && activeRevision.questions.length > 0 && (
                          <div className="space-y-3 pt-2 border-t border-slate-100">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Interactive Worksheet Quiz</span>
                            
                            <div className="space-y-3">
                              {activeRevision.questions.map((q, qIdx) => {
                                const selectedOpt = quizScores[qIdx];
                                const isCorrect = selectedOpt === q.answer;

                                return (
                                  <div key={qIdx} className="bg-white p-3 rounded-xl border border-slate-100 space-y-2">
                                    <div className="text-xs font-semibold text-slate-800">{qIdx + 1}. {q.question}</div>
                                    
                                    <div className="grid grid-cols-2 gap-1.5">
                                      {q.options?.map((opt, oIdx) => (
                                        <button
                                          key={oIdx}
                                          onClick={() => setQuizScores(prev => ({ ...prev, [qIdx]: opt }))}
                                          className={`p-2 text-[10px] rounded-lg border text-left transition-all ${
                                            selectedOpt === opt 
                                              ? opt === q.answer 
                                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold'
                                                : 'bg-rose-50 border-rose-300 text-rose-800'
                                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      ))}
                                    </div>

                                    {selectedOpt && (
                                      <div className={`text-[9px] font-bold ${isCorrect ? 'text-emerald-600' : 'text-slate-400'}`}>
                                        {isCorrect ? '✓ Correct Answer!' : `Incorrect choice. Try another.`}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                  No revision packets published yet by Teacher for Class {activeStudent.grade}.
                </div>
              )}
            </div>

          </div>
        )}

        {/* ATTENDANCE CALENDAR & FEES INVOICE */}
        {activeTab === 'financials' && (
          <div className="space-y-4">
            
            {/* Outstanding balance breakdown card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Official Tuition Ledger Invoice</span>
              
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-base font-extrabold text-slate-800">OmniAcademia Outstanding Fees</h4>
                  <p className="text-[10px] text-slate-400">Class {activeStudent.grade} Annual Tuition</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-rose-600">₹{activeStudent.outstandingFees}</div>
                  <span className="text-[8px] bg-rose-50 border border-rose-100 font-extrabold text-rose-700 px-2 py-0.5 rounded-full uppercase tracking-wider block mt-1">
                    Deficit Pending
                  </span>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>Base Tuition Fee:</span>
                  <span>₹{activeStudent.baseFee}</span>
                </div>
                {activeStudent.feeDiscountPercent > 0 && (
                  <div className="flex justify-between text-[#556b2f] font-semibold">
                    <span>Merit Scholarship ({activeStudent.feeDiscountPercent}%):</span>
                    <span>- ₹{totalDeductions}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 border-t border-slate-100 pt-1.5">
                  <span>Net Fee Assessed:</span>
                  <span>₹{netTuition}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Paid Offline Receipts:</span>
                  <span>- ₹{netTuition - activeStudent.outstandingFees}</span>
                </div>
                <div className="flex justify-between text-rose-600 font-extrabold border-t border-slate-100 pt-1.5">
                  <span>Outstanding Deficit:</span>
                  <span>₹{activeStudent.outstandingFees}</span>
                </div>
              </div>

              {activeStudent.outstandingFees > 0 ? (
                <button
                  type="button"
                  onClick={() => toast("Payment gateway integration is coming soon! Our backend engineering team is currently building the Razorpay secure API flow.", "info")}
                  className="w-full py-2.5 px-4 bg-[#556b2f] hover:bg-[#435525] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  Pay Outstanding Fee (₹{activeStudent.outstandingFees})
                </button>
              ) : (
                <div className="w-full py-2.5 px-4 bg-emerald-50 border border-emerald-150 text-emerald-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  All Dues Paid in Full &bull; Thank You!
                </div>
              )}
            </div>

            {/* Attendance Calendar Grid */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance Log Calendar</h3>
                <p className="text-[10px] text-slate-400">Green represents Present, Red shows Absentee days</p>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day) => {
                  const status = activeStudent.attendanceHistory[day.date];
                  let bgClass = 'bg-slate-50 text-slate-400';
                  let borderClass = 'border-slate-100';

                  if (status === 'Present') {
                    bgClass = 'bg-emerald-500 text-white font-bold';
                    borderClass = 'border-emerald-600';
                  } else if (status === 'Absent') {
                    bgClass = 'bg-rose-500 text-white font-bold';
                    borderClass = 'border-rose-600';
                  } else if (status === 'Late') {
                    bgClass = 'bg-amber-400 text-slate-900 font-bold';
                    borderClass = 'border-amber-500';
                  }

                  return (
                    <div 
                      key={day.date} 
                      className={`p-1.5 border rounded-xl text-center flex flex-col justify-between h-14 ${bgClass} ${borderClass}`}
                    >
                      <span className="text-[9px] block uppercase opacity-80">{day.label.split(' ')[0]}</span>
                      <span className="text-xs font-black">{day.label.split(' ')[1] || 'T'}</span>
                      <span className="text-[8px] block opacity-90">{status || 'No Log'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* PRIVATE TEACHER DIRECT CHAT */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[480px]">
            {/* Educator profile header */}
            <div className="p-3 border-b border-slate-100 bg-slate-50 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  RK
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{teacherName}</h4>
                  <span className="text-[9px] text-slate-400">Batch Teacher &bull; CBSE Coordinator</span>
                </div>
              </div>
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            </div>

            {/* Chat Stream Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
              {filteredChats.map((msg) => {
                const isMe = msg.senderId === 'p-736716';
                return (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <span className="text-[9px] text-slate-400 font-semibold mb-0.5">{msg.senderName.split(' ')[0]}</span>
                    <div className={`p-2.5 rounded-2xl text-xs ${
                      isMe ? 'bg-[#556b2f] text-white rounded-tr-none shadow-xs' : 'bg-slate-100 text-slate-800 rounded-tl-none border'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message input form */}
            <form onSubmit={handleSendChatMessage} className="p-2 border-t border-slate-100 flex gap-2">
              <input
                type="text"
                placeholder={`Type private reply to Rajesh Sir...`}
                value={newChatText}
                onChange={(e) => setNewChatText(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 text-xs rounded-xl px-3 focus:outline-none focus:ring-1 focus:ring-[#556b2f]"
              />
              <button
                type="submit"
                className="p-2 bg-[#556b2f] text-white rounded-xl hover:bg-[#435525]"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* COMMUNITY NOTICE BOARD & CIRCLE */}
        {activeTab === 'circle' && (
          <div className="space-y-4">
            
            {/* Informational banner reminding users that contact details are isolated/hidden for privacy */}
            <div className="bg-amber-50 border border-amber-100 p-3 rounded-2xl text-xs text-amber-900 flex gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Encrypted Community Circle Active</strong>
                OmniAcademia shields phone numbers & emails. Connect safely with parents in the same batch class without exposing contact coordinates.
              </div>
            </div>

            {/* Notice Board stream */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">OmniAcademia Notice & Parent Circle Board</h3>

              <div className="space-y-3.5">
                {filteredNotices.map((not) => {
                  const isOfficial = not.senderRole === 'ADMIN' || not.senderRole === 'TEACHER';
                  const isAllParents = not.grade === 'All Parents' || not.grade === 'All' || not.grade === 'ALL' || not.grade.toLowerCase() === 'all parents';
                  return (
                    <div 
                      key={not.id} 
                      className={`p-3 rounded-xl border ${
                        isOfficial ? 'bg-[#f0f4ea] border-lime-200 text-slate-900' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-bold flex items-center gap-1.5 ${isOfficial ? 'text-[#556b2f]' : 'text-slate-700'}`}>
                          {not.senderName}
                          {isOfficial && (
                            <span className="bg-lime-200 text-[#3f5221] text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase">
                              Official
                            </span>
                          )}
                        </span>
                        <span className="text-[9px] font-semibold text-slate-500">
                          {isAllParents ? '📢 All Parents (Broadcast)' : `${not.grade} Batch`}
                        </span>
                      </div>
                      <p className="text-xs mt-1">{not.content}</p>
                    </div>
                  );
                })}

                {filteredNotices.length === 0 && (
                   <div className="text-center py-6 text-slate-400 text-xs">No notices shared in this batch.</div>
                )}
              </div>

              {/* Notice form */}
              <form onSubmit={handleSendNotice} className="border-t border-slate-100 pt-3 flex gap-2">
                <input
                  type="text"
                  placeholder={`Post community query inside ${activeStudent.grade} circle...`}
                  value={newNoticeText}
                  onChange={(e) => setNewNoticeText(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 text-xs rounded-xl px-3 focus:outline-none focus:ring-1 focus:ring-[#556b2f]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all"
                >
                  Post
                </button>
              </form>
            </div>

          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="animate-in fade-in duration-250">
            <MPHolidayCalendar primaryColor="#556b2f" hoverColor="#435525" />
          </div>
        )}

      </div>

      {/* Child Profile Setup / Onboarding Modal */}
      {showChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden p-6 space-y-5">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-lime-100 text-[#556b2f] rounded-xl font-bold">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingStudentId ? 'Edit Child Profile' : 'First-Time Login Setup'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingStudentId
                      ? 'Update your child\'s school, grade, and location details.'
                      : 'Please add your child\'s details (Name, Grade, School, and City) to personalize your Parent Portal.'}
                  </p>
                </div>
              </div>
              {parentStudents.length > 0 && (
                <button
                  onClick={() => setShowChildModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs font-medium rounded-xl border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveChildDetails} className="space-y-4">
              {/* Child Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Child's Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={childFormName}
                    onChange={(e) => setChildFormName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#556b2f] focus:ring-1 focus:ring-[#556b2f] bg-slate-50 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* Grade / Class Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Grade / Class <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={childFormGrade}
                    onChange={(e) => setChildFormGrade(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#556b2f] focus:ring-1 focus:ring-[#556b2f] bg-slate-50 focus:bg-white transition-all font-medium"
                  >
                    {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* School Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  School Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={childFormSchool}
                    onChange={(e) => setChildFormSchool(e.target.value)}
                    placeholder="e.g. St. Joseph's Convent School"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#556b2f] focus:ring-1 focus:ring-[#556b2f] bg-slate-50 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={childFormCity}
                    onChange={(e) => setChildFormCity(e.target.value)}
                    placeholder="e.g. Indore / Bhopal / Gwalior"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#556b2f] focus:ring-1 focus:ring-[#556b2f] bg-slate-50 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                {parentStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowChildModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#556b2f] hover:bg-[#435525] text-white text-xs font-bold shadow-md shadow-[#556b2f]/20 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingStudentId ? 'Update Child Profile' : 'Save & Continue'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
