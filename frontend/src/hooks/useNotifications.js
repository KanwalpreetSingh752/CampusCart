import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const useNotifications = () => {
    const { user, token } = useAuth();
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        if (!user || !token) return;

        const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        const url = `${baseURL}/api/notifications/stream?token=${token}`;

        const eventSource = new EventSource(url);

        eventSource.onopen = () => {
            console.log('SSE Connected');
        };

        eventSource.onmessage = (event) => {
            try {
                if (event.data === ': keep-alive') return;
                const data = JSON.parse(event.data);
                console.log('Notification received:', data);
                setNotification(data);
                setTimeout(() => setNotification(null), 5000);
            } catch (err) {
                console.error('Error parsing SSE message', err);
            }
        };

        eventSource.onerror = (err) => {
            console.error('SSE Error:', err);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, [user, token]);

    return notification;
};

export default useNotifications;