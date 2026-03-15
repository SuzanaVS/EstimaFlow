const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}
const write = (key, data) => localStorage.setItem(key, JSON.stringify(data))

export const db = {
  all: (key) => read(key),
  add: (key, item) => {
    const list = read(key)
    list.push({ id: crypto.randomUUID(), createdAt: Date.now(), ...item })
    write(key, list)
    return list
  },
  update: (key, id, patch) => {
    const list = read(key).map(r => r.id === id ? { ...r, ...patch } : r)
    write(key, list)
    return list
  },
  remove: (key, id) => {
    const list = read(key).filter(r => r.id !== id)
    write(key, list)
    return list
  },
  get: (key, id) => read(key).find(r => r.id === id) || null,
}
