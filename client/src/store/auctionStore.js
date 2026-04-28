import { create } from 'zustand'
import api from '../lib/api'
import { getSocket } from '../lib/socket'
import { playBidTone } from '../utils/audio'

export const useAuctionStore = create((set, get) => ({
  players: [],
  teams: [],
  state: null,
  isReady: false,
  isBusy: false,
  error: '',
  highlightBid: false,
  recentSale: null,
  connectListeners: () => {
    const socket = getSocket()

    if (!socket || socket.__auctionBound) {
      return
    }

    socket.__auctionBound = true

    socket.on('stateSync', (snapshot) => {
      set({
        players: snapshot.players,
        teams: snapshot.teams,
        state: snapshot.state,
        isReady: true,
      })
    })

    socket.on('auctionStarted', (snapshot) => {
      set({
        players: snapshot.players,
        teams: snapshot.teams,
        state: snapshot.state,
        recentSale: null,
      })
    })

    socket.on('bidUpdated', (snapshot) => {
      playBidTone()
      set({
        players: snapshot.players,
        teams: snapshot.teams,
        state: snapshot.state,
        highlightBid: true,
      })

      window.clearTimeout(get().highlightTimer)
      const highlightTimer = window.setTimeout(() => {
        set({ highlightBid: false })
      }, 900)
      set({ highlightTimer })
    })

    socket.on('playerSold', (payload) => {
      set({
        players: payload.players,
        teams: payload.teams,
        state: payload.state,
        recentSale: {
          reason: payload.reason,
          soldTeam: payload.soldTeam,
          soldPlayer: payload.soldPlayer,
          winningBid: payload.state?.highestBid,
          eventKey: `${payload.soldPlayer?._id || 'unknown'}-${payload.state?.highestBid || 0}-${Date.now()}`,
        },
      })
    })

    socket.on('auctionReset', (snapshot) => {
      set({
        players: snapshot.players,
        teams: snapshot.teams,
        state: snapshot.state,
      })
    })

    socket.on('error', (payload) => {
      set({ error: payload.message || 'Socket error' })
    })
  },
  hydrate: async () => {
    try {
      const { data } = await api.get('/auction')
      set({
        players: data.players,
        teams: data.teams,
        state: data.state,
        isReady: true,
        error: '',
      })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to load auction data' })
    }
  },
  clearError: () => set({ error: '' }),
  startAuction: (playerId) => {
    const socket = getSocket()
    socket?.emit('startAuction', { playerId })
  },
  placeBid: (amount) => {
    const socket = getSocket()
    socket?.emit('placeBid', { amount })
  },
  acceptBid: () => {
    const socket = getSocket()
    socket?.emit('acceptBid')
  },
  rejectBid: () => {
    const socket = getSocket()
    socket?.emit('rejectBid')
  },
}))
