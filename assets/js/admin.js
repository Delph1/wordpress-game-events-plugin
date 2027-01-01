/**
 * Admin JavaScript
 */

(function ($) {
    $(document).ready(function () {
        
        // Season Management
        $("#hge-season-form").on("submit", function (e) {
            e.preventDefault();
            saveSeason();
        });

        $("#hge-season-reset").on("click", function () {
            resetSeasonForm();
        });

        $(".hge-edit-season").on("click", function () {
            editSeason($(this).data("season-id"));
        });

        $(".hge-delete-season").on("click", function () {
            deleteSeason($(this).data("season-id"), $(this).closest("tr"));
        });

        // Team Management
        $("#hge-team-form").on("submit", function (e) {
            e.preventDefault();
            saveTeam();
        });

        $("#hge-team-reset").on("click", function () {
            resetTeamForm();
        });

        $(".hge-edit-team").on("click", function () {
            editTeam($(this).data("team-id"));
        });

        $(".hge-delete-team").on("click", function () {
            deleteTeam($(this).data("team-id"), $(this).closest("tr"));
        });

        // Player Management
        $("#hge-player-form").on("submit", function (e) {
            e.preventDefault();
            savePlayer();
        });

        $("#hge-player-reset").on("click", function () {
            resetPlayerForm();
        });

        $(".hge-edit-player").on("click", function () {
            editPlayer($(this).data("player-id"));
        });

        $(".hge-delete-player").on("click", function () {
            deletePlayer($(this).data("player-id"), $(this).closest("tr"));
        });

        $("#hge-player-search").on("input", function () {
            const searchTerm = $(this).val().toLocaleLowerCase().trim();

            $("#hge-players-table tbody tr").each(function () {
                const playerRow = $(this);
                const playerText = playerRow.children("td").slice(0, 5).text().toLocaleLowerCase();
                playerRow.toggle(playerText.indexOf(searchTerm) !== -1);
            });
        });

        // Game Management
        $("#hge-game-form").on("submit", function (e) {
            e.preventDefault();
            saveGame();
        });

        $("#hge-game-reset").on("click", function () {
            resetGameForm();
        });

        $(".hge-edit-game").on("click", function () {
            editGame($(this).data("game-id"));
        });

        $(".hge-delete-game").on("click", function () {
            deleteGame($(this).data("game-id"), $(this).closest("tr"));
        });

        $(".hge-manage-events").on("click", function () {
            openEventsModal($(this).data("game-id"));
        });

        $("#hge-games-table th[data-sort-key]").on("click", function () {
            const header = $(this);
            const table = header.closest("table");
            const body = table.find("tbody");
            const rows = body.find("tr").get();
            const columnIndex = header.index();
            const sortType = header.data("sort-type") || "text";
            const ascending = header.data("sort-direction") !== "asc";

            rows.sort(function (firstRow, secondRow) {
                const firstValue = getSortableValue($(firstRow).children().eq(columnIndex).text(), sortType);
                const secondValue = getSortableValue($(secondRow).children().eq(columnIndex).text(), sortType);

                if (firstValue < secondValue) {
                    return ascending ? -1 : 1;
                }
                if (firstValue > secondValue) {
                    return ascending ? 1 : -1;
                }
                return 0;
            });

            body.append(rows);
            table.find("th[data-sort-key]").removeData("sort-direction");
            header.data("sort-direction", ascending ? "asc" : "desc");
        });

        // Event Management
        $("#hge-event-form").on("submit", function (e) {
            e.preventDefault();
            saveEvent();
        });

        $("#hge-event-reset").on("click", function () {
            resetEventForm();
        });

        // Toggle assists field based on event type
        console.log("About to bind change event to #hge-event-type");
        console.log("Element exists: ", $("#hge-event-type").length);
        $(document).on("change", "#hge-event-type", function () {
            const eventType = $(this).val();
            console.log("Event type changed to: " + eventType);
            const assistsRow = $("#hge-assists-row");
            console.log("Assists row element: ", assistsRow);
            if (eventType === "goal") {
                assistsRow.css("display", "table-row");
                console.log("Showing assists row - display set to table-row");
            } else {
                assistsRow.css("display", "none");
                console.log("Hiding assists row - display set to none");
            }
        });

        // Modal close
        $(".hge-close").on("click", function () {
            closeEventsModal();
        });

        $(window).on("click", function (e) {
            const modal = $("#hge-events-modal")[0];
            if (e.target == modal) {
                closeEventsModal();
            }
        });
    });

    function getSortableValue(value, sortType) {
        value = value.trim();

        if (sortType === "number") {
            return parseInt(value, 10) || 0;
        }

        if (sortType === "date") {
            return Date.parse(value) || 0;
        }

        if (sortType === "score") {
            const score = value.match(/(\d+)\s*-\s*(\d+)/);
            return score ? (parseInt(score[1], 10) * 1000 + parseInt(score[2], 10)) : -1;
        }

        return value.toLocaleLowerCase();
    }

    // Season Functions
    function saveSeason() {
        const form = $("#hge-season-form");
        const data = form.serialize() + "&action=hge_save_season&nonce=" + hgeAdmin.nonce;

        $.post(hgeAdmin.ajaxUrl, data, function (response) {
            if (response.success) {
                location.reload();
            } else {
                alert(response.data || "Error saving season");
            }
        }).fail(function (jqXHR, textStatus, errorThrown) {
            console.error("AJAX Error:", textStatus, errorThrown);
            alert("Error saving season: " + textStatus);
        });
    }

    function editSeason(seasonId) {
        $.post(hgeAdmin.ajaxUrl, { action: "hge_get_season", id: seasonId, nonce: hgeAdmin.nonce }, function (response) {
            if (response.success) {
                const season = response.data;
                $("#hge-season-id").val(season.id);
                $("#hge-season-name").val(season.name);
                $("#hge-season-description").val(season.description);
                $("html, body").animate({ scrollTop: 0 }, "fast");
            }
        });
    }

    function deleteSeason(seasonId, row) {
        if (confirm("Are you sure you want to delete this season?")) {
            $.post(hgeAdmin.ajaxUrl, { action: "hge_delete_season", id: seasonId, nonce: hgeAdmin.nonce }, function (response) {
                if (response.success) {
                    row.remove();
                } else {
                    alert("Error deleting season");
                }
            });
        }
    }

    function resetSeasonForm() {
        $("#hge-season-form")[0].reset();
        $("#hge-season-id").val("0");
    }

    // Team Functions
    function saveTeam() {
        const form = $("#hge-team-form");
        const data = form.serialize() + "&action=hge_save_team&nonce=" + hgeAdmin.nonce;

        $.ajax({
            type: "POST",
            url: hgeAdmin.ajax_url,
            data: data,
            success: function (response) {
                if (response.success) {
                    resetTeamForm();
                    location.reload();
                } else {
                    alert(response.data || hgeAdmin.strings.error);
                }
            },
            error: function () {
                alert(hgeAdmin.strings.error);
            },
        });
    }

    function editTeam(teamId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_team&id=" + teamId,
            dataType: "json",
            success: function (response) {
                if (response.success) {
                    const team = response.data;
                    $("#hge-team-id").val(team.id);
                    $("#hge-team-name").val(team.name);
                    $("#hge-team-shortcode").val(team.shortcode);
                    document.getElementById("hge-team-form-container").scrollIntoView();
                } else {
                    alert(hgeAdmin.strings.error);
                }
            },
        });
    }

    function deleteTeam(teamId, row) {
        if (confirm(hgeAdmin.strings.confirm_delete)) {
            $.ajax({
                type: "POST",
                url: hgeAdmin.ajax_url,
                data: {
                    action: "hge_delete_team",
                    id: teamId,
                    nonce: hgeAdmin.nonce,
                },
                success: function (response) {
                    if (response.success) {
                        row.fadeOut(300, function () {
                            $(this).remove();
                        });
                    } else {
                        alert(hgeAdmin.strings.error);
                    }
                },
            });
        }
    }

    function resetTeamForm() {
        $("#hge-team-form")[0].reset();
        $("#hge-team-id").val(0);
    }

    // Player Functions
    function savePlayer() {
        const form = $("#hge-player-form");
        const data = form.serialize() + "&action=hge_save_player&nonce=" + hgeAdmin.nonce;

        $.ajax({
            type: "POST",
            url: hgeAdmin.ajax_url,
            data: data,
            success: function (response) {
                if (response.success) {
                    resetPlayerForm();
                    location.reload();
                } else {
                    alert(response.data || hgeAdmin.strings.error);
                }
            },
            error: function () {
                alert(hgeAdmin.strings.error);
            },
        });
    }

    function editPlayer(playerId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_player&id=" + playerId,
            dataType: "json",
            success: function (response) {
                if (response.success) {
                    const player = response.data;
                    $("#hge-player-id").val(player.id);
                    $("#hge-player-name").val(player.name);
                    $("#hge-player-number").val(player.number);
                    $("#hge-player-position").val(player.position);
                    $("#hge-player-team").val(player.team_id);
                    $("#hge-player-goalie").prop("checked", player.is_goalie == 1);
                    document.getElementById("hge-player-form-container").scrollIntoView();
                } else {
                    alert(hgeAdmin.strings.error);
                }
            },
        });
    }

    function deletePlayer(playerId, row) {
        if (confirm(hgeAdmin.strings.confirm_delete)) {
            $.ajax({
                type: "POST",
                url: hgeAdmin.ajax_url,
                data: {
                    action: "hge_delete_player",
                    id: playerId,
                    nonce: hgeAdmin.nonce,
                },
                success: function (response) {
                    if (response.success) {
                        row.fadeOut(300, function () {
                            $(this).remove();
                        });
                    } else {
                        alert(hgeAdmin.strings.error);
                    }
                },
            });
        }
    }

    function resetPlayerForm() {
        $("#hge-player-form")[0].reset();
        $("#hge-player-id").val(0);
    }

    // Game Functions
    function saveGame() {
        const form = $("#hge-game-form");
        const data = form.serialize() + "&action=hge_save_game&nonce=" + hgeAdmin.nonce;

        $.ajax({
            type: "POST",
            url: hgeAdmin.ajax_url,
            data: data,
            success: function (response) {
                if (response.success) {
                    resetGameForm();
                    location.reload();
                } else {
                    alert(response.data || hgeAdmin.strings.error);
                }
            },
            error: function () {
                alert(hgeAdmin.strings.error);
            },
        });
    }

    function editGame(gameId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_game&id=" + gameId,
            dataType: "json",
            success: function (response) {
                if (response.success) {
                    const game = response.data;
                    $("#hge-game-id").val(game.id);
                    $("#hge-game-season").val(game.season);
                    $("#hge-game-date").val(game.game_date);
                    $("#hge-game-home-team").val(game.home_team_id);
                    $("#hge-game-away-team").val(game.away_team_id);
                    $("#hge-game-opponent").val(game.opponent);
                    $("#hge-game-location").val(game.location);
                    $("#hge-game-attendance").val(game.attendance);
                    $("#hge-game-head-referee").val(game.head_referee);
                    $("#hge-game-home-score").val(game.home_score);
                    $("#hge-game-away-score").val(game.away_score);
                    
                    // Populate shot statistics
                    $('input[name="home_shots_p1"]').val(game.home_shots_p1 || "");
                    $('input[name="home_shots_p2"]').val(game.home_shots_p2 || "");
                    $('input[name="home_shots_p3"]').val(game.home_shots_p3 || "");
                    $('input[name="home_shots_ot"]').val(game.home_shots_ot || "");
                    $('input[name="home_shots_ps"]').val(game.home_shots_ps || "");
                    $('input[name="away_shots_p1"]').val(game.away_shots_p1 || "");
                    $('input[name="away_shots_p2"]').val(game.away_shots_p2 || "");
                    $('input[name="away_shots_p3"]').val(game.away_shots_p3 || "");
                    $('input[name="away_shots_ot"]').val(game.away_shots_ot || "");
                    $('input[name="away_shots_ps"]').val(game.away_shots_ps || "");
                    
                    // Populate goal statistics
                    $('input[name="home_goals_p1"]').val(game.home_goals_p1 || "");
                    $('input[name="home_goals_p2"]').val(game.home_goals_p2 || "");
                    $('input[name="home_goals_p3"]').val(game.home_goals_p3 || "");
                    $('input[name="home_goals_ot"]').val(game.home_goals_ot || "");
                    $('input[name="home_goals_ps"]').val(game.home_goals_ps || "");
                    $('input[name="away_goals_p1"]').val(game.away_goals_p1 || "");
                    $('input[name="away_goals_p2"]').val(game.away_goals_p2 || "");
                    $('input[name="away_goals_p3"]').val(game.away_goals_p3 || "");
                    $('input[name="away_goals_ot"]').val(game.away_goals_ot || "");
                    $('input[name="away_goals_ps"]').val(game.away_goals_ps || "");
                    
                    $("#hge-game-notes").val(game.notes);
                    document.getElementById("hge-game-form-container").scrollIntoView();
                } else {
                    alert(hgeAdmin.strings.error);
                }
            },
        });
    }

    function deleteGame(gameId, row) {
        if (confirm(hgeAdmin.strings.confirm_delete)) {
            $.ajax({
                type: "POST",
                url: hgeAdmin.ajax_url,
                data: {
                    action: "hge_delete_game",
                    id: gameId,
                    nonce: hgeAdmin.nonce,
                },
                success: function (response) {
                    if (response.success) {
                        row.fadeOut(300, function () {
                            $(this).remove();
                        });
                    } else {
                        alert(hgeAdmin.strings.error);
                    }
                },
            });
        }
    }

    function resetGameForm() {
        $("#hge-game-form")[0].reset();
        $("#hge-game-id").val(0);
    }

    // Event Functions
    function openEventsModal(gameId) {
        console.log("openEventsModal called with gameId: ", gameId);
        $("#hge-event-game-id").val(gameId);
        resetEventForm();
        $("#hge-events-modal").show();
        loadGameEvents(gameId);
        loadGameDetails(gameId);
        filterPlayersByTeams(gameId);
    }

    function closeEventsModal() {
        $("#hge-events-modal").hide();
        resetEventForm();
    }

    function loadGameDetails(gameId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_game&id=" + gameId,
            dataType: "json",
            success: function (response) {
                console.log("loadGameDetails response: ", response);
                if (response.success) {
                    const game = response.data;
                    console.log("Game data: ", game);
                    console.log("Home team name: ", game.home_team_name);
                    console.log("Away team name: ", game.away_team_name);
                    const homeTeam = game.home_team_name || 'Home Team';
                    const awayTeam = game.away_team_name || 'Away Team';
                    const title = game.game_date + " " + homeTeam + " vs " + awayTeam;
                    console.log("Setting title to: ", title);
                    $("#hge-events-modal-title").text(title);
                    
                    // Store team IDs for score calculation
                    $("#hge-events-modal").data("home-team-id", game.home_team_id);
                    $("#hge-events-modal").data("away-team-id", game.away_team_id);
                } else {
                    console.log("Response was not successful");
                }
            },
            error: function(xhr, status, error) {
                console.log("AJAX error: ", error);
                console.log("Response: ", xhr.responseText);
            }
        });
    }

    function filterPlayersByTeams(gameId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_game&id=" + gameId,
            dataType: "json",
            success: function (response) {
                if (response.success) {
                    const game = response.data;
                    const homeTeamId = String(game.home_team_id);
                    const awayTeamId = String(game.away_team_id);

                    console.log("Filtering players for teams:", homeTeamId, awayTeamId);

                    // Filter player select
                    const playerSelect = $("#hge-event-player");
                    playerSelect.find("option").each(function () {
                        const option = $(this);
                        const playerId = option.val();
                        
                        // Keep the empty option always visible
                        if (!playerId) {
                            option.show();
                            return;
                        }

                        // Get the player's team from data attribute
                        const playerTeamId = String(option.data("team-id"));
                        console.log("Player", playerId, "has team", playerTeamId);
                        
                        if (playerTeamId === homeTeamId || playerTeamId === awayTeamId) {
                            option.show();
                            console.log("Showing player", playerId);
                        } else {
                            option.hide();
                            console.log("Hiding player", playerId);
                        }
                    });

                    // Filter assists select
                    const assistSelect = $("#hge-event-assists");
                    assistSelect.find("option").each(function () {
                        const option = $(this);
                        const playerId = option.val();
                        
                        // Keep the empty option always visible
                        if (!playerId) {
                            option.show();
                            return;
                        }

                        // Get the player's team from data attribute
                        const playerTeamId = String(option.data("team-id"));
                        
                        if (playerTeamId === homeTeamId || playerTeamId === awayTeamId) {
                            option.show();
                        } else {
                            option.hide();
                        }
                    });
                }
            }
        });
    }

    function loadGameEvents(gameId) {
        const homeTeamId = $("#hge-events-modal").data("home-team-id");
        const awayTeamId = $("#hge-events-modal").data("away-team-id");

        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_game_events&id=" + gameId,
            dataType: "json",
            success: function (response) {
                if (response.success && response.data) {
                    const events = response.data;
                    let html = '<div class="hge-events-accordion">';
                    
                    // Group assists by their parent goal event
                    const assistsByGoal = {};
                    
                    events.forEach(function (event) {
                        if (event.event_type === 'assist' && event.parent_event_id) {
                            if (!assistsByGoal[event.parent_event_id]) {
                                assistsByGoal[event.parent_event_id] = [];
                            }
                            assistsByGoal[event.parent_event_id].push(event.name);
                        }
                    });
                    
                    let runningHomeScore = 0;
                    let runningAwayScore = 0;

                    // Display only main events (goals, penalties, etc) - assists will be shown as part of goal
                    events.forEach(function (event) {
                        // Skip assist events as they'll be shown with the goal
                        if (event.event_type === 'assist') {
                            return;
                        }
                        
                        // Convert seconds to mm:ss format
                        let timeDisplay = "0:00";
                        if (event.event_time) {
                            const totalSeconds = parseInt(event.event_time, 10);
                            // Always treat as seconds
                            const minutes = Math.floor(totalSeconds / 60);
                            const seconds = totalSeconds % 60;
                            timeDisplay = minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
                        }
                        
                        let scoreDisplay = "";
                        if (event.event_type === 'goal') {
                            if (event.player_team_id == homeTeamId) {
                                runningHomeScore++;
                            } else if (event.player_team_id == awayTeamId) {
                                runningAwayScore++;
                            }
                            scoreDisplay = runningHomeScore + "-" + runningAwayScore + " ";
                        }

                        let eventTypeLabel = hgeAdmin.eventTypes[event.event_type] || event.event_type.charAt(0).toUpperCase() + event.event_type.slice(1);
                        let headerText = "P" + event.period + " " + timeDisplay + " - " + eventTypeLabel;
                        
                        if (event.event_type === 'goal') {
                            headerText = scoreDisplay + headerText;
                        }

                        if (event.name) {
                            headerText += " (" + event.name + ")";
                        }
                        
                        html += '<div class="hge-accordion-item">';
                        html += '<button class="hge-accordion-header" data-event-id="' + event.id + '">';
                        html += headerText;
                        html += '<span class="hge-accordion-toggle">▼</span>';
                        html += '</button>';
                        html += '<div class="hge-accordion-content">';
                        html += '<div class="hge-event-details-content">';
                        html += '<p><strong>Period:</strong> ' + event.period + '</p>';
                        html += '<p><strong>Time:</strong> ' + timeDisplay + '</p>';
                        html += '<p><strong>Type:</strong> ' + eventTypeLabel + '</p>';
                        
                        if (event.name) {
                            html += '<p><strong>Player:</strong> ' + event.name;
                            if (event.number) {
                                html += ' #' + event.number;
                            }
                            html += '</p>';
                        }
                        
                        if (event.event_type === 'goal' && assistsByGoal[event.id] && assistsByGoal[event.id].length > 0) {
                            html += '<p><strong>Assists:</strong> ' + assistsByGoal[event.id].join(", ") + '</p>';
                        }
                        
                        if (event.description) {
                            html += '<p><strong>Description:</strong> ' + event.description + '</p>';
                        }
                        
                        html += '</div>';
                        html += '<div class="hge-event-actions">';
                        html += '<button class="button hge-edit-single-event" data-event-id="' + event.id + '">Edit</button>';
                        html += '<button class="button hge-delete-single-event" data-event-id="' + event.id + '">Delete</button>';
                        html += '</div>';
                        html += '</div>';
                        html += '</div>';
                    });
                    html += '</div>';
                    $("#hge-events-list").html(html);
                    
                    // Accordion toggle functionality
                    $(".hge-accordion-header").on("click", function () {
                        const $header = $(this);
                        const $content = $header.next(".hge-accordion-content");
                        const isActive = $header.hasClass("active");
                        
                        if (isActive) {
                            $header.removeClass("active");
                            $content.removeClass("active");
                        } else {
                            $header.addClass("active");
                            $content.addClass("active");
                        }
                    });
                    
                    $(".hge-edit-single-event").on("click", function (e) {
                        e.stopPropagation();
                        editSingleEvent($(this).data("event-id"), gameId);
                    });

                    $(".hge-delete-single-event").on("click", function (e) {
                        e.stopPropagation();
                        deleteSingleEvent($(this).data("event-id"), gameId);
                    });
                } else {
                    $("#hge-events-list").html(
                        "<p>No events yet.</p>"
                    );
                }
            },
        });
    }

    // Save event function
    function saveEvent() {
        const form = $("#hge-event-form");
        let formData = new FormData(form[0]);
        const gameId = $("#hge-event-game-id").val();
        
        // Convert mm:ss time format to seconds
        const timeInput = $("#hge-event-time").val();
        if (timeInput) {
            const timeParts = timeInput.split(':');
            if (timeParts.length === 2) {
                const minutes = parseInt(timeParts[0], 10);
                const seconds = parseInt(timeParts[1], 10);
                const totalSeconds = minutes * 60 + seconds;
                formData.set('event_time', totalSeconds);
            } else {
                // If just a number, assume it's minutes
                formData.set('event_time', parseInt(timeInput, 10) * 60);
            }
        }
        
        formData.append('action', 'hge_save_event');
        formData.append('nonce', hgeAdmin.nonce);

        $.ajax({
            type: "POST",
            url: hgeAdmin.ajax_url,
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                if (response.success) {
                    resetEventForm();
                    $("#hge-event-game-id").val(gameId); // Restore game ID after reset
                    loadGameEvents(gameId);
                } else {
                    alert(response.data || hgeAdmin.strings.error);
                }
            },
            error: function () {
                alert(hgeAdmin.strings.error);
            },
        });
    }

    function editSingleEvent(eventId, gameId) {
        $.ajax({
            type: "GET",
            url: hgeAdmin.ajax_url + "?action=hge_get_event&id=" + eventId,
            dataType: "json",
            success: function (response) {
                if (response.success) {
                    const event = response.data;
                    $("#hge-event-id").val(event.id);
                    $("#hge-event-game-id").val(gameId);
                    $("#hge-event-type").val(event.event_type).trigger('change'); // Trigger change to show/hide assists
                    $("#hge-event-player").val(event.player_id);
                    $("#hge-event-period").val(event.period);
                    
                    // Convert seconds back to mm:ss format for display
                    let timeDisplay = "";
                    if (event.event_time) {
                        const totalSeconds = parseInt(event.event_time, 10);
                        const minutes = Math.floor(totalSeconds / 60);
                        const seconds = totalSeconds % 60;
                        timeDisplay = minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
                    }
                    $("#hge-event-time").val(timeDisplay);
                    $("#hge-event-description").val(event.description);
                    
                    // Scroll to form
                    document.querySelector(".hge-modal-content").scrollTop = 0;
                } else {
                    alert(hgeAdmin.strings.error);
                }
            },
            error: function () {
                alert(hgeAdmin.strings.error);
            },
        });
    }

    function deleteSingleEvent(eventId, gameId) {
        if (confirm(hgeAdmin.strings.confirm_delete)) {
            $.ajax({
                type: "POST",
                url: hgeAdmin.ajax_url,
                data: {
                    action: "hge_delete_event",
                    id: eventId,
                    nonce: hgeAdmin.nonce,
                },
                success: function (response) {
                    if (!response.success) {
                        alert(response.data || hgeAdmin.strings.error);
                    }
                    loadGameEvents(gameId);
                },
                error: function () {
                    alert(hgeAdmin.strings.error);
                },
            });
        }
    }

    function resetEventForm() {
        $("#hge-event-form")[0].reset();
        $("#hge-event-id").val(0);
        $("#hge-assists-row").css("display", "none");
        $("#hge-event-assists").val(null);
        $("#hge-event-type").val("");
    }
})(jQuery);
