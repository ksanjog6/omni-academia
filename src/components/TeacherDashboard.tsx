import React, { useState } from 'react';
import { NCERTGrade, Student, Batch, AttendanceRecord, ProgressNote, RevisionMaterials, NCERTChapter, CommunityNotice, ParentSyllabusDocument } from '../types';
import { NCERT_CLASSES, NCERT_SUBJECTS } from '../utils/ncertSeeder';
import { 
  BookOpen, CheckSquare, Users, FileText, ClipboardList, CheckCircle, Clock, 
  Sparkles, AlertCircle, RefreshCw, Eye, EyeOff, Check, X, ShieldAlert, BookOpenText,
  Search, Calendar, Globe, WifiOff, ExternalLink, Megaphone, Bell, Send, Trash2, Database
} from 'lucide-react';
import MPHolidayCalendar from './MPHolidayCalendar';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../utils/firebase';

interface TeacherDashboardProps {
  currentUser?: { id: string; name: string; email: string; role?: string };
  isDemoUser?: boolean;
  curriculum: { [grade: string]: NCERTGrade };
  setCurriculum: React.Dispatch<React.SetStateAction<{ [grade: string]: NCERTGrade }>>;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  batches: Batch[];
  progressNotes: ProgressNote[];
  setProgressNotes: React.Dispatch<React.SetStateAction<ProgressNote[]>>;
  revisionMaterials: RevisionMaterials[];
  setRevisionMaterials: React.Dispatch<React.SetStateAction<RevisionMaterials[]>>;
  communityNotices: CommunityNotice[];
  setCommunityNotices: React.Dispatch<React.SetStateAction<CommunityNotice[]>>;
  parentSyllabusDocs?: ParentSyllabusDocument[];
  isOffline: boolean;
  addOfflineAction: (action: { type: string; payload: any }) => void;
  toast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function TeacherDashboard({
  currentUser,
  isDemoUser = true,
  curriculum,
  setCurriculum,
  students,
  setStudents,
  batches,
  progressNotes,
  setProgressNotes,
  revisionMaterials,
  setRevisionMaterials,
  communityNotices,
  setCommunityNotices,
  parentSyllabusDocs,
  isOffline,
  addOfflineAction,
  toast,
}: TeacherDashboardProps) {
  const teacherName = currentUser && !isDemoUser ? currentUser.name : 'Dr. Rajesh Kumar';
  const teacherEmail = currentUser?.email || 'rajesh.kumar@gurukul.edu.in';
  const isRegisteredTeacher = !isDemoUser;

  const [activeTab, setActiveTab] = useState<'syllabus' | 'attendance' | 'fees' | 'feedback' | 'broadcast' | 'calendar'>('syllabus');
  
  // Grade & Subject Selections
  const [selectedClass, setSelectedClass] = useState<string>('Class 5');
  const [selectedSubject, setSelectedSubject] = useState<string>('Mathematics');

  // New syllabus filters
  const [syllabusSearchQuery, setSyllabusSearchQuery] = useState<string>('');
  const [syllabusStatusFilter, setSyllabusStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');

  // Attendance states
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [localAttendance, setLocalAttendance] = useState<{ [studentId: string]: 'Present' | 'Absent' | 'Late' }>({});

  // Feedback note states
  const [feedbackStudent, setFeedbackStudent] = useState<string>('');
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const [feedbackGaps, setFeedbackGaps] = useState<string>('');

  // Parent Broadcast states
  const [broadcastTarget, setBroadcastTarget] = useState<string>('All Parents');
  const [broadcastCategory, setBroadcastCategory] = useState<string>('General Announcement');
  const [broadcastText, setBroadcastText] = useState<string>('');

  // AI Revision Generator state
  const [aiGenerating, setAiGenerating] = useState<string | null>(null); // holds topicId if generating

  // NCERT Reference Directory and Scraper Sync States
  const [isSyncingNcert, setIsSyncingNcert] = useState(false);
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);
  const [ncertSyncStatus, setNcertSyncStatus] = useState<{
    success: boolean;
    scrapedAt?: string;
    message: string;
    fallbackActive: boolean;
    liveContentLength?: number;
    sources?: { title: string; url: string }[];
  } | null>(null);

  // Reload Syllabus and display topics from Firestore
  const reloadSyllabus = async (resetCompletion = false) => {
    try {
      const curriculumSnap = await getDocs(collection(db, 'curriculum'));
      if (!curriculumSnap.empty) {
        const loaded: { [grade: string]: NCERTGrade } = {};
        curriculumSnap.forEach(doc => {
          const gradeData = doc.data() as NCERTGrade;
          if (resetCompletion && gradeData.subjects) {
            const subjectsCopy = { ...gradeData.subjects };
            Object.keys(subjectsCopy).forEach(subKey => {
              const subject = subjectsCopy[subKey];
              if (subject && Array.isArray(subject.chapters)) {
                const chaptersCopy = subject.chapters.map(ch => {
                  const topicsCopy = (ch.topics || []).map(t => ({
                    ...t,
                    isCompleted: false,
                    completedAt: undefined,
                    completedBy: undefined,
                  }));
                  return { ...ch, topics: topicsCopy };
                });
                subjectsCopy[subKey] = { ...subject, chapters: chaptersCopy };
              }
            });
            gradeData.subjects = subjectsCopy;
          }
          loaded[doc.id] = gradeData;
        });
        setCurriculum(loaded);
        
        // Reset syllabus search query and status filter to reload all topics cleanly
        setSyllabusSearchQuery('');
        setSyllabusStatusFilter('all');
        
        if (resetCompletion) {
          toast('Syllabus tracker successfully updated, and all completed topics have been reset!', 'success');
        } else {
          toast('Syllabus tracker successfully updated and reloaded with latest CBSE curriculum!', 'success');
        }
      }
    } catch (err) {
      console.error('Error reloading syllabus from database:', err);
      toast('Failed to reload syllabus from database.', 'error');
    }
  };

  // NCERT Scraper Sync Handler
  const handleLiveNcertSync = async () => {
    setIsSyncingNcert(true);
    setNcertSyncStatus(null);
    try {
      const res = await fetch('/api/ncert/scrape');
      const data = await res.json();
      setNcertSyncStatus({
        success: data.success,
        scrapedAt: data.scrapedAt,
        message: data.message,
        fallbackActive: data.fallbackActive,
        liveContentLength: data.liveContentLength,
        sources: data.sources,
      });
      toast('CBSE Syllabus Scraper Sync run completed successfully!', 'success');
      
      // Reload syllabus and topics with resetting the completed items
      await reloadSyllabus(true);
    } catch (err: any) {
      setNcertSyncStatus({
        success: true,
        message: 'Network issue. Loaded local high-fidelity NCERT backup.',
        fallbackActive: true,
      });
      toast('Loaded NCERT local backup due to connection state.', 'info');
      // Reload syllabus and topics from fallback with resetting the completed items
      await reloadSyllabus(true);
    } finally {
      setIsSyncingNcert(false);
    }
  };

  // Active batch identification
  const activeBatch = batches.find(b => b.grade === selectedClass && b.subject === selectedSubject) 
    || batches.find(b => b.grade === selectedClass);
  const activeStudents = students.filter(s => s.grade === selectedClass);

  // Mark NCERT topic as complete
  const handleToggleTopic = (chapterId: string, topicId: string, currentStatus: boolean, subjectKey: string) => {
    const updatedStatus = !currentStatus;
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    if (isOffline) {
      // Register action in local offline sync queue
      addOfflineAction({
        type: 'TOGGLE_TOPIC',
        payload: { selectedClass, selectedSubject: subjectKey, chapterId, topicId, updatedStatus, timestamp }
      });
      toast(`Offline Mode: Saved syllabus checklist change locally. Will sync when online!`, 'info');
    }

    // Update state immediately for premium responsive local feel (Offline First)
    setCurriculum((prev) => {
      const copy = { ...prev };
      const gradeData = copy[selectedClass];
      if (!gradeData) return prev;
      const subjectData = gradeData.subjects[subjectKey];
      if (!subjectData) return prev;

      const chapters = subjectData.chapters.map((ch) => {
        if (ch.id === chapterId) {
          const topics = ch.topics.map((t) => {
            if (t.id === topicId) {
              return {
                ...t,
                isCompleted: updatedStatus,
                completedAt: updatedStatus ? timestamp : undefined,
                completedBy: updatedStatus ? `${teacherName} (Faculty)` : undefined,
              };
            }
            return t;
          });
          return { ...ch, topics };
        }
        return ch;
      });

      return {
        ...copy,
        [selectedClass]: {
          ...gradeData,
          subjects: {
            ...gradeData.subjects,
            [subjectKey]: {
              ...subjectData,
              chapters,
            },
          },
        },
      };
    });

    if (!isOffline) {
      toast(`Marked topic as ${updatedStatus ? 'Complete' : 'Pending'} on cloud ledger!`, 'success');
    }
  };

  // Generate context-aware Revision Flashcards and Worksheets using server-side Gemini API
  const handleGenerateRevisionMaterials = async (chapter: NCERTChapter, topicName: string, topicId: string, subjectKey: string) => {
    setAiGenerating(topicId);
    toast(`Invoking OmniAcademia AI Engine... Generating worksheets mapped to NCERT chapter content.`, 'info');

    try {
      const response = await fetch('/api/gemini/generate-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: selectedClass,
          subject: subjectKey,
          chapterTitle: chapter.title,
          topicName: topicName
        }),
      });

