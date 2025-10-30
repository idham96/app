import React, { useState, useMemo } from 'react';
import { Teacher, Student, DailySchedule, TeacherAttendanceRecord, StudentAttendanceRecord, DayOfWeek, Shift, TeacherSchedule } from '../types';
import { useNotifier } from '../App';
import { DownloadIcon } from './icons/DownloadIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { UserGroupIcon } from './icons/UserGroupIcon';
import { AcademicCapIcon } from './icons/AcademicCapIcon';

interface MonthlyReportProps {
    teachers: Teacher[];
    students: Student[];
    studentClasses: string[];
    schedules: DailySchedule[];
    teacherAttendance: TeacherAttendanceRecord;
    studentAttendance: StudentAttendanceRecord;
}

const MONTHS = [
    { value: 0, name: 'Januari' }, { value: 1, name: 'Februari' }, { value: 2, name: 'Maret' },
    { value: 3, name: 'April' }, { value: 4, name: 'Mei' }, { value: 5, name: 'Juni' },
    { value: 6, name: 'Juli' }, { value: 7, name: 'Agustus' }, { value: 8, name: 'September' },
    { value: 9, name: 'Oktober' }, { value: 10, name: 'November' }, { value: 11, name: 'Desember' }
];

const getYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
        years.push(i);
    }
    return years;
};

