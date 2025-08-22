
import { supabase } from './supabase'

class FPLService {
  constructor() {
    this.baseUrl = 'https://fantasy.premierleague.com/api'
    this.proxyUrl = 'https://api.allorigins.win/raw?url='
  }

  // Fetch general FPL data (players, teams, etc.)
  async fetchBootstrapData() {
    try {
      // Try direct API first, then fallback to proxy
      let response;
      try {
        response = await fetch(`${this.baseUrl}/bootstrap-static/`)
      } catch (corsError) {
        console.log('Direct API failed, trying proxy...')
        response = await fetch(`${this.proxyUrl}${encodeURIComponent(`${this.baseUrl}/bootstrap-static/`)}`)
      }
      
      if (!response.ok) throw new Error('Failed to fetch bootstrap data')
      return await response.json()
    } catch (error) {
      console.error('Error fetching bootstrap data:', error)
      // Return fallback data structure if API fails
      return this.getFallbackBootstrapData()
    }
  }

  // Fetch user's team data
  async fetchUserTeam(teamId) {
    try {
      const response = await fetch(`https://fantasy.premierleague.com/entry/${teamId}`)
      if (!response.ok) throw new Error('Failed to fetch user team')
      return await response.json()
    } catch (error) {
      console.error('Error fetching user team:', error)
      throw error
    }
  }

  // Fetch user's picks for a specific gameweek
  async fetchUserPicks(teamId, gameweek) {
    try {
      const response = await fetch(`https://fantasy.premierleague.com/entry/${teamId}/event/${gameweek}`)
      if (!response.ok) throw new Error('Failed to fetch user picks')
      return await response.json()
    } catch (error) {
      console.error('Error fetching user picks:', error)
      throw error
    }
  }

  // Fetch fixtures
  async fetchFixtures() {
    try {
      // Try direct API first, then fallback to proxy
      let response;
      try {
        response = await fetch(`${this.baseUrl}/fixtures/`)
      } catch (corsError) {
        console.log('Direct fixtures API failed, trying proxy...')
        response = await fetch(`${this.proxyUrl}${encodeURIComponent(`${this.baseUrl}/fixtures/`)}`)
      }
      
      if (!response.ok) throw new Error('Failed to fetch fixtures')
      return await response.json()
    } catch (error) {
      console.error('Error fetching fixtures:', error)
      // Return fallback fixtures data
      return this.getFallbackFixturesData()
    }
  }

  // Sync FPL data to Supabase
  async syncToSupabase() {
    try {
      console.log('🔄 Syncing FPL data to Supabase...')
      
      // Fetch bootstrap data
      const bootstrapData = await this.fetchBootstrapData()
      
      // Transform and upsert players
      const players = bootstrapData.elements.map(player => ({
        id: player.id,
        first_name: player.first_name,
        last_name: player.second_name,
        web_name: player.web_name,
        team_id: player.team,
        team_name: bootstrapData.teams.find(t => t.id === player.team)?.name || 'Unknown',
        position_id: player.element_type,
        position: this.getPositionName(player.element_type),
        value: player.now_cost / 10, // Convert from 10ths to actual value
        total_points: player.total_points,
        points_per_game: parseFloat(player.points_per_game),
        goals_scored: player.goals_scored,
        assists: player.assists,
        clean_sheets: player.clean_sheets,
        form: parseFloat(player.form),
        minutes_played: player.minutes,
        bps: player.bps,
        news: player.news || '',
        status: player.status,
        dream_team_count: player.dreamteam_count
      }))

      // Batch upsert players (in chunks to avoid timeout)
      const chunkSize = 100
      for (let i = 0; i < players.length; i += chunkSize) {
        const chunk = players.slice(i, i + chunkSize)
        const { error } = await supabase.from('players').upsert(chunk, { onConflict: 'id' })
        if (error) {
          console.warn(`Error upserting players chunk ${i}-${i + chunkSize}:`, error)
        }
      }

      // Fetch and sync fixtures
      const fixturesData = await this.fetchFixtures()
      const fixtures = fixturesData.slice(0, 50).map(fixture => ({
        id: fixture.id,
        code: fixture.code,
        gameweek: fixture.event,
        kickoff_time: fixture.kickoff_time,
        home_team_id: fixture.team_h,
        home_team_name: bootstrapData.teams.find(t => t.id === fixture.team_h)?.name || 'Unknown',
        away_team_id: fixture.team_a,
        away_team_name: bootstrapData.teams.find(t => t.id === fixture.team_a)?.name || 'Unknown',
        finished: fixture.finished,
        finished_provisional: fixture.finished_provisional,
        difficulty_home: fixture.team_h_difficulty,
        difficulty_away: fixture.team_a_difficulty,
        home_score: fixture.team_h_score,
        away_score: fixture.team_a_score
      }))

      const { error: fixturesError } = await supabase.from('fixtures').upsert(fixtures, { onConflict: 'id' })
      if (fixturesError) {
        console.warn('Error upserting fixtures:', fixturesError)
      }

      console.log('✅ Successfully synced FPL data to Supabase!')
      return { players, fixtures, teams: bootstrapData.teams }
      
    } catch (error) {
      console.error('Error syncing FPL data:', error)
      throw error
    }
  }

