import React, { useState, useMemo, useRef } from 'react';
import { Student, StudentAttendanceRecord, StudentAttendanceStatus, Shift } from '../types';
import { useNotifier } from '../App';
import { DownloadIcon } from './icons/DownloadIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { UploadIcon } from './icons/UploadIcon';

interface StudentAttendanceProps {
    students: Student[];
    attendance: StudentAttendanceRecord;
    onAttendanceChange: (date: string, studentId: number, status: StudentAttendanceStatus) => void;
    studentClasses: string[];
    onStudentsUpdate: (students: Student[]) => void;
    selectedShift: Shift;
}

const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const STATUS_BUTTONS: { status: StudentAttendanceStatus; label: string; color: string; textColor: string }[] = [
    { status: 'Hadir', label: 'Hadir', color: 'bg-green-500', textColor: 'text-white' },
    { status: 'Sakit', label: 'Sakit', color: 'bg-yellow-500', textColor: 'text-white' },
    { status: 'Izin', label: 'Izin', color: 'bg-blue-500', textColor: 'text-white' },
    { status: 'Alpha', label: 'Alpha', color: 'bg-gray-600', textColor: 'text-white' },
];

const StudentAttendance: React.FC<StudentAttendanceProps> = ({ students, attendance, onAttendanceChange, studentClasses, onStudentsUpdate, selectedShift }) => {
    const [selectedDate, setSelectedDate] = useState(getTodayDateString());
    const [filterClass, setFilterClass] = useState('Semua');
    const [searchTerm, setSearchTerm] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addNotification } = useNotifier();

    const filteredStudents = useMemo(() => {
        return students
            .filter(student => student.shift === selectedShift)
            .filter(student => filterClass === 'Semua' || student.class === filterClass)
            .filter(student => 
                student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                student.nisn.includes(searchTerm)
            );
    }, [students, filterClass, searchTerm, selectedShift]);
    
    const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,NISN,Nama Siswa,Kelas,Shift,Status Kehadiran\n";

        filteredStudents.forEach(student => {
            const status = attendance[selectedDate]?.[student.id] || 'Hadir';
            const row = [
                `"${student.nisn}"`,
                `"${student.name}"`,
                student.class,
                student.shift,
                status
            ].join(',');
            csvContent += row + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `kehadiran_siswa_${selectedShift}_${selectedDate}_${filterClass}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addNotification('Data kehadiran siswa berhasil diekspor!', 'success');
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };
    
    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) {
                addNotification('File kosong atau tidak dapat dibaca.', 'error');
                return;
            }
            try {
                const newStudents: Student[] = [];
                const rows = text.split('\n').slice(1).filter(row => row.trim() !== ''); // Skip header and empty lines

                rows.forEach((row, index) => {
                    const columns = row.split(',').map(col => col.trim().replace(/"/g, ''));
                    if (columns.length < 4) {
                        console.warn(`Melewatkan baris data ${index + 1}: format tidak lengkap.`);
                        return;
                    }

                    const [nisn, name, studentClass, shift] = columns;
                    const validatedShift: Shift = (shift?.toLowerCase() === 'siang') ? 'Siang' : 'Pagi';

                    if (nisn && name && studentClass) {
                        newStudents.push({
                            id: 101 + index, // Generate new simple ID
                            nisn,
                            name,
                            class: studentClass,
                            shift: validatedShift,
                        });
                    }
                });

                if (newStudents.length > 0) {
                    onStudentsUpdate(newStudents);
                    addNotification(`${newStudents.length} data siswa berhasil diimpor!`, 'success');
                } else {
                     addNotification('Tidak ada data siswa yang valid ditemukan. Format: nisn,name,class,shift (header required)', 'info');
                }
            } catch (error) {
                console.error("Error parsing CSV:", error);
                addNotification('Gagal mengimpor file. Pastikan format file CSV sudah benar (nisn,name,class,shift).', 'error');
            }
        };

        reader.onerror = () => {
            addNotification('Gagal membaca file.', 'error');
        };
        
        reader.readAsText(file);
        event.target.value = '';
    };

    return (
        <div className="space-y-6">
             <div className="p-6 bg-white rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-emerald-800">Rekap Kehadiran Siswa - Shift {selectedShift}</h2>
                <p className="text-gray-600 mt-1">Filter, cari, dan catat kehadiran siswa dengan mudah.</p>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Date Picker */}
                    <div className="relative">
                        <label className="text-sm font-medium text-gray-700">Tanggal</label>
                        <div className="absolute inset-y-0 left-0 pl-3 pt-6 flex items-center pointer-events-none">
                            <CalendarIcon />
                        </div>
                        <input 
                            type="date"
                            value={selectedDate}
                            onChange={e => setSelectedDate(e.target.value)}
                            className="w-full mt-1 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>
                    {/* Class Filter */}
                    <div className="relative">
                        <label className="text-sm font-medium text-gray-700">Kelas</label>
                        <div className="absolute inset-y-0 right-0 pr-3 pt-6 flex items-center pointer-events-none">
                           <ChevronDownIcon />
                        </div>
                        <select 
                            value={filterClass} 
                            onChange={e => setFilterClass(e.target.value)} 
                            className="w-full mt-1 appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            <option>Semua</option>
                            {studentClasses.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    {/* Search */}
                    <div className="lg:col-span-2">
                        <label className="text-sm font-medium text-gray-700">Cari Siswa (Nama/NISN)</label>
                        <input 
                            type="text" 
                            placeholder="Ketik untuk mencari..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>
                </div>
                 <div className="mt-6 flex flex-wrap gap-3">
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileImport}
                        accept=".csv"
                        className="hidden"
                      />
                     <button 
                        onClick={handleImportClick} 
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow"
                    >
                        <UploadIcon />
                        <span>Impor CSV</span>
                    </button>
                     <button 
                        onClick={handleExportCSV} 
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow"
                        disabled={filteredStudents.length === 0}
                    >
                        <DownloadIcon />
                        <span>Export CSV</span>
                    </button>
                 </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-emerald-800 uppercase bg-emerald-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">No</th>
                            <th scope="col" className="px-6 py-3">Nama Siswa</th>
                            <th scope="col" className="px-6 py-3">NISN</th>
                            <th scope="col" className="px-6 py-3">Kelas</th>
                            <th scope="col" className="px-6 py-3">Shift</th>
                            <th scope="col" className="px-6 py-3 text-center">Status Kehadiran</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map((student, index) => {
                            const currentStatus = attendance[selectedDate]?.[student.id] || 'Hadir';
                            return (
                                <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{index + 1}</td>
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {student.name}
                                    </th>
                                    <td className="px-6 py-4">{student.nisn}</td>
                                    <td className="px-6 py-4">{student.class}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${student.shift === 'Pagi' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {student.shift}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center items-center gap-2 flex-wrap">
                                            {STATUS_BUTTONS.map(({ status, label, color, textColor }) => (
                                                <button
                                                    key={status}
                                                    onClick={() => onAttendanceChange(selectedDate, student.id, status)}
                                                    className={`px-2.5 py-1 text-xs font-bold rounded-full transition-transform transform hover:scale-105 ${
                                                        currentStatus === status
                                                            ? `${color} ${textColor}`
                                                            : `bg-gray-200 text-gray-700 hover:bg-gray-300`
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {filteredStudents.length === 0 && (
                     <div className="text-center py-16">
                        <p className="text-gray-500">Tidak ada data siswa yang cocok dengan filter.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentAttendance;
