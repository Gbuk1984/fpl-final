import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabase'
import { fplService } from './fplService'
import MyTeamView from './components/MyTeamView'

function App() {
  const [players, setPlayers] = useState([])
  const [fixtures, setFixtures] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('team')
  const [userTeam, setUserTeam] = useState([])
  const [benchPlayers, setBenchPlayers] = useState([])
  const [watchlist, setWatchlist] = useState([])
  const [gameweekPoints, setGameweekPoints] = useState(0)
  const [teamID] = useState(5045938) // Your FPL team ID
  const [currentGameweek, setCurrentGameweek] = useState(2) // Current gameweek
  const [teamData, setTeamData] = useState(null)
  const [lastSyncTime, setLastSyncTime] = useState(null)

  // Initialize the app with fallback data
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing Fantasy XI AI...')

        // Test Supabase connection
        try {
          const { data, error } = await supabase.from('players').select('count').single()
          if (!error) {
            console.log('✅ Supabase connection successful')
          }
        } catch (err) {
          console.log('⚠️ Supabase connection issue, using fallback data')
        }

        // Initialize with fallback data first to get the app working
        console.log('📊 Loading fallback team data...')
        initializeFallbackData()

        // Then try to sync real data in background
        setTimeout(() => {
          fetchAndSyncFPLData()
        }, 1000)

      } catch (error) {
        console.error('Error initializing app:', error)
        initializeFallbackData()
      }
    }

    initializeApp()
  }, [])

  // Fetch and sync real FPL data
  const fetchAndSyncFPLData = async () => {
    try {
      console.log('🔄 Attempting to fetch real FPL data...')

      // Try to fetch existing data from Supabase first
      try {
        const { data: playersData } = await supabase
          .from('players')
          .select('*')
          .order('total_points', { ascending: false })
          .limit(50)

        const { data: fixturesData } = await supabase
          .from('fixtures')
          .select('*')
          .eq('gameweek', currentGameweek)
          .order('kickoff_time', { ascending: true })

        if (playersData && playersData.length > 0) {
          console.log('✅ Found existing data in Supabase')
          setPlayers(playersData)
          setFixtures(fixturesData || [])
        } else {
          console.log('📊 No existing data, using fallback')
          // Keep fallback data that was already set
        }
      } catch (supabaseError) {
        console.warn('Supabase fetch failed, keeping fallback data:', supabaseError)
      }

      // Try to sync fresh data in background (don't block app loading)
      try {
        console.log('🔄 Syncing fresh FPL data in background...')
        await fplService.syncToSupabase()
        setLastSyncTime(new Date())
        console.log('✅ Background sync completed')
      } catch (syncError) {
        console.warn('Background sync failed, using existing data:', syncError)
      }

      // Initialize sample data
      initializeSampleData()

    } catch (error) {
      console.error('Error in fetchAndSyncFPLData:', error)
      // Don't reinitialize fallback data as it should already be set
    } finally {
      setLoading(false)
    }
  }

  // Populate Supabase with current 2024-25 season data
  const populateCurrentSeasonData = async () => {
    try {
      console.log('Populating Supabase with 2024-25 season data...')

      // Current season's players data (2024-25) - Gameweek 1 stats
      const currentSeasonPlayers = [
        {
          id: 1, first_name: 'Mohamed', last_name: 'Salah', web_name: 'Salah',
          team_id: 11, team_name: 'Liverpool', position_id: 3, position: 'Midfielder',
          value: 13.2, total_points: 9, points_per_game: 4.5, goals_scored: 1,
          assists: 0, clean_sheets: 0, form: 4.5, minutes_played: 90, bps: 12,
          news: '', status: 'a', dream_team_count: 1
        },
        {
          id: 2, first_name: 'Erling', last_name: 'Haaland', web_name: 'Haaland',
          team_id: 13, team_name: 'Man City', position_id: 4, position: 'Forward',
          value: 15.1, total_points: 7, points_per_game: 3.5, goals_scored: 1,
          assists: 0, clean_sheets: 0, form: 3.5, minutes_played: 90, bps: 9,
          news: '', status: 'a', dream_team_count: 1
        },
        {
          id: 3, first_name: 'Bukayo', last_name: 'Saka', web_name: 'Saka',
          team_id: 1, team_name: 'Arsenal', position_id: 3, position: 'Midfielder',
          value: 9.4, total_points: 6, points_per_game: 3.0, goals_scored: 0,
          assists: 1, clean_sheets: 0, form: 3.0, minutes_played: 90, bps: 8,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 4, first_name: 'Cole', last_name: 'Palmer', web_name: 'Palmer',
          team_id: 4, team_name: 'Chelsea', position_id: 3, position: 'Midfielder',
          value: 11.3, total_points: 8, points_per_game: 4.0, goals_scored: 1,
          assists: 1, clean_sheets: 0, form: 4.0, minutes_played: 90, bps: 10,
          news: '', status: 'a', dream_team_count: 1
        },
        {
          id: 5, first_name: 'Alexander', last_name: 'Isak', web_name: 'Isak',
          team_id: 14, team_name: 'Newcastle', position_id: 4, position: 'Forward',
          value: 9.1, total_points: 4, points_per_game: 2.0, goals_scored: 0,
          assists: 1, clean_sheets: 0, form: 2.0, minutes_played: 75, bps: 5,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 6, first_name: 'Trent', last_name: 'Alexander-Arnold', web_name: 'Alexander-Arnold',
          team_id: 11, team_name: 'Liverpool', position_id: 2, position: 'Defender',
          value: 7.6, total_points: 7, points_per_game: 3.5, goals_scored: 0,
          assists: 1, clean_sheets: 0, form: 3.5, minutes_played: 90, bps: 9,
          news: '', status: 'a', dream_team_count: 1
        },
        {
          id: 7, first_name: 'Virgil', last_name: 'van Dijk', web_name: 'van Dijk',
          team_id: 11, team_name: 'Liverpool', position_id: 2, position: 'Defender',
          value: 6.7, total_points: 6, points_per_game: 3.0, goals_scored: 0,
          assists: 0, clean_sheets: 0, form: 3.0, minutes_played: 90, bps: 7,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 8, first_name: 'Alisson', last_name: 'Becker', web_name: 'Alisson',
          team_id: 11, team_name: 'Liverpool', position_id: 1, position: 'Goalkeeper',
          value: 5.8, total_points: 5, points_per_game: 2.5, goals_scored: 0,
          assists: 0, clean_sheets: 0, form: 2.5, minutes_played: 90, bps: 6,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 9, first_name: 'Marc', last_name: 'Guehi', web_name: 'Guehi',
          team_id: 1, team_name: 'Arsenal', position_id: 2, position: 'Defender',
          value: 5.0, total_points: 4, points_per_game: 2.0, goals_scored: 0,
          assists: 0, clean_sheets: 0, form: 2.0, minutes_played: 90, bps: 4,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 10, first_name: 'Moussa', last_name: 'Djenepo', web_name: 'Djenepo',
          team_id: 15, team_name: 'Southampton', position_id: 3, position: 'Midfielder',
          value: 4.5, total_points: 3, points_per_game: 1.5, goals_scored: 0,
          assists: 0, clean_sheets: 0, form: 1.5, minutes_played: 70, bps: 3,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 11, first_name: 'Elijah', last_name: 'Adebayo', web_name: 'Adebayo',
          team_id: 7, team_name: 'Luton Town', position_id: 4, position: 'Forward',
          value: 5.0, total_points: 3, points_per_game: 1.5, goals_scored: 0,
          assists: 0, clean_sheets: 0, form: 1.5, minutes_played: 65, bps: 3,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 12, first_name: 'Brennan', last_name: 'Johnson', web_name: 'Johnson',
          team_id: 13, team_name: 'Man City', position_id: 3, position: 'Midfielder',
          value: 5.5, total_points: 5, points_per_game: 2.5, goals_scored: 0,
          assists: 1, clean_sheets: 0, form: 2.5, minutes_played: 70, bps: 6,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 13, first_name: 'Joachim', last_name: 'Andersen', web_name: 'Andersen',
          team_id: 14, team_name: 'Newcastle', position_id: 2, position: 'Defender',
          value: 4.5, total_points: 5, points_per_game: 2.5, goals_scored: 0,
          assists: 1, clean_sheets: 0, form: 2.5, minutes_played: 90, bps: 6,
          news: '', status: 'a', dream_team_count: 0
        },
        {
          id: 14, first_name: 'Leon', last_name: 'Bailey', web_name: 'Bailey',
          team_id: 16, team_name: 'Aston Villa', position_id: 3, position: 'Midfielder',
          value: 5.0, total_points: 7, points_per_game: 3.5, goals_scored: 1,
          assists: 0, clean_sheets: 0, form: 3.5, minutes_played: 80, bps: 9,
          news: '', status: 'a', dream_team_count: 1
        },
        {
          id: 15, first_name: 'Dominik', last_name: 'Szoboszlai', web_name: 'Szoboszlai',
          team_id: 11, team_name: 'Liverpool', position_id: 3, position: 'Midfielder',
          value: 7.5, total_points: 8, points_per_game: 4.0, goals_scored: 1,
          assists: 0, clean_sheets: 0, form: 4.0, minutes_played: 90, bps: 10,
          news: '', status: 'a', dream_team_count: 1
        }
      ]

      // Current fixtures (2024-25 season - Gameweek 1)
      const currentFixtures = [
        {
          id: 1, code: 2024010, gameweek: 1, kickoff_time: '2024-08-16T19:00:00Z',
          home_team_id: 11, home_team_name: 'Liverpool', away_team_id: 16, away_team_name: 'Aston Villa',
          finished: false, finished_provisional: false, difficulty_home: 2, difficulty_away: 3,
          home_score: null, away_score: null
        },
        {
          id: 2, code: 2024011, gameweek: 1, kickoff_time: '2024-08-17T14:00:00Z',
          home_team_id: 1, home_team_name: 'Arsenal', away_team_id: 7, away_team_name: 'Luton Town',
          finished: false, finished_provisional: false, difficulty_home: 3, difficulty_away: 5,
          home_score: null, away_score: null
        },
        {
          id: 3, code: 2024012, gameweek: 1, kickoff_time: '2024-08-17T16:30:00Z',
          home_team_id: 13, home_team_name: 'Man City', away_team_id: 14, away_team_name: 'Newcastle',
          finished: false, finished_provisional: false, difficulty_home: 2, difficulty_away: 4,
          home_score: null, away_score: null
        },
        {
          id: 4, code: 2024013, gameweek: 1, kickoff_time: '2024-08-18T15:00:00Z',
          home_team_id: 4, home_team_name: 'Chelsea', away_team_id: 15, away_team_name: 'Southampton',
          finished: false, finished_provisional: false, difficulty_home: 3, difficulty_away: 4,
          home_score: null, away_score: null
        }
      ]

      // Store in Supabase
      const { error: playersError } = await supabase.from('players').upsert(currentSeasonPlayers)
      const { error: fixturesError } = await supabase.from('fixtures').upsert(currentFixtures)

      if (playersError) {
        console.log('Error storing players:', playersError)
      }
      if (fixturesError) {
        console.log('Error storing fixtures:', fixturesError)
      }

      if (!playersError && !fixturesError) {
        console.log('✅ Successfully populated Supabase with current season data!')
      }

    } catch (error) {
      console.error('Error populating current season data:', error)
    }
  }

  const fetchRealUserTeam = async () => {
    try {
      console.log(`🔄 Attempting to fetch FPL team data...`)

      // For now, just use the sample team until we fix the database issues
      console.log('📊 Using sample team data for now')
      // The sample team data is already initialized in initializeFallbackData()

    } catch (error) {
      console.error('Error fetching team data:', error)
      // Sample team is already set in fallback data
    }
  }

  const initializeSampleData = () => {
    // Sample watchlist
    setWatchlist([
      { id: 1, name: 'Mohamed Salah', position: 'Midfielder', team: 'LIV', insight: 'Consistent goal scorer with excellent form' },
      { id: 2, name: 'Erling Haaland', position: 'Forward', team: 'MCI', insight: 'Dominant striker, likely to score in most games' },
      { id: 3, name: 'Bukayo Saka', position: 'Midfielder', team: 'ARS', insight: 'Key creative force for Arsenal with great fixtures' },
      { id: 4, name: 'Son Heung-min', position: 'Forward', team: 'TOT', insight: 'Incredible form and great value for money' },
      { id: 5, name: 'Trent Alexander-Arnold', position: 'Defender', team: 'LIV', insight: 'High attacking threat from defense position' }
    ])
  }

  const initializeFallbackData = () => {
    console.log('📊 Loading fallback data...')

    const fallbackPlayers = [
      { id: 1, web_name: 'Salah', team_name: 'Liverpool', position: 'Midfielder', total_points: 120, value: 13.0, form: '8.5' },
      { id: 2, web_name: 'Haaland', team_name: 'Man City', position: 'Forward', total_points: 110, value: 15.0, form: '9.0' },
      { id: 3, web_name: 'Palmer', team_name: 'Chelsea', position: 'Midfielder', total_points: 95, value: 11.0, form: '7.8' }
    ]

    const fallbackFixtures = [
      { id: 1, home_team_name: 'Arsenal', away_team_name: 'Liverpool', kickoff_time: '2025-01-25T15:00:00Z' },
      { id: 2, home_team_name: 'Man City', away_team_name: 'Chelsea', kickoff_time: '2025-01-26T15:00:00Z' }
    ]

    setPlayers(fallbackPlayers)
    setFixtures(fallbackFixtures)
    setGameweekPoints(45)
  }

  const initializeRealData = async () => {
    try {
      console.log('📊 Loading real FPL data...')

      // Get your actual team data
      const realTeamData = await fplService.syncMyTeamData(teamID, currentGameweek)

      // Set the real data
      setUserTeam(realTeamData.squad.filter(p => p.multiplier > 0))
      setBenchPlayers(realTeamData.bench || [])
      setGameweekPoints(realTeamData.totalPoints)
      setTeamData(realTeamData)

      console.log('✅ Real FPL data loaded successfully')
    } catch (error) {
      console.error('Error loading real data:', error)
      initializeFallbackData()
    }
  }

  const initializeSampleTeam = () => {
    // 11 starting players (3-4-3 formation)
    setUserTeam([
      // Goalkeeper (1)
      { id: 1, name: 'Alisson', position: 'GKP', team: 'LIV', points: 5, captain: false, vice_captain: false },
      // Defenders (3)
      { id: 2, name: 'Alexander-Arnold', position: 'DEF', team: 'LIV', points: 7, captain: false, vice_captain: false },
      { id: 3, name: 'van Dijk', position: 'DEF', team: 'LIV', points: 6, captain: false, vice_captain: false },
      { id: 4, name: 'Gabriel', position: 'DEF', team: 'ARS', points: 5, captain: false, vice_captain: false }, // Assuming Gabriel was in this sample team
      // Midfielders (4)
      { id: 5, name: 'Salah', position: 'MID', team: 'LIV', points: 9, captain: true, vice_captain: false },
      { id: 6, name: 'Saka', position: 'MID', team: 'ARS', points: 6, captain: false, vice_captain: true },
      { id: 7, name: 'Palmer', position: 'MID', team: 'CHE', points: 8, captain: false, vice_captain: false },
      { id: 8, name: 'Ødegaard', position: 'MID', team: 'ARS', points: 6, captain: false, vice_captain: false }, // Assuming Ødegaard was in this sample team
      // Forwards (3)
      { id: 9, name: 'Haaland', position: 'FWD', team: 'MCI', points: 7, captain: false, vice_captain: false },
      { id: 10, name: 'Isak', position: 'FWD', team: 'NEW', points: 4, captain: false, vice_captain: false },
      { id: 11, name: 'Watkins', position: 'FWD', team: 'AVL', points: 6, captain: false, vice_captain: false } // Assuming Watkins was in this sample team
    ])

    // 4 bench players
    setBenchPlayers([
      { id: 12, name: 'Henderson', position: 'GKP', team: 'CRY', points: 2, captain: false, vice_captain: false },
      { id: 13, name: 'Mykolenko', position: 'DEF', team: 'EVE', points: 1, captain: false, vice_captain: false },
      { id: 14, name: 'Quansah', position: 'DEF', team: 'LIV', points: 0, captain: false, vice_captain: false },
      { id: 15, name: 'Archer', position: 'FWD', team: 'SOU', points: 1, captain: false, vice_captain: false }
    ])
  }



  const AIAnalysisView = () => (
    <div className="ai-analysis-view">
      <div className="analysis-header">
        <h2>AI Analysis</h2>
        <div className="team-health">
          <span className="health-score">85/100</span>
          <p>Your team is performing well, but there's room for strategic improvements.</p>
        </div>
      </div>

      <div className="insights-section">
        <div className="insight-card weakness">
          <h4>Identified Weaknesses</h4>
          <div className="weakness-item">
            <span className="priority high">High Priority</span>
            <p><strong>Midfield Form Slump</strong></p>
            <p>3 of your midfielders have dropped in the last 3 gameweeks. Consider bringing in players with better fixture runs.</p>
          </div>
          <div className="weakness-item">
            <span className="priority medium">Medium Priority</span>
            <p><strong>Defensive Weakness</strong></p>
            <p>Your defense isn't generating enough attacking returns. Consider bringing in more attacking-minded defenders.</p>
          </div>
        </div>

        <div className="insight-card strengths">
          <h4>Bench Depth Concerns</h4>
          <p>Lack of high-scoring bench players limits your flexibility. Consider some strategic bench upgrades for better rotation options.</p>
        </div>
      </div>

      <div className="transfer-suggestions">
        <h4>Suggested Transfers</h4>
        <div className="transfer-card">
          <div className="transfer-out">
            <span className="player-name">Bruno Fernandes</span>
            <span className="player-team">Man Utd</span>
          </div>
          <div className="transfer-arrow">→</div>
          <div className="transfer-in">
            <span className="player-name">Mohamed Salah</span>
            <span className="player-team">Liverpool</span>
          </div>
          <button className="apply-transfer">Apply Transfer</button>
        </div>
      </div>
    </div>
  )

  const WatchlistView = () => (
    <div className="watchlist-view">
      <div className="watchlist-header">
        <h2>Watchlist</h2>
        <div className="watchlist-subtitle">
          <span className="eye-icon">👁</span>
          <p>Keep an eye on these rising stars and potential future points magnets!</p>
        </div>
      </div>

      <h3>Players to Watch</h3>
      <div className="watchlist-grid">
        {watchlist.map(player => (
          <div key={player.id} className="watchlist-card">
            <div className="player-header">
              <h4>{player.name}</h4>
              <span className="position-badge">{player.position}</span>
            </div>
            <div className="team-info">{player.team}</div>
            <div className="ai-insight">
              <span className="insight-icon">✨</span>
              <span className="insight-label">AI Insight:</span>
              <p>{player.insight}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const PlayerDatabaseView = () => {
    const [sortBy, setSortBy] = useState('total_points')
    const [filterPosition, setFilterPosition] = useState('all')

    const filteredPlayers = players
      .filter(player => filterPosition === 'all' || player.position === filterPosition)
      .sort((a, b) => {
        if (sortBy === 'value') return a.value - b.value
        return b[sortBy] - a[sortBy]
      })
      .slice(0, 20)

    return (
      <div className="player-database-view">
        <div className="database-header">
          <h2>Player Database ({players.length} players)</h2>
          <div className="search-bar">
            <input type="text" placeholder="Search players..." />
          </div>
        </div>

        <div className="filters-advanced">
          <div className="filter-row">
            <select value={filterPosition} onChange={(e) => setFilterPosition(e.target.value)}>
              <option value="all">All Players</option>
              <option value="Goalkeeper">Goalkeepers</option>
              <option value="Defender">Defenders</option>
              <option value="Midfielder">Midfielders</option>
              <option value="Forward">Forwards</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="total_points">Sort By: Points</option>
              <option value="value">Sort By: Price</option>
              <option value="form">Sort By: Form</option>
            </select>
          </div>
        </div>

        <div className="players-grid-enhanced">
          {filteredPlayers.map(player => (
            <div key={player.id} className="player-card-enhanced">
              <div className="player-image-placeholder">
                <span className="player-initial">{player.web_name.charAt(0)}</span>
              </div>
              <div className="player-details-enhanced">
                <h4>{player.web_name}</h4>
                <p className="team-position">{player.team_name} - {player.position}</p>
                <div className="price-tag">£{player.value}m</div>
                <div className="stats-row">
                  <div className="stat">
                    <span className="stat-label">Goals</span>
                    <span className="stat-value">{player.goals_scored}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Assists</span>
                    <span className="stat-value">{player.assists}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Points</span>
                    <span className="stat-value">{player.total_points}</span>
                  </div>
                </div>
                <button className="view-details-btn">View Details</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const TransferManagementView = () => (
    <div className="transfer-management-view">
      <div className="transfer-header">
        <h2>Transfer Management</h2>
      </div>

      <div className="transfer-summary">
        <h3>Transfer Summary</h3>
        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-label">Free Transfers:</span>
            <span className="stat-value green">2</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Transfer Cost:</span>
            <span className="stat-value red">-4.0M</span>
          </div>
          <button className="wildcard-btn">Wildcard Active</button>
        </div>
      </div>

      <div className="transfer-section">
        <h4>Players to Sell</h4>
        <div className="transfer-players">
          <div className="transfer-player-card sell">
            <div className="player-circle">MS</div>
            <div className="player-info">
              <h5>M. Salah</h5>
              <p>LIV - MID</p>
              <span className="player-value">$13.0M (265 pts)</span>
            </div>
            <button className="remove-btn">✕ Remove</button>
          </div>
        </div>
      </div>

      <div className="transfer-section">
        <h4>Players to Buy</h4>
        <div className="transfer-players">
          <div className="transfer-player-card buy">
            <div className="player-circle">HK</div>
            <div className="player-info">
              <h5>H. Kane</h5>
              <p>TOT - FWD</p>
              <span className="player-value">$12.5M (240 pts)</span>
            </div>
            <button className="add-btn">+ Add</button>
          </div>
        </div>
      </div>

      <div className="transfer-actions">
        <button className="reset-btn">Reset</button>
        <button className="confirm-btn">Confirm Transfers</button>
      </div>
    </div>
  )

  const LiveStatsView = () => (
    <div className="live-stats-view">
      <div className="stats-header">
        <h2>Live Stats & Fixtures</h2>
        <div className="quick-filters">
          <button className="filter-btn active">All Players</button>
          <button className="filter-btn">Form (Last 5)</button>
          <button className="filter-btn">Price Change</button>
        </div>
      </div>

      <div className="fixtures-section">
        <h3>Upcoming Premier League Fixtures ({fixtures.length})</h3>
        <div className="fixture-list">
          {fixtures.slice(0, 5).map(fixture => (
            <div key={fixture.id} className="fixture-card">
              <div className="fixture-info">
                <span className="gameweek">Gameweek {fixture.gameweek}</span>
                <div className="teams">
                  <span className="home-team">{fixture.home_team_name}</span>
                  <span className="vs">vs</span>
                  <span className="away-team">{fixture.away_team_name}</span>
                </div>
                <span className="difficulty">Difficulty: {fixture.difficulty_home}</span>
              </div>
              <button className="view-match-btn">View Match Details</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading Fantasy XI AI...</p>
          <p style={{fontSize: '0.8rem', color: '#666', marginTop: '8px'}}>
            Initializing your team data...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header-new">
        <h1>Fantasy XI AI</h1>
        <div className="header-actions">
          <span className="notification-icon">🔔</span>
          <div className="profile-circle">U</div>
        </div>
      </header>

      <nav className="bottom-nav">
        <button
          className={`nav-item ${activeTab === 'team' ? 'active' : ''}`}
          onClick={() => setActiveTab('team')}
        >
          <span className="nav-icon">⚽</span>
          <span className="nav-label">My Team</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
        >
          <span className="nav-icon">🤖</span>
          <span className="nav-label">AI Analysis</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'watchlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('watchlist')}
        >
          <span className="nav-icon">👁</span>
          <span className="nav-label">Watchlist</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'transfers' ? 'active' : ''}`}
          onClick={() => setActiveTab('transfers')}
        >
          <span className="nav-icon">🔄</span>
          <span className="nav-label">Transfers</span>
        </button>
        <button
          className={`nav-item ${activeTab === 'players' ? 'active' : ''}`}
          onClick={() => setActiveTab('players')}
        >
          <span className="nav-icon">👥</span>
          <span className="nav-label">Player DB</span>
        </button>
      </nav>

      <main className="main-content-new">
        {activeTab === 'team' && <MyTeamView onRefresh={fetchAndSyncFPLData} />}
        {activeTab === 'ai' && <AIAnalysisView />}
        {activeTab === 'watchlist' && <WatchlistView />}
        {activeTab === 'transfers' && <TransferManagementView />}
        {activeTab === 'players' && <PlayerDatabaseView />}
        {activeTab === 'stats' && <LiveStatsView />}
      </main>
    </div>
  )
}

export default App