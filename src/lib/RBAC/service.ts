import { PermissionGroups, Role, AuditLog, TempAccess } from "./types";

export const PERMISSION_GROUPS: PermissionGroups = {
  Projects:[
    { key: "projects.view", label: "View Projects" },
    { key: "projects.create", label: "Create Projects" },
    { key: "projects.edit", label: "Edit Projects" },
    { key: "projects.delete", label: "Delete Projects" },
    { key: "projects.assign", label: "Assign Members" },
  ],
  "Time Tracking":[
    { key: "time.view", label: "View Timesheets" },
    { key: "time.log", label: "Log Time" },
    { key: "time.approve", label: "Approve Timesheets" },
    { key: "time.export", label: "Export Reports" },
  ],
  HRM:[
    { key: "hrm.view", label: "View Employees" },
    { key: "hrm.manage", label: "Manage Employees" },
    { key: "hrm.payroll", label: "Access Payroll" },
    { key: "hrm.hire", label: "Hire / Terminate" },
  ],
  Finance:[
    { key: "finance.view", label: "View Financials" },
    { key: "finance.invoices", label: "Manage Invoices" },
    { key: "finance.expenses", label: "Manage Expenses" },
    { key: "finance.reports", label: "Financial Reports" },
  ],
  AI:[
    { key: "ai.use", label: "Use AI Features" },
    { key: "ai.train", label: "Train Models" },
    { key: "ai.manage", label: "Manage AI Config" },
  ],
  Settings:[
    { key: "settings.view", label: "View Settings" },
    { key: "settings.manage", label: "Manage Settings" },
    { key: "settings.security", label: "Security Settings" },
  ],
};

export const ALL_PERMISSIONS = Object.values(PERMISSION_GROUPS).flat();

export const INITIAL_ROLES: Role[] =[
  { id:"super_admin", name:"Super Admin", description:"Full unrestricted access to all features", color:"#ef4444", isSystem:true, permissions:ALL_PERMISSIONS.map(p=>p.key), createdAt:"2024-01-01", memberCount:1 },
  { id:"admin", name:"Admin", description:"Administrative access with some restrictions", color:"#f97316", isSystem:true, parentRole:"super_admin", permissions:ALL_PERMISSIONS.map(p=>p.key).filter(k=>!["settings.security"].includes(k)), createdAt:"2024-01-01", memberCount:3 },
  { id:"manager", name:"Manager", description:"Team management", color:"#eab308", isSystem:true, parentRole:"admin", permissions:["projects.view","projects.create","projects.edit","hrm.view"], createdAt:"2024-01-01", memberCount:7 }
];

export const INITIAL_AUDIT: AuditLog[] =[
  { id:"a1", actor:"Ghulam Abbas", action:"PERMISSION_GRANTED", target:"Manager", detail:"Added projects.delete", timestamp:"2025-04-21 14:32" }
];

export const INITIAL_TEMP: TempAccess[] =[
  { id:"t1", user:"contractor@acme.com", role:"viewer", expiresAt:"2025-05-01", grantedBy:"Ghulam Abbas" }
];

export const actionColor = (a: string) => {
  const colors: Record<string, string> = { PERMISSION_GRANTED:"#22c55e", PERMISSION_REVOKED:"#ef4444", ROLE_CREATED:"#3b82f6", ROLE_EDITED:"#eab308", TEMP_ACCESS_EXPIRED:"#6b7280" };
  return colors[a] ?? "#6b7280";
};