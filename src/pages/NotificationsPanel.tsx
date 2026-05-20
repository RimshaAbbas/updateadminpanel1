// src/pages/NotificationsPanel.tsx
// Panel version — no sidebar/topbar, renders inside Dashboard's dash-content
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Bell, BellOff, CheckCircle, AlertCircle, AlertTriangle, Info,
  Trash2, Eye, EyeOff, Search, Filter, Clock, Briefcase,
  UserCheck, MessageSquare, Settings, ChevronLeft, ChevronRight,
  X, CheckSquare, RefreshCw,
} from 'lucide-react';

type NotifType     = 'info' | 'success' | 'warning' | 'error';
type NotifCategory = 'project' | 'employee' | 'team' | 'system';

interface Notification {
  id: string;
  type: NotifType;
  category: NotifCategory;
  title: string;
  description: string;
  actor: string;
  timestamp: Date;
  read: boolean;
  actionLabel?: string;
}

const MOCK: Notification[] = [
  { id:'1',  type:'info',    category:'project',  title:'New project assigned',         description:'You have been assigned to "Q3 Marketing Campaign" by Sarah Johnson.',        actor:'Sarah Johnson', timestamp:new Date(Date.now()-5*60000),    read:false, actionLabel:'View Project' },
  { id:'2',  type:'success', category:'project',  title:'Milestone reached',             description:'Phase 1 of "Website Redesign" has been completed successfully.',             actor:'System',        timestamp:new Date(Date.now()-18*60000),   read:false },
  { id:'3',  type:'warning', category:'system',   title:'Deadline approaching',          description:'"Annual Report" is due in 2 days. Please review and submit.',                actor:'System',        timestamp:new Date(Date.now()-45*60000),   read:false, actionLabel:'View Task' },
  { id:'4',  type:'error',   category:'system',   title:'Approval required',             description:'Leave request from Ahmed Ali is pending your approval.',                     actor:'Ahmed Ali',     timestamp:new Date(Date.now()-2*3600000),  read:false, actionLabel:'Review' },
  { id:'5',  type:'info',    category:'employee', title:'Profile updated',               description:'Maria Garcia updated her contact information and profile picture.',           actor:'Maria Garcia',  timestamp:new Date(Date.now()-3*3600000),  read:true  },
  { id:'6',  type:'success', category:'employee', title:'Role change approved',          description:'James Wilson has been promoted to Senior Developer.',                        actor:'HR Department', timestamp:new Date(Date.now()-5*3600000),  read:true  },
  { id:'7',  type:'info',    category:'team',     title:'New message from team',         description:'Design team posted in #general: "Mockups are ready for review."',           actor:'Design Team',   timestamp:new Date(Date.now()-6*3600000),  read:true,  actionLabel:'Open Chat' },
  { id:'8',  type:'warning', category:'team',     title:'You were mentioned',            description:'@you was mentioned in "Sprint Planning" by David Kim.',                      actor:'David Kim',     timestamp:new Date(Date.now()-8*3600000),  read:false, actionLabel:'View Thread' },
  { id:'9',  type:'success', category:'project',  title:'Project status changed',        description:'"Mobile App v2.0" status changed from In Progress to Review.',               actor:'System',        timestamp:new Date(Date.now()-10*3600000), read:true  },
  { id:'10', type:'error',   category:'system',   title:'Sync failed',                   description:'Time tracking sync failed for 3 employees. Manual review needed.',           actor:'System',        timestamp:new Date(Date.now()-12*3600000), read:false, actionLabel:'Fix Now' },
  { id:'11', type:'info',    category:'employee', title:'New employee onboarded',        description:'Priya Patel has joined the Engineering team as a Frontend Developer.',       actor:'HR Department', timestamp:new Date(Date.now()-24*3600000), read:true  },
  { id:'12', type:'success', category:'team',     title:'Announcement published',        description:'Company-wide announcement "Q3 Goals" has been published.',                   actor:'Management',    timestamp:new Date(Date.now()-26*3600000), read:true  },
  { id:'13', type:'warning', category:'project',  title:'Budget threshold reached',      description:'"Infrastructure Upgrade" has used 80% of its allocated budget.',             actor:'Finance',       timestamp:new Date(Date.now()-30*3600000), read:false, actionLabel:'Review Budget' },
  { id:'14', type:'info',    category:'system',   title:'Maintenance scheduled',         description:'Scheduled maintenance on May 25 from 2:00 AM – 4:00 AM UTC.',               actor:'IT Admin',      timestamp:new Date(Date.now()-36*3600000), read:true  },
  { id:'15', type:'success', category:'employee', title:'Achievement unlocked',          description:'Omar Hassan completed 100 tasks this month — a new record!',                 actor:'System',        timestamp:new Date(Date.now()-48*3600000), read:true  },
];

