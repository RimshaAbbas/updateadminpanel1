// src/pages/AnnouncementManagement.tsx
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Megaphone, Plus, X, Edit, Trash2, Send, Calendar, AlertCircle, CheckCircle, Clock, Image as ImageIcon, Sparkles, Home, Users, BarChart2, Settings, Shield, LogOut, Wifi, WifiOff, ChevronRight } from 'lucide-react';
import { useSettings } from '../lib/SettingsContext';
import '../styles/AnnouncementManagement.css';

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

export default function AnnouncementManagement() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  const [isAnimating, setIsAnimating] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [isBrowserOnline, setIsBrowserOnline] = useState(navigator.onLine);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    priority: 'medium' as const,
    status: 'draft' as const,
    image: '',
  });

  const navItems = [
    { id: 'dashboard', icon: <Home size={18} />, label: 'Dashboard' },
    { id: 'users', icon: <Users size={18} />, label: 'Users' },
    { id: 'workflows', icon: <BarChart2 size={18} />, label: 'Workflows' },
    { id: 'employees', icon: <Users size={18} />, label: 'Employees' },
    { id: 'time-tracking', icon: <Clock size={18} />, label: 'Time Tracking' },
    { id: 'announcements', icon: <Megaphone size={18} />, label: 'Announcements' },
    { id: 'rbac', icon: <Shield size={18} />, label: 'RBAC Access' },
    { id: 'settings', icon: <Settings size={18} />, label: 'Settings' },
  ];

  // Fetch announcements on mount and initialize user
  useEffect(() => {
    fetchAnnouncements();
    initUser();
    
    const goOnline = () => setIsBrowserOnline(true);
    const goOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    // Mouse move for 3D parallax effects
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      setMousePosition({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const initUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setUser({
          id: authUser.id,
          name: authUser.user_metadata?.name || 'User',
          email: authUser.email || ''
        });
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  };

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setIsAnimating(true);
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setAnnouncements(data || []);
      setTimeout(() => setIsAnimating(false), 300);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setMessage('Error loading announcements');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setMessage('Title and description are required');
      setMessageType('error');
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id || 'admin';

      const announcementData = {
        title: formData.title,
        description: formData.description,
        content: formData.content,
        priority: formData.priority,
        status: formData.status,
        image: formData.image,
        created_by: userId,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from('announcements')
          .update(announcementData)
          .eq('id', editingId);
        
        if (error) throw error;
        setMessage('Announcement updated successfully');
        setMessageType('success');
      } else {
        const { error } = await supabase
          .from('announcements')
          .insert([{ ...announcementData, created_at: new Date().toISOString() }]);
        
        if (error) throw error;
        setMessage('Announcement created successfully');
        setMessageType('success');
      }

      // Reset form and reload
      setFormData({
        title: '',
        description: '',
        content: '',
        priority: 'medium',
        status: 'draft',
        image: '',
      });
      setEditingId(null);
      setShowForm(false);
      fetchAnnouncements();
    } catch (error) {
      console.error('Error saving announcement:', error);
      setMessage('Error saving announcement');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      description: announcement.description,
      content: announcement.content,
      priority: announcement.priority,
      status: announcement.status,
      image: announcement.image || '',
    });
    setEditingId(announcement.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        setLoading(true);
        const { error } = await supabase
          .from('announcements')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        setMessage('Announcement deleted successfully');
        setMessageType('success');
        fetchAnnouncements();
      } catch (error) {
        console.error('Error deleting announcement:', error);
        setMessage('Error deleting announcement');
        setMessageType('error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePublish = async (id: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('announcements')
        .update({ status: 'published', updated_at: new Date().toISOString() })
        .eq('id', id);
      
      if (error) throw error;
      setMessage('Announcement published successfully');
      setMessageType('success');
      fetchAnnouncements();
    } catch (error) {
      console.error('Error publishing announcement:', error);
      setMessage('Error publishing announcement');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return { bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', text: '#ef4444' };
      case 'medium': return { bg: 'rgba(245, 158, 11, 0.1)', border: '#f59e0b', text: '#f59e0b' };
      case 'low': return { bg: 'rgba(34, 197, 94, 0.1)', border: '#22c55e', text: '#22c55e' };
      default: return { bg: 'rgba(107, 114, 128, 0.1)', border: '#6b7280', text: '#6b7280' };
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return { bg: 'rgba(34, 197, 94, 0.1)', border: '#22c55e', text: '#22c55e' };
      case 'draft': return { bg: 'rgba(107, 114, 128, 0.1)', border: '#6b7280', text: '#6b7280' };
      case 'archived': return { bg: 'rgba(156, 163, 175, 0.1)', border: '#9ca3af', text: '#9ca3af' };
      default: return { bg: 'rgba(107, 114, 128, 0.1)', border: '#6b7280', text: '#6b7280' };
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #050810 0%, #0a0f1e 25%, #1e2d45 50%, #0a0f1e 75%, #050810 100%)',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Sidebar */}
      <aside style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '280px',
        height: '100vh',
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(139, 92, 246, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        transform: `translateZ(100px) rotateX(${-mousePosition.y * 0.1}deg) rotateY(${-mousePosition.x * 0.1}deg)`,
        transition: 'transform 0.3s ease-out',
        transformStyle: 'preserve-3d'
      }}>
        {/* Sidebar Header with Company Icon */}
        <div style={{
          padding: '2rem 1.5rem',
          borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Animated background effect */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.2) 0%, transparent 70%)',
            animation: 'float3D 8s ease-in-out infinite'
          }} />
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', position: 'relative', zIndex: 1 }}>
            {/* Company Logo/Icon */}
            {settings?.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={settings.orgName || 'Company Logo'}
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '20px',
                  objectFit: 'cover',
                  border: '3px solid rgba(139, 92, 246, 0.4)',
                  boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
                  animation: 'float3D 6s ease-in-out infinite, glow3D 3s ease-in-out infinite',
                  transform: 'translateZ(30px)'
                }}
              />
            ) : (
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899, #8b5cf6)',
                backgroundSize: '200% 200%',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
                animation: 'rotate3D 8s ease-in-out infinite, glow3D 3s ease-in-out infinite',
                transformStyle: 'preserve-3d',
                position: 'relative',
                border: '3px solid rgba(255, 255, 255, 0.2)'
              }}>
                <div style={{
                  position: 'absolute',
                  inset: '-4px',
                  background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                  borderRadius: '24px',
                  filter: 'blur(16px)',
                  opacity: 0.5,
                  animation: 'pulse 2s ease-in-out infinite'
                }} />
                <Building2 size={40} color="#fff" style={{ transform: 'translateZ(20px)', position: 'relative', zIndex: 1 }} />
              </div>
            )}
            
            <div style={{ textAlign: 'center', transform: 'translateZ(20px)' }}>
              <h2 style={{
                color: '#fff',
                fontSize: '1.25rem',
                fontWeight: '800',
                margin: 0,
                background: 'linear-gradient(135deg, #fff 0%, #e0e7ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                {settings?.orgName || 'Admin Panel'}
              </h2>
              <p style={{
                color: '#94a3b8',
                fontSize: '0.8125rem',
                margin: '0.375rem 0 0 0',
                fontWeight: '500'
              }}>
                {settings?.orgTagline || 'Management System'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'announcements') return;
                navigate(`/${item.id}`);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.875rem 1rem',
                background: item.id === 'announcements' ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                border: item.id === 'announcements' ? '1px solid rgba(139, 92, 246, 0.4)' : '1px solid transparent',
                borderRadius: '10px',
                color: item.id === 'announcements' ? '#fff' : '#94a3b8',
                fontSize: '0.9rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => {
                if (item.id !== 'announcements') {
                  e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (item.id !== 'announcements') {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#94a3b8';
                }
              }}
            >
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.id === 'announcements' && <ChevronRight size={14} />}
            </button>
          ))}
        </nav>

        {/* User Profile Section */}
        <div style={{
          borderTop: '1px solid rgba(139, 92, 246, 0.2)',
          paddingTop: '1.5rem',
          marginTop: 'auto'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}>
            <div style={{
              position: 'relative',
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: '700'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
              <div style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: isBrowserOnline ? '#10b981' : '#6b7280',
                border: '2px solid rgba(15, 23, 42, 0.95)'
              }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                color: '#fff',
                fontSize: '0.875rem',
                fontWeight: '600',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user?.name || 'User'}
              </p>
              <p style={{
                color: '#64748b',
                fontSize: '0.75rem',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user?.email || ''}
              </p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: '600',
            background: isBrowserOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)',
            border: `1px solid ${isBrowserOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(107, 114, 128, 0.3)'}`,
            color: isBrowserOnline ? '#10b981' : '#9ca3af',
            marginBottom: '0.75rem'
          }}>
            {isBrowserOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isBrowserOnline ? 'Online' : 'Offline'}
          </div>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '0.625rem 1rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              color: '#ef4444',
              fontSize: '0.875rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: '280px',
        padding: '2rem',
        position: 'relative',
        perspective: '2000px',
        transformStyle: 'preserve-3d'
      }}>
        {/* Animated Background Particles with 3D depth */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: '280px',
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden',
          transform: `translateZ(-100px) rotateX(${mousePosition.y * 0.5}deg) rotateY(${mousePosition.x * 0.5}deg)`,
          transition: 'transform 0.3s ease-out'
        }}>
          {/* Layer 1 - Small particles */}
          {[...Array(40)].map((_, i) => {
            const depth = Math.random() * 2 + 1;
            const tx = (Math.random() - 0.5) * 600;
            const ty = (Math.random() - 0.5) * 600;
            const tz = (Math.random() - 0.5) * 400;
            return (
              <div
                key={`layer1-${i}`}
                style={{
                  position: 'absolute',
                  width: `${3 + depth * 2}px`,
                  height: `${3 + depth * 2}px`,
                  background: `rgba(139, 92, 246, ${0.15 + depth * 0.1})`,
                  borderRadius: '50%',
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  transform: `translateZ(${depth * 30}px)`,
                  animation: `particleFloat ${15 + Math.random() * 10}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 5}s`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  '--tz': `${tz}px`
                } as React.CSSProperties}
              />
            );
          })}
          
          {/* Layer 2 - Medium particles */}
          {[...Array(25)].map((_, i) => {
            const depth = Math.random() * 3 + 2;
            const tx = (Math.random() - 0.5) * 400;
            const ty = (Math.random() - 0.5) * 400;
            const tz = (Math.random() - 0.5) * 300;
            return (
              <div
                key={`layer2-${i}`}
                style={{
                  position: 'absolute',
                  width: `${5 + depth * 3}px`,
                  height: `${5 + depth * 3}px`,
                  background: `rgba(236, 72, 153, ${0.1 + depth * 0.08})`,
                  borderRadius: '50%',
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  transform: `translateZ(${depth * 50}px)`,
                  animation: `particleFloat ${20 + Math.random() * 15}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 8}s`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  '--tz': `${tz}px`
                } as React.CSSProperties}
              />
            );
          })}
          
          {/* Layer 3 - Large glowing particles */}
          {[...Array(15)].map((_, i) => {
            const depth = Math.random() * 4 + 3;
            const tx = (Math.random() - 0.5) * 300;
            const ty = (Math.random() - 0.5) * 300;
            const tz = (Math.random() - 0.5) * 200;
            return (
              <div
                key={`layer3-${i}`}
                style={{
                  position: 'absolute',
                  width: `${8 + depth * 4}px`,
                  height: `${8 + depth * 4}px`,
                  background: `rgba(139, 92, 246, ${0.08 + depth * 0.05})`,
                  borderRadius: '50%',
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  transform: `translateZ(${depth * 70}px)`,
                  animation: `particleFloat ${25 + Math.random() * 20}s ease-in-out infinite, glow3D 4s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 10}s`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  '--tz': `${tz}px`,
                  boxShadow: `0 0 ${20 + depth * 10}px rgba(139, 92, 246, ${0.2 + depth * 0.1})`
                } as React.CSSProperties}
              />
            );
          })}
          
          {/* 3D Geometric Shapes */}
          {[...Array(8)].map((_, i) => {
            const depth = Math.random() * 5 + 5;
            const rotation = Math.random() * 360;
            return (
              <div
                key={`shape-${i}`}
                style={{
                  position: 'absolute',
                  width: `${20 + depth * 10}px`,
                  height: `${20 + depth * 10}px`,
                  border: `2px solid rgba(139, 92, 246, ${0.1 + depth * 0.05})`,
                  borderRadius: i % 2 === 0 ? '50%' : '8px',
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  transform: `translateZ(${depth * 100}px) rotate(${rotation}deg)`,
                  animation: `rotate3D ${30 + Math.random() * 20}s linear infinite, float3D ${15 + Math.random() * 10}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 5}s`,
                  boxShadow: `0 0 ${30 + depth * 20}px rgba(139, 92, 246, ${0.1 + depth * 0.05})`
                } as React.CSSProperties}
              />
            );
          })}
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0) translateX(0) translateZ(0); opacity: 0.3; }
            50% { transform: translateY(-100px) translateX(50px) translateZ(50px); opacity: 0.8; }
          }
          @keyframes slideIn {
            from { opacity: 0; transform: translateY(-30px) translateZ(-50px) rotateX(10deg); }
            to { opacity: 1; transform: translateY(0) translateZ(0) rotateX(0deg); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.92) translateZ(-50px); }
            to { opacity: 1; transform: scale(1) translateZ(0); }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1) translateZ(0); opacity: 0.5; }
            50% { transform: scale(1.08) translateZ(20px); opacity: 0.8; }
          }
          @keyframes spin {
            from { transform: rotate(0deg) translateZ(0); }
            to { transform: rotate(360deg) translateZ(0); }
          }
          @keyframes rotate3D {
            0% { transform: perspective(1000px) rotateY(0deg) rotateX(0deg) rotateZ(0deg); }
            25% { transform: perspective(1000px) rotateY(8deg) rotateX(3deg) rotateZ(2deg); }
            50% { transform: perspective(1000px) rotateY(0deg) rotateX(0deg) rotateZ(0deg); }
            75% { transform: perspective(1000px) rotateY(-8deg) rotateX(-3deg) rotateZ(-2deg); }
            100% { transform: perspective(1000px) rotateY(0deg) rotateX(0deg) rotateZ(0deg); }
          }
          @keyframes float3D {
            0%, 100% { transform: translateY(0) translateX(0) translateZ(0) rotateX(0deg) rotateY(0deg); }
            25% { transform: translateY(-15px) translateX(8px) translateZ(30px) rotateX(3deg) rotateY(3deg); }
            50% { transform: translateY(-25px) translateX(0) translateZ(50px) rotateX(0deg) rotateY(0deg); }
            75% { transform: translateY(-15px) translateX(-8px) translateZ(30px) rotateX(-3deg) rotateY(-3deg); }
          }
          @keyframes glow3D {
            0%, 100% { box-shadow: 0 0 25px rgba(139, 92, 246, 0.4), 0 0 50px rgba(139, 92, 246, 0.2), 0 0 75px rgba(236, 72, 153, 0.1); }
            50% { box-shadow: 0 0 50px rgba(139, 92, 246, 0.6), 0 0 100px rgba(139, 92, 246, 0.3), 0 0 150px rgba(236, 72, 153, 0.2); }
          }
          @keyframes particleFloat {
            0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(0); opacity: 0; }
            10% { opacity: 0.6; transform: translate3d(0, 0, 0) rotate(45deg) scale(1); }
            90% { opacity: 0.6; }
            100% { transform: translate3d(var(--tx), var(--ty), var(--tz)) rotate(720deg) scale(0.5); opacity: 0; }
          }
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto', transformStyle: 'preserve-3d' }}>
        {/* Header with 3D effect */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          animation: 'slideIn 0.6s ease-out both',
          transform: `translateZ(50px) rotateX(${-mousePosition.y * 0.2}deg) rotateY(${-mousePosition.x * 0.2}deg)`,
          transition: 'transform 0.3s ease-out'
        }}>
          <div>
            <h1 style={{
              color: '#fff',
              fontSize: '2rem',
              fontWeight: '700',
              margin: 0,
              background: 'linear-gradient(135deg, #fff 0%, #e0e7ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              Announcement Management
            </h1>
            <p style={{ color: '#94a3b8', margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>
              Create and manage company announcements
            </p>
          </div>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingId(null);
              setFormData({
                title: '',
                description: '',
                content: '',
                priority: 'medium',
                status: 'draft',
                image: '',
              });
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.875rem 1.5rem',
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              border: 'none',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)',
              transform: 'translateZ(30px)',
              transformStyle: 'preserve-3d'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px) translateZ(40px) rotateX(5deg)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(139, 92, 246, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) translateZ(30px) rotateX(0deg)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(139, 92, 246, 0.4)';
            }}
          >
            <Plus size={20} style={{ transform: 'translateZ(10px)' }} />
            {showForm ? 'Cancel' : 'New Announcement'}
          </button>
        </div>

        {/* Message Alert */}
        {message && (
          <div style={{
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: messageType === 'success' ? 'rgba(34, 197, 94, 0.1)' : 
                      messageType === 'error' ? 'rgba(239, 68, 68, 0.1)' : 
                      'rgba(59, 130, 246, 0.1)',
            border: `1px solid ${messageType === 'success' ? '#22c55e' : 
                              messageType === 'error' ? '#ef4444' : 
                              '#3b82f6'}`,
            color: messageType === 'success' ? '#22c55e' : 
                   messageType === 'error' ? '#ef4444' : 
                   '#3b82f6',
            animation: 'slideIn 0.4s ease-out'
          }}>
            {messageType === 'success' && <CheckCircle size={20} />}
            {messageType === 'error' && <AlertCircle size={20} />}
            {messageType === 'info' && <Clock size={20} />}
            <span style={{ flex: 1, fontWeight: '500' }}>{message}</span>
            <button
              onClick={() => setMessage('')}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                padding: '0.25rem',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Form with 3D effect */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              padding: '2rem',
              marginBottom: '2rem',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
              animation: 'fadeIn 0.5s ease-out',
              transform: 'translateZ(30px)',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.3s ease-out'
            }}
          >
            <h2 style={{
              color: '#fff',
              fontSize: '1.5rem',
              fontWeight: '700',
              margin: '0 0 1.5rem 0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              transform: 'translateZ(20px)'
            }}>
              <Sparkles size={24} style={{ color: '#8b5cf6', transform: 'translateZ(10px)', animation: 'rotate3D 4s ease-in-out infinite' }} />
              {editingId ? 'Edit Announcement' : 'Create New Announcement'}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem', transformStyle: 'preserve-3d' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', transform: 'translateZ(10px)' }}>
                <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter announcement title"
                  required
                  style={{
                    padding: '0.875rem 1rem',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    transform: 'translateZ(5px)'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#8b5cf6';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139, 92, 246, 0.1)';
                    e.currentTarget.style.transform = 'translateZ(10px)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateZ(5px)';
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', transform: 'translateZ(10px)' }}>
                <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                  Description *
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Brief description for notifications"
                  required
                  style={{
                    padding: '0.875rem 1rem',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    transform: 'translateZ(5px)'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#8b5cf6';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139, 92, 246, 0.1)';
                    e.currentTarget.style.transform = 'translateZ(10px)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateZ(5px)';
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', transform: 'translateZ(10px)' }}>
              <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                Full Content
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                placeholder="Detailed announcement content..."
                rows={5}
                style={{
                  padding: '0.875rem 1rem',
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                  resize: 'vertical',
                  transition: 'all 0.3s ease',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                  transform: 'translateZ(5px)'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#8b5cf6';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139, 92, 246, 0.1)';
                  e.currentTarget.style.transform = 'translateZ(10px)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateZ(5px)';
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem', transformStyle: 'preserve-3d' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', transform: 'translateZ(10px)' }}>
                <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  style={{
                    padding: '0.875rem 1rem',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    transform: 'translateZ(5px)'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#8b5cf6';
                    e.currentTarget.style.transform = 'translateZ(10px)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                    e.currentTarget.style.transform = 'translateZ(5px)';
                  }}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', transform: 'translateZ(10px)' }}>
                <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  style={{
                    padding: '0.875rem 1rem',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    transform: 'translateZ(5px)'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#8b5cf6';
                    e.currentTarget.style.transform = 'translateZ(10px)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                    e.currentTarget.style.transform = 'translateZ(5px)';
                  }}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', transform: 'translateZ(10px)' }}>
              <label style={{ color: '#e2e8f0', fontSize: '0.875rem', fontWeight: '600' }}>
                Image
              </label>
              <div style={{
                position: 'relative',
                border: '2px dashed rgba(139, 92, 246, 0.3)',
                borderRadius: '10px',
                padding: '2rem',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                transform: 'translateZ(5px)',
                transformStyle: 'preserve-3d'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#8b5cf6';
                e.currentTarget.style.background = 'rgba(139, 92, 246, 0.05)';
                e.currentTarget.style.transform = 'translateZ(10px) rotateX(5deg)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.transform = 'translateZ(5px) rotateX(0deg)';
              }}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer'
                  }}
                />
                <ImageIcon size={32} style={{ color: '#8b5cf6', marginBottom: '0.5rem', transform: 'translateZ(10px)' }} />
                <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.875rem', transform: 'translateZ(5px)' }}>
                  {formData.image ? 'Change image' : 'Click to upload image'}
                </p>
              </div>
              {formData.image && (
                <div style={{ marginTop: '1rem', position: 'relative', transform: 'translateZ(15px)' }}>
                  <img
                    src={formData.image}
                    alt="Preview"
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      transform: 'translateZ(5px)',
                      transition: 'transform 0.3s ease'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: '' })}
                    style={{
                      position: 'absolute',
                      top: '0.5rem',
                      right: '0.5rem',
                      background: 'rgba(239, 68, 68, 0.9)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.5rem',
                      cursor: 'pointer',
                      color: '#fff',
                      transform: 'translateZ(20px)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateZ(25px) scale(1.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateZ(20px) scale(1)';
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', transformStyle: 'preserve-3d' }}>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  padding: '0.875rem 2rem',
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '10px',
                  color: '#e2e8f0',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  transform: 'translateZ(20px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(139, 92, 246, 0.2)';
                  e.currentTarget.style.transform = 'translateZ(25px) rotateX(5deg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(30, 41, 59, 0.8)';
                  e.currentTarget.style.transform = 'translateZ(20px) rotateX(0deg)';
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '0.875rem 2rem',
                  background: loading ? 'rgba(139, 92, 246, 0.5)' : 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(139, 92, 246, 0.4)',
                  transform: 'translateZ(30px)'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateZ(40px) translateY(-4px) rotateX(5deg)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(139, 92, 246, 0.6)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateZ(30px) translateY(0) rotateX(0deg)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(139, 92, 246, 0.4)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid #fff',
                      borderTop: '2px solid transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }} />
                    Saving...
                  </>
                ) : (
                  <>
                    <span style={{ transform: 'translateZ(5px)' }}>{editingId ? <Edit size={18} /> : <Send size={18} />}</span>
                    <span style={{ transform: 'translateZ(5px)' }}>{editingId ? 'Update' : 'Create'} Announcement</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Announcements List */}
        <div style={{ animation: 'slideIn 0.6s ease-out 0.2s both' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{
              color: '#fff',
              fontSize: '1.5rem',
              fontWeight: '700',
              margin: 0
            }}>
              All Announcements ({announcements.length})
            </h2>
          </div>

          {loading && !showForm ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem',
              color: '#94a3b8'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                border: '3px solid rgba(139, 92, 246, 0.3)',
                borderTop: '3px solid #8b5cf6',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 1rem'
              }}></div>
              <p>Loading announcements...</p>
            </div>
          ) : announcements.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem',
              background: 'rgba(15, 23, 42, 0.5)',
              borderRadius: '20px',
              border: '1px dashed rgba(139, 92, 246, 0.3)'
            }}>
              <Megaphone size={64} style={{ color: '#8b5cf6', marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ color: '#94a3b8', fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                No announcements yet
              </p>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
                Create your first announcement to get started
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '1.5rem'
            }}>
              {announcements.map((announcement, index) => {
                const priorityColors = getPriorityColor(announcement.priority);
                const statusColors = getStatusColor(announcement.status);
                
                return (
                  <div
                    key={announcement.id}
                    style={{
                      background: 'rgba(15, 23, 42, 0.8)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: '16px',
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      overflow: 'hidden',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      animation: `fadeIn 0.5s ease-out ${index * 0.1}s both`,
                      cursor: 'pointer',
                      transformStyle: 'preserve-3d',
                      transform: `translateZ(${20 + index * 5}px) rotateX(${-mousePosition.y * 0.1}deg) rotateY(${mousePosition.x * 0.1}deg)`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-8px) translateZ(60px) rotateX(5deg) rotateY(-5deg)';
                      e.currentTarget.style.boxShadow = '0 20px 60px rgba(139, 92, 246, 0.4)';
                      e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = `translateZ(${20 + index * 5}px) rotateX(${-mousePosition.y * 0.1}deg) rotateY(${mousePosition.x * 0.1}deg)`;
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.2)';
                    }}
                  >
                    {announcement.image && (
                      <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                        <img
                          src={announcement.image}
                          alt={announcement.title}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '1rem',
                          right: '1rem',
                          padding: '0.375rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          background: priorityColors.bg,
                          border: `1px solid ${priorityColors.border}`,
                          color: priorityColors.text
                        }}>
                          {announcement.priority}
                        </div>
                      </div>
                    )}
                    
                    <div style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <h3 style={{
                          color: '#fff',
                          fontSize: '1.125rem',
                          fontWeight: '700',
                          margin: 0,
                          flex: 1,
                          lineHeight: '1.4'
                        }}>
                          {announcement.title}
                        </h3>
                        {!announcement.image && (
                          <span style={{
                            padding: '0.375rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            background: priorityColors.bg,
                            border: `1px solid ${priorityColors.border}`,
                            color: priorityColors.text,
                            marginLeft: '0.75rem'
                          }}>
                            {announcement.priority}
                          </span>
                        )}
                      </div>

                      <p style={{
                        color: '#94a3b8',
                        fontSize: '0.875rem',
                        margin: '0 0 1rem 0',
                        lineHeight: '1.5',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {announcement.description}
                      </p>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        marginBottom: '1rem',
                        fontSize: '0.8125rem',
                        color: '#64748b'
                      }}>
                        <span style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          padding: '0.375rem 0.75rem',
                          borderRadius: '8px',
                          background: statusColors.bg,
                          border: `1px solid ${statusColors.border}`,
                          color: statusColors.text,
                          fontWeight: '600'
                        }}>
                          {announcement.status}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                          <Calendar size={14} />
                          {new Date(announcement.created_at || announcement.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div style={{
                        display: 'flex',
                        gap: '0.5rem',
                        borderTop: '1px solid rgba(139, 92, 246, 0.2)',
                        paddingTop: '1rem',
                        transformStyle: 'preserve-3d'
                      }}>
                        {announcement.status === 'draft' && (
                          <button
                            onClick={() => handlePublish(announcement.id)}
                            disabled={loading}
                            style={{
                              flex: 1,
                              padding: '0.625rem 1rem',
                              background: 'rgba(34, 197, 94, 0.1)',
                              border: '1px solid #22c55e',
                              borderRadius: '8px',
                              color: '#22c55e',
                              fontSize: '0.8125rem',
                              fontWeight: '600',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.375rem',
                              transform: 'translateZ(10px)'
                            }}
                            onMouseEnter={(e) => {
                              if (!loading) {
                                e.currentTarget.style.background = 'rgba(34, 197, 94, 0.2)';
                                e.currentTarget.style.transform = 'translateZ(15px) translateY(-2px) rotateX(5deg)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.1)';
                              e.currentTarget.style.transform = 'translateZ(10px) translateY(0) rotateX(0deg)';
                            }}
                          >
                            <Send size={14} style={{ transform: 'translateZ(5px)' }} />
                            <span style={{ transform: 'translateZ(5px)' }}>Publish</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(announcement)}
                          style={{
                            flex: 1,
                            padding: '0.625rem 1rem',
                            background: 'rgba(245, 158, 11, 0.1)',
                            border: '1px solid #f59e0b',
                            borderRadius: '8px',
                            color: '#f59e0b',
                            fontSize: '0.8125rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.375rem',
                            transform: 'translateZ(10px)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(245, 158, 11, 0.2)';
                            e.currentTarget.style.transform = 'translateZ(15px) translateY(-2px) rotateX(5deg)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(245, 158, 11, 0.1)';
                            e.currentTarget.style.transform = 'translateZ(10px) translateY(0) rotateX(0deg)';
                          }}
                        >
                          <Edit size={14} style={{ transform: 'translateZ(5px)' }} />
                          <span style={{ transform: 'translateZ(5px)' }}>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(announcement.id)}
                          disabled={loading}
                          style={{
                            flex: 1,
                            padding: '0.625rem 1rem',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid #ef4444',
                            borderRadius: '8px',
                            color: '#ef4444',
                            fontSize: '0.8125rem',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.375rem',
                            transform: 'translateZ(10px)'
                          }}
                          onMouseEnter={(e) => {
                            if (!loading) {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.currentTarget.style.transform = 'translateZ(15px) translateY(-2px) rotateX(5deg)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                            e.currentTarget.style.transform = 'translateZ(10px) translateY(0) rotateX(0deg)';
                          }}
                        >
                          <Trash2 size={14} style={{ transform: 'translateZ(5px)' }} />
                          <span style={{ transform: 'translateZ(5px)' }}>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      </main>
    </div>
  );
}