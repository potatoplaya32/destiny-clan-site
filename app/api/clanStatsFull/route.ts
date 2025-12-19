// app/api/clanStatsFull/route.ts
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
const totalsPath = path.join(process.cwd(), "totals.json");


// Example static member list; replace with your Bungie API fetch if needed
const members = [
  { name: "Gnossienne", id: "4611686018430153775", membershipType: 1 },
  { name: "Stormz3D", id: "4611686018491761713", membershipType: 3 },
  { name: "It's Bacon Time", id: "4611686018441596085", membershipType: 1 },
  { name: "Potato!P_laya", id: "4611686018456876304", membershipType: 2 },
  { name: "CrustyTubeSock", id: "4611686018469852776", membershipType: 1 },
  { name: "Drastic_Glue69", id: "4611686018554486295", membershipType: 2 },
  { name: "Tyzacted", id: "4611686018493387478", membershipType: 1 },
  { name: "MCB Mary", id: "4611686018537240686", membershipType: 3 },
  { name: "Nonstopspade5", id: "4611686018490839317", membershipType: 3 },
  { name: "SouL", id: "4611686018452470736", membershipType: 1 },
  { name: "WarmMilk", id: "4611686018466116836", membershipType: 1 },
  { name: "XxCartMaxxerxX", id: "4611686018469237571", membershipType: 1 },
  { name: "EdgyMantella359", id: "4611686018513014192", membershipType: 3 },
  { name: "CaloricCape885", id: "4611686018441276095", membershipType: 1 },
];
function getPlatform(membershipType: number) {
  if (membershipType === 1) return "ps";
  if (membershipType === 2) return "xb";
  return "pc";
}

// Path to totals.json


export async function GET() {
  // Load current totals
  const totalsRaw = fs.readFileSync(totalsPath, "utf-8");
  const totals = JSON.parse(totalsRaw);

  const clanMembers = members.map((m) => {
    const platform = getPlatform(m.membershipType);

    return {
      name: m.name,
      raidReportUrl: `https://raid.report/${platform}/${m.id}`,
      dungeonReportUrl: `https://dungeon.report/${platform}/${m.id}`,
      mostRaidClears: totals[m.id]?.raid || 0,
      mostDungeonClears: totals[m.id]?.dungeon || 0
    };
  });

  // Find top members
  const topRaidMember = clanMembers.reduce((prev, curr) =>
    curr.mostRaidClears > prev.mostRaidClears ? curr : prev
  );
  const topDungeonMember = clanMembers.reduce((prev, curr) =>
    curr.mostDungeonClears > prev.mostDungeonClears ? curr : prev
  );

  return NextResponse.json({
    members: clanMembers,
    topRaidMember,
    topDungeonMember
  });
}