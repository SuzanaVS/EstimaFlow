import { create } from 'zustand'

const fibonacciDeck = [0,1,2,3,5,8,13,20,40,100]

export const useRoomStore = create((set, get) => ({
  deck: fibonacciDeck,
  roomId: null,
  users: {},        // { socketIdOrName: { name, vote: number|null } }
  revealed: false,

  join(name) {
    set(state => ({
      users: { ...state.users, [name]: { name, vote: null } }
    }))
  },

  vote(name, value) {
    const { users } = get()
    if (!users[name]) return
    set({ users: { ...users, [name]: { ...users[name], vote: value } } })
  },

  resetVotes() {
    const { users } = get()
    const cleared = Object.fromEntries(
      Object.entries(users).map(([k, u]) => [k, { ...u, vote: null }])
    )
    set({ users: cleared, revealed: false })
  },

  reveal() { set({ revealed: true }) },
  setRoomId(roomId) { set({ roomId }) },
}))