const DAYS_OF_WEEK: DayOfWeek[] = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const MonthlyReport: React.FC<MonthlyReportProps> = ({
    teachers, students, studentClasses, schedules, teacherAttendance, studentAttendance
}) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [filterClass, setFilterClass] = useState('Semua');
    const [filterShift, setFilterShift] = useState<Shift | 'Semua'>('Semua');
    const { addNotification } = useNotifier();

    const { schoolDays, schoolDayDetails } = useMemo(() => {
        const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
        let count = 0;
        const details: { dateStr: string, dayOfWeek: DayOfWeek }[] = [];
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(selectedYear, selectedMonth, day);
            const dayOfWeek = date.getDay(); // 0 = Minggu, 6 = Sabtu
            if (dayOfWeek > 0 && dayOfWeek <= 6) { // Senin - Sabtu
                count++;
                const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                details.push({ dateStr, dayOfWeek: DAYS_OF_WEEK[dayOfWeek] });
            }
        }
        return { schoolDays: count, schoolDayDetails: details };
    }, [selectedMonth, selectedYear]);

    const teacherReportData = useMemo(() => {
        return teachers.map(teacher => {
            let totalWajib = 0;
            let totalHadir = 0;
            let totalTidakHadir = 0;

            schoolDayDetails.forEach(({ dateStr, dayOfWeek }) => {
                const daySchedule = schedules.find(s => s.day === dayOfWeek);
                if (!daySchedule) return;

                const processSchedule = (shiftSchedule: TeacherSchedule[]) => {
                    const teacherDaySchedule = shiftSchedule.find(s => s.teacherId === teacher.id);
                    if (teacherDaySchedule) {
                        totalWajib += teacherDaySchedule.sessions.length;
                        const attendanceRecord = teacherAttendance[dateStr]?.[teacher.id];
                        if (attendanceRecord) {
                            teacherDaySchedule.sessions.forEach(session => {
                                if (attendanceRecord[session.jam] === 'Hadir') totalHadir++;
                                if (attendanceRecord[session.jam] === 'Tidak Hadir') totalTidakHadir++;
                            });
                        }
                    }
                };

                if (filterShift === 'Pagi') {
                    processSchedule(daySchedule.schedulesPagi);
                } else if (filterShift === 'Siang') {
                    processSchedule(daySchedule.schedulesSiang);
                } else { // 'Semua' shifts
                    processSchedule(daySchedule.schedulesPagi);
                    processSchedule(daySchedule.schedulesSiang);
                }
            });

            const percentage = totalWajib > 0 ? ((totalHadir / totalWajib) * 100).toFixed(1) : '0.0';
            return { teacher, totalWajib, totalHadir, totalTidakHadir, percentage };
        });
    }, [teachers, schedules, teacherAttendance, schoolDayDetails, filterShift]);

    const studentReportData = useMemo(() => {
        const filtered = students
            .filter(s => filterClass === 'Semua' || s.class === filterClass)
            .filter(s => filterShift === 'Semua' || s.shift === filterShift);

        return filtered.map(student => {
            let sakit = 0, izin = 0, alpha = 0;

            schoolDayDetails.forEach(({ dateStr }) => {
                const status = studentAttendance[dateStr]?.[student.id];
                if (status === 'Sakit') sakit++;
                else if (status === 'Izin') izin++;
                else if (status === 'Alpha') alpha++;
            });

            const totalHadir = schoolDays - sakit - izin - alpha;
            const percentage = schoolDays > 0 ? ((totalHadir / schoolDays) * 100).toFixed(1) : '0.0';

            return { student, totalHadir, sakit, izin, alpha, percentage };
        });
    }, [students, studentAttendance, schoolDays, schoolDayDetails, filterClass, filterShift]);

     const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        
        csvContent += `Laporan Kehadiran Guru (Shift: ${filterShift})\n`;
        csvContent += "Nama Guru,Total Jam Wajib,Total Jam Hadir,Total Jam Tidak Hadir,Persentase Kehadiran (%)\n";
        teacherReportData.forEach(data => {
            const row = [
                `"${data.teacher.name}"`, data.totalWajib, data.totalHadir, data.totalTidakHadir, `${data.percentage}%`
            ].join(',');
            csvContent += row + "\n";
        });

        csvContent += "\n\n";

        csvContent += `Laporan Kehadiran Siswa (Kelas: ${filterClass}, Shift: ${filterShift})\n`;
        csvContent += "NISN,Nama Siswa,Kelas,Shift,Total Hadir,Total Sakit,Total Izin,Total Alpha,Persentase Kehadiran (%)\n";
        studentReportData.forEach(data => {
            const row = [
                `"${data.student.nisn}"`, `"${data.student.name}"`, data.student.class, data.student.shift,
                data.totalHadir, data.sakit, data.izin, data.alpha, `${data.percentage}%`
            ].join(',');
            csvContent += row + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `laporan_bulanan_${MONTHS[selectedMonth].name}_${selectedYear}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addNotification('Laporan bulanan berhasil diekspor!', 'success');
    };

    return (
        <div className="space-y-8">
            <div className="p-4 bg-white rounded-xl shadow-lg">
                <h2 className="text-xl font-bold text-emerald-800">Laporan Bulanan</h2>
                <p className="text-gray-600 mt-1 text-sm">Pilih bulan dan tahun untuk melihat rekapitulasi kehadiran.</p>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="relative">
                        <label className="text-sm font-medium text-gray-700">Bulan</label>
                        <select value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))} className="w-full mt-1 appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500">
                            {MONTHS.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-3 pt-6 flex items-center pointer-events-none"><ChevronDownIcon /></div>
                    </div>
                    <div className="relative">
                        <label className="text-sm font-medium text-gray-700">Tahun</label>
                        <select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))} className="w-full mt-1 appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500">
                            {getYears().map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                         <div className="absolute inset-y-0 right-0 pr-3 pt-6 flex items-center pointer-events-none"><ChevronDownIcon /></div>
                    </div>
                    <div className="relative">
                        <label className="text-sm font-medium text-gray-700">Shift</label>
                        <select value={filterShift} onChange={e => setFilterShift(e.target.value as Shift | 'Semua')} className="w-full mt-1 appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500">
                            <option>Semua</option>
                            <option>Pagi</option>
                            <option>Siang</option>
                        </select>
                         <div className="absolute inset-y-0 right-0 pr-3 pt-6 flex items-center pointer-events-none"><ChevronDownIcon /></div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-700 invisible hidden md:block">Aksi</label>
                        <button onClick={handleExportCSV} className="w-full mt-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow">
                            <DownloadIcon />
                            <span>Export Laporan (CSV)</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Teacher Report */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-4 bg-emerald-50 border-b border-emerald-200">
                     <h3 className="text-lg font-bold text-emerald-900 flex items-center"><AcademicCapIcon className="h-5 w-5 mr-2"/>Ringkasan Kehadiran Guru</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-600">
                        <thead className="text-xs text-emerald-800 uppercase bg-emerald-50">
                            <tr>
                                <th className="px-6 py-3">Nama Guru</th>
                                <th className="px-6 py-3 text-center">Total Jam Wajib</th>
                                <th className="px-6 py-3 text-center">Total Jam Hadir</th>
                                <th className="px-6 py-3 text-center">Total Jam Tdk Hadir</th>
                                <th className="px-6 py-3 text-center">Kehadiran (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teacherReportData.map(({ teacher, totalWajib, totalHadir, totalTidakHadir, percentage }) => (
                                <tr key={teacher.id} className="bg-white border-b hover:bg-gray-50">
                                    <th className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{teacher.name}</th>
                                    <td className="px-6 py-4 text-center">{totalWajib}</td>
                                    <td className="px-6 py-4 text-center text-green-600 font-semibold">{totalHadir}</td>
                                    <td className="px-6 py-4 text-center text-red-600 font-semibold">{totalTidakHadir}</td>
                                    <td className="px-6 py-4 text-center font-bold">{percentage}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

             {/* Student Report */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-4 bg-emerald-50 border-b border-emerald-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                     <h3 className="text-lg font-bold text-emerald-900 flex items-center"><UserGroupIcon className="h-5 w-5 mr-2"/>Ringkasan Kehadiran Siswa</h3>
                     <div className="relative w-full sm:w-48">
                        <label className="text-sm font-medium text-gray-700 sr-only">Filter Kelas</label>
                        <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="w-full appearance-none bg-white pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 text-sm">
                            <option>Semua</option>
                            {studentClasses.map(c => <option key={c}>{c}</option>)}
                        </select>
                         <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none"><ChevronDownIcon /></div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                     <table className="w-full text-sm text-left text-gray-600">
                        <thead className="text-xs text-emerald-800 uppercase bg-emerald-50">
                            <tr>
                                <th className="px-6 py-3">NISN</th>
                                <th className="px-6 py-3">Nama Siswa</th>
                                <th className="px-6 py-3">Kelas</th>
                                <th className="px-6 py-3">Shift</th>
                                <th className="px-6 py-3 text-center">Hadir</th>
                                <th className="px-6 py-3 text-center">Sakit</th>
                                <th className="px-6 py-3 text-center">Izin</th>
                                <th className="px-6 py-3 text-center">Alpha</th>
                                <th className="px-6 py-3 text-center">Kehadiran (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                             {studentReportData.map(({ student, totalHadir, sakit, izin, alpha, percentage }) => (
                                <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{student.nisn}</td>
                                    <th className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{student.name}</th>
                                    <td className="px-6 py-4">{student.class}</td>
                                    <td className="px-6 py-4">{student.shift}</td>
                                    <td className="px-6 py-4 text-center text-green-600 font-semibold">{totalHadir}</td>
                                    <td className="px-6 py-4 text-center text-yellow-600">{sakit}</td>
                                    <td className="px-6 py-4 text-center text-blue-600">{izin}</td>
                                    <td className="px-6 py-4 text-center text-red-600">{alpha}</td>
                                    <td className="px-6 py-4 text-center font-bold">{percentage}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {studentReportData.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-gray-500">Tidak ada data siswa untuk filter yang dipilih.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MonthlyReport;
