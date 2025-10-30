import React, { useState, useCallback, useEffect, createContext, useContext } from 'react';
import { TeacherAttendanceRecord, StudentAttendanceRecord, StudentAttendanceStatus, TeacherLessonStatus, Page, DailySchedule, SchoolInfo, Teacher, Student, TeachingSession, Shift, Notification as NotificationData, NotificationType } from './types';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_SCHEDULES, INITIAL_SESSIONS_PAGI, INITIAL_SESSIONS_SIANG, INITIAL_SESSIONS_SENIN_PAGI, INITIAL_SCHOOL_INFO, INITIAL_STUDENT_CLASSES } from './constants';
import Dashboard from './components/Dashboard';
import TeacherAttendance from './components/TeacherAttendance';
import StudentAttendance from './components/StudentAttendance';
import Settings from './components/Settings';
import MonthlyReport from './components/MonthlyReport';
import { NotificationContainer } from './components/Notification';
import { AcademicCapIcon } from './components/icons/AcademicCapIcon';
import { UserGroupIcon } from './components/icons/UserGroupIcon';
import { ChartPieIcon } from './components/icons/ChartPieIcon';
import { CogIcon } from './components/icons/CogIcon';
import { DocumentReportIcon } from './components/icons/DocumentReportIcon';
import { MenuIcon } from './components/icons/MenuIcon';
import { XIcon } from './components/icons/XIcon';

interface NotificationContextType {
    addNotification: (message: string, type: NotificationType) => void;
}

export const NotificationContext = createContext<NotificationContextType>({
    addNotification: () => {},
});

export const useNotifier = () => useContext(NotificationContext);

