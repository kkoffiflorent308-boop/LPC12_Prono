
export default async (req) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers
    });
  }

  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return new Response(JSON.stringify({
      error: "La clé API_FOOTBALL_KEY est introuvable."
    }), {
      status: 500,
      headers
    });
  }

  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Abidjan",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());

    const date = `${parts.find(p => p.type === "year").value}-${parts.find(p => p.type === "month").value}-${parts.find(p => p.type === "day").value}`;

    
const requestUrl = new URL(req.url);
const teamId = requestUrl.searchParams.get("team");

const url = new URL("https://v3.football.api-sports.io/fixtures");

if (teamId && /^\d+$/.test(teamId)) {
  url.searchParams.set("team", teamId);
  url.searchParams.set("last", "5");
} else {
  url.searchParams.set("date", date);
  url.searchParams.set("timezone", "Africa/Abidjan");
}


    const response = await fetch(url, {
      headers: {
        "x-apisports-key": apiKey
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return new Response(JSON.stringify({
        error: "Erreur API-Football",
        details: data
      }), {
        status: response.status,
        headers
      });
    }

    
const matches = (data.response || []).map(item => ({
  id: item.fixture.id,
  date: item.fixture.date,
  status: item.fixture.status.short,
  elapsed: item.fixture.status.elapsed,
  league: item.league.name,
  country: item.league.country,

  homeId: item.teams.home.id,
  home: item.teams.home.name,
  homeLogo: item.teams.home.logo,

  awayId: item.teams.away.id,
  away: item.teams.away.name,
  awayLogo: item.teams.away.logo,

  homeGoals: item.goals.home,
  awayGoals: item.goals.away
}));


    return new Response(JSON.stringify({
      success: true,
      date,
      results: matches.length,
      matches
    }), {
      status: 200,
      headers
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: "Impossible de récupérer les matchs.",
      details: error.message
    }), {
      status: 500,
      headers
    });
  }
};
      
