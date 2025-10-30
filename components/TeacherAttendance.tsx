import React, { useState, useMemo } from 'react';
import { Teacher, DailySchedule, TeacherAttendanceRecord, TeacherLessonStatus, DayOfWeek, TeachingSession, Shift } from '../types';
import { useNotifier } from '../App';
import { DownloadIcon } from './icons/DownloadIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { AdjustmentsIcon } from './icons/AdjustmentsIcon';
import ScheduleEditor from './ScheduleEditor';
import { ClockIcon } from './icons/ClockIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface TeacherAttendanceProps {
    schedules: DailySchedule[];
    teachers: Teacher[];
    sessionsSeninPagi: TeachingSession[];
    sessionsPagi: TeachingSession[];
    sessionsSiang: TeachingSession[];
    attendance: TeacherAttendanceRecord;
    onAttendanceChange: (date: string, teacherId: number, jam: number, status: TeacherLessonStatus) => void;
    onSchedulesUpdate: (newSchedules: DailySchedule[]) => void;
    selectedShift: Shift;
}

const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const TeacherAttendance: React.FC<TeacherAttendanceProps> = ({ schedules, teachers, sessionsSeninPagi, sessionsPagi, sessionsSiang, attendance, onAttendanceChange, onSchedulesUpdate, selectedShift }) => {
    const [selectedDate, setSelectedDate] = useState(getTodayDateString());
    const [filterJam, setFilterJam] = useState<number | 'Semua'>('Semua');
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const { addNotification } = useNotifier();

    const { dayOfWeek, shiftSchedule } = useMemo(() => {
        const date = new Date(selectedDate + 'T00:00:00'); // Avoid timezone issues
        const dayIndex = date.getDay();
        const dayOfWeekStr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][dayIndex] as DayOfWeek;
        
        const scheduleForDay = schedules.find(s => s.day === dayOfWeekStr);
        let relevantSchedule = selectedShift === 'Pagi' ? scheduleForDay?.schedulesPagi : scheduleForDay?.schedulesSiang;

        // Apply hour filter
        if (relevantSchedule && filterJam !== 'Semua') {
            relevantSchedule = relevantSchedule
                .map(teacherSchedule => ({
                    ...teacherSchedule,
                    sessions: teacherSchedule.sessions.filter(session => session.jam === filterJam)
                }))
                .filter(teacherSchedule => teacherSchedule.sessions.length > 0);
        }

        return { dayOfWeek: dayOfWeekStr, shiftSchedule: relevantSchedule || [] };
    }, [selectedDate, schedules, selectedShift, filterJam]);

    const getTeacherName = (id: number) => teachers.find(t => t.id === id)?.name || 'Nama Tidak Ditemukan';

    const handleExportCSV = () => {
        let csvContent = `data:text/csv;charset=utf-8,Nama Guru,Total Jam,Jam Ke,Waktu,Kelas,Status Kehadiran\n`;

        shiftSchedule.forEach(schedule => {
            const teacherName = getTeacherName(schedule.teacherId);
            const totalJam = schedule.sessions.length;

            schedule.sessions.forEach((session, index) => {
                const status = attendance[selectedDate]?.[schedule.teacherId]?.[session.jam] || 'Belum Diabsen';
                const row = [
                    index === 0 ? `"${teacherName}"` : '',
                    index === 0 ? totalJam : '',
                    session.jam,
                    `"${session.time}"`,
                    session.class,
                    status
                ].join(',');
                csvContent += row + "\n";
            });
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `kehadiran_guru_${selectedShift}_${selectedDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addNotification('Data kehadiran guru berhasil diekspor!', 'success');
    };

    const getStatusColor = (status: TeacherLessonStatus) => {
        switch (status) {
            case 'Hadir': return 'bg-green-100 border-green-500';
            case 'Tidak Hadir': return 'bg-red-100 border-red-500';
            default: return 'bg-gray-100 border-gray-300';
        }
    };

    return (
        <div className="space-y-6">
            <ScheduleEditor 
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                schedules={schedules}
                teachers={teachers}
                sessionsSeninPagi={sessionsSeninPagi}
                sessionsPagi={sessionsPagi}
                sessionsSiang={sessionsSiang}
                onSave={onSchedulesUpdate}
            />
            <div className="p-6 bg-white rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-emerald-800">Rekap Kehadiran Guru - Shift {selectedShift}</h2>
                    <p className="text-gray-600">Pilih tanggal untuk melihat dan mencatat kehadiran guru sesuai jadwal.</p>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto flex-wrap">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <CalendarIcon />
                        </div>
                        <input 
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>
                     <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <ClockIcon />
                        </div>
                        <select 
                            value={filterJam}
                            onChange={(e) => setFilterJam(e.target.value === 'Semua' ? 'Semua' : Number(e.target.value))}
                            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 appearance-none bg-white"
                        >
                            <option value="Semua">Semua Jam</option>
                            {Array.from({ length: 8 }, (_, i) => i + 1).map(jam => (
                                <option key={jam} value={jam}>Jam ke-{jam}</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <ChevronDownIcon />
                        </div>
                    </div>
                     <button
                        onClick={() => setIsEditorOpen(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow"
                    >
                        <AdjustmentsIcon />
                        <span className="hidden sm:inline">Edit Jadwal</span>
                    </button>
                     <button 
                        onClick={handleExportCSV} 
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow"
                        disabled={!shiftSchedule || shiftSchedule.length === 0}
                    >
                        <DownloadIcon />
                        <span className="hidden sm:inline">Export CSV</span>
                    </button>
                </div>
            </div>

            <div className="text-center p-3 bg-emerald-100 text-emerald-800 rounded-lg">
                Jadwal untuk hari: <span className="font-bold">{dayOfWeek}, {new Date(selectedDate + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric'})}</span>
            </div>

            {shiftSchedule && shiftSchedule.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {shiftSchedule.sort((a,b)=>getTeacherName(a.teacherId).localeCompare(getTeacherName(b.teacherId))).map(schedule => (
                        <div key={schedule.teacherId} className="bg-white rounded-xl shadow-md overflow-hidden transition-shadow hover:shadow-lg">
                            <div className="p-4 bg-emerald-50 border-b border-emerald-200">
                                <h3 className="font-bold text-lg text-emerald-900">{getTeacherName(schedule.teacherId)}</h3>
                                <p className="text-sm text-gray-600">Total Jam Mengajar Hari Ini: {schedule.sessions.length}</p>
                            </div>
                            <div className="p-4 space-y-3">
                                {schedule.sessions.sort((a, b) => a.jam - b.jam).map(session => {
                                    const currentStatus = attendance[selectedDate]?.[schedule.teacherId]?.[session.jam] || 'Belum Diabsen';
                                    return (
                                        <div key={session.jam} className={`p-3 rounded-lg border-l-4 transition-colors ${getStatusColor(currentStatus)}`}>
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-bold text-gray-700">Jam ke-{session.jam} <span className="font-normal text-gray-500">({session.time})</span></p>
                                                    <p className="text-sm text-emerald-700 font-semibold">Kelas: {session.class}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => onAttendanceChange(selectedDate, schedule.teacherId, session.jam, 'Hadir')} className={`px-3 py-1 text-xs font-bold rounded-full transition-transform transform hover:scale-105 ${currentStatus === 'Hadir' ? 'bg-green-500 text-white' : 'bg-green-200 text-green-800'}`}>Hadir</button>
                                                    <button onClick={() => onAttendanceChange(selectedDate, schedule.teacherId, session.jam, 'Tidak Hadir')} className={`px-3 py-1 text-xs font-bold rounded-full transition-transform transform hover:scale-105 ${currentStatus === 'Tidak Hadir' ? 'bg-red-500 text-white' : 'bg-red-200 text-red-800'}`}>Tidak</button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-white rounded-xl shadow-md">
                    <p className="text-gray-500">Tidak ada jadwal mengajar pada shift dan tanggal yang dipilih.</p>
                </div>
            )}
        </div>
    );
};

export default TeacherAttendance;