const PAGE_SIZE = 8;

function timeAgo(d: Date) {
  const m = Math.floor((Date.now() - d.getTime()) / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const TYPE_ICON: Record<NotifType, React.ReactNode> = {
  info:    <Info size={17} />,
  success: <CheckCircle size={17} />,
  warning: <AlertTriangle size={17} />,
  error:   <AlertCircle size={17} />,
};

const CAT_ICON: Record<NotifCategory, React.ReactNode> = {
  project:  <Briefcase size={12} />,
  employee: <UserCheck size={12} />,
  team:     <MessageSquare size={12} />,
  system:   <Settings size={12} />,
};

export default function NotificationsPanel() {
  const [items, setItems]           = useState<Notification[]>(MOCK);
  const [selected, setSelected]     = useState<Set<string>>(new Set());
  const [search, setSearch]         = useState('');
  const [fType, setFType]           = useState<NotifType | 'all'>('all');
  const [fCat, setFCat]             = useState<NotifCategory | 'all'>('all');
  const [fRead, setFRead]           = useState<'all' | 'unread' | 'read'>('all');
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');
  const [page, setPage]             = useState(1);
  const [toast, setToast]           = useState<{ msg: string; type: 'success'|'error'|'info' } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((msg: string, type: 'success'|'error'|'info' = 'success') => setToast({ msg, type }), []);

  const filtered = useMemo(() => items.filter(n => {
    if (fType !== 'all' && n.type !== fType) return false;
    if (fCat  !== 'all' && n.category !== fCat) return false;
    if (fRead === 'unread' && n.read)  return false;
    if (fRead === 'read'   && !n.read) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) &&
        !n.description.toLowerCase().includes(search.toLowerCase()) &&
        !n.actor.toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFrom && n.timestamp < new Date(dateFrom)) return false;
    if (dateTo) { const to = new Date(dateTo); to.setHours(23,59,59); if (n.timestamp > to) return false; }
    return true;
  }), [items, fType, fCat, fRead, search, dateFrom, dateTo]);

  useEffect(() => setPage(1), [fType, fCat, fRead, search, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
  const unread     = items.filter(n => !n.read).length;

  const toggleRead   = (id: string) => setItems(p => p.map(n => n.id===id ? {...n, read:!n.read} : n));
  const deleteOne    = (id: string) => { setItems(p => p.filter(n => n.id!==id)); setSelected(p => { const s=new Set(p); s.delete(id); return s; }); showToast('Deleted'); };
  const markAllRead  = () => { setItems(p => p.map(n => ({...n, read:true}))); showToast('All marked as read'); };
  const deleteSelected = () => { if (!selected.size) return; setItems(p => p.filter(n => !selected.has(n.id))); showToast(`${selected.size} deleted`); setSelected(new Set()); };
  const markSelRead  = () => { setItems(p => p.map(n => selected.has(n.id) ? {...n, read:true} : n)); showToast('Marked as read'); setSelected(new Set()); };
  const toggleSel    = (id: string) => setSelected(p => { const s=new Set(p); s.has(id)?s.delete(id):s.add(id); return s; });
  const selectAll    = () => setSelected(selected.size===paginated.length && paginated.length>0 ? new Set() : new Set(paginated.map(n=>n.id)));

  const typeCounts: Record<string,number> = { all:items.length, info:items.filter(n=>n.type==='info').length, success:items.filter(n=>n.type==='success').length, warning:items.filter(n=>n.type==='warning').length, error:items.filter(n=>n.type==='error').length };
  const catCounts:  Record<string,number> = { all:items.length, project:items.filter(n=>n.category==='project').length, employee:items.filter(n=>n.category==='employee').length, team:items.filter(n=>n.category==='team').length, system:items.filter(n=>n.category==='system').length };

  return (
    <div style={{ display:'flex', gap:0, minHeight:'calc(100vh - 120px)', position:'relative' }}>

      {/* ── Filter sidebar ── */}
      <div style={{ width:200, flexShrink:0, padding:'16px 12px', borderRight:'1px solid rgba(244,114,182,0.1)', display:'flex', flexDirection:'column', gap:18 }}>

        {/* Search */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#9d7baa', marginBottom:8 }}>Search</div>
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(244,114,182,0.15)', borderRadius:8, padding:'6px 10px' }}>
            <Search size={13} color="#9d7baa" />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…"
              style={{ background:'transparent', border:'none', outline:'none', color:'#f0e6ff', fontSize:13, width:'100%' }} />
            {search && <button onClick={()=>setSearch('')} style={{ background:'none', border:'none', cursor:'pointer', color:'#9d7baa', padding:0, display:'flex' }}><X size={12}/></button>}
          </div>
        </div>

        {/* Status */}
        <FilterGroup label="Status">
          {(['all','unread','read'] as const).map(s => (
            <FilterBtn key={s} active={fRead===s} onClick={()=>setFRead(s)} count={s==='all'?items.length:s==='unread'?unread:items.length-unread}>
              {s==='all'?<Bell size={12}/>:s==='unread'?<BellOff size={12}/>:<Eye size={12}/>}
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </FilterBtn>
          ))}
        </FilterGroup>

        {/* Type */}
        <FilterGroup label="Type">
          {(['all','info','success','warning','error'] as const).map(t => (
            <FilterBtn key={t} active={fType===t} onClick={()=>setFType(t)} count={typeCounts[t]}>
              {t==='all'?<Filter size={12}/>:TYPE_ICON[t]}
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </FilterBtn>
          ))}
        </FilterGroup>

        {/* Category */}
        <FilterGroup label="Category">
          {(['all','project','employee','team','system'] as const).map(c => (
            <FilterBtn key={c} active={fCat===c} onClick={()=>setFCat(c)} count={catCounts[c]}>
              {c==='all'?<Filter size={12}/>:CAT_ICON[c]}
              {c.charAt(0).toUpperCase()+c.slice(1)}
            </FilterBtn>
          ))}
        </FilterGroup>

        {/* Date range */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#9d7baa', marginBottom:8 }}>Date Range</div>
          <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)}
            style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(244,114,182,0.15)', borderRadius:8, padding:'6px 10px', color:'#f0e6ff', fontSize:12, outline:'none', marginBottom:6 }} />
          <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)}
            style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(244,114,182,0.15)', borderRadius:8, padding:'6px 10px', color:'#f0e6ff', fontSize:12, outline:'none' }} />
          {(dateFrom||dateTo) && (
            <button onClick={()=>{setDateFrom('');setDateTo('');}}
              style={{ marginTop:6, background:'none', border:'none', cursor:'pointer', color:'#f43f5e', fontSize:12, display:'flex', alignItems:'center', gap:4 }}>
              <X size={11}/> Clear dates
            </button>
          )}
        </div>
      </div>

      {/* ── List area ── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>

        {/* Toolbar */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 20px', borderBottom:'1px solid rgba(244,114,182,0.1)', gap:10, flexWrap:'wrap' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <input type="checkbox" checked={selected.size===paginated.length&&paginated.length>0} onChange={selectAll}
              style={{ width:15, height:15, cursor:'pointer', accentColor:'#ec4899' }} />
            <span style={{ fontSize:12, color:'#9d7baa' }}>
              {selected.size>0 ? `${selected.size} selected` : `${filtered.length} notification${filtered.length!==1?'s':''}`}
            </span>
            {unread>0 && <span style={{ background:'linear-gradient(135deg,#ec4899,#a855f7)', color:'#fff', fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20 }}>{unread} unread</span>}
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {selected.size>0 && <>
              <ActionBtn onClick={deleteSelected} danger><Trash2 size={13}/> Delete ({selected.size})</ActionBtn>
              <ActionBtn onClick={markSelRead}><Eye size={13}/> Mark read</ActionBtn>
            </>}
            <ActionBtn onClick={markAllRead}><CheckSquare size={13}/> Mark all read</ActionBtn>
            <ActionBtn primary onClick={()=>{setItems(MOCK);showToast('Refreshed','info');}}><RefreshCw size={13}/> Refresh</ActionBtn>
          </div>
        </div>

        {/* Cards */}
        <div style={{ flex:1, padding:'16px 20px', display:'flex', flexDirection:'column', gap:8, overflowY:'auto' }}>
          {paginated.length===0 ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12, padding:'60px 20px', color:'#9d7baa', textAlign:'center' }}>
              <Bell size={44} style={{ opacity:0.35 }} />
              <p style={{ fontSize:14 }}>No notifications match your filters.</p>
            </div>
          ) : paginated.map(n => (
            <div key={n.id} onClick={()=>toggleRead(n.id)}
              style={{
                display:'flex', alignItems:'flex-start', gap:12, padding:'12px 14px',
                borderRadius:12, background:'rgba(20,10,40,0.6)',
                border:`1px solid ${n.read?'rgba(244,114,182,0.1)':'rgba(244,114,182,0.22)'}`,
                borderLeft:`3px solid ${n.type==='info'?'#3b82f6':n.type==='success'?'#10b981':n.type==='warning'?'#f59e0b':'#f43f5e'}`,
                cursor:'pointer', transition:'all 0.18s', position:'relative',
              }}
              onMouseEnter={e=>(e.currentTarget.style.transform='translateY(-1px)')}
              onMouseLeave={e=>(e.currentTarget.style.transform='translateY(0)')}
            >
              {/* Unread dot */}
              {!n.read && <span style={{ position:'absolute', top:12, right:12, width:8, height:8, borderRadius:'50%', background:n.type==='info'?'#3b82f6':n.type==='success'?'#10b981':n.type==='warning'?'#f59e0b':'#f43f5e', boxShadow:`0 0 6px ${n.type==='info'?'#3b82f6':n.type==='success'?'#10b981':n.type==='warning'?'#f59e0b':'#f43f5e'}` }} />}

              {/* Checkbox */}
              <input type="checkbox" checked={selected.has(n.id)} onClick={e=>e.stopPropagation()} onChange={()=>toggleSel(n.id)}
                style={{ width:15, height:15, cursor:'pointer', accentColor:'#ec4899', marginTop:2, flexShrink:0 }} />

              {/* Icon */}
              <div style={{ width:38, height:38, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                background:n.type==='info'?'rgba(59,130,246,0.15)':n.type==='success'?'rgba(16,185,129,0.15)':n.type==='warning'?'rgba(245,158,11,0.15)':'rgba(244,63,94,0.15)',
                color:n.type==='info'?'#3b82f6':n.type==='success'?'#10b981':n.type==='warning'?'#f59e0b':'#f43f5e' }}>
                {TYPE_ICON[n.type]}
              </div>

              {/* Body */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:3 }}>
                  <span style={{ fontSize:14, fontWeight:n.read?500:700, color:'#f0e6ff', lineHeight:1.3 }}>{n.title}</span>
                  <span style={{ fontSize:11, color:'#9d7baa', whiteSpace:'nowrap', flexShrink:0 }}>{timeAgo(n.timestamp)}</span>
                </div>
                <p style={{ fontSize:13, color:'#9d7baa', lineHeight:1.5, marginBottom:7 }}>{n.description}</p>
                <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                  <span style={{ fontSize:11, padding:'2px 8px', borderRadius:6, fontWeight:500,
                    background:n.type==='info'?'rgba(59,130,246,0.12)':n.type==='success'?'rgba(16,185,129,0.12)':n.type==='warning'?'rgba(245,158,11,0.12)':'rgba(244,63,94,0.12)',
                    color:n.type==='info'?'#3b82f6':n.type==='success'?'#10b981':n.type==='warning'?'#f59e0b':'#f43f5e' }}>
                    {n.type}
                  </span>
                  <span style={{ fontSize:11, color:'#9d7baa', display:'flex', alignItems:'center', gap:3 }}>{CAT_ICON[n.category]} {n.category}</span>
                  {n.actor!=='System' && <span style={{ fontSize:11, color:'#9d7baa' }}>· {n.actor}</span>}
                  {n.actionLabel && (
                    <button onClick={e=>{e.stopPropagation();showToast(`Opening: ${n.actionLabel}`,'info');}}
                      style={{ padding:'3px 10px', fontSize:11, borderRadius:6, background:'linear-gradient(135deg,#ec4899,#a855f7)', border:'none', color:'#fff', cursor:'pointer', fontWeight:600 }}>
                      {n.actionLabel}
                    </button>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:4, flexShrink:0 }} onClick={e=>e.stopPropagation()}>
                <button title={n.read?'Mark unread':'Mark read'} onClick={()=>toggleRead(n.id)}
                  style={{ width:28, height:28, borderRadius:7, border:'none', background:'transparent', color:'#9d7baa', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                  onMouseEnter={e=>(e.currentTarget.style.background='rgba(244,114,182,0.1)')}
                  onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                  {n.read?<EyeOff size={13}/>:<Eye size={13}/>}
                </button>
                <button title="Delete" onClick={()=>deleteOne(n.id)}
                  style={{ width:28, height:28, borderRadius:7, border:'none', background:'transparent', color:'#9d7baa', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='rgba(244,63,94,0.1)';e.currentTarget.style.color='#f43f5e';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='#9d7baa';}}>
                  <Trash2 size={13}/>
                </button>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages>1 && (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'12px 0 4px' }}>
              <PageBtn disabled={page===1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={13}/></PageBtn>
              {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                <PageBtn key={p} active={page===p} onClick={()=>setPage(p)}>{p}</PageBtn>
              ))}
              <PageBtn disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={13}/></PageBtn>
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position:'fixed', bottom:24, right:24, padding:'11px 16px', borderRadius:10, fontSize:13, fontWeight:500,
          zIndex:9999, display:'flex', alignItems:'center', gap:8, backdropFilter:'blur(12px)',
          background:toast.type==='success'?'rgba(16,185,129,0.2)':toast.type==='error'?'rgba(244,63,94,0.2)':'rgba(59,130,246,0.2)',
          border:`1px solid ${toast.type==='success'?'rgba(16,185,129,0.3)':toast.type==='error'?'rgba(244,63,94,0.3)':'rgba(59,130,246,0.3)'}`,
          color:toast.type==='success'?'#10b981':toast.type==='error'?'#f43f5e':'#3b82f6',
          animation:'toastIn 0.3s ease',
        }}>
          {toast.type==='success'?<CheckCircle size={14}/>:toast.type==='error'?<AlertCircle size={14}/>:<Info size={14}/>}
          {toast.msg}
        </div>
      )}

      <style>{`@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ── Small helpers ──────────────────────────────────────────────────────────
function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#9d7baa', marginBottom:6 }}>{label}</div>
      <div style={{ display:'flex', flexDirection:'column', gap:2 }}>{children}</div>
    </div>
  );
}

function FilterBtn({ active, onClick, count, children }: { active:boolean; onClick:()=>void; count:number; children:React.ReactNode }) {
  return (
    <button onClick={onClick} style={{
      display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%',
      padding:'6px 8px', borderRadius:8, fontSize:13, cursor:'pointer', border:'none',
      background:active?'rgba(236,72,153,0.12)':'transparent',
      color:active?'#ec4899':'#9d7baa', fontWeight:active?600:400, transition:'all 0.15s',
    }}>
      <span style={{ display:'flex', alignItems:'center', gap:7 }}>{children}</span>
      <span style={{ fontSize:11, background:'rgba(244,114,182,0.12)', color:'#ec4899', padding:'1px 6px', borderRadius:10, fontWeight:600 }}>{count}</span>
    </button>
  );
}

function ActionBtn({ onClick, children, primary, danger }: { onClick:()=>void; children:React.ReactNode; primary?:boolean; danger?:boolean }) {
  return (
    <button onClick={onClick} style={{
      display:'flex', alignItems:'center', gap:5, padding:'6px 12px', borderRadius:8, fontSize:12, fontWeight:500, cursor:'pointer', transition:'all 0.15s',
      background:primary?'linear-gradient(135deg,#ec4899,#a855f7)':danger?'rgba(244,63,94,0.08)':'rgba(244,114,182,0.06)',
      border:primary?'none':danger?'1px solid rgba(244,63,94,0.2)':'1px solid rgba(244,114,182,0.18)',
      color:primary?'#fff':danger?'#f43f5e':'#9d7baa',
    }}>
      {children}
    </button>
  );
}

function PageBtn({ onClick, children, active, disabled }: { onClick:()=>void; children:React.ReactNode; active?:boolean; disabled?:boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width:30, height:30, borderRadius:8, fontSize:13, cursor:disabled?'not-allowed':'pointer',
      border:'1px solid rgba(244,114,182,0.15)', display:'flex', alignItems:'center', justifyContent:'center',
      background:active?'linear-gradient(135deg,#ec4899,#a855f7)':'transparent',
      color:active?'#fff':'#9d7baa', fontWeight:active?700:400, opacity:disabled?0.35:1,
    }}>
      {children}
    </button>
  );
}
