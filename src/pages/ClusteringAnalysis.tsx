import { useMemo, useState } from "react";
import Layout from "@/components/Layout";
import { crimeData } from "@/data/crimeData";
import { runKMeans, CLUSTER_COLORS } from "@/data/kmeans";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
} from "recharts";

export default function ClusteringAnalysis() {
  const [k, setK] = useState(4);
  const [year, setYear] = useState("2023");

  const result = useMemo(() => {
    const data = crimeData.filter(r => r.year === parseInt(year));
    return runKMeans(data, k);
  }, [k, year]);

  const scatterData = useMemo(() =>
    result.records.map(r => ({
      x: r.violentCrime / (r.population / 100000),
      y: r.theft / (r.population / 100000),
      city: r.city,
      cluster: r.cluster,
    })),
    [result]
  );

  const radarData = useMemo(() => {
    const metrics = ["Violent Crime", "Murder", "Robbery", "Burglary", "Theft"];
    return metrics.map((metric, i) => {
      const entry: any = { metric };
      result.clusterSummaries.forEach(s => {
        const vals = [s.avgViolentCrime, s.avgViolentCrime * 0.02, s.avgViolentCrime * 0.3, s.avgBurglary, s.avgTheft];
        const maxVal = Math.max(...result.clusterSummaries.map(cs => {
          const v = [cs.avgViolentCrime, cs.avgViolentCrime * 0.02, cs.avgViolentCrime * 0.3, cs.avgBurglary, cs.avgTheft];
          return v[i];
        }));
        entry[s.riskLevel] = maxVal > 0 ? (vals[i] / maxVal) * 100 : 0;
      });
      return entry;
    });
  }, [result]);

  return (
    <Layout>
      <div className="mb-6 animate-slide-up">
        <h1 className="text-3xl font-bold gradient-text">K-Means Clustering Analysis</h1>
        <p className="text-muted-foreground mt-1">Cities grouped by crime patterns using unsupervised learning</p>
      </div>

      <div className="glass-card p-4 mb-6 flex gap-4 items-center flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Clusters (K):</span>
          <Select value={k.toString()} onValueChange={v => setK(parseInt(v))}>
            <SelectTrigger className="w-20 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2, 3, 4, 5, 6].map(n => (
                <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Year:</span>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-28 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2018, 2019, 2020, 2021, 2022, 2023].map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-3 ml-auto">
          {result.clusterSummaries.map(s => (
            <div key={s.cluster} className="flex items-center gap-1.5 text-xs">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[s.cluster % CLUSTER_COLORS.length] }} />
              <span className="text-muted-foreground">{s.riskLevel}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Cluster Scatter Plot</h2>
          <p className="text-xs text-muted-foreground mb-3">Violent Crime Rate vs Theft Rate (per 100k)</p>
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis dataKey="x" name="Violent Crime Rate" stroke="hsl(215,15%,55%)" fontSize={12} />
              <YAxis dataKey="y" name="Theft Rate" stroke="hsl(215,15%,55%)" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }}
                formatter={(value: number) => Math.round(value)}
                labelFormatter={() => ""}
                content={({ payload }) => {
                  if (!payload?.[0]) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="glass-card p-3 text-sm">
                      <p className="font-medium">{d.city}</p>
                      <p className="text-muted-foreground">Violent: {Math.round(d.x)} | Theft: {Math.round(d.y)}</p>
                    </div>
                  );
                }}
              />
              {Array.from({ length: k }, (_, i) => (
                <Scatter
                  key={i}
                  data={scatterData.filter(d => d.cluster === i)}
                  fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
                  name={result.clusterSummaries[i]?.riskLevel || `Cluster ${i}`}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Cluster Radar Profile</h2>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="hsl(220,15%,18%)" />
              <PolarAngleAxis dataKey="metric" stroke="hsl(215,15%,55%)" fontSize={11} />
              <PolarRadiusAxis stroke="hsl(215,15%,55%)" fontSize={10} />
              {result.clusterSummaries.map((s, i) => (
                <Radar key={i} dataKey={s.riskLevel} stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} fillOpacity={0.15} />
              ))}
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {result.clusterSummaries.map(s => (
          <div key={s.cluster} className="glass-card p-5" style={{ borderLeft: `3px solid ${CLUSTER_COLORS[s.cluster % CLUSTER_COLORS.length]}` }}>
            <h3 className="font-semibold mb-2" style={{ color: CLUSTER_COLORS[s.cluster % CLUSTER_COLORS.length] }}>
              {s.riskLevel}
            </h3>
            <div className="space-y-1.5 text-sm">
              <p><span className="text-muted-foreground">Records:</span> {s.size}</p>
              <p><span className="text-muted-foreground">Avg Population:</span> {Math.round(s.avgPopulation).toLocaleString()}</p>
              <p><span className="text-muted-foreground">Avg Violent Crime:</span> {Math.round(s.avgViolentCrime).toLocaleString()}</p>
              <p><span className="text-muted-foreground">Avg Theft:</span> {Math.round(s.avgTheft).toLocaleString()}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground">Cities: {s.cities.join(", ")}</p>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
