import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TeacherAttendanceRecord, StudentAttendanceRecord, DailySchedule, Student, Shift } from '../types';
import { ChartPieIcon } from './icons/ChartPieIcon';
import { AcademicCapIcon } from './icons/AcademicCapIcon';
import { UserGroupIcon } from './icons/UserGroupIcon';

interface DashboardProps {
    teacherAttendance: TeacherAttendanceRecord;
    studentAttendance: StudentAttendanceRecord;
    schedules: DailySchedule[];
    students: Student[];
    selectedShift: Shift;
}

const COLORS = {
    Hadir: '#10B981', // emerald-500
    'Tidak Hadir': '#EF4444', // red-500
    Sakit: '#F59E0B', // amber-500
    Izin: '#3B82F6', // blue-500
    Alpha: '#6B7280', // gray-500
    'Belum Diabsen': '#D1D5DB', // gray-300
};

const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const Dashboard: React.FC<DashboardProps> = ({ teacherAttendance, studentAttendance, schedules, students, selectedShift }) => {
    const todayStr = getTodayDateString();
    const dayOfWeek = new Date().toLocaleDateString('id-ID', { weekday: 'long' });

    const teacherStats = useMemo(() => {
        const todaySchedule = schedules.find(s => s.day === dayOfWeek);
        const shiftSchedules = selectedShift === 'Pagi' ? todaySchedule?.schedulesPagi : todaySchedule?.schedulesSiang;
        const totalLessons = shiftSchedules?.reduce((acc, curr) => acc + curr.sessions.length, 0) || 0;
        
        const attendance = teacherAttendance[todayStr] || {};
        let hadir = 0;
        let tidakHadir = 0;

        if (shiftSchedules) {
            for (const schedule of shiftSchedules) {
                for (const session of schedule.sessions) {
                     const status = attendance[schedule.teacherId]?.[session.jam];
                     if(status === 'Hadir') hadir++;
                     if(status === 'Tidak Hadir') tidakHadir++;
                }
            }
        }
        
        const belumDiabsen = totalLessons - hadir - tidakHadir;

        return {
            total: totalLessons,
            hadir,
            tidakHadir,
            belumDiabsen: belumDiabsen > 0 ? belumDiabsen : 0,
        };
    }, [teacherAttendance, todayStr, dayOfWeek, schedules, selectedShift]);
    
    const studentStats = useMemo(() => {
        const shiftStudents = students.filter(s => s.shift === selectedShift);
        const attendance = studentAttendance[todayStr] || {};
        const totalStudents = shiftStudents.length;

        let sakit = 0;
        let izin = 0;
        let alpha = 0;

        shiftStudents.forEach(student => {
            const status = attendance[student.id];
            if (status === 'Sakit') sakit++;
            else if (status === 'Izin') izin++;
            else if (status === 'Alpha') alpha++;
        });

        const nonHadirCount = sakit + izin + alpha;
        const hadir = totalStudents - nonHadirCount;

        return {
            total: totalStudents,
            Hadir: hadir,
            Sakit: sakit,
            Izin: izin,
            Alpha: alpha,
        };
    }, [studentAttendance, todayStr, students, selectedShift]);

    const teacherChartData = [
        { name: 'Hadir', value: teacherStats.hadir },
        { name: 'Tidak Hadir', value: teacherStats.tidakHadir },
        { name: 'Belum Diabsen', value: teacherStats.belumDiabsen },
    ].filter(d => d.value > 0);

    const studentChartData = [
        { name: 'Hadir', value: studentStats.Hadir },
        { name: 'Sakit', value: studentStats.Sakit },
        { name: 'Izin', value: studentStats.Izin },
        { name: 'Alpha', value: studentStats.Alpha },
    ].filter(d => d.value > 0);

    const StatCard: React.FC<{ title: string; value: number | string; color: string; icon: React.ReactNode }> = ({ title, value, color, icon }) => (
        <div className={`p-4 rounded-xl shadow-md flex items-center bg-white border-l-4 ${color}`}>
            <div className="mr-4 text-white p-3 rounded-full" style={{backgroundColor: color.split('-')[1] === 'l' ? COLORS.Hadir : color.split('-')[1] === 'red' ? COLORS['Tidak Hadir'] : COLORS.Alpha}}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-8">
            <div className="p-4 bg-emerald-600 text-white rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold">Dashboard Kehadiran (Shift {selectedShift})</h2>
                <p className="mt-1 text-emerald-100 text-sm">Ringkasan KBM untuk hari ini, {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Teacher Stats */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold text-emerald-800 mb-4 flex items-center"><AcademicCapIcon className="h-5 w-5 mr-2"/> Kehadiran Guru (per Jam Pelajaran)</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard title="Total Jam Mengajar" value={teacherStats.total} color="border-emerald-500" icon={<ChartPieIcon />} />
                    <StatCard title="Jam Hadir" value={teacherStats.hadir} color="border-green-500" icon={<AcademicCapIcon className="text-green-500"/>} />
                    <StatCard title="Jam Tidak Hadir" value={teacherStats.tidakHadir} color="border-red-500" icon={<AcademicCapIcon className="text-red-500"/>} />
                    <StatCard title="Belum Diabsen" value={teacherStats.belumDiabsen} color="border-gray-400" icon={<AcademicCapIcon className="text-gray-400"/>} />
                </div>
                 {teacherStats.total > 0 && (
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={teacherChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                    {teacherChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                 )}
                 {teacherStats.total === 0 && <p className="text-center text-gray-500 py-10">Tidak ada jadwal mengajar guru untuk shift ini.</p>}
            </div>

            {/* Student Stats */}
             <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold text-emerald-800 mb-4 flex items-center"><UserGroupIcon className="h-5 w-5 mr-2"/> Kehadiran Siswa</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <StatCard title="Total Siswa" value={studentStats.total} color="border-emerald-500" icon={<UserGroupIcon />} />
                    <StatCard title="Hadir" value={studentStats.Hadir} color="border-green-500" icon={<UserGroupIcon className="text-green-500"/>} />
                    <StatCard title="Tidak Hadir (S/I/A)" value={studentStats.Sakit + studentStats.Izin + studentStats.Alpha} color="border-yellow-500" icon={<UserGroupIcon className="text-yellow-500"/>} />
                 </div>
                 {studentStats.total > 0 ? (
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={studentChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                    {studentChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                 ) : (
                    <p className="text-center text-gray-500 py-10">Tidak ada siswa yang terdaftar untuk shift ini.</p>
                 )}
            </div>
        </div>
    );
};

export default Dashboard;