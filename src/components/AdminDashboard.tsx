import React, { useState } from 'react';
import { Student, Batch, FeeTransaction, LeaveRequest, NCERTGrade, CommunityNotice } from '../types';
import { NCERT_CLASSES } from '../utils/ncertSeeder';
import { deleteStudentAndParentFromFirebase } from '../utils/firebase';
import { 
  Building, IndianRupee, PieChart, Inbox, Users, Check, X, ShieldAlert, 
  Percent, FileSpreadsheet, Send, TrendingUp, AlertTriangle, CheckCircle2,
  Calendar, Megaphone, Bell, Trash2, Smartphone
} from 'lucide-react';
import MPHolidayCalendar from './MPHolidayCalendar';
import MobileBuildConsole from './MobileBuildConsole';

interface AdminDashboardProps {
  currentUser?: { id: string; name: string; email: string; role: 'TEACHER' | 'ADMIN' | 'PARENT' };
  isDemoUser?: boolean;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  transactions: FeeTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<FeeTransaction[]>>;
  leaveRequests: LeaveRequest[];
  setLeaveRequests: React.Dispatch<React.SetStateAction<LeaveRequest[]>>;
  curriculum: { [grade: string]: NCERTGrade };
  batches: Batch[];
  communityNotices: CommunityNotice[];
  setCommunityNotices: React.Dispatch<React.SetStateAction<CommunityNotice[]>>;
  toast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onDeleteStudent?: (studentId: string, parentId: string) => void;
}

