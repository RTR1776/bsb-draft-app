'use client'
import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useLeagueStore, Player } from '@/hooks/useLeagueStore'
import Fuse from 'fuse.js'

import { TEAM_NAMES, teamColor, teamBgColor } from '@/components/constants'
import { PlayerCard } from '@/components/PlayerCard'
import { AllTeamsRoster } from '@/components/AllTeamsRoster'
import { TeamSelector } from '@/components/TeamSelector'
import { useNewsStore } from '@/hooks/useNewsStore'
import { NewsFeed } from '@/components/NewsFeed'
import { PosBadge } from '@/components/PosBadge'

// ─────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────
export default function Home() {
  const store = useLeagueStore()
  const newsStore = useNewsStore(store.allPlayers)
  const [searchQuery, setSearchQuery] = useState('')
  const [posFilter, setPosFilter] = useState<string | null>(null)
  const [view, setView] = useState<'teams' | 'freeagents' | 'news'>('teams')
  const searchRef = useRef<HTMLInputElement>(null)

  // Player card modal state
  const [cardPlayer, setCardPlayer] = useState<Player | null>(null)

  // Sorting state for free agents table
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'desc' | 'asc' } | null>(null)

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && !e.ctrlKey && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setSearchQuery('')
        searchRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Fuse.js for fuzzy search
  const fuse = useMemo(() => new Fuse(store.allPlayers, {
    keys: ['name', 'team'],
    threshold: 0.3,
    minMatchCharLength: 2,
  }), [store.allPlayers])

  // Free agents list (filtered + sorted)
  const displayFreeAgents = useMemo(() => {
    let players: Player[]

    if (searchQuery.length >= 2) {
      players = fuse.search(searchQuery).map(r => r.item).filter(p => !p.drafted)
    } else if (posFilter) {
      if (posFilter === 'SP' || posFilter === 'RP') {
        players = store.freeAgents.filter(p => p.pos === 'P' && p.role === posFilter)
      } else if (posFilter === 'P') {
        players = store.freeAgents.filter(p => p.pos === 'P')
      } else {
        players = store.freeAgents.filter(p => p.positions.includes(posFilter))
      }
    } else {
      players = store.freeAgents
    }

    if (sortConfig) {
      players = [...players].sort((a, b) => {
        const valA = (a as any)[sortConfig.key] ?? 0
        const valB = (b as any)[sortConfig.key] ?? 0
        return sortConfig.direction === 'desc' ? valB - valA : valA - valB
      })
    }

    return players
  }, [searchQuery, posFilter, store.freeAgents, fuse, sortConfig])

  // Search across all players (for header search)
  const searchResults = useMemo(() => {
    if (searchQuery.length < 2) return null
    return fuse.search(searchQuery).map(r => r.item)
  }, [searchQuery, fuse])

  const handleSort = useCallback((key: string) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        if (prev.direction === 'desc') return { key, direction: 'asc' }
        return null
      }
      return { key, direction: 'desc' }
    })
  }, [])

  const SortHeader = useCallback(({ label, sortKey, className = '' }: { label: string, sortKey: string, className?: string }) => {
    const isActive = sortConfig?.key === sortKey
    return (
      <button
        onClick={() => handleSort(sortKey)}
        className={`flex items-center gap-0.5 hover:text-white transition-colors cursor-pointer outline-none justify-end ${isActive ? 'text-white' : ''} ${className}`}
      >
        {label}
        {isActive && (
          <span className="text-[8px] text-bsb-accent leading-none block pt-[1px]">{sortConfig.direction === 'desc' ? 'v' : '^'}</span>
        )}
      </button>
    )
  }, [sortConfig, handleSort])

  const myNum = store.myTeamNumber

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Team Selector — shown on first visit */}
      {myNum === null && (
        <TeamSelector onSelect={store.setMyTeamNumber} />
      )}

      {/* Player Card Modal */}
      {cardPlayer && (
        <PlayerCard
          player={cardPlayer}
          onClose={() => setCardPlayer(null)}
          allPlayers={store.allPlayers}
          playerNews={newsStore.newsForPlayer(cardPlayer.id)}
        />
      )}

      {/* HEADER */}
      <header className="flex items-center justify-between px-4 py-2 bg-bsb-dark/80 backdrop-blur-xl border-b border-white/10 shadow-lg z-50">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-black text-white">
            BSB<span className="text-bsb-accent"> League Hub</span>
          </h1>
          <span className="text-xs text-bsb-dim">{store.draftedCount} rostered / {store.freeAgents.length} free agents</span>
          {myNum !== null && (
            <button
              onClick={() => {
                const newTeam = prompt('Switch team? Enter team number (0-15):')
                if (newTeam !== null && !isNaN(Number(newTeam)) && Number(newTeam) >= 0 && Number(newTeam) <= 15) {
                  store.setMyTeamNumber(Number(newTeam))
                }
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border border-white/10 hover:border-white/30 transition-all ${teamColor(myNum)}`}
              title="Click to switch team"
            >
              {TEAM_NAMES[myNum]}
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <input
              ref={searchRef} type="text" value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search players... (/ or Ctrl+K)"
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-1.5 text-sm text-white placeholder-bsb-dim focus:outline-none focus:border-bsb-accent focus:bg-white/10 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-bsb-dim hover:text-white text-xs">&#x2715;</button>
            )}
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setView('teams')}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-all ${view === 'teams'
              ? 'bg-bsb-accent/20 text-bsb-accent border border-bsb-accent/30'
              : 'text-bsb-dim hover:text-white hover:bg-white/5'
              }`}
          >All Teams</button>
          <button
            onClick={() => setView('freeagents')}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-all ${view === 'freeagents'
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'text-bsb-dim hover:text-white hover:bg-white/5'
              }`}
          >Free Agents ({store.freeAgents.length})</button>
          <button
            onClick={() => setView('news')}
            className={`px-3 py-1.5 text-xs font-bold rounded transition-all ${view === 'news'
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              : 'text-bsb-dim hover:text-white hover:bg-white/5'
              }`}
          >News {newsStore.news.length > 0 && <span className="text-white/30 ml-0.5">({newsStore.news.length})</span>}</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto bg-bsb-navy">
        {/* Search Results Overlay */}
        {searchResults && view === 'teams' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Search Results <span className="text-bsb-dim">({searchResults.length})</span>
              </h2>
              <button onClick={() => setSearchQuery('')} className="text-xs text-bsb-dim hover:text-white">Clear Search</button>
            </div>
            <div className="grid gap-1">
              {searchResults.slice(0, 50).map(player => (
                <button
                  key={player.id}
                  onClick={() => setCardPlayer(player)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] transition-all text-left w-full"
                >
                  <PosBadge pos={player.pos === 'P' ? (player.role || 'P') : player.pos} posRank={player.posRank} small />
                  <span className="text-sm text-white flex-1 truncate">{player.name}</span>
                  <span className="text-[11px] text-bsb-dim">{player.team}</span>
                  <span className="text-sm font-bold text-bsb-gold font-mono">{player.fpts}</span>
                  {player.drafted && player.draftedBy !== undefined ? (
                    <span className={`text-[10px] px-1.5 rounded font-bold ${player.draftedBy === myNum
                      ? 'bg-bsb-gold/20 text-bsb-gold' : 'bg-bsb-accent/20 text-bsb-accent'
                      }`}>
                      {TEAM_NAMES[player.draftedBy]?.split(' ').pop() || `T${player.draftedBy}`}
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 rounded font-bold bg-green-500/20 text-green-400">FA</span>
                  )}
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="p-8 text-center text-bsb-dim">No players found for &quot;{searchQuery}&quot;</div>
              )}
            </div>
          </div>
        )}

        {/* ALL TEAMS VIEW */}
        {view === 'teams' && !searchResults && (
          <div className="p-4 max-w-6xl mx-auto">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              League Rosters
            </h2>
            <AllTeamsRoster
              allPlayers={store.allPlayers}
              myTeamNumber={myNum}
              onPlayerClick={(p) => setCardPlayer(p)}
            />
          </div>
        )}

        {/* FREE AGENTS VIEW */}
        {view === 'freeagents' && (
          <div className="p-4">
            {/* Position Filter */}
            <div className="flex flex-wrap gap-1 items-center mb-3">
              <span className="text-[10px] text-bsb-dim mr-1">FILTER:</span>
              {['C', '1B', '2B', '3B', 'SS', 'OF', 'SP', 'RP'].map(pos => {
                const count = store.freeAgents.filter(p => {
                  if (pos === 'SP' || pos === 'RP') return p.pos === 'P' && p.role === pos
                  return p.positions.includes(pos)
                }).length
                const isActive = posFilter === pos
                return (
                  <button key={pos}
                    onClick={() => setPosFilter(posFilter === pos ? null : pos)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all border ${isActive
                      ? `pos-${pos} text-white border-transparent`
                      : 'bg-white/5 text-bsb-dim border-white/10 hover:bg-white/10 hover:text-white'
                      }`}
                  >
                    {pos} ({count})
                  </button>
                )
              })}
              {posFilter && (
                <button onClick={() => setPosFilter(null)} className="text-[10px] text-bsb-dim hover:text-white ml-2 underline underline-offset-2">Clear</button>
              )}
              <span className="ml-auto text-[10px] text-bsb-dim">{displayFreeAgents.length} players</span>
            </div>

            {/* Free Agents Table */}
            <div className="rounded-xl border border-white/10 overflow-hidden">
              {/* Header */}
              <div className="bg-bsb-dark/80 border-b border-white/10 grid items-center px-3 py-1.5 text-xs text-bsb-dim uppercase tracking-wider font-mono"
                style={{ gridTemplateColumns: '32px 48px 1fr 48px 56px 56px 56px 56px 56px 56px 56px' }}>
                <span className="text-right">#</span>
                <span className="text-center">Pos</span>
                <span>Player</span>
                <span className="text-center">Tm</span>
                <SortHeader label="Pts" sortKey="fpts" className="text-bsb-gold" />
                {posFilter === 'SP' || posFilter === 'RP' ? (
                  <>
                    <SortHeader label="IP" sortKey="ip" />
                    <SortHeader label="W" sortKey="w" />
                    <SortHeader label="K" sortKey="so" />
                    <SortHeader label="SV" sortKey="sv" />
                    <SortHeader label="ERA" sortKey="era" />
                    <SortHeader label="WHIP" sortKey="whip" />
                  </>
                ) : posFilter && posFilter !== 'P' ? (
                  <>
                    <SortHeader label="HR" sortKey="hr" />
                    <SortHeader label="RBI" sortKey="rbi" />
                    <SortHeader label="R" sortKey="r" />
                    <SortHeader label="SB" sortKey="sb" />
                    <SortHeader label="AVG" sortKey="avg" />
                    <SortHeader label="OPS" sortKey="ops" />
                  </>
                ) : (
                  <>
                    <SortHeader label="WAR" sortKey="war" />
                    <SortHeader label="Tier" sortKey="tier" />
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                  </>
                )}
              </div>

              {/* Rows */}
              <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
                {displayFreeAgents.map((player, i) => {
                  const isPitcher = player.pos === 'P'
                  return (
                    <button
                      key={player.id}
                      onClick={() => setCardPlayer(player)}
                      className={`grid items-center px-3 py-1.5 text-sm font-mono w-full text-left hover:bg-white/5 transition-colors cursor-pointer ${i % 2 === 0 ? 'bg-white/[0.02]' : ''}`}
                      style={{ gridTemplateColumns: '32px 48px 1fr 48px 56px 56px 56px 56px 56px 56px 56px' }}
                    >
                      <span className="text-right text-xs text-bsb-dim">{i + 1}</span>
                      <span className="flex justify-center">
                        <PosBadge pos={isPitcher ? (player.role || 'P') : player.pos} posRank={player.posRank} small />
                      </span>
                      <span className="text-white truncate pr-2 hover:text-bsb-gold transition-colors">{player.name}</span>
                      <span className="text-[11px] text-bsb-dim text-center">{player.team}</span>
                      <span className="text-right font-bold text-bsb-gold">{player.fpts}</span>
                      {posFilter === 'SP' || posFilter === 'RP' ? (
                        <>
                          <span className="text-right text-white/70">{player.ip?.toFixed(1) || '—'}</span>
                          <span className="text-right text-white/70">{player.w || '—'}</span>
                          <span className="text-right text-white/70">{player.so || '—'}</span>
                          <span className="text-right text-white/70">{player.sv || '—'}</span>
                          <span className="text-right text-white/70">{player.era || '—'}</span>
                          <span className="text-right text-white/70">{player.whip || '—'}</span>
                        </>
                      ) : posFilter && posFilter !== 'P' ? (
                        <>
                          <span className="text-right text-white/70">{player.hr || '—'}</span>
                          <span className="text-right text-white/70">{player.rbi || '—'}</span>
                          <span className="text-right text-white/70">{player.r || '—'}</span>
                          <span className="text-right text-white/70">{player.sb || '—'}</span>
                          <span className="text-right text-white/70">{player.avg?.toFixed(3) || '—'}</span>
                          <span className="text-right text-white/70">{player.ops?.toFixed(3) || '—'}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-right text-white/70">{player.war || '—'}</span>
                          <span className="text-right text-white/50">{player.tier || '—'}</span>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                        </>
                      )}
                    </button>
                  )
                })}
                {displayFreeAgents.length === 0 && (
                  <div className="p-8 text-center text-bsb-dim">
                    {searchQuery ? `No free agents found for "${searchQuery}"` : 'No free agents available for this position'}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* NEWS VIEW */}
        {view === 'news' && (
          <div className="p-4 max-w-3xl mx-auto">
            <NewsFeed
              news={newsStore.news}
              allPlayers={store.allPlayers}
              isLoading={newsStore.isLoading}
              error={newsStore.error}
              onRefresh={newsStore.refresh}
              onPlayerClick={(player) => setCardPlayer(player)}
            />
          </div>
        )}
      </div>
    </div>
  )
}