const App: React.FC = () => {
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [selectedShift, setSelectedShift] = useState<Shift>('Pagi');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    // Global App State
    const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(INITIAL_SCHOOL_INFO);
    const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
    const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
    const [sessionsSeninPagi, setSessionsSeninPagi] = useState<TeachingSession[]>(INITIAL_SESSIONS_SENIN_PAGI);
    const [sessionsPagi, setSessionsPagi] = useState<TeachingSession[]>(INITIAL_SESSIONS_PAGI);
    const [sessionsSiang, setSessionsSiang] = useState<TeachingSession[]>(INITIAL_SESSIONS_SIANG);
    const [studentClasses, setStudentClasses] = useState<string[]>(INITIAL_STUDENT_CLASSES);
    const [schedules, setSchedules] = useState<DailySchedule[]>(INITIAL_SCHEDULES);
    const [notifications, setNotifications] = useState<NotificationData[]>([]);

    // Attendance State
    const [teacherAttendance, setTeacherAttendance] = useState<TeacherAttendanceRecord>({});
    const [studentAttendance, setStudentAttendance] = useState<StudentAttendanceRecord>({});

    useEffect(() => {
        const updatedClasses = [...new Set(students.map(s => s.class))].sort();
        setStudentClasses(updatedClasses);
    }, [students]);
    
    const dismissNotification = (id: number) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const addNotification = useCallback((message: string, type: NotificationType) => {
        const id = Date.now();
        setNotifications((prev) => [...prev, { id, message, type }]);
    }, []);

    const handleTeacherAttendanceChange = useCallback((date: string, teacherId: number, jam: number, status: TeacherLessonStatus) => {
        setTeacherAttendance(prev => {
            const newAttendance = { ...prev };
            if (!newAttendance[date]) newAttendance[date] = {};
            if (!newAttendance[date][teacherId]) newAttendance[date][teacherId] = {};
            newAttendance[date][teacherId][jam] = status;
            return newAttendance;
        });
    }, []);

    const handleStudentAttendanceChange = useCallback((date: string, studentId: number, status: StudentAttendanceStatus) => {
        setStudentAttendance(prev => {
            const newAttendance = { ...prev };
            if (!newAttendance[date]) newAttendance[date] = {};
            
            // If status is 'Hadir', it's the default, so we remove the specific attendance record.
            if (status === 'Hadir') {
                delete newAttendance[date][studentId];
                // Clean up the date entry if it becomes empty
                if (Object.keys(newAttendance[date]).length === 0) {
                    delete newAttendance[date];
                }
            } else {
                newAttendance[date][studentId] = status;
            }
            return newAttendance;
        });
    }, []);

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard 
                          schedules={schedules} 
                          teacherAttendance={teacherAttendance} 
                          studentAttendance={studentAttendance}
                          students={students}
                          selectedShift={selectedShift}
                        />;
            case 'teachers':
                return <TeacherAttendance 
                          schedules={schedules} 
                          teachers={teachers}
                          sessionsSeninPagi={sessionsSeninPagi}
                          sessionsPagi={sessionsPagi}
                          sessionsSiang={sessionsSiang}
                          attendance={teacherAttendance} 
                          onAttendanceChange={handleTeacherAttendanceChange}
                          onSchedulesUpdate={setSchedules}
                          selectedShift={selectedShift}
                        />;
            case 'students':
                return <StudentAttendance 
                          students={students}
                          attendance={studentAttendance}
                          onAttendanceChange={handleStudentAttendanceChange}
                          studentClasses={studentClasses}
                          onStudentsUpdate={setStudents}
                          selectedShift={selectedShift}
                        />;
            case 'reports':
                return <MonthlyReport
                          teachers={teachers}
                          students={students}
                          studentClasses={studentClasses}
                          schedules={schedules}
                          teacherAttendance={teacherAttendance}
                          studentAttendance={studentAttendance}
                        />;
            case 'settings':
                return <Settings 
                            schoolInfo={schoolInfo} onSchoolInfoUpdate={setSchoolInfo}
                            teachers={teachers} onTeachersUpdate={setTeachers}
                            sessionsSeninPagi={sessionsSeninPagi} onSessionsSeninPagiUpdate={setSessionsSeninPagi}
                            sessionsPagi={sessionsPagi} onSessionsPagiUpdate={setSessionsPagi}
                            sessionsSiang={sessionsSiang} onSessionsSiangUpdate={setSessionsSiang}
                            classes={studentClasses} onClassesUpdate={setStudentClasses}
                        />;
            default:
                return <Dashboard schedules={schedules} teacherAttendance={teacherAttendance} studentAttendance={studentAttendance} students={students} selectedShift={selectedShift} />;
        }
    };
    
    const NavButton: React.FC<{ page: Page; label: string; icon: React.ReactNode }> = ({ page, label, icon }) => (
        <button
            onClick={() => {
                setCurrentPage(page);
                setIsMenuOpen(false);
            }}
            className={`flex flex-row items-center justify-start sm:justify-center sm:flex-col lg:flex-row w-full sm:w-auto text-base lg:text-sm font-medium px-4 py-3 rounded-lg transition-colors duration-200 ${
                currentPage === page 
                ? 'bg-emerald-700 text-white shadow-md' 
                : 'text-emerald-100 hover:bg-emerald-600 hover:text-white'
            }`}
        >
            {icon}
            <span className="ml-3 sm:mt-1 sm:ml-0 lg:mt-0 lg:ml-2">{label}</span>
        </button>
    );

    return (
        <NotificationContext.Provider value={{ addNotification }}>
            <div className="min-h-screen bg-gray-50 text-gray-800">
                <NotificationContainer notifications={notifications} onDismiss={dismissNotification} />
                <header className="bg-emerald-800 text-white shadow-lg sticky top-0 z-40">
                    <div className="container mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 p-4">
                        <div className="flex items-center w-full sm:w-auto">
                            <img src={schoolInfo.logoUrl} alt="Logo" className="w-12 h-12 rounded-lg mr-4 border-2 border-emerald-300 object-cover flex-shrink-0" />
                            <div>
                                <h1 className="text-xl font-bold tracking-wider">{schoolInfo.name}</h1>
                                <p className="text-sm text-emerald-200">{schoolInfo.tagline}</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 sm:gap-4">
                            <div className="flex bg-emerald-900/50 p-1 rounded-lg">
                                <button onClick={() => setSelectedShift('Pagi')} className={`px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium rounded-md transition ${selectedShift === 'Pagi' ? 'bg-white text-emerald-800 shadow' : 'text-white'}`}>Pagi</button>
                                <button onClick={() => setSelectedShift('Siang')} className={`px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium rounded-md transition ${selectedShift === 'Siang' ? 'bg-white text-emerald-800 shadow' : 'text-white'}`}>Siang</button>
                            </div>
                            {/* Desktop Navigation */}
                            <nav className="hidden sm:block">
                                <div className="flex gap-x-1 bg-emerald-900/50 p-1 rounded-xl">
                                    <NavButton page="dashboard" label="Dashboard" icon={<ChartPieIcon />} />
                                    <NavButton page="teachers" label="Guru" icon={<AcademicCapIcon />} />
                                    <NavButton page="students" label="Siswa" icon={<UserGroupIcon />} />
                                    <NavButton page="reports" label="Laporan" icon={<DocumentReportIcon />} />
                                    <NavButton page="settings" label="Pengaturan" icon={<CogIcon />} />
                                </div>
                            </nav>
                            {/* Mobile Menu Button */}
                            <div className="sm:hidden">
                                <button
                                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                                    className="inline-flex items-center justify-center p-2 rounded-md text-emerald-200 hover:text-white hover:bg-emerald-700 focus:outline-none"
                                    aria-controls="mobile-menu"
                                    aria-expanded={isMenuOpen}
                                >
                                    <span className="sr-only">Buka menu utama</span>
                                    {isMenuOpen ? <XIcon className="block h-6 w-6"/> : <MenuIcon className="block h-6 w-6"/>}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu Panel */}
                    {isMenuOpen && (
                        <nav className="sm:hidden" id="mobile-menu">
                            <div className="px-2 pt-2 pb-3 space-y-1">
                                <NavButton page="dashboard" label="Dashboard" icon={<ChartPieIcon />} />
                                <NavButton page="teachers" label="Guru" icon={<AcademicCapIcon />} />
                                <NavButton page="students" label="Siswa" icon={<UserGroupIcon />} />
                                <NavButton page="reports" label="Laporan" icon={<DocumentReportIcon />} />
                                <NavButton page="settings" label="Pengaturan" icon={<CogIcon />} />
                            </div>
                        </nav>
                    )}
                </header>
                
                <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                    {renderPage()}
                </main>

                <footer className="bg-emerald-800 text-white text-center p-4 mt-8">
                    <p className="text-sm text-emerald-200">&copy; {new Date().getFullYear()} {schoolInfo.name}. All rights reserved.</p>
                </footer>
            </div>
        </NotificationContext.Provider>
    );
};

export default App;
