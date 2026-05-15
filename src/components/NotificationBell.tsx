// src/components/NotificationBell.tsx
import React, { useState, useEffect } from 'react';
import { dbHelpers, AnnouncementNotification, Announcement } from '../lib/Announcements';
import '../styles/NotificationBell.css';

interface NotificationItem {
  notification: AnnouncementNotification;
  announcement: Announcement;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [loading, setLoading] = useState(false);

  const employeeId = localStorage.getItem('employeeId') || 'employee-default';

  useEffect(() => {
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await dbHelpers.getEmployeeNotifications(employeeId);
      setNotifications(Array.isArray(data) ? data : []);
      const unread = data?.filter((n: NotificationItem) => !n.notification.isRead).length || 0;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    setSelectedNotification(notification);
    
    // Mark as read if not already
    if (!notification.notification.isRead) {
      try {
        setLoading(true);
        await dbHelpers.markAsRead(notification.notification.id);
        setUnreadCount(Math.max(0, unreadCount - 1));
        
        // Update local state
        setNotifications(prev =>
          prev.map(n =>
            n.notification.id === notification.notification.id
              ? {
                  ...n,
                  notification: {
                    ...n.notification,
                    isRead: true,
                    readAt: new Date(),
                  },
                }
              : n
          )
        );
      } catch (error) {
        console.error('Error marking notification as read:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Clear all notifications?')) {
      try {
        // Mark all as read
        await Promise.all(
          notifications.map(n =>
            dbHelpers.markAsRead(n.notification.id)
          )
        );
        setUnreadCount(0);
        fetchNotifications();
      } catch (error) {
        console.error('Error clearing notifications:', error);
      }
    }
  };

  return (
    <div className="notification-bell">
      <button
        className="bell-btn"
        onClick={() => setShowDropdown(!showDropdown)}
        title="Announcements"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div className="notification-dropdown">
          <div className="dropdown-header">
            <h3>Announcements</h3>
            {unreadCount > 0 && (
              <button className="clear-btn" onClick={handleClearAll}>
                Mark all as read
              </button>
            )}
          </div>

          {selectedNotification ? (
            <div className="notification-detail">
              <button
                className="back-btn"
                onClick={() => setSelectedNotification(null)}
              >
                ← Back to list
              </button>

              <div className="detail-content">
                <h2>{selectedNotification.announcement.title}</h2>
                
                <div className="detail-meta">
                  <span className={`badge badge-${selectedNotification.announcement.priority}`}>
                    {selectedNotification.announcement.priority}
                  </span>
                  <span className="date">
                    {new Date(selectedNotification.announcement.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {selectedNotification.announcement.image && (
                  <img
                    src={selectedNotification.announcement.image}
                    alt="Announcement"
                    className="detail-image"
                  />
                )}

                <div className="detail-body">
                  <p className="description">
                    {selectedNotification.announcement.description}
                  </p>
                  {selectedNotification.announcement.content && (
                    <div className="content">
                      {selectedNotification.announcement.content}
                    </div>
                  )}
                </div>

                {selectedNotification.notification.readAt && (
                  <div className="read-info">
                    ✓ Read on{' '}
                    {new Date(selectedNotification.notification.readAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="empty-notifications">
                  <p>No announcements yet</p>
                </div>
              ) : (
                notifications.map(item => (
                  <div
                    key={item.notification.id}
                    className={`notification-item ${
                      !item.notification.isRead ? 'unread' : ''
                    }`}
                    onClick={() => handleNotificationClick(item)}
                  >
                    <div className="item-content">
                      <h4>{item.announcement.title}</h4>
                      <p>{item.announcement.description}</p>
                      <span className="item-date">
                        {new Date(item.announcement.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {!item.notification.isRead && (
                      <div className="unread-indicator" />
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}