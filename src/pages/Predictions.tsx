import { useMemo, useState } from "react";
import Layout from "@/components/Layout";
import { crimeData } from "@/data/crimeData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
} from "recharts";

function linearRegression(xs: number[], ys: number[]) {
  const n = xs.length;
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = ys.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((a, x, i) => a + x * ys[i], 0);
  const sumX2 = xs.reduce((a, x) => a + x * x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept, predict: (x: number) => slope * x + intercept };
}

export default function Predictions() {
  const [selectedCity, setSelectedCity] = useState("New York");
  const cities = useMemo(() => [...new Set(crimeData.map(r => r.city))].sort(), []);

  const cityData = useMemo(() => crimeData.filter(r => r.city === selectedCity).sort((a, b) => a.year - b.year), [selectedCity]);

  const predictions = useMemo(() => {
    const years = cityData.map(r => r.year);
    const metrics = ["violentCrime", "burglary", "theft", "murder"] as const;
    const models = Object.fromEntries(
      metrics.map(m => [m, linearRegression(years, cityData.map(r => r[m]))])
    );

    const historical = cityData.map(r => ({
      year: r.year.toString(),
      violent: r.violentCrime,
      burglary: r.burglary,
      theft: r.theft,
      type: "historical" as const,
    }));

    const predicted = [2024, 2025, 2026].map(y => ({
      year: y.toString(),
      violent: Math.max(0, Math.round(models.violentCrime.predict(y))),
      burglary: Math.max(0, Math.round(models.burglary.predict(y))),
      theft: Math.max(0, Math.round(models.theft.predict(y))),
      type: "predicted" as const,
    }));

    return { data: [...historical, ...predicted], models };
  }, [cityData]);

  const comparisonData = useMemo(() => {
    const topCities = ["New York", "Los Angeles", "Chicago", "Houston", "Detroit", "Memphis", "St. Louis", "Baltimore"];
    return topCities.map(city => {
      const d = crimeData.filter(r => r.city === city);
      const years = d.map(r => r.year);
      const model = linearRegression(years, d.map(r => r.violentCrime));
      const current = d.find(r => r.year === 2023)?.violentCrime || 0;
      const predicted = Math.max(0, Math.round(model.predict(2025)));
      return { city, current, predicted, change: predicted - current };
    }).sort((a, b) => b.change - a.change);
  }, []);

  return (
    <Layout>
      <div className="mb-6 animate-slide-up">
        <h1 className="text-3xl font-bold gradient-text">Crime Predictions</h1>
        <p className="text-muted-foreground mt-1">Linear regression forecasting for 2024–2026</p>
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Select City:</span>
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="w-48 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cities.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="ml-auto flex gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-6 h-0.5 bg-primary inline-block" /> Historical</span>
            <span className="flex items-center gap-1.5"><span className="w-6 h-0.5 bg-primary inline-block border-dashed" style={{ borderTop: "2px dashed hsl(190,90%,50%)" }} /> Predicted</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Violent Crime Forecast — {selectedCity}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={predictions.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis dataKey="year" stroke="hsl(215,15%,55%)" fontSize={12} />
              <YAxis stroke="hsl(215,15%,55%)" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="violent" stroke="hsl(0,70%,50%)" strokeWidth={2} dot={{ fill: "hsl(0,70%,50%)", r: 3 }} name="Violent Crime" />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Property Crime Forecast — {selectedCity}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={predictions.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
              <XAxis dataKey="year" stroke="hsl(215,15%,55%)" fontSize={12} />
              <YAxis stroke="hsl(215,15%,55%)" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="burglary" stroke="hsl(40,90%,55%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(40,90%,55%)" }} name="Burglary" />
              <Line type="monotone" dataKey="theft" stroke="hsl(190,90%,50%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(190,90%,50%)" }} name="Theft" />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4">2025 Predicted Change in Violent Crime (vs 2023)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,18%)" />
            <XAxis dataKey="city" stroke="hsl(215,15%,55%)" fontSize={11} />
            <YAxis stroke="hsl(215,15%,55%)" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: "hsl(220,18%,10%)", border: "1px solid hsl(220,15%,18%)", borderRadius: 8 }} />
            <Bar dataKey="change" name="Change" radius={[4, 4, 0, 0]}>
              {comparisonData.map((entry, i) => (
                <Cell key={i} fill={entry.change > 0 ? "hsl(0,70%,50%)" : "hsl(150,60%,45%)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
}
