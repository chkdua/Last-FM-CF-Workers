export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    // =====================
    // INDEX / API GUIDE
    // =====================
    if (path === "/") {
      const html = `
      <h2>Last.fm Audio API</h2>
      <p>Available endpoints:</p>
      <h3>/audio</h3>
      <pre>/audio?q=numb&artist=linkin park&limit=30</pre>
      <p>Return track info + Deezer MP3 preview</p>
      <h3>/search</h3>
      <pre>/search?type=track&q=numb&limit=30&page=1</pre>
      <p>type = track | album | artist</p>
      <h3>Example</h3>
      <pre>
      /audio?q=numb&artist=linkin park&limit=30
      /search?type=album&q=meteora&limit=30&page=1
      </pre>
      `;
      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });
    }

    // =====================
    // AUDIO ENDPOINT
    // =====================
    if (path === "/audio") {
      const q = url.searchParams.get("q");
      const limit = Math.min(parseInt(url.searchParams.get("limit")) || 5, 25);

      if (!q) {
        return new Response("Missing q", { status: 400 });
      }

      const res = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=${limit}`);
      const data = await res.json();

      const results = (data.data || []).map(t => ({
        title: t.title,
        artist: t.artist.name,
        album: t.album.title,
        cover: t.album.cover_medium,
        preview_mp3: t.preview,
        deezer_url: t.link
      }));

      return Response.json({
        query: q,
        total: results.length,
        results
      });
    }

    // =====================
    // SEARCH ENDPOINT (Last.fm)
    // =====================
    if (path === "/search") {
      const type = url.searchParams.get("type");
      const query = url.searchParams.get("q");
      const limit = Math.min(parseInt(url.searchParams.get("limit")) || 10, 25);
      const page = parseInt(url.searchParams.get("page")) || 1;
      if (!type || !query) {
        return new Response("Missing type or q", { status: 400 });
      }

  // ================= TRACK (Last.fm + Deezer cover)
    if (type === "track") {
      const lastfmUrl = `https://ws.audioscrobbler.com/2.0/?method=track.search&track=${encodeURIComponent(query)}&api_key=${env.KEY}&format=json&limit=${limit}&page=${page}`;
      const res = await fetch(lastfmUrl);
      const data = await res.json();
      const tracks = data.results?.trackmatches?.track || [];
      // total asli dari Last.fm
      const totalResults = parseInt(data.results?.["opensearch:totalResults"] || 0);
      const totalPages = Math.ceil(totalResults / limit);
      return Response.json({
        type,
        query,
        page,
        limit,
        total_results: totalResults,
        total_pages: totalPages,
        results: tracks.map(t => ({
          title: t.name,
          artist: t.artist,
          url: t.url
        }))
      });
    }

  // ================= ALBUM (Last.fm sudah ada image)
  if (type === "album") {
    const apiUrl = `https://ws.audioscrobbler.com/2.0/?method=album.search&album=${encodeURIComponent(query)}&api_key=${env.KEY}&format=json&limit=${limit}&page=${page}`;
    const res = await fetch(apiUrl);
    const data = await res.json();
    const albums = data.results?.albummatches?.album || [];
    const results = albums.map(a => ({
      name: a.name,
      artist: a.artist,
      image: a.image?.pop()?.["#text"] || "",
      url: a.url
    }));
    return Response.json({
      type,
      query,
      page,
      limit,
      total: results.length,
      results
    });
  }

  // ================= ARTIST
  if (type === "artist") {
    const apiUrl = `https://ws.audioscrobbler.com/2.0/?method=artist.search&artist=${encodeURIComponent(query)}&api_key=${env.KEY}&format=json&limit=${limit}&page=${page}`;
    const res = await fetch(apiUrl);
    const data = await res.json();
    const artists = data.results?.artistmatches?.artist || [];
    const results = artists.map(a => ({
      name: a.name,
      image: a.image?.pop()?.["#text"] || "",
      url: a.url
    }));
    return Response.json({
      type,
      query,
      page,
      limit,
      total: results.length,
      results
    });
  }
  return new Response("Invalid type", { status: 400 });
}
    return new Response("Endpoint not found", { status: 404 });
  }
};
