// /pages/api/fixtures.js
// Vercel serverless function — proxiet requests naar API-Football
// Zo staat je API key nooit in de browser (veilig)

export default async function handler(req, res) {
  const { leagueId, season, date, status } = req.query;

  const params = new URLSearchParams();
  if (leagueId) params.set("league", leagueId);
  if (season)   params.set("season", season);
  if (date)     params.set("date", date);
  if (status)   params.set("status", status);

  try {
    const response = await fetch(
      `https://v3.football.api-sports.io/fixtures?${params.toString()}`,
      {
        headers: {
          "x-apisports-key": process.env.API_FOOTBALL_KEY,
        },
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({ error: `API fout: ${response.status}` });
    }

    const data = await response.json();

    // Cache 5 minuten (300s) — bespaart API requests
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=60");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
