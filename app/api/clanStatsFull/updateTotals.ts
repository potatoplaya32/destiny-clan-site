import fs from "fs";
import path from "path";

// Replace these with your clan members and their membershipType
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

// Path to totals.json
const totalsPath = path.join(process.cwd(), "totals.json");

// Load current totals
let totals: Record<string, { raid: number; dungeon: number }> = {};
if (fs.existsSync(totalsPath)) {
  totals = JSON.parse(fs.readFileSync(totalsPath, "utf-8"));
}

// Helper to get platform
function getPlatform(membershipType: number) {
  if (membershipType === 1) return "PlayStation";
  if (membershipType === 2) return "Xbox";
  return "Steam"; // or "PC"
}

// Fetch recent activities from Bungie API
async function fetchActivities(membershipId: string, membershipType: number) {
  const url = `https://www.bungie.net/Platform/Destiny2/${membershipType}/Account/${membershipId}/Character/0/Stats/Activities/?count=100`; // character 0 = all characters combined sometimes you need to loop over them
  const res = await fetch(url, {
    headers: {
      "X-API-Key": process.env.BUNGIE_API_KEY || ""
    }
  });
  if (!res.ok) {
    console.error(`Failed to fetch activities for ${membershipId}: ${res.status}`);
    return [];
  }
  const data = await res.json();
  return data.Response?.activities || [];
}

// Check if activity is a raid or dungeon
function isRaidOrDungeon(activity: any) {
  const raidHashes = [
  3841191275, // Crota's End
  2409240280, // Vault of Glass
  3402345769, // King’s Fall
  3400992985, // Last Wish
  2486955999, // Garden of Salvation
  3445713068, // Deep Stone Crypt
  2932776274, // Vow of the Disciple
  2509806002, // Root of Nightmares
  2018305185, // Salvation’s Edge
  ];
  const dungeonHashes = [ 
  2523233120, // Pit of Heresy
  3353852574, // Shattered Throne
  2170941043, // Prophecy Dungeon
  2273000326, // Grasp of Avarice
  1704954774, // Duality
  3951483042, // Spire of the Watcher
  3308701007, // Warlord’s Ruin
  4271234379, // Ghosts of the Deep
  1453825554, // Equilibrium Dungeon
  ];

  if (!activity || !activity.activityHash) return null;
  if (raidHashes.includes(activity.activityHash)) return "raid";
  if (dungeonHashes.includes(activity.activityHash)) return "dungeon";
  return null;
}

async function main() {
  for (const member of members) {
    const activities = await fetchActivities(member.id, member.membershipType);
    if (!activities) continue;

    let raidCount = 0;
    let dungeonCount = 0;

    for (const act of activities) {
      if (!act.completed) continue;
      const type = isRaidOrDungeon(act);
      if (type === "raid") raidCount++;
      if (type === "dungeon") dungeonCount++;
    }

    // Update totals
    totals[member.id] = {
      raid: raidCount,
      dungeon: dungeonCount
    };
  }

  // Save updated totals
  fs.writeFileSync(totalsPath, JSON.stringify(totals, null, 2));
  console.log("Updated totals.json successfully!");
}

main();
