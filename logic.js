/* Trailo — pure game logic (no DOM). Testable in Node and in the browser.
   Item state: { id, found: bool, photo: string|null (data URL), foundAt: ms|null }
   Vote state per item id: { yes: number, no: number } — one vote per device,
   tap again to change. Disputed flag lives on the item: { disputed: bool }.

   Acceptance rule (shown in the UI):
   - Not found            -> "not-found"
   - No votes yet: photo -> "accepted" (photo is the evidence);
     no photo -> "pending" (needs a group vote);
     disputed with no votes -> "pending" (the dispute must be resolved)
   - With votes: yes > no -> "accepted"; no > yes -> "rejected";
     tie -> accepted if it has a photo, rejected otherwise */
(function (root) {
  function itemStatus(item, vote) {
    if (!item || !item.found) return "not-found";
    var yes = vote ? (vote.yes || 0) : 0;
    var no = vote ? (vote.no || 0) : 0;
    if (yes === 0 && no === 0) {
      if (item.disputed) return "pending";
      return item.photo ? "accepted" : "pending";
    }
    if (yes > no) return "accepted";
    if (no > yes) return "rejected";
    return item.photo ? "accepted" : "rejected"; // tie: photo decides
  }

  function teamScore(teamItems, votes) {
    var n = 0;
    teamItems.forEach(function (it) {
      if (itemStatus(it, votes ? votes[it.id] : null) === "accepted") n++;
    });
    return n;
  }

  function teamDisputes(teamItems) {
    var n = 0;
    teamItems.forEach(function (it) { if (it.disputed) n++; });
    return n;
  }

  function lastFoundAt(teamItems) {
    var t = null;
    teamItems.forEach(function (it) {
      if (it.found && it.foundAt != null && (t === null || it.foundAt < t)) t = it.foundAt;
    });
    // earliest completion = the time the LAST item was found
    var last = null;
    teamItems.forEach(function (it) {
      if (it.found && it.foundAt != null && (last === null || it.foundAt > last)) last = it.foundAt;
    });
    return last;
  }

  // Ranking: most accepted items wins; tie -> earliest last-find wins;
  // then fewest disputes; then team order (stable).
  function rankTeams(teams, votes) {
    var rows = teams.map(function (team, idx) {
      return {
        team: team,
        score: teamScore(team.items, votes),
        disputes: teamDisputes(team.items),
        lastFind: lastFoundAt(team.items),
        index: idx
      };
    });
    rows.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      var la = a.lastFind, lb = b.lastFind;
      if (la !== null && lb !== null && la !== lb) return la - lb;
      if (la !== null && lb === null) return -1;
      if (la === null && lb !== null) return 1;
      if (a.disputes !== b.disputes) return a.disputes - b.disputes;
      return a.index - b.index;
    });
    return rows;
  }

  // Pending items that still need a group decision (for the vote board).
  function pendingItems(teamItems, votes) {
    return teamItems.filter(function (it) {
      return itemStatus(it, votes ? votes[it.id] : null) === "pending";
    });
  }

  // Digital zoom: the visible window is the centre 1/zoom of the frame.
  // Returns the source rectangle to draw so the saved photo matches the
  // zoomed preview. zoom <= 1 means the whole frame (no crop).
  function zoomCropRect(w, h, zoom) {
    if (!zoom || zoom <= 1) return { sx: 0, sy: 0, sw: w, sh: h };
    var sw = Math.max(1, Math.round(w / zoom));
    var sh = Math.max(1, Math.round(h / zoom));
    return {
      sx: Math.round((w - sw) / 2),
      sy: Math.round((h - sh) / 2),
      sw: sw,
      sh: sh
    };
  }

  var api = {
    itemStatus: itemStatus,
    teamScore: teamScore,
    teamDisputes: teamDisputes,
    rankTeams: rankTeams,
    pendingItems: pendingItems,
    zoomCropRect: zoomCropRect
  };
  root.TRAILO_LOGIC = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
