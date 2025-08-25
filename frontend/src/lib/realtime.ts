import api from './api';

export interface RealtimeEvent {
  type: 'user_created' | 'user_updated' | 'user_deleted' | 'file_uploaded' | 'file_deleted' | 'system_backup' | 'admin_action';
  data: any;
  timestamp: string;
  userId?: string;
  userEmail?: string;
}

class RealtimeService {
  private eventSource: EventSource | null = null;
  private listeners: Map<string, (event: RealtimeEvent) => void> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        console.warn('No access token available for real-time connection');
        return;
      }

      // Create EventSource with authorization header
      this.eventSource = new EventSource(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/realtime?token=${token}`);

      this.eventSource.onopen = () => {
        console.log('Real-time connection established');
        this.reconnectAttempts = 0;
      };

      this.eventSource.onmessage = (event) => {
        try {
          const realtimeEvent: RealtimeEvent = JSON.parse(event.data);
          this.notifyListeners(realtimeEvent);
        } catch (error) {
          console.error('Failed to parse real-time event:', error);
        }
      };

      this.eventSource.onerror = (error) => {
        console.error('Real-time connection error:', error);
        this.handleReconnect();
      };

    } catch (error) {
      console.error('Failed to establish real-time connection:', error);
      this.handleReconnect();
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  private notifyListeners(event: RealtimeEvent) {
    this.listeners.forEach((listener, key) => {
      try {
        listener(event);
      } catch (error) {
        console.error(`Error in listener ${key}:`, error);
      }
    });
  }

  // Subscribe to real-time events
  subscribe(key: string, callback: (event: RealtimeEvent) => void) {
    this.listeners.set(key, callback);
    return () => this.unsubscribe(key);
  }

  // Unsubscribe from real-time events
  unsubscribe(key: string) {
    this.listeners.delete(key);
  }

  // Disconnect from real-time service
  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.listeners.clear();
  }

  // Check if connected
  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }
}

// Create singleton instance
export const realtimeService = new RealtimeService();

// React hook for using real-time updates
export function useRealtime() {
  return {
    subscribe: realtimeService.subscribe.bind(realtimeService),
    unsubscribe: realtimeService.unsubscribe.bind(realtimeService),
    isConnected: realtimeService.isConnected.bind(realtimeService),
  };
}

// React hook for subscribing to specific event types
export function useRealtimeEvents(eventTypes: RealtimeEvent['type'][]) {
  const [events, setEvents] = React.useState<RealtimeEvent[]>([]);

  React.useEffect(() => {
    const handleEvent = (event: RealtimeEvent) => {
      if (eventTypes.includes(event.type)) {
        setEvents(prev => [...prev, event]);
      }
    };

    const unsubscribe = realtimeService.subscribe('useRealtimeEvents', handleEvent);

    return unsubscribe;
  }, [eventTypes]);

  return events;
}

// Import React for the hook
import React from 'react';