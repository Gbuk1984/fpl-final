
-- Create players table
CREATE TABLE players (
  id INT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  web_name TEXT,
  team_id INT,
  team_name TEXT,
  position_id INT,
  position TEXT,
  value DECIMAL,
  total_points INT,
  points_per_game DECIMAL,
  goals_scored INT,
  assists INT,
  clean_sheets INT,
  form DECIMAL,
  minutes_played INT,
  bps INT,
  news TEXT,
  status TEXT,
  dream_team_count INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create fixtures table
CREATE TABLE fixtures (
  id INT PRIMARY KEY,
  code INT,
  gameweek INT,
  kickoff_time TIMESTAMPTZ,
  home_team_id INT,
  home_team_name TEXT,
  away_team_id INT,
  away_team_name TEXT,
  finished BOOLEAN,
  finished_provisional BOOLEAN,
  difficulty_home INT,
  difficulty_away INT,
  home_score INT,
  away_score INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_players_total_points ON players(total_points DESC);
CREATE INDEX idx_players_position ON players(position);
CREATE INDEX idx_players_team ON players(team_name);
CREATE INDEX idx_fixtures_gameweek ON fixtures(gameweek);
CREATE INDEX idx_fixtures_kickoff ON fixtures(kickoff_time);

-- Disable Row Level Security temporarily to allow data insertion
ALTER TABLE players DISABLE ROW LEVEL SECURITY;
ALTER TABLE fixtures DISABLE ROW LEVEL SECURITY;

-- Add user_teams table to store actual FPL team data
CREATE TABLE user_teams (
  id SERIAL PRIMARY KEY,
  fpl_team_id BIGINT UNIQUE,
  manager_name TEXT,
  team_name TEXT,
  overall_points INT,
  overall_rank INT,
  gameweek_points INT,
  current_gameweek INT,
  total_transfers INT,
  bank_value DECIMAL,
  team_value DECIMAL,
  free_transfers INT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add team_selections table to store player picks
CREATE TABLE team_selections (
  id SERIAL PRIMARY KEY,
  fpl_team_id BIGINT,
  gameweek INT,
  player_id INT,
  position INT,
  is_captain BOOLEAN DEFAULT false,
  is_vice_captain BOOLEAN DEFAULT false,
  multiplier INT DEFAULT 1,
  points INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (player_id) REFERENCES players(id)
);

-- Disable RLS on new tables to allow data insertion
ALTER TABLE user_teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE team_selections DISABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX idx_team_selections_gameweek ON team_selections(gameweek);
CREATE INDEX idx_team_selections_fpl_team_id ON team_selections(fpl_team_id);
CREATE INDEX idx_user_teams_fpl_team_id ON user_teams(fpl_team_id);