export default function AdminDashboard({
  currentUser,
  isDemoUser = true,
  students,
  setStudents,
  transactions,
  setTransactions,
  leaveRequests,
  setLeaveRequests,
  curriculum,
  batches,
  communityNotices,
  setCommunityNotices,
  toast,
  onDeleteStudent,
}: AdminDashboardProps) {
  const adminName = currentUser && !isDemoUser ? currentUser.name : 'Anjali Sharma';
  const adminEmail = currentUser ? currentUser.email : 'admin@omni.edu';
  const isRegisteredAdmin = !isDemoUser;

  // State to allow registered admin to include sample demo data if desired
  const [includeDemoData, setIncludeDemoData] = useState<boolean>(isDemoUser);

  // Filter students based on registered admin vs demo session
  const myRegisteredStudents = students.filter(
    s => s.registeredBy === adminEmail || s.registeredBy === currentUser?.id
  );

  const displayedStudents = (isDemoUser || includeDemoData)
    ? students
    : myRegisteredStudents;

  const displayedStudentIds = new Set(displayedStudents.map(s => s.id));

  const displayedTransactions = (isDemoUser || includeDemoData)
    ? transactions
    : transactions.filter(tx => displayedStudentIds.has(tx.studentId) || tx.appliedBy.includes(adminName));

  const displayedLeaveRequests = (isDemoUser || includeDemoData)
    ? leaveRequests
    : leaveRequests.filter(l => displayedStudentIds.has(l.studentId));

  const displayedCommunityNotices = (isDemoUser || includeDemoData)
    ? communityNotices
    : communityNotices.filter(n => n.senderName.includes(adminName) || n.senderRole === 'ADMIN');

  const [activeTab, setActiveTab] = useState<'financials' | 'analytics' | 'inbox' | 'students' | 'broadcast' | 'calendar' | 'android-build'>('students');
  const [studentSubView, setStudentSubView] = useState<'register' | 'list'>('register');

  // Deletion modal state for removing student & parent account
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeletingStudent, setIsDeletingStudent] = useState<boolean>(false);

  // Broadcast notice states
  const [broadcastTarget, setBroadcastTarget] = useState<string>('All Parents');
  const [broadcastCategory, setBroadcastCategory] = useState<string>('Institutional Circular');
  const [broadcastText, setBroadcastText] = useState<string>('');

  const [studentForm, setStudentForm] = useState({
    firstName: '',
    lastName: '',
    parentFirstName: '',
    parentLastName: '',
    grade: '',
    batchId: '',
    contactNumber: '',
  });

  // Filter batches dynamically based on grade
  const filteredBatches = batches.filter(b => b.grade === studentForm.grade);

  // Inline adjustment state
  const [targetStudentId, setTargetStudentId] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'Discount' | 'Scholarship'>('Discount');
  const [percentAmount, setPercentAmount] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState<string>('');

  // Ticket response state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');

  // Calculate master analytics
  const totalDue = displayedStudents.reduce((acc, curr) => acc + curr.outstandingFees, 0);
  const totalCollected = displayedTransactions
    .filter(tx => tx.type === 'Payment')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Student & Parent Account Removal Handler
  const confirmDeleteStudent = async () => {
    if (!studentToDelete) return;
    setIsDeletingStudent(true);

    const sId = studentToDelete.id;
    const pId = studentToDelete.parentId;
    const sName = studentToDelete.name;
    const parentFullName = studentToDelete.parentFirstName && studentToDelete.parentLastName
      ? `${studentToDelete.parentFirstName} ${studentToDelete.parentLastName}`
      : 'Parent Account';

    // 1. Remove from local student list
    setStudents(prev => prev.filter(s => s.id !== sId));
    // 2. Remove associated leave requests
    setLeaveRequests(prev => prev.filter(l => l.studentId !== sId));

    // 3. Delegate to parent component callback if provided
    if (onDeleteStudent) {
      onDeleteStudent(sId, pId);
    }

    // 4. Perform database and server API purges
    try {
      await deleteStudentAndParentFromFirebase(sId, pId);
      await fetch('/api/admin/delete-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: sId, parentId: pId })
      });
    } catch (err) {
      console.warn('[AdminDashboard] Backend student deletion call warning:', err);
    }

    setIsDeletingStudent(false);
    setStudentToDelete(null);
    toast(`Successfully removed student "${sName}" and associated parent account (${parentFullName}).`, 'success');
  };

  // New Student Registration Handler
  const handleRegisterStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !studentForm.firstName.trim() ||
      !studentForm.lastName.trim() ||
      !studentForm.parentFirstName.trim() ||
      !studentForm.parentLastName.trim() ||
      !studentForm.grade ||
      !studentForm.batchId ||
      !studentForm.contactNumber.trim()
    ) {
      toast('Please fill all mandatory fields, including the contact number.', 'error');
      return;
    }

    const gradeFees: { [key: string]: number } = {
      'Class 1': 8000,
      'Class 2': 8000,
      'Class 3': 8000,
      'Class 4': 8000,
      'Class 5': 12000,
      'Class 6': 14000,
      'Class 7': 16000,
      'Class 8': 18000,
    };
    const baseFee = gradeFees[studentForm.grade] || 12000;

    const uniqueId = `s-${Date.now().toString().slice(-6)}`;
    const isTom = studentForm.parentFirstName.trim().toLowerCase() === 'tom' && 
                  studentForm.parentLastName.trim().toLowerCase() === 'mennis';
    const parentId = isTom ? 'p-736716' : `p-${Date.now().toString().slice(-6)}`;
    const gradeNum = studentForm.grade.replace(/\D/g, '');
    const invitationToken = `GURUKUL-${gradeNum}-${studentForm.firstName.trim().toUpperCase()}`;

    const newStudent: Student = {
      id: uniqueId,
      name: `${studentForm.firstName.trim()} ${studentForm.lastName.trim()}`,
      grade: studentForm.grade,
      parentId,
      batchId: studentForm.batchId,
      invitationToken,
      outstandingFees: baseFee,
      feeDiscountPercent: 0,
      baseFee,
      attendanceHistory: {},
      firstName: studentForm.firstName.trim(),
      lastName: studentForm.lastName.trim(),
      parentFirstName: studentForm.parentFirstName.trim(),
      parentLastName: studentForm.parentLastName.trim(),
      contactNumber: studentForm.contactNumber.trim(),
      registeredBy: adminEmail,
    };

    setStudents(prev => [...prev, newStudent]);
    toast(`Successfully registered ${newStudent.name}! Unique ID: ${uniqueId}`, 'success');

    // Reset Form
    setStudentForm({
      firstName: '',
      lastName: '',
      parentFirstName: '',
      parentLastName: '',
      grade: '',
      batchId: '',
      contactNumber: '',
    });
  };

  const exportTransactionsToExcel = () => {
    if (displayedTransactions.length === 0) {
      toast('No transactions available to export.', 'error');
      return;
    }

    const headers = [
      'Transaction ID',
      'Date',
      'Student Name',
      'Student ID',
      'Type',
      'Amount (INR)',
      'Description',
      'Applied By'
    ];

    const rows = displayedTransactions.map(tx => [
      tx.id,
      tx.date,
      tx.studentName,
      tx.studentId,
      tx.type,
      tx.amount,
      tx.description,
      tx.appliedBy
    ]);

    const csvContent = [
      headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(cell => {
        const val = cell !== undefined && cell !== null ? String(cell) : '';
        return `"${val.replace(/"/g, '""')}"`;
      }).join(','))
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Master_Audit_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('Master audit transactions exported successfully!', 'success');
  };

  // Apply discount or scholarship dynamically
  const handleApplyFeeAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudentId) {
      toast('Please choose a student.', 'error');
      return;
    }

    const student = displayedStudents.find(s => s.id === targetStudentId) || students.find(s => s.id === targetStudentId);
    if (!student) return;

    // Recalculate remaining balance
    // Deduct percentage from base tuition fee
    const currentDiscount = student.feeDiscountPercent + percentAmount;
    if (currentDiscount > 100) {
      toast('Aggregate scholarship/discount cap exceeded. Maximum is 100%.', 'error');
      return;
    }

    const calculatedDeduction = Math.round((student.baseFee * percentAmount) / 100);
    const newOutstanding = Math.max(0, student.outstandingFees - calculatedDeduction);

    // Update Student record
    setStudents(prev => {
      return prev.map(s => {
        if (s.id === targetStudentId) {
          return {
            ...s,
            feeDiscountPercent: currentDiscount,
            outstandingFees: newOutstanding,
          };
        }
        return s;
      });
    });

    // Log Transaction in Ledger
    const newTx: FeeTransaction = {
      id: `tx-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      amount: calculatedDeduction,
      date: new Date().toISOString().split('T')[0],
      type: adjustmentType,
      description: `${percentAmount}% ${adjustmentType} applied. ${adjustReason || 'Scholarship Grant'}`,
      appliedBy: `${adminName} (Admin)`,
    };

    setTransactions(prev => [newTx, ...prev]);
    toast(`Successfully applied ${percentAmount}% ${adjustmentType} to ${student.name}. Saved to ledger!`, 'success');

    // Reset Form
    setTargetStudentId('');
    setAdjustReason('');
  };

  // Quick action replies for Parent requests
  const handleResolveTicket = (ticketId: string, actionStatus: 'Approved' | 'Rejected', customText?: string) => {
    const finalReply = customText || (actionStatus === 'Approved' ? 'Approved by Admin.' : 'Disallowed under current safety terms.');

    setLeaveRequests(prev => {
      return prev.map(req => {
        if (req.id === ticketId) {
          return {
            ...req,
            status: actionStatus,
            reply: finalReply,
          };
        }
        return req;
      });
    });

    toast(`Leave Request status finalized as: ${actionStatus}`, 'success');
    setSelectedTicketId(null);
    setReplyText('');
  };

  // Broadcast institutional notice to parents
  const handleBroadcastNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;

    const noticeId = `notice-${Date.now()}`;
    const formattedContent = `[${broadcastCategory}] ${broadcastText.trim()}`;
    
    const newNotice: CommunityNotice = {
      id: noticeId,
      senderName: `${adminName} (Administrator)`,
      senderRole: 'ADMIN',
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

  // Generate curriculum syllabus metrics: percentage completed per class/subject
  const syllabusCompletionReport = batches.map((batch) => {
    const gradeData = curriculum[batch.grade];
    const subjectData = gradeData?.subjects[batch.subject];
    
    let totalTopics = 0;
    let completedTopics = 0;

    if (subjectData) {
      subjectData.chapters.forEach((ch) => {
        ch.topics.forEach((t) => {
          totalTopics++;
          if (t.isCompleted) completedTopics++;
        });
      });
    }

    const percentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return {
      batchName: batch.name,
      grade: batch.grade,
      subject: batch.subject,
      total: totalTopics,
      completed: completedTopics,
      percentage,
    };
  });

  return (
    <div className="w-full h-full flex flex-col text-slate-800 bg-slate-50">
      
      {/* Registered Admin Banner Bar */}
      {isRegisteredAdmin && (
        <div className="bg-slate-800 border-b border-slate-700 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white">Signed in as Registered Admin:</span>
            <span className="font-mono text-emerald-300">{adminName} ({adminEmail})</span>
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
              {includeDemoData ? 'Showing Sample Demo Data (Click to Hide)' : 'Showing Registered Students Only (Click to Show Demo Data)'}
            </button>
          </div>
        </div>
      )}

      {/* Phone Header Block */}
      <div className="bg-slate-900 text-white pt-6 pb-4 px-5 shrink-0 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-amber-400">
              {isRegisteredAdmin ? 'Registered Admin Portal' : 'OmniAcademia Admin Hub'}
            </span>
          </div>
          <span className="text-[9px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            {isRegisteredAdmin ? `${adminEmail} • Active` : 'Manoj • Dev Mode'}
          </span>
        </div>
        <h1 className="text-xl font-bold tracking-tight">{adminName}</h1>
        <p className="text-xs text-slate-300 opacity-90">
          {isRegisteredAdmin ? `Central Administrator (${adminEmail})` : 'Managing Director & Central Administrator'}
        </p>

        {/* Master quick finances counter banner */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700/50 flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[9px] text-slate-400 uppercase tracking-wider">Fee Collections</div>
              <div className="text-xs font-bold text-slate-100">₹{totalCollected.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700/50 flex items-center gap-2">
            <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg shrink-0">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[9px] text-slate-400 uppercase tracking-wider">Total Deficit</div>
              <div className="text-xs font-bold text-slate-100">₹{totalDue.toLocaleString('en-IN')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Internal Navigation Tab Bar */}
      <div className="bg-white border-b border-slate-200 flex justify-around py-2.5 shrink-0">
        <button
          onClick={() => setActiveTab('students')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all relative ${
            activeTab === 'students' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Students</span>
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'analytics' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('inbox')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all relative ${
            activeTab === 'inbox' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Queries</span>
          {leaveRequests.some(r => r.status === 'Pending') && (
            <span className="absolute top-0 right-1 w-2 h-2 bg-rose-500 rounded-full animate-bounce" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('broadcast')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all relative ${
            activeTab === 'broadcast' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>Broadcasts</span>
        </button>
        <button
          onClick={() => setActiveTab('financials')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'financials' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>Ledger</span>
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'calendar' ? 'text-slate-950 border-b-2 border-slate-950 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Holidays</span>
        </button>
        <button
          onClick={() => setActiveTab('android-build')}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium transition-all ${
            activeTab === 'android-build' ? 'text-slate-950 border-b-2 border-slate-950 font-bold text-emerald-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Android Build</span>
        </button>
      </div>

      {/* Main Scrollable Layout */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* FINANCIAL LEDGER */}
        {activeTab === 'financials' && (
          <div className="space-y-4">
            
            {/* Historical transaction ledger stream */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-1 border-b border-slate-50">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <span>Master Audit Transactions</span>
                  <span className="text-[10px] font-mono text-slate-400 font-normal">({displayedTransactions.length} entries)</span>
                </h3>
                <button
                  onClick={exportTransactionsToExcel}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[10px] px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                  title="Export to Excel"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export to Excel</span>
                </button>
              </div>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto divide-y divide-slate-50">
                {displayedTransactions.map((tx) => (
                  <div key={tx.id} className="pt-2.5 first:pt-0 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{tx.studentName}</div>
                      <div className="text-[10px] text-slate-400">{tx.description}</div>
                      <div className="text-[9px] text-slate-300 font-mono mt-0.5">{tx.date} &bull; {tx.appliedBy}</div>
                    </div>

                    <span className={`text-xs font-extrabold shrink-0 px-2 py-0.5 rounded ${
                      tx.type === 'Payment' ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'
                    }`}>
                      {tx.type === 'Payment' ? `+ ₹${tx.amount}` : `- ₹${tx.amount}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ANALYTICS & MONITORING OVERVIEW */}
        {activeTab === 'analytics' && (
          <div className="space-y-4">
            
            {/* Real-time syllabus completion percent indicators per class/subject */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3.5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-500" /> Syllabus Execution Percentages
                </h3>
                <p className="text-[10px] text-slate-400">Class tracker progress against standard NCERT indices</p>
              </div>

              <div className="space-y-3">
                {syllabusCompletionReport.map((rep, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700">{rep.batchName}</span>
                      <span className="font-bold text-slate-900">{rep.percentage}%</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          rep.percentage > 70 ? 'bg-emerald-500' : rep.percentage > 30 ? 'bg-blue-500' : 'bg-indigo-500'
                        }`} 
                        style={{ width: `${rep.percentage || 4}%` }} 
                      />
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                      <span>Topics Finished: {rep.completed}</span>
                      <span>Total: {rep.total} NCERT Units</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance absenteeism analysis */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" /> Chronic Absenteeism Monitor
                </h3>
                <p className="text-[10px] text-slate-400">Students with attendance deficit alerts</p>
              </div>

              <div className="space-y-2">
                {displayedStudents.map((student) => {
                  const history = Object.values(student.attendanceHistory);
                  const totalDays = history.length;
                  const absentCount = history.filter(h => h === 'Absent').length;
                  const isChronic = absentCount >= 2;

                  if (absentCount === 0) return null;

                  return (
                    <div 
                      key={student.id} 
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-4 ${
                        isChronic ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800">{student.name}</div>
                        <div className="text-[10px] text-slate-400">{student.grade} &bull; Invite: {student.invitationToken}</div>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isChronic ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {absentCount} Days Absent
                        </span>
                        <div className="text-[9px] text-slate-400 mt-1">out of {totalDays} logged days</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* COMMUNICATION CENTER INBOX */}
        {activeTab === 'inbox' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Parent Ticket Requests Inbox</h3>
              <p className="text-[10px] text-slate-400">Verify, reply, and process incoming leave approvals</p>
            </div>

            <div className="space-y-3">
              {displayedLeaveRequests.map((req) => (
                <div key={req.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50 space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{req.studentName} ({req.parentName})</div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5">Applied: {new Date(req.timestamp).toLocaleDateString()}</div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      req.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : req.status === 'Rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {req.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 bg-white border border-slate-100 p-2.5 rounded-lg italic">
                    &quot;{req.reason}&quot;
                  </div>

                  {req.reply && (
                    <div className="text-[11px] text-slate-500 bg-indigo-50/50 p-2 rounded border border-indigo-100">
                      <span className="font-bold text-indigo-700">Official Reply: </span> {req.reply}
                    </div>
                  )}

                  {req.status === 'Pending' && (
                    <div className="space-y-2">
                      {selectedTicketId === req.id ? (
                        <div className="space-y-2 pt-2 border-t border-slate-200">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="E.g. Approved. Notes will be marked offline..."
                            className="w-full bg-white border border-slate-200 text-xs rounded p-2 focus:ring-1 focus:ring-blue-500"
                            rows={1.5}
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setSelectedTicketId(null)}
                              className="px-2.5 py-1 text-[10px] text-slate-500 hover:text-slate-700 bg-slate-200 rounded font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleResolveTicket(req.id, 'Approved', replyText)}
                              className="px-3 py-1 text-[10px] text-white bg-emerald-600 hover:bg-emerald-700 rounded font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Approve Leave
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            onClick={() => handleResolveTicket(req.id, 'Rejected')}
                            className="px-3 py-1 text-[10px] text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg font-bold"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTicketId(req.id);
                              setReplyText('Approved. Rajesh Sir is informed, stay safe.');
                            }}
                            className="px-3 py-1 text-[10px] text-white bg-slate-900 hover:bg-black rounded-lg font-bold flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> Send Quick Approve
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {leaveRequests.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-xs">Inbox clean! No leave applications currently pending.</div>
              )}
            </div>
          </div>
        )}

        {/* STUDENTS TAB */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            
            {/* Student Registration Form Card */}
            {studentSubView === 'register' && (
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" /> Register New Student
                </h3>

                <form onSubmit={handleRegisterStudent} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Student First Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aarav"
                        value={studentForm.firstName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, firstName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Student Last Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mennis"
                        value={studentForm.lastName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Parent's First Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tom"
                        value={studentForm.parentFirstName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, parentFirstName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Parent's Last Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mennis"
                        value={studentForm.parentLastName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, parentLastName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold block mb-1">Contact Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={studentForm.contactNumber}
                      onChange={(e) => setStudentForm(prev => ({ ...prev, contactNumber: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Grade *</label>
                      <select
                        required
                        value={studentForm.grade}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, grade: e.target.value, batchId: '' }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">-- Choose Grade --</option>
                        {NCERT_CLASSES.map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 font-bold block mb-1">Batch *</label>
                      <select
                        required
                        value={studentForm.batchId}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, batchId: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">-- Choose Batch --</option>
                        {filteredBatches.map(b => (
                          <option key={b.id} value={b.id}>{b.name} ({b.subject})</option>
                        ))}
                        {studentForm.grade && filteredBatches.length === 0 && (
                          <option disabled>No batches found for this grade</option>
                        )}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Enroll Student
                  </button>
                </form>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Active in view: <strong className="text-slate-800">{displayedStudents.length} students</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStudentSubView('list')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-slate-600" /> View Directory ({displayedStudents.length})
                  </button>
                </div>
              </div>
            )}

            {/* Enrolled Students Directory */}
            {studentSubView === 'list' && (
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>Enrolled Students Directory</span>
                    <span className="text-[10px] font-mono text-slate-400 font-normal">({displayedStudents.length} Total)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStudentSubView('register')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold text-xs px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    &larr; Register New Student
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[450px] overflow-y-auto divide-y divide-slate-100">
                  {displayedStudents.map((student) => {
                    const sBatch = batches.find(b => b.id === student.batchId);
                    const parentFullName = student.parentFirstName && student.parentLastName
                      ? `${student.parentFirstName} ${student.parentLastName}`
                      : 'Parent Account';
                    return (
                      <div key={student.id} className="pt-2.5 first:pt-0 flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                            <span>{student.name}</span>
                            <span className="text-[9px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                              ID: {student.id}
                            </span>
                            {student.registeredBy && (
                              <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                Registered Student
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Parent: <span className="font-semibold text-slate-700">{parentFullName}</span>
                            {student.contactNumber && (
                              <span className="text-slate-400 font-normal"> &bull; Contact: <span className="font-semibold text-slate-600">{student.contactNumber}</span></span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {student.grade} &bull; Batch: <span className="text-slate-600 font-medium">{sBatch ? sBatch.name : student.batchId}</span>
                          </div>
                          <div className="text-[9px] text-indigo-500 font-mono font-bold">
                            Token: {student.invitationToken}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-50 text-amber-700">
                            ₹{student.outstandingFees} Due
                          </span>
                          <button
                            type="button"
                            onClick={() => setStudentToDelete(student)}
                            className="p-1.5 text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 rounded-lg transition-all cursor-pointer flex items-center gap-1 border border-rose-200 shadow-2xs"
                            title="Remove student and related parent account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-bold hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {displayedStudents.length === 0 && (
                    <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-800">No Registered Students in Directory</h4>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                          {isRegisteredAdmin 
                            ? `You have not registered any students under ${adminEmail} yet. Enroll a new student using the form.`
                            : 'No enrolled students found in directory.'}
                        </p>
                      </div>
                      <div className="flex justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setStudentSubView('register')}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                        >
                          + Register Student Now
                        </button>
                        {isRegisteredAdmin && !includeDemoData && (
                          <button
                            type="button"
                            onClick={() => setIncludeDemoData(true)}
                            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-lg transition-all cursor-pointer"
                          >
                            View Sample Demo Data
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CONFIRMATION MODAL FOR DELETING STUDENT & PARENT */}
            {studentToDelete && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-100 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5 text-rose-600">
                      <div className="p-2 bg-rose-100 rounded-xl">
                        <Trash2 className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">Remove Student & Parent Account</h3>
                        <p className="text-[11px] text-slate-500">Confirm permanent deletion from institution database</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setStudentToDelete(null)}
                      className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Student Name:</span>
                      <span className="font-bold text-slate-800">{studentToDelete.name} ({studentToDelete.id})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Grade & Batch:</span>
                      <span className="font-semibold text-slate-700">{studentToDelete.grade}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                      <span className="text-slate-500 font-medium">Related Parent Account:</span>
                      <span className="font-bold text-rose-700">
                        {studentToDelete.parentFirstName && studentToDelete.parentLastName
                          ? `${studentToDelete.parentFirstName} ${studentToDelete.parentLastName}`
                          : 'Parent Account'} (ID: {studentToDelete.parentId})
                      </span>
                    </div>
                  </div>

                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 flex items-start gap-2 text-[11px] text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Action Warning:</strong> Removing this student will also permanently remove the related parent account, leave approval tickets, and progress records from the system.
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setStudentToDelete(null)}
                      disabled={isDeletingStudent}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={confirmDeleteStudent}
                      disabled={isDeletingStudent}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all shadow-md shadow-rose-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      {isDeletingStudent ? (
                        <span>Removing...</span>
                      ) : (
                        <>
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Student & Parent</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* INSTITUTIONAL BROADCAST CENTER */}
        {activeTab === 'broadcast' && (
          <div className="space-y-4 animate-in fade-in duration-250">
            {/* Header info */}
            <div className="bg-slate-900 text-white p-3.5 rounded-2xl flex items-start gap-3 shadow-xs">
              <Megaphone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-white">Administrator Notification Broadcast Console</h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Publish official school circulars, holiday notices, fee payment deadlines, or emergency announcements. Notifications targeted to <strong className="text-amber-300 font-bold">"All Parents"</strong> are broadcasted across the entire institution.
                </p>
              </div>
            </div>

            {/* Broadcast Creation Card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3.5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-slate-900" />
                <span>Create Institutional Notice</span>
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
                      className="w-full bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="All Parents">📢 All Parents (Entire Institution)</option>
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
                      className="w-full bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="Institutional Circular">Institutional Circular</option>
                      <option value="Fee Payment Notice">Fee Payment Notice</option>
                      <option value="Urgent Announcement">Urgent Announcement</option>
                      <option value="PTM & Event Schedule">PTM & Event Schedule</option>
                      <option value="Holiday & Vacation Alert">Holiday & Vacation Alert</option>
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
                    placeholder="Enter official circular content for parents (e.g. 'Dear Parents, Term-1 fee installment last date is July 15th without late fee...')..."
                    rows={3}
                    required
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4 text-amber-400" />
                  <span>Broadcast Notice to Parents</span>
                </button>
              </form>
            </div>

            {/* Broadcast History Feed */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-slate-900" />
                  <span>Institutional Broadcast History ({communityNotices.length})</span>
                </h4>
                <span className="text-[10px] text-slate-400">Sent Circulars</span>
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
                          <span className="bg-slate-900 text-amber-300 text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase">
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
            <MPHolidayCalendar primaryColor="#0f172a" hoverColor="#1e293b" />
          </div>
        )}

        {activeTab === 'android-build' && (
          <div className="animate-in fade-in duration-250">
            <MobileBuildConsole />
          </div>
        )}

      </div>
    </div>
  );
}
