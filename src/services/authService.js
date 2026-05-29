import api from './api'
import {
  ACCESSIBLE_DATA_TYPES_BY_ROLE,
  AUTH_SESSION_CHANGED_EVENT,
  AUTH_STORAGE_KEY,
  DEFAULT_ROUTE_BY_ROLE,
  ROLES,
} from '../config/authConfig'

function readJson(value) {
  try {
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function getStoredAuthSession() {
  return readJson(localStorage.getItem(AUTH_STORAGE_KEY))
}

export function saveAuthSession(session) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGED_EVENT))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGED_EVENT))
}

export function getDefaultRouteForRole(role) {
  return DEFAULT_ROUTE_BY_ROLE[role] || DEFAULT_ROUTE_BY_ROLE[ROLES.CITY_USER]
}

export function getAccessibleDataTypesForRole(role) {
  return ACCESSIBLE_DATA_TYPES_BY_ROLE[role] || ACCESSIBLE_DATA_TYPES_BY_ROLE[ROLES.CITY_USER]
}

export function isSuperAdminRole(role) {
  return role === ROLES.SUPER_ADMIN
}

export function isCityUserRole(role) {
  return role === ROLES.CITY_USER
}

export async function getLoginCities() {
  const response = await api.get('/auth/cities')
  return response.data
}

export async function loginWithCredentials(username, password, city) {
  const response = await api.post('/auth/login', { username, password, city })
  saveAuthSession(response.data)
  return response.data
}
