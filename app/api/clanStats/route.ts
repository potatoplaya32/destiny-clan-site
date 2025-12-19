import { NextResponse } from 'next/server';

let cachedData: any = null;
let lastFetch = 0;

export async function GET() {
  const now = Date.now();

  // Cache for 6 hours
  if (cachedData && now - lastFetch < 6 * 60 * 60 * 1000) {
    return NextResponse.json(cachedData);
  }

  const apiKey = process.env.BUNGIE_API_KEY;
  const clanId = process.env.CLAN_ID;

  if (!apiKey || !clanId) {
    return NextResponse.json({ error: 'Missing API key or Clan ID' }, { status: 500 });
  }

  // Fetch clan members from Bungie API
  const res = await fetch(
    `https://www.bungie.net/Platform/GroupV2/${clanId}/Members/`,
    {
      headers: { 'X-API-Key': apiKey as string }, // force TypeScript to see it as string
    }
  );

  const data = await res.json();
  const members = data.Response.results;

  const clanData = members.map((member: any) => ({
    name: member.destinyUserInfo.displayName,
    id: member.destinyUserInfo.membershipId,
    membershipType: member.destinyUserInfo.membershipType,
  }));

  cachedData = clanData;
  lastFetch = now
}