import React, { useEffect, useState } from 'react';
import { Notification as NotificationData } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { InformationCircleIcon } from './icons/InformationCircleIcon';
import { XIcon } from './icons/XIcon';

interface NotificationItemProps {
    notification: NotificationData;
    onDismiss: (id: number) => void;
}

const ICONS = {
    success: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
    error: <XCircleIcon className="h-6 w-6 text-red-500" />,
    info: <InformationCircleIcon className="h-6 w-6 text-blue-500" />,
};

const BG_COLORS = {
    success: 'bg-green-50 border-green-400',
    error: 'bg-red-50 border-red-400',
    info: 'bg-blue-50 border-blue-400',
};

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onDismiss }) => {
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            handleDismiss();
        }, 4000);

        return () => clearTimeout(timer);
    }, [notification.id]);
    
    const handleDismiss = () => {
        setExiting(true);
        setTimeout(() => onDismiss(notification.id), 300); // Wait for animation
    };

    return (
        <div 
             className={`
                max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden
                transform transition-all duration-300 ease-in-out
                ${exiting ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}
            `}
        >
            <div className={`p-4 border-l-4 ${BG_COLORS[notification.type]}`}>
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        {ICONS[notification.type]}
                    </div>
                    <div className="ml-3 w-0 flex-1 pt-0.5">
                        <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0 flex">
                        <button
                            onClick={handleDismiss}
                            className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                        >
                            <span className="sr-only">Close</span>
                            <XIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


interface NotificationContainerProps {
    notifications: NotificationData[];
    onDismiss: (id: number) => void;
}

export const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications, onDismiss }) => {
    return (
        <div
            aria-live="assertive"
            className="fixed inset-0 flex flex-col items-end justify-end px-4 py-6 pointer-events-none sm:p-6 z-50"
        >
            <div className="w-full max-w-sm space-y-4">
                {notifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onDismiss={onDismiss} />
                ))}
            </div>
        </div>
    );
};
