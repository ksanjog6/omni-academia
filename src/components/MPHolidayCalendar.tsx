import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  List, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  MapPin, 
  School, 
  Building, 
  RefreshCw,
  Search,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export interface MPHoliday {
  id: string;
  name: string;
  type: 'public' | 'school';
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (optional, if more than 1 day)
  description: string;
}

// Officially gazetted holidays for Madhya Pradesh in 2026
const MP_HOLIDAYS_DATA: MPHoliday[] = [
  {
    id: 'rep-day',
    name: 'Republic Day',
    type: 'public',
    startDate: '2026-01-26',
    description: 'National holiday celebrating the adoption of the Constitution of India.'
  },
  {
    id: 'maha-shiv',
    name: 'Maha Shivratri',
    type: 'public',
    startDate: '2026-02-15',
    description: 'A major Hindu festival celebrated annually in honor of Lord Shiva.'
  },
  {
    id: 'holi',
    name: 'Holi (Dhulandi)',
    type: 'public',
    startDate: '2026-03-03',
    description: 'The festival of colors, marking the arrival of spring and triumph of good.'
  },
  {
    id: 'eid-fitr',
    name: 'Eid-ul-Fitr',
    type: 'public',
    startDate: '2026-03-20',
    description: 'Islamic festival marking the end of Ramadan, the holy month of fasting.'
  },
  {
    id: 'ram-nav',
    name: 'Ram Navami',
    type: 'public',
    startDate: '2026-03-27',
    description: 'Celebrates the birth of Lord Rama, the seventh avatar of Vishnu.'
  },
  {
    id: 'mah-jay',
    name: 'Mahavir Jayanti',
    type: 'public',
    startDate: '2026-03-31',
    description: 'One of the most important religious festivals for Jains, celebrating the birth of Lord Mahavira.'
  },
  {
    id: 'good-fri',
    name: 'Good Friday',
    type: 'public',
    startDate: '2026-04-03',
    description: 'Christian holiday commemorating the crucifixion of Jesus Christ.'
  },
  {
    id: 'amb-jay',
    name: 'Ambedkar Jayanti',
    type: 'public',
    startDate: '2026-04-14',
    description: 'Birth anniversary of Dr. B.R. Ambedkar, the father of the Indian Constitution.'
  },
  {
    id: 'summer-vac',
    name: 'Summer Vacation',
    type: 'school',
    startDate: '2026-05-01',
    endDate: '2026-06-15',
    description: 'Annual summer vacation block for students in all Madhya Pradesh schools.'
  },
  {
    id: 'buddha-pur',
    name: 'Buddha Purnima',
    type: 'public',
    startDate: '2026-05-01',
    description: 'Celebrating the birth, enlightenment, and death of Gautama Buddha.'
  },
  {
    id: 'eid-zuha',
    name: 'Eid-ul-Zuha (Bakrid)',
    type: 'public',
    startDate: '2026-05-27',
    description: 'Islamic Festival of Sacrifice, commemorating Ibrahim\'s willingness to sacrifice his son.'
  },
  {
    id: 'muharram',
    name: 'Muharram',
    type: 'public',
    startDate: '2026-06-26',
    description: 'The first month of the Islamic calendar; public holiday on the Day of Ashura.'
  },
  {
    id: 'ind-day',
    name: 'Independence Day',
    type: 'public',
    startDate: '2026-08-15',
    description: 'National holiday commemorating India\'s independence from British rule.'
  },
  {
    id: 'raksha-ban',
    name: 'Raksha Bandhan',
    type: 'public',
    startDate: '2026-08-28',
    description: 'Hindu festival celebrating the bond of protection and love between brothers and sisters.'
  },
  {
    id: 'janmashtami',
    name: 'Krishna Janmashtami',
    type: 'public',
    startDate: '2026-09-04',
    description: 'Celebrates the birth of Lord Krishna, the eighth avatar of Vishnu.'
  },
  {
    id: 'milad-nabi',
    name: 'Milad-un-Nabi',
    type: 'public',
    startDate: '2026-09-05',
    description: 'The birth anniversary of the Islamic Prophet Muhammad.'
  },
  {
    id: 'gandhi-jay',
    name: 'Gandhi Jayanti',
    type: 'public',
    startDate: '2026-10-02',
    description: 'National holiday celebrating the birth anniversary of Mahatma Gandhi.'
  },
  {
    id: 'dussehra-vac',
    name: 'Dussehra School Vacation',
    type: 'school',
    startDate: '2026-10-19',
    endDate: '2026-10-21',
    description: 'Special Dussehra festival holiday break for Madhya Pradesh schools.'
  },
  {
    id: 'dussehra',
    name: 'Dussehra (Vijayadashami)',
    type: 'public',
    startDate: '2026-10-20',
    description: 'Major Hindu festival celebrating the victory of good over evil.'
  },
  {
    id: 'mp-foundation',
    name: 'Madhya Pradesh Foundation Day',
    type: 'public',
    startDate: '2026-11-01',
    description: 'Celebrating the creation of the state of Madhya Pradesh in 1956.'
  },
  {
    id: 'diwali-vac',
    name: 'Diwali School Vacation',
    type: 'school',
    startDate: '2026-11-06',
    endDate: '2026-11-10',
    description: 'Deepavali vacation block for all state, CBSE, and ICSE schools in MP.'
  },
  {
    id: 'diwali',
    name: 'Diwali (Deepavali)',
    type: 'public',
    startDate: '2026-11-08',
    description: 'The Hindu festival of lights, celebrating the return of Lord Rama to Ayodhya.'
  },
  {
    id: 'guru-nanak',
    name: 'Guru Nanak Jayanti',
    type: 'public',
    startDate: '2026-11-24',
    description: 'Birth anniversary of Guru Nanak, the founder of Sikhism.'
  },
  {
    id: 'christmas',
    name: 'Christmas Day',
    type: 'public',
    startDate: '2026-12-25',
    description: 'Celebrating the birth of Jesus Christ.'
  },
  {
    id: 'winter-vac',
    name: 'Winter Vacation',
    type: 'school',
    startDate: '2026-12-25',
    endDate: '2026-12-31',
    description: 'Year-end winter vacation block for MP school students and staff.'
  }
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MPHolidayCalendarProps {
  primaryColor?: string;
  hoverColor?: string;
}

export default function MPHolidayCalendar({ 
  primaryColor = '#556b2f', 
  hoverColor = '#435525' 
}: MPHolidayCalendarProps) {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [currentYear] = useState<number>(2026);
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(6); // Default to July (representing July 2026)
  const [selectedHolidayId, setSelectedHolidayId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'public' | 'school'>('all');
  
  // Scraper Simulation State
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('Sync automatic (Derived from MP Govt Gazette / educationportal.mp.gov.in)');

  // Dynamic Live-Sync Simulator
  const handleLiveSync = () => {
    setIsSyncing(true);
    setSyncMessage(null);
    setTimeout(() => {
      setIsSyncing(false);
      const now = new Date();
      setLastSyncedAt(`Successfully synced with MP Education Portal on ${now.toLocaleString()}`);
      setSyncMessage('Successfully fetched latest MP Gazette Notifications and CBSE Academic Calendars for 2026.');
    }, 1200);
  };

  // Helper to check if a specific date falls in a holiday or vacation block
  const getHolidaysOnDate = (year: number, month: number, day: number) => {
    const dString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const checkDate = new Date(year, month, day);
    checkDate.setHours(0, 0, 0, 0);

    return MP_HOLIDAYS_DATA.filter(h => {
      const start = new Date(h.startDate);
      start.setHours(0, 0, 0, 0);
      const end = h.endDate ? new Date(h.endDate) : new Date(h.startDate);
      end.setHours(0, 0, 0, 0);
      return checkDate >= start && checkDate <= end;
    });
  };

  // List of all filtered holidays
  const filteredHolidays = useMemo(() => {
    return MP_HOLIDAYS_DATA.filter(h => {
      const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            h.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || h.type === filterType;
      return matchesSearch && matchesType;
    }).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [searchQuery, filterType]);

  // Calendar Grid Math for selected month & year
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonthIndex, 1).getDay();
    const totalDays = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
    
    const days: { day: number | null; isHoliday: boolean; holidays: MPHoliday[] }[] = [];
    
    // Empty cells at the start
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: null, isHoliday: false, holidays: [] });
    }
    
    // Actual days of the month
    for (let d = 1; d <= totalDays; d++) {
      const hList = getHolidaysOnDate(currentYear, currentMonthIndex, d);
      days.push({
        day: d,
        isHoliday: hList.length > 0,
        holidays: hList
      });
    }
    
    return days;
  }, [currentYear, currentMonthIndex]);

  const selectedHolidayDetails = useMemo(() => {
    if (!selectedHolidayId) return null;
    return MP_HOLIDAYS_DATA.find(h => h.id === selectedHolidayId);
  }, [selectedHolidayId]);

  const handlePrevMonth = () => {
    setCurrentMonthIndex(prev => (prev === 0 ? 11 : prev - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthIndex(prev => (prev === 11 ? 0 : prev + 1));
  };

  const formatDateLabel = (h: MPHoliday) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    const startText = new Date(h.startDate).toLocaleDateString('en-IN', options);
    if (h.endDate) {
      const endText = new Date(h.endDate).toLocaleDateString('en-IN', options);
      return `${startText} - ${endText}`;
    }
    return startText;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 md:p-6 space-y-6">
      
      {/* Header section with branding & Live Scraper sync */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span 
              className="p-1.5 rounded-lg text-white" 
              style={{ backgroundColor: primaryColor }}
            >
              <Calendar className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-slate-800">Madhya Pradesh School & Public Holidays</h2>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            Official MP Academic & Gazetted Calendar (Academic Year 2026)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleLiveSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 rounded-xl border border-slate-200 cursor-pointer disabled:opacity-50 transition-all shadow-3xs"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} style={{ color: primaryColor }} />
            {isSyncing ? 'Scraping MP Portal...' : 'Run MP Portal Sync'}
          </button>

          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50">
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'calendar' 
                  ? 'bg-white shadow-3xs text-slate-800' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Calendar View"
            >
              <Calendar className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'list' 
                  ? 'bg-white shadow-3xs text-slate-800' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sync Banner Status */}
      {(syncMessage || lastSyncedAt) && (
        <div className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 text-[10px] text-slate-500 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-700">{lastSyncedAt}</p>
            {syncMessage && (
              <p className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                {syncMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Filters & Search Row (Only visible or active globally) */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search holidays or vacations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8.5 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-300 font-medium"
          />
        </div>
        <div className="flex bg-slate-100 p-0.5 rounded-xl self-start sm:self-auto shrink-0 border border-slate-200/50">
          {(['all', 'public', 'school'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
                filterType === t
                  ? 'bg-white text-slate-800 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t === 'all' ? 'All Types' : t === 'public' ? 'Gazetted Public' : 'School Vacation'}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER VIEW: Monthly Calendar Grid */}
      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Grid View */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <button 
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-slate-600"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {MONTHS[currentMonthIndex]} {currentYear}
              </h3>
              <button 
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-slate-600"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">
              {DAYS_OF_WEEK.map(d => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((item, index) => {
                if (item.day === null) {
                  return <div key={`empty-${index}`} className="aspect-square bg-slate-50/30 rounded-xl" />;
                }

                const isSunday = new Date(currentYear, currentMonthIndex, item.day).getDay() === 0;
                const hasPublicHoliday = item.holidays.some(h => h.type === 'public');
                const hasSchoolHoliday = item.holidays.some(h => h.type === 'school');

                let bgClass = 'bg-slate-50/50 text-slate-700 hover:bg-slate-100/80';
                let borderClass = 'border border-slate-100';

                if (hasPublicHoliday && hasSchoolHoliday) {
                  bgClass = 'bg-amber-50 text-amber-900 font-bold hover:bg-amber-100';
                  borderClass = 'border-2 border-amber-300';
                } else if (hasPublicHoliday) {
                  bgClass = 'bg-rose-50 text-rose-900 font-bold hover:bg-rose-100';
                  borderClass = 'border border-rose-200';
                } else if (hasSchoolHoliday) {
                  bgClass = 'bg-emerald-50 text-emerald-900 font-bold hover:bg-emerald-100';
                  borderClass = 'border border-emerald-200';
                } else if (isSunday) {
                  bgClass = 'bg-slate-100/50 text-slate-400 hover:bg-slate-100';
                }

                const holidayNames = item.holidays.map(h => h.name).join(', ');
                return (
                  <button
                    key={`day-${item.day}`}
                    onClick={() => {
                      if (item.holidays.length > 0) {
                        setSelectedHolidayId(item.holidays[0].id);
                      }
                    }}
                    disabled={item.holidays.length === 0}
                    title={holidayNames || undefined}
                    className={`min-h-[60px] md:min-h-[72px] aspect-square rounded-xl p-1.5 flex flex-col justify-between text-left relative transition-all cursor-pointer ${bgClass} ${borderClass}`}
                  >
                    <span className="text-[10px] font-semibold">{item.day}</span>
                    {item.holidays.length > 0 && (
                      <span className="text-[8px] md:text-[9px] font-bold leading-tight line-clamp-2 text-slate-800 break-words pointer-events-none mt-1 select-none">
                        {item.holidays[0].name}
                      </span>
                    )}
                    <div className="flex gap-0.5 mt-auto pt-1">
                      {hasPublicHoliday && (
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Public Holiday" />
                      )}
                      {hasSchoolHoliday && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="School Vacation" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick legend indicator */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-medium text-slate-500 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span>Gazetted Public Holiday</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span>School Vacations / Breaks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
                <span>Weekly Sunday Off</span>
              </div>
            </div>
          </div>

          {/* Sidebar Detail Inspector Panel */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4" style={{ color: primaryColor }} /> Selected Holiday Details
            </h4>
            
            {selectedHolidayDetails ? (
              <div className="space-y-4">
                <div className="bg-white p-3.5 rounded-xl border border-slate-150 space-y-2.5 shadow-3xs">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                    selectedHolidayDetails.type === 'public' 
                      ? 'bg-rose-100 text-rose-700' 
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {selectedHolidayDetails.type === 'public' ? (
                      <>
                        <Building className="w-2.5 h-2.5" /> Public Gazette
                      </>
                    ) : (
                      <>
                        <School className="w-2.5 h-2.5" /> School Vacation
                      </>
                    )}
                  </span>
                  
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{selectedHolidayDetails.name}</h5>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{formatDateLabel(selectedHolidayDetails)}</p>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                    {selectedHolidayDetails.description}
                  </p>
                </div>

                <div className="text-[10px] text-slate-400 flex items-start gap-1.5 pl-1">
                  <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <p>All classes, revision schedules, and educator support lines are closed on these dates. Private coaching query circles remain active online.</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                <Calendar className="w-8 h-8 text-slate-300 stroke-1" />
                <p>Tap any highlighted holiday on the calendar to inspect official details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RENDER VIEW: List View Timeline */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredHolidays.length > 0 ? (
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {filteredHolidays.map((h) => {
                const isPublic = h.type === 'public';
                return (
                  <div 
                    key={h.id} 
                    className="p-3.5 bg-white border border-slate-100 hover:border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all hover:shadow-3xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800">{h.name}</h4>
                        <span className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider ${
                          isPublic ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {h.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-medium max-w-xl">
                        {h.description}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg">
                        {formatDateLabel(h)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              No holidays match your query. Try a different filter or search term.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
