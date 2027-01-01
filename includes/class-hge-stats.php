<?php
/**
 * Player Statistics Management
 *
 * @package HockeyGameEvents
 */

// Exit if accessed directly
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Hockey Game Events Stats Class
 */
class HGE_Stats {

    /**
     * Initialize stats class
     */
    public static function init() {
        // Stats initialization
    }

    /**
     * Allow the stats cache to use the same season names as games.
     *
     * @return bool
     */
    public static function ensure_season_column() {
        global $wpdb;
        $stats_table = $wpdb->prefix . 'hge_player_stats';
        $column = $wpdb->get_row( "SHOW COLUMNS FROM $stats_table LIKE 'season'" );
        if ( ! $column ) {
            return false;
        }
        if ( strtolower( $column->Type ) === 'varchar(50)' ) {
            return true;
        }
        return false !== $wpdb->query( "ALTER TABLE $stats_table MODIFY season VARCHAR(50) NOT NULL" );
    }

    /**
     * Rebuild one player's cached totals from all events in a season.
     *
     * @param int    $player_id Player ID.
     * @param string $season Season name.
     * @return bool
     */
    public static function rebuild_player_season( $player_id, $season ) {
        global $wpdb;
        $events_table = $wpdb->prefix . 'hge_game_events';
        $games_table = $wpdb->prefix . 'hge_games';
        $stats_table = $wpdb->prefix . 'hge_player_stats';
        $events = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT e.game_id, e.event_type, e.description
                FROM $events_table e INNER JOIN $games_table g ON g.id = e.game_id
                WHERE e.player_id = %d
                AND COALESCE(NULLIF(g.season, ''), CAST(YEAR(g.game_date) AS CHAR)) = %s",
                $player_id,
                $season
            )
        );
        if ( null === $events || $wpdb->last_error ) {
            return false;
        }
        if ( ! $events ) {
            return false !== $wpdb->delete(
                $stats_table,
                array( 'player_id' => $player_id, 'season' => $season ),
                array( '%d', '%s' )
            );
        }

        $games = array();
        $totals = array( 'goal' => 0, 'assist' => 0, 'penalty' => 0, 'goal_allowed' => 0, 'shot_against' => 0 );
        foreach ( $events as $event ) {
            $games[ $event->game_id ] = true;
            if ( 'penalty' === $event->event_type ) {
                $totals['penalty'] += self::extract_penalty_minutes( $event->description );
            } elseif ( isset( $totals[ $event->event_type ] ) ) {
                $totals[ $event->event_type ]++;
            }
        }

        return false !== $wpdb->query(
            $wpdb->prepare(
                "INSERT INTO $stats_table (player_id, season, games_played, goals, assists, penalty_minutes, goals_allowed, shots_against)
                VALUES (%d, %s, %d, %d, %d, %d, %d, %d)
                ON DUPLICATE KEY UPDATE games_played = VALUES(games_played), goals = VALUES(goals),
                    assists = VALUES(assists), penalty_minutes = VALUES(penalty_minutes),
                    goals_allowed = VALUES(goals_allowed), shots_against = VALUES(shots_against)",
                $player_id,
                $season,
                count( $games ),
                $totals['goal'],
                $totals['assist'],
                $totals['penalty'],
                $totals['goal_allowed'],
                $totals['shot_against']
            )
        );
    }

    /**
     * Calculate and update player stats for a game
     *
     * @param int   $game_id Game ID
     * @param array $previous_players Players previously assigned to changed events.
     * @return bool
     */
    public static function update_game_stats( $game_id, $previous_players = array() ) {
        global $wpdb;
        $game = HGE_Database::get_game( $game_id );
        if ( ! $game || ! self::ensure_season_column() ) {
            return false;
        }

        $events = HGE_Database::get_game_events( $game_id );
        if ( null === $events || $wpdb->last_error ) {
            return false;
        }
        $player_ids = array();
        $season = null !== $game->season && '' !== $game->season ? $game->season : date( 'Y', strtotime( $game->game_date ) );

        foreach ( $previous_players as $player_id ) {
            $player_ids[ $player_id ] = true;
        }
        foreach ( $events as $event ) {
            if ( $event->player_id ) {
                $player_ids[ $event->player_id ] = true;
            }
        }
        foreach ( array_keys( $player_ids ) as $player_id ) {
            if ( ! self::rebuild_player_season( $player_id, $season ) ) {
                return false;
            }
        }
        return true;
    }

    /**
     * Extract penalty minutes from description
     *
     * @param string $description Event description
     * @return int Penalty minutes
     */
    private static function extract_penalty_minutes( $description ) {
        // Look for common patterns like "2 min", "5 minutes", etc.
        if ( preg_match( '/(\d+)\s*(?:min|minute)/', $description, $matches ) ) {
            return intval( $matches[1] );
        }
        return 2; // Default to 2 minutes if not specified
    }

    /**
     * Get player stats
     *
     * @param int $player_id Player ID
     * @param string $season Season name
     * @return object|null
     */
    public static function get_player_stats( $player_id, $season = null ) {
        global $wpdb;
        $stats_table = $wpdb->prefix . 'hge_player_stats';

        if ( is_null( $season ) ) {
            $season = date( 'Y' );
        }

        return $wpdb->get_row(
            $wpdb->prepare(
                "SELECT * FROM $stats_table WHERE player_id = %d AND season = %s",
                $player_id,
                $season
            )
        );
    }

    /**
     * Get all player stats for a season
     *
     * @param string $season Season name
     * @param array $args Query arguments
     * @return array
     */
    public static function get_season_stats( $season = null, $args = array() ) {
        global $wpdb;
        $stats_table = $wpdb->prefix . 'hge_player_stats';
        $players_table = $wpdb->prefix . 'hge_players';
        $teams_table = $wpdb->prefix . 'hge_teams';

        if ( is_null( $season ) ) {
            $season = date( 'Y' );
        }

        $orderby = ! empty( $args['orderby'] ) ? $args['orderby'] : 'goals';
        $order = ! empty( $args['order'] ) ? strtoupper( $args['order'] ) : 'DESC';

        $query = $wpdb->prepare(
            "SELECT s.*, p.name, p.position, p.number, p.is_goalie, t.name as team_name FROM $stats_table s
            INNER JOIN $players_table p ON s.player_id = p.id
            LEFT JOIN $teams_table t ON p.team_id = t.id
            WHERE s.season = %s
            ORDER BY t.name ASC, s.$orderby $order",
            $season
        );

        return $wpdb->get_results( $query );
    }
}
