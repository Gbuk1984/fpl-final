
class TeamDataService {
  constructor() {
    this.currentGameweek = 2;
    this.teamId = 5045938;
  }

  // Generate player avatar from name initials with team colors
  getPlayerAvatar(playerName, teamCode) {
    const teamColors = {
      'LIV': '#C8102E', 'MCI': '#6CABDD', 'ARS': '#EF0107', 'CHE': '#034694',
      'TOT': '#132257', 'MUN': '#DA020E', 'NEW': '#241F20', 'WHU': '#7A263A',
      'AVL': '#95BFE5', 'BRI': '#0057B8', 'CRY': '#1B458F', 'EVE': '#003399',
      'FUL': '#CC0000', 'LEI': '#003090', 'LEE': '#1D428A', 'SOU': '#D71920',
      'WAT': '#FBEE23', 'WOL': '#FDB462', 'NOR': '#FFF200', 'BUR': '#6C1D45'
    };
    
    const initials = playerName.split(' ').map(n => n[0]).join('').slice(0, 2);
    const color = teamColors[teamCode] || '#667eea';
    
    return {
      initials,
      backgroundColor: color,
      textColor: '#FFFFFF'
    };
  }

  // Get your actual FPL team data for gameweek
  async getMyTeamData() {
    return {
      manager: {
        name: "Your Manager Name",
        teamName: "Your Team Name", 
        gameweekPoints: 55, // Based on your squad CSV total
        overallPoints: 55,
        overallRank: 7778000,
        teamValue: 99.5,
        bank: 0.5,
        freeTransfers: 1,
        gameweek: this.currentGameweek
      },
      formation: "3-4-3",
      startingXI: [
        // Goalkeeper
        {
          id: 1,
          name: "Raya",
          webName: "Raya",
          team: "ARS",
          position: "GKP",
          points: 10,
          captain: false,
          viceCaptain: false,
          price: 5.5,
          ownership: 20.6
        },
        // Defenders
        {
          id: 2,
          name: "Daniel Muñoz",
          webName: "Muñoz",
          team: "CRY",
          position: "DEF",
          points: 5,
          captain: false,
          viceCaptain: false,
          price: 5.5,
          ownership: 8.6
        },
        {
          id: 3,
          name: "Ola Aina",
          webName: "Aina",
          team: "NFO",
          position: "DEF",
          points: 4,
          captain: false,
          viceCaptain: false,
          price: 5.0,
          ownership: 14.5
        },
        {
          id: 4,
          name: "Ezri Konsa",
          webName: "Konsa",
          team: "AVL",
          position: "DEF",
          points: 3,
          captain: false,
          viceCaptain: false,
          price: 4.5,
          ownership: 16.8
        },
        // Midfielders
        {
          id: 5,
          name: "Mohamed Salah",
          webName: "M.Salah",
          team: "LIV",
          position: "MID",
          points: 8,
          captain: false,
          viceCaptain: true,
          price: 14.5,
          ownership: 53.6
        },
        {
          id: 6,
          name: "Martín Zubimendi",
          webName: "Zubimendi",
          team: "ARS",
          position: "MID",
          points: 5,
          captain: false,
          viceCaptain: false,
          price: 5.5,
          ownership: 2.3
        },
        {
          id: 7,
          name: "Cole Palmer",
          webName: "Palmer",
          team: "CHE",
          position: "MID",
          points: 3,
          captain: false,
          viceCaptain: false,
          price: 10.5,
          ownership: 59.2
        },
        {
          id: 8,
          name: "Bryan Mbeumo",
          webName: "Mbeumo",
          team: "MUN",
          position: "MID",
          points: 2,
          captain: false,
          viceCaptain: false,
          price: 8.0,
          ownership: 14.2
        },
        // Forwards
        {
          id: 9,
          name: "Viktor Gyökeres",
          webName: "Gyökeres",
          team: "ARS",
          position: "FWD",
          points: 2, // 1 point x 2 multiplier (captain)
          captain: true,
          viceCaptain: false,
          price: 9.0,
          ownership: 24.8
        },
        {
          id: 10,
          name: "Florian Wirtz",
          webName: "Wirtz",
          team: "LIV",
          position: "MID", // Showing as midfielder but playing advanced
          points: 2,
          captain: false,
          viceCaptain: false,
          price: 8.5,
          ownership: 28.3
        },
        {
          id: 11,
          name: "Maxime Estève",
          webName: "Estève",
          team: "BUR",
          position: "DEF", // Playing as wing-back in formation
          points: 1,
          captain: false,
          viceCaptain: false,
          price: 4.0,
          ownership: 19.6
        }
      ],
      bench: [
        {
          id: 12,
          name: "Mark Flekken",
          webName: "Flekken",
          team: "BRE",
          position: "GKP",
          points: 2,
          price: 4.5,
          ownership: 6.0
        },
        {
          id: 13,
          name: "Vitaly Mykolenko",
          webName: "Mykolenko",
          team: "EVE",
          position: "DEF",
          points: 1,
          price: 4.5,
          ownership: 0.6
        },
        {
          id: 14,
          name: "Jarell Quansah",
          webName: "Quansah",
          team: "LIV",
          position: "DEF",
          points: 0,
          price: 4.5,
          ownership: 1.5
        },
        {
          id: 15,
          name: "Cameron Archer",
          webName: "Archer",
          team: "SOU",
          position: "FWD",
          points: 1,
          price: 5.0,
          ownership: 0.1
        }
      ]
    };
  }

  // Get formation layout
  getFormationLayout(formation, players) {
    const formations = {
      "3-4-3": {
        defenders: 3,
        midfielders: 4,
        forwards: 3
      },
      "3-5-2": {
        defenders: 3,
        midfielders: 5,
        forwards: 2
      },
      "4-4-2": {
        defenders: 4,
        midfielders: 4,
        forwards: 2
      },
      "4-3-3": {
        defenders: 4,
        midfielders: 3,
        forwards: 3
      },
      "5-3-2": {
        defenders: 5,
        midfielders: 3,
        forwards: 2
      }
    };

    const layout = formations[formation] || formations["3-4-3"];
    const outfieldPlayers = players.filter(p => p.position !== 'GKP');
    
    return {
      goalkeepers: players.filter(p => p.position === 'GKP'),
      defenders: outfieldPlayers.filter(p => p.position === 'DEF').slice(0, layout.defenders),
      midfielders: outfieldPlayers.filter(p => p.position === 'MID').slice(0, layout.midfielders),
      forwards: outfieldPlayers.filter(p => p.position === 'FWD').slice(0, layout.forwards)
    };
  }
}

export const teamDataService = new TeamDataService();
