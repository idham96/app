export type TeacherLessonStatus = 'Hadir' | 'Tidak Hadir' | 'Belum Diabsen';
export type StudentAttendanceStatus = 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
export type Page = 'dashboard' | 'teachers' | 'students' | 'settings' | 'reports';
export type Shift = 'Pagi' | 'Siang';

export interface SchoolInfo {
    name: string;
    tagline: string;
    logoUrl: string;
}

export interface Teacher {
    id: number;
    name: string;
}

export interface Student {
    id: number;
    nisn: string;
    name:string;
    class: string;
    shift: Shift;
}

export interface TeachingSession {
    jam: number;
    time: string;
}

export interface ScheduledTeachingSession extends TeachingSession {
    class: string;
}

export interface TeacherSchedule {
    teacherId: number;
    sessions: ScheduledTeachingSession[];
}

export type DayOfWeek = 'Minggu' | 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export interface DailySchedule {
    day: DayOfWeek;
    schedulesPagi: TeacherSchedule[];
    schedulesSiang: TeacherSchedule[];
}

export interface TeacherAttendanceRecord {
    [date: string]: { // format YYYY-MM-DD
        [teacherId: number]: {
            [jam: number]: TeacherLessonStatus;
        };
    };
}

export interface StudentAttendanceRecord {
     [date: string]: { // format YYYY-MM-DD
        [studentId: number]: StudentAttendanceStatus;
    };
}

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
    id: number;
    message: string;
    type: NotificationType;
}
