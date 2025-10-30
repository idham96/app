import { Teacher, Student, DailySchedule, TeachingSession, SchoolInfo } from './types';

export const INITIAL_SCHOOL_INFO: SchoolInfo = {
    name: "MTS DAARUL MA'ARIF",
    tagline: "Sistem Rekap Kehadiran KBM",
    logoUrl: "https://picsum.photos/50"
};

export const INITIAL_TEACHERS: Teacher[] = [
    { id: 1, name: "Ustadz Ahmad Fauzi" },
    { id: 2, name: "Ustadzah Siti Aminah" },
    { id: 3, name: "Ustadz Abdullah" },
    { id: 4, name: "Ustadzah Fatimah" },
    { id: 5, name: "Ustadz Yusuf" },
];

export const INITIAL_STUDENTS: Student[] = [
    { id: 101, nisn: "0012345671", name: "Muhammad Ali", class: "7A", shift: 'Pagi' },
    { id: 102, nisn: "0012345672", name: "Aisyah Putri", class: "7A", shift: 'Pagi' },
    { id: 103, nisn: "0012345673", name: "Rizki Maulana", class: "7B", shift: 'Pagi' },
    { id: 104, nisn: "0012345674", name: "Nurul Hidayah", class: "7B", shift: 'Pagi' },
    { id: 201, nisn: "0022345671", name: "Hasan Abdullah", class: "8A", shift: 'Pagi' },
    { id: 202, nisn: "0022345672", name: "Zainab Aliyah", class: "8A", shift: 'Pagi' },
    { id: 203, nisn: "0022345673", name: "Farhan Syah", class: "8B", shift: 'Siang' },
    { id: 204, nisn: "0022345674", name: "Khadijah", class: "8B", shift: 'Siang' },
    { id: 301, nisn: "0032345671", name: "Irfan Hakim", class: "9A", shift: 'Siang' },
    { id: 302, nisn: "0032345672", name: "Laila Sari", class: "9A", shift: 'Siang' },
    { id: 303, nisn: "0032345673", name: "Jamaluddin", class: "9B", shift: 'Siang' },
    { id: 304, nisn: "0032345674", name: "Ratna", class: "9B", shift: 'Siang' },
    { id: 105, nisn: "0012345675", name: "Budi Santoso", class: "7A", shift: 'Pagi' },
    { id: 205, nisn: "0022345675", name: "Citra Lestari", class: "8B", shift: 'Siang' },
    { id: 305, nisn: "0032345675", name: "Eko Prasetyo", class: "9A", shift: 'Siang' },
];

export const INITIAL_SESSIONS_SENIN_PAGI: TeachingSession[] = [
    { jam: 1, time: "07:45 - 08:25" },
    { jam: 2, time: "08:25 - 09:05" },
    { jam: 3, time: "09:05 - 09:45" },
    { jam: 4, time: "09:45 - 10:25" },
    { jam: 5, time: "10:45 - 11:25" },
    { jam: 6, time: "11:25 - 12:05" },
    { jam: 7, time: "12:05 - 12:45" },
    { jam: 8, time: "12:45 - 13:25" },
];

export const INITIAL_SESSIONS_PAGI: TeachingSession[] = [
    { jam: 1, time: "07:00 - 07:40" },
    { jam: 2, time: "07:40 - 08:20" },
    { jam: 3, time: "08:20 - 09:00" },
    { jam: 4, time: "09:00 - 09:40" },
    { jam: 5, time: "10:00 - 10:40" },
    { jam: 6, time: "10:40 - 11:20" },
    { jam: 7, time: "11:20 - 12:00" },
    { jam: 8, time: "12:00 - 12:40" },
];

export const INITIAL_SESSIONS_SIANG: TeachingSession[] = [
    { jam: 1, time: "13:00 - 13:40" },
    { jam: 2, time: "13:40 - 14:20" },
    { jam: 3, time: "14:20 - 15:00" },
    { jam: 4, time: "15:20 - 16:00" },
    { jam: 5, time: "16:00 - 16:40" },
    { jam: 6, time: "16:40 - 17:20" },
    { jam: 7, time: "17:20 - 18:00" },
    { jam: 8, time: "18:00 - 18:40" },
];

