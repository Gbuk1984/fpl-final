import requests
import pandas as pd
import tkinter as tk
from tkinter import scrolledtext

# --- FPL API Data Sync Logic (Copied from previous steps) ---

def run_fpl_sync():
    """
    This function contains all the data fetching and processing logic
    from the previous command-line script.
    """
    TEAM_ID = 5045938  # your FPL team ID
    GAMEWEEK = 1  # set to the Gameweek you want data for (update if needed)

    # API endpoints
    bootstrap_url = "https://fantasy.premierleague.com/api/bootstrap-static/"
    fixtures_url = "https://fantasy.premierleague.com/api/fixtures/"
    gw_url = f"https://fantasy.premierleague.com/api/entry/{TEAM_ID}/event/{GAMEWEEK}/picks/"

    # Fetch Data
    output.insert(tk.END, "Fetching bootstrap data...\n")
    bootstrap = requests.get(bootstrap_url).json()
    output.insert(tk.END, "Fetching fixtures data...\n")
    fixtures = requests.get(fixtures_url).json()
    output.insert(tk.END, "Fetching your Gameweek picks...\n")
    response = requests.get(gw_url)

    try:
        gw_data = response.json()
    except Exception as e:
        output.insert(tk.END, "Error fetching Gameweek data!\n")
        output.insert(tk.END, f"Status code: {response.status_code}\n")
        output.insert(tk.END, f"Content returned: \n{response.text[:500]}\n")
        return # Exit the function on error

    # Lookup dictionaries
    players = {p["id"]: p for p in bootstrap["elements"]}
    teams = {t["id"]: t["name"] for t in bootstrap["teams"]}
    position_map = {1: "GK", 2: "DEF", 3: "MID", 4: "FWD"}

    # Helper: Find next fixture for player's team
    def next_fixture(team_id, current_gw):
        future_games = [
            f
            for f in fixtures
            if f["event"] >= current_gw and (f["team_h"] == team_id or f["team_a"] == team_id)
        ]
        if future_games:
            f = future_games[0]
            opponent_id = f["team_a"] if f["team_h"] == team_id else f["team_h"]
            home_away = "H" if f["team_h"] == team_id else "A"
            return f"{teams[opponent_id]} ({home_away})"
        else:
            return "TBD"

    # --- PART 1: Build and Display YOUR SQUAD table
    squad = []
    for pick in gw_data["picks"]:
        p = players[pick["element"]]
        squad.append(
            {
                "name": p["web_name"],
                "team": teams[p["team"]],
                "position": position_map[p["element_type"]],
                "multiplier": pick["multiplier"],
                "price (£m)": p["now_cost"] / 10,
                "selected_by %": p["selected_by_percent"],
                "total_points": p["total_points"],
                "next_fixture": next_fixture(p["team"], GAMEWEEK),
                "form": p["form"],
                "minutes": p["minutes"],
                "bonus points": p["bonus"],
                "influence": p["influence"],
                "creativity": p["creativity"],
                "threat": p["threat"],
            }
        )
    df_squad = pd.DataFrame(squad)
    df_squad = df_squad.sort_values(by="total_points", ascending=False)
    output.insert(tk.END, "\n=== Gameweek Squad with Next Fixture & Stats ===\n")
    output.insert(tk.END, df_squad.to_string(index=False) + "\n")
    csv_filename_squad = f"fpl_squad_gw{GAMEWEEK}.csv"
    df_squad.to_csv(csv_filename_squad, index=False)
    output.insert(tk.END, f"\nSquad data exported to {csv_filename_squad}\n")

    # --- PART 2: Build and Display FULL PLAYER LIST table
    all_players_data = []
    for p in bootstrap["elements"]:
        all_players_data.append(
            {
                "name": p["web_name"],
                "team": teams[p["team"]],
                "position": position_map[p["element_type"]],
                "price (£m)": p["now_cost"] / 10,
                "selected_by %": p["selected_by_percent"],
                "total_points": p["total_points"],
                "next_fixture": next_fixture(p["team"], GAMEWEEK),
                "form": p["form"],
                "minutes": p["minutes"],
                "bonus points": p["bonus"],
                "influence": p["influence"],
                "creativity": p["creativity"],
                "threat": p["threat"],
            }
        )
    df_all_players = pd.DataFrame(all_players_data)
    df_all_players = df_all_players.sort_values(by="total_points", ascending=False)
    output.insert(tk.END, "\n=== ALL FPL PLAYERS & Stats ===\n")
    output.insert(tk.END, df_all_players.head(10).to_string(index=False) + "\n(Showing top 10 players)\n")
    csv_filename_all = f"fpl_all_players_gw{GAMEWEEK}.csv"
    df_all_players.to_csv(csv_filename_all, index=False)
    output.insert(tk.END, f"\nAll players data exported to {csv_filename_all}\n")

    # --- PART 3: Build and Display TRANSFER LISTS table
    transfer_data = []
    transfers_in = sorted(bootstrap["elements"], key=lambda x: x["transfers_in_event"], reverse=True)[:5]
    for p in transfers_in:
        transfer_data.append(
            {
                "name": p["web_name"],
                "team": teams[p["team"]],
                "position": position_map[p["element_type"]],
                "transfers_in": p["transfers_in_event"],
                "transfers_out": p["transfers_out_event"],
                "total_points": p["total_points"],
            }
        )
    transfers_out = sorted(bootstrap["elements"], key=lambda x: x["transfers_out_event"], reverse=True)[:5]
    for p in transfers_out:
        transfer_data.append(
            {
                "name": p["web_name"],
                "team": teams[p["team"]],
                "position": position_map[p["element_type"]],
                "transfers_in": p["transfers_in_event"],
                "transfers_out": p["transfers_out_event"],
                "total_points": p["total_points"],
            }
        )
    df_transfers = pd.DataFrame(transfer_data)
    output.insert(tk.END, "\n=== Top 5 Transfers In/Out (Gameweek) ===\n")
    output.insert(tk.END, df_transfers.to_string(index=False) + "\n")
    csv_filename_transfers = f"fpl_transfers_gw{GAMEWEEK}.csv"
    df_transfers.to_csv(csv_filename_transfers, index=False)
    output.insert(tk.END, f"\nTransfer data exported to {csv_filename_transfers}\n")

    # --- PART 4: Build and Display FULL FIXTURE LIST table
    fixture_list = []
    for f in fixtures:
        fixture_list.append({
            "gameweek": f["event"],
            "kickoff_time": f["kickoff_time"],
            "home_team": teams[f["team_h"]],
            "away_team": teams[f["team_a"]],
        })
    df_fixtures = pd.DataFrame(fixture_list)
    df_fixtures = df_fixtures.sort_values(by=["gameweek", "kickoff_time"])
    output.insert(tk.END, "\n=== All Fixtures ===\n")
    output.insert(tk.END, df_fixtures.head(10).to_string(index=False) + "\n(Showing next 10 fixtures)\n")
    csv_filename_fixtures = "fpl_fixtures.csv"
    df_fixtures.to_csv(csv_filename_fixtures, index=False)
    output.insert(tk.END, f"\nAll fixtures exported to {csv_filename_fixtures}\n")
    output.insert(tk.END, "\nData sync complete!\n")


# --- GUI Setup using tkinter ---
root = tk.Tk()
root.title("FPL Data Sync")

# Create a button to run the sync function
sync_button = tk.Button(root, text="Run FPL Data Sync", command=run_fpl_sync)
sync_button.pack(pady=10)

# Create a text area to display output
output = scrolledtext.ScrolledText(root, wrap=tk.WORD, width=100, height=30)
output.pack(padx=10, pady=10)

# Start the GUI
root.mainloop()