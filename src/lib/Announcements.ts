// src/lib/Announcements.ts
export interface Announcement {
  id: string;
  title: string;
  description: string;
  content: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'draft' | 'published' | 'archived';
  priority: 'low' | 'medium' | 'high';
  expiresAt?: Date;
  image?: string;
}

export interface AnnouncementNotification {
  id: string;
  announcementId: string;
  employeeId: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface NotificationPayload {
  announcementId: string;
  title: string;
  description: string;
  priority: string;
  createdAt: Date;
}

// Database helper functions
export const dbHelpers = {
  // Create announcement
  createAnnouncement: async (announcement: Announcement) => {
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcement),
      });
      return await response.json();
    } catch (error) {
      console.error('Error creating announcement:', error);
      throw error;
    }
  },

  // Get all announcements
  getAllAnnouncements: async () => {
    try {
      const response = await fetch('/api/announcements');
      return await response.json();
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    }
  },

  // Get single announcement
  getAnnouncementById: async (id: string) => {
    try {
      const response = await fetch(`/api/announcements/${id}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching announcement:', error);
      throw error;
    }
  },

  // Update announcement
  updateAnnouncement: async (id: string, updates: Partial<Announcement>) => {
    try {
      const response = await fetch(`/api/announcements/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return await response.json();
    } catch (error) {
      console.error('Error updating announcement:', error);
      throw error;
    }
  },

  // Delete announcement
  deleteAnnouncement: async (id: string) => {
    try {
      const response = await fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
      });
      return await response.json();
    } catch (error) {
      console.error('Error deleting announcement:', error);
      throw error;
    }
  },

  // Get notifications for employee
  getEmployeeNotifications: async (employeeId: string) => {
    try {
      const response = await fetch(`/api/notifications/employee/${employeeId}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  // Notify all employees about announcement
  notifyAllEmployees: async (announcementId: string, title: string, description: string) => {
    try {
      const response = await fetch('/api/notifications/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcementId, title, description }),
      });
      return await response.json();
    } catch (error) {
      console.error('Error notifying employees:', error);
      throw error;
    }
  },
};