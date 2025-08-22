
import React, { useState, useEffect } from 'react';
import { teamDataService } from '../teamDataService';
import './MyTeamView.css';

const MyTeamView = ({ onRefresh }) => {
  const [teamData, setTeamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    loadTeamData();
  }, []);

  const loadTeamData = async () => {
    try {
      setLoading(true);
      const data = await teamDataService.getMyTeamData();
      setTeamData(data);
    } catch (error) {
      console.error('Failed to load team data:', error);
    } finally {
      setLoading(false);
    }
  };

  const PlayerCard = ({ player, size = 'normal', showDetails = true }) => {
    const avatar = teamDataService.getPlayerAvatar(player.name, player.team);
    const isLarge = size === 'large';
    
    return (
      <div 
        className={`player-card ${size} ${player.captain ? 'captain' : ''} ${player.viceCaptain ? 'vice-captain' : ''}`}
        onClick={() => setSelectedPlayer(player)}
      >
        <div className="player-avatar-container">
          <div 
            className={`player-avatar ${player.position.toLowerCase()}`}
            style={{ backgroundColor: avatar.backgroundColor }}
          >
            <span className="player-initials">{avatar.initials}</span>
            {player.captain && <div className="captain-badge">C</div>}
            {player.viceCaptain && <div className="vice-captain-badge">V</div>}
          </div>
          <div className="points-badge">{player.points}</div>
        </div>
        
        {showDetails && (
          <div className="player-info">
            <div className="player-name">{player.webName}</div>
            <div className="player-team">{player.team}</div>
            <div className="player-price">£{player.price}m</div>
          </div>
        )}
      </div>
    );
  };

  const FormationDisplay = ({ teamData }) => {
    const formation = teamDataService.getFormationLayout(teamData.formation, teamData.startingXI);
    
    return (
      <div className="formation-pitch">
        <div className="pitch-background">
          {/* Forwards */}
          <div className="formation-line forwards">
            {formation.forwards.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>

          {/* Midfielders */}
          <div className="formation-line midfielders">
            {formation.midfielders.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>

          {/* Defenders */}
          <div className="formation-line defenders">
            {formation.defenders.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>

          {/* Goalkeeper */}
          <div className="formation-line goalkeeper">
            {formation.goalkeepers.map(player => (
              <PlayerCard key={player.id} player={player} size="large" />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const BenchSection = ({ bench }) => (
    <div className="bench-section">
      <h4>Substitutes</h4>
      <div className="bench-players">
        {bench.map((player, index) => (
          <div key={player.id} className="bench-slot">
            <div className="bench-number">{index + 1}</div>
            <PlayerCard player={player} size="small" showDetails={false} />
            <div className="bench-player-info">
              <div className="player-name">{player.webName}</div>
              <div className="player-details">{player.team} • £{player.price}m</div>
              <div className="player-points">{player.points} pts</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const PlayerModal = ({ player, onClose }) => {
    if (!player) return null;
    
    return (
      <div className="player-modal-overlay" onClick={onClose}>
        <div className="player-modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{player.name}</h3>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="modal-content">
            <div className="player-stats">
              <div className="stat-item">
                <span className="stat-label">Points</span>
                <span className="stat-value">{player.points}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Price</span>
                <span className="stat-value">£{player.price}m</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Ownership</span>
                <span className="stat-value">{player.ownership}%</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Position</span>
                <span className="stat-value">{player.position}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="my-team-loading">
        <div className="loading-spinner"></div>
        <p>Loading your team...</p>
      </div>
    );
  }

  if (!teamData) {
    return (
      <div className="my-team-error">
        <p>Failed to load team data</p>
        <button onClick={loadTeamData}>Retry</button>
      </div>
    );
  }

  return (
    <div className="my-team-container">
      {/* Header Section */}
      <div className="team-header-card">
        <div className="gameweek-info">
          <h2>Gameweek {teamData.manager.gameweek}</h2>
          <div className="formation-badge">{teamData.formation}</div>
        </div>
        
        <div className="points-section">
          <div className="main-points">
            <span className="points-value">{teamData.manager.gameweekPoints}</span>
            <span className="points-label">GW Points</span>
          </div>
          <div className="overall-points">
            <span className="overall-value">{teamData.manager.overallPoints}</span>
            <span className="overall-label">Overall</span>
          </div>
        </div>

        <div className="team-info">
          <div className="manager-info">
            <h3>{teamData.manager.name}</h3>
            <p>"{teamData.manager.teamName}"</p>
          </div>
          <div className="rank-info">
            <span className="rank">#{teamData.manager.overallRank.toLocaleString()}</span>
            <span className="rank-label">Overall Rank</span>
          </div>
        </div>

        <div className="team-value-section">
          <div className="value-item">
            <span className="value">£{teamData.manager.teamValue}m</span>
            <span className="label">Team Value</span>
          </div>
          <div className="value-item">
            <span className="value">£{teamData.manager.bank}m</span>
            <span className="label">In Bank</span>
          </div>
          <div className="value-item">
            <span className="value">{teamData.manager.freeTransfers}</span>
            <span className="label">Free Transfers</span>
          </div>
        </div>
      </div>

      {/* Formation Display */}
      <FormationDisplay teamData={teamData} />

      {/* Bench Section */}
      <BenchSection bench={teamData.bench} />

      {/* Action Buttons */}
      <div className="action-buttons">
        <button className="action-btn primary" onClick={onRefresh}>
          <span className="btn-icon">🔄</span>
          Refresh Team
        </button>
        <button className="action-btn secondary">
          <span className="btn-icon">🔄</span>
          Make Transfers
        </button>
        <button className="action-btn secondary">
          <span className="btn-icon">📊</span>
          Team Analysis
        </button>
      </div>

      {/* Player Modal */}
      <PlayerModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />
    </div>
  );
};

export default MyTeamView;
