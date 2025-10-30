import React, { useState, ChangeEvent, useEffect } from 'react';
import { SchoolInfo, Teacher, TeachingSession } from '../types';
import { useNotifier } from '../App';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';
import { PlusIcon } from './icons/PlusIcon';

type ActiveSessionView = 'SeninPagi' | 'Pagi' | 'Siang';

interface SettingsProps {
    schoolInfo: SchoolInfo;
    onSchoolInfoUpdate: (info: SchoolInfo) => void;
    teachers: Teacher[];
    onTeachersUpdate: (teachers: Teacher[]) => void;
    sessionsSeninPagi: TeachingSession[];
    onSessionsSeninPagiUpdate: (sessions: TeachingSession[]) => void;
    sessionsPagi: TeachingSession[];
    onSessionsPagiUpdate: (sessions: TeachingSession[]) => void;
    sessionsSiang: TeachingSession[];
    onSessionsSiangUpdate: (sessions: TeachingSession[]) => void;
    classes: string[];
    onClassesUpdate: (classes: string[]) => void;
}

const SettingsCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold text-emerald-800 mb-4 border-b pb-2">{title}</h3>
        <div className="space-y-4">{children}</div>
    </div>
);

const Settings: React.FC<SettingsProps> = ({
    schoolInfo, onSchoolInfoUpdate,
    teachers, onTeachersUpdate,
    sessionsSeninPagi, onSessionsSeninPagiUpdate,
    sessionsPagi, onSessionsPagiUpdate,
    sessionsSiang, onSessionsSiangUpdate,
    classes, onClassesUpdate
}) => {
    const { addNotification } = useNotifier();
    
    // State for School Info
    const [localSchoolInfo, setLocalSchoolInfo] = useState(schoolInfo);

    // State for Teacher Management
    const [newTeacherName, setNewTeacherName] = useState('');
    const [editingTeacher, setEditingTeacher] = useState<{ id: number, name: string } | null>(null);

    // State for Session Management
    const [localSessionsSeninPagi, setLocalSessionsSeninPagi] = useState(sessionsSeninPagi);
    const [localSessionsPagi, setLocalSessionsPagi] = useState(sessionsPagi);
    const [localSessionsSiang, setLocalSessionsSiang] = useState(sessionsSiang);
    const [activeSessionView, setActiveSessionView] = useState<ActiveSessionView>('Pagi');

    // State for Class Management
    const [newClassName, setNewClassName] = useState('');

    useEffect(() => {
        setLocalSchoolInfo(schoolInfo);
    }, [schoolInfo]);
    
    useEffect(() => {
        setLocalSessionsSeninPagi(sessionsSeninPagi);
    }, [sessionsSeninPagi]);

    useEffect(() => {
        setLocalSessionsPagi(sessionsPagi);
    }, [sessionsPagi]);

    useEffect(() => {
        setLocalSessionsSiang(sessionsSiang);
    }, [sessionsSiang]);

    const handleSchoolInfoSave = () => {
        onSchoolInfoUpdate(localSchoolInfo);
        addNotification('Informasi sekolah berhasil disimpan!', 'success');
    };
    
    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setLocalSchoolInfo({ ...localSchoolInfo, logoUrl: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddTeacher = () => {
        if (newTeacherName.trim()) {
            const newId = teachers.length > 0 ? Math.max(...teachers.map(t => t.id)) + 1 : 1;
            onTeachersUpdate([...teachers, { id: newId, name: newTeacherName.trim() }]);
            setNewTeacherName('');
            addNotification('Guru berhasil ditambahkan.', 'success');
        }
    };

    const handleUpdateTeacher = () => {
        if(editingTeacher) {
            onTeachersUpdate(teachers.map(t => t.id === editingTeacher.id ? { ...t, name: editingTeacher.name } : t));
            setEditingTeacher(null);
            addNotification('Nama guru berhasil diperbarui.', 'success');
        }
    };
    
    const handleDeleteTeacher = (teacherId: number) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus guru ini? Ini akan menghapus jadwal mereka juga.')) {
            onTeachersUpdate(teachers.filter(t => t.id !== teacherId));
            addNotification('Guru berhasil dihapus.', 'info');
        }
    };

    const handleSessionsSave = () => {
        onSessionsSeninPagiUpdate(localSessionsSeninPagi);
        onSessionsPagiUpdate(localSessionsPagi);
        onSessionsSiangUpdate(localSessionsSiang);
        addNotification('Jam pelajaran berhasil disimpan!', 'success');
    }

    const handleAddClass = () => {
        if (newClassName.trim() && !classes.includes(newClassName.trim().toUpperCase())) {
            onClassesUpdate([...classes, newClassName.trim().toUpperCase()].sort());
            setNewClassName('');
            addNotification('Kelas berhasil ditambahkan.', 'success');
        }
    };

    const handleDeleteClass = (className: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus kelas ini?')) {
            onClassesUpdate(classes.filter(c => c !== className));
            addNotification('Kelas berhasil dihapus.', 'info');
        }
    };
    
    const getActiveSessions = () => {
        switch(activeSessionView) {
            case 'SeninPagi': return localSessionsSeninPagi;
            case 'Pagi': return localSessionsPagi;
            case 'Siang': return localSessionsSiang;
            default: return [];
        }
    };

    const setActiveSessions = (newSessions: TeachingSession[]) => {
         switch(activeSessionView) {
            case 'SeninPagi': setLocalSessionsSeninPagi(newSessions); break;
            case 'Pagi': setLocalSessionsPagi(newSessions); break;
            case 'Siang': setLocalSessionsSiang(newSessions); break;
        }
    };

    return (
        <div className="space-y-8">
            <div className="p-4 bg-emerald-600 text-white rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold">Pengaturan Aplikasi</h2>
                <p className="mt-1 text-emerald-100 text-sm">Sesuaikan informasi sekolah, daftar guru, jam pelajaran, dan kelas.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    {/* School Identity */}
                    <SettingsCard title="Identitas Sekolah">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nama Madrasah</label>
                            <input type="text" value={localSchoolInfo.name} onChange={e => setLocalSchoolInfo({...localSchoolInfo, name: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tagline/Deskripsi Singkat</label>
                            <input type="text" value={localSchoolInfo.tagline} onChange={e => setLocalSchoolInfo({...localSchoolInfo, tagline: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Logo Sekolah</label>
                            <div className="mt-1 flex items-center gap-4">
                                <img src={localSchoolInfo.logoUrl} alt="Logo Preview" className="w-16 h-16 rounded-lg object-cover border-2 border-gray-200 bg-gray-100" />
                                <label htmlFor="logo-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                                    <span>Ubah Logo</span>
                                    <input id="logo-upload" name="logo-upload" type="file" className="sr-only" accept="image/*" onChange={handleLogoChange} />
                                </label>
                            </div>
                        </div>
                        <button onClick={handleSchoolInfoSave} className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow">Simpan Identitas</button>
                    </SettingsCard>

                     {/* Sessions */}
                    <SettingsCard title="Edit Waktu Jam Pelajaran">
                        <div className="flex mb-4 p-1 bg-gray-200 rounded-lg text-xs sm:text-sm">
                            <button onClick={() => setActiveSessionView('Pagi')} className={`flex-1 py-1.5 font-semibold rounded-md transition ${activeSessionView === 'Pagi' ? 'bg-white shadow text-emerald-700' : 'text-gray-600'}`}>Shift Pagi</button>
                            <button onClick={() => setActiveSessionView('Siang')} className={`flex-1 py-1.5 font-semibold rounded-md transition ${activeSessionView === 'Siang' ? 'bg-white shadow text-emerald-700' : 'text-gray-600'}`}>Shift Siang</button>
                            <button onClick={() => setActiveSessionView('SeninPagi')} className={`flex-1 py-1.5 font-semibold rounded-md transition ${activeSessionView === 'SeninPagi' ? 'bg-white shadow text-emerald-700' : 'text-gray-600'}`}>Senin Pagi (Khusus)</button>
                        </div>
                        {getActiveSessions().map((session, index) => (
                            <div key={`${activeSessionView}-${session.jam}`} className="flex items-center gap-4">
                                <span className="font-bold text-gray-600 w-20">Jam ke-{session.jam}</span>
                                <input 
                                    type="text" 
                                    value={session.time}
                                    onChange={(e) => {
                                        const newSessions = [...getActiveSessions()];
                                        newSessions[index].time = e.target.value;
                                        setActiveSessions(newSessions);
                                    }}
                                    className="w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                                />
                            </div>
                        ))}
                        <button onClick={handleSessionsSave} className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow">Simpan Waktu Pelajaran</button>
                    </SettingsCard>
                </div>

                <div className="space-y-8">
                     {/* Teachers */}
                    <SettingsCard title="Kelola Daftar Guru">
                        <div className="max-h-64 overflow-y-auto pr-2 space-y-2">
                            {teachers.map(teacher => (
                                <div key={teacher.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                                    {editingTeacher?.id === teacher.id ? (
                                        <input type="text" value={editingTeacher.name} onChange={e => setEditingTeacher({...editingTeacher, name: e.target.value})} className="flex-grow px-2 py-1 border border-gray-300 rounded-md" autoFocus/>
                                    ) : (
                                        <span className="text-gray-800">{teacher.name}</span>
                                    )}
                                    <div className="flex items-center gap-2">
                                        {editingTeacher?.id === teacher.id ? (
                                            <>
                                                <button onClick={handleUpdateTeacher} className="p-1.5 text-green-600 hover:bg-green-100 rounded-full"><CheckIcon /></button>
                                                <button onClick={() => setEditingTeacher(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full"><XIcon /></button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => setEditingTeacher({id: teacher.id, name: teacher.name})} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full"><PencilIcon /></button>
                                                <button onClick={() => handleDeleteTeacher(teacher.id)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-full"><TrashIcon /></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2 pt-4 border-t">
                             <input type="text" value={newTeacherName} onChange={e => setNewTeacherName(e.target.value)} placeholder="Nama guru baru" className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"/>
                             <button onClick={handleAddTeacher} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow flex-shrink-0 flex items-center gap-2"><PlusIcon/> Tambah</button>
                        </div>
                    </SettingsCard>

                     {/* Classes */}
                    <SettingsCard title="Kelola Kelas">
                        <div className="max-h-48 overflow-y-auto pr-2 space-y-2">
                             {classes.map(c => (
                                <div key={c} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                                    <span className="font-semibold text-gray-800">{c}</span>
                                    <button onClick={() => handleDeleteClass(c)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-full"><TrashIcon /></button>
                                </div>
                            ))}
                        </div>
                         <div className="flex gap-2 pt-4 border-t">
                             <input type="text" value={newClassName} onChange={e => setNewClassName(e.target.value)} placeholder="Nama kelas baru (e.g. 9C)" className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"/>
                             <button onClick={handleAddClass} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow flex-shrink-0 flex items-center gap-2"><PlusIcon/> Tambah</button>
                        </div>
                    </SettingsCard>
                </div>
            </div>
        </div>
    );
}

export default Settings;
