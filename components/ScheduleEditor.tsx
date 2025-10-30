import React, { useState, useEffect, useMemo } from 'react';
import { DailySchedule, Teacher, DayOfWeek, TeacherSchedule, TeachingSession, Shift } from '../types';
import { useNotifier } from '../App';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ScheduleEditorProps {
    isOpen: boolean;
    onClose: () => void;
    schedules: DailySchedule[];
    teachers: Teacher[];
    sessionsSeninPagi: TeachingSession[];
    sessionsPagi: TeachingSession[];
    sessionsSiang: TeachingSession[];
    onSave: (newSchedules: DailySchedule[]) => void;
}

const DAYS: DayOfWeek[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const ScheduleEditor: React.FC<ScheduleEditorProps> = ({ isOpen, onClose, schedules, teachers, sessionsSeninPagi, sessionsPagi, sessionsSiang, onSave }) => {
    const [editedSchedules, setEditedSchedules] = useState<DailySchedule[]>([]);
    const [activeDay, setActiveDay] = useState<DayOfWeek>('Senin');
    const [activeShift, setActiveShift] = useState<Shift>('Pagi');
    const [teacherToAdd, setTeacherToAdd] = useState<string>('');
    const { addNotification } = useNotifier();

    const currentShiftSessions = useMemo(() => {
        if (activeDay === 'Senin' && activeShift === 'Pagi') {
            return sessionsSeninPagi;
        }
        return activeShift === 'Pagi' ? sessionsPagi : sessionsSiang;
    }, [activeDay, activeShift, sessionsSeninPagi, sessionsPagi, sessionsSiang]);

    useEffect(() => {
        if (isOpen) {
            setEditedSchedules(JSON.parse(JSON.stringify(schedules)));
            setActiveDay('Senin');
            setActiveShift('Pagi');
        }
    }, [isOpen, schedules]);

    const handleSave = () => {
        onSave(editedSchedules);
        addNotification('Jadwal berhasil diperbarui.', 'success');
        onClose();
    };

    const handleSessionChange = (teacherId: number, sessionIndex: number, field: 'jam' | 'class', value: string | number) => {
        const newSchedules = JSON.parse(JSON.stringify(editedSchedules));
        const daySchedule = newSchedules.find((d: DailySchedule) => d.day === activeDay);
        if (!daySchedule) return;

        const scheduleKey = activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang';
        const teacherSchedule = daySchedule[scheduleKey].find((s: TeacherSchedule) => s.teacherId === teacherId);
        if (!teacherSchedule) return;

        const session = teacherSchedule.sessions[sessionIndex];
        if(field === 'jam') {
            session.jam = Number(value);
            const matchingSession = currentShiftSessions.find(s => s.jam === Number(value));
            session.time = matchingSession ? matchingSession.time : "N/A";
        } else {
             session.class = String(value);
        }

        setEditedSchedules(newSchedules);
    };

    const handleAddSession = (teacherId: number) => {
        const newSchedules = JSON.parse(JSON.stringify(editedSchedules));
        const daySchedule = newSchedules.find((d: DailySchedule) => d.day === activeDay);
        if (!daySchedule) return;

        const scheduleKey = activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang';
        const teacherSchedule = daySchedule[scheduleKey].find((s: TeacherSchedule) => s.teacherId === teacherId);
        if (!teacherSchedule || currentShiftSessions.length === 0) return;
        
        teacherSchedule.sessions.push({ jam: currentShiftSessions[0].jam, time: currentShiftSessions[0].time, class: '' });
        setEditedSchedules(newSchedules);
    };
    
    const handleRemoveSession = (teacherId: number, sessionIndex: number) => {
        const newSchedules = JSON.parse(JSON.stringify(editedSchedules));
        const daySchedule = newSchedules.find((d: DailySchedule) => d.day === activeDay);
        if (!daySchedule) return;

        const scheduleKey = activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang';
        const teacherSchedule = daySchedule[scheduleKey].find((s: TeacherSchedule) => s.teacherId === teacherId);
        if (!teacherSchedule) return;
        
        teacherSchedule.sessions.splice(sessionIndex, 1);
        
        if (teacherSchedule.sessions.length === 0) {
            daySchedule[scheduleKey] = daySchedule[scheduleKey].filter((s: TeacherSchedule) => s.teacherId !== teacherId);
        }

        setEditedSchedules(newSchedules);
    };

    const handleAddTeacherToDay = () => {
        const teacherId = parseInt(teacherToAdd, 10);
        if (!teacherId || currentShiftSessions.length === 0) return;

        const newSchedules = JSON.parse(JSON.stringify(editedSchedules));
        const daySchedule = newSchedules.find((d: DailySchedule) => d.day === activeDay);
        if (!daySchedule) return;

        const scheduleKey = activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang';
        const teacherExists = daySchedule[scheduleKey].some((s: TeacherSchedule) => s.teacherId === teacherId);
        if (teacherExists) return;

        daySchedule[scheduleKey].push({
            teacherId: teacherId,
            sessions: [{ jam: currentShiftSessions[0].jam, time: currentShiftSessions[0].time, class: '' }]
        });
        
        setEditedSchedules(newSchedules);
        setTeacherToAdd('');
    };

    const teachersOnActiveDayAndShift = useMemo(() => {
        const daySchedule = editedSchedules.find(d => d.day === activeDay);
        if (!daySchedule) return [];
        const scheduleKey = activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang';
        return daySchedule[scheduleKey].map((s: TeacherSchedule) => s.teacherId);
    }, [editedSchedules, activeDay, activeShift]);

    const availableTeachers = useMemo(() => {
        return teachers.filter(t => !teachersOnActiveDayAndShift.includes(t.id));
    }, [teachers, teachersOnActiveDayAndShift]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
                <header className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-emerald-800">Edit Jadwal Guru</h2>
                </header>
                
                <div className="flex flex-grow overflow-hidden">
                    <nav className="w-48 border-r border-gray-200 bg-gray-50 p-2">
                        <ul className="space-y-1">
                            {DAYS.map(day => (
                                <li key={day}>
                                    <button 
                                        onClick={() => setActiveDay(day)}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeDay === day ? 'bg-emerald-100 text-emerald-800' : 'text-gray-600 hover:bg-gray-200'}`}
                                    >
                                        {day}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <main className="flex-1 p-4 overflow-y-auto">
                        <div className="flex mb-4 p-1 bg-gray-200 rounded-lg">
                            <button onClick={() => setActiveShift('Pagi')} className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition ${activeShift === 'Pagi' ? 'bg-white shadow text-emerald-700' : 'text-gray-600'}`}>Shift Pagi</button>
                            <button onClick={() => setActiveShift('Siang')} className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition ${activeShift === 'Siang' ? 'bg-white shadow text-emerald-700' : 'text-gray-600'}`}>Shift Siang</button>
                        </div>

                        <div className="space-y-4">
                            {(editedSchedules.find(d => d.day === activeDay)?.[activeShift === 'Pagi' ? 'schedulesPagi' : 'schedulesSiang'] || [])
                            .sort((a,b) => teachers.find(t=>t.id===a.teacherId)!.name.localeCompare(teachers.find(t=>t.id===b.teacherId)!.name))
                            .map(ts => (
                                <div key={ts.teacherId} className="bg-white border border-gray-200 rounded-lg p-3">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-bold text-gray-800">{teachers.find(t => t.id === ts.teacherId)?.name}</h4>
                                        <button onClick={() => handleAddSession(ts.teacherId)} className="flex items-center gap-1 text-xs px-2 py-1 bg-emerald-500 text-white rounded-md hover:bg-emerald-600">
                                            <PlusIcon className="h-4 w-4" /> Tambah Jam
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                    {ts.sessions.map((session, index) => (
                                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                                            <select
                                                value={session.jam}
                                                onChange={e => handleSessionChange(ts.teacherId, index, 'jam', e.target.value)}
                                                className="p-1 border border-gray-300 rounded-md text-sm"
                                            >
                                                {currentShiftSessions.map(s => <option key={s.jam} value={s.jam}>Jam ke-{s.jam} ({s.time})</option>)}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Kelas"
                                                value={session.class}
                                                onChange={e => handleSessionChange(ts.teacherId, index, 'class', e.target.value)}
                                                className="p-1 border border-gray-300 rounded-md text-sm w-full"
                                            />
                                            <button onClick={() => handleRemoveSession(ts.teacherId, index)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-full">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    ))}
                                    </div>
                                </div>
                            ))}
                            <div className="pt-4 mt-4 border-t">
                                <h4 className="font-bold text-gray-800 mb-2">Tambah Guru ke Jadwal ({activeShift})</h4>
                                <div className="flex gap-2">
                                    <select 
                                        value={teacherToAdd} 
                                        onChange={e => setTeacherToAdd(e.target.value)}
                                        className="p-2 border border-gray-300 rounded-md text-sm flex-grow"
                                    >
                                        <option value="">Pilih Guru</option>
                                        {availableTeachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                    <button onClick={handleAddTeacherToDay} disabled={!teacherToAdd} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300">
                                        Tambah
                                    </button>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>

                <footer className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Simpan Perubahan</button>
                </footer>
            </div>
        </div>
    );
};

export default ScheduleEditor;
