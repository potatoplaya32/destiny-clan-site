"use client"; // React hooks need this

import { useEffect, useState } from "react";

type Member = {
  name: string;
  raidReportUrl: string;
  dungeonReportUrl: string;
  mostRaidClears: number;
  mostDungeonClears: number;
};

type ClanData = {
  members: Member[];
  topRaidMember: Member;
  topDungeonMember: Member;
};

export default function Home() {
  const [data, setData] = useState<ClanData | null>(null);
  const [totalClears, setTotalClears] = useState({ raid: 0, dungeon: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/clanStatsFull");
        const json = await res.json();
        setData(json);

         let raidTotal = 0;
        let dungeonTotal = 0;

        Object.values(json).forEach((m: any) => {
          raidTotal += Number(m.raid) || 0;
          dungeonTotal += Number(m.dungeon) || 0;
        });
        setTotalClears({ raid: raidTotal, dungeon: dungeonTotal });
      } catch (err) {
        console.error("Failed to fetch clan stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading)
    return (
      <main className="flex items-center justify-center min-h-screen">
        <p className="text-white text-lg">Loading clan stats...</p>
      </main>
    );
  if (!data)
    return (
      <main className="flex items-center justify-center min-h-screen">
        <p className="text-red-500 text-lg">Error loading data.</p>
      </main>
    );

  return (
    <main className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-4xl font-bold mb-8 text-center">The Fried Guys</h1>


      {/* Top Members */}
      <section className="mb-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">Top Members</h2>
        <p className="mb-2">
          Most Raid Clears: {data.topRaidMember.name} (
          {data.topRaidMember.mostRaidClears} clears)
        </p>
        <p>
          Most Dungeon Clears: {data.topDungeonMember.name} (
          {data.topDungeonMember.mostDungeonClears} clears)
        </p>
      </section>

      {/* Members List */}
      <section className="w-full max-w-4xl">
        <h2 className="text-2xl font-semibold mb-6 text-center">Members</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.members.map((member) => (
            <div
              key={member.name}
              className="bg-gray-800 p-4 rounded-lg shadow-lg text-center hover:bg-gray-700 transition"
            >
              <h3 className="font-bold text-xl mb-2">{member.name}</h3>
              <p>
                <a
                  href={member.raidReportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 underline"
                >
                  View Raid Report
                </a>{" "}
                ({member.mostRaidClears} clears)
              </p>
              <p>
                <a
                  href={member.dungeonReportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 underline"
                >
                  View Dungeon Report
                </a>{" "}
                ({member.mostDungeonClears} clears)
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
