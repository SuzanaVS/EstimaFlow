// src/types/roles.js
export const ROLES = {
  PO: 'PO',
  SM: 'SM',
  DEV: 'DEV',
  OBS: 'OBS',
  ADMIN: 'ADMIN',
};

// --- helpers básicos
export function isPO(user)   { return user?.role === ROLES.PO; }
export function isSM(user)   { return user?.role === ROLES.SM; }
export function isDEV(user)  { return user?.role === ROLES.DEV; }
export function isOBS(user)  { return user?.role === ROLES.OBS; }
export function isADMIN(u)   { return u?.role === ROLES.ADMIN; }

// --- permissões (PO herda SM)
export function canManageSessions(user) {
  // SM OU PO (PO herda SM)
  return isSM(user) || isPO(user);
}
export function canModerateRoom(user) {
  // SM OU PO
  return isSM(user) || isPO(user);
}
export function canVote(user) {
  // DEV e PO podem votar (PO participa)
  return isDEV(user) || isPO(user);
}
export function canObserve(user) {
  return isOBS(user) || isSM(user) || isPO(user) || isDEV(user);
}