const addTimeSeninPagi = (session: { jam: number; class: string; }) => {
    const baseSession = INITIAL_SESSIONS_SENIN_PAGI.find(s => s.jam === session.jam);
    return { ...session, time: baseSession ? baseSession.time : "N/A" };
};
const addTimePagi = (session: { jam: number; class: string; }) => {
    const baseSession = INITIAL_SESSIONS_PAGI.find(s => s.jam === session.jam);
    return { ...session, time: baseSession ? baseSession.time : "N/A" };
};
const addTimeSiang = (session: { jam: number; class: string; }) => {
    const baseSession = INITIAL_SESSIONS_SIANG.find(s => s.jam === session.jam);
    return { ...session, time: baseSession ? baseSession.time : "N/A" };
};

export const INITIAL_SCHEDULES: DailySchedule[] = [
    {
        day: 'Senin',
        schedulesPagi: [
            { teacherId: 1, sessions: [{ jam: 1, class: "7A"}, {jam: 2, class: "7B"}, {jam: 5, class: "8A"}].map(addTimeSeninPagi) },
            { teacherId: 2, sessions: [{ jam: 3, class: "8A"}, { jam: 4, class: "7B"}, { jam: 6, class: "7A"}, { jam: 7, class: "7A"}].map(addTimeSeninPagi) },
        ],
        schedulesSiang: [
            { teacherId: 3, sessions: [{ jam: 1, class: "9B"}, { jam: 2, class: "9A"}, { jam: 8, class: "9B"}].map(addTimeSiang) },
            { teacherId: 4, sessions: [{ jam: 3, class: "8B"}, { jam: 4, class: "8B"}, { jam: 5, class: "9A"}].map(addTimeSiang) },
        ]
    },
    {
        day: 'Selasa',
        schedulesPagi: [
            { teacherId: 2, sessions: [{ jam: 1, class: "7A"}, { jam: 2, class: "7B"}, { jam: 4, class: "8A"}].map(addTimePagi) },
        ],
        schedulesSiang: [
            { teacherId: 4, sessions: [{ jam: 3, class: "8B"}, { jam: 4, class: "9A"}, { jam: 7, class: "9B"}].map(addTimeSiang) },
            { teacherId: 5, sessions: [{ jam: 1, class: "9A"}, { jam: 2, class: "9B"}, { jam: 6, class: "8B"}].map(addTimeSiang) },
        ]
    },
    {
        day: 'Rabu',
        schedulesPagi: [
            { teacherId: 1, sessions: [{ jam: 3, class: "7B"}, { jam: 4, class: "8A"}, { jam: 5, class: "7A"}].map(addTimePagi) },
            { teacherId: 3, sessions: [{ jam: 1, class: "7A"}, { jam: 2, class: "7B"}].map(addTimePagi) },
        ],
        schedulesSiang: [
            { teacherId: 4, sessions: [{ jam: 1, class: "8B"}, { jam: 2, class: "9B"}, { jam: 6, class: "9A"}].map(addTimeSiang) },
        ]
    },
    {
        day: 'Kamis',
        schedulesPagi: [
            { teacherId: 1, sessions: [{ jam: 1, class: "7A"}, { jam: 2, class: "7B"}, { jam: 3, class: "8A"}].map(addTimePagi) },
            { teacherId: 2, sessions: [{ jam: 4, class: "7A"}, { jam: 8, class: "8A"}].map(addTimePagi) },
        ],
        schedulesSiang: [
             { teacherId: 5, sessions: [{ jam: 3, class: "8B"}, { jam: 4, class: "9A"}, { jam: 5, class: "9B"}, { jam: 6, class: "9B"}].map(addTimeSiang) },
        ]
    },
    {
        day: 'Jumat',
        schedulesPagi: [
             { teacherId: 1, sessions: [{ jam: 1, class: "7A"}, { jam: 2, class: "7B"}].map(addTimePagi) },
        ],
        schedulesSiang: [
            { teacherId: 3, sessions: [{ jam: 1, class: "8B"}, { jam: 2, class: "9A"}].map(addTimeSiang) },
            { teacherId: 4, sessions: [{ jam: 3, class: "9A"}, { jam: 4, class: "9B"}].map(addTimeSiang) },
        ]
    },
    {
        day: 'Sabtu',
        schedulesPagi: [],
        schedulesSiang: []
    },
    {
        day: 'Minggu',
        schedulesPagi: [],
        schedulesSiang: []
    }
];

export const INITIAL_STUDENT_CLASSES = [...new Set(INITIAL_STUDENTS.map(s => s.class))].sort();