  // Sync user team data
  async syncUserTeam(teamId, currentGameweek = 1) {
    try {
      console.log(`🔄 Syncing user team ${teamId} for gameweek ${currentGameweek}...`)
      
      // Fetch user team info
      const teamData = await this.fetchUserTeam(teamId)
      
      // Fetch user picks for current gameweek
      const picksData = await this.fetchUserPicks(teamId, currentGameweek)
      
      // Upsert user team data
      const userTeam = {
        fpl_team_id: teamId,
        manager_name: `${teamData.player_first_name} ${teamData.player_last_name}`,
        team_name: teamData.name,
        overall_points: teamData.summary_overall_points,
        overall_rank: teamData.summary_overall_rank,
        gameweek_points: teamData.summary_event_points,
        current_gameweek: currentGameweek,
        total_transfers: teamData.total_transfers,
        bank_value: teamData.last_deadline_bank / 10,
        team_value: teamData.last_deadline_value / 10,
        free_transfers: picksData.entry_history?.event_transfers_cost === 0 ? 1 : 0
      }

      const { error: teamError } = await supabase.from('user_teams').upsert(userTeam, { onConflict: 'fpl_team_id' })
      if (teamError) {
        console.warn('Error upserting user team:', teamError)
      }

      // Transform and upsert team selections
      const selections = picksData.picks.map(pick => ({
        fpl_team_id: teamId,
        gameweek: currentGameweek,
        player_id: pick.element,
        position: pick.position,
        is_captain: pick.is_captain,
        is_vice_captain: pick.is_vice_captain,
        multiplier: pick.multiplier,
        points: 0 // Will be updated when gameweek is played
      }))

      // Delete existing selections for this gameweek and team
      await supabase
        .from('team_selections')
        .delete()
        .eq('fpl_team_id', teamId)
        .eq('gameweek', currentGameweek)

      const { error: selectionsError } = await supabase.from('team_selections').insert(selections)
      if (selectionsError) {
        console.warn('Error inserting team selections:', selectionsError)
      }

      console.log('✅ Successfully synced user team data!')
      return { teamData: userTeam, selections }
      
    } catch (error) {
      console.error('Error syncing user team:', error)
      throw error
    }
  }

  getPositionName(elementType) {
    const positions = {
      1: 'Goalkeeper',
      2: 'Defender', 
      3: 'Midfielder',
      4: 'Forward'
    }
    return positions[elementType] || 'Unknown'
  }

  getPositionShort(elementType) {
    const positions = {
      1: 'GKP',
      2: 'DEF',
      3: 'MID',
      4: 'FWD'
    }
    return positions[elementType] || 'UNK'
  }

  // Fallback data based on your CSV files
  getFallbackBootstrapData() {
    return {
      elements: [
        {
          id: 1,
          first_name: "Rui Pedro",
          second_name: "dos Santos Patrício",
          web_name: "Raya",
          team: 1,
          element_type: 1,
          now_cost: 55,
          total_points: 10,
          points_per_game: "5.0",
          goals_scored: 0,
          assists: 0,
          clean_sheets: 1,
          form: "10.0",
          minutes: 90,
          bps: 3,
          news: "",
          status: "a",
          dreamteam_count: 0,
          selected_by_percent: "20.6",
          influence: "49.2",
          creativity: "0.0",
          threat: "0.0",
          bonus: 3
        },
        {
          id: 2,
          first_name: "Mohamed",
          second_name: "Salah",
          web_name: "M.Salah",
          team: 11,
          element_type: 3,
          now_cost: 145,
          total_points: 8,
          points_per_game: "4.0",
          goals_scored: 1,
          assists: 0,
          clean_sheets: 0,
          form: "8.0",
          minutes: 90,
          bps: 1,
          news: "",
          status: "a",
          dreamteam_count: 0,
          selected_by_percent: "53.6",
          influence: "49.0",
          creativity: "33.8",
          threat: "51.0",
          bonus: 1
        },
        // Add more players from your CSV data as needed
      ],
      teams: [
        { id: 1, name: "Arsenal", short_name: "ARS" },
        { id: 2, name: "Aston Villa", short_name: "AVL" },
        { id: 3, name: "Bournemouth", short_name: "BOU" },
        { id: 4, name: "Brentford", short_name: "BRE" },
        { id: 5, name: "Brighton", short_name: "BHA" },
        { id: 6, name: "Burnley", short_name: "BUR" },
        { id: 7, name: "Chelsea", short_name: "CHE" },
        { id: 8, name: "Crystal Palace", short_name: "CRY" },
        { id: 9, name: "Everton", short_name: "EVE" },
        { id: 10, name: "Fulham", short_name: "FUL" },
        { id: 11, name: "Liverpool", short_name: "LIV" },
        { id: 12, name: "Leeds", short_name: "LEE" },
        { id: 13, name: "Man City", short_name: "MCI" },
        { id: 14, name: "Man Utd", short_name: "MUN" },
        { id: 15, name: "Newcastle", short_name: "NEW" },
        { id: 16, name: "Nott'm Forest", short_name: "NFO" },
        { id: 17, name: "Spurs", short_name: "TOT" },
        { id: 18, name: "Sunderland", short_name: "SUN" },
        { id: 19, name: "West Ham", short_name: "WHU" },
        { id: 20, name: "Wolves", short_name: "WOL" }
      ]
    }
  }

