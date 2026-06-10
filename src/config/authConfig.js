export const AUTH_STORAGE_KEY = 'inventory-auth-session'
export const AUTH_SESSION_CHANGED_EVENT = 'inventory-auth-session-changed'

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  CITY_USER: 'CITY_USER',
}

export const DEFAULT_ROUTE_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: '/dashboard',
  [ROLES.CITY_USER]: '/data/fail-part-claims',
}

export const ACCESSIBLE_DATA_TYPES_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: ['failPartClaims', 'jobCardData', 'serviceId', 'warehouseStock', 'totalStock'],
  [ROLES.CITY_USER]: ['failPartClaims'],
}

export const NAV_ITEMS_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Total Stock', to: '/data/total-stock' },
    { label: 'Warehouse', to: '/data/warehouse-stock' },
    { label: 'Fail Parts', to: '/data/fail-part-claims' },
    { 
      label: 'Dispatch', 
      icon: '🚚',
      children: [
        { label: 'View Dispatches', to: '/dispatches', icon: '🚚' },
        { label: 'Dispatch to Indore', to: '/admin/dispatches', icon: '🏢' }
      ]
    },
    { label: 'Upload', to: '/upload' },
    { label: 'Users', to: '/admin/users' },
    { label: 'History', to: '/upload-history' },
    { label: 'Removed Parts', to: '/removed-parts' },
    { label: 'Status Requests', to: '/admin/status-requests' },
  ],
  [ROLES.CITY_USER]: [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Fail Parts', to: '/data/fail-part-claims' },
    { label: 'Dispatch', to: '/dispatches' },
    { label: 'Receive', to: '/receive' },
  ],
}

export const DEMO_CREDENTIALS = [
  {
    role: ROLES.SUPER_ADMIN,
    username: 'superadmin',
    password: 'super-admin-demo',
    city: 'ALL',
    note: 'Full access across uploads and all data tables.',
  },
  {
    role: ROLES.CITY_USER,
    username: 'indore_user',
    password: 'indore-demo',
    city: 'Indore',
    note: 'City user accounts follow the city name pattern.',
  },
]
