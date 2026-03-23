'use client'
import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import battersData from '@/data/batters.json'
import pitchersData from '@/data/pitchers.json'

export type Player = {
  id: string
  name: string
  team: string
  pos: string
  positions: string[]
  fpts: number
  role?: string
  drafted: boolean
  draftedBy?: number // 0-15 = BSB team number
  // enriched analytics
  posRank?: number | null
  vorp?: number
  tier?: number  // 1-5
  // bio fields
  age?: number
  bats?: string
  throws?: string
  height?: string
  weight?: number
  mlbDebut?: string
  birthCountry?: string
  histFpts?: Record<string, number>
  // batter stats
  pa?: number; r?: number; hr?: number; rbi?: number; sb?: number; bb?: number
  avg?: number; tb?: number; obp?: number; slg?: number; ops?: number; war?: number
  // pitcher stats
  ip?: number; w?: number; sv?: number; hld?: number; qs?: number; cg?: number; so?: number
  era?: number; whip?: number; kper9?: number; h?: number; irstr?: number; g?: number; gs?: number
  // BSB custom projection fields
  bsbFpts?: number
  bsbDelta?: number
  projectionYears?: number
  injuryFlag?: string
  healthPct?: number
  gamesPlayed?: Record<string, number>
  // custom analysis fields
  twv?: number
  twvDelta?: number
  weeklyMean?: number
  cv?: number
  consistencyGrade?: string
  consistencyScore?: number
  oldTeam?: string
  newTeam?: string
  parkShiftPct?: number
  isNewCloser?: boolean
  isNewSetup?: boolean
  ageCurve?: string
  ageAdj?: number
  adp?: number | null
  watched?: boolean
}

const TEAM_KEY = 'bsb-my-team'

function sanitizeTeamAbbrev(team: string): string {
  if (!team) return ''
  const anchorMatch = team.match(/>([^<]+)</)
  if (anchorMatch?.[1]) return anchorMatch[1].trim().toUpperCase()
  return team.replace(/<[^>]*>/g, '').trim().toUpperCase()
}

export function useLeagueStore() {
  const [batters] = useState<Player[]>(() => {
    return (battersData as any[]).map(b => ({
      ...b,
      team: sanitizeTeamAbbrev(b.team),
    }))
  })

  const [pitchers] = useState<Player[]>(() => {
    return (pitchersData as any[]).map(p => ({
      ...p,
      team: sanitizeTeamAbbrev(p.team),
    }))
  })

  // My team identity — persisted
  const [myTeamNumber, setMyTeamNumberState] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const saved = localStorage.getItem(TEAM_KEY)
      return saved !== null ? Number(saved) : null
    } catch { return null }
  })

  const setMyTeamNumber = useCallback((num: number) => {
    setMyTeamNumberState(num)
    try { localStorage.setItem(TEAM_KEY, String(num)) } catch { }
  }, [])

  // Combined + sorted by fpts
  const allPlayers = useMemo(() =>
    [...batters, ...pitchers].sort((a, b) => b.fpts - a.fpts),
    [batters, pitchers]
  )

  // Team rosters: players grouped by team number
  const getTeamRoster = useCallback((teamNum: number): Player[] => {
    return allPlayers.filter(p => p.drafted && p.draftedBy === teamNum)
  }, [allPlayers])

  // Free agents: undrafted players
  const freeAgents = useMemo(() =>
    allPlayers.filter(p => !p.drafted),
    [allPlayers]
  )

  // Counts
  const draftedCount = useMemo(() =>
    allPlayers.filter(p => p.drafted).length,
    [allPlayers]
  )

  return {
    batters,
    pitchers,
    allPlayers,
    freeAgents,
    draftedCount,
    myTeamNumber,
    setMyTeamNumber,
    getTeamRoster,
  }
}