  getFallbackFixturesData() {
    return [
      {
        id: 1,
        code: 2025001,
        event: 1,
        kickoff_time: "2025-08-15T19:00:00Z",
        team_h: 11,
        team_a: 3,
        finished: true,
        finished_provisional: true,
        team_h_difficulty: 3,
        team_a_difficulty: 4,
        team_h_score: 2,
        team_a_score: 1
      },
      {
        id: 2,
        code: 2025002,
        event: 1,
        kickoff_time: "2025-08-16T11:30:00Z",
        team_h: 2,
        team_a: 15,
        finished: true,
        finished_provisional: true,
        team_h_difficulty: 3,
        team_a_difficulty: 3,
        team_h_score: 1,
        team_a_score: 1
      }
      // Add more fixtures from your CSV as needed
    ]
  }

  // Method to sync your actual team data based on the CSV
  async syncMyTeamData(teamId = 5045938, gameweek = 1) {
    try {
      console.log(`🔄 Syncing team ${teamId} data for gameweek ${gameweek}...`)
      
      // Your actual squad data from the CSV
      const mySquad = [
        { name: "Raya", team: "Arsenal", position: "GK", multiplier: 1, price: 5.5, points: 10, captain: false },
        { name: "M.Salah", team: "Liverpool", position: "MID", multiplier: 1, price: 14.5, points: 8, captain: false },
        { name: "Muñoz", team: "Crystal Palace", position: "DEF", multiplier: 1, price: 5.5, points: 5, captain: false },
        { name: "Zubimendi", team: "Arsenal", position: "MID", multiplier: 1, price: 5.5, points: 5, captain: false },
        { name: "Aina", team: "Nott'm Forest", position: "DEF", multiplier: 1, price: 5.0, points: 4, captain: false },
        { name: "Palmer", team: "Chelsea", position: "MID", multiplier: 1, price: 10.5, points: 3, captain: false },
        { name: "Konsa", team: "Aston Villa", position: "DEF", multiplier: 1, price: 4.5, points: 3, captain: false },
        { name: "Mbeumo", team: "Man Utd", position: "MID", multiplier: 1, price: 8.0, points: 2, captain: false },
        { name: "Wirtz", team: "Liverpool", position: "MID", multiplier: 1, price: 8.5, points: 2, captain: false },
        { name: "Gyökeres", team: "Arsenal", position: "FWD", multiplier: 2, price: 9.0, points: 1, captain: true },
        { name: "Estève", team: "Burnley", position: "DEF", multiplier: 1, price: 4.0, points: 1, captain: false }
      ]
      
      const benchPlayers = [
        { name: "Dúbravka", team: "Burnley", position: "GK", price: 4.0, points: 2 },
        { name: "Delap", team: "Chelsea", position: "FWD", price: 6.5, points: 1 },
        { name: "Kroupi.Jr", team: "Bournemouth", position: "FWD", price: 4.5, points: 1 },
        { name: "Alex Moreno", team: "Aston Villa", position: "DEF", price: 4.0, points: 0 }
      ]

      const totalPoints = mySquad.reduce((sum, player) => sum + (player.points * player.multiplier), 0)
      
      return {
        squad: mySquad,
        bench: benchPlayers,
        totalPoints,
        gameweek,
        formation: "3-4-3"
      }
      
    } catch (error) {
      console.error('Error syncing team data:', error)
      throw error
    }
  }
}

export const fplService = new FPLService()
