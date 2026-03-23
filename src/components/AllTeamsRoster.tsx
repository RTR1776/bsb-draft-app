import { useMemo } from 'react'
import { Player } from '@/hooks/useLeagueStore'
import { TEAM_NAMES, teamColor, teamBgColor } from './constants'
import { PosBadge } from './PosBadge'

const POS_ORDER = ['C', '1B', '2B', '3B', 'SS', 'OF', 'U', 'DH', 'SP', 'RP']
const SLOTS: Record<string, number> = {
    C: 2, '1B': 2, '2B': 2, '3B': 2, SS: 2, OF: 4, U: 1, DH: 1, SP: 6, RP: 4
}

export function AllTeamsRoster({
    allPlayers,
    myTeamNumber,
    onPlayerClick,
}: {
    allPlayers: Player[]
    myTeamNumber?: number | null
    onPlayerClick?: (player: Player) => void
}) {
    const teamRosters = useMemo(() => {
        const rosters: Record<number, Record<string, Player[]>> = {}
        for (let i = 0; i <= 15; i++) {
            rosters[i] = { C: [], '1B': [], '2B': [], '3B': [], SS: [], OF: [], U: [], DH: [], SP: [], RP: [] }
        }

        for (let i = 0; i <= 15; i++) {
            const myPlayers = allPlayers.filter(p => p.drafted && p.draftedBy === i)
            const positions = rosters[i]

            myPlayers.forEach(p => {
                if (p.pos === 'P') {
                    const role = p.role === 'SP' ? 'SP' : 'RP'
                    positions[role].push(p)
                } else {
                    let placed = false
                    if (positions[p.pos] && positions[p.pos].length < SLOTS[p.pos]) {
                        positions[p.pos].push(p)
                        placed = true
                    }
                    if (!placed) {
                        for (const altPos of p.positions) {
                            if (altPos !== p.pos && positions[altPos] && positions[altPos].length < SLOTS[altPos]) {
                                positions[altPos].push(p)
                                placed = true
                                break
                            }
                        }
                    }
                    if (!placed && positions['U'].length < SLOTS['U']) {
                        positions['U'].push(p)
                        placed = true
                    }
                    if (!placed && positions['DH'].length < SLOTS['DH']) {
                        positions['DH'].push(p)
                        placed = true
                    }
                    if (!placed && positions[p.pos]) {
                        positions[p.pos].push(p) // overflow
                    }
                }
            })
        }
        return rosters
    }, [allPlayers])

    // Sort teams: user's team first, then alphabetically
    const sortedTeamNums = useMemo(() => {
        const nums = Array.from({ length: 16 }, (_, i) => i)
        if (myTeamNumber !== null && myTeamNumber !== undefined) {
            nums.sort((a, b) => {
                if (a === myTeamNumber) return -1
                if (b === myTeamNumber) return 1
                return (TEAM_NAMES[a] || '').localeCompare(TEAM_NAMES[b] || '')
            })
        }
        return nums
    }, [myTeamNumber])

    return (
        <div className="space-y-4 pb-4">
            {sortedTeamNums.map(num => {
                const positions = teamRosters[num]
                const count = Object.values(positions).reduce((acc, arr) => acc + arr.length, 0)
                if (count === 0) return null
                const totalFpts = Object.values(positions).flat().reduce((s, p) => s + p.fpts, 0)
                const isMyTeam = num === myTeamNumber

                return (
                    <div key={num} className={`rounded-xl border ${teamBgColor(num)} overflow-hidden ${isMyTeam ? 'ring-1 ring-bsb-gold/30' : ''}`}>
                        <div className={`px-3 py-2 border-b border-white/10 ${teamBgColor(num).split(' ')[0]} flex justify-between items-center`}>
                            <span className={`text-xs font-bold uppercase tracking-wider ${teamColor(num)}`}>
                                {isMyTeam ? '* ' : ''}{TEAM_NAMES[num]}
                            </span>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] text-white/50">{count} players</span>
                                <span className="text-[10px] font-bold text-bsb-gold font-mono">{totalFpts.toFixed(0)} pts</span>
                            </div>
                        </div>
                        <div className="p-2 space-y-1 bg-black/20">
                            {POS_ORDER.map(pos => {
                                const arr = positions[pos]
                                if (arr.length === 0) return null
                                return (
                                    <div key={pos} className="flex flex-wrap gap-1 text-[11px] items-center">
                                        <span className="w-6 shrink-0 text-right">
                                            <PosBadge pos={pos} small />
                                        </span>
                                        <div className="flex flex-wrap gap-1 flex-1">
                                            {arr.sort((a, b) => b.fpts - a.fpts).map((p) => (
                                                <button
                                                    key={p.id}
                                                    onClick={() => onPlayerClick?.(p)}
                                                    className="bg-white/5 px-1.5 py-0.5 rounded text-white/80 border border-white/5 whitespace-nowrap hover:bg-white/10 hover:border-white/15 transition-colors cursor-pointer"
                                                >
                                                    {p.name.split(' ')[0][0] + '.'} {p.name.split(' ').slice(1).join(' ')}
                                                    <span className="text-bsb-gold/60 ml-1 text-[10px]">{p.fpts}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
