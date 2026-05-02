import { useMemo } from "react";
import Layout from "@/components/Layout";
import StatCard from "@/components/StatCard";
import { crimeData } from "@/data/crimeData";
import { runKMeans, CLUSTER_COLORS } from "@/data/kmeans";
import { Shield, AlertTriangle, Users, TrendingDown } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

export default function Index() {
  const latestYear = 2023;
  const prevYear = 2022;
  const latest = useMemo(() => crimeData.filter(r => r.year === latestYear), []);
  const prev = useMemo(() => crimeData.filter(r => r.year === prevYear), []);

  const totalViolent = latest.reduce((s, r) => s + r.violentCrime, 0);
  const prevViolent = prev.reduce((s, r) => s + r.violentCrime, 0);
  const violentChange = ((totalViolent - prevViolent) / prevViolent * 100).toFixed(1);

  const totalTheft = latest.reduce((s, r) => s + r.theft, 0);
  const totalPop = latest.reduce((s, r) => s + r.population, 0);

  const clusterResult = useMemo(() => runKMeans(latest, 4), [latest]);

  const trendData = useMemo(() => {
    const years = [2018, 2019, 2020, 2021, 2022, 2023];
    return years.map(y => {
      const yearData = crimeData.filter(r => r.year === y);
      return {
        year: y.toString(),
        violent: yearData.reduce((s, r) => s + r.violentCrime, 0),
        property: yearData.reduce((s, r) => s + r.burglary + r.theft, 0),
      };
    });
  }, []);

  const topCities = useMemo(() =>
    [...latest]
      .sort((a, b) => (b.violentCrime / b.population) - (a.violentCrime / a.population))
      .slice(0, 10)
      .map(r => ({
        city: r.city,
        rate: Math.round(r.violentCrime / r.population * 100000),
      })),
    [latest]
  );

  const clusterPieData = clusterResult.clusterSummaries.map(s => ({
    name: s.riskLevel,
    value: s.size,
  }));

  return (
    <Layout>
      <div className="mb-8 animate-slide-up">
        <h1 className="text-3xl font-bold gradient-text">Detective 2.0 — Dashboard</h1>
        <p className="text-muted-foreground mt-1">Analysis across {latest.length} cities • {latestYear} data with K-Means clustering</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Violent Crimes" value={totalViolent.toLocaleString()} change={`${+violentChange > 0 ? "+" : ""}${violentChange}%`} icon={AlertTriangle} variant="destructive" />
        <StatCard title="Property Crimes" value={totalTheft.toLocaleString()} icon={Shield} variant="warning" />
        <StatCard title="Total Population" value={`${(totalPop / 1e6).toFixed(1)}M`} icon={Users} />
        <StatCard title="Clusters Identified" value={clusterResult.k} icon={TrendingDown} variant="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Crime Trend (2018–2023)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis dataKey="year" stroke="hsl(215,15%,55%)" fontSize={12} />
              <YAxis stroke="hsl(215,15%,55%)" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="violent" stroke="hsl(0,70%,50%)" strokeWidth={2} name="Violent" dot={false} />
              <Line type="monotone" dataKey="property" stroke="hsl(40,90%,55%)" strokeWidth={2} name="Property" dot={false} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Top 10 Cities by Crime Rate</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topCities} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis type="number" stroke="hsl(215,15%,55%)" fontSize={12} />
              <YAxis dataKey="city" type="category" stroke="hsl(215,15%,55%)" fontSize={11} width={90} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
              <Bar dataKey="rate" fill="hsl(190,90%,50%)" radius={[0, 4, 4, 0]} name="Per 100k" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Cluster Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={clusterPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {clusterPieData.map((_, i) => (
                  <Cell key={i} fill={CLUSTER_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Cluster Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            {clusterResult.clusterSummaries.map((s) => (
              <div key={s.cluster} className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[s.cluster] }} />
                  <span className="font-medium text-sm">{s.riskLevel}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{s.size} records</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Avg violent crime: {Math.round(s.avgViolentCrime).toLocaleString()} •{" "}
                  Cities: {s.cities.slice(0, 4).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