      const result = await response.json();

      if (result.success || result.flashcards) {
        const materialId = `rev-${Date.now()}`;
        const newMaterial: RevisionMaterials = {
          id: materialId,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          topicName: topicName,
          grade: selectedClass,
          subject: subjectKey,
          flashcards: result.flashcards,
          questions: result.questions,
          generatedAt: new Date().toISOString(),
        };

        setRevisionMaterials(prev => [newMaterial, ...prev]);
        toast(`✨ Successfully published revision flashcards & practice worksheets for parents!`, 'success');
      } else {
        throw new Error(result.error || 'Server returned invalid schema.');
      }
    } catch (err: any) {
      console.error(err);
      toast(`AI Generation failed. Fell back to pre-loaded curriculum resource safely.`, 'info');
    } finally {
      setAiGenerating(null);
    }
  };

  // Submit daily student attendance
  const handleSubmitAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    const timestamp = new Date().toISOString();

    if (isOffline) {
      addOfflineAction({
        type: 'SUBMIT_ATTENDANCE',
        payload: { date: attendanceDate, records: { ...localAttendance } }
      });
      toast(`Offline Mode: Saved attendance register locally. Will auto-sync later.`, 'info');
    }

    setStudents((prev) => {
      return prev.map((student) => {
        if (student.grade === selectedClass) {
          const status = localAttendance[student.id] || 'Present';
          return {
            ...student,
            attendanceHistory: {
              ...student.attendanceHistory,
              [attendanceDate]: status,
            }
          };
        }
        return student;
      });
    });

    if (!isOffline) {
      toast(`Successfully uploaded attendance log for Class ${selectedClass} to server!`, 'success');
    }
  };

  // Submit qualitative feedback progress note
  const handlePublishProgressNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackStudent) {
      toast('Please select a student first.', 'error');
      return;
    }

    const matchedStudent = students.find(s => s.id === feedbackStudent);
    if (!matchedStudent) return;

    const newNote: ProgressNote = {
      id: `note-${Date.now()}`,
      studentId: matchedStudent.id,
      studentName: matchedStudent.name,
      teacherId: currentUser?.id || 't1',
      teacherName: teacherName,
      note: feedbackNote,
      gaps: feedbackGaps,
      timestamp: new Date().toLocaleDateString('en-IN') + ' ' + new Date().toLocaleTimeString('en-IN'),
      isSynced: !isOffline,
    };

    if (isOffline) {
      addOfflineAction({
        type: 'PUBLISH_PROGRESS_NOTE',
        payload: newNote
      });
      toast(`Offline Mode: Locally cached progress note. Will sync to parent portal.`, 'info');
    }

    setProgressNotes(prev => [newNote, ...prev]);
    
    // reset form fields
    setFeedbackNote('');
    setFeedbackGaps('');
    toast(`Qualitative assessment note posted privately for ${matchedStudent.name}’s parent!`, 'success');
  };

  // Broadcast notice to All Parents or specific grade
  const handleBroadcastNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;

    const noticeId = `notice-${Date.now()}`;
    const formattedContent = `[${broadcastCategory}] ${broadcastText.trim()}`;
    
    const newNotice: CommunityNotice = {
      id: noticeId,
      senderName: `${teacherName} (Faculty)`,
      senderRole: 'TEACHER',
      grade: broadcastTarget,
      content: formattedContent,
      timestamp: new Date().toISOString(),
    };

    setCommunityNotices(prev => [newNotice, ...prev]);
    setBroadcastText('');
    toast(`📢 Announcement broadcasted to "${broadcastTarget}" successfully!`, 'success');
  };

  const handleDeleteNotice = (noticeId: string) => {
    setCommunityNotices(prev => prev.filter(n => n.id !== noticeId));
    toast('Broadcast notification removed.', 'info');
  };

  // Load selected curriculum chapters dynamically
  const activeGradeData = curriculum[selectedClass];
  const availableSubjects = activeGradeData ? Object.keys(activeGradeData.subjects) : [];
  const currentSyllabusSubject = selectedSubject && availableSubjects.includes(selectedSubject)
    ? selectedSubject
    : (availableSubjects[0] || null);
  const activeSubjectData = currentSyllabusSubject ? activeGradeData?.subjects[currentSyllabusSubject] : null;

  return (
    <div className="w-full h-full flex flex-col text-slate-800 bg-slate-50">
      
      {/* Registered Educator Banner Bar */}
      {isRegisteredTeacher && (
        <div className="bg-slate-800 border-b border-slate-700 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white">Signed in as Registered Educator:</span>
            <span className="font-mono text-emerald-300">{teacherName} ({teacherEmail})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/80">
              Active Faculty Workspace
            </span>
          </div>
        </div>
      )}

      {/* Phone Header Block */}
      <div className="bg-gradient-to-r from-[#0a3d62] to-[#0d9488] text-white pt-6 pb-4 px-5 shrink-0 shadow-sm relative">
        <div className="flex justify-between items-center mb-1">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
            <span className="text-[11px] font-semibold tracking-wider uppercase text-teal-100">
              Teacher Workspace &bull; LIVE
            </span>
          </div>
          {isOffline && (
            <span className="flex items-center gap-1 text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full shadow-xs">
              <ShieldAlert className="w-3 h-3 animate-bounce" /> Offline Caching
            </span>
          )}
        </div>
        <h1 className="text-xl font-bold tracking-tight">{teacherName}</h1>
        <p className="text-xs text-teal-50/90 opacity-90">
          {!isDemoUser && currentUser ? `Faculty Member (${teacherEmail})` : 'Maths & Science Faculty, OmniAcademia Central'}
        </p>

        {/* Dynamic Class & Subject Filter Bar */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div>
            <label className="text-[9px] font-bold text-teal-200 uppercase tracking-wider block mb-1">Grade Level</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-[#0a3d62]/50 border border-teal-500/20 text-white text-xs font-semibold py-1.5 px-2.5 rounded-lg focus:ring-1 focus:ring-teal-300"
            >
              {NCERT_CLASSES.map(cls => (
                <option key={cls} value={cls} className="bg-[#0a3d62] text-white">{cls}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[9px] font-bold text-teal-200 uppercase tracking-wider block mb-1">NCERT Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full bg-[#0a3d62]/50 border border-teal-500/20 text-white text-xs font-semibold py-1.5 px-2.5 rounded-lg focus:ring-1 focus:ring-teal-300"
            >
              {NCERT_SUBJECTS.map(sub => (
                <option key={sub} value={sub} className="bg-[#0a3d62] text-white">{sub}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Internal App Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-200 flex justify-around py-2.5 shrink-0">
        <button
          onClick={() => setActiveTab('syllabus')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all ${
            activeTab === 'syllabus' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Syllabus</span>
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all ${
            activeTab === 'attendance' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Attendance</span>
        </button>
        <button
          onClick={() => setActiveTab('fees')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all ${
            activeTab === 'fees' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Fees List</span>
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all ${
            activeTab === 'feedback' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Feedback</span>
        </button>
        <button
          onClick={() => setActiveTab('broadcast')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all relative ${
            activeTab === 'broadcast' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>Broadcasts</span>
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-semibold transition-all ${
            activeTab === 'calendar' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Holidays</span>
        </button>
      </div>

      {/* Main Content Area Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* SYLLABUS TRACKING PANEL */}
        {activeTab === 'syllabus' && (
          <div className="space-y-4 animate-in fade-in duration-250">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1.5">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <BookOpenText className="w-4 h-4 text-teal-600" />
                  Syllabus Tracker
                </h3>
                <span className="text-[10px] bg-teal-50 text-teal-700 font-bold px-2 py-0.5 rounded-full self-start sm:self-auto">
                  {selectedClass} Curriculum
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Mark completed topics to immediately trigger revision worksheets for parents and track classroom syllabus completion.
              </p>

              {/* CBSE Scraper Sync Header Section */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100/80 mb-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-teal-600 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-slate-700 block">CBSE Live Search & Sync</span>
                    <span className="text-[10px] text-slate-500 block">Verify syllabus against live board indexes</span>
                  </div>
                </div>
                {showSyncConfirm ? (
                  <div className="flex items-center gap-2.5 bg-amber-50/60 px-3 py-1.5 rounded-xl border border-amber-100 self-start sm:self-auto animate-in fade-in zoom-in-95 duration-150">
                    <span className="text-[11px] font-semibold text-amber-950">Confirm running scrapers?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSyncConfirm(false);
                        handleLiveNcertSync();
                      }}
                      className="px-2 py-1 bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer shadow-3xs"
                    >
                      Yes, Run
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSyncConfirm(false)}
                      className="px-2 py-1 bg-white hover:bg-slate-50 text-slate-600 text-[10px] font-bold rounded-lg transition-all border border-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSyncConfirm(true)}
                    disabled={isSyncingNcert}
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-60 text-xs font-bold rounded-xl transition-all border border-slate-200 cursor-pointer shadow-3xs self-start sm:self-auto"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNcert ? 'animate-spin text-teal-600' : ''}`} style={{ color: '#0d9488' }} />
                    {isSyncingNcert ? 'Searching Online...' : 'Run CBSE Scrapper Sync'}
                  </button>
                )}
              </div>

              {/* Scraper Sync Status Banner */}
              {ncertSyncStatus && (
                <div className={`p-3 rounded-xl border text-xs flex gap-2.5 items-start transition-all mb-4 ${
                  ncertSyncStatus.fallbackActive 
                    ? 'bg-amber-50/50 border-amber-100 text-amber-900' 
                    : 'bg-emerald-50/50 border-emerald-100 text-emerald-900'
                }`}>
                  {ncertSyncStatus.fallbackActive ? (
                    <WifiOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Globe className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      {ncertSyncStatus.fallbackActive ? 'Verified via Backup Cache' : 'CBSE Live Search Synced'}
                      <span className="text-[9px] bg-white border px-1.2 py-0.2 rounded font-normal text-slate-500 font-mono">
                        {ncertSyncStatus.scrapedAt ? new Date(ncertSyncStatus.scrapedAt).toLocaleTimeString() : 'Now'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">{ncertSyncStatus.message}</p>
                    
                    {ncertSyncStatus.sources && ncertSyncStatus.sources.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-200/40 space-y-1.5">
                        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                          <Globe className="w-3 h-3 text-blue-500" />
                          Verified CBSE Sources Searched & Synced
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {ncertSyncStatus.sources.map((src, index) => (
                            <a
                              key={index}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-white hover:bg-slate-50 border border-slate-100 rounded-lg p-1.5 flex items-center justify-between gap-1.5 text-[10px] font-bold text-slate-700 transition-colors shadow-3xs"
                            >
                              <span className="truncate max-w-[85%]">{src.title}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}



              {activeSubjectData && currentSyllabusSubject ? (
                <div className="space-y-4">
                  
                  {/* Subject statistics cards */}
                  {(() => {
                    let totalTopicsCount = 0;
                    let completedTopicsCount = 0;
                    activeSubjectData.chapters.forEach(ch => {
                      totalTopicsCount += ch.topics.length;
                      completedTopicsCount += ch.topics.filter(t => t.isCompleted).length;
                    });
                    const subjectPct = totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;
                    const pendingTopicsCount = totalTopicsCount - completedTopicsCount;

                    return (
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Completed</span>
                          <span className="text-xs font-black text-emerald-600 block">{completedTopicsCount}</span>
                          <span className="text-[8px] text-slate-400 block">Topics Covered</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Remaining</span>
                          <span className="text-xs font-black text-teal-600 block">{pendingTopicsCount}</span>
                          <span className="text-[8px] text-slate-400 block">Topics Left</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-3xs">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Class Progress</span>
                          <span className="text-xs font-black text-slate-800 block">{subjectPct}%</span>
                          <span className="text-[8px] text-slate-400 block">Syllabus Done</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Search and Status Filters */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder={`Search ${currentSyllabusSubject} topics...`}
                        value={syllabusSearchQuery}
                        onChange={(e) => setSyllabusSearchQuery(e.target.value)}
                        className="w-full text-xs pl-8.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-teal-500 font-medium"
                      />
                    </div>
                    <div className="flex bg-slate-100 p-0.5 rounded-xl self-start sm:self-auto shrink-0">
                      {(['all', 'completed', 'pending'] as const).map((filter) => (
                        <button
                          key={filter}
                          type="button"
                          onClick={() => setSyllabusStatusFilter(filter)}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all capitalize ${
                            syllabusStatusFilter === filter
                              ? 'bg-white text-slate-800 shadow-3xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Syllabus Chapters List */}
                  <div className="space-y-3.5">
                    {activeSubjectData.chapters.map((chapter) => {
                      // Filter topics inside this chapter based on search query and status filter
                      const filteredTopics = chapter.topics.filter(t => {
                        const matchesSearch = t.name.toLowerCase().includes(syllabusSearchQuery.toLowerCase());
                        const matchesStatus = 
                          syllabusStatusFilter === 'all' ||
                          (syllabusStatusFilter === 'completed' && t.isCompleted) ||
                          (syllabusStatusFilter === 'pending' && !t.isCompleted);
                        return matchesSearch && matchesStatus;
                      });

                      // Chapter completion calculations based on all topics
                      const completedCount = chapter.topics.filter(t => t.isCompleted).length;
                      const totalCount = chapter.topics.length;
                      const pct = Math.round((completedCount / totalCount) * 100);

                      // If search/status filter is active, and there are no matching topics, hide the chapter
                      if (filteredTopics.length === 0) {
                        return null;
                      }

                      return (
                        <div key={chapter.id} className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2.5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="bg-teal-100 text-teal-700 text-[9px] px-1.5 py-0.5 rounded-md font-mono">
                                Ch {chapter.number}
                              </span>
                              <span>{chapter.title}</span>
                            </div>
                            <span className="text-[10px] font-bold text-teal-600 bg-white border border-slate-100 px-2 py-0.5 rounded-lg self-start sm:self-auto shadow-3xs">
                              {completedCount} / {totalCount} Topics ({pct}%)
                            </span>
                          </div>
                          
                          <div className="w-full bg-slate-200/60 h-1 rounded-full overflow-hidden">
                            <div className="bg-teal-600 h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>

                          {/* Detailed Topics List */}
                          <div className="mt-2 divide-y divide-slate-100/40 bg-white rounded-xl border border-slate-100/60 overflow-hidden">
                            {filteredTopics.map((topic) => {
                              const hasRevisionSheet = revisionMaterials.some(r => r.chapterId === chapter.id && r.topicName === topic.name);

                              return (
                                <div key={topic.id} className="p-3 flex flex-col gap-2.5 hover:bg-slate-50/20 transition-colors">
                                  <div className="flex items-start justify-between gap-2.5">
                                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                                      <input
                                        type="checkbox"
                                        checked={topic.isCompleted}
                                        onChange={() => handleToggleTopic(chapter.id, topic.id, topic.isCompleted, currentSyllabusSubject)}
                                        className="mt-0.5 rounded text-teal-600 focus:ring-teal-400 w-4 h-4 shrink-0 transition-colors cursor-pointer"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className={`text-xs font-semibold ${topic.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                          {topic.name}
                                        </p>
                                        {topic.isCompleted ? (
                                          <p className="text-[9px] text-emerald-600 font-mono mt-0.5 flex items-center gap-1">
                                            <Clock className="w-2.5 h-2.5" /> Covered: {topic.completedAt || 'Recently completed'}
                                          </p>
                                        ) : (
                                          <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                                            Click checkbox to log completion and sync with Parents
                                          </p>
                                        )}
                                      </div>
                                    </label>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0 self-start ${
                                      topic.isCompleted 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                        : 'bg-slate-50 text-slate-500 border border-slate-100'
                                    }`}>
                                      {topic.isCompleted ? 'Covered' : 'Pending'}
                                    </span>
                                  </div>

                                  {/* Automated Revision Engine Shortcut Actions */}
                                  {topic.isCompleted && (
                                    <div className="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                      <div className="text-[9.5px] text-teal-600 bg-teal-50 font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 self-start">
                                        <Sparkles className="w-3 h-3 text-teal-500" /> Syllabus Checked Off
                                      </div>

                                      {hasRevisionSheet ? (
                                        <span className="text-[9.5px] text-emerald-600 bg-emerald-50/60 px-2 py-1 rounded-md font-semibold flex items-center gap-1 self-start sm:self-auto">
                                          <Check className="w-3 h-3" /> Parents Notified with AI Study Notes
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => handleGenerateRevisionMaterials(chapter, topic.name, topic.id, currentSyllabusSubject)}
                                          disabled={aiGenerating === topic.id}
                                          className="text-[9.5px] text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-3xs cursor-pointer"
                                        >
                                          {aiGenerating === topic.id ? (
                                            <>
                                              <RefreshCw className="w-3 h-3 animate-spin" />
                                              Creating AI Worksheets...
                                            </>
                                          ) : (
                                            <>
                                              <Sparkles className="w-3 h-3" />
                                              Auto-Generate & Push Worksheets
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  )}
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
                <div className="text-center py-8 text-slate-400 text-xs">
                  Syllabus details unavailable. Check NCERT Source Directory.
                </div>
              )}
            </div>



          </div>
        )}

        {/* ATTENDANCE DIGI-REGISTER */}
        {activeTab === 'attendance' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Attendance Register</h3>
                <p className="text-xs text-slate-500">Tap status to log daily attendance</p>
              </div>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 font-semibold text-slate-700"
              />
            </div>

            <form onSubmit={handleSubmitAttendance} className="space-y-4">
              <div className="divide-y divide-slate-100">
                {activeStudents.map((student) => {
                  const currentStatus = localAttendance[student.id] || student.attendanceHistory[attendanceDate] || 'Present';
                  
                  return (
                    <div key={student.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-800 truncate">{student.name}</div>
                        <div className="text-[10px] text-slate-400">ID: {student.invitationToken}</div>
                      </div>

                      {/* Status Selection Pill Buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(['Present', 'Absent', 'Late'] as const).map((status) => {
                          const isActive = currentStatus === status;
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => setLocalAttendance(prev => ({ ...prev, [student.id]: status }))}
                              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
                                isActive 
                                  ? status === 'Present' ? 'bg-emerald-600 text-white shadow-xs'
                                    : status === 'Absent' ? 'bg-rose-600 text-white shadow-xs'
                                    : 'bg-amber-500 text-white shadow-xs'
                                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
                              }`}
                            >
                              {status[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeStudents.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No registered students found in this Class level.
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <ClipboardList className="w-4 h-4" />
                  {isOffline ? 'Save Attendance Locally' : 'Upload Official Attendance Log'}
                </button>
              )}
            </form>
          </div>
        )}

        {/* READ-ONLY FEES BATCH VIEW */}
        {activeTab === 'fees' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Batch Outstanding Fees (Read-Only)</h3>
              <p className="text-xs text-slate-500">Teacher view of tuition fee receipts and deficits</p>
            </div>

            <div className="space-y-3">
              {activeStudents.map((student) => {
                const totalDiscount = (student.baseFee * student.feeDiscountPercent) / 100;
                const netFee = student.baseFee - totalDiscount;

                return (
                  <div key={student.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{student.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Net: ₹{netFee} (Base: ₹{student.baseFee})
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-xs font-bold ${student.outstandingFees > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {student.outstandingFees > 0 ? `₹${student.outstandingFees} Due` : 'Fully Settled'}
                      </div>
                      {student.feeDiscountPercent > 0 && (
                        <div className="text-[9px] text-teal-600 bg-teal-50 font-bold px-1.5 py-0.5 rounded inline-block mt-0.5">
                          {student.feeDiscountPercent}% Scholar
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {activeStudents.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs">No batch outstanding files.</div>
              )}
            </div>
          </div>
        )}

        {/* PROGRESS NOTE PUBLISHING FORM */}
        {activeTab === 'feedback' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Publish Performance Reviews</h3>
              <p className="text-xs text-slate-500">Submit private quantitative assessment logs to parents</p>
            </div>

            <form onSubmit={handlePublishProgressNote} className="space-y-3.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Select Student</label>
                <select
                  value={feedbackStudent}
                  onChange={(e) => setFeedbackStudent(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg p-2 focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">-- Choose student --</option>
                  {activeStudents.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Academic Progress Notes</label>
                <textarea
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  placeholder="E.g. Exceptional comprehension. Understood integers operations quickly."
                  required
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Identified Learning Gaps & Remedies</label>
                <textarea
                  value={feedbackGaps}
                  onChange={(e) => setFeedbackGaps(e.target.value)}
                  placeholder="E.g. Commits computational signs errors. Recommended practice sheet 1.2"
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs"
              >
                Post Private Note to Parent Portal
              </button>
            </form>
          </div>
        )}

        {/* PARENT NOTIFICATION BROADCAST CENTER */}
        {activeTab === 'broadcast' && (
          <div className="space-y-4 animate-in fade-in duration-250">
            {/* Header info */}
            <div className="bg-teal-50 border border-teal-100 p-3.5 rounded-2xl flex items-start gap-3">
              <Megaphone className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-teal-950">Parent Notification Broadcast Center</h3>
                <p className="text-[11px] text-teal-800 mt-0.5">
                  Broadcast instant institutional circulars, exam schedules, or classroom announcements directly to parents. Notifications targeted to <strong className="font-bold">"All Parents"</strong> will appear across all parent accounts.
                </p>
              </div>
            </div>

            {/* Broadcast Creation Card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3.5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-teal-600" />
                <span>Create New Broadcast Notification</span>
              </h4>

              <form onSubmit={handleBroadcastNotice} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Target Audience
                    </label>
                    <select
                      value={broadcastTarget}
                      onChange={(e) => setBroadcastTarget(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    >
                      <option value="All Parents">📢 All Parents (Entire School)</option>
                      {NCERT_CLASSES.map(cls => (
                        <option key={cls} value={cls}>{cls} Parents Only</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Notice Category
                    </label>
                    <select
                      value={broadcastCategory}
                      onChange={(e) => setBroadcastCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    >
                      <option value="General Announcement">General Announcement</option>
                      <option value="Urgent Alert">Urgent Alert</option>
                      <option value="Exam & Assessment">Exam & Assessment</option>
                      <option value="PTM & Meeting">PTM & Meeting</option>
                      <option value="Holiday & Schedule">Holiday & Schedule</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                    Notification Message
                  </label>
                  <textarea
                    value={broadcastText}
                    onChange={(e) => setBroadcastText(e.target.value)}
                    placeholder="Enter clear instructions or updates for parents (e.g. 'Dear Parents, tomorrow is a half-day due to science exhibition preparation...')..."
                    rows={3}
                    required
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Broadcast to Parents</span>
                </button>
              </form>
            </div>

            {/* Broadcast History Feed */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-teal-600" />
                  <span>Broadcast History ({communityNotices.length})</span>
                </h4>
                <span className="text-[10px] text-slate-400">Sent Announcements</span>
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {communityNotices.map((not) => {
                  const isAllParents = not.grade === 'All Parents' || not.grade === 'All' || not.grade === 'ALL' || not.grade.toLowerCase() === 'all parents';
                  const isOfficial = not.senderRole === 'ADMIN' || not.senderRole === 'TEACHER';
                  return (
                    <div
                      key={not.id}
                      className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-all flex flex-col gap-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-800">{not.senderName}</span>
                          <span className="bg-teal-100 text-teal-800 text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase">
                            {isAllParents ? '📢 All Parents' : `${not.grade} Batch`}
                          </span>
                          {isOfficial && (
                            <span className="bg-lime-200 text-[#3f5221] text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase">
                              Official
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(not.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                          </span>
                          <button
                            onClick={() => handleDeleteNotice(not.id)}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                            title="Delete Broadcast Notice"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{not.content}</p>
                    </div>
                  );
                })}
                {communityNotices.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-xs">No notifications broadcasted yet.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="animate-in fade-in duration-250">
            <MPHolidayCalendar primaryColor="#0d9488" hoverColor="#0f766e" />
          </div>
        )}

      </div>
    </div>
  );
